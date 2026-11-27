import fs from "fs";
import path from "path";
import readline from "readline";
import ExcelJS from "exceljs";
import prisma from "../lib/prisma.js";
import logger from "../utils/logger.js";
import { VoterGender, VoterLeaning } from "@prisma/client";
import { generateApplicationNumberBatch } from "./voterPortal/applicationNumber.service.js";
import { syncVoterDemographics } from "../routes/admin/voterList/demographicsSync.js";
import {
  sendAdminNotification,
  buildActivityEmailHtml,
} from "../lib/email.js";
import { createAuditLog } from "../middleware/auditLog.js";

const CHUNK_SIZE = 2500;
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

export interface VoterBulkJobData {
  jobId: string;
  tenantId: string;
  filePath?: string;
  rawRows?: any[];
  fileName: string;
  userId?: string;
  userName?: string;
}

interface RowError {
  rowIndex: number;
  voterIdNumber?: string;
  field?: string;
  error: string;
}

interface ValidatedVoterRecord {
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

function extractCellValue(val: any): any {
  if (val === null || val === undefined) return "";
  if (typeof val === "object") {
    if (val.text !== undefined) return val.text;
    if (val.result !== undefined) return val.result;
    if (Array.isArray(val.richText)) {
      return val.richText.map((t: any) => t.text || "").join("");
    }
    if (val instanceof Date) return val.toISOString();
  }
  return val;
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

function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  return result;
}

export async function processVoterBulkJob(data: VoterBulkJobData): Promise<void> {
  const { jobId, tenantId, filePath, rawRows, fileName, userId, userName } = data;
  const startedAt = Date.now();

  try {
    logger.info(`[VoterBulkQueue] Starting job ${jobId} for tenant ${tenantId}`);

    // Update job to VALIDATING
    await prisma.bulkUploadJob.update({
      where: { id: jobId },
      data: { status: "VALIDATING", startedAt: new Date() },
    });

    // Pre-fetch reference maps
    const [allWards, allAreas] = await Promise.all([
      prisma.ward.findMany({
        where: { tenantId },
        select: { id: true, wardNumber: true, name: true },
      }),
      prisma.wardArea.findMany({
        where: { ward: { tenantId } },
        select: { id: true, wardId: true, name: true },
      }),
    ]);

    const wardByNumber = new Map(allWards.map((w) => [w.wardNumber, w]));
    const wardByName = new Map(allWards.map((w) => [w.name.toLowerCase(), w]));
    const areaByWardAndName = new Map(
      allAreas.map((a) => [`${a.wardId}__${a.name.toLowerCase()}`, a.id]),
    );

    // Update job to PROCESSING
    await prisma.bulkUploadJob.update({
      where: { id: jobId },
      data: { status: "PROCESSING" },
    });

    const seenInUpload = new Set<string>();
    let totalProcessed = 0;
    let totalSuccess = 0;
    let totalDuplicates = 0;
    let totalFailed = 0;
    const collectedErrors: RowError[] = [];

    // Helper to process a chunk of raw objects
    async function processChunk(chunkRows: { row: any; rowIndex: number }[]) {
      if (chunkRows.length === 0) return;

      const chunkEpics: string[] = [];
      const preValidRows: { raw: any; rowIndex: number; voterIdNumber: string }[] = [];

      // 1. First pass validation of chunk
      for (const item of chunkRows) {
        totalProcessed++;
        const { row, rowIndex } = item;

        const voterIdNumber = safeString(
          getRowValue(
            row,
            "voterIdNumber",
            "voterId",
            "epicNo",
            "epicNumber",
            "voter_id_number",
          ),
        );

        if (!voterIdNumber) {
          totalFailed++;
          if (collectedErrors.length < 200) {
            collectedErrors.push({
              rowIndex,
              field: "voterIdNumber",
              error: "Voter ID / EPIC Number is required",
            });
          }
          continue;
        }

        // Deduplication within this upload
        if (seenInUpload.has(voterIdNumber)) {
          totalDuplicates++;
          if (collectedErrors.length < 200) {
            collectedErrors.push({
              rowIndex,
              voterIdNumber,
              field: "voterIdNumber",
              error: `Duplicate voter ID "${voterIdNumber}" repeated within this file`,
            });
          }
          continue;
        }

        seenInUpload.add(voterIdNumber);
        chunkEpics.push(voterIdNumber);
        preValidRows.push({ raw: row, rowIndex, voterIdNumber });
      }

      if (chunkEpics.length === 0) {
        // Update job progress
        await updateJobProgress();
        return;
      }

      // 2. Check existing duplicates in DB for this chunk only
      const existingInDb = await prisma.voter.findMany({
        where: {
          tenantId,
          voterIdNumber: { in: chunkEpics },
        },
        select: { voterIdNumber: true },
      });
      const dbDuplicateSet = new Set(existingInDb.map((v) => v.voterIdNumber));

      const validToInsertList: {
        raw: any;
        rowIndex: number;
        voterIdNumber: string;
        wardId: string;
        wardAreaId: string | null;
        name: string;
        gender: VoterGender;
      }[] = [];

      for (const item of preValidRows) {
        const { raw, rowIndex, voterIdNumber } = item;

        if (dbDuplicateSet.has(voterIdNumber)) {
          totalDuplicates++;
          if (collectedErrors.length < 200) {
            collectedErrors.push({
              rowIndex,
              voterIdNumber,
              field: "voterIdNumber",
              error: `Voter ID "${voterIdNumber}" already exists in the database`,
            });
          }
          continue;
        }

        // Name
        const name = safeString(
          getRowValue(raw, "name", "voterName", "voter_name", "fullName"),
        );
        if (!name) {
          totalFailed++;
          if (collectedErrors.length < 200) {
            collectedErrors.push({
              rowIndex,
              voterIdNumber,
              field: "name",
              error: "Voter name is required",
            });
          }
          continue;
        }

        // Gender
        const rawGender = getRowValue(raw, "gender", "sex");
        const gender = normalizeGender(rawGender);
        if (!gender) {
          totalFailed++;
          if (collectedErrors.length < 200) {
            collectedErrors.push({
              rowIndex,
              voterIdNumber,
              field: "gender",
              error: `Invalid gender: "${rawGender || ""}". Expected MALE/M, FEMALE/F, or TRANSGENDER/T`,
            });
          }
          continue;
        }

        // Ward lookup
        const rawWardNumber = getRowValue(
          raw,
          "wardNumber",
          "wardNo",
          "ward_number",
          "ward",
        );
        let wardId: string | null = null;
        if (
          rawWardNumber !== undefined &&
          rawWardNumber !== null &&
          rawWardNumber !== ""
        ) {
          const wNum = parseInt(String(rawWardNumber), 10);
          if (!isNaN(wNum)) {
            const ward = wardByNumber.get(wNum);
            wardId = ward?.id || null;
          }
          if (!wardId) {
            const nameStr = String(rawWardNumber).trim().toLowerCase();
            const ward = wardByName.get(nameStr);
            wardId = ward?.id || null;
          }
        }

        if (!wardId) {
          totalFailed++;
          if (collectedErrors.length < 200) {
            collectedErrors.push({
              rowIndex,
              voterIdNumber,
              field: "wardNumber",
              error: `Ward "${rawWardNumber || ""}" not found. Must match existing ward number or name.`,
            });
          }
          continue;
        }

        // Ward area lookup
        const rawWardAreaName = getRowValue(
          raw,
          "wardAreaName",
          "wardArea",
          "ward_area_name",
        );
        let wardAreaId: string | null = null;
        if (rawWardAreaName) {
          const areaName = String(rawWardAreaName).trim().toLowerCase();
          wardAreaId = areaByWardAndName.get(`${wardId}__${areaName}`) || null;
        }

        validToInsertList.push({
          raw,
          rowIndex,
          voterIdNumber,
          wardId,
          wardAreaId,
          name,
          gender,
        });
      }

      if (validToInsertList.length > 0) {
        // Reserve application numbers for this valid batch
        const applicationNumbers = await generateApplicationNumberBatch(
          tenantId,
          validToInsertList.length,
        );

        const recordsToInsert: ValidatedVoterRecord[] = validToInsertList.map(
          (item, idx) => {
            const row = item.raw;
            return {
              tenantId,
              wardId: item.wardId,
              wardAreaId: item.wardAreaId,
              voterIdNumber: item.voterIdNumber,
              slNo:
                safeInt(
                  getRowValue(row, "slNo", "serialNo", "sl_no", "sno", "srno"),
                ) ?? null,
              sectionNo:
                safeInt(getRowValue(row, "sectionNo", "section_no", "section")) ??
                null,
              boothNo:
                safeInt(getRowValue(row, "boothNo", "booth_no", "booth")) ?? null,
              name: item.name,
              relativeName:
                safeString(
                  getRowValue(
                    row,
                    "relativeName",
                    "guardianName",
                    "fatherName",
                    "husbandName",
                  ),
                ) || null,
              relationType: normalizeRelationType(
                getRowValue(row, "relationType", "relation"),
              ),
              gender: item.gender,
              age: safeInt(getRowValue(row, "age")) ?? null,
              houseNo:
                safeString(getRowValue(row, "houseNo", "hNo", "house_no")) ||
                null,
              address:
                safeString(getRowValue(row, "address", "fullAddress")) || null,
              locality:
                safeString(getRowValue(row, "locality", "area", "colony")) ||
                null,
              phone:
                safeString(getRowValue(row, "phone", "mobile", "contact")) ||
                null,
              bloodGroup:
                safeString(
                  getRowValue(row, "bloodGroup", "blood_group", "bloodGroup"),
                ) || null,
              isDisabled: normalizeBoolean(
                getRowValue(row, "isDisabled", "disabled", "is_disabled"),
              ),
              isOurVoter: normalizeBoolean(
                getRowValue(
                  row,
                  "isOurVoter",
                  "ourVoter",
                  "is_our_voter",
                  "hamara",
                ),
              ),
              voterLeaning: normalizeVoterLeaning(
                getRowValue(row, "voterLeaning", "leaning", "voter_leaning"),
              ),
              voterCadreNotes:
                safeString(
                  getRowValue(
                    row,
                    "voterCadreNotes",
                    "notes",
                    "cadreNotes",
                    "cadre_notes",
                  ),
                ) || null,
              uploadBatchId: jobId,
              applicationNumber:
                applicationNumbers[idx] ||
                `APP-${new Date().getFullYear()}-${String(
                  Date.now() + idx,
                ).slice(-6)}`,
              forcePasswordChange: true,
            };
          },
        );

        // Batch insert with skipDuplicates
        const insertResult = await prisma.voter.createMany({
          data: recordsToInsert,
          skipDuplicates: true,
        });

        totalSuccess += insertResult.count;
      }

      await updateJobProgress();
    }

    async function updateJobProgress() {
      await prisma.bulkUploadJob.update({
        where: { id: jobId },
        data: {
          processedRows: totalProcessed,
          successCount: totalSuccess,
          duplicateCount: totalDuplicates,
          failedCount: totalFailed,
          errors: collectedErrors.slice(0, 200) as any,
        },
      });
    }

    // ─── Stream or Iterate Source ───────────────────────────
    if (filePath && fs.existsSync(filePath)) {
      const ext = path.extname(filePath).toLowerCase();

      if (ext === ".xlsx" || ext === ".xls") {
        // ExcelJS Streaming Reader (O(1) memory)
        const workbookReader = new ExcelJS.stream.xlsx.WorkbookReader(filePath, {
          entries: "emit",
          sharedStrings: "cache",
          worksheets: "emit",
        });

        let headers: string[] = [];
        let chunk: { row: any; rowIndex: number }[] = [];
        let currentRowIndex = 0;

        for await (const worksheetReader of workbookReader) {
          for await (const row of worksheetReader) {
            currentRowIndex++;
            if (row.number === 1) {
              const vals = row.values as any[];
              headers = vals.map((v) =>
                v ? String(extractCellValue(v)).trim() : "",
              );
              continue;
            }

            const rowObj: Record<string, any> = {};
            const vals = row.values as any[];
            if (vals && Array.isArray(vals)) {
              for (let colIdx = 1; colIdx < headers.length; colIdx++) {
                const h = headers[colIdx];
                if (h) {
                  rowObj[h] = extractCellValue(vals[colIdx]);
                }
              }
            }

            chunk.push({ row: rowObj, rowIndex: currentRowIndex });
            if (chunk.length >= CHUNK_SIZE) {
              await processChunk(chunk);
              chunk = [];
            }
          }
          break; // First sheet only
        }

        if (chunk.length > 0) {
          await processChunk(chunk);
          chunk = [];
        }
      } else {
        // CSV Streaming Reader (O(1) memory)
        const fileStream = fs.createReadStream(filePath, { encoding: "utf-8" });
        const rl = readline.createInterface({
          input: fileStream,
          crlfDelay: Infinity,
        });

        let headers: string[] = [];
        let isFirstLine = true;
        let currentRowIndex = 0;
        let chunk: { row: any; rowIndex: number }[] = [];

        for await (const line of rl) {
          if (!line.trim()) continue;
          currentRowIndex++;

          if (isFirstLine) {
            headers = parseCSVLine(line);
            isFirstLine = false;
            continue;
          }

          const vals = parseCSVLine(line);
          const rowObj: Record<string, any> = {};
          for (let c = 0; c < headers.length; c++) {
            const h = headers[c];
            if (h) {
              rowObj[h] = vals[c] !== undefined ? vals[c] : "";
            }
          }

          chunk.push({ row: rowObj, rowIndex: currentRowIndex });
          if (chunk.length >= CHUNK_SIZE) {
            await processChunk(chunk);
            chunk = [];
          }
        }

        if (chunk.length > 0) {
          await processChunk(chunk);
          chunk = [];
        }
      }

      // Cleanup temp uploaded file
      try {
        fs.unlinkSync(filePath);
      } catch (err: any) {
        logger.warn(`Failed to cleanup temp file ${filePath}: ${err?.message}`);
      }
    } else if (Array.isArray(rawRows)) {
      // Direct raw rows array (chunks of CHUNK_SIZE)
      let chunk: { row: any; rowIndex: number }[] = [];
      for (let i = 0; i < rawRows.length; i++) {
        chunk.push({ row: rawRows[i], rowIndex: i + 1 });
        if (chunk.length >= CHUNK_SIZE) {
          await processChunk(chunk);
          chunk = [];
        }
      }
      if (chunk.length > 0) {
        await processChunk(chunk);
      }
    }

    // Final status update
    const finalStatus =
      totalFailed > 0 || totalDuplicates > 0
        ? totalSuccess > 0
          ? "COMPLETED_WITH_ERRORS"
          : "FAILED"
        : "COMPLETED";

    const summaryText = `Processed ${totalProcessed} rows: ${totalSuccess} inserted, ${totalDuplicates} duplicates skipped, ${totalFailed} invalid rows.`;

    await prisma.bulkUploadJob.update({
      where: { id: jobId },
      data: {
        status: finalStatus,
        totalRows: totalProcessed,
        processedRows: totalProcessed,
        successCount: totalSuccess,
        duplicateCount: totalDuplicates,
        failedCount: totalFailed,
        completedAt: new Date(),
        summary: summaryText,
        errors: collectedErrors.slice(0, 200) as any,
      },
    });

    const elapsedSec = ((Date.now() - startedAt) / 1000).toFixed(1);
    logger.info(
      `[VoterBulkQueue] Job ${jobId} finished in ${elapsedSec}s: ${totalSuccess} inserted, ${totalDuplicates} dups, ${totalFailed} failed.`
    );

    // Sync demographics asynchronously
    syncVoterDemographics(tenantId).catch((e) =>
      logger.error(`Demographics sync error after bulk upload: ${e.message}`)
    );

    // Audit log
    if (userId) {
      createAuditLog({
        tenantId,
        userId,
        action: "IMPORT",
        module: "voter_list",
        recordId: jobId,
        description: summaryText,
      }).catch(() => {});
    }

    // Admin notification
    sendAdminNotification(
      tenantId,
      `Voter List Ingestion: ${totalSuccess} voters by ${userName || "Unknown"}`,
      buildActivityEmailHtml({
        action: "IMPORT",
        module: "voter_list",
        userName: userName || "Unknown",
        recordCount: totalSuccess,
        timestamp: new Date(),
      }),
    ).catch(() => {});
  } catch (err: any) {
    logger.error(`[VoterBulkQueue] Job ${jobId} failed with critical error: ${err.message}`, err);

    await prisma.bulkUploadJob
      .update({
        where: { id: jobId },
        data: {
          status: "FAILED",
          completedAt: new Date(),
          summary: `Job failed unexpectedly: ${err.message}`,
        },
      })
      .catch(() => {});

    // Try cleanup temp file if left
    if (filePath && fs.existsSync(filePath)) {
      try {
        fs.unlinkSync(filePath);
      } catch {}
    }
  }
}
