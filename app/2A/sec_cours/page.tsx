// Le parcours SEC (sec/parcours_sec.html) : tout le cours en une soirée, page HTML
// autonome affichée en plein écran sous l'en-tête du site (h-14).
import type { Metadata } from "next";
import { mediaUrl } from "@/revision/lib/content";

export const dynamic = "force-static";
export const dynamicParams = false;
export const metadata: Metadata = { title: "Cours SEC" };

export default function SecCoursPage() {
  return (
    <iframe
      src={mediaUrl("sec/parcours_sec.html")}
      title="SEC : tout le cours en une soirée"
      className="fixed inset-x-0 top-14 z-10 h-[calc(100dvh-3.5rem)] w-full border-0 bg-white"
    />
  );
}
