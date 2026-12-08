"use client";

import { useRef, useState } from "react";
import Icon from "@/components/Icon";
import StatusBanner, { Status, extractDetail } from "@/components/StatusBanner";
import { adminApi, mediaUrl } from "@/lib/api";

export default function AdminPosterPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [generating, setGenerating] = useState(false);
  const [replacing, setReplacing] = useState(false);
  const [status, setStatus] = useState<Status>(null);
  const [previewVersion, setPreviewVersion] = useState(0);

  async function handleDownload() {
    setGenerating(true);
    setStatus(null);
    try {
      const blob = await adminApi.generatePoster();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "kcopi-global-poster.png";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setStatus({ type: "success", text: "Poster downloaded with the QR code added." });
    } catch (err) {
      setStatus({ type: "error", text: extractDetail(err, "Failed to generate poster. Please try again.") });
    } finally {
      setGenerating(false);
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
      setPreviewVersion((v) => v + 1);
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
          <p className="mt-1 text-sm text-[var(--color-ink-soft)]">
            Every download fits a fresh, scannable QR code into the &quot;Scan to Explore&quot; box on the poster.
            It takes guests to your{" "}
            <span className="font-medium text-[var(--color-ink)]">Google Review link</span> once it&apos;s set on
            the Settings page, or to{" "}
            <span className="font-medium text-[var(--color-ink)]">kcopi.com/connect</span> until then.
          </p>

          <div className="mt-5 overflow-hidden rounded-xl border border-[var(--color-line)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img key={previewVersion} src={mediaUrl("/static/img/poster-template.png")} alt="Poster template preview" className="w-full" />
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
          <div className="rounded-2xl bg-[var(--color-primary-dark)] p-6 text-white shadow-sm">
            <h2 className="text-lg font-semibold">Before you print</h2>
            <ul className="mt-4 space-y-3 text-sm text-white/75">
              <li className="flex gap-2">
                <Icon name="star-filled" className="mt-0.5 h-4 w-4 flex-shrink-0 text-[var(--color-gold)]" />
                Set your <span className="font-medium text-white">Google Review URL</span> on the Settings page
                once your Google Business Profile is live, so scanning the poster sends guests straight to leave
                a review there.
              </li>
              <li className="flex gap-2">
                <Icon name="price-tag" className="mt-0.5 h-4 w-4 flex-shrink-0 text-[var(--color-gold)]" />
                Until then, the QR sends guests to kcopi.com/connect, which also shows the &quot;Latest
                Offers&quot; from the Gallery/Offers section.
              </li>
              <li className="flex gap-2">
                <Icon name="qr-code" className="mt-0.5 h-4 w-4 flex-shrink-0 text-[var(--color-gold)]" />
                Download the poster again any time you update the review link — each download bakes in the
                current one.
              </li>
            </ul>
          </div>

          <div className="rounded-2xl bg-[var(--color-surface)] p-6 shadow-sm">
            <h2 className="text-lg font-semibold">Change the design</h2>
            <p className="mt-1 text-sm text-[var(--color-ink-soft)]">
              Replace the poster image itself. If the new design has a blank box reserved for the QR code,
              it&apos;s detected automatically; otherwise the QR is centered.
            </p>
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
