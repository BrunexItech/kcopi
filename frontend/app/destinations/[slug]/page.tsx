import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { api, mediaUrl } from "@/lib/api";
import JsonLd from "@/components/JsonLd";
import DestinationDetailContent from "./DestinationDetailContent";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const d = await api.getDestination(slug);
    const description = `Plan your trip to ${d.name}, ${d.country}: highlights, best time to visit, and curated safari itineraries.`;
    const image = mediaUrl(d.hero_image);
    return {
      title: d.name,
      description,
      alternates: { canonical: `/destinations/${slug}` },
      openGraph: { title: d.name, description, images: [{ url: image, width: 1200, height: 800 }] },
      twitter: { card: "summary_large_image", title: d.name, description, images: [image] },
    };
  } catch {
    return { title: "Destination" };
  }
}

export default async function DestinationDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let destination;
  try {
    destination = await api.getDestination(slug);
  } catch {
    notFound();
  }
  if (!destination) notFound();

  const [allDestinations, allTours] = await Promise.all([api.getDestinations(), api.getTours()]);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "TouristDestination",
          name: destination.name,
          description: destination.blurb,
          image: mediaUrl(destination.hero_image),
          touristType: destination.highlights,
          address: { "@type": "PostalAddress", addressCountry: destination.country },
        }}
      />
      <DestinationDetailContent
        slug={slug}
        initial={destination}
        initialAllDestinations={allDestinations}
        initialAllTours={allTours}
      />
    </>
  );
}
