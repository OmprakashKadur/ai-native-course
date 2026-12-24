import Link from "next/link";
import { ReadProgress } from "@/components/ReadToggle";
import { allLessons, publishedLessons, tracks } from "@/lib/lessons";

export default function Home() {
  const first = publishedLessons[0];
  const latest = publishedLessons.at(-1);
  const total = allLessons.length;
  const ai = tracks[0];

  return (
    <article className="prose max-w-3xl">
      <h1>AI Native Course</h1>
      <p>
        Learn AI engineering from basic to advanced, one concept at a time, plus the full-stack skills that AI jobs ask
        for. The core is a {ai.lessons.length}-concept AI roadmap, from what a neural network is to running AI products in
        production. Beside it are {tracks.length - 1} skill tracks: Python, backend and APIs, frontend, databases, DevOps,
        security, system design, and getting hired. Every lesson pairs a plain-English explanation with a small hands-on
        exercise you run yourself, and ends with a quick quiz.
      </p>

      <div className="not-prose my-8 rounded-xl border border-slate-200 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <ReadProgress slugs={allLessons.map((l) => l.slug)} label="Your progress, all tracks" />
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

      <h2>Tracks</h2>
      <p>
        The extra tracks follow what full-stack generative AI job posts usually ask for: Python backends with Flask,
        Django or FastAPI, REST APIs and microservices, React, Angular or Vue frontends, putting models into production,
        real-time features, scaling and high availability, and security (authentication, authorization and data
        privacy). Start with the AI track and dip into the others as you build.
      </p>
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
                {t.name}
              </span>
              <span className="ml-auto font-mono text-[11px] text-slate-400">{t.lessons.length} topics</span>
            </span>
            <span className="text-[13px] leading-5 text-slate-600">{t.tagline}</span>
            <ReadProgress slugs={t.lessons.map((l) => l.slug)} compact label="Read" />
          </Link>
        ))}
      </div>

      <h2>How to use this course</h2>
      <ol>
        <li>Pick a track in the sidebar and read the lesson page.</li>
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
      {tracks.map((t) => (
        <section key={t.id}>
          <h3>
            {t.icon} {t.name} ({t.lessons.length} topics)
          </h3>
          <ul>
            {t.levels.flatMap((level) =>
              level.modules.map((mod) => (
                <li key={`${level.level}-${mod.name}`}>
                  <strong>{mod.name}</strong> ({level.level}): {mod.lessons.map((l) => l.title).join(", ")}
                </li>
              )),
            )}
          </ul>
        </section>
      ))}
    </article>
  );
}
