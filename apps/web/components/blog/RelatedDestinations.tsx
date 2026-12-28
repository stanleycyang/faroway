import Link from "next/link";
import type { BlogDestinationMatch } from "@/lib/blog/destination-links";

export function RelatedDestinations({
  matches,
}: {
  matches: readonly BlogDestinationMatch[];
}) {
  if (matches.length === 0) {
    return (
      <p className="mt-10 text-sm text-slate-600">
        <Link
          href="/calculator"
          className="inline-flex min-h-11 items-center font-semibold text-primary-700 hover:text-primary-800"
        >
          Calculate free hotel nights for your next trip
        </Link>
      </p>
    );
  }

  return (
    <aside
      aria-label="Related destinations"
      className="mt-10 rounded-2xl border border-[#DCE5E3] bg-[#FAF8F3] p-6"
    >
      <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-600">
        Related Destination Guides
      </p>
      <ul className="space-y-4">
        {matches.map((match) => (
          <li key={match.slug}>
            <p className="font-semibold text-slate-900">
              {match.name}
              <span className="font-normal text-slate-600">
                {" "}
                · {match.country}
              </span>
            </p>
            <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm">
              <Link
                href={match.guideHref}
                className="inline-flex min-h-11 items-center font-medium text-primary-700 hover:text-primary-800"
              >
                {match.name} destination guide
              </Link>
              <Link
                href="/calculator"
                className="inline-flex min-h-11 items-center font-medium text-slate-700 hover:text-primary-700"
              >
                Model free hotel nights for {match.name}
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </aside>
  );
}
