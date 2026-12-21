import Link from "next/link";
import { ReadProgress } from "@/components/ReadToggle";
import { allLessons, levels, publishedLessons } from "@/lib/lessons";

export default function Home() {
  const first = publishedLessons[0];
  const latest = publishedLessons.at(-1);
  const total = allLessons.length;

  return (
    <article className="prose max-w-3xl">
      <h1>AI Native Course</h1>
      <p>
        AI fundamentals from basic to advanced, one concept at a time: {total} concepts across {levels.length} levels,
        from what a neural network is to running AI products in production. Every lesson pairs a short explanation with
        a small hands-on exercise you run yourself, and ends with a quick quiz.
      </p>

      <div className="not-prose my-8 rounded-xl border border-slate-200 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <ReadProgress total={total} />
        <p className="mt-3 text-sm text-slate-500">
          {publishedLessons.length} of {total} lessons written so far. The rest are on the roadmap.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          {first && (
            <Link
              href={`/lessons/${first.slug}`}
              className="inline-flex items-center gap-2 rounded-lg bg-accent-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-accent-500"
            >
              Start from lesson 1 →
            </Link>
          )}
          {latest && latest !== first && (
            <Link
              href={`/lessons/${latest.slug}`}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium hover:bg-slate-50"
            >
              Latest: {latest.number}. {latest.title}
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
        <li>
          Tick <strong>Mark as read</strong> when you’re done. Your ticks are saved in this browser only, so there’s no
          account to create.
        </li>
      </ol>

      <h2>Roadmap</h2>
      {levels.map((level) => (
        <div key={level.level}>
          <h3>{level.level}</h3>
          <ul>
            {level.modules.map((mod) => (
              <li key={mod.name}>
                <strong>{mod.name}</strong> ({mod.lessons.length} concepts):{" "}
                {mod.lessons.map((l) => l.title).join(", ")}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </article>
  );
}
