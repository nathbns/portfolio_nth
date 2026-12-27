"use client";

import { useRef } from "react";
import { lit } from "@/lib/moon";

const LONG = 140;
const NIGHT = ".".repeat(LONG);

/** A line of a table of contents. Under the pointer, a light goes along its dots. */
export default function Row({
  title,
  href,
  end,
  children,
}: {
  title: string;
  href?: string;
  end: string;
  children: React.ReactNode;
}) {
  const dots = useRef<HTMLSpanElement>(null);
  const frame = useRef(0);

  function shine() {
    const el = dots.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    cancelAnimationFrame(frame.current);
    const seen = Math.min(Math.ceil(el.clientWidth / 7.2), LONG);
    const start = performance.now();
    const step = (now: number) => {
      const at = ((now - start) / 700) * (seen + 16) - 8;
      if (at > seen + 8) {
        el.textContent = NIGHT;
        return;
      }
      let line = "";
      for (let i = 0; i < seen; i++) line += lit(0.8 * Math.exp(-(((i - at) / 4) ** 2)));
      el.textContent = line;
      frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
  }

  return (
    <li className="group relative" onPointerEnter={href ? shine : undefined}>
      <div className="flex items-baseline gap-3">
        <h3 className="font-medium text-bright">
          {href ? (
            <a href={href} target="_blank" rel="noopener noreferrer" className="after:absolute after:inset-0">
              {title}
            </a>
          ) : (
            title
          )}
        </h3>
        <span
          ref={dots}
          aria-hidden="true"
          className="min-w-0 flex-1 overflow-hidden font-mono text-[12px] whitespace-nowrap text-night transition-colors duration-300 group-hover:text-soft"
        >
          {NIGHT}
        </span>
        <span className="shrink-0 font-mono text-[13px] text-soft tabular-nums">{end}</span>
      </div>
      <p className="mt-0.5 max-w-[52ch] text-soft">{children}</p>
    </li>
  );
}
