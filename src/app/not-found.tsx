import Link from "next/link";

// Any URL that isn't a page yet (an old link, a hidden section, a topic still being
// written) lands here and shows "coming soon" instead of an error.
export default function NotFound() {
  return (
    <div className="flex max-w-xl flex-col items-start gap-5 py-16">
      <span className="rounded-md bg-accent-50 px-2 py-1 font-mono text-xs font-medium tracking-wider text-accent-700 uppercase ring-1 ring-accent-100">
        Coming soon
      </span>
      <h1 className="font-display text-4xl font-bold tracking-tight text-slate-900">This page is on its way</h1>
      <p className="text-[16.5px] leading-7 text-slate-600">
        This part of the course isn’t published yet. New lessons are added one at a time, each with an explanation, a
        hands-on exercise and a short quiz. Everything that’s ready is listed in the sidebar.
      </p>
      <Link
        href="/"
        className="inline-flex items-center gap-2 rounded-lg bg-accent-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-accent-500"
      >
        ← Back to the course
      </Link>
    </div>
  );
}
