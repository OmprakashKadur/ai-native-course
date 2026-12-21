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
          <fieldset key={qi} className="rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <legend className="sr-only">Question {qi + 1}</legend>
            <p className="mb-4 font-medium text-slate-900">
              <span className="mr-2 text-slate-400 tabular-nums">Q{qi + 1}.</span>
              {q.question}
            </p>
            <div className="flex flex-col gap-2">
              {q.options.map((opt, oi) => {
                const isAnswer = oi === q.answer;
                const isChoice = oi === choice;
                let style =
                  "border-slate-200 bg-white hover:border-accent-300 hover:bg-accent-50/60";
                if (locked && isAnswer)
                  style = "border-emerald-500 bg-emerald-50 text-emerald-900";
                else if (locked && isChoice)
                  style = "border-rose-500 bg-rose-50 text-rose-900";
                else if (locked) style = "border-slate-200 opacity-60";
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
                    <span className="mr-2 font-mono text-xs text-slate-400">{String.fromCharCode(65 + oi)}</span>
                    {opt}
                  </button>
                );
              })}
            </div>
            {locked && (
              <p
                className={`mt-4 rounded-lg px-4 py-3 text-sm ${
                  choice === q.answer
                    ? "bg-emerald-50 text-emerald-900"
                    : "bg-amber-50 text-amber-900"
                }`}
              >
                <strong>{choice === q.answer ? "Correct. " : "Not quite. "}</strong>
                {q.explanation}
              </p>
            )}
          </fieldset>
        );
      })}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-5 py-4 text-sm">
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
            className="rounded-md border border-slate-300 px-3 py-1.5 font-medium hover:bg-white"
          >
            Reset quiz
          </button>
        )}
      </div>
    </div>
  );
}
