"use client";

import { api, Destination, Tour } from "@/lib/api";
import { useLocalized } from "@/lib/useLocalized";
import DestinationCard from "@/components/DestinationCard";
import TourCard from "@/components/TourCard";
import Reveal from "@/components/Reveal";

export function HomeDestinationCards({ initial }: { initial: Destination[] }) {
  const destinations = useLocalized(initial, (lang) => api.getDestinations(lang));
  return (
    <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
      {destinations.map((d, i) => (
        <Reveal key={d.slug} delay={(i % 3) * 0.08}>
          <DestinationCard d={d} />
        </Reveal>
      ))}
    </div>
  );
}

export function HomeTourCards({ initial }: { initial: Tour[] }) {
  const tours = useLocalized(initial, (lang) => api.getTours(undefined, lang));
  return (
    <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
      {tours.slice(0, 3).map((t, i) => (
        <Reveal key={t.slug} delay={i * 0.1}>
          <TourCard t={t} />
        </Reveal>
      ))}
    </div>
  );
}
