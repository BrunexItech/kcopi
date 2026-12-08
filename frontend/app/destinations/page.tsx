import Link from "next/link";
import type { Metadata } from "next";
import { api } from "@/lib/api";
import PageHero from "@/components/PageHero";
import DestinationsContent from "./DestinationsContent";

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
        crumb="Destinations"
        title="Destinations Across East Africa"
        description="Six iconic landscapes, endless ways to combine them. Pick a destination to see highlights, best time to visit, and matching safaris."
      />

      <DestinationsContent initial={destinations} />

      <section className="py-24">
        <div className="container-page text-center">
          <span className="eyebrow mx-auto">Not Sure Where to Start?</span>
          <h2 className="mx-auto max-w-xl text-4xl">Let an Expert Match a Destination to You</h2>
          <p className="mx-auto mt-3 max-w-xl text-[var(--color-ink-soft)]">
            Tell us what you love, whether it&apos;s big cats, beaches, birding, or a honeymoon escape, and
            we&apos;ll recommend the right combination.
          </p>
          <Link href="/contact" className="btn btn-primary mt-7 inline-flex">
            Get a Personal Recommendation
          </Link>
        </div>
      </section>
    </>
  );
}
