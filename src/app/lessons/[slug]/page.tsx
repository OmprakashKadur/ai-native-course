import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { lessonContent } from "@/content/lessons";
import { getLesson, getNeighbours, publishedLessons } from "@/lib/lessons";

export function generateStaticParams() {
  return publishedLessons.map((l) => ({ slug: l.slug }));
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
  const Content = lessonContent[slug];
  if (!lesson || !Content || lesson.status === "upcoming") notFound();

  const { prev, next } = getNeighbours(slug);

  return (
    <>
      <p className="mb-3 font-mono text-xs font-medium tracking-widest text-indigo-600 uppercase">
        Lesson {String(lesson.number).padStart(2, "0")}
      </p>
      <article className="prose">
        <Content />
      </article>

      <nav className="mt-16 grid grid-cols-2 gap-4 text-sm">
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
        {next &&
          (next.status === "upcoming" ? (
            <span className="rounded-xl border border-dashed border-slate-200 p-4 text-right text-slate-400">
              <span className="block font-mono text-xs">Coming next</span>
              {next.title}
            </span>
          ) : (
            <Link
              href={`/lessons/${next.slug}`}
              className="rounded-xl border border-slate-200 bg-white p-4 text-right transition-colors hover:border-indigo-300"
            >
              <span className="block font-mono text-xs text-slate-400">Next →</span>
              <span className="font-medium text-slate-900">{next.title}</span>
            </Link>
          ))}
      </nav>
    </>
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
