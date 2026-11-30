// Le QCM de SEC (sec/annales/qcm_examen.html) : une page HTML autonome,
// affichée en plein écran sous l'en-tête du site (h-14).
import type { Metadata } from "next";
import { mediaUrl } from "@/revision/lib/content";

export const dynamic = "force-static";
export const dynamicParams = false;
export const metadata: Metadata = { title: "QCM SEC" };

export default function QcmSecPage() {
  return (
    <iframe
      src={mediaUrl("sec/annales/qcm_examen.html")}
      title="SEC : QCM en conditions d'examen"
      className="fixed inset-x-0 top-14 z-10 h-[calc(100dvh-3.5rem)] w-full border-0 bg-white"
    />
  );
}
