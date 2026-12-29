"use client";

import { ScenePlayer, type Scene, type StageProps } from "@/components/ScenePlayer";
import { Arrow, Box, C, Label, Show, Tag } from "@/components/stage";

const MONO = "ui-monospace, SFMono-Regular, Menlo, monospace";
const r1 = (v: number) => Math.round(v * 10) / 10; // rounded so server and client render the same

// An 8 x 8 "image" of a sun: how full each cell is, from 0 to 1.
const GRID = 8;
const CELLS = Array.from({ length: GRID * GRID }, (_, i) => {
  const y = Math.floor(i / GRID) + 0.5;
  const x = (i % GRID) + 0.5;
  const d = Math.hypot(x - 4, y - 4);
  return Math.round(Math.max(0, Math.min(1, 3.2 - d)) * 100) / 100;
});

const RES = [
  { side: 224, n: 196 },
  { side: 512, n: 1024 },
  { side: 1024, n: 4096 },
  { side: 2048, n: 16384 },
];

// CLIP scene: start positions (scattered) and end positions (pairs together).
const PAIRS = [
  { label: "circle", color: C.accent, img: [120, 70], txt: [470, 230], end: [170, 110] },
  { label: "square", color: C.teal, img: [500, 80], txt: [150, 220], end: [450, 110] },
  { label: "triangle", color: C.sky, img: [320, 230], txt: [330, 60], end: [310, 220] },
];

// Audio scene: which note is loudest in each of 24 frames.
const NOTE_ROWS = ["la", "sol", "mi", "re", "do"];
const FRAMES = [
  "do",
  "do",
  "do",
  "do",
  "mi",
  "mi",
  "mi",
  "mi",
  "mi",
  "mi",
  "sol",
  "sol",
  "sol",
  "sol",
  "sol",
  "mi",
  "mi",
  "mi",
  "mi",
  "do",
  "do",
  "do",
  "do",
  "do",
];
const WAVE = Array.from({ length: 120 }, (_, i) => {
  const note = FRAMES[Math.floor(i / 5)];
  const f = { do: 0.9, re: 1.0, mi: 1.15, sol: 1.35, la: 1.5 }[note] ?? 1;
  return r1(Math.sin(i * f * 1.3) * 18 + Math.sin(i * 2.7) * 5);
});

function Stage({ scene, tick }: StageProps) {
  const pull = Math.min(1, tick / 4);
  const lerp = (a: number, b: number) => r1(a + (b - a) * pull);

  return (
    <g>
      {/* 0. An image and a question */}
      <Show when={scene === 0}>
        <g>
          <rect x={30} y={40} width={150} height={110} rx={8} fill="white" stroke={C.ink} />
          <rect x={42} y={54} width={126} height={12} rx={3} fill={C.line} />
          <rect x={42} y={74} width={80} height={10} rx={3} fill={C.line} />
          <rect x={42} y={92} width={126} height={10} rx={3} fill={C.redSoft} stroke={C.red} />
          <rect x={42} y={118} width={60} height={20} rx={5} fill={C.accent} />
          <text x={105} y={170} textAnchor="middle" fontSize={11} fill={C.muted}>
            screenshot.png
          </text>
        </g>
        <rect x={200} y={78} width={220} height={34} rx={9} fill={C.accentSoft} stroke={C.accent} />
        <text x={212} y={100} fontSize={12.5} fontFamily={MONO} fill={C.ink}>
          Why does this form fail?
        </text>
        <Show when={tick >= 1}>
          <Arrow a={[422, 95]} b={[460, 95]} color={C.accent} flow />
          <Box x={462} y={68} w={150} h={54} label="Vision model" icon="👁️" active={tick < 4} />
        </Show>
        <Show when={tick >= 3}>
          <rect x={60} y={196} width={540} height={34} rx={9} fill={C.tealSoft} stroke={C.teal} />
          <text x={72} y={218} fontSize={12.5} fontFamily={MONO} fill={C.ink}>
            The email field is red: “invalid format”. It’s missing an @.
          </text>
        </Show>
        <Show when={tick >= 5}>
          <Tag x={320} y={262} text="one model reads the picture and your words together" fill={C.amberSoft} />
        </Show>
      </Show>

      {/* 1. Patches */}
      <Show when={scene === 1}>
        <text x={30} y={34} fontSize={12.5} fontWeight={700} fill={C.ink}>
          Cut the image into patches
        </text>
        {CELLS.map((v, i) => {
          const gx = 40 + (i % GRID) * 22;
          const gy = 48 + Math.floor(i / GRID) * 22;
          return (
            <rect
              key={i}
              x={gx}
              y={gy}
              width={20}
              height={20}
              fill={C.amber}
              fillOpacity={r1(0.08 + v * 0.85)}
              stroke={tick >= 1 ? C.ink : "none"}
              strokeWidth={0.6}
            />
          );
        })}
        <Show when={tick >= 2}>
          <Arrow a={[226, 136]} b={[270, 136]} color={C.accent} flow />
          <text x={280} y={80} fontSize={12} fill={C.ink}>
            each patch → flatten → project → one vector
          </text>
          {CELLS.slice(18, 18 + Math.min(12, (tick - 1) * 3)).map((v, i) => (
            <g key={i}>
              <rect
                x={280 + i * 28}
                y={100}
                width={22}
                height={22}
                fill={C.amber}
                fillOpacity={r1(0.08 + v * 0.85)}
                stroke={C.ink}
                strokeWidth={0.6}
              />
              <rect x={280 + i * 28} y={134} width={22} height={44} rx={4} fill={C.tealSoft} stroke={C.teal} />
              {[0, 1, 2].map((k) => (
                <line
                  key={k}
                  x1={284 + i * 28}
                  x2={298 + i * 28}
                  y1={144 + k * 12}
                  y2={144 + k * 12}
                  stroke={C.teal}
                  strokeWidth={2}
                />
              ))}
            </g>
          ))}
          <Label x={450} y={200} size={11.5} color={C.muted}>
            image tokens, plus a position for each
          </Label>
        </Show>
        <Show when={tick >= 5}>
          <Tag x={320} y={262} text="64 patches → 64 tokens, just like words" fill={C.amberSoft} />
        </Show>
      </Show>

      {/* 2. One sequence, one transformer */}
      <Show when={scene === 2}>
        <text x={30} y={40} fontSize={12.5} fontWeight={700} fill={C.ink}>
          Image tokens and text tokens in one sequence
        </text>
        {Array.from({ length: 9 }).map((_, i) => (
          <rect
            key={`i${i}`}
            x={30 + i * 30}
            y={60}
            width={26}
            height={30}
            rx={5}
            fill={C.amberSoft}
            stroke={C.amber}
          />
        ))}
        <Show when={tick >= 1}>
          {["Why", "does", "this", "form", "fail", "?"].map((w, i) => (
            <g key={w}>
              <rect x={308 + i * 52} y={60} width={48} height={30} rx={5} fill={C.accentSoft} stroke={C.accent} />
              <text x={332 + i * 52} y={80} textAnchor="middle" fontSize={11} fontFamily={MONO} fill={C.ink}>
                {w}
              </text>
            </g>
          ))}
        </Show>
        <Show when={tick >= 2}>
          <Arrow a={[320, 96]} b={[320, 128]} color={C.accent} flow />
          <Box x={170} y={130} w={300} h={56} label="Transformer" sub="attention across every token" icon="🧠" active />
        </Show>
        <Show when={tick >= 3}>
          <Arrow a={[320, 188]} b={[320, 214]} color={C.teal} flow />
          <rect x={170} y={216} width={300} height={30} rx={8} fill={C.tealSoft} stroke={C.teal} />
          <text x={320} y={236} textAnchor="middle" fontSize={12} fontFamily={MONO} fill={C.ink}>
            The email field is missing an @
          </text>
        </Show>
        <Show when={tick >= 5}>
          <Tag x={320} y={280} text="words can “look at” image patches through attention" fill={C.greenSoft} />
        </Show>
      </Show>

      {/* 3. Resolution → tokens */}
      <Show when={scene === 3}>
        <text x={30} y={40} fontSize={12.5} fontWeight={700} fill={C.ink}>
          Image size → number of 16 × 16 patches (tokens)
        </text>
        {RES.slice(0, Math.min(RES.length, tick + 1)).map((r, i) => (
          <g key={r.side}>
            <text x={30} y={86 + i * 44} fontSize={12} fontFamily={MONO} fill={C.ink}>
              {`${r.side} × ${r.side}`}
            </text>
            <rect
              x={150}
              y={70 + i * 44}
              width={Math.max(4, r1((r.n / 16384) * 380))}
              height={22}
              rx={4}
              fill={i === 3 ? C.red : C.teal}
              opacity={0.8}
            />
            <text x={r1(158 + (r.n / 16384) * 380)} y={86 + i * 44} fontSize={11.5} fontFamily={MONO} fill={C.ink}>
              {r.n.toLocaleString("en-US")}
            </text>
          </g>
        ))}
        <Show when={tick >= 4}>
          <Tag x={320} y={262} text="double the side = 4× the tokens: resize before sending" fill={C.amberSoft} />
        </Show>
      </Show>

      {/* 4. CLIP: a shared space */}
      <Show when={scene === 4}>
        <rect x={40} y={30} width={560} height={230} rx={12} fill={C.paper} stroke={C.line} />
        <text x={54} y={50} fontSize={11.5} fill={C.muted}>
          shared embedding space
        </text>
        {PAIRS.map((p) => (
          <g key={p.label}>
            <g
              className="st-move"
              style={{ transform: `translate(${lerp(p.img[0], p.end[0] - 34)}px, ${lerp(p.img[1], p.end[1])}px)` }}
            >
              <rect x={-16} y={-16} width={32} height={32} rx={6} fill="white" stroke={p.color} strokeWidth={2} />
              {p.label === "circle" ? <circle r={9} fill={p.color} /> : null}
              {p.label === "square" ? <rect x={-9} y={-9} width={18} height={18} fill={p.color} /> : null}
              {p.label === "triangle" ? <path d="M0,-10 L10,9 L-10,9 Z" fill={p.color} /> : null}
            </g>
            <g
              className="st-move"
              style={{ transform: `translate(${lerp(p.txt[0], p.end[0] + 30)}px, ${lerp(p.txt[1], p.end[1])}px)` }}
            >
              <rect x={-4} y={-13} width={86} height={26} rx={6} fill={C.accentSoft} stroke={p.color} />
              <text x={39} y={4} textAnchor="middle" fontSize={11} fontFamily={MONO} fill={C.ink}>
                {`“a ${p.label}”`}
              </text>
            </g>
          </g>
        ))}
        <Show when={tick >= 5}>
          <Tag
            x={320}
            y={286}
            text="matching image + caption pulled together, others pushed apart"
            fill={C.greenSoft}
          />
        </Show>
      </Show>

      {/* 5. Audio */}
      <Show when={scene === 5}>
        <text x={30} y={34} fontSize={12.5} fontWeight={700} fill={C.ink}>
          sound wave
        </text>
        <polyline
          points={WAVE.map((v, i) => `${30 + i * 4.8},${70 + v}`).join(" ")}
          fill="none"
          stroke={C.ink}
          strokeWidth={1.2}
        />
        <Show when={tick >= 1}>
          <text x={30} y={118} fontSize={12.5} fontWeight={700} fill={C.ink}>
            spectrogram: frequency × time
          </text>
          {NOTE_ROWS.map((n, row) => (
            <g key={n}>
              <text x={30} y={140 + row * 18} fontSize={10.5} fill={C.muted}>
                {n}
              </text>
              {FRAMES.slice(0, Math.min(FRAMES.length, tick * 6)).map((f, i) => (
                <rect
                  key={i}
                  x={60 + i * 23}
                  y={128 + row * 18}
                  width={21}
                  height={16}
                  fill={f === n ? C.accent : C.line}
                  opacity={f === n ? 0.9 : 0.25}
                />
              ))}
            </g>
          ))}
        </Show>
        <Show when={tick >= 5}>
          <Arrow a={[320, 222]} b={[320, 240]} color={C.teal} flow />
          <Tag x={320} y={256} text="frames → tokens → “do mi sol mi do”" fill={C.tealSoft} />
        </Show>
      </Show>

      {/* 6. Good at / weak at */}
      <Show when={scene === 6}>
        <text x={160} y={40} textAnchor="middle" fontSize={13} fontWeight={700} fill={C.green}>
          Strong at
        </text>
        <text x={480} y={40} textAnchor="middle" fontSize={13} fontWeight={700} fill={C.red}>
          Watch out for
        </text>
        {[
          ["documents & receipts → JSON", "counting many small objects"],
          ["screenshots & UI bugs", "exact sizes and positions"],
          ["charts and diagrams", "tiny or blurry text"],
          ["speech → text", "invented details it can’t see"],
        ].map(([a, b], i) => (
          <Show key={a} when={tick >= i}>
            <rect x={30} y={56 + i * 40} width={260} height={30} rx={8} fill={C.greenSoft} stroke={C.green} />
            <text x={160} y={76 + i * 40} textAnchor="middle" fontSize={12} fill={C.ink}>
              {a}
            </text>
            <rect x={350} y={56 + i * 40} width={260} height={30} rx={8} fill={C.redSoft} stroke={C.red} />
            <text x={480} y={76 + i * 40} textAnchor="middle" fontSize={12} fill={C.ink}>
              {b}
            </text>
          </Show>
        ))}
        <Show when={tick >= 4}>
          <Tag x={320} y={238} text="resize sensibly · ask for JSON · validate values" fill={C.amberSoft} />
        </Show>
        <Show when={tick >= 5}>
          <Tag x={320} y={274} text="text inside images is untrusted input too" fill={C.redSoft} />
        </Show>
      </Show>
    </g>
  );
}

const scenes: Scene[] = [
  {
    chapter: "Scenario",
    kind: "Story",
    title: "Show it, don't describe it",
    caption: "Send a screenshot with your question. The model reads the picture and your words together.",
    narration:
      "Your sign-up form keeps failing. Instead of describing it, you send a screenshot and ask why. The model spots the red email field and the missing at sign. A multimodal model reads the picture and your words together.",
    body: (
      <p>
        <strong>Multimodal</strong> models take more than text: images, PDFs, audio, and sometimes produce speech or
        images too.
      </p>
    ),
    changes: ["Image + question in one request", "Answer grounded in the picture"],
  },
  {
    chapter: "Patches",
    kind: "Concept",
    title: "An image becomes tokens",
    caption: "Cut the image into patches, flatten each, project it to a vector: one image token per patch.",
    narration:
      "How does a model see? It cuts the image into small square patches. Each patch is flattened and projected into a vector, just like a word embedding, with a position so the model knows where it came from. Sixty four patches, sixty four image tokens.",
    body: (
      <p>
        This is a <strong>vision transformer</strong>. Real models use patches of around 14 to 16 pixels, so even a
        small image becomes hundreds of tokens.
      </p>
    ),
    changes: ["Image → grid of patches", "Patch → vector (image token)"],
  },
  {
    chapter: "Together",
    kind: "Flow",
    title: "One sequence, one transformer",
    caption: "Image tokens and text tokens go into the same transformer, and attention links them.",
    narration:
      "The image tokens are placed in the same sequence as your text tokens. The transformer's attention lets each word look at any patch, so the question about the form can focus on the red email field.",
    body: (
      <p>
        A small projection layer maps image vectors into the LLM’s token space. Some models are instead trained on
        images and text together from the start.
      </p>
    ),
    changes: ["Image tokens + text tokens", "Attention across both"],
  },
  {
    chapter: "Cost",
    kind: "Watch out",
    title: "Bigger images, more tokens",
    caption: "Double the width and height and you get four times the patches, and four times the cost.",
    narration:
      "Tokens grow with resolution. A 224 pixel image is about two hundred patches. A 2048 pixel photo is over sixteen thousand. Double the side, four times the tokens. APIs resize big images and bill by size, so send the smallest image that keeps the detail you need.",
    body: <p>Resize screenshots and photos before sending. Readable text is usually enough.</p>,
    changes: ["224 px: 196 tokens", "2048 px: 16,384 tokens"],
  },
  {
    chapter: "CLIP",
    kind: "Demo",
    title: "One space for pictures and words",
    caption: "Contrastive training pulls each image toward its own caption and away from the rest.",
    narration:
      "A key idea is contrastive learning, made famous by CLIP. Train an image encoder and a text encoder together, so each image lands next to its own caption, and away from the others. Now text can find images, and a photo can be labelled by comparing it with captions it never trained on.",
    body: (
      <p>
        This shared space powers <strong>zero-shot classification</strong> and <strong>text-to-image search</strong>. In
        the exercise it recognises “a small triangle” without ever seeing one.
      </p>
    ),
    changes: ["Pairs start scattered", "Matching pairs end up together"],
  },
  {
    chapter: "Audio",
    kind: "Concept",
    title: "Sound becomes frames",
    caption: "Slice the audio, measure the frequencies in each slice, and turn each frame into a token.",
    narration:
      "Audio works the same way. The sound wave is sliced into short frames, and each frame becomes a spectrogram slice: how much of each frequency it holds. An encoder turns frames into tokens. From there a model can transcribe, or a speech native model can reason and reply in speech.",
    body: (
      <p>
        Voice apps either chain speech-to-text → LLM → text-to-speech, or use one real-time speech model for lower
        latency.
      </p>
    ),
    changes: ["Wave → spectrogram", "Frames → tokens → text"],
  },
  {
    chapter: "Recap",
    kind: "Recap",
    title: "Where it shines, where it slips",
    caption: "Great at documents, screenshots, charts and speech. Careful with counts, sizes and tiny text.",
    narration:
      "Recap. Images become patch tokens, audio becomes frame tokens, and one transformer reads them with your text. Use it for documents, screenshots, charts and speech. Watch out for counting, exact sizes, tiny text and invented details. Resize sensibly, ask for JSON, validate, and treat text inside images as untrusted.",
    body: (
      <ul className="list-disc space-y-1 pl-5">
        <li>Everything becomes tokens.</li>
        <li>Tokens scale with pixels and seconds.</li>
        <li>Validate what it extracts.</li>
      </ul>
    ),
    changes: ["Strengths vs weak spots", "Practical rules"],
  },
];

export default function Walkthrough() {
  return <ScenePlayer title="Multimodal models (vision, audio)" scenes={scenes} Stage={Stage} />;
}
