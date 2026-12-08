import type { Metadata } from "next";
import { api } from "@/lib/api";
import PageHero from "@/components/PageHero";
import ToursSections from "./ToursSections";
import ToursHeroTitle from "./ToursHeroTitle";

export const metadata: Metadata = {
  title: "Tours & Packages",
  description: "Browse Kcopi Global safari packages across Kenya and Tanzania: wildlife, family, and honeymoon itineraries from 3 to 8 days.",
  alternates: { canonical: "/tours" },
};

export default async function ToursPage() {
  const tours = await api.getTours();

  return (
    <>
      <PageHero
        image="/static/img/tours-hero.jpg"
        crumbKey="breadcrumb_tours_packages"
        title={<ToursHeroTitle />}
        descriptionKey="tours_hero_desc"
      />

      <ToursSections tours={tours} />
    </>
  );
}
