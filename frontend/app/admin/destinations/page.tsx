"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import LoadingOverlay from "@/components/LoadingOverlay";
import { LangTabs, LangCode, translatedValue, withTranslatedField } from "@/components/LangTabs";
import { useConfirm } from "@/components/ConfirmDialog";
import { adminApi, Destination } from "@/lib/api";

const EMPTY: Partial<Destination> = {
  slug: "",
  name: "",
  country: "",
  tagline: "",
  best_time: "",
  blurb: "",
  highlights: [],
  hero_image: "",
  split_image: "",
  cta_image: "",
  tour_count: 0,
};

export default function AdminDestinationsPage() {
  const confirm = useConfirm();
  const [items, setItems] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<Destination> | null>(null);
  const [error, setError] = useState("");
  const [lang, setLang] = useState<LangCode>("en");

  function load() {
    setLoading(true);
    adminApi
      .listDestinations()
      .then(setItems)
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function handleSave() {
    if (!editing) return;
    setError("");
    try {
      const payload = {
        ...editing,
        highlights: Array.isArray(editing.highlights)
          ? editing.highlights
          : String(editing.highlights || "")
              .split("\n")
              .map((s) => s.trim())
              .filter(Boolean),
      };
      if (editing.id) {
        await adminApi.updateDestination(editing.id, payload);
        toast.success("Destination updated.");
      } else {
        await adminApi.createDestination(payload as Destination);
        toast.success("Destination added.");
      }
      setEditing(null);
      load();
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Save failed";
      setError(msg);
      toast.error(msg);
    }
  }

  async function handleDelete(id: number) {
    const ok = await confirm({
      title: "Delete this destination?",
      message: "This will permanently remove the destination and its photos from the site. This action cannot be undone.",
      confirmLabel: "Delete",
      tone: "danger",
    });
    if (!ok) return;
    try {
      await adminApi.deleteDestination(id);
      toast.success("Destination deleted.");
      load();
    } catch {
      toast.error("Couldn't delete the destination. Please try again.");
    }
  }

  async function handleUpload(file: File, field: "hero_image" | "split_image" | "cta_image") {
    const { path } = await adminApi.uploadImage(file);
    setEditing((prev) => (prev ? { ...prev, [field]: path } : prev));
  }

  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl">Destinations</h1>
        <button
          onClick={() => {
            setLang("en");
            setEditing({ ...EMPTY });
          }}
          className="btn btn-primary !px-5 !py-2.5 !text-sm"
        >
          + Add Destination
        </button>
      </div>

      {loading ? (
        <LoadingOverlay />
      ) : (
        <div className="overflow-x-auto rounded-2xl bg-[var(--color-surface)] shadow-sm">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-[var(--color-line)] text-[var(--color-ink-soft)]">
              <tr>
                <th className="px-5 py-3">Name</th>
                <th className="px-5 py-3">Country</th>
                <th className="px-5 py-3">Slug</th>
                <th className="px-5 py-3">Tours</th>
                <th className="px-5 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {items.map((d) => (
                <tr key={d.id} className="border-b border-[var(--color-line)] last:border-0">
                  <td className="px-5 py-3 font-medium">{d.name}</td>
                  <td className="px-5 py-3">{d.country}</td>
                  <td className="px-5 py-3 text-[var(--color-ink-soft)]">{d.slug}</td>
                  <td className="px-5 py-3">{d.tour_count}</td>
                  <td className="px-5 py-3 text-right">
                    <button
                      onClick={() => {
                        setLang("en");
                        setEditing(d);
                      }}
                      className="mr-3 font-semibold text-[var(--color-accent-dark)]"
                    >
                      Edit
                    </button>
                    <button onClick={() => handleDelete(d.id)} className="font-semibold text-red-600">
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto bg-black/50 p-6 py-12">
          <div className="w-full max-w-2xl rounded-2xl bg-[var(--color-surface)] p-7 shadow-xl">
            <h2 className="mb-5 text-2xl">{editing.id ? "Edit" : "Add"} Destination</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <TextField label="Name" value={editing.name} onChange={(v) => setEditing({ ...editing, name: v })} />
              <TextField label="Slug" value={editing.slug} onChange={(v) => setEditing({ ...editing, slug: v })} />
              <TextField label="Country" value={editing.country} onChange={(v) => setEditing({ ...editing, country: v })} />
              <TextField
                label="Tour Count"
                value={String(editing.tour_count ?? 0)}
                onChange={(v) => setEditing({ ...editing, tour_count: Number(v) || 0 })}
              />
            </div>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <ImageField label="Hero Image" value={editing.hero_image} onUpload={(f) => handleUpload(f, "hero_image")} />
              <ImageField label="Split Image" value={editing.split_image} onUpload={(f) => handleUpload(f, "split_image")} />
              <ImageField label="CTA Image" value={editing.cta_image} onUpload={(f) => handleUpload(f, "cta_image")} />
            </div>

            <div className="my-6 h-px bg-[var(--color-line)]" />

            <h3 className="mb-1 text-sm font-semibold">Translatable content</h3>
            <p className="mb-3 text-xs text-[var(--color-ink-soft)]">
              {lang === "en"
                ? "This is the default content shown when no translation exists for a language."
                : "Leave a field blank to fall back to the English version on the live site."}
            </p>
            <LangTabs active={lang} onChange={setLang} />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <TextField
                label="Tagline"
                value={translatedValue(editing, lang, "tagline", editing.tagline)}
                onChange={(v) => setEditing(withTranslatedField(editing, lang, "tagline", v))}
              />
              <TextField
                label="Best Time"
                value={translatedValue(editing, lang, "best_time", editing.best_time)}
                onChange={(v) => setEditing(withTranslatedField(editing, lang, "best_time", v))}
              />
            </div>
            <TextArea
              label="Blurb"
              value={translatedValue(editing, lang, "blurb", editing.blurb)}
              onChange={(v) => setEditing(withTranslatedField(editing, lang, "blurb", v))}
              rows={3}
            />
            <TextArea
              label="Highlights (one per line)"
              value={(() => {
                const v = translatedValue(editing, lang, "highlights", editing.highlights);
                return Array.isArray(v) ? v.join("\n") : String(v || "");
              })()}
              onChange={(v) =>
                setEditing(
                  withTranslatedField(
                    editing,
                    lang,
                    "highlights",
                    v
                      .split("\n")
                      .map((s) => s.trim())
                      .filter(Boolean)
                  )
                )
              }
              rows={4}
            />

            {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

            <div className="mt-6 flex justify-end gap-3">
              <button onClick={() => setEditing(null)} className="btn btn-outline !px-5 !py-2.5">
                Cancel
              </button>
              <button onClick={handleSave} className="btn btn-primary !px-5 !py-2.5">
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function TextField({ label, value, onChange }: { label: string; value?: string; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-bold uppercase text-[var(--color-ink-soft)]">{label}</label>
      <input
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-lg border border-[var(--color-line)] px-3 py-2.5"
      />
    </div>
  );
}

function TextArea({
  label,
  value,
  onChange,
  rows = 3,
}: {
  label: string;
  value?: string;
  onChange: (v: string) => void;
  rows?: number;
}) {
  return (
    <div className="mt-4 flex flex-col gap-1.5">
      <label className="text-xs font-bold uppercase text-[var(--color-ink-soft)]">{label}</label>
      <textarea
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        rows={rows}
        className="rounded-lg border border-[var(--color-line)] px-3 py-2.5"
      />
    </div>
  );
}

function ImageField({ label, value, onUpload }: { label: string; value?: string; onUpload: (f: File) => void }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-bold uppercase text-[var(--color-ink-soft)]">{label}</label>
      {value && <p className="truncate text-xs text-[var(--color-ink-soft)]">{value}</p>}
      <input
        type="file"
        accept="image/*"
        onChange={(e) => e.target.files?.[0] && onUpload(e.target.files[0])}
        className="text-xs"
      />
    </div>
  );
}
