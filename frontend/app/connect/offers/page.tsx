import type { Metadata } from "next";
import { api } from "@/lib/api";
import OffersContent from "./OffersContent";

export const metadata: Metadata = {
  title: "Latest Offers",
  description: "See Kcopi Global's current safari offers and promotions.",
  alternates: { canonical: "/connect/offers" },
};

export default async function LatestOffersPage() {
  const promotions = await api.getPromotions().catch(() => []);
  const activeOffers = promotions.filter((p) => p.category === "promotion" || p.category === "poster");

  return <OffersContent activeOffers={activeOffers} />;
}
