"use client";

import { useState } from "react";

export type QuizQuestion = {
  question: string;
  options: string[];
  answer: number; // index into options
  explanation: string;
};

export function Quiz({ questions }: { questions: QuizQuestion[] }) {
  const [picked, setPicked] = useState<(number | null)[]>(() => questions.map(() => null));

  const answered = picked.filter((p) => p !== null).length;
  const correct = picked.filter((p, i) => p === questions[i].answer).length;
  const finished = answered === questions.length;

  return (
    <div className="not-prose flex flex-col gap-6">
      {questions.map((q, qi) => {
        const choice = picked[qi];
        const locked = choice !== null;
        return (
          <fieldset key={qi} className="rounded-xl border border-zinc-200 p-5 dark:border-zinc-800">
            <legend className="sr-only">Question {qi + 1}</legend>
            <p className="mb-4 font-medium">
              <span className="mr-2 text-zinc-400 tabular-nums">Q{qi + 1}.</span>
              {q.question}
            </p>
            <div className="flex flex-col gap-2">
              {q.options.map((opt, oi) => {
                const isAnswer = oi === q.answer;
                const isChoice = oi === choice;
                let style =
                  "border-zinc-200 hover:border-indigo-400 hover:bg-indigo-50/50 dark:border-zinc-800 dark:hover:bg-indigo-500/5";
                if (locked && isAnswer)
                  style = "border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-500/10 dark:text-emerald-200";
                else if (locked && isChoice)
                  style = "border-rose-500 bg-rose-50 text-rose-900 dark:bg-rose-500/10 dark:text-rose-200";
                else if (locked) style = "border-zinc-200 opacity-60 dark:border-zinc-800";
                return (
                  <button
                    key={oi}
                    type="button"
                    disabled={locked}
                    onClick={() => setPicked((p) => p.map((v, i) => (i === qi ? oi : v)))}
                    className={`rounded-lg border px-4 py-2.5 text-left text-sm transition-colors ${style} ${
                      locked ? "cursor-default" : "cursor-pointer"
                    }`}
                  >
                    <span className="mr-2 font-mono text-xs text-zinc-400">{String.fromCharCode(65 + oi)}</span>
                    {opt}
                  </button>
                );
              })}
            </div>
            {locked && (
              <p
                className={`mt-4 rounded-lg px-4 py-3 text-sm ${
                  choice === q.answer
                    ? "bg-emerald-50 text-emerald-900 dark:bg-emerald-500/10 dark:text-emerald-200"
                    : "bg-amber-50 text-amber-900 dark:bg-amber-500/10 dark:text-amber-200"
                }`}
              >
                <strong>{choice === q.answer ? "Correct. " : "Not quite. "}</strong>
                {q.explanation}
              </p>
            )}
          </fieldset>
        );
      })}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-zinc-100 px-5 py-4 text-sm dark:bg-zinc-900">
        <span>
          {finished ? (
            <>
              You scored <strong>{correct} / {questions.length}</strong>.{" "}
              {correct === questions.length
                ? "Perfect. You're ready for the next lesson."
                : "Re-read the explanations above for the ones you missed, then try again."}
            </>
          ) : (
            <>
              Answered {answered} of {questions.length}
            </>
          )}
        </span>
        {answered > 0 && (
          <button
            type="button"
            onClick={() => setPicked(questions.map(() => null))}
            className="rounded-md border border-zinc-300 px-3 py-1.5 font-medium hover:bg-white dark:border-zinc-700 dark:hover:bg-zinc-800"
          >
            Reset quiz
          </button>
        )}
      </div>
    </div>
  );
}
