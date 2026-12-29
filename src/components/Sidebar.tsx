"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ReadCheckbox } from "@/components/ReadToggle";
import {
  allLessons,
  getTrack,
  lessonOrder,
  publishedLessons,
  tracks,
  type Lesson,
  type ModuleGroup,
  type Track,
} from "@/lib/lessons";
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
  // A track the visitor picked, remembered only for the page they picked it on.
  const [picked, setPicked] = useState<{ id: string; path: string } | null>(null);
  const pathTrack = allLessons.find((l) => pathname === `/lessons/${l.slug}`)?.track;
  const activeId =
    picked && picked.path === pathname
      ? picked.id
      : (pathTrack ?? picked?.id ?? lessonOrder.at(-1)?.track ?? tracks[0].id);
  const track = getTrack(activeId);
  const q = query.trim().toLowerCase();
  const matches = (l: Lesson, mod: string, trackName: string) =>
    `${l.title} ${l.summary} ${mod} ${trackName}`.toLowerCase().includes(q);

  // While searching, look through every track; otherwise show the chosen one.
  const results = tracks
    .map((t) => ({
      track: t,
      modules: t.modules
        .map((m) => ({ ...m, lessons: m.lessons.filter((l) => matches(l, m.name, t.name)) }))
        .filter((m) => m.lessons.length > 0),
    }))
    .filter((r) => r.modules.length > 0);
  // When the current page isn't in this track, open its first module with a written
  // lesson (or simply its first module) so the list never looks empty.
  const trackModules = track.modules;
  const firstModule =
    pathTrack === track.id
      ? null
      : (trackModules.find((m) => m.lessons.some((l) => l.published)) ?? trackModules[0])?.name;

  return (
    <nav aria-label="Course contents" className="flex flex-col gap-4">
      <OverallProgress />
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-left text-sm font-medium md:hidden"
        aria-expanded={open}
      >
        {open ? "Hide contents ▲" : `Show contents (${allLessons.length} topics) ▼`}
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
            placeholder="Search all sections…"
            aria-label="Search all sections"
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pr-3 pl-8 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-accent-300 focus:bg-white focus:ring-2 focus:ring-accent-100"
          />
        </div>

        {q ? (
          <>
            {results.map(({ track: t, modules }) => (
              <section key={t.id}>
                <p className="mb-1.5 flex items-center gap-2 px-2 font-mono text-[11px] font-medium tracking-widest text-slate-500 uppercase">
                  <span aria-hidden>{t.icon}</span>
                  {t.name}
                </p>
                <div className="flex flex-col gap-0.5">
                  {modules.map((mod) => (
                    <Module key={mod.name} mod={mod} pathname={pathname} forceOpen onNavigate={() => setOpen(false)} />
                  ))}
                </div>
              </section>
            ))}
            {results.length === 0 && <p className="px-2 text-sm text-slate-400">No topics match “{query}”.</p>}
          </>
        ) : (
          <>
            <TrackPicker current={track} onPick={(id) => setPicked({ id, path: pathname })} />

            {track.hidden && (
              <p className="rounded-md bg-amber-50 px-2.5 py-1.5 text-[12px] leading-4 text-amber-800 ring-1 ring-amber-200">
                Hidden on the live site. It shows here because this is a dev build.
              </p>
            )}
            <div className="flex flex-col gap-0.5">
              {trackModules.map((mod) => (
                <Module
                  key={`${track.id}-${mod.name}`}
                  mod={mod}
                  pathname={pathname}
                  forceOpen={false}
                  defaultOpen={mod.name === firstModule}
                  onNavigate={() => setOpen(false)}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </nav>
  );
}

function TrackPicker({ current, onPick }: { current: Track; onPick: (id: string) => void }) {
  const [open, setOpen] = useState(false);
  const { readSlugs } = useReadProgress();
  const readIn = (t: Track) => t.lessons.filter((l) => readSlugs.includes(l.slug)).length;
  const done = readIn(current);
  const pct = current.lessons.length ? (done / current.lessons.length) * 100 : 0;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="listbox"
        title={current.tagline}
        className="flex w-full items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-left hover:border-slate-300"
      >
        <span aria-hidden className="text-base leading-none">
          {current.icon}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-display text-[14px] leading-tight font-semibold text-slate-900">
            <span className="mr-1 font-mono text-[11px] font-normal text-slate-400">{current.number}.</span>
            {current.name}
          </span>
          <span className="mt-1 block h-1 overflow-hidden rounded-full bg-slate-100">
            <span className="block h-full rounded-full bg-emerald-500" style={{ width: `${pct}%` }} />
          </span>
        </span>
        <span className="font-mono text-[10.5px] text-slate-400 tabular-nums">
          {done}/{current.lessons.length}
        </span>
        <svg
          aria-hidden
          viewBox="0 0 16 16"
          className={`h-3 w-3 shrink-0 text-slate-400 transition-transform ${open ? "rotate-180" : ""}`}
        >
          <path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>
      {open && (
        <ul
          role="listbox"
          aria-label="Sections"
          className="absolute inset-x-0 top-full z-20 mt-1 max-h-[60vh] overflow-y-auto rounded-lg border border-slate-200 bg-white p-1 shadow-lg"
        >
          {tracks.map((t) => {
            const selected = t.id === current.id;
            return (
              <li key={t.id}>
                <button
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => {
                    onPick(t.id);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[13px] ${
                    selected ? "bg-accent-50 font-semibold text-accent-700" : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <span className="w-5 shrink-0 text-right font-mono text-[10.5px] text-slate-400 tabular-nums">
                    {t.number}
                  </span>
                  <span aria-hidden>{t.icon}</span>
                  <span className="flex-1">{t.name}</span>
                  {t.hidden && (
                    <span className="rounded bg-amber-100 px-1 font-mono text-[9.5px] text-amber-800 uppercase">
                      hidden
                    </span>
                  )}
                  <span className="font-mono text-[10.5px] text-slate-400 tabular-nums">
                    {readIn(t)}/{t.lessons.length}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function Module({
  mod,
  pathname,
  forceOpen,
  defaultOpen = false,
  onNavigate,
}: {
  mod: ModuleGroup;
  pathname: string;
  forceOpen: boolean;
  defaultOpen?: boolean;
  onNavigate: () => void;
}) {
  const containsActive = mod.lessons.some((l) => pathname === `/lessons/${l.slug}`);
  const hasPublished = mod.lessons.some((l) => l.published);
  // null = follow the default; true/false = the visitor toggled it.
  const [toggled, setToggled] = useState<boolean | null>(null);
  const expanded =
    forceOpen ||
    (toggled ?? (containsActive || defaultOpen || ((pathname === "/" || pathname === "") && hasPublished)));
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

// Overall progress across every section, shown at the top of the sidebar.
function OverallProgress() {
  const { readSlugs } = useReadProgress();
  const read = new Set(readSlugs);
  const total = allLessons.length;
  const done = allLessons.filter((l) => read.has(l.slug)).length;
  const lessonsDone = publishedLessons.filter((l) => read.has(l.slug)).length;
  const pct = total ? (done / total) * 100 : 0;
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2.5">
      <div className="flex items-baseline justify-between gap-2">
        <span className="font-mono text-[10.5px] font-medium tracking-widest text-slate-500 uppercase">Completed</span>
        <span className="font-mono text-[11px] text-slate-500 tabular-nums">
          {pct < 10 && pct > 0 ? pct.toFixed(1) : Math.round(pct)}%
        </span>
      </div>
      <p className="mt-0.5 text-[13px] text-slate-600">
        <span className="font-display text-xl font-bold text-slate-900 tabular-nums">{done}</span>
        <span className="text-slate-400"> / {total} topics</span>
      </p>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
        <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${pct}%` }} />
      </div>
      <p className="mt-1.5 text-[11.5px] text-slate-500">
        {lessonsDone} of {publishedLessons.length} written lessons read
      </p>
    </div>
  );
}
