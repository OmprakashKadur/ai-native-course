import type { ReactNode } from "react";

const calloutStyles = {
  idea: "border-indigo-400 bg-indigo-50/70",
  analogy: "border-amber-400 bg-amber-50/70",
  warning: "border-rose-400 bg-rose-50/70",
  tip: "border-emerald-400 bg-emerald-50/70",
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
  return (
    <div className={`not-prose my-6 rounded-r-lg border-l-4 px-5 py-4 text-[15px] leading-7 ${calloutStyles[kind]}`}>
      {title && <p className="mb-1 font-semibold text-slate-900">{title}</p>}
      <div className="[&_p+p]:mt-2">{children}</div>
    </div>
  );
}

export function Code({ children, title }: { children: string; title?: string }) {
  return (
    <figure className="not-prose my-6 overflow-hidden rounded-xl border border-slate-200 bg-slate-50/70 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      {title && (
        <figcaption className="flex items-center gap-2 border-b border-slate-200 bg-white px-4 py-2 font-mono text-xs text-slate-500">
          <span aria-hidden className="flex gap-1">
            <span className="h-2 w-2 rounded-full bg-slate-200" />
            <span className="h-2 w-2 rounded-full bg-slate-200" />
            <span className="h-2 w-2 rounded-full bg-slate-200" />
          </span>
          {title}
        </figcaption>
      )}
      <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-6 text-slate-800">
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
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-sm font-semibold text-white">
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
