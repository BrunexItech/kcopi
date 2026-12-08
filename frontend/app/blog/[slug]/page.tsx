import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { api, mediaUrl } from "@/lib/api";
import JsonLd from "@/components/JsonLd";
import ReadingProgress from "@/components/ReadingProgress";
import { SITE_NAME } from "@/lib/site";
import BlogDetailContent from "./BlogDetailContent";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const post = await api.getBlogPost(slug);
    const image = mediaUrl(post.cover_image);
    return {
      title: post.title,
      description: post.excerpt,
      alternates: { canonical: `/blog/${slug}` },
      openGraph: { title: post.title, description: post.excerpt, images: [{ url: image, width: 1200, height: 800 }] },
      twitter: { card: "summary_large_image", title: post.title, description: post.excerpt, images: [image] },
    };
  } catch {
    return { title: "Blog" };
  }
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let post;
  try {
    post = await api.getBlogPost(slug);
  } catch {
    notFound();
  }
  if (!post) notFound();

  let related: Awaited<ReturnType<typeof api.getBlogPosts>> = [];
  try {
    const all = await api.getBlogPosts();
    related = all.filter((p) => p.slug !== post.slug).slice(0, 3);
  } catch {
    related = [];
  }

  return (
    <>
      <ReadingProgress />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: post.title,
          description: post.excerpt,
          image: mediaUrl(post.cover_image),
          datePublished: post.created_at,
          dateModified: post.created_at,
          author: { "@type": "Organization", name: SITE_NAME },
          publisher: { "@type": "Organization", name: SITE_NAME },
        }}
      />
      <BlogDetailContent slug={slug} initial={post} initialRelated={related} />
    </>
  );
}
