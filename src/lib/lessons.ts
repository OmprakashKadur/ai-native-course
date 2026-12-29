// The course outline. It comes from the mastery checklist (content/mastery-checklist.md,
// turned into src/lib/curriculum.generated.ts by scripts/import-checklist.mjs), in the
// same order: section -> subtopic -> topic. Each section is one entry in the sidebar's
// section picker, each subtopic a collapsible group, each topic a page at /lessons/<slug>.
//
// To publish a lesson: write its content in src/content/lessons/, register it in
// src/content/lessons/index.ts, and place it in lessonPlacements (src/lib/sections.ts).
// Every other topic shows a "coming soon" page. Hide or show whole sections in
// src/lib/sections.ts.
//
// Read / unread progress is NOT stored here: each visitor's own checkmarks
// live in their browser's localStorage (see src/lib/progress.ts).

import { checklist } from "./curriculum.generated";
import { lessonPlacements, sectionSettings, showHiddenSections } from "./sections";

export type Lesson = {
  track: string; // section id
  number: number; // position inside the section, from 1
  module: string; // subtopic
  title: string;
  slug: string;
  summary: string;
  published: boolean;
};

export type ModuleGroup = { name: string; lessons: Lesson[] };

export type Track = {
  id: string;
  number: number;
  name: string;
  short: string;
  icon: string;
  tagline: string;
  hidden: boolean;
  lessons: Lesson[];
  modules: ModuleGroup[];
};

export function kebab(text: string) {
  return text
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

// A short, readable slug for a checklist topic: drop "(…)" asides and long lists after ":".
function topicSlug(text: string) {
  let base = text.replace(/\([^)]*\)/g, " ");
  const colon = base.indexOf(":");
  if (colon > 0 && base.slice(0, colon).trim().split(/\s+/).length >= 2) base = base.slice(0, colon);
  return kebab(base).split("-").filter(Boolean).slice(0, 7).join("-");
}

const placed = new Map(lessonPlacements.map((p) => [p.slug, p]));

function buildTracks(): Track[] {
  const used = new Set<string>(placed.keys());
  const claim = (slug: string, sectionId: string, group: string) => {
    let s = slug || "topic";
    if (used.has(s)) s = `${slug}-${kebab(group)}`;
    if (used.has(s)) s = `${slug}-${sectionId}`;
    for (let n = 2; used.has(s); n++) s = `${slug}-${n}`;
    used.add(s);
    return s;
  };

  return checklist.map((section) => {
    const settings = sectionSettings[section.number] ?? { icon: "📘", short: section.title };
    const id = kebab(section.title);
    const lessons: Lesson[] = [];
    const modules: ModuleGroup[] = section.groups.map((group) => {
      const here = lessonPlacements.filter((p) => p.section === section.number && p.group === group.name);
      const rows: { title: string; slug?: string }[] = [];
      const extrasAfter = (prev: string) =>
        here.filter((p) => p.after === prev).map((p) => ({ title: p.title ?? p.slug, slug: p.slug }));
      rows.push(...extrasAfter(""));
      for (const item of group.items) {
        const takeover = here.find((p) => p.item === item);
        rows.push({ title: item, slug: takeover?.slug });
        rows.push(...extrasAfter(item));
      }
      const mod: ModuleGroup = { name: group.name, lessons: [] };
      for (const row of rows) {
        const slug = row.slug ?? claim(topicSlug(row.title), id, group.name);
        const lesson: Lesson = {
          track: id,
          number: lessons.length + 1,
          module: group.name,
          title: row.title,
          slug,
          summary: `${group.name} · ${section.title}`,
          published: Boolean(row.slug),
        };
        lessons.push(lesson);
        mod.lessons.push(lesson);
      }
      return mod;
    });
    return {
      id,
      number: section.number,
      name: section.title,
      short: settings.short,
      icon: settings.icon,
      tagline: section.intro || section.groups.map((g) => g.name).join(" · "),
      hidden: Boolean(settings.hidden),
      lessons,
      modules,
    };
  });
}

const everyTrack = buildTracks();

// Fail the build if a placement points at a topic or subtopic that isn't in the checklist.
for (const p of lessonPlacements) {
  if (!everyTrack.some((t) => t.lessons.some((l) => l.slug === p.slug)))
    throw new Error(`Lesson "${p.slug}" isn't placed: check section/group/item in src/lib/sections.ts`);
}

// Sections visible in this build: hidden ones only show in development.
export const tracks: Track[] = everyTrack.filter((t) => showHiddenSections || !t.hidden);

export const allLessons: Lesson[] = tracks.flatMap((t) => t.lessons);

export const publishedLessons = allLessons.filter((l) => l.published);

// Learning order of the written lessons (the order they were written in).
export const lessonOrder = lessonPlacements
  .map((p) => allLessons.find((l) => l.slug === p.slug))
  .filter((l): l is Lesson => Boolean(l));

export function getTrack(id: string) {
  return tracks.find((t) => t.id === id) ?? tracks[0];
}

export function getLesson(slug: string) {
  return allLessons.find((l) => l.slug === slug);
}

// Previous / next stay inside the lesson's own section.
export function getNeighbours(slug: string) {
  const lesson = getLesson(slug);
  const list = lesson ? getTrack(lesson.track).lessons : [];
  const i = list.findIndex((l) => l.slug === slug);
  return { prev: list[i - 1], next: list[i + 1] };
}
