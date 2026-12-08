"use client";

import { createContext, useContext, useEffect, useState } from "react";

export const LANGUAGES = [
  { code: "en", label: "English", flag: "🇬🇧" },
  { code: "sw", label: "Kiswahili", flag: "🇰🇪" },
  { code: "fr", label: "Français", flag: "🇫🇷" },
  { code: "de", label: "Deutsch", flag: "🇩🇪" },
] as const;

export type LangCode = (typeof LANGUAGES)[number]["code"];

const STORAGE_KEY = "kcopi_lang";

// Core UI chrome — nav, buttons, and section headings that appear on every
// page. Destination/tour/blog content itself is translated separately, in
// the admin panel, and served already-localized by the API.
const DICTIONARY: Record<LangCode, Record<string, string>> = {
  en: {
    nav_home: "Home",
    nav_destinations: "Destinations",
    nav_tours: "Tours & Packages",
    nav_about: "About",
    nav_blog: "Blog",
    nav_faq: "FAQs",
    nav_contact: "Contact",
    plan_my_safari: "Plan My Safari",
    enquire_now: "Enquire Now",
    view_details: "View Details",
    read_more: "Read More",
    subscribe: "Subscribe",
    footer_destinations: "Destinations",
    footer_company: "Company",
    footer_reach_us: "Reach Us",
    footer_newsletter_title: "Get safari tips & seasonal offers",
    footer_newsletter_subtitle: "One email a month. No spam, unsubscribe anytime.",
    footer_email_placeholder: "Your email address",
  },
  sw: {
    nav_home: "Nyumbani",
    nav_destinations: "Vivutio",
    nav_tours: "Safari na Vifurushi",
    nav_about: "Kutuhusu",
    nav_blog: "Blogu",
    nav_faq: "Maswali",
    nav_contact: "Wasiliana Nasi",
    plan_my_safari: "Panga Safari Yangu",
    enquire_now: "Uliza Sasa",
    view_details: "Tazama Maelezo",
    read_more: "Soma Zaidi",
    subscribe: "Jiandikishe",
    footer_destinations: "Vivutio",
    footer_company: "Kampuni",
    footer_reach_us: "Wasiliana Nasi",
    footer_newsletter_title: "Pata vidokezo vya safari na ofa za msimu",
    footer_newsletter_subtitle: "Barua pepe moja kwa mwezi. Hakuna taka, jiondoe wakati wowote.",
    footer_email_placeholder: "Anwani yako ya barua pepe",
  },
  fr: {
    nav_home: "Accueil",
    nav_destinations: "Destinations",
    nav_tours: "Circuits & Forfaits",
    nav_about: "À propos",
    nav_blog: "Blog",
    nav_faq: "FAQ",
    nav_contact: "Contact",
    plan_my_safari: "Planifier Mon Safari",
    enquire_now: "Demander Maintenant",
    view_details: "Voir les Détails",
    read_more: "Lire la Suite",
    subscribe: "S'abonner",
    footer_destinations: "Destinations",
    footer_company: "Entreprise",
    footer_reach_us: "Nous Contacter",
    footer_newsletter_title: "Conseils de safari & offres saisonnières",
    footer_newsletter_subtitle: "Un email par mois. Pas de spam, désabonnement à tout moment.",
    footer_email_placeholder: "Votre adresse email",
  },
  de: {
    nav_home: "Startseite",
    nav_destinations: "Reiseziele",
    nav_tours: "Touren & Pakete",
    nav_about: "Über Uns",
    nav_blog: "Blog",
    nav_faq: "FAQ",
    nav_contact: "Kontakt",
    plan_my_safari: "Meine Safari Planen",
    enquire_now: "Jetzt Anfragen",
    view_details: "Details Ansehen",
    read_more: "Weiterlesen",
    subscribe: "Abonnieren",
    footer_destinations: "Reiseziele",
    footer_company: "Unternehmen",
    footer_reach_us: "Kontaktieren Sie Uns",
    footer_newsletter_title: "Safari-Tipps & saisonale Angebote",
    footer_newsletter_subtitle: "Eine E-Mail pro Monat. Kein Spam, jederzeit abbestellbar.",
    footer_email_placeholder: "Ihre E-Mail-Adresse",
  },
};

type LanguageContextValue = {
  lang: LangCode;
  setLang: (l: LangCode) => void;
  t: (key: keyof (typeof DICTIONARY)["en"]) => string;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<LangCode>("en");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && LANGUAGES.some((l) => l.code === saved)) {
        setLangState(saved as LangCode);
      }
    } catch {
      // ignore
    }
  }, []);

  const setLang = (l: LangCode) => {
    setLangState(l);
    try {
      localStorage.setItem(STORAGE_KEY, l);
    } catch {
      // ignore
    }
  };

  const t = (key: keyof (typeof DICTIONARY)["en"]) => DICTIONARY[lang][key] ?? DICTIONARY.en[key] ?? key;

  return <LanguageContext.Provider value={{ lang, setLang, t }}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within a LanguageProvider");
  return ctx;
}
