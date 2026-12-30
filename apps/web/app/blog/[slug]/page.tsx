import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JournalImage } from "@/components/blog/JournalImage";
import Link from "next/link";
import { getAllPostMetas, getPostBySlug, getRelatedPosts } from "@/lib/blog";
import { matchPostDestinations } from "@/lib/blog/destination-links";
import { buildBlogPostingJsonLd } from "@/lib/seo/blog-posting";
import { Breadcrumbs } from "@/components/blog/Breadcrumbs";
import { RelatedDestinations } from "@/components/blog/RelatedDestinations";
import { ReadingProgressBar } from "@/components/blog/ReadingProgressBar";
import { TableOfContents } from "@/components/blog/TableOfContents";
import { ShareButtons } from "@/components/blog/ShareButtons";
import { NewsletterCTA } from "@/components/blog/NewsletterCTA";
import { BlogCard } from "@/components/blog/BlogCard";
import { ViewTracker } from "@/components/blog/ViewTracker";
import { ProseWrapper } from "@/components/blog/MDXComponents";
import { FadeInOnScroll } from "@/components/landing/FadeInOnScroll";
import { isAllowedAffiliateUrl } from "@faroway/constants";
import { buildHotelPartnerLinks } from "@/lib/affiliates/hotels";
import { buildActivityFallbackLinks } from "@/lib/affiliates/activities";
import { buildFlightFallbackLinks } from "@/lib/affiliates/flights";
import {
  buildAiraloUrl,
  buildSafetyWingUrl,
  buildTripEssentials,
  buildWiseUrl,
  isEsimAndInsuranceEnabled,
} from "@/lib/affiliates/essentials";
import type { AffiliateLinkResult } from "@/lib/affiliates/types";
import {
  BlogAffiliateSection,
  type BlogEssentialEntry,
} from "@/components/blog/BlogAffiliateSection";
import { MidArticleMonetization } from "@/components/blog/MidArticleMonetization";
import { KidsBookPromoCard } from "@/components/blog/KidsBookPromoCard";
import { extractBlogMonetizationContext } from "@/components/blog/blog-context";
import { splitArticleHtmlForMidInsert } from "@/lib/blog/split-html";
import { buildAsiaEssentialsBundle } from "@/lib/monetization/offers";

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://www.faroway.ai";

export async function generateStaticParams() {
  return (await getAllPostMetas()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();
  const shareImage = `/blog/${encodeURIComponent(post.slug)}/opengraph-image`;

  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      title: post.title,
      description: post.description,
      type: "article",
      publishedTime: post.date,
      modifiedTime: post.lastUpdated || post.date,
      authors: [post.author.name],
      tags: post.tags,
      images: [{ url: shareImage, width: 1200, height: 630, alt: post.title }],
      url: `/blog/${post.slug}`,
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description,
      images: [shareImage],
    },
  };
}

// ---- Security helpers ----
function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function isSafeUrl(url: string): boolean {
  const trimmed = url.trim().toLowerCase();
  // Block javascript:, data:, vbscript: protocols
  if (/^(javascript|data|vbscript)\s*:/i.test(trimmed)) return false;
  // Allow relative URLs, http(s), mailto, tel
  return (
    /^(https?:\/\/|mailto:|tel:|\/|#|\.)/.test(trimmed) ||
    !trimmed.includes(":")
  );
}

function sanitizeUrl(url: string): string {
  return isSafeUrl(url) ? url : "#";
}

// ---- Markdown-to-HTML renderer ----
function renderMarkdown(md: string): string {
  // Step 1: Escape all raw HTML in source to prevent XSS.
  // Preserve markdown syntax characters (*, #, -, [, ], etc.)
  // but neutralize any HTML tags/attributes in the source content.

  // Extract fenced code blocks first (preserve their content verbatim)
  const codeBlocks: string[] = [];
  let escaped = md.replace(/```(\w*)\n([\s\S]*?)```/g, (_m, lang, code) => {
    const idx = codeBlocks.length;
    codeBlocks.push(
      `<pre><code class="language-${escapeHtml(lang)}">${escapeHtml(code)}</code></pre>`,
    );
    return `\n%%CODEBLOCK_${idx}%%\n`;
  });

  // Escape HTML in the remaining content
  escaped = escapeHtml(escaped);

  // Step 2: Apply inline markdown transformations (on escaped content)
  let html = escaped
    // Inline code (single backticks) — before other inline transforms
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    // Images — validate src URL
    .replace(
      /!\[([^\]]*)\]\(([^)]+)\)/g,
      (_m, alt, src) =>
        `<img src="${sanitizeUrl(src)}" alt="${alt}" loading="lazy" />`,
    )
    // Links — validate href URL
    .replace(
      /\[([^\]]+)\]\(([^)]+)\)/g,
      (_m, text, href) => `<a href="${sanitizeUrl(href)}">${text}</a>`,
    )
    // Bold (must be before italic)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    // Italic
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    // HR
    .replace(/^---$/gm, "<hr />")
    // Headings (h3 before h2 before h1 — most specific first)
    // Decode HTML entities before slugifying so IDs match TableOfContents anchors
    .replace(/^### (.+)$/gm, (_m, t) => {
      const id = t
        .replace(/<[^>]+>/g, "")
        .replace(/&amp;/g, "&")
        .replace(/&#39;|&apos;/g, "'")
        .replace(/&quot;/g, '"')
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      return `<h3 id="${id}">${t}</h3>`;
    })
    .replace(/^## (.+)$/gm, (_m, t) => {
      const id = t
        .replace(/<[^>]+>/g, "")
        .replace(/&amp;/g, "&")
        .replace(/&#39;|&apos;/g, "'")
        .replace(/&quot;/g, '"')
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      return `<h2 id="${id}">${t}</h2>`;
    })
    .replace(/^# (.+)$/gm, (_m, t) => {
      const id = t
        .replace(/<[^>]+>/g, "")
        .replace(/&amp;/g, "&")
        .replace(/&#39;|&apos;/g, "'")
        .replace(/&quot;/g, '"')
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      return `<h1 id="${id}">${t}</h1>`;
    });

  // Step 3: Restore code blocks
  html = html.replace(
    /%%CODEBLOCK_(\d+)%%/g,
    (_m, idx) => codeBlocks[Number(idx)],
  );

  // Step 4: Process block-level elements (paragraphs, lists, blockquotes, tables)
  const lines = html.split("\n");
  const out: string[] = [];
  let inList = false;
  let listType = "";
  let inBlockquote = false;
  const bqLines: string[] = [];

  const parseTableRow = (row: string): string[] =>
    row
      .replace(/^\||\|$/g, "")
      .split("|")
      .map((c) => c.trim());

  const isSeparatorRow = (row: string): boolean =>
    /^\|[\s:-]+\|/.test(row) &&
    parseTableRow(row).every((c) => /^:?-+:?$/.test(c));

  const flushBlockquote = () => {
    if (!inBlockquote) return;
    // Group consecutive blockquote lines into paragraphs split by empty > lines
    const paragraphs: string[][] = [[]];
    for (const l of bqLines) {
      if (l.trim() === "") {
        if (paragraphs[paragraphs.length - 1].length > 0) paragraphs.push([]);
      } else {
        paragraphs[paragraphs.length - 1].push(l);
      }
    }
    out.push("<blockquote>");
    for (const p of paragraphs) {
      if (p.length > 0) out.push(`<p>${p.join(" ")}</p>`);
    }
    out.push("</blockquote>");
    bqLines.length = 0;
    inBlockquote = false;
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Blockquote continuation
    if (/^&gt; ?/.test(line)) {
      if (inList) {
        out.push(`</${listType}>`);
        inList = false;
      }
      inBlockquote = true;
      bqLines.push(line.replace(/^&gt; ?/, ""));
      continue;
    }
    if (inBlockquote) flushBlockquote();

    // Table detection: line starts with |, next line is a separator row
    if (
      /^\|/.test(line) &&
      i + 1 < lines.length &&
      isSeparatorRow(lines[i + 1])
    ) {
      if (inList) {
        out.push(`</${listType}>`);
        inList = false;
      }
      const headers = parseTableRow(line);
      out.push('<div class="overflow-x-auto my-6"><table>');
      out.push("<thead><tr>");
      for (const h of headers) out.push(`<th>${h}</th>`);
      out.push("</tr></thead>");
      i++; // skip separator row
      out.push("<tbody>");
      while (i + 1 < lines.length && /^\|/.test(lines[i + 1])) {
        i++;
        const cells = parseTableRow(lines[i]);
        out.push("<tr>");
        for (const c of cells) out.push(`<td>${c}</td>`);
        out.push("</tr>");
      }
      out.push("</tbody></table></div>");
      continue;
    }

    if (/^- /.test(line)) {
      if (!inList || listType !== "ul") {
        if (inList) out.push(`</${listType}>`);
        out.push("<ul>");
        inList = true;
        listType = "ul";
      }
      out.push(`<li>${line.slice(2)}</li>`);
    } else if (/^\d+\. /.test(line)) {
      if (!inList || listType !== "ol") {
        if (inList) out.push(`</${listType}>`);
        out.push("<ol>");
        inList = true;
        listType = "ol";
      }
      out.push(`<li>${line.replace(/^\d+\. /, "")}</li>`);
    } else {
      if (inList) {
        out.push(`</${listType}>`);
        inList = false;
      }
      if (
        /^<(h[1-3]|pre|hr|img|ul|ol|blockquote|table|code)/.test(line) ||
        line.trim() === ""
      ) {
        out.push(line);
      } else if (line.trim()) {
        out.push(`<p>${line}</p>`);
      }
    }
  }
  if (inBlockquote) flushBlockquote();
  if (inList) out.push(`</${listType}>`);

  return out.join("\n");
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [post, related] = await Promise.all([
    getPostBySlug(slug),
    getRelatedPosts(slug, 3),
  ]);
  if (!post) notFound();

  const postUrl = `${baseUrl}/blog/${post.slug}`;
  const contentHtml = renderMarkdown(post.content);
  const destinationLinks = matchPostDestinations(post);
  const blogPostingJsonLd = buildBlogPostingJsonLd(post, baseUrl);

  const categorySlug = post.category.toLowerCase().replace(/\s+/g, "-");
  const isFinancialContent =
    categorySlug === "money" ||
    post.tags.some((tag) => /credit|finance|bank|rewards/i.test(tag));
  const referencedYear = post.title.match(/\b(20\d{2})\b/)?.[1];
  const isDatedFinancialContent =
    isFinancialContent &&
    referencedYear !== undefined &&
    Number(referencedYear) < new Date().getFullYear();

  const monetization = extractBlogMonetizationContext(post);
  const trackingId = `blog-${post.slug}`;
  const asiaEssentials =
    monetization.asiaCluster &&
    monetization.destinationLabel &&
    monetization.country
      ? buildAsiaEssentialsBundle({
          cityLabel: monetization.destinationLabel,
          countryLabel: monetization.country,
          isMainlandChina:
            monetization.asiaCluster === "china" &&
            monetization.country.toLowerCase() === "china",
          trackingId,
        })
      : null;
  const showMidArticle = Boolean(
    monetization.cardTopic || (monetization.asiaCluster && asiaEssentials),
  );
  const { before: contentBeforeMid, after: contentAfterMid } = showMidArticle
    ? splitArticleHtmlForMidInsert(contentHtml)
    : { before: contentHtml, after: "" };
  const keepAllowed = (
    link: AffiliateLinkResult | null | undefined,
  ): AffiliateLinkResult | null =>
    link && link.url && isAllowedAffiliateUrl(link.url) ? link : null;

  const stayLinks = monetization.destination
    ? (() => {
        const result = buildHotelPartnerLinks({
          destination: monetization.destination,
          campaign: trackingId,
        });
        return [result.primary, ...result.alternatives]
          .filter((l): l is AffiliateLinkResult => Boolean(keepAllowed(l)))
          .slice(0, 3);
      })()
    : [];

  const activityLinks = monetization.destination
    ? buildActivityFallbackLinks({
        destination: monetization.destination,
        trackingId,
      })
        .filter((l) => Boolean(keepAllowed(l)))
        .slice(0, 3)
    : [];

  const flightLinks = buildFlightFallbackLinks({
    destinationCity: monetization.destination,
    departureDate: "",
    trackingId,
  }).filter((l) => Boolean(keepAllowed(l)));

  const showEsimAndInsurance = isEsimAndInsuranceEnabled();

  const essentialsEntries: BlogEssentialEntry[] = monetization.destination
    ? (() => {
        const built = buildTripEssentials({
          destination: monetization.destination,
          country: monetization.country,
          targetCurrency: monetization.currency,
          trackingId,
        });
        const items: BlogEssentialEntry[] = [
          { key: "esim", title: "eSIM Data", link: built.esim },
          {
            key: "insurance",
            title: "Travel Insurance",
            link: built.insurance,
          },
          { key: "carRental", title: "Car Rental", link: built.carRental },
          { key: "visa", title: "Entry & Visas", link: built.visa },
          { key: "fx", title: "Travel Money", link: built.fx },
        ];
        return items.filter((item) => Boolean(keepAllowed(item.link)));
      })()
    : (
        [
          ...(showEsimAndInsurance
            ? ([
                {
                  key: "esim",
                  title: "eSIM Data",
                  link: buildAiraloUrl({ trackingId }),
                },
                {
                  key: "insurance",
                  title: "Travel Insurance",
                  link: buildSafetyWingUrl({ trackingId }),
                },
              ] satisfies BlogEssentialEntry[])
            : []),
          {
            key: "fx",
            title: "Travel Money",
            link: buildWiseUrl({}),
          },
        ] satisfies BlogEssentialEntry[]
      ).filter((item) => Boolean(keepAllowed(item.link)));

  const financialLinks = isFinancialContent
    ? {
        fx: keepAllowed(
          buildWiseUrl({
            destination: monetization.country,
            targetCurrency: monetization.currency,
          }),
        ),
        insurance: showEsimAndInsurance
          ? keepAllowed(
              buildSafetyWingUrl({
                destination: monetization.destination,
                trackingId,
              }),
            )
          : null,
      }
    : undefined;
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: baseUrl },
      {
        "@type": "ListItem",
        position: 2,
        name: "Blog",
        item: `${baseUrl}/blog`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: post.category,
        item: `${baseUrl}/blog/category/${categorySlug}`,
      },
      { "@type": "ListItem", position: 4, name: post.title, item: postUrl },
    ],
  };

  return (
    <>
      <ReadingProgressBar />
      <ViewTracker slug={post.slug} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(blogPostingJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <main id="main-content" tabIndex={-1} className="min-h-screen">
        {/* ===== Immersive Cinematic Hero ===== */}
        <div
          data-surface="dark"
          className="relative w-full min-h-[50vh] md:min-h-[70vh] overflow-hidden flex items-end"
        >
          <JournalImage
            src={post.coverImage}
            alt={post.coverImageAlt || post.title}
            fill
            className="object-cover"
            priority
            sizes="100vw"
          />
          {/* Multi-layer overlays */}
          <div className="absolute inset-0 bg-black/50" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-transparent to-transparent" />
          <div className="absolute inset-0 bg-[#143D46]/15" />

          {/* Hero content overlay */}
          <div className="relative z-10 w-full pb-10 md:pb-16 pt-32">
            <div className="container mx-auto px-4 sm:px-6 max-w-7xl">
              <div className="max-w-3xl">
                {/* Breadcrumbs */}
                <Breadcrumbs
                  variant="dark"
                  items={[
                    { label: "Home", href: "/" },
                    { label: "Blog", href: "/blog" },
                    {
                      label: post.category,
                      href: `/blog/category/${categorySlug}`,
                    },
                    { label: post.title },
                  ]}
                />

                {/* Category pill */}
                <Link
                  href={`/blog/category/${categorySlug}`}
                  className="inline-flex min-h-11 items-center px-4 py-1.5 bg-[#143D46]/90 border border-white/25 text-[#FFF5EE] backdrop-blur-sm rounded-full text-sm font-semibold mb-5 hover:bg-[#143D46] transition-colors"
                >
                  {post.category}
                </Link>

                {/* Title */}
                <h1 className="font-editorial text-3xl sm:text-4xl md:text-5xl lg:text-[3.5rem] font-extrabold text-white leading-[1.1] tracking-tight mb-5">
                  {post.title}
                </h1>

                {/* Description */}
                <p className="text-lg md:text-xl text-white/90 leading-relaxed mb-8 max-w-2xl">
                  {post.description}
                </p>

                {/* Author row + share */}
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <JournalImage
                      src={post.author.avatar}
                      fallbackSrc="/icon.png"
                      alt={post.author.name}
                      width={44}
                      height={44}
                      className="rounded-full shrink-0 ring-2 ring-white/20"
                    />
                    <div className="min-w-0">
                      <p className="font-semibold text-white text-sm">
                        {post.author.name}
                      </p>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm text-white/80">
                        <time dateTime={post.date}>
                          {new Date(post.date).toLocaleDateString("en-US", {
                            month: "long",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </time>
                        <span>·</span>
                        <span>{post.readingTime} min read</span>
                      </div>
                    </div>
                  </div>
                  <ShareButtons
                    variant="dark"
                    url={postUrl}
                    title={post.title}
                    description={post.description}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ===== Decorative gradient separator ===== */}
        <div className="flex justify-center py-8">
          <div className="h-1 w-24 bg-gradient-to-r from-[#C03A31] to-[#143D46] rounded-full" />
        </div>

        {/* ===== Content + TOC ===== */}
        <div className="container mx-auto px-4 sm:px-6 max-w-7xl">
          <div className="flex gap-16 max-w-7xl mx-auto mt-8">
            {/* Article content */}
            <article className="max-w-[720px] mx-auto flex-1 min-w-0">
              {(() => {
                const topicText = `${post.title} ${post.category} ${post.tags.join(" ")}`;
                const bodySample = post.content || "";
                const isFinanceTaxContent =
                  isFinancialContent ||
                  /\b(tax|credit score|bankruptcy|debt|apr|insurance)\b/i.test(
                    topicText,
                  );
                const isHealthContent =
                  /\b(vaccine|vaccination|medical|health|malaria|medication|doctor|illness|altitude sickness|pregnant)\b/i.test(
                    `${topicText} ${bodySample}`,
                  );
                const isVisaLegalContent =
                  /\b(visa|immigration|passport|entry requirement|customs|legal|law|international driving permit)\b/i.test(
                    topicText,
                  ) ||
                  /\b(visa[- ]free|tourist visa|e-visa|etias|schengen|customs declaration|international driving permit)\b/i.test(
                    bodySample,
                  );
                const isSafetyContent =
                  /\b(safe|safety|crime|scam|solo female)\b/i.test(topicText);

                if (isFinanceTaxContent) {
                  return (
                    <aside
                      role="note"
                      aria-label="Advertiser and financial disclosure"
                      className="mb-8 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-relaxed text-amber-950"
                    >
                      <p>
                        <strong>
                          {isDatedFinancialContent
                            ? `Advertiser & Editorial Disclosure — This article references ${referencedYear} terms. `
                            : "Advertiser & Editorial Disclosure — Financial terms can change. "}
                        </strong>
                        All dollar amounts, annual fees, statement credits,
                        point valuations, percentages, and welcome-offer figures
                        below are approximate historical estimates for
                        educational reference only—not financial, legal, or tax
                        advice. Card terms, fees, and portal multipliers change
                        frequently without notice; always verify live rates,
                        fees, and terms directly with the card issuer before
                        applying.{" "}
                        <Link
                          href="/disclosure"
                          className="font-semibold text-[#143D46] underline hover:text-primary-700"
                        >
                          Read our Disclosure
                        </Link>
                        .
                      </p>
                    </aside>
                  );
                }

                if (isHealthContent) {
                  return (
                    <aside
                      role="note"
                      aria-label="Health and safety information notice"
                      className="mb-8 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-relaxed text-amber-950"
                    >
                      <p>
                        <strong>
                          Health, Safety &amp; Figures Notice — Informational
                          only, not medical advice.{" "}
                        </strong>
                        Health risks, vaccination rules, medication entry
                        policies, prices, and figures change frequently. Always
                        consult a licensed healthcare provider or travel
                        medicine clinic and official government advisories (such
                        as the CDC or WHO) before traveling.{" "}
                        <Link
                          href="/terms"
                          className="font-semibold text-[#143D46] underline hover:text-primary-700"
                        >
                          Terms of Service
                        </Link>
                        .
                      </p>
                    </aside>
                  );
                }

                if (isVisaLegalContent) {
                  return (
                    <aside
                      role="note"
                      aria-label="Entry and legal information notice"
                      className="mb-8 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-relaxed text-amber-950"
                    >
                      <p>
                        <strong>
                          Entry, Legal &amp; Figures Notice — Informational
                          only, not legal or immigration advice.{" "}
                        </strong>
                        Visa rules, entry fees, stay limits, customs rules, and
                        prices below are approximate historical estimates that
                        change without notice. Verify all entry requirements and
                        fees directly with the destination’s official embassy or
                        government portal before booking.{" "}
                        <Link
                          href="/terms"
                          className="font-semibold text-[#143D46] underline hover:text-primary-700"
                        >
                          Terms of Service
                        </Link>
                        .
                      </p>
                    </aside>
                  );
                }

                if (isSafetyContent) {
                  return (
                    <aside
                      role="note"
                      aria-label="Travel safety and estimates notice"
                      className="mb-8 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-relaxed text-amber-950"
                    >
                      <p>
                        <strong>
                          Travel Safety &amp; Figures Notice — Informational
                          reference only.{" "}
                        </strong>
                        Local safety conditions, neighborhood dynamics, transit
                        fares, and prices change rapidly and may differ from
                        when this article was written. Always check official
                        government travel advisories (such as{" "}
                        <a
                          href="https://travel.state.gov"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-semibold text-[#143D46] underline hover:text-primary-700"
                        >
                          travel.state.gov
                        </a>
                        ) and local authorities before traveling.{" "}
                        <Link
                          href="/terms"
                          className="font-semibold text-[#143D46] underline hover:text-primary-700"
                        >
                          Terms &amp; Disclaimers
                        </Link>
                        .
                      </p>
                    </aside>
                  );
                }

                return (
                  <aside
                    role="note"
                    aria-label="Editorial accuracy and figures notice"
                    className="mb-8 rounded-xl border border-[#DCE5E3] bg-[#FAF8F3] p-4 text-xs sm:text-sm leading-relaxed text-[#374B50]"
                  >
                    <p>
                      <strong className="text-[#0B2228]">
                        Editorial Accuracy &amp; Figures Notice:{" "}
                      </strong>
                      All prices, dollar amounts, fees, hours, transit fares,
                      and figures in this guide are approximate historical
                      estimates for general informational reference only and may
                      have changed since publication. Always verify critical
                      details directly with official providers before booking or
                      traveling.{" "}
                      <Link
                        href="/terms"
                        className="font-semibold text-[#143D46] underline hover:text-primary-700"
                      >
                        Terms &amp; Disclaimers
                      </Link>
                      .
                    </p>
                  </aside>
                );
              })()}
              <ProseWrapper html={contentBeforeMid} />
              {showMidArticle ? (
                <MidArticleMonetization
                  postSlug={post.slug}
                  cardTopic={monetization.cardTopic}
                  asiaCluster={monetization.asiaCluster}
                  asiaEssentials={asiaEssentials}
                />
              ) : null}
              {contentAfterMid ? (
                <ProseWrapper html={contentAfterMid} dropCap={false} />
              ) : null}
              <RelatedDestinations matches={destinationLinks} />

              {!isFinancialContent &&
              /\b(paris|with[\s-]kids|family|toddlers?|children)\b/i.test(
                `${post.slug} ${post.title}`,
              ) ? (
                <KidsBookPromoCard
                  cityLabel={
                    /paris/i.test(`${post.slug} ${post.title}`)
                      ? "Paris"
                      : monetization.destinationLabel
                  }
                />
              ) : null}

              <BlogAffiliateSection
                postSlug={post.slug}
                destinationLabel={monetization.destinationLabel}
                plannerHref={monetization.plannerHref}
                isFinancialContent={isFinancialContent}
                stays={stayLinks}
                activities={activityLinks}
                flights={flightLinks}
                essentials={essentialsEntries}
                financialLinks={financialLinks}
              />

              {/* Tags */}
              <div className="mt-14 pt-6 border-t border-gray-200">
                <p className="text-xs font-semibold text-slate-600 uppercase tracking-wider mb-3">
                  Topics
                </p>
                <div className="flex flex-wrap gap-2">
                  {post.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-3 py-1.5 bg-primary-50 text-primary-800 rounded-full text-sm border border-primary-200 hover:bg-primary-100 transition-colors"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Author Bio — Editorial Card */}
              <div className="mt-10 p-6 bg-[#FAF8F3] border border-[#DCE5E3] rounded-2xl flex gap-5 items-start">
                <JournalImage
                  src={post.author.avatar}
                  fallbackSrc="/icon.png"
                  alt={post.author.name}
                  width={64}
                  height={64}
                  className="rounded-2xl flex-shrink-0 ring-2 ring-[#DCE5E3]"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
                    Written by
                  </p>
                  <p className="font-bold text-slate-900 text-lg">
                    {post.author.name}
                  </p>
                  <p className="text-slate-600 text-sm mt-1.5 leading-relaxed">
                    {post.author.bio}
                  </p>
                  {post.author.twitter && (
                    <a
                      href={`https://twitter.com/${post.author.twitter.replace("@", "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-1.5 text-sm text-primary-700 hover:text-primary-800 mt-1 transition-colors"
                    >
                      <svg
                        className="w-4 h-4"
                        fill="currentColor"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                      </svg>
                      {post.author.twitter}
                    </a>
                  )}
                </div>
              </div>

              <div className="mt-8">
                <ShareButtons
                  url={postUrl}
                  title={post.title}
                  description={post.description}
                />
              </div>

              <NewsletterCTA />
            </article>

            {/* Sidebar TOC */}
            <aside
              aria-label="Article navigation"
              className="hidden lg:block w-72 flex-shrink-0"
            >
              <TableOfContents content={post.content} />
            </aside>
          </div>

          {/* ===== Related Posts ===== */}
          {related.length > 0 && (
            <section className="max-w-7xl mx-auto py-16 mt-8">
              {/* Gradient separator */}
              <div className="flex justify-center mb-12">
                <div className="h-px w-full bg-gradient-to-r from-transparent via-gray-200 to-transparent" />
              </div>

              {/* Section badge pattern */}
              <div className="text-center mb-10">
                <span className="inline-block px-4 py-1.5 bg-primary-50 text-primary-800 rounded-full text-sm font-semibold border border-primary-200 mb-4">
                  Keep Reading
                </span>
                <h2 className="font-editorial text-3xl font-bold text-[#143D46]">
                  You Might Also Like
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {related.map((p, i) => (
                  <FadeInOnScroll key={p.slug} delay={i * 150}>
                    <BlogCard post={p} />
                  </FadeInOnScroll>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
    </>
  );
}
