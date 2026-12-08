import type { Metadata } from "next";
import { Suspense } from "react";
import PageHero from "@/components/PageHero";
import ContactForm from "./ContactForm";
import ContactInfo from "./ContactInfo";
import { api } from "@/lib/api";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with Kcopi Global to plan your tailor-made East Africa safari. We respond within 24 hours.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const settings = await api.getSettings().catch(() => ({
    phone_display: "+254 712 261 111",
    phone_tel: "+254712261111",
    whatsapp_number: "254712261111",
    instagram_url: "",
    tiktok_url: "",
    facebook_url: "",
    google_review_url: "",
  }));
  return (
    <>
      <PageHero
        image="/static/img/contact-hero.jpg"
        crumbKey="nav_contact"
        titleKey="contact_hero_title"
        descriptionKey="contact_hero_desc"
        compact
      />

      <section className="py-24">
        <div className="container-page grid grid-cols-1 items-start gap-12 lg:grid-cols-[1.3fr_1fr]">
          <Suspense fallback={<div className="rounded-2xl bg-[var(--color-surface)] p-10 shadow-md">Loading form…</div>}>
            <ContactForm />
          </Suspense>

          <ContactInfo settings={settings} />
        </div>
      </section>
    </>
  );
}
