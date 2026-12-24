"use client";

import { useReadProgress } from "@/lib/progress";

/** Small checkbox used in the sidebar. */
export function ReadCheckbox({ slug, title }: { slug: string; title: string }) {
  const { isRead, setRead } = useReadProgress();
  const checked = isRead(slug);
  return (
    <input
      type="checkbox"
      checked={checked}
      onChange={(e) => setRead(slug, e.target.checked)}
      aria-label={`Mark “${title}” as ${checked ? "unread" : "read"}`}
      title={checked ? "Read (click to mark unread)" : "Mark as read"}
      className="h-4 w-4 shrink-0 cursor-pointer rounded border-slate-300 accent-emerald-600"
    />
  );
}

/** Larger toggle shown on the lesson page. */
export function ReadToggle({ slug }: { slug: string }) {
  const { isRead, setRead } = useReadProgress();
  const checked = isRead(slug);
  return (
    <label
      className={`inline-flex cursor-pointer items-center gap-2.5 rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors select-none ${
        checked
          ? "border-emerald-300 bg-emerald-50 text-emerald-800"
          : "border-slate-200 bg-white text-slate-700 hover:border-accent-300"
      }`}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => setRead(slug, e.target.checked)}
        className="h-4 w-4 cursor-pointer accent-emerald-600"
      />
      {checked ? "Read ✓" : "Mark as read"}
    </label>
  );
}

/** "12 of 88 read" with a bar. */
export function ReadProgress({
  slugs,
  compact = false,
  label = "Your progress",
}: {
  slugs: string[];
  compact?: boolean;
  label?: string;
}) {
  const { readSlugs } = useReadProgress();
  const total = slugs.length;
  const done = slugs.filter((s) => readSlugs.includes(s)).length;
  const pct = total ? Math.min(100, (done / total) * 100) : 0;
  return (
    <div>
      <p className={compact ? "font-mono text-[11px] text-slate-500" : "text-sm text-slate-500"}>
        {label}: <span className="font-semibold text-slate-800">{done}</span> of {total} read
      </p>
      <div className={`mt-1.5 overflow-hidden rounded-full bg-slate-100 ${compact ? "h-1.5" : "h-2"}`}>
        <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
