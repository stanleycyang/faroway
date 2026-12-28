import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ToolsNav } from "@/components/tools/ToolsNav";
import { TravelpayoutsDriveScript } from "@/components/affiliates/TravelpayoutsDriveScript";

export default function ToolsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="bg-[#FAF8F3] text-slate-900 min-h-screen">
      <TravelpayoutsDriveScript />
      <Header />
      <div className="pt-16 lg:pt-20">
        <ToolsNav />
        {children}
      </div>
      <Footer />
    </div>
  );
}
