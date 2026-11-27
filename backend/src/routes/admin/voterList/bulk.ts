import { Request, Response, NextFunction } from "express";
import fs from "fs";
import path from "path";
import prisma from "../../../lib/prisma.js";
import { requireTenantId } from "../../../utils/tenant.js";
import { enqueueVoterBulkJob } from "../../../queues/voterBulkQueue.js";
import { assertCanCreateVoters } from "../../../lib/quota.js";
import { VoterGender, VoterLeaning } from "@prisma/client";
import logger from "../../../utils/logger.js";

// ══════════════════════════════════════════════════════════
// CONSTANTS
// ══════════════════════════════════════════════════════════

const BATCH_SIZE = 5000; // Records per createMany batch
const VALID_GENDERS = ["MALE", "FEMALE", "TRANSGENDER"];
const VALID_RELATION_TYPES = ["F", "H", "M"];
const VALID_LEANINGS = [
  "OUR_VOTER",
  "SUPPORTER",
  "NEUTRAL",
  "OPPOSITION",
  "INFLUENCER",
  "UNKNOWN",
];

// ══════════════════════════════════════════════════════════
// HELPERS
// ══════════════════════════════════════════════════════════

function safeString(val: any): string | undefined {
  if (val === undefined || val === null) return undefined;
  const s = String(val).trim();
  return s === "" ? undefined : s;
}

function safeInt(val: any): number | undefined {
  if (val === undefined || val === null || val === "") return undefined;
  const n = parseInt(String(val), 10);
  return isNaN(n) ? undefined : n;
}

function normalizeBoolean(val: any): boolean {
  if (typeof val === "boolean") return val;
  if (val === undefined || val === null) return false;
  const s = String(val).trim().toLowerCase();
  return ["true", "1", "yes", "y"].includes(s);
}

function normalizeGender(val: any): VoterGender | null {
  if (!val) return null;
  const s = String(val).trim().toUpperCase();
  // Common aliases
  if (s === "M" || s === "MALE") return "MALE";
  if (s === "F" || s === "FEMALE") return "FEMALE";
  if (s === "T" || s === "TRANSGENDER" || s === "TRANS" || s === "OTHER")
    return "TRANSGENDER";
  return VALID_GENDERS.includes(s) ? (s as VoterGender) : null;
}

function normalizeRelationType(val: any): string | null {
  if (!val) return null;
  const s = String(val).trim().toUpperCase();
  if (s === "FATHER" || s === "F") return "F";
  if (s === "HUSBAND" || s === "H") return "H";
  if (s === "MOTHER" || s === "M") return "M";
  return VALID_RELATION_TYPES.includes(s) ? s : null;
}

function normalizeVoterLeaning(val: any): VoterLeaning {
  if (!val) return "UNKNOWN";
  const s = String(val).trim().toUpperCase().replace(/[\s-]+/g, "_");
  if (["OUR_VOTER", "OURVOTER", "OUR", "HAMARA"].includes(s)) return "OUR_VOTER";
  if (["SUPPORTER", "FAVOR", "FAVOUR"].includes(s)) return "SUPPORTER";
  if (["NEUTRAL", "UNDECIDED"].includes(s)) return "NEUTRAL";
  if (["OPPOSITION", "AGAINST"].includes(s)) return "OPPOSITION";
  if (["INFLUENCER", "KEY_INFLUENCER", "LEADER"].includes(s)) return "INFLUENCER";
  return VALID_LEANINGS.includes(s) ? (s as VoterLeaning) : "UNKNOWN";
}

function getRowValue(row: any, ...aliases: string[]): any {
  if (!row || typeof row !== "object") return undefined;
  for (const alias of aliases) {
    if (
      row[alias] !== undefined &&
      row[alias] !== null &&
      String(row[alias]).trim() !== ""
    ) {
      return row[alias];
    }
  }
  // Try case-insensitive & stripped matching
  const keys = Object.keys(row);
  for (const alias of aliases) {
    const target = alias.toLowerCase().replace(/[^a-z0-9]/g, "");
    for (const k of keys) {
      const cleanK = k
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");
      if (
        cleanK === target &&
        row[k] !== undefined &&
        row[k] !== null &&
        String(row[k]).trim() !== ""
      ) {
        return row[k];
      }
    }
  }
  return undefined;
}

interface RowError {
  rowIndex: number;
  voterIdNumber?: string;
  field?: string;
  error: string;
}

import { generateApplicationNumberBatch } from "../../../services/voterPortal/applicationNumber.service.js";

interface ValidatedVoter {
  tenantId: string;
  wardId: string;
  wardAreaId: string | null;
  voterIdNumber: string;
  slNo: number | null;
  sectionNo: number | null;
  boothNo: number | null;
  name: string;
  relativeName: string | null;
  relationType: string | null;
  gender: VoterGender;
  age: number | null;
  houseNo: string | null;
  address: string | null;
  locality: string | null;
  phone: string | null;
  bloodGroup: string | null;
  isDisabled: boolean;
  isOurVoter: boolean;
  voterLeaning: VoterLeaning;
  voterCadreNotes: string | null;
  uploadBatchId: string;
  applicationNumber: string;
  forcePasswordChange: boolean;
}

// ══════════════════════════════════════════════════════════
// BULK UPLOAD — Scalable for 1M+ records
// POST /api/admin/voter-list/bulk
// ══════════════════════════════════════════════════════════

export async function bulkUploadVoters(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const tenantId = requireTenantId(req);
    let filePath: string | undefined;
    let fileName = "bulk_upload";
    let rawRows: any[] | undefined;
    let estimatedTotal = 0;

    // 1. Check if multipart file uploaded
    if (req.file) {
      filePath = req.file.path;
      fileName = req.file.originalname;
    } else if (
      req.body.csvText &&
      typeof req.body.csvText === "string" &&
      req.body.csvText.trim()
    ) {
      const bulkDir = path.join(process.cwd(), "uploads", "bulk-voters");
      if (!fs.existsSync(bulkDir)) {
        fs.mkdirSync(bulkDir, { recursive: true });
      }
      const tempFileName = `bulk-paste-${Date.now()}.csv`;
      filePath = path.join(bulkDir, tempFileName);
      fs.writeFileSync(filePath, req.body.csvText, "utf-8");
      fileName = req.body.fileName || tempFileName;
    } else {
      const candidateRows = req.body.rows || req.body;
      if (Array.isArray(candidateRows) && candidateRows.length > 0) {
        rawRows = candidateRows;
        fileName = req.body.fileName || "bulk_upload.json";
        estimatedTotal = rawRows.length;
        await assertCanCreateVoters(tenantId, rawRows.length);
      }
    }

    if (!filePath && (!rawRows || rawRows.length === 0)) {
      res.status(400).json({
        success: false,
        message:
          "No data provided. Please upload an Excel/CSV file or send a valid 'rows' array.",
      });
      return;
    }

    // 2. Create BulkUploadJob with status PENDING
    const job = await prisma.bulkUploadJob.create({
      data: {
        tenantId,
        module: "voters",
        fileName: safeString(fileName) || "bulk_upload",
        totalRows: estimatedTotal,
        processedRows: 0,
        successCount: 0,
        duplicateCount: 0,
        failedCount: 0,
        status: "PENDING",
        startedAt: new Date(),
        uploadedById: req.user?.id || null,
        uploadedByName: req.user?.name || "Unknown",
      },
    });

    // 3. Enqueue job to BullMQ / background queue runner
    await enqueueVoterBulkJob({
      jobId: job.id,
      tenantId,
      filePath,
      rawRows,
      fileName,
      userId: req.user?.id,
      userName: req.user?.name,
    });

    // 4. Respond immediately (<100ms) with Job ID
    res.status(202).json({
      success: true,
      message: "Bulk upload queued for background processing.",
      data: {
        jobId: job.id,
        id: job.id,
        fileName: job.fileName,
        status: "PENDING",
        totalRows: job.totalRows,
      },
    });
  } catch (err) {
    next(err);
  }
}





// ══════════════════════════════════════════════════════════
// LIST BULK UPLOAD JOBS
// GET /api/admin/voter-list/bulk/jobs
// ══════════════════════════════════════════════════════════

export async function listBulkJobs(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const tenantId = requireTenantId(req);
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
    const skip = (page - 1) * limit;

    const [jobs, total] = await Promise.all([
      prisma.bulkUploadJob.findMany({
        where: { tenantId, module: "voters" },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
        select: {
          id: true,
          fileName: true,
          status: true,
          totalRows: true,
          processedRows: true,
          successCount: true,
          failedCount: true,
          duplicateCount: true,
          summary: true,
          uploadedByName: true,
          startedAt: true,
          completedAt: true,
          createdAt: true,
        },
      }),
      prisma.bulkUploadJob.count({
        where: { tenantId, module: "voters" },
      }),
    ]);

    res.json({
      success: true,
      data: {
        jobs,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      },
    });
  } catch (err) {
    next(err);
  }
}

// ══════════════════════════════════════════════════════════
// GET BULK JOB DETAILS
// GET /api/admin/voter-list/bulk/jobs/:jobId
// ══════════════════════════════════════════════════════════

export async function getBulkJob(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const tenantId = requireTenantId(req);
    const jobId = req.params.jobId as string;

    const job = await prisma.bulkUploadJob.findFirst({
      where: { id: jobId, tenantId },
    });

    if (!job) {
      res.status(404).json({ success: false, message: "Upload job not found" });
      return;
    }

    res.json({ success: true, data: job });
  } catch (err) {
    next(err);
  }
}
