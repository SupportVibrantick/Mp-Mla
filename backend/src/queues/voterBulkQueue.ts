import { Queue, Worker, Job } from "bullmq";
import { getRedisConnectionOptions, isRedisConnected, getRedisClient } from "../lib/redis.js";
import { processVoterBulkJob, VoterBulkJobData } from "../services/voterBulkProcessor.service.js";
import logger from "../utils/logger.js";

const QUEUE_NAME = "voter-bulk-queue";

let voterQueue: Queue<VoterBulkJobData> | null = null;
let voterWorker: Worker<VoterBulkJobData> | null = null;

// In-memory queue fallback when Redis is not running
const inMemoryQueue: VoterBulkJobData[] = [];
let isProcessingInMemory = false;

async function processNextInMemoryJob() {
  if (isProcessingInMemory || inMemoryQueue.length === 0) return;
  isProcessingInMemory = true;
  const nextJob = inMemoryQueue.shift();

  if (nextJob) {
    try {
      await processVoterBulkJob(nextJob);
    } catch (err: any) {
      logger.error(`[InMemoryQueue] Voter bulk processing error: ${err.message}`);
    }
  }

  isProcessingInMemory = false;
  if (inMemoryQueue.length > 0) {
    setImmediate(processNextInMemoryJob);
  }
}

/**
 * Initializes BullMQ queue & worker if Redis is reachable.
 */
export function initVoterBulkQueue() {
  try {
    getRedisClient(); // Trigger lazy connection
    const redisOptions = getRedisConnectionOptions();

    voterQueue = new Queue<VoterBulkJobData>(QUEUE_NAME, {
      connection: redisOptions,
      defaultJobOptions: {
        attempts: 1, // Voter uploads are idempotent per chunk via skipDuplicates
        removeOnComplete: 100,
        removeOnFail: 200,
      },
    });

    voterWorker = new Worker<VoterBulkJobData>(
      QUEUE_NAME,
      async (job: Job<VoterBulkJobData>) => {
        logger.info(`[BullMQ] Processing voter bulk job ${job.id} (DB Job: ${job.data.jobId})`);
        await processVoterBulkJob(job.data);
      },
      {
        connection: redisOptions,
        concurrency: 2, // Concurrency 2 prevents database connection pool exhaustion
      }
    );

    voterWorker.on("completed", (job) => {
      logger.info(`[BullMQ] Voter bulk job ${job.id} completed successfully`);
    });

    voterWorker.on("failed", (job, err) => {
      logger.error(`[BullMQ] Voter bulk job ${job?.id} failed: ${err.message}`);
    });

    voterWorker.on("error", (err) => {
      // Don't crash process if redis emits worker error
      logger.warn(`[BullMQ] Worker connection alert: ${err.message}`);
    });

    logger.info("[BullMQ] Voter bulk queue & worker initialized");
  } catch (err: any) {
    logger.warn(`[BullMQ] Could not initialize BullMQ queue: ${err.message}. Fallback ready.`);
  }
}

/**
 * Enqueue a bulk upload task to BullMQ or resilient in-memory runner.
 */
export async function enqueueVoterBulkJob(data: VoterBulkJobData): Promise<void> {
  // If Redis is online and voterQueue is ready
  if (isRedisConnected() && voterQueue) {
    try {
      await voterQueue.add(`voter-bulk-${data.jobId}`, data, {
        jobId: data.jobId,
      });
      logger.info(`[BullMQ] Successfully enqueued job ${data.jobId} to Redis queue`);
      return;
    } catch (err: any) {
      logger.warn(`[BullMQ] Redis enqueue failed (${err.message}). Falling back to in-memory queue.`);
    }
  }

  // Resilient asynchronous fallback
  logger.info(`[InMemoryQueue] Enqueuing job ${data.jobId} to background task runner`);
  inMemoryQueue.push(data);
  setImmediate(processNextInMemoryJob);
}

// Automatically initialize BullMQ upon import
initVoterBulkQueue();
