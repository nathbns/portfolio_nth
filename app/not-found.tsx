import type { Metadata } from "next";
import Link from "next/link";
import Moon from "@/components/Moon";
import Segfault from "@/components/Segfault";

export const metadata: Metadata = { title: "Not found" };

export default function NotFound() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center overflow-clip px-6 py-14 text-center">
      <Moon still light={{ phase: Math.PI }} />
      <h1 className="mt-10 text-[22px] font-medium text-bright">New moon. There is nothing here.</h1>
      <Segfault />
      <p className="mt-6">
        <Link href="/" className="link">
          Back home
        </Link>
      </p>
    </main>
  );
}
