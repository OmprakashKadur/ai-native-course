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

Topics are grouped into tracks, shown as tabs in the sidebar. The 88-concept AI engineering track is listed in
`src/lib/lessons.ts`. The other skill tracks (Python, Backend & APIs, Frontend, Databases, DevOps & cloud, Security,
System design, Career & interviews) are in `src/lib/tracks-data.ts`; their slugs are the topic titles in kebab-case.
Unwritten topics show a "coming soon" page. Every slug must be unique across all tracks (the build fails otherwise).

1. Write the page in `src/content/lessons/NN-slug.tsx` (copy an existing lesson for the layout and quiz).
2. Register it in `src/content/lessons/index.ts`.
3. Add its slug to `PUBLISHED` in `src/lib/lessons.ts`.
4. Add its exercise as `exercises/NN_slug.py`.
5. Optional: add an animated walkthrough in `src/content/walkthroughs/NN-slug.tsx` (scenes + an SVG stage, using
   `src/components/ScenePlayer.tsx` and `src/components/stage.tsx`) and register it in `src/content/walkthroughs/index.ts`.

## Read / unread progress

Each visitor's "Mark as read" ticks are stored in their own browser's localStorage
(`src/lib/progress.ts`). There is no backend or account.
