import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { OnThisPage, ScrollProgress } from "@/components/OnThisPage";
import { ReadToggle } from "@/components/ReadToggle";
import { lessonContent } from "@/content/lessons";
import { walkthroughs } from "@/content/walkthroughs";
import { allLessons, getLesson, getNeighbours, getTrack, type Lesson as LessonInfo } from "@/lib/lessons";

export function generateStaticParams() {
  return allLessons.map((l) => ({ slug: l.slug }));
}

export async function generateMetadata(props: PageProps<"/lessons/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const lesson = getLesson(slug);
  if (!lesson) return {};
  const track = getTrack(lesson.track);
  return {
    title: `${lesson.title} · ${track.name}`,
    description: lesson.summary,
  };
}

// The page itself doesn't read the URL. Only <Lesson> does, inside Suspense, so
// Next.js can reuse one prefetched shell for every lesson link (instant navigation).
export default function LessonPage(props: PageProps<"/lessons/[slug]">) {
  return (
    <div>
      <Suspense fallback={<LessonSkeleton />}>
        <Lesson params={props.params} />
      </Suspense>
    </div>
  );
}

async function Lesson({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const lesson = getLesson(slug);
  if (!lesson) notFound();
  const Content = lesson.published ? lessonContent[slug] : undefined;
  const track = getTrack(lesson.track);
  const Walkthrough = Content ? walkthroughs[slug] : undefined;

  return (
    <div data-lesson>
      <ScrollProgress />
      <div className="mb-6 flex max-w-[46rem] flex-wrap items-end justify-between gap-4">
        <div className="flex items-end gap-4">
          <span
            aria-hidden
            className="bg-gradient-to-br from-accent-500 to-accent2 bg-clip-text font-display text-6xl leading-none font-bold tracking-tighter text-transparent"
          >
            {String(lesson.number).padStart(2, "0")}
          </span>
          <div className="flex flex-col gap-1.5 pb-1 text-xs">
            <span className="font-mono font-medium tracking-widest text-accent-700 uppercase">
              {track.number}. {track.name} · Topic {lesson.number} of {track.lessons.length}
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="rounded-full bg-surface px-2.5 py-0.5 text-slate-600 ring-1 ring-slate-200">
                <span aria-hidden>{track.icon}</span> {track.short}
              </span>
              <span className="rounded-full bg-surface px-2.5 py-0.5 text-slate-600 ring-1 ring-slate-200">
                {lesson.module}
              </span>
              {track.hidden && (
                <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-amber-800 ring-1 ring-amber-200">
                  Hidden on the live site (dev only)
                </span>
              )}
              {lesson.published && (
                <span className="rounded-full bg-surface px-2.5 py-0.5 text-slate-600 ring-1 ring-slate-200">
                  🧪 Exercise · ✅ Quiz
                </span>
              )}
            </div>
          </div>
        </div>
        <ReadToggle slug={lesson.slug} />
      </div>

      {Walkthrough && (
        <div className="max-w-[74rem]">
          <p className="font-mono text-[11px] font-medium tracking-widest text-accent-700 uppercase">
            ▶ Animated walkthrough
          </p>
          <Walkthrough />
        </div>
      )}

      <div className="flex gap-12">
        <div className="min-w-0 max-w-[46rem] flex-1">
          {Content ? (
            <article className="prose">
              <Content />
            </article>
          ) : (
            <ComingSoon lesson={lesson} />
          )}

          {Content && (
            <div className="mt-12 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-5 py-4">
              <p className="text-sm text-slate-600">Finished the lesson and the quiz?</p>
              <ReadToggle slug={lesson.slug} />
            </div>
          )}

          <PrevNext slug={slug} />
        </div>
        {Content && (
          <aside className="hidden w-56 shrink-0 xl:block">
            <div className="sticky top-10">
              <OnThisPage key={slug} />
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}

function ComingSoon({ lesson }: { lesson: LessonInfo }) {
  return (
    <article className="prose">
      <h1>{lesson.title}</h1>
      <p className="text-lg">
        Part of <strong>{lesson.module}</strong> in {getTrack(lesson.track).name}.
      </p>
      <div className="not-prose my-8 rounded-xl border border-dashed border-slate-300 bg-white p-6">
        <p className="font-mono text-xs tracking-widest text-slate-400 uppercase">Coming soon</p>
        <p className="mt-2 text-[15px] leading-7 text-slate-600">
          This lesson isn’t written yet. It will follow the same format as the others: a plain-English explanation, a
          small hands-on exercise, and a short quiz. Already know this topic? You can still mark it as read to track
          your progress.
        </p>
      </div>
    </article>
  );
}

function PrevNext({ slug }: { slug: string }) {
  const { prev, next } = getNeighbours(slug);
  return (
    <nav className="mt-12 grid grid-cols-2 gap-4 text-sm">
      {prev ? (
        <Link
          href={`/lessons/${prev.slug}`}
          className="rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-accent-300"
        >
          <span className="block font-mono text-xs text-slate-400">← Previous</span>
          <span className="font-medium text-slate-900">{prev.title}</span>
        </Link>
      ) : (
        <span />
      )}
      {next && (
        <Link
          href={`/lessons/${next.slug}`}
          className="rounded-xl border border-slate-200 bg-white p-4 text-right transition-colors hover:border-accent-300"
        >
          <span className="block font-mono text-xs text-slate-400">Next{next.published ? "" : " (coming soon)"} →</span>
          <span className={next.published ? "font-medium text-slate-900" : "font-medium text-slate-500"}>
            {next.title}
          </span>
        </Link>
      )}
    </nav>
  );
}

function LessonSkeleton() {
  return (
    <div aria-hidden className="animate-pulse">
      <div className="mb-4 h-4 w-20 rounded bg-slate-200" />
      <div className="mb-8 h-9 w-2/3 rounded bg-slate-200" />
      <div className="space-y-3">
        <div className="h-4 rounded bg-slate-100" />
        <div className="h-4 rounded bg-slate-100" />
        <div className="h-4 w-5/6 rounded bg-slate-100" />
      </div>
      <div className="mt-8 h-28 rounded-lg bg-slate-100" />
    </div>
  );
}
