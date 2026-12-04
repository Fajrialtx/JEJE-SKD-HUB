"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  FileImage,
  FileText,
  FolderSync,
  Loader2,
  Trash2,
  Upload,
  AlertCircle,
} from "lucide-react";
import { CATEGORY_STYLES, formatDateId } from "@/lib/constants";

interface BankResource {
  id: string;
  title: string;
  fileName: string;
  filePath: string;
  mimeType: string;
  fileSize: number;
  resourceType: string;
  category: string;
  extractedText: string | null;
  status: string;
  createdAt: string;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function BankSoalPage() {
  const [resources, setResources] = useState<BankResource[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterCat, setFilterCat] = useState("ALL");
  const [filterType, setFilterType] = useState("ALL");

  // Upload form
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("TWK");
  const [resourceType, setResourceType] = useState("BANK_SOAL");
  const [uploading, setUploading] = useState(false);

  // Actions state
  const [syncing, setSyncing] = useState(false);
  const [notice, setNotice] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  async function loadResources() {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (filterCat !== "ALL") qs.set("category", filterCat);
      if (filterType !== "ALL") qs.set("resourceType", filterType);
      const res = await fetch(`/api/bank-soal?${qs.toString()}`);
      const data = await res.json();
      setResources(data.resources || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadResources();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterCat, filterType]);

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return;
    setUploading(true);
    setNotice(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      if (title.trim()) fd.append("title", title.trim());
      fd.append("category", category);
      fd.append("resourceType", resourceType);

      const res = await fetch("/api/bank-soal", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice({ type: "err", text: data.error || "Upload gagal" });
        return;
      }

      setFile(null);
      setTitle("");
      setNotice({
        type: "ok",
        text: `Berhasil mengunggah "${data.resource.title}" ke ${data.resource.filePath}.`,
      });
      await loadResources();
    } finally {
      setUploading(false);
    }
  }

  async function handleSyncFolders() {
    setSyncing(true);
    setNotice(null);
    try {
      const res = await fetch("/api/bank-soal/sync", { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        setNotice({ type: "err", text: data.error || "Gagal sinkronisasi" });
        return;
      }
      setNotice({ type: "ok", text: data.message });
      await loadResources();
    } finally {
      setSyncing(false);
    }
  }

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Hapus file "${name}" dari Bank Soal dan folder lokal?`)) return;
    await fetch(`/api/bank-soal/${id}`, { method: "DELETE" });
    await loadResources();
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Bank Soal & Referensi Materi
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Upload PDF atau gambar soal/materi, atau salin file langsung ke folder{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">
              storage/bank-soal/
            </code>{" "}
            dan{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">
              storage/materi/
            </code>{" "}
            untuk dipelajari dan dijadikan referensi pembuatan soal.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSyncFolders}
          disabled={syncing}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50 disabled:opacity-60"
        >
          {syncing ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <FolderSync className="h-4 w-4 text-indigo-600" />
          )}
          Sinkronkan Folder Lokal
        </button>
      </div>

      {notice && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
            notice.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-700"
          }`}
        >
          {notice.type === "ok" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{notice.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Upload Card */}
        <div className="lg:col-span-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2">
              <Upload className="h-5 w-5 text-indigo-600" />
              <h2 className="text-base font-bold text-slate-900">
                Upload PDF / Gambar
              </h2>
            </div>

            <form onSubmit={handleUpload} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Pilih File (PDF, PNG, JPG, WEBP, TXT)
                </label>
                <input
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg,.webp,.txt,.md"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  required
                  className="mt-1.5 block w-full cursor-pointer rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3 text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-600 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-indigo-700"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Judul Referensi (Opsional)
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Otomatis dari nama file jika dikosongkan"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Jenis Folder
                  </label>
                  <select
                    value={resourceType}
                    onChange={(e) => setResourceType(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="BANK_SOAL">Bank Soal</option>
                    <option value="MATERI">Materi</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Kategori SKD
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="TWK">TWK</option>
                    <option value="TIU">TIU</option>
                    <option value="TKP">TKP</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={uploading || !file}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-60"
              >
                {uploading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Mengunggah...
                  </>
                ) : (
                  <>
                    <Upload className="h-4 w-4" />
                    Upload ke Folder Lokal
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Resource List */}
        <div className="lg:col-span-8">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <h2 className="text-base font-bold text-slate-900">
                Daftar File Referensi ({resources.length})
              </h2>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                  className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-700"
                >
                  <option value="ALL">Semua Jenis</option>
                  <option value="BANK_SOAL">Bank Soal</option>
                  <option value="MATERI">Materi</option>
                </select>
                <select
                  value={filterCat}
                  onChange={(e) => setFilterCat(e.target.value)}
                  className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-700"
                >
                  <option value="ALL">Semua Kategori</option>
                  <option value="TWK">TWK</option>
                  <option value="TIU">TIU</option>
                  <option value="TKP">TKP</option>
                </select>
              </div>
            </div>

            {loading ? (
              <div className="flex h-40 items-center justify-center text-sm text-slate-400">
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Memuat file...
              </div>
            ) : resources.length === 0 ? (
              <div className="py-12 text-center">
                <p className="text-sm font-semibold text-slate-700">
                  Belum ada file di Bank Soal / Materi
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Upload file PDF/gambar di form sebelah kiri, atau salin file ke folder{" "}
                  <code className="rounded bg-slate-100 px-1">storage/bank-soal/TWK</code> (atau
                  TIU/TKP) lalu klik <strong>Sinkronkan Folder Lokal</strong>.
                </p>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                {resources.map((r) => {
                  const catStyle = CATEGORY_STYLES[r.category] || CATEGORY_STYLES.UMUM;
                  const isImage = r.mimeType.startsWith("image/");

                  return (
                    <div
                      key={r.id}
                      className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 p-4 transition hover:border-slate-300 sm:flex-row sm:items-center"
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                          {isImage ? (
                            <FileImage className="h-5 w-5 text-blue-600" />
                          ) : (
                            <FileText className="h-5 w-5 text-rose-600" />
                          )}
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold text-slate-900">
                              {r.title}
                            </span>
                            <span
                              className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${catStyle.badge}`}
                            >
                              {r.category}
                            </span>
                            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                              {r.resourceType === "MATERI" ? "MATERI" : "BANK SOAL"}
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                              <CheckCircle2 className="h-3 w-3" /> Tersimpan
                            </span>
                          </div>

                          <div className="mt-1 text-xs text-slate-500">
                            {r.filePath} • {formatBytes(r.fileSize)} • {formatDateId(r.createdAt)}
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleDelete(r.id, r.title)}
                        className="self-end rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 sm:self-center"
                        title="Hapus file"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
