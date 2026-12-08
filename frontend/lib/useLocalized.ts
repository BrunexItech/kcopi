"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "@/lib/i18n";

/** Starts from the server-rendered English `initial` data (so first paint and
 * SEO stay untouched), then re-fetches the localized version on the client
 * whenever the viewer's chosen language isn't English. */
export function useLocalized<T>(initial: T, fetchForLang: (lang: string) => Promise<T>): T {
  const { lang } = useLanguage();
  const [data, setData] = useState(initial);

  useEffect(() => {
    if (lang === "en") {
      setData(initial);
      return;
    }
    let cancelled = false;
    fetchForLang(lang).then((result) => {
      if (!cancelled) setData(result);
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  return data;
}
