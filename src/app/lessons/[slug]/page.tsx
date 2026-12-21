import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ReadToggle } from "@/components/ReadToggle";
import { lessonContent } from "@/content/lessons";
import { allLessons, getLesson, getNeighbours, type Lesson as LessonInfo } from "@/lib/lessons";

export function generateStaticParams() {
  return allLessons.map((l) => ({ slug: l.slug }));
}

export async function generateMetadata(props: PageProps<"/lessons/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const lesson = getLesson(slug);
  return lesson ? { title: `${lesson.number}. ${lesson.title}`, description: lesson.summary } : {};
}

// The page itself doesn't read the URL. Only <Lesson> does, inside Suspense, so
// Next.js can reuse one prefetched shell for every lesson link (instant navigation).
export default function LessonPage(props: PageProps<"/lessons/[slug]">) {
  return (
    <div className="max-w-3xl">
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

  return (
    <>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-xs font-medium tracking-widest text-indigo-600 uppercase">
          Lesson {String(lesson.number).padStart(2, "0")}
          <span className="ml-2 tracking-normal text-slate-400 normal-case">
            · {lesson.level} · {lesson.module}
          </span>
        </p>
        <ReadToggle slug={lesson.slug} />
      </div>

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
    </>
  );
}

function ComingSoon({ lesson }: { lesson: LessonInfo }) {
  return (
    <article className="prose">
      <h1>{lesson.title}</h1>
      <p className="text-lg">{lesson.summary}.</p>
      <div className="not-prose my-8 rounded-xl border border-dashed border-slate-300 bg-white p-6">
        <p className="font-mono text-xs tracking-widest text-slate-400 uppercase">Coming soon</p>
        <p className="mt-2 text-[15px] leading-7 text-slate-600">
          This lesson isn’t written yet. It will follow the same format as the others: a plain-English explanation, a
          small hands-on exercise, and a short quiz. Already know this topic? You can still mark it as read to track your
          progress.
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
          className="rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-indigo-300"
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
          className="rounded-xl border border-slate-200 bg-white p-4 text-right transition-colors hover:border-indigo-300"
        >
          <span className="block font-mono text-xs text-slate-400">
            Next{next.published ? "" : " (coming soon)"} →
          </span>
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
