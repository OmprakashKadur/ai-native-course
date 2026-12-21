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
      <p className="mb-3 text-sm font-medium text-indigo-600 dark:text-indigo-400">
        Lesson {lesson.number}
      </p>
      <article className="prose">
        <Content />
      </article>

      <nav className="mt-16 flex justify-between gap-4 border-t border-zinc-200 pt-6 text-sm dark:border-zinc-800">
        {prev ? (
          <Link href={`/lessons/${prev.slug}`} className="hover:text-indigo-600">
            ← {prev.number}. {prev.title}
          </Link>
        ) : (
          <span />
        )}
        {next &&
          (next.status === "upcoming" ? (
            <span className="text-right text-zinc-400">
              Next up: {next.number}. {next.title}
            </span>
          ) : (
            <Link href={`/lessons/${next.slug}`} className="text-right hover:text-indigo-600">
              {next.number}. {next.title} →
            </Link>
          ))}
      </nav>
    </>
  );
}

function LessonSkeleton() {
  return (
    <div aria-hidden className="animate-pulse">
      <div className="mb-4 h-4 w-20 rounded bg-zinc-200 dark:bg-zinc-800" />
      <div className="mb-8 h-9 w-2/3 rounded bg-zinc-200 dark:bg-zinc-800" />
      <div className="space-y-3">
        <div className="h-4 rounded bg-zinc-100 dark:bg-zinc-900" />
        <div className="h-4 rounded bg-zinc-100 dark:bg-zinc-900" />
        <div className="h-4 w-5/6 rounded bg-zinc-100 dark:bg-zinc-900" />
      </div>
      <div className="mt-8 h-28 rounded-lg bg-zinc-100 dark:bg-zinc-900" />
    </div>
  );
}
