"use client";

import { useEffect, useRef, useState } from "react";
import Icon from "@/components/Icon";
import StatusBanner, { Status, extractDetail } from "@/components/StatusBanner";
import { adminApi } from "@/lib/api";

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export default function AdminPosterPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loadingPreview, setLoadingPreview] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [generatingQr, setGeneratingQr] = useState(false);
  const [replacing, setReplacing] = useState(false);
  const [status, setStatus] = useState<Status>(null);

  async function loadPreview() {
    setLoadingPreview(true);
    try {
      const blob = await adminApi.generatePoster();
      setPreviewUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return URL.createObjectURL(blob);
      });
    } catch {
      // preview is best-effort; the download button still works independently
    } finally {
      setLoadingPreview(false);
    }
  }

  useEffect(() => {
    loadPreview();
    return () => {
      setPreviewUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return prev;
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleDownload() {
    setGenerating(true);
    setStatus(null);
    try {
      const blob = await adminApi.generatePoster();
      downloadBlob(blob, "kcopi-global-poster.png");
      setStatus({ type: "success", text: "Poster downloaded with the QR code added." });
    } catch (err) {
      setStatus({ type: "error", text: extractDetail(err, "Failed to generate poster. Please try again.") });
    } finally {
      setGenerating(false);
      setTimeout(() => setStatus(null), 5000);
    }
  }

  async function handleDownloadQrCode() {
    setGeneratingQr(true);
    setStatus(null);
    try {
      const blob = await adminApi.generateQrCode();
      downloadBlob(blob, "kcopi-global-qr-code.png");
      setStatus({ type: "success", text: "QR code downloaded." });
    } catch (err) {
      setStatus({ type: "error", text: extractDetail(err, "Failed to generate the QR code. Please try again.") });
    } finally {
      setGeneratingQr(false);
      setTimeout(() => setStatus(null), 5000);
    }
  }

  async function handleReplaceTemplate(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setReplacing(true);
    setStatus(null);
    try {
      await adminApi.replacePosterTemplate(file);
      await loadPreview();
      setStatus({ type: "success", text: "Poster design updated." });
    } catch (err) {
      setStatus({ type: "error", text: extractDetail(err, "Failed to update the poster design. Please try again.") });
    } finally {
      setReplacing(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
      setTimeout(() => setStatus(null), 5000);
    }
  }

  return (
    <>
      <h1 className="mb-6 text-3xl">QR Poster</h1>

      <div className="grid gap-8 lg:grid-cols-5">
        <section className="lg:col-span-3 rounded-2xl bg-[var(--color-surface)] p-6 shadow-sm">
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <Icon name="qr-code" className="h-5 w-5 text-[var(--color-accent)]" />
            Kcopi Global Poster
          </h2>

          <div className="mt-5 overflow-hidden rounded-xl border border-[var(--color-line)] bg-[var(--color-bg-alt)]">
            {loadingPreview ? (
              <div className="flex aspect-[2/3] items-center justify-center text-sm text-[var(--color-ink-soft)]">
                Loading preview...
              </div>
            ) : previewUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={previewUrl} alt="Poster with QR code" className="w-full" />
            ) : (
              <div className="flex aspect-[2/3] items-center justify-center text-sm text-[var(--color-ink-soft)]">
                Preview unavailable
              </div>
            )}
          </div>

          <button
            onClick={handleDownload}
            disabled={generating}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[var(--color-accent)] px-5 py-2.5 text-sm font-medium text-white disabled:opacity-60"
          >
            <Icon name="download" className="h-4 w-4" />
            {generating ? "Generating..." : "Download Poster"}
          </button>

          <StatusBanner status={status} />
        </section>

        <section className="lg:col-span-2 space-y-6">
          <div className="rounded-2xl bg-[var(--color-surface)] p-6 shadow-sm">
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <Icon name="qr-code" className="h-5 w-5 text-[var(--color-accent)]" />
              QR Code Only
            </h2>
            <button
              onClick={handleDownloadQrCode}
              disabled={generatingQr}
              className="mt-4 inline-flex items-center gap-2 rounded-xl border border-[var(--color-line)] px-5 py-2.5 text-sm font-medium text-[var(--color-ink)] disabled:opacity-60"
            >
              <Icon name="download" className="h-4 w-4" />
              {generatingQr ? "Generating..." : "Download QR Code"}
            </button>
          </div>

          <div className="rounded-2xl bg-[var(--color-surface)] p-6 shadow-sm">
            <h2 className="text-lg font-semibold">Change the design</h2>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleReplaceTemplate}
              disabled={replacing}
              className="mt-4 block w-full text-sm text-[var(--color-ink-soft)] file:mr-4 file:rounded-lg file:border-0 file:bg-[var(--color-bg-alt)] file:px-4 file:py-2 file:text-sm file:font-medium file:text-[var(--color-ink)] disabled:opacity-60"
            />
          </div>
        </section>
      </div>
    </>
  );
}
