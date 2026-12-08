import type { Metadata } from "next";
import { api } from "@/lib/api";
import PageHero from "@/components/PageHero";
import AboutContent from "./AboutContent";

export const metadata: Metadata = {
  title: "About Us",
  description: "Learn about Kcopi Global, a Kenyan-owned safari operator guiding East Africa since 2008.",
  alternates: { canonical: "/about" },
};

export default async function AboutPage() {
  let galleryPreview: Awaited<ReturnType<typeof api.getGallery>> = [];
  try {
    galleryPreview = (await api.getGallery()).slice(0, 6);
  } catch {
    galleryPreview = [];
  }

  return (
    <>
      <PageHero
        image="/static/img/about-hero.jpg"
        crumbKey="nav_about"
        titleKey="about_hero_title"
        descriptionKey="about_hero_desc"
      />

      <AboutContent galleryPreview={galleryPreview} />
    </>
  );
}
