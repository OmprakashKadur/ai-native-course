"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ReadCheckbox, ReadProgress } from "@/components/ReadToggle";
import { allLessons, levels, type ModuleGroup } from "@/lib/lessons";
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

  return (
    <nav aria-label="Course contents" className="flex flex-col gap-4">
      <div className="px-2">
        <ReadProgress total={allLessons.length} compact />
      </div>

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="rounded-md border border-slate-200 px-3 py-2 text-left text-sm font-medium md:hidden"
        aria-expanded={open}
      >
        {open ? "Hide contents ▲" : "Show contents ▼"}
      </button>

      <div className={`${open ? "flex" : "hidden"} flex-col gap-5 md:flex`}>
        {levels.map((level) => (
          <div key={level.level}>
            <p className="mb-1.5 px-2 font-mono text-[11px] font-medium tracking-widest text-slate-400 uppercase">
              {level.level}
            </p>
            <div className="flex flex-col gap-1">
              {level.modules.map((mod) => (
                <Module key={mod.name} mod={mod} pathname={pathname} onNavigate={() => setOpen(false)} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </nav>
  );
}

function Module({ mod, pathname, onNavigate }: { mod: ModuleGroup; pathname: string; onNavigate: () => void }) {
  const containsActive = mod.lessons.some((l) => pathname === `/lessons/${l.slug}`);
  const hasPublished = mod.lessons.some((l) => l.published);
  // null = follow the default; true/false = the visitor toggled it.
  const [toggled, setToggled] = useState<boolean | null>(null);
  const expanded = toggled ?? (containsActive || ((pathname === "/" || pathname === "") && hasPublished));
  const { readSlugs } = useReadProgress();
  const readCount = mod.lessons.filter((l) => readSlugs.includes(l.slug)).length;

  return (
    <div>
      <button
        type="button"
        onClick={() => setToggled(!expanded)}
        aria-expanded={expanded}
        className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm font-medium text-slate-800 hover:bg-slate-50"
      >
        <span
          aria-hidden
          className={`inline-block w-3 text-[10px] text-slate-400 transition-transform ${expanded ? "rotate-90" : ""}`}
        >
          ▶
        </span>
        <span className="flex-1">{mod.name}</span>
        <span className="font-mono text-[11px] text-slate-400 tabular-nums">
          {readCount}/{mod.lessons.length}
        </span>
      </button>

      {expanded && (
        <ul className="mt-0.5 mb-2 ml-3.5 flex flex-col gap-px border-l border-slate-100 pl-2">
          {mod.lessons.map((lesson) => {
            const href = `/lessons/${lesson.slug}`;
            const active = pathname === href;
            return (
              <li
                key={lesson.slug}
                className={`flex items-start gap-2.5 rounded-md px-2 py-1.5 text-[13px] leading-5 ${
                  active ? "bg-indigo-50 ring-1 ring-indigo-100" : "hover:bg-slate-50"
                }`}
              >
                <span className="pt-0.5">
                  <ReadCheckbox slug={lesson.slug} title={lesson.title} />
                </span>
                <Link
                  href={href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={`flex-1 ${
                    active
                      ? "font-medium text-indigo-700"
                      : lesson.published
                        ? "text-slate-700 hover:text-slate-950"
                        : "text-slate-400 hover:text-slate-600"
                  }`}
                >
                  <span className="mr-1 font-mono text-[11px] text-slate-400 tabular-nums">{lesson.number}.</span>
                  {lesson.title}
                  {!lesson.published && (
                    <span className="ml-1.5 rounded bg-slate-100 px-1 py-px font-mono text-[10px] text-slate-400">
                      soon
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
