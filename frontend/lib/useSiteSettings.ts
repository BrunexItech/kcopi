"use client";

import { useEffect, useState } from "react";
import { api, SiteSettings } from "@/lib/api";

// Matches the values seeded in the backend's SiteSettings model, so the UI
// shows the current real number instantly and only swaps in a new one if an
// admin has actually changed it.
const DEFAULTS: SiteSettings = {
  phone_display: "+254 712 261 111",
  phone_tel: "+254712261111",
  whatsapp_number: "254712261111",
  instagram_url: "",
  tiktok_url: "",
  facebook_url: "",
  google_review_url: "",
};

let cached: SiteSettings | null = null;

export function useSiteSettings(): SiteSettings {
  const [settings, setSettings] = useState<SiteSettings>(cached || DEFAULTS);

  useEffect(() => {
    // Always refetch on mount — a stale module-level cache from earlier in
    // the browser session must never shadow a change an admin just made.
    api
      .getSettings()
      .then((data) => {
        cached = data;
        setSettings(data);
      })
      .catch(() => {});
  }, []);

  return settings;
}
