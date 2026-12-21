import type { ReactNode } from "react";

const calloutStyles = {
  idea: { box: "border-accent-200 bg-accent-50", icon: "bg-accent-500", glyph: "💡", label: "Key idea" },
  analogy: { box: "border-amber-200 bg-amber-50", icon: "bg-amber-400", glyph: "🧭", label: "Analogy" },
  warning: { box: "border-rose-200 bg-rose-50", icon: "bg-rose-500", glyph: "⚠️", label: "Watch out" },
  tip: { box: "border-emerald-200 bg-emerald-50", icon: "bg-emerald-500", glyph: "✨", label: "Tip" },
};

export function Callout({
  kind = "idea",
  title,
  children,
}: {
  kind?: keyof typeof calloutStyles;
  title?: string;
  children: ReactNode;
}) {
  const style = calloutStyles[kind];
  return (
    <div
      className={`not-prose my-7 flex gap-4 rounded-2xl border p-5 text-[15px] leading-7 text-slate-700 ${style.box}`}
    >
      <span
        aria-hidden
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-base shadow-sm ${style.icon}`}
      >
        {style.glyph}
      </span>
      <div className="min-w-0 [&_p+p]:mt-2 [&_strong]:text-slate-900">
        {title ? (
          <p className="mb-1 font-display text-[17px] font-semibold text-slate-900">{title}</p>
        ) : (
          <p className="mb-1 font-mono text-[10.5px] font-medium tracking-widest text-slate-500 uppercase">
            {style.label}
          </p>
        )}
        {children}
      </div>
    </div>
  );
}

export function Code({ children, title }: { children: string; title?: string }) {
  return (
    <figure className="not-prose my-7 overflow-hidden rounded-2xl border border-slate-200 bg-codebg shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)]">
      {title && (
        <figcaption className="flex items-center gap-2 border-b border-slate-200 bg-surface px-4 py-2.5 font-mono text-xs text-slate-500">
          <span aria-hidden className="flex gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-300" />
          </span>
          {title}
        </figcaption>
      )}
      <pre className="overflow-x-auto px-5 py-4 font-mono text-[13px] leading-6 text-slate-800">
        <code>{children.trim()}</code>
      </pre>
    </figure>
  );
}

export function Steps({ steps }: { steps: { label: string; detail: string }[] }) {
  return (
    <ol className="not-prose my-6 flex flex-col gap-3">
      {steps.map((s, i) => (
        <li key={s.label} className="flex gap-4">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-accent-500 to-accent2 font-display text-sm font-bold text-white shadow-sm shadow-accent-200">
            {i + 1}
          </span>
          <div className="pt-0.5 text-[15px] leading-7">
            <strong>{s.label}.</strong> {s.detail}
          </div>
        </li>
      ))}
    </ol>
  );
}

export function SectionHeading({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2 id={id} className="scroll-mt-8">
      <a href={`#${id}`} className="no-underline">
        {children}
      </a>
    </h2>
  );
}
