import Link from "next/link";
import { publishedLessons, sections } from "@/lib/lessons";

export default function Home() {
  const current = publishedLessons.find((l) => l.status === "current") ?? publishedLessons.at(-1);
  const published = publishedLessons.length;
  const first = publishedLessons[0];
  const total = sections.reduce((n, s) => n + s.lessons.length, 0);

  return (
    <article className="prose max-w-3xl">
      <h1>AI Native Course</h1>
      <p>
        AI fundamentals from basic to advanced, one concept at a time. Every lesson pairs a short explanation with a
        small hands-on exercise you run yourself, and ends with a quick quiz.
      </p>

      <div className="not-prose my-8 rounded-xl border border-zinc-200 p-6 dark:border-zinc-800">
        <p className="text-sm text-zinc-500">
          {published} of {total} lessons published so far
        </p>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
          <div className="h-full rounded-full bg-indigo-500" style={{ width: `${(published / total) * 100}%` }} />
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          {first && (
            <Link
              href={`/lessons/${first.slug}`}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-500"
            >
              Start from lesson 1 →
            </Link>
          )}
          {current && current !== first && (
            <Link
              href={`/lessons/${current.slug}`}
              className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 px-4 py-2.5 text-sm font-medium hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-900"
            >
              Latest: {current.number}. {current.title}
            </Link>
          )}
        </div>
      </div>

      <h2>How to use this course</h2>
      <ol>
        <li>Read the lesson page.</li>
        <li>
          Run the exercise from the <code>exercises/</code> folder (Python 3 + numpy).
        </li>
        <li>Take the quiz at the bottom of the page.</li>
        <li>Move on only when the quiz feels easy.</li>
      </ol>
    </article>
  );
}
