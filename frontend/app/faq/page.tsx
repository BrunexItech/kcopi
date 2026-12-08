import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import JsonLd from "@/components/JsonLd";
import { FAQS } from "@/lib/faqs";
import FaqAccordion from "./FaqAccordion";
import FaqCta from "./FaqCta";

export const metadata: Metadata = {
  title: "FAQs",
  description: "Answers to common questions about booking a Kcopi Global safari: best time to visit, visas, pricing, and more.",
  alternates: { canonical: "/faq" },
};

export default function FaqPage() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: FAQS.map(([question, answer]) => ({
            "@type": "Question",
            name: question,
            acceptedAnswer: { "@type": "Answer", text: answer },
          })),
        }}
      />
      <PageHero
        image="/static/img/faq-hero.jpg"
        crumbKey="nav_faq"
        titleKey="faq_hero_title"
        descriptionKey="faq_hero_desc"
        compact
      />

      <section className="py-24">
        <div className="container-page max-w-3xl">
          <FaqAccordion />
        </div>
      </section>

      <FaqCta />
    </>
  );
}
