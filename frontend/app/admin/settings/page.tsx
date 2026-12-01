"use client";

import { useEffect, useState } from "react";
import LoadingOverlay from "@/components/LoadingOverlay";
import { adminApi, SiteSettings } from "@/lib/api";

const EMPTY: SiteSettings = {
  phone_display: "",
  phone_tel: "",
  whatsapp_number: "",
  instagram_url: "",
  tiktok_url: "",
  facebook_url: "",
};

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<SiteSettings>(EMPTY);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    adminApi
      .getSettings()
      .then(setSettings)
      .finally(() => setLoading(false));
  }, []);

  async function handleSave() {
    setSaving(true);
    setMessage("");
    try {
      const updated = await adminApi.updateSettings(settings);
      setSettings(updated);
      setMessage("Saved — changes are live on the site now.");
    } catch {
      setMessage("Could not save. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <LoadingOverlay />;

  return (
    <>
      <h1 className="mb-6 text-3xl">Site Settings</h1>

      <div className="max-w-2xl rounded-2xl bg-[var(--color-surface)] p-7 shadow-sm">
        <h2 className="mb-1 text-lg font-semibold">Contact Number</h2>
        <p className="mb-5 text-sm text-[var(--color-ink-soft)]">
          Shown across the header, footer and contact page, and used for the WhatsApp chat button.
        </p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field
            label="Display Phone (e.g. +254 712 261 111)"
            value={settings.phone_display}
            onChange={(v) => setSettings({ ...settings, phone_display: v })}
          />
          <Field
            label="Tel Link (e.g. +254712261111)"
            value={settings.phone_tel}
            onChange={(v) => setSettings({ ...settings, phone_tel: v })}
          />
          <Field
            label="WhatsApp Number (e.g. 254712261111)"
            value={settings.whatsapp_number}
            onChange={(v) => setSettings({ ...settings, whatsapp_number: v })}
          />
        </div>

        <h2 className="mb-1 mt-8 text-lg font-semibold">Social Media</h2>
        <p className="mb-5 text-sm text-[var(--color-ink-soft)]">
          Paste the full profile link for each platform. Leave blank to hide that icon from the footer.
        </p>
        <div className="grid grid-cols-1 gap-4">
          <Field
            label="Instagram URL"
            value={settings.instagram_url}
            onChange={(v) => setSettings({ ...settings, instagram_url: v })}
            placeholder="https://instagram.com/kcopiglobal"
          />
          <Field
            label="TikTok URL"
            value={settings.tiktok_url}
            onChange={(v) => setSettings({ ...settings, tiktok_url: v })}
            placeholder="https://tiktok.com/@kcopiglobal"
          />
          <Field
            label="Facebook URL"
            value={settings.facebook_url}
            onChange={(v) => setSettings({ ...settings, facebook_url: v })}
            placeholder="https://facebook.com/kcopiglobal"
          />
        </div>

        {message && <p className="mt-5 text-sm text-[var(--color-accent-dark)]">{message}</p>}

        <div className="mt-6 flex justify-end">
          <button onClick={handleSave} disabled={saving} className="btn btn-primary !px-6 !py-2.5">
            {saving ? "Saving…" : "Save Changes"}
          </button>
        </div>
      </div>
    </>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-bold uppercase text-[var(--color-ink-soft)]">{label}</label>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="rounded-lg border border-[var(--color-line)] px-3 py-2.5"
      />
    </div>
  );
}
