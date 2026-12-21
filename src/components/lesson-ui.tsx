import type { ReactNode } from "react";

const calloutStyles = {
  idea: "border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10",
  analogy: "border-amber-500 bg-amber-50 dark:bg-amber-500/10",
  warning: "border-rose-500 bg-rose-50 dark:bg-rose-500/10",
  tip: "border-emerald-500 bg-emerald-50 dark:bg-emerald-500/10",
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
      {title && <p className="mb-1 font-semibold">{title}</p>}
      <div className="[&_p+p]:mt-2">{children}</div>
    </div>
  );
}

export function Code({ children, title }: { children: string; title?: string }) {
  return (
    <figure className="not-prose my-6 overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-800">
      {title && (
        <figcaption className="border-b border-zinc-200 bg-zinc-50 px-4 py-2 font-mono text-xs text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900">
          {title}
        </figcaption>
      )}
      <pre className="overflow-x-auto bg-zinc-950 p-4 text-[13px] leading-6 text-zinc-100">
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
