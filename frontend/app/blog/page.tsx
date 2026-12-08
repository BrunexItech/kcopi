import { api } from "@/lib/api";
import PageHero from "@/components/PageHero";
import BlogListContent from "./BlogListContent";
import BlogHeroTitle from "./BlogHeroTitle";
import BlogQuestionCta from "./BlogQuestionCta";
import type { Metadata } from "next";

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
        crumbKey="nav_blog"
        title={<BlogHeroTitle />}
        descriptionKey="blog_hero_desc"
      />

      <BlogListContent initial={posts} />

      <BlogQuestionCta />
    </>
  );
}
