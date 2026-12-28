import Link from "next/link";

interface Crumb {
  label: string;
  href?: string;
}

export function Breadcrumbs({
  items,
  variant = "light",
}: {
  items: Crumb[];
  variant?: "light" | "dark";
}) {
  const isDark = variant === "dark";
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.label,
      ...(item.href
        ? {
            item: `${process.env.NEXT_PUBLIC_BASE_URL || "https://www.faroway.ai"}${item.href}`,
          }
        : {}),
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <nav
        aria-label="Breadcrumb"
        data-surface={isDark ? "dark" : undefined}
        className={`text-sm ${isDark ? "text-white/80" : "text-slate-600"} mb-6`}
      >
        <ol className="flex flex-wrap items-center gap-1.5">
          {items.map((item, i) => (
            <li key={i} className="flex items-center gap-1.5">
              {i > 0 && (
                <span
                  aria-hidden="true"
                  className={isDark ? "text-white/60" : "text-slate-600"}
                >
                  /
                </span>
              )}
              {item.href ? (
                <Link
                  href={item.href}
                  className={`inline-flex min-h-11 items-center -my-2 ${
                    isDark ? "hover:text-white" : "hover:text-primary-700"
                  } transition-colors`}
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current="page"
                  className={`${isDark ? "text-white" : "text-slate-900"} font-medium`}
                >
                  {item.label}
                </span>
              )}
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}
