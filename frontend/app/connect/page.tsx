import type { Metadata } from "next";
import { api } from "@/lib/api";
import ConnectContent from "./ConnectContent";

export const metadata: Metadata = {
  title: "Connect With Us",
  description: "Leave a Google review for Kcopi Global or browse our latest safari offers.",
  alternates: { canonical: "/connect" },
};

export default async function ConnectPage() {
  const [settings, promotions] = await Promise.all([
    api.getSettings(),
    api.getPromotions().catch(() => []),
  ]);
  const activeOffers = promotions.filter((p) => p.category === "promotion" || p.category === "poster");

  return <ConnectContent settings={settings} activeOffers={activeOffers} />;
}
