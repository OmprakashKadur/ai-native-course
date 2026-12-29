"use client";

import { ScenePlayer, type Scene, type StageProps } from "@/components/ScenePlayer";
import { Arrow, Box, C, Label, Show, Tag } from "@/components/stage";

const MONO = "ui-monospace, SFMono-Regular, Menlo, monospace";

// Same toy numbers as the exercise: next token after "The weather today is".
const VOCAB = ["sunny", "cloudy", "nice", "cold", "rainy", "warm", "perfect", "the", "purple", "banana"];
const LOGITS = [3.2, 2.9, 2.6, 2.1, 1.9, 1.7, 1.2, -0.5, -1.0, -2.5];
const CONFIDENT = [6.0, 2.0, 1.5, 1.0, 0.5, 0.2, 0.0, -0.5, -1.0, -2.5];
const TEMPS = [1.0, 0.2, 0.7, 1.5];

function softmax(x: number[]) {
  const m = Math.max(...x.filter((v) => Number.isFinite(v)));
  const e = x.map((v) => (Number.isFinite(v) ? Math.exp(v - m) : 0));
  const s = e.reduce((a, b) => a + b, 0);
  return e.map((v) => v / s);
}

function cumulative(probs: number[]) {
  return probs.map((_, i) => probs.slice(0, i + 1).reduce((a, b) => a + b, 0));
}

function nucleusSize(probs: number[], p: number) {
  let sum = 0;
  for (let i = 0; i < probs.length; i++) {
    sum += probs[i];
    if (sum >= p) return i + 1;
  }
  return probs.length;
}

/** Vertical probability bars. `keep` greys out tokens that were cut. */
function Bars({
  probs,
  x,
  y,
  h = 150,
  keep = probs.length,
  barW = 46,
  gap = 12,
  labels = true,
}: {
  probs: number[];
  x: number;
  y: number;
  h?: number;
  keep?: number;
  barW?: number;
  gap?: number;
  labels?: boolean;
}) {
  return (
    <g>
      <line x1={x - 4} y1={y + h} x2={x + probs.length * (barW + gap)} y2={y + h} stroke={C.line} />
      {probs.map((p, i) => {
        const bh = Math.max(1.5, p * h);
        const kept = i < keep;
        return (
          <g key={VOCAB[i]}>
            <rect
              x={x + i * (barW + gap)}
              y={y + h - bh}
              width={barW}
              height={bh}
              rx={4}
              fill={kept ? (i === 0 ? C.accent : C.teal) : C.line}
              opacity={kept ? 0.8 : 0.45}
              style={{ transition: "y 700ms ease, height 700ms ease, fill 400ms" }}
            />
            {labels ? (
              <>
                <text
                  x={x + i * (barW + gap) + barW / 2}
                  y={y + h - bh - 5}
                  textAnchor="middle"
                  fontSize={10.5}
                  fontFamily={MONO}
                  fill={kept ? C.ink : C.muted}
                >
                  {p >= 0.995 ? "1.00" : p.toFixed(2)}
                </text>
                <text
                  x={x + i * (barW + gap) + barW / 2}
                  y={y + h + 15}
                  textAnchor="middle"
                  fontSize={11}
                  fill={kept ? C.ink : C.muted}
                  textDecoration={kept ? undefined : "line-through"}
                >
                  {VOCAB[i]}
                </text>
              </>
            ) : null}
          </g>
        );
      })}
    </g>
  );
}

function Bubble({
  x,
  y,
  w,
  text,
  fill,
  stroke,
}: {
  x: number;
  y: number;
  w: number;
  text: string;
  fill: string;
  stroke: string;
}) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={34} rx={9} fill={fill} stroke={stroke} />
      <text x={x + 12} y={y + 22} fontSize={13} fontFamily={MONO} fill={C.ink}>
        {text}
      </text>
    </g>
  );
}

const BASE = softmax(LOGITS);
const SAMPLED = ["sunny", "cloudy", "sunny", "nice", "cold", "sunny", "cloudy", "rainy"];

function Stage({ scene, tick }: StageProps) {
  const tIdx = Math.min(TEMPS.length - 1, Math.floor(tick / 2));
  const T = TEMPS[tIdx];
  const flat = tick < 4;

  return (
    <g>
      {/* 0. Same prompt, different answers */}
      <Show when={scene === 0}>
        <Bubble x={30} y={40} w={330} text="Describe today's weather in a word" fill={C.accentSoft} stroke={C.accent} />
        <Show when={tick >= 1}>
          <Bubble x={60} y={96} w={180} text="run 1: sunny" fill={C.paper} stroke={C.line} />
        </Show>
        <Show when={tick >= 2}>
          <Bubble x={260} y={96} w={180} text="run 2: cloudy" fill={C.paper} stroke={C.line} />
        </Show>
        <Show when={tick >= 3}>
          <Bubble x={460} y={96} w={160} text="run 3: sunny" fill={C.paper} stroke={C.line} />
          <Label x={320} y={168} size={12}>
            same prompt, same model, different answers
          </Label>
        </Show>
        <Show when={tick >= 4}>
          <Tag x={320} y={220} text="the model gives probabilities; a sampler picks one token" fill={C.amberSoft} />
        </Show>
      </Show>

      {/* 1. Logits -> softmax */}
      <Show when={scene === 1}>
        <text x={30} y={40} fontSize={12.5} fontWeight={700} fill={C.ink}>
          {tick >= 2 ? "softmax → probabilities (add up to 1)" : "logits: one raw score per token"}
        </text>
        {tick >= 2 ? (
          <Bars probs={BASE} x={40} y={64} h={160} />
        ) : (
          <g>
            {LOGITS.map((l, i) => (
              <text
                key={i}
                x={40 + i * 58 + 23}
                y={150}
                textAnchor="middle"
                fontSize={13}
                fontFamily={MONO}
                fill={C.ink}
              >
                {l.toFixed(1)}
              </text>
            ))}
            {VOCAB.map((v, i) => (
              <text key={v} x={40 + i * 58 + 23} y={176} textAnchor="middle" fontSize={11} fill={C.muted}>
                {v}
              </text>
            ))}
          </g>
        )}
        <Show when={tick >= 4}>
          <Tag x={320} y={270} text="a real model scores ~100,000 tokens at every step" fill={C.skySoft} />
        </Show>
      </Show>

      {/* 2. Greedy vs sampling */}
      <Show when={scene === 2}>
        <Box x={20} y={40} w={180} h={54} label="Greedy" sub="always the top token" icon="🎯" active={tick < 3} />
        <text x={220} y={72} fontSize={13} fontFamily={MONO} fill={C.ink}>
          the cat sat on the cat sat on the cat…
        </text>
        <Show when={tick >= 2}>
          <Tag x={420} y={108} text="same every time, and it loops" fill={C.redSoft} />
        </Show>
        <Show when={tick >= 3}>
          <Box x={20} y={140} w={180} h={54} label="Sampling" sub="draw by probability" icon="🎲" active />
          {SAMPLED.slice(0, Math.min(SAMPLED.length, tick - 2)).map((w, i) => (
            <g
              key={i}
              className="st-move"
              style={{ transform: `translate(${220 + (i % 4) * 100}px, ${142 + Math.floor(i / 4) * 30}px)` }}
            >
              <rect width={90} height={24} rx={6} fill={w === "sunny" ? C.accentSoft : C.tealSoft} stroke={C.line} />
              <text x={45} y={16.5} textAnchor="middle" fontSize={12} fontFamily={MONO} fill={C.ink}>
                {w}
              </text>
            </g>
          ))}
        </Show>
        <Show when={tick >= 6}>
          <Tag x={320} y={240} text="“sunny” ~30% of draws, “cloudy” ~22%…" fill={C.amberSoft} />
        </Show>
      </Show>

      {/* 3. Temperature */}
      <Show when={scene === 3}>
        <text x={30} y={40} fontSize={12.5} fontWeight={700} fill={C.ink}>
          {`softmax(logits / T)   with T = ${T}`}
        </text>
        <Bars probs={softmax(LOGITS.map((l) => l / T))} x={40} y={60} h={170} />
        <Show when={tick >= 2}>
          <Label x={520} y={46} size={11.5} weight={700}>
            {T < 0.5
              ? "low T: sharp, focused"
              : T < 1
                ? "T 0.7: a bit sharper"
                : T > 1
                  ? "high T: flatter, riskier"
                  : "T 1: as the model says"}
          </Label>
        </Show>
      </Show>

      {/* 4. Top-k */}
      <Show when={scene === 4}>
        <text x={30} y={40} fontSize={12.5} fontWeight={700} fill={C.ink}>
          {tick >= 2 ? "top_k = 3: keep the 3 best, renormalise" : "before top-k"}
        </text>
        <Bars
          probs={tick >= 2 ? softmax(LOGITS.map((l, i) => (i < 3 ? l : -Infinity))) : BASE}
          x={40}
          y={60}
          h={170}
          keep={tick >= 2 ? 3 : 10}
        />
        <Show when={tick >= 4}>
          <Tag x={420} y={110} text="k is fixed, whatever the model's confidence" fill={C.amberSoft} />
        </Show>
      </Show>

      {/* 5. Top-p */}
      <Show when={scene === 5}>
        {(() => {
          const probs = softmax(flat ? LOGITS : CONFIDENT);
          const n = tick >= 2 ? nucleusSize(probs, 0.9) : 10;
          const pts = cumulative(probs).map((c, i) => `${40 + i * 58 + 23},${230 - c * 170}`);
          return (
            <g>
              <text x={30} y={40} fontSize={12.5} fontWeight={700} fill={C.ink}>
                {`${flat ? "flat" : "confident"} distribution, top_p = 0.9  →  ${n} token${n > 1 ? "s" : ""} kept`}
              </text>
              <Bars
                probs={tick >= 2 ? softmax((flat ? LOGITS : CONFIDENT).map((l, i) => (i < n ? l : -Infinity))) : probs}
                x={40}
                y={60}
                h={170}
                keep={n}
              />
              <Show when={tick >= 1}>
                <polyline points={pts.join(" ")} fill="none" stroke={C.amber} strokeWidth={2} strokeDasharray="5 4" />
                <line x1={36} y1={230 - 0.9 * 170} x2={620} y2={230 - 0.9 * 170} stroke={C.red} strokeDasharray="3 3" />
                <text x={612} y={230 - 0.9 * 170 - 5} textAnchor="end" fontSize={11} fill={C.red}>
                  90%
                </text>
              </Show>
            </g>
          );
        })()}
        <Show when={tick >= 5}>
          <Tag x={320} y={280} text="the nucleus grows and shrinks with confidence" fill={C.greenSoft} />
        </Show>
      </Show>

      {/* 6. Recap: pipeline and settings */}
      <Show when={scene === 6}>
        {[
          { x: 10, label: "Logits", icon: "🧠" },
          { x: 135, label: "÷ T", icon: "🌡️" },
          { x: 260, label: "Top-k", icon: "✂️" },
          { x: 385, label: "Top-p", icon: "🎯" },
          { x: 510, label: "Draw", icon: "🎲" },
        ].map((s, i) => (
          <g key={s.label}>
            <Box x={s.x} y={40} w={110} h={48} label={s.label} icon={s.icon} active={tick % 5 === i} />
            {i < 4 ? <Arrow a={[s.x + 112, 64]} b={[s.x + 133, 64]} color={C.accent} /> : null}
          </g>
        ))}
        <Show when={tick >= 1}>
          {[
            { y: 118, task: "Extraction, JSON, code", set: "temperature 0 – 0.3", fill: C.skySoft },
            { y: 158, task: "Chat, summaries", set: "provider default", fill: C.tealSoft },
            { y: 198, task: "Brainstorming, stories", set: "T ~1, top_p ~0.95", fill: C.amberSoft },
          ].map((r, i) => (
            <Show key={r.task} when={tick >= 1 + i}>
              <rect x={70} y={r.y} width={500} height={32} rx={8} fill={r.fill} stroke={C.line} />
              <text x={86} y={r.y + 21} fontSize={12.5} fill={C.ink}>
                {r.task}
              </text>
              <text x={556} y={r.y + 21} textAnchor="end" fontSize={12.5} fontFamily={MONO} fill={C.ink}>
                {r.set}
              </text>
            </Show>
          ))}
        </Show>
        <Show when={tick >= 4}>
          <Tag
            x={320}
            y={262}
            text="even T = 0 can vary on hosted APIs: test meaning, not exact text"
            fill={C.redSoft}
          />
        </Show>
      </Show>
    </g>
  );
}

const scenes: Scene[] = [
  {
    chapter: "Scenario",
    kind: "Story",
    title: "Same prompt, different answers",
    caption: "Run the same prompt three times and the answer changes. That's sampling at work.",
    narration:
      "Send the same prompt three times and you may get sunny, then cloudy, then sunny again. The model hasn't changed its mind. It gives probabilities for the next token, and a sampler picks one of them at random.",
    body: (
      <p>
        A model never outputs a word directly. It scores every possible next token, and a <strong>sampler</strong>{" "}
        chooses one. The sampling settings decide how adventurous that choice is.
      </p>
    ),
    changes: ["Same prompt → different outputs", "The sampler makes the final choice"],
  },
  {
    chapter: "Logits",
    kind: "Concept",
    title: "Scores become probabilities",
    caption: "The model outputs a logit for every token. Softmax turns them into probabilities that add up to 1.",
    narration:
      "At each step the model outputs a raw score, called a logit, for every token in its vocabulary. Softmax turns those scores into probabilities that add up to one. Here, sunny gets thirty percent, cloudy twenty two, and banana almost nothing.",
    body: (
      <p>
        <code>p = exp(logit) / sum(exp(logits))</code>. Bigger scores get bigger probabilities, and every token keeps at
        least a tiny chance.
      </p>
    ),
    changes: ["Logits → softmax → probabilities", "One distribution per generated token"],
  },
  {
    chapter: "Greedy vs sample",
    kind: "Concept",
    title: "Always the top token, or draw one?",
    caption: "Greedy is predictable but bland and loops. Sampling draws in proportion to probability.",
    narration:
      "Greedy decoding always takes the top token. It's predictable, but bland, and it can get stuck in loops, like the cat sat on the cat sat on. Sampling draws a token in proportion to its probability, so sunny comes up about thirty percent of the time. That variety makes text sound natural.",
    body: (
      <p>
        <strong>Greedy</strong> = argmax every step. <strong>Sampling</strong> = a weighted random draw. Most chat
        products sample, with the settings in the next scenes.
      </p>
    ),
    changes: ["Greedy repeats and can loop", "Sampling varies the text"],
  },
  {
    chapter: "Temperature",
    kind: "Demo",
    title: "Temperature: sharper or flatter",
    caption: "Divide the logits by T. Low T sharpens the peak; high T flattens it and wakes up the tail.",
    narration:
      "Temperature divides every logit before softmax. At point two, sunny takes almost eighty percent: focused and repetitive. At one point five the bars flatten, and odd words like purple get a real chance. Temperature zero means greedy.",
    body: (
      <ul className="list-disc space-y-1 pl-5">
        <li>T &lt; 1: focused, consistent.</li>
        <li>T = 1: the model’s own probabilities.</li>
        <li>T &gt; 1: varied, then random.</li>
      </ul>
    ),
    tip: "Low temperature doesn't make the model more correct. It just picks its favourite answer more often.",
    changes: ["T = 1 → 0.2 → 0.7 → 1.5", "Sharper vs flatter bars"],
  },
  {
    chapter: "Top-k",
    kind: "Demo",
    title: "Top-k: keep the k best",
    caption: "Keep the k most likely tokens, drop the rest, and renormalise.",
    narration:
      "Top-k keeps only the k most likely tokens. With k equal to three, only sunny, cloudy or nice can be picked, and their probabilities are scaled up to add to one. It removes the weird tail, but k is fixed, whether the model is sure or not.",
    body: (
      <p>
        Simple and effective at removing nonsense, but a fixed <code>k</code> can be too many options when the model is
        sure, and too few when many words fit.
      </p>
    ),
    changes: ["Only 3 tokens can be picked", "Fixed size, whatever the confidence"],
  },
  {
    chapter: "Top-p",
    kind: "Demo",
    title: "Top-p: a nucleus that adapts",
    caption: "Keep the smallest set of tokens whose probabilities add up to p.",
    narration:
      "Top-p, or nucleus sampling, sorts the tokens and keeps the smallest set that adds up to p, here ninety percent. On this flat distribution that's six tokens. When the model is confident, the same setting keeps just one. The nucleus grows and shrinks with the model's confidence, which is why top-p is the more common knob.",
    body: (
      <p>
        The dashed line is the running total. Tokens are kept until it crosses <code>p</code>. Typical values: 0.9 to
        0.95.
      </p>
    ),
    changes: ["Flat: 6 tokens kept", "Confident: 1 token kept"],
  },
  {
    chapter: "Recap",
    kind: "Recap",
    title: "The sampler, and what to set",
    caption: "Logits, divide by T, cut with top-k and top-p, then draw. Pick settings by task.",
    narration:
      "Recap. The model gives logits. Divide by the temperature, cut the tail with top-k or top-p, then draw one token, and repeat. Use a low temperature for extraction, JSON and code, the default for chat, and a higher one for brainstorming. And even at temperature zero, hosted APIs can vary, so test meaning, not exact text.",
    body: (
      <ul className="list-disc space-y-1 pl-5">
        <li>Change one knob at a time.</li>
        <li>Check each provider’s ranges and defaults.</li>
        <li>Some models fix or ignore these settings.</li>
      </ul>
    ),
    tip: "Sampling several answers and voting (self-consistency) can beat one greedy answer on hard questions.",
    changes: ["The full sampling pipeline", "Settings by task"],
  },
];

export default function Walkthrough() {
  return (
    <ScenePlayer
      title="Sampling: temperature, top-p, top-k"
      scenes={scenes}
      Stage={Stage}
      metricsFor={(scene, tick) => {
        if (scene === 3) {
          const t = TEMPS[Math.min(TEMPS.length - 1, Math.floor(tick / 2))];
          return [
            { label: "T", value: String(t) },
            { label: "p(sunny)", value: softmax(LOGITS.map((l) => l / t))[0].toFixed(2) },
          ];
        }
        if (scene === 5) {
          const probs = softmax(tick < 4 ? LOGITS : CONFIDENT);
          return [{ label: "kept", value: String(tick >= 2 ? nucleusSize(probs, 0.9) : 10) }];
        }
        return undefined;
      }}
    />
  );
}
