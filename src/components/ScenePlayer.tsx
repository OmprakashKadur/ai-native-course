"use client";

import { useCallback, useEffect, useState, type ComponentType, type ReactNode } from "react";
import { AI_VOICES, getNarrator, useNarratorState, type VoiceChoice } from "@/lib/narrator";

// An animated, step-by-step walkthrough shown at the top of a lesson.
// Each lesson supplies its scenes (text) and a Stage (an SVG drawing that
// changes with the scene number and animates with `tick`).

export type SceneKind = "Story" | "Concept" | "Flow" | "Demo" | "Watch out" | "Recap";

export type Scene = {
  chapter: string; // short name in the timeline, e.g. "The idea"
  kind: SceneKind;
  title: string;
  caption: string; // subtitle on the stage
  narration: string; // read aloud when the voice is on
  body: ReactNode; // explanation in the side panel
  tip?: string;
  changes: string[]; // "What changed in this scene"
  metrics?: { label: string; value: string }[];
  legend?: { label: string; color: string }[];
};

export type StageProps = { scene: number; tick: number };

const kindStyle: Record<SceneKind, string> = {
  Story: "bg-amber-100 text-amber-800",
  Concept: "bg-accent-100 text-accent-700",
  Flow: "bg-teal-100 text-teal-800",
  Demo: "bg-sky-100 text-sky-800",
  "Watch out": "bg-rose-100 text-rose-700",
  Recap: "bg-emerald-100 text-emerald-800",
};

const TICK_MS = 650;

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return reduced;
}

export function ScenePlayer({
  title,
  scenes,
  Stage,
  metricsFor,
}: {
  title: string;
  scenes: Scene[];
  Stage: ComponentType<StageProps>;
  /** Optional live metrics that change while a scene animates. */
  metricsFor?: (scene: number, tick: number) => { label: string; value: string }[] | undefined;
}) {
  const [index, setIndex] = useState(0);
  const [tick, setTick] = useState(0);
  // idle: the scene animates (and is read aloud if the voice is on), nothing advances.
  // playing: "Play all", scenes advance by themselves. paused: everything is frozen.
  const [mode, setMode] = useState<"idle" | "playing" | "paused">("idle");
  const [replay, setReplay] = useState(0);
  // Which narration (scene + settings) has finished being read aloud.
  const [doneKey, setDoneKey] = useState<string | null>(null);
  const [voice, setVoice] = useState(false);
  const [voiceChoice, setVoiceChoice] = useState<VoiceChoice>("F1");
  const narr = useNarratorState();
  const useAi = voice && voiceChoice !== "browser" && narr.status !== "error";
  const [captions, setCaptions] = useState(true);
  const reduced = useReducedMotion();
  const scene = scenes[index];
  const last = scenes.length - 1;
  const narrationKey = `${index}|${replay}|${voice}|${voiceChoice}|${useAi}`;
  const narrationDone = doneKey === narrationKey;
  const playing = mode === "playing";
  const paused = mode === "paused";

  const pauseAudio = () => {
    getNarrator().pause();
    window.speechSynthesis?.pause();
  };
  const resumeAudio = () => {
    getNarrator().resume();
    window.speechSynthesis?.resume();
  };

  const go = useCallback(
    (i: number) => {
      setIndex(Math.max(0, Math.min(last, i)));
      setTick(0);
      // Moving by hand while paused un-freezes the player, so the new scene plays.
      setMode((m) => (m === "paused" ? "idle" : m));
    },
    [last],
  );

  // The clock for the current scene. It stops while paused.
  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => setTick((t) => t + 1), TICK_MS);
    return () => clearInterval(id);
  }, [index, paused]);

  // Narration: starts when the scene (or voice) changes, never when you pause or resume.
  useEffect(() => {
    let cancelled = false;
    const synth = typeof window !== "undefined" ? window.speechSynthesis : undefined;
    synth?.cancel();
    getNarrator().stop();
    getNarrator().resume();
    const done = () => {
      if (!cancelled) setDoneKey(narrationKey);
    };
    if (voice && useAi) {
      // Hugging Face voice, generated in the browser. If it fails, the error state
      // switches useAi off and this effect re-runs with the browser voice.
      getNarrator()
        .speak(scene.narration, voiceChoice)
        .then(done)
        .catch(() => {});
    } else if (voice && synth) {
      const u = new SpeechSynthesisUtterance(scene.narration);
      u.onend = done;
      synth.speak(u);
    }
    return () => {
      cancelled = true;
    };
  }, [narrationKey, voice, useAi, voiceChoice, scene.narration]);

  // "Play all": move on when the narration has finished (voice on) or after a reading
  // time based on the clock (voice off). The clock is frozen while paused, so this waits too.
  const readMs = Math.max(6000, scene.narration.split(/\s+/).length * 380);
  const sceneDone = voice ? narrationDone : tick * TICK_MS >= readMs;
  useEffect(() => {
    if (!playing || !sceneDone) return;
    const id = setTimeout(() => (index < last ? go(index + 1) : setMode("idle")), voice ? 900 : 0);
    return () => clearTimeout(id);
  }, [playing, sceneDone, index, last, go, voice]);

  useEffect(
    () => () => {
      window.speechSynthesis?.cancel();
      getNarrator().stop();
    },
    [],
  );

  const togglePlay = () => {
    if (mode === "playing") {
      setMode("paused");
      pauseAudio();
    } else if (mode === "paused") {
      setMode("playing");
      resumeAudio();
    } else {
      // Start "Play all". At the end, start again from the first scene.
      if (index === last && sceneDone) go(0);
      setMode("playing");
    }
  };

  const replayScene = () => {
    setTick(0);
    setReplay((r) => r + 1);
    if (paused) setMode("idle");
  };

  const toggleVoice = () => {
    const on = !voice;
    if (on && voiceChoice !== "browser") getNarrator().unlock();
    setVoice(on);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.target instanceof HTMLSelectElement) return;
    if (e.key === "ArrowRight") go(index + 1);
    else if (e.key === "ArrowLeft") go(index - 1);
    else if (e.key === " ") {
      e.preventDefault();
      togglePlay();
    } else return;
  };

  const metrics = metricsFor?.(index, tick) ?? scene.metrics;

  return (
    <section
      aria-label={`Animated walkthrough: ${title}`}
      tabIndex={0}
      onKeyDown={onKey}
      className="not-prose my-8 grid gap-4 outline-none focus-visible:ring-2 focus-visible:ring-accent-300 lg:grid-cols-[minmax(0,1fr)_19rem]"
    >
      {/* Stage card */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_1px_3px_rgba(42,37,32,0.06)]">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 px-5 pt-4 pb-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs">
              <span
                className={`rounded-full px-2 py-0.5 font-mono text-[10.5px] font-semibold tracking-wider uppercase ${kindStyle[scene.kind]}`}
              >
                {scene.kind}
              </span>
              <span className="text-slate-500">
                Scene {index + 1} of {scenes.length}
              </span>
            </div>
            <p className="mt-1.5 font-display text-lg font-semibold text-slate-900">{scene.title}</p>
          </div>
          {metrics && metrics.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {metrics.map((m) => (
                <div key={m.label} className="rounded-xl border border-slate-200 bg-surface px-3 py-1.5">
                  <p className="font-mono text-[9.5px] tracking-widest text-slate-400 uppercase">{m.label}</p>
                  <p className="font-mono text-sm font-semibold text-slate-800 tabular-nums">{m.value}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div
          data-paused={paused || undefined}
          className="stage relative bg-[radial-gradient(color-mix(in_oklab,var(--n-300)_55%,transparent)_1px,transparent_1px)] bg-[length:16px_16px]"
        >
          <svg viewBox="0 0 640 360" className="block h-auto w-full" role="img" aria-label={scene.caption}>
            <Stage scene={index} tick={reduced ? 99 : tick} />
          </svg>
          {captions && (
            <p
              key={index}
              className="scene-caption mx-3 mb-3 rounded-lg bg-slate-900/85 px-3 py-1.5 text-center text-[13px] leading-5 text-white sm:pointer-events-none sm:absolute sm:inset-x-6 sm:bottom-3 sm:mx-auto sm:mb-0 sm:w-fit sm:max-w-[90%] sm:text-[13.5px]"
            >
              {scene.caption}
            </p>
          )}
        </div>

        {scene.legend && (
          <div className="flex flex-wrap gap-4 border-t border-slate-100 px-5 py-2 text-xs text-slate-500">
            {scene.legend.map((l) => (
              <span key={l.label} className="inline-flex items-center gap-1.5">
                <span aria-hidden className="h-2.5 w-2.5 rounded-full" style={{ background: l.color }} />
                {l.label}
              </span>
            ))}
          </div>
        )}

        {/* Timeline */}
        <ol className="flex items-start gap-1 overflow-x-auto border-t border-slate-100 px-4 pt-3 pb-2">
          {scenes.map((s, i) => (
            <li key={i} className="flex min-w-16 flex-1 flex-col items-center gap-1">
              <button
                type="button"
                onClick={() => go(i)}
                aria-label={`Scene ${i + 1}: ${s.chapter}`}
                aria-current={i === index ? "step" : undefined}
                className={`relative flex h-7 w-7 items-center justify-center rounded-full font-mono text-[11px] font-semibold transition-all ${
                  i === index
                    ? "scale-110 bg-accent-500 text-white shadow-md shadow-accent-200"
                    : i < index
                      ? "bg-accent-100 text-accent-700"
                      : "bg-slate-100 text-slate-400 hover:bg-slate-200"
                }`}
              >
                {i + 1}
              </button>
              <span
                className={`text-center text-[10.5px] leading-tight ${i === index ? "font-semibold text-accent-700" : "text-slate-500"}`}
              >
                {s.chapter}
              </span>
            </li>
          ))}
        </ol>

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 px-4 py-3 text-sm">
          <button type="button" onClick={() => go(index - 1)} disabled={index === 0} className="ctrl-btn">
            ← Previous
          </button>
          <button
            type="button"
            onClick={togglePlay}
            aria-label={playing ? "Pause" : paused ? "Resume" : "Play all scenes"}
            className="flex h-9 items-center gap-2 rounded-full bg-accent-600 px-4 font-medium text-white shadow-sm hover:bg-accent-500"
          >
            {playing ? "❚❚ Pause" : paused ? "▶ Resume" : "▶ Play all"}
          </button>
          <button type="button" onClick={replayScene} className="ctrl-btn" aria-label="Replay this scene">
            ↻
          </button>
          <button
            type="button"
            onClick={toggleVoice}
            aria-pressed={voice}
            className={`ctrl-btn ${voice ? "border-accent-300 bg-accent-50 text-accent-700" : ""}`}
            title="Read each scene aloud"
          >
            {voice ? "🔊 Voice on" : "🔈 Voice off"}
          </button>
          {voice && (
            <select
              value={voiceChoice}
              onChange={(e) => {
                const v = e.target.value as VoiceChoice;
                if (v !== "browser") getNarrator().unlock();
                setVoiceChoice(v);
              }}
              aria-label="Narrator voice"
              className="ctrl-btn pr-2"
            >
              {AI_VOICES.map((v) => (
                <option key={v.id} value={v.id}>
                  🤗 {v.label}
                </option>
              ))}
              <option value="browser">Browser voice</option>
            </select>
          )}
          <button
            type="button"
            onClick={() => setCaptions((c) => !c)}
            aria-pressed={captions}
            className={`ctrl-btn font-mono text-xs ${captions ? "border-accent-300 bg-accent-50 text-accent-700" : ""}`}
            title="Captions"
          >
            CC
          </button>
          <button
            type="button"
            onClick={() => go(index + 1)}
            disabled={index === last}
            className="ctrl-btn ml-auto border-accent-300 text-accent-700"
          >
            Next →
          </button>
        </div>
        {voice && voiceChoice !== "browser" && (narr.status === "loading" || narr.status === "error") && (
          <p className="border-t border-slate-100 px-5 py-2 text-xs text-slate-500" aria-live="polite">
            {narr.status === "loading" ? (
              <>
                Loading the Hugging Face voice (Supertonic, runs in your browser)… {narr.progress}%
                <span className="text-slate-400"> · one-time download, cached afterwards</span>
              </>
            ) : (
              <>The AI voice couldn’t start on this device, so your browser’s voice is reading instead.</>
            )}
          </p>
        )}
      </div>

      {/* Explain panel */}
      <aside className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_1px_3px_rgba(42,37,32,0.06)]">
        <div className="flex items-center justify-between text-xs">
          <span
            className={`rounded-full px-2 py-0.5 font-mono text-[10.5px] font-semibold tracking-wider uppercase ${kindStyle[scene.kind]}`}
          >
            {scene.kind}
          </span>
          <span className="font-mono text-slate-400">
            {index + 1} / {scenes.length}
          </span>
        </div>
        <div key={index} className="scene-panel">
          <p className="mt-3 font-display text-xl leading-snug font-semibold text-slate-900">{scene.title}</p>
          <div className="mt-2 space-y-3 text-[14.5px] leading-6 text-slate-700 [&_strong]:text-slate-900">
            {scene.body}
          </div>
          {scene.tip && (
            <div className="mt-4 rounded-xl border-l-4 border-emerald-400 bg-emerald-50 px-4 py-3 text-[13.5px] leading-6 text-slate-700">
              <p className="mb-0.5 font-mono text-[10px] font-semibold tracking-widest text-emerald-700 uppercase">
                Tip
              </p>
              {scene.tip}
            </div>
          )}
          <p className="mt-5 font-mono text-[10.5px] font-semibold tracking-widest text-slate-400 uppercase">
            What changed in this scene
          </p>
          <ul className="mt-2 space-y-1.5">
            {scene.changes.map((c) => (
              <li key={c} className="flex items-start gap-2 text-[13.5px] leading-5 text-slate-700">
                <span
                  aria-hidden
                  className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-[10px] font-bold text-emerald-700"
                >
                  +
                </span>
                {c}
              </li>
            ))}
          </ul>
        </div>
        <div className="mt-auto flex items-center justify-between gap-2 pt-5">
          <button type="button" onClick={() => go(index - 1)} disabled={index === 0} className="ctrl-btn">
            ←
          </button>
          <p className="text-center font-mono text-[10.5px] text-slate-400">← → keys</p>
          <button
            type="button"
            onClick={() => go(index + 1)}
            disabled={index === last}
            className="flex h-9 items-center rounded-full bg-accent-600 px-4 text-sm font-medium whitespace-nowrap text-white hover:bg-accent-500 disabled:opacity-40"
          >
            Next scene →
          </button>
        </div>
      </aside>
    </section>
  );
}
