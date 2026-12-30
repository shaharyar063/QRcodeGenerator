"use client";

import { createElement, useEffect, useRef, useState } from "react";

const BASE = "/doodle-qr/"; // folder inside /public. Add your basePath in front if the site uses one.

let loading: Promise<void> | null = null;
function loadWidget() {
  if (customElements.get("doodle-qr")) return Promise.resolve();
  loading ??= new Promise<void>((resolve, reject) => {
    const s = document.createElement("script");
    s.src = BASE + "doodle-qr.js";
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => {
      loading = null;
      s.remove();
      reject(new Error("Doodle QR did not load"));
    };
    document.head.append(s);
  });
  return loading;
}

type Props = { theme?: "light" | "dark"; link?: string; className?: string };

/** Loads only when the visitor scrolls near it, so it does not slow the page down. */
export default function DoodleQr({ theme = "light", link, className }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"wait" | "ready" | "failed">("wait");

  useEffect(() => {
    let alive = true;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        loadWidget().then(
          () => alive && setState("ready"),
          () => alive && setState("failed"),
        );
      },
      { rootMargin: "400px" },
    );
    if (box.current) io.observe(box.current);
    return () => {
      alive = false;
      io.disconnect();
    };
  }, []);

  return (
    <div ref={box} className={className} style={{ minHeight: state === "ready" ? undefined : 640 }}>
      {state === "ready" && createElement("doodle-qr", { base: BASE, theme, link })}
      {state !== "ready" && (
        <p
          className="flex items-center justify-center rounded-2xl bg-card p-6 text-center text-base text-muted-foreground"
          style={{ minHeight: 640 }}
        >
          {state === "failed"
            ? "The doodle QR maker did not load. Please refresh the page."
            : "Loading the handwritten QR maker…"}
        </p>
      )}
    </div>
  );
}
