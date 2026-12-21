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

1. Write the page in `src/content/lessons/NN-slug.tsx`.
2. Register it in `src/content/lessons/index.ts`.
3. In `src/lib/lessons.ts`, set its status to `"current"` and the previous lesson's to `"done"`.
