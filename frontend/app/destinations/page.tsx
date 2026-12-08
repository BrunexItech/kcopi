import { api } from "@/lib/api";
import PageHero from "@/components/PageHero";
import DestinationsContent from "./DestinationsContent";
import DestinationsCta from "./DestinationsCta";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Destinations",
  description: "Explore East Africa's top safari destinations: Maasai Mara, Amboseli, Serengeti, Tsavo, Lake Nakuru and Diani Beach.",
  alternates: { canonical: "/destinations" },
};

export default async function DestinationsPage() {
  const destinations = await api.getDestinations();

  return (
    <>
      <PageHero
        image="/static/img/destinations-hero.jpg"
        crumbKey="nav_destinations"
        titleKey="destinations_hero_title"
        descriptionKey="destinations_hero_desc"
      />

      <DestinationsContent initial={destinations} />

      <DestinationsCta />
    </>
  );
}
