"use client";

// Narration for the animated walkthroughs.
// "ai" voices use a Hugging Face text-to-speech model (Supertonic) that runs in the
// visitor's browser through @huggingface/transformers, in a Web Worker. The model
// (~260 MB on first use, then cached by the browser) comes straight from huggingface.co.
// "browser" falls back to the built-in Web Speech voice.

import { useSyncExternalStore } from "react";

export const AI_VOICES = [
  { id: "F1", label: "Female 1" },
  { id: "F2", label: "Female 2" },
  { id: "F3", label: "Female 3" },
  { id: "F4", label: "Female 4" },
  { id: "F5", label: "Female 5" },
  { id: "M1", label: "Male 1" },
  { id: "M2", label: "Male 2" },
  { id: "M3", label: "Male 3" },
  { id: "M4", label: "Male 4" },
  { id: "M5", label: "Male 5" },
] as const;

export type VoiceChoice = (typeof AI_VOICES)[number]["id"] | "browser";
export type NarratorState = { status: "idle" | "loading" | "ready" | "error"; progress: number; error?: string };

type Clip = { audio: Float32Array; rate: number };

class Narrator {
  private worker: Worker | null = null;
  private ctx: AudioContext | null = null;
  private source: AudioBufferSourceNode | null = null;
  private nextId = 1;
  private pending = new Map<number, { resolve: (c: Clip) => void; reject: (e: Error) => void }>();
  private cache = new Map<string, Promise<Clip>>();
  private files = new Map<string, { loaded: number; total: number }>();
  private token = 0;
  private listeners = new Set<(s: NarratorState) => void>();
  state: NarratorState = { status: "idle", progress: 0 };

  subscribe(fn: (s: NarratorState) => void) {
    this.listeners.add(fn);
    return () => void this.listeners.delete(fn);
  }

  private set(s: Partial<NarratorState>) {
    this.state = { ...this.state, ...s };
    this.listeners.forEach((fn) => fn(this.state));
  }

  /** Call from a click handler: creates the audio context and starts loading the model. */
  unlock() {
    if (!this.ctx) this.ctx = new AudioContext();
    void this.ctx.resume();
    this.ensureWorker();
  }

  private ensureWorker() {
    if (this.worker) return this.worker;
    this.set({ status: "loading", progress: 0, error: undefined });
    const w = new Worker(new URL("./tts.worker.ts", import.meta.url), { type: "module" });
    w.onmessage = (e: MessageEvent) => {
      const m = e.data;
      if (m.type === "progress") {
        const d = m.data as { status: string; file?: string; loaded?: number; total?: number };
        if (d.status === "progress" && d.file && d.total) {
          this.files.set(d.file, { loaded: d.loaded ?? 0, total: d.total });
          let loaded = 0;
          let total = 0;
          this.files.forEach((f) => {
            loaded += f.loaded;
            total += f.total;
          });
          if (this.state.status === "loading") this.set({ progress: total ? Math.round((loaded / total) * 100) : 0 });
        }
      } else if (m.type === "ready") {
        this.set({ status: "ready", progress: 100 });
      } else if (m.type === "audio") {
        if (this.state.status !== "ready") this.set({ status: "ready", progress: 100 });
        this.pending.get(m.id)?.resolve({ audio: m.audio, rate: m.sampling_rate });
        this.pending.delete(m.id);
      } else if (m.type === "error") {
        const err = new Error(m.message);
        if (m.id === -1 || this.state.status !== "ready") {
          this.set({ status: "error", error: m.message });
          this.pending.forEach((p) => p.reject(err));
          this.pending.clear();
          this.cache.clear();
          this.worker?.terminate();
          this.worker = null;
        } else {
          this.pending.get(m.id)?.reject(err);
          this.pending.delete(m.id);
        }
      }
    };
    w.postMessage({ type: "load" });
    this.worker = w;
    return w;
  }

  private synth(text: string, voice: string): Promise<Clip> {
    const key = `${voice}|${text}`;
    let clip = this.cache.get(key);
    if (!clip) {
      const w = this.ensureWorker();
      const id = this.nextId++;
      clip = new Promise<Clip>((resolve, reject) => this.pending.set(id, { resolve, reject }));
      clip.catch(() => this.cache.delete(key));
      this.cache.set(key, clip);
      w.postMessage({ type: "speak", id, text, voice });
    }
    return clip;
  }

  /** Warm the cache for text that will probably be spoken next. */
  prefetch(text: string, voice: string) {
    if (this.state.status === "ready") void this.synth(splitSentences(text)[0] ?? text, voice).catch(() => {});
  }

  stop() {
    this.token++;
    try {
      this.source?.stop();
    } catch {}
    this.source = null;
  }

  /** Freeze the voice mid-sentence; resume() carries on from the same spot. */
  pause() {
    if (this.ctx && this.ctx.state === "running") void this.ctx.suspend();
  }

  resume() {
    if (this.ctx && this.ctx.state === "suspended") void this.ctx.resume();
  }

  /** Speak text sentence by sentence. Resolves when finished, or as soon as stop() is called. */
  async speak(text: string, voice: string) {
    this.stop();
    const my = this.token;
    const parts = splitSentences(text);
    for (let i = 0; i < parts.length; i++) {
      const clip = await this.synth(parts[i], voice);
      if (my !== this.token) return;
      if (parts[i + 1]) void this.synth(parts[i + 1], voice).catch(() => {}); // generate the next while this plays
      await this.play(clip);
      if (my !== this.token) return;
    }
  }

  private play({ audio, rate }: Clip) {
    return new Promise<void>((resolve) => {
      if (!this.ctx) this.ctx = new AudioContext();
      const buf = this.ctx.createBuffer(1, audio.length, rate);
      buf.copyToChannel(new Float32Array(audio), 0);
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.connect(this.ctx.destination);
      src.onended = () => resolve();
      this.source = src;
      src.start();
    });
  }
}

export function splitSentences(text: string) {
  return (text.match(/[^.!?]+[.!?]+["”’)]*|[^.!?]+$/g) ?? [text]).map((s) => s.trim()).filter(Boolean);
}

let instance: Narrator | null = null;
export function getNarrator() {
  if (!instance) instance = new Narrator();
  return instance;
}

const IDLE: NarratorState = { status: "idle", progress: 0 };

export function useNarratorState() {
  return useSyncExternalStore(
    (fn) => getNarrator().subscribe(fn),
    () => getNarrator().state,
    () => IDLE,
  );
}
