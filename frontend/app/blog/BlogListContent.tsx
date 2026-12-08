"use client";

import { api, BlogPost } from "@/lib/api";
import { useLocalized } from "@/lib/useLocalized";
import BlogFeatured from "@/components/BlogFeatured";
import BlogGrid from "@/components/BlogGrid";
import Reveal from "@/components/Reveal";
import { useLanguage } from "@/lib/i18n";

export default function BlogListContent({ initial }: { initial: BlogPost[] }) {
  const { t } = useLanguage();
  const posts = useLocalized(initial, (lang) => api.getBlogPosts(lang).catch(() => []));

  if (posts.length === 0) {
    return (
      <section className="py-24">
        <div className="container-page">
          <p className="text-center text-[var(--color-ink-soft)]">{t("blog_coming_soon")}</p>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="pt-16 sm:pt-20">
        <div className="container-page">
          <BlogFeatured post={posts[0]} />
        </div>
      </section>

      <section className="py-24">
        <div className="container-page">
          {posts.length > 1 && (
            <Reveal className="mb-10 max-w-xl">
              <span className="eyebrow">{t("more_stories_eyebrow")}</span>
              <h2 className="text-3xl">{t("from_field_heading")}</h2>
            </Reveal>
          )}
          <BlogGrid posts={posts.slice(1)} />
        </div>
      </section>
    </>
  );
}
