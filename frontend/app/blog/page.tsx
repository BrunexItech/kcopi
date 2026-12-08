import Link from "next/link";
import type { Metadata } from "next";
import { api } from "@/lib/api";
import PageHero from "@/components/PageHero";
import Reveal from "@/components/Reveal";
import BlogListContent from "./BlogListContent";

export const metadata: Metadata = {
  title: "Blog",
  description: "Safari planning guides, visa advice, packing lists, and migration insights from the Kcopi Global team.",
  alternates: { canonical: "/blog" },
};

export default async function BlogPage() {
  let posts: Awaited<ReturnType<typeof api.getBlogPosts>> = [];
  try {
    posts = await api.getBlogPosts();
  } catch {
    posts = [];
  }

  return (
    <>
      <PageHero
        image="/static/img/tours-hero.jpg"
        crumb="Blog"
        title={
          <>
            The Safari <span className="font-[var(--font-script)] text-[var(--color-gold)]">Blog</span>
          </>
        }
        description="Honest, practical guides for planning your East African safari, written by the people who run the trips."
      />

      <BlogListContent initial={posts} />

      <section className="bg-[var(--color-bg-alt)] py-24">
        <div className="container-page">
          <Reveal className="mx-auto max-w-2xl rounded-3xl border border-[var(--color-accent)]/15 bg-[var(--color-surface)]/80 p-8 text-center backdrop-blur-sm sm:p-12">
            <h2 className="mx-auto max-w-xl text-3xl tracking-wide sm:text-4xl">Have a question we haven&apos;t covered?</h2>
            <p className="mx-auto mt-3 max-w-xl text-[var(--color-ink-soft)]">
              Our planners answer trip-specific questions every day, so ask us anything before you book.
            </p>
            <Link href="/contact" className="btn btn-primary mt-7 inline-flex">
              Ask Our Team
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}
