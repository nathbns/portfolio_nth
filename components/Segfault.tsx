"use client";

import { useSyncExternalStore } from "react";

// FNV-1a over the path, so every missing page faults at its own address.
function address(path: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < path.length; i++) {
    h ^= path.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return `0x00007f${(h >>> 0).toString(16).padStart(8, "0")}`;
}

const never = () => () => {};

export default function Segfault() {
  // One 404 is built for every address: only the browser knows which one it is.
  const path = useSyncExternalStore(never, () => location.pathname, () => null);
  const where = path === null ? "" : `si_addr ${address(path)}: nothing is mapped at ${path}`;

  return (
    <pre className="mt-4 max-w-full font-mono text-[13px] leading-relaxed whitespace-pre-wrap text-soft [overflow-wrap:anywhere]">
      {`Segmentation fault (core dumped)\n${where}`}
    </pre>
  );
}
