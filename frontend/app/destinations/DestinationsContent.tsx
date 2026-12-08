"use client";

import { api, Destination } from "@/lib/api";
import { useLocalized } from "@/lib/useLocalized";
import DestinationFeature from "@/components/DestinationFeature";
import DestinationsMap from "@/components/DestinationsMap";

export default function DestinationsContent({ initial }: { initial: Destination[] }) {
  const destinations = useLocalized(initial, (lang) => api.getDestinations(lang));

  return (
    <>
      <section className="py-10 sm:py-12">
        <div className="container-page">
          <div className="mx-auto mb-5 max-w-md text-center">
            <span className="eyebrow mx-auto">Plan Your Route</span>
            <h2 className="text-xl sm:text-2xl">The Safari Trail</h2>
          </div>
          <DestinationsMap destinations={destinations} />
        </div>
      </section>

      <section className="overflow-hidden py-24">
        <div className="container-page space-y-28 sm:space-y-32">
          {destinations.map((d, i) => (
            <DestinationFeature key={d.slug} d={d} index={i} />
          ))}
        </div>
      </section>
    </>
  );
}
