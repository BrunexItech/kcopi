import type { Metadata } from "next";
import { api } from "@/lib/api";
import PageHero from "@/components/PageHero";
import GalleryGrid from "./GalleryGrid";
import GalleryBackLink from "./GalleryBackLink";
import GalleryCta from "./GalleryCta";

export const metadata: Metadata = {
  title: "Gallery",
  description: "Browse photos from Kcopi Global safaris across the Maasai Mara, Serengeti, Amboseli and the Kenyan coast.",
  alternates: { canonical: "/gallery" },
};

export default async function GalleryPage() {
  const images = await api.getGallery();

  return (
    <>
      <PageHero
        image="/static/img/gallery-hero.jpg"
        crumbKey="crumb_gallery"
        titleKey="gallery_hero_title"
        descriptionKey="gallery_hero_desc"
        parent={{ labelKey: "nav_about", href: "/about" }}
      />

      <section className="py-24">
        <div className="container-page">
          <GalleryBackLink />
          <GalleryGrid images={images} />
        </div>
      </section>

      <GalleryCta />
    </>
  );
}
