export const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "sw", label: "Kiswahili" },
  { code: "fr", label: "Français" },
  { code: "de", label: "Deutsch" },
] as const;

export type LangCode = (typeof LANGUAGES)[number]["code"];

export function LangTabs({ active, onChange }: { active: LangCode; onChange: (l: LangCode) => void }) {
  return (
    <div className="mb-4 flex gap-1 rounded-xl bg-[var(--color-bg-alt)] p-1">
      {LANGUAGES.map((l) => (
        <button
          key={l.code}
          type="button"
          onClick={() => onChange(l.code)}
          className={`flex-1 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
            active === l.code
              ? "bg-[var(--color-surface)] shadow-sm"
              : "text-[var(--color-ink-soft)] hover:text-[var(--color-ink)]"
          }`}
        >
          {l.label}
        </button>
      ))}
    </div>
  );
}

type Translatable = { translations?: Record<string, Record<string, unknown>> };

export function translatedValue<T>(obj: Translatable, lang: LangCode, field: string, baseValue: T): T {
  if (lang === "en") return baseValue;
  const value = obj.translations?.[lang]?.[field];
  return (value === undefined ? ("" as unknown as T) : (value as T));
}

export function withTranslatedField<T extends Translatable>(obj: T, lang: LangCode, field: string, value: unknown): T {
  if (lang === "en") return { ...obj, [field]: value };
  const translations = { ...(obj.translations || {}) };
  translations[lang] = { ...(translations[lang] || {}), [field]: value };
  return { ...obj, translations };
}
