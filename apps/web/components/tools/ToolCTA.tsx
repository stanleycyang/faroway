import Link from "next/link";
import { Sparkles } from "lucide-react";

interface ToolCTAProps {
  destination?: string;
  title?: string;
  description?: string;
}

export function ToolCTA({
  title = "Cover Your Next Trip With Points",
  description = "Model your monthly dining, grocery, and travel spend to see which 2027 travel cards deliver real Year-1 net value after annual fees.",
  destination,
}: ToolCTAProps) {
  return (
    <section className="bg-[#143D46] py-16">
      <div className="max-w-4xl mx-auto px-6 text-center">
        <h2 className="font-editorial text-3xl md:text-4xl font-bold text-white mb-4">
          {title}
        </h2>
        <p className="text-lg text-[#EFF5F3]/90 mb-8 max-w-xl mx-auto">
          {description}
        </p>
        <Link
          href="/calculator"
          className="inline-flex min-h-11 items-center gap-2 bg-[#FAF8F3] hover:bg-[#EFF5F3] text-[#143D46] px-8 py-4 rounded-full text-lg font-semibold shadow-xl hover:shadow-2xl motion-safe:hover:-translate-y-0.5 transition-all"
        >
          <Sparkles className="w-5 h-5" aria-hidden="true" />
          {destination
            ? `Model Points for ${destination}`
            : "Open 2027 Points Calculator"}
        </Link>
      </div>
    </section>
  );
}
