import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { api, mediaUrl } from "@/lib/api";
import JsonLd from "@/components/JsonLd";
import TourDetailContent from "./TourDetailContent";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const t = await api.getTour(slug);
    const description = `${t.title}: ${t.days} days / ${t.nights} nights from $${t.price_usd}. Full itinerary, inclusions, and enquiry form.`;
    const image = mediaUrl(t.hero_image);
    return {
      title: t.title,
      description,
      alternates: { canonical: `/tours/${slug}` },
      openGraph: { title: t.title, description, images: [{ url: image, width: 1200, height: 800 }] },
      twitter: { card: "summary_large_image", title: t.title, description, images: [image] },
    };
  } catch {
    return { title: "Tour" };
  }
}

export default async function TourDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let tour;
  try {
    tour = await api.getTour(slug);
  } catch {
    notFound();
  }
  if (!tour) notFound();

  const [allTours, gallery] = await Promise.all([
    api.getTours(),
    api.getGallery().catch(() => []),
  ]);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "TouristTrip",
          name: tour.title,
          description: tour.summary,
          image: mediaUrl(tour.hero_image),
          touristType: tour.category,
          offers: {
            "@type": "Offer",
            price: tour.price_usd,
            priceCurrency: "USD",
          },
          itinerary: tour.itinerary.map((day) => ({
            "@type": "TouristAttraction",
            name: day.title,
            description: day.desc,
          })),
        }}
      />
      <TourDetailContent slug={slug} initial={tour} initialAllTours={allTours} gallery={gallery} />
    </>
  );
}
