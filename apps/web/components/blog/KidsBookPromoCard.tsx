import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, BookOpen, Download } from "lucide-react";

interface KidsBookPromoCardProps {
  cityLabel?: string;
}

/**
 * Tasteful editorial callout shown on Paris & family/kids travel articles.
 * Links to the free 3-page Paris Junior Explorer sample PDF and /kids-books.
 */
export function KidsBookPromoCard({ cityLabel }: KidsBookPromoCardProps) {
  const isParis = Boolean(cityLabel && /paris/i.test(cityLabel));

  return (
    <aside
      aria-label="Faroway Junior Explorer printable kids field book"
      className="my-10 rounded-2xl border border-[#C9D6D4] bg-[#FAF8F3] p-5 sm:p-6 shadow-xs"
    >
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
        <Link
          href="/kids-books"
          className="relative h-36 w-28 shrink-0 overflow-hidden rounded-xl border border-[#C9D6D4] bg-white shadow-sm block"
        >
          <Image
            src="/images/kids-books/paris/cover.jpg"
            alt="Faroway Junior Explorer Paris Field Book cover"
            fill
            sizes="112px"
            className="object-cover"
          />
        </Link>

        <div className="min-w-0 flex-1">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#C03A31]">
            <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Screen-Free Kids Printable · Ages 5–11</span>
          </div>
          <h3 className="font-editorial mt-1.5 text-xl font-bold text-[#0B2228]">
            {isParis
              ? "Visiting Paris with kids? Grab our printable Paris Field Book"
              : "Traveling with kids? Preview our Paris Junior Explorer Field Book"}
          </h3>
          <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-[#53676C]">
            Starring Gaspard the Gargoyle—16 illustrated pages of picture-icon
            Flight &amp; Bakery Bingo, a full-page Paris coloring scene, a
            solvable Métro maze, 12 museum-line “Would You Rather” cards, and a
            6-clue Golden Croissant mystery.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <a
              href="/downloads/faroway-paris-junior-explorer-sample.pdf"
              download="faroway-paris-junior-explorer-sample.pdf"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-[#143D46] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0B2228] transition-colors"
            >
              <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Free 3-Page Sample PDF</span>
            </a>
            <Link
              href="/kids-books"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[#647D80] bg-white px-4 py-2 text-xs font-semibold text-[#143D46] hover:bg-[#EFF5F3] transition-colors"
            >
              <span>Flip Through All 16 Pages</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </aside>
  );
}
