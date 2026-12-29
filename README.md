# AI Native Course

A personal course site for learning AI fundamentals from basic to advanced, one concept at a time.
Each lesson has a page, a hands-on exercise in `exercises/`, and a short quiz.

## Run the site

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Run an exercise

```bash
cd exercises
pip install numpy
python3 03_training_vs_inference.py
```

## Add a lesson

The sidebar follows the mastery checklist in `content/mastery-checklist.md`, in the same order: 33 sections, each
with subtopics and topics. After editing the checklist, run `node scripts/import-checklist.mjs` to regenerate
`src/lib/curriculum.generated.ts`. Unwritten topics, and any URL that doesn't exist, show a "coming soon" page.

To hide a whole section on the live site until it's ready, set `hidden: true` for it in `src/lib/sections.ts`. Hidden
sections still show in `npm run dev` (with a "hidden" badge). Set `NEXT_PUBLIC_SHOW_HIDDEN=1` to show them in a
production build.

1. Write the page in `src/content/lessons/NN-slug.tsx` (copy an existing lesson for the layout and quiz).
2. Register it in `src/content/lessons/index.ts`.
3. Place it in `lessonPlacements` in `src/lib/sections.ts`: either on a checklist topic (`item`) or as an extra
   topic after one (`after`).
4. Add its exercise as `exercises/NN_slug.py`.
5. Optional: add an animated walkthrough in `src/content/walkthroughs/NN-slug.tsx` (scenes + an SVG stage, using
   `src/components/ScenePlayer.tsx` and `src/components/stage.tsx`) and register it in `src/content/walkthroughs/index.ts`.

## Read / unread progress

Each visitor's "Mark as read" ticks are stored in their own browser's localStorage
(`src/lib/progress.ts`). There is no backend or account.
