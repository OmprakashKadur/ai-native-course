"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { sections, type Lesson } from "@/lib/lessons";

function StatusDot({ status, active }: { status: Lesson["status"]; active: boolean }) {
  if (status === "done") {
    return (
      <span
        aria-label="completed"
        className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-[11px] text-emerald-600"
      >
        ✓
      </span>
    );
  }
  if (status === "current") {
    return (
      <span
        aria-label="current lesson"
        className={`h-5 w-5 shrink-0 rounded-full border-2 ${
          active ? "border-indigo-500 bg-indigo-500" : "border-indigo-500"
        }`}
      />
    );
  }
  return <span aria-label="upcoming" className="h-5 w-5 shrink-0 rounded-full border-2 border-slate-300" />;
}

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
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="rounded-md border border-slate-200 px-3 py-2 text-left text-sm font-medium md:hidden"
        aria-expanded={open}
      >
        {open ? "Hide contents ▲" : "Show contents ▼"}
      </button>

      <div className={`${open ? "flex" : "hidden"} flex-col gap-6 md:flex`}>
        {sections.map((section) => (
          <div key={section.title}>
            <p className="mb-2 px-2 font-mono text-[11px] font-medium uppercase tracking-widest text-slate-400">
              {section.title}
            </p>
            <ul className="flex flex-col gap-0.5">
              {section.lessons.map((lesson) => {
                const href = `/lessons/${lesson.slug}`;
                const active = pathname === href;
                const base = "flex items-center gap-3 rounded-md px-2 py-1.5 text-sm";

                if (lesson.status === "upcoming") {
                  return (
                    <li key={lesson.slug} className={`${base} cursor-default text-slate-400`}>
                      <StatusDot status={lesson.status} active={false} />
                      <span>
                        <span className="tabular-nums">{lesson.number}.</span> {lesson.title}
                      </span>
                    </li>
                  );
                }

                return (
                  <li key={lesson.slug}>
                    <Link
                      href={href}
                      onClick={() => setOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={`${base} ${
                        active
                          ? "bg-indigo-50 font-medium text-indigo-700 ring-1 ring-indigo-100"
                          : "text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      <StatusDot status={lesson.status} active={active} />
                      <span>
                        <span className="tabular-nums">{lesson.number}.</span> {lesson.title}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </nav>
  );
}
