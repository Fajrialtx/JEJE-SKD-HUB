import fs from "node:fs/promises";
import path from "node:path";
import { prisma } from "./prisma";

export const STORAGE_ROOT = path.join(process.cwd(), "storage");

const ALLOWED_EXTENSIONS: Record<string, string> = {
  ".pdf": "application/pdf",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".txt": "text/plain",
  ".md": "text/markdown",
};

export function sanitizeFileName(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_");
}

export function getFolderForResource(resourceType: string, category: string): string {
  const base = resourceType === "MATERI" ? "materi" : "bank-soal";
  const cat = ["TWK", "TIU", "TKP"].includes(category) ? category : "TWK";
  return path.join(STORAGE_ROOT, base, cat);
}

export async function saveUploadedFile(params: {
  buffer: Buffer;
  originalName: string;
  resourceType: "BANK_SOAL" | "MATERI";
  category: "TWK" | "TIU" | "TKP" | "UMUM";
}): Promise<{ fileName: string; relativePath: string; fullPath: string; fileSize: number }> {
  const dir = getFolderForResource(params.resourceType, params.category);
  await fs.mkdir(dir, { recursive: true });

  const ext = path.extname(params.originalName).toLowerCase();
  const baseName = path.basename(params.originalName, ext);
  const safeName = `${Date.now()}_${sanitizeFileName(baseName)}${ext}`;
  const fullPath = path.join(dir, safeName);

  await fs.writeFile(fullPath, params.buffer);

  const relativePath = path.relative(process.cwd(), fullPath).replace(/\\/g, "/");
  return {
    fileName: params.originalName,
    relativePath,
    fullPath,
    fileSize: params.buffer.length,
  };
}

export async function deleteStoredFile(relativePath: string): Promise<void> {
  const fullPath = path.resolve(process.cwd(), relativePath);
  if (!fullPath.startsWith(STORAGE_ROOT)) {
    throw new Error("Path file tidak valid");
  }
  try {
    await fs.unlink(fullPath);
  } catch {
    // ignore if already removed on disk
  }
}

export async function syncStorageFoldersToDb(): Promise<{ added: number; totalScanned: number }> {
  const roots: Array<{ dir: string; resourceType: "BANK_SOAL" | "MATERI" }> = [
    { dir: path.join(STORAGE_ROOT, "bank-soal"), resourceType: "BANK_SOAL" },
    { dir: path.join(STORAGE_ROOT, "materi"), resourceType: "MATERI" },
  ];

  let added = 0;
  let totalScanned = 0;

  for (const root of roots) {
    for (const category of ["TWK", "TIU", "TKP"]) {
      const catDir = path.join(root.dir, category);
      await fs.mkdir(catDir, { recursive: true });

      const entries = await fs.readdir(catDir, { withFileTypes: true });
      for (const entry of entries) {
        if (!entry.isFile()) continue;
        const ext = path.extname(entry.name).toLowerCase();
        const mimeType = ALLOWED_EXTENSIONS[ext];
        if (!mimeType) continue;

        totalScanned++;
        const fullPath = path.join(catDir, entry.name);
        const relativePath = path.relative(process.cwd(), fullPath).replace(/\\/g, "/");
        const stat = await fs.stat(fullPath);

        const existing = await prisma.bankResource.findUnique({
          where: { filePath: relativePath },
        });

        if (!existing) {
          const title = path.basename(entry.name, ext).replace(/[_-]+/g, " ");
          await prisma.bankResource.create({
            data: {
              title,
              fileName: entry.name,
              filePath: relativePath,
              mimeType,
              fileSize: stat.size,
              resourceType: root.resourceType,
              category,
              status: "READY",
            },
          });
          added++;
        }
      }
    }
  }

  return { added, totalScanned };
}
