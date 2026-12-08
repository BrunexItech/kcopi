"use client";

import Icon from "@/components/Icon";
import { useLanguage } from "@/lib/i18n";

export default function ContactInfo({
  settings,
}: {
  settings: { phone_display: string; phone_tel: string };
}) {
  const { t } = useLanguage();
  const rows = [
    ["phone", t("contact_call_whatsapp"), settings.phone_display, `tel:${settings.phone_tel}`],
    ["mail", t("contact_email"), "info@kcopi.com", "mailto:info@kcopi.com"],
    ["map-pin", t("contact_office"), t("contact_office_value"), null],
    ["clock", t("contact_response_time"), t("contact_response_value"), null],
  ] as const;

  return (
    <aside className="rounded-2xl bg-[var(--color-surface)] p-7 shadow-sm">
      <h3 className="text-xl">{t("contact_other_ways_heading")}</h3>
      <div className="mt-6 space-y-5">
        {rows.map(([icon, title, value, href]) => (
          <div key={title} className="flex gap-4">
            <span className="grid h-[52px] w-[52px] flex-shrink-0 place-items-center rounded-lg bg-[var(--color-bg-alt)] text-[var(--color-accent)]">
              <Icon name={icon} className="h-5 w-5" />
            </span>
            <div>
              <h4 className="font-semibold">{title}</h4>
              {href ? (
                <a href={href} className="text-[var(--color-ink-soft)] hover:text-[var(--color-accent)]">
                  {value}
                </a>
              ) : (
                <p className="text-[var(--color-ink-soft)]">{value}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
}
