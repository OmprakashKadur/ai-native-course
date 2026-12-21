"use client";

import { useEffect, useRef, useState } from "react";

type Heading = { id: string; text: string };

/** Right-rail outline of the lesson's sections, highlighting the one in view. */
export function OnThisPage() {
  const [headings, setHeadings] = useState<Heading[]>([]);
  const [active, setActive] = useState<string>("");
  const anchor = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Only this lesson's headings (a previously visited page may still be mounted but hidden).
    const root = anchor.current?.closest("[data-lesson]") ?? document;
    const els = Array.from(root.querySelectorAll<HTMLElement>("article.prose h2[id]"));
    setHeadings(els.map((el) => ({ id: el.id, text: el.textContent ?? "" })));
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "0px 0px -70% 0px" },
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={anchor}>
      {headings.length > 0 && (
        <nav aria-label="On this page" className="text-[13px]">
          <p className="mb-3 font-mono text-[11px] font-medium tracking-widest text-slate-400 uppercase">
            On this page
          </p>
          <ul className="flex flex-col border-l border-slate-200">
            {headings.map((h) => (
              <li key={h.id}>
                <a
                  href={`#${h.id}`}
                  className={`-ml-px block border-l-2 py-1 pl-3 leading-5 transition-colors ${
                    active === h.id
                      ? "border-accent-500 font-medium text-accent-700"
                      : "border-transparent text-slate-500 hover:text-slate-900"
                  }`}
                >
                  {h.text}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}

/** Thin bar at the top of the window showing how far through the page you are. */
export function ScrollProgress() {
  const [pct, setPct] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setPct(max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);
  return (
    <div aria-hidden className="fixed inset-x-0 top-0 z-50 h-[3px] bg-transparent">
      <div
        className="h-full bg-gradient-to-r from-accent-500 to-accent2 transition-[width] duration-75"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
