"use client";

import Link from "next/link";
import { api, BlogPost } from "@/lib/api";
import { useLocalized } from "@/lib/useLocalized";
import PageHero from "@/components/PageHero";
import BlogCard from "@/components/BlogCard";
import Icon from "@/components/Icon";
import BackLink from "@/components/BackLink";
import ArticleBody from "@/components/ArticleBody";
import Reveal from "@/components/Reveal";

export default function BlogDetailContent({
  slug,
  initial,
  initialRelated,
}: {
  slug: string;
  initial: BlogPost;
  initialRelated: BlogPost[];
}) {
  const post = useLocalized(initial, (lang) => api.getBlogPost(slug, lang));
  const allForRelated = useLocalized(initialRelated, (lang) =>
    api
      .getBlogPosts(lang)
      .then((all) => all.filter((p) => p.slug !== slug).slice(0, 3))
      .catch(() => [])
  );
  const related = allForRelated;
  const paragraphs = post.body.split("\n\n").filter(Boolean);

  return (
    <>
      <PageHero
        image={post.cover_image}
        crumb={post.title}
        title={post.title}
        description={post.excerpt}
        parent={{ label: "Blog", href: "/blog" }}
      />

      <section className="py-24">
        <div className="container-page">
          <div className="mb-10 flex">
            <BackLink href="/blog" label="Back to the Blog" />
          </div>
          <ArticleBody paragraphs={paragraphs} />

          <Reveal className="mx-auto mt-14 max-w-3xl rounded-2xl bg-[var(--color-bg-alt)] p-7 text-center sm:p-10">
            <h3 className="text-2xl">Ready to plan your own safari?</h3>
            <p className="mt-2 text-[var(--color-ink-soft)]">Tell us your dates and interests, and we&apos;ll build a tailored itinerary.</p>
            <Link href="/contact" className="btn btn-primary mt-5 inline-flex">
              Start Planning <Icon name="arrow-right" className="h-4 w-4" />
            </Link>
          </Reveal>
        </div>
      </section>

      {related.length > 0 && (
        <section className="bg-[var(--color-bg-alt)] py-24">
          <div className="container-page">
            <Reveal className="mb-12 max-w-xl">
              <span className="eyebrow">Keep Reading</span>
              <h2 className="text-4xl">More From the Blog</h2>
            </Reveal>
            <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p, i) => (
                <Reveal key={p.slug} delay={i * 0.08}>
                  <BlogCard post={p} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
