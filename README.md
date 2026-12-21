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

All 88 concepts are listed in `src/lib/lessons.ts` (unwritten ones show a "coming soon" page).

1. Write the page in `src/content/lessons/NN-slug.tsx` (copy an existing lesson for the layout and quiz).
2. Register it in `src/content/lessons/index.ts`.
3. Add its slug to `PUBLISHED` in `src/lib/lessons.ts`.
4. Add its exercise as `exercises/NN_slug.py`.

## Read / unread progress

Each visitor's "Mark as read" ticks are stored in their own browser's localStorage
(`src/lib/progress.ts`). There is no backend or account.
