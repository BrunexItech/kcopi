import { api } from "@/lib/api";
import HeroVideo from "@/components/HeroVideo";
import HeroSlides from "@/components/HeroSlides";
import HomeContent from "./HomeContent";

export default async function HomePage() {
  const [destinations, tours, promotions] = await Promise.all([
    api.getDestinations(),
    api.getTours(),
    api.getPromotions().catch(() => []),
  ]);
  const activePromotions = promotions.filter((p) => p.category === "promotion" || p.category === "poster");

  return (
    <>
      <section className="relative flex h-[100svh] max-h-[820px] min-h-[560px] items-center overflow-hidden text-white">
        <HeroVideo poster="/static/img/hero-home.jpg" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-black/45 to-black/85" />
        <HeroSlides />
      </section>

      <HomeContent destinations={destinations} tours={tours} activePromotions={activePromotions} />
    </>
  );
}
