"use client";

import { useEffect, useRef } from "react";
import { genesis } from "@/lib/genesis";
import { loop } from "@/lib/loop";
import { CRESCENT, moon, type Light } from "@/lib/moon";

const LAST = 0.9; // three quarters lit, when it leaves the window

/** The moon of my desktop. It makes itself when the page opens, and again when you click it. */
export default function Moon({ light = CRESCENT, still = false }: { light?: Light; still?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const nightRef = useRef<HTMLPreElement>(null);
  const dayRef = useRef<HTMLPreElement>(null);
  const first = moon(light);

  useEffect(() => {
    const el = box.current;
    if (!el || still) return;
    const page = document.documentElement;
    let { phase } = CRESCENT;
    let turn = 0;
    let lean = 0;
    let leanTo = 0;
    let film: ReturnType<typeof genesis> = null;
    let gone = false;

    // `data-intro` hides the page while it plays: "run", then "text", then "done".
    const play = async () => {
      const family = getComputedStyle(page).getPropertyValue("--font-geist-mono").trim() || "monospace";
      await document.fonts.load(`400 20px ${family}`, "@");
      if (gone) return;
      const say = (state: string) => () => {
        page.dataset.intro = state;
      };
      const end = () => {
        film = null;
        phase = CRESCENT.phase;
        turn = 0;
        say("done")();
      };
      film = scrollY > 80 ? null : genesis(el, family, { text: say("text"), end });
      if (!film) end();
    };
    if (page.dataset.intro === "run") play();

    const again = () => {
      if (film || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      page.dataset.intro = "run";
      play();
    };
    const follow = (e: PointerEvent) => {
      if (e.pointerType === "mouse") leanTo = (0.5 - e.clientY / innerHeight) * 0.5;
    };
    el.addEventListener("click", again);
    addEventListener("pointermove", follow, { passive: true });

    const run = loop(el, 12, (dt, calm) => {
      if (calm || film) return;
      const down = Math.min(Math.max(scrollY / (el.offsetTop + el.offsetHeight), 0), 1);
      const ease = 1 - Math.exp(-dt * 2.5);
      phase += (CRESCENT.phase + (LAST - CRESCENT.phase) * down - phase) * ease;
      lean += (leanTo - lean) * ease * 0.5;
      turn += dt * 0.05;
      const { night, day } = moon({ phase, tilt: CRESCENT.tilt + lean, turn });
      if (nightRef.current && nightRef.current.textContent !== night) nightRef.current.textContent = night;
      if (dayRef.current && dayRef.current.textContent !== day) dayRef.current.textContent = day;
    });

    return () => {
      gone = true;
      film?.stop();
      run.stop();
      el.removeEventListener("click", again);
      removeEventListener("pointermove", follow);
    };
  }, [still]);

  return (
    <div ref={box} className={still ? "moon" : "moon cursor-pointer"} aria-hidden="true">
      <pre ref={nightRef} className="text-night">
        {first.night}
      </pre>
      <pre ref={dayRef} className="day">
        {first.day}
      </pre>
    </div>
  );
}
