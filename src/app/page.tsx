import Link from "next/link";
import { ReadProgress } from "@/components/ReadToggle";
import { allLessons, lessonOrder, publishedLessons, tracks } from "@/lib/lessons";

export default function Home() {
  const first = lessonOrder[0];
  const latest = lessonOrder.at(-1);
  const total = allLessons.length;

  return (
    <article className="prose max-w-3xl">
      <h1>AI Native Course</h1>
      <p>
        Learn to build full-stack AI products, from computer science basics to LLMs, agents and working with customers.
        The course follows one checklist of {tracks.length} sections and {total} topics, in a sensible learning order,
        though you can jump to whatever you’re building. Every lesson pairs a plain-English explanation with a small
        hands-on exercise you run yourself, and ends with a quick quiz.
      </p>

      <div className="not-prose my-8 rounded-xl border border-slate-200 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <ReadProgress slugs={allLessons.map((l) => l.slug)} label="Your progress, all sections" />
        <p className="mt-3 text-sm text-slate-500">
          {publishedLessons.length} of {total} lessons written so far. The rest are on the roadmap.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          {first && (
            <Link
              href={`/lessons/${first.slug}`}
              className="inline-flex items-center gap-2 rounded-lg bg-accent-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-accent-500"
            >
              Start with {first.title} →
            </Link>
          )}
          {latest && latest !== first && (
            <Link
              href={`/lessons/${latest.slug}`}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium hover:bg-slate-50"
            >
              Latest: {latest.title}
            </Link>
          )}
        </div>
      </div>

      <h2>Sections</h2>
      <div className="not-prose my-6 grid gap-3 sm:grid-cols-2">
        {tracks.map((t) => (
          <Link
            key={t.id}
            href={`/lessons/${t.lessons[0].slug}`}
            className="group flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-accent-300"
          >
            <span className="flex items-center gap-2">
              <span aria-hidden className="text-xl">
                {t.icon}
              </span>
              <span className="font-display text-base font-bold text-slate-900 group-hover:text-accent-700">
                <span className="mr-1 font-mono text-xs font-normal text-slate-400">{t.number}.</span>
                {t.name}
              </span>
              <span className="ml-auto font-mono text-[11px] text-slate-400">{t.lessons.length} topics</span>
            </span>
            <span className="line-clamp-2 text-[13px] leading-5 text-slate-600">{t.tagline}</span>
            <ReadProgress slugs={t.lessons.map((l) => l.slug)} compact label="Read" />
          </Link>
        ))}
      </div>

      <h2>How to use this course</h2>
      <ol>
        <li>Pick a section in the sidebar and read the lesson page.</li>
        <li>
          Run the exercise from the <code>exercises/</code> folder (Python 3 + numpy).
        </li>
        <li>Take the quiz at the bottom of the page.</li>
        <li>
          Tick <strong>Mark as read</strong> when you’re done. Your ticks are saved in this browser only, so there’s no
          account to create.
        </li>
      </ol>
    </article>
  );
}
