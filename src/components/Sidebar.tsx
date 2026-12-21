"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ReadCheckbox, ReadProgress } from "@/components/ReadToggle";
import { allLessons, levelColor, levels, type ModuleGroup } from "@/lib/lessons";
import { useReadProgress } from "@/lib/progress";


export function SidebarNav() {
  const pathname = usePathname();
  return <NavList pathname={pathname} />;
}

// Rendered while the current URL is unknown (static shell); same list, no highlight.
export function SidebarNavFallback() {
  return <NavList pathname="" />;
}

function NavList({ pathname }: { pathname: string }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const filtered = levels
    .map((level) => ({
      ...level,
      modules: level.modules
        .map((m) => ({
          ...m,
          lessons: q
            ? m.lessons.filter((l) => `${l.title} ${l.summary} ${m.name}`.toLowerCase().includes(q))
            : m.lessons,
        }))
        .filter((m) => m.lessons.length > 0),
    }))
    .filter((level) => level.modules.length > 0);

  return (
    <nav aria-label="Course contents" className="flex flex-col gap-4">
      <div className="px-1">
        <ReadProgress total={allLessons.length} compact />
      </div>

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-left text-sm font-medium md:hidden"
        aria-expanded={open}
      >
        {open ? "Hide contents ▲" : "Show all 88 concepts ▼"}
      </button>

      <div className={`${open ? "flex" : "hidden"} flex-col gap-5 md:flex`}>
        <div className="relative">
          <span aria-hidden className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400">
            ⌕
          </span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search concepts…"
            aria-label="Search concepts"
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pr-3 pl-8 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-accent-300 focus:bg-white focus:ring-2 focus:ring-accent-100"
          />
        </div>

        {filtered.map((level) => (
          <section key={level.level}>
            <p className="mb-1.5 flex items-center gap-2 px-2 font-mono text-[11px] font-medium tracking-widest text-slate-500 uppercase">
              <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${levelColor[level.level]}`} />
              {level.level}
            </p>
            <div className="flex flex-col gap-0.5">
              {level.modules.map((mod) => (
                <Module
                  key={mod.name}
                  mod={mod}
                  pathname={pathname}
                  forceOpen={q.length > 0}
                  onNavigate={() => setOpen(false)}
                />
              ))}
            </div>
          </section>
        ))}
        {filtered.length === 0 && <p className="px-2 text-sm text-slate-400">No concepts match “{query}”.</p>}
      </div>
    </nav>
  );
}

function Module({
  mod,
  pathname,
  forceOpen,
  onNavigate,
}: {
  mod: ModuleGroup;
  pathname: string;
  forceOpen: boolean;
  onNavigate: () => void;
}) {
  const containsActive = mod.lessons.some((l) => pathname === `/lessons/${l.slug}`);
  const hasPublished = mod.lessons.some((l) => l.published);
  // null = follow the default; true/false = the visitor toggled it.
  const [toggled, setToggled] = useState<boolean | null>(null);
  const expanded =
    forceOpen || (toggled ?? (containsActive || ((pathname === "/" || pathname === "") && hasPublished)));
  const { readSlugs } = useReadProgress();
  const readCount = mod.lessons.filter((l) => readSlugs.includes(l.slug)).length;
  const complete = readCount === mod.lessons.length;

  return (
    <div>
      <button
        type="button"
        onClick={() => setToggled(!expanded)}
        aria-expanded={expanded}
        className={`group flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[13.5px] font-medium hover:bg-slate-100/70 ${
          containsActive ? "text-slate-950" : "text-slate-700"
        }`}
      >
        <svg
          aria-hidden
          viewBox="0 0 16 16"
          className={`h-3 w-3 shrink-0 text-slate-400 transition-transform ${expanded ? "rotate-90" : ""}`}
        >
          <path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <span className="flex-1">{mod.name}</span>
        <span
          className={`rounded-full px-1.5 font-mono text-[10.5px] tabular-nums ${
            complete ? "bg-emerald-100 text-emerald-700" : "text-slate-400"
          }`}
        >
          {readCount}/{mod.lessons.length}
        </span>
      </button>

      {expanded && (
        <ul className="mt-0.5 mb-1.5 ml-[13px] flex flex-col border-l border-slate-200">
          {mod.lessons.map((lesson) => {
            const href = `/lessons/${lesson.slug}`;
            const active = pathname === href;
            return (
              <li
                key={lesson.slug}
                className={`-ml-px flex items-start gap-2 border-l-2 py-1 pr-2 pl-2.5 text-[13px] leading-5 ${
                  active ? "border-accent-500 bg-accent-50/70" : "border-transparent hover:bg-slate-100/60"
                }`}
              >
                <span className="pt-[3px]">
                  <ReadCheckbox slug={lesson.slug} title={lesson.title} />
                </span>
                <Link
                  href={href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={`flex-1 ${
                    active
                      ? "font-medium text-accent-700"
                      : lesson.published
                        ? "text-slate-700 hover:text-slate-950"
                        : "text-slate-400 hover:text-slate-600"
                  }`}
                >
                  <span className="mr-1.5 font-mono text-[10.5px] text-slate-400 tabular-nums">
                    {String(lesson.number).padStart(2, "0")}
                  </span>
                  {lesson.title}
                </Link>
                {lesson.published && !active && (
                  <span
                    title="Lesson available"
                    aria-label="Lesson available"
                    className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-accent-400"
                  />
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
