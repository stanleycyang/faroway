export interface BlogPostingSource {
  slug: string;
  title: string;
  description: string;
  date: string;
  lastUpdated?: string;
  category: string;
  author: { name: string };
}

/** BlogPosting JSON-LD for a published post. Callers escape `<` before injection. */
export function buildBlogPostingJsonLd(
  post: BlogPostingSource,
  baseUrl: string,
) {
  const postUrl = `${baseUrl}/blog/${post.slug}`;
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    image: `${baseUrl}/blog/${encodeURIComponent(post.slug)}/opengraph-image`,
    datePublished: post.date,
    dateModified: post.lastUpdated || post.date,
    articleSection: post.category,
    author: { "@type": "Person", name: post.author.name },
    publisher: {
      "@type": "Organization",
      name: "Faroway",
      logo: { "@type": "ImageObject", url: `${baseUrl}/icon.png` },
    },
    mainEntityOfPage: { "@type": "WebPage", "@id": postUrl },
  };
}
