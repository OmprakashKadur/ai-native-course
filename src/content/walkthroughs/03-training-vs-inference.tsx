"use client";

import { ScenePlayer, type Scene, type StageProps } from "@/components/ScenePlayer";
import { Arrow, Box, C, Label, Show, Tag } from "@/components/stage";

// Deterministic "random" numbers so server and browser draw the same thing.
const rand = (i: number, t: number) => {
  const x = Math.sin(i * 12.9898 + t * 78.233) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
};
const FINAL = Array.from({ length: 16 }, (_, i) => rand(i, 999));

function weightsAt(scene: number, tick: number) {
  if (scene <= 1) return FINAL.map((_, i) => rand(i, tick)); // random, flickering
  if (scene === 2) {
    const k = Math.min(1, tick / 12); // slowly settles on the learned values
    return FINAL.map((f, i) => (1 - k) * rand(i, tick) + k * f);
  }
  return FINAL;
}

function cellColor(v: number) {
  const a = Math.min(1, Math.abs(v));
  return v >= 0
    ? `color-mix(in oklab, var(--a-500) ${Math.round(a * 85)}%, white)`
    : `color-mix(in oklab, var(--a-2) ${Math.round(a * 85)}%, white)`;
}

const INPUTS = [
  { p: "(0.3, 0.4)", a: "inside ✓" },
  { p: "(0.9, 0.8)", a: "outside ✗" },
  { p: "(−0.2, 0.1)", a: "inside ✓" },
];
const CHAT = ["Hi, I'm Sam", "What's 2 + 2?", "What's my name?"];

function Model({ scene, tick, locked }: { scene: number; tick: number; locked: boolean }) {
  const ws = weightsAt(scene, tick);
  return (
    <g className="st-move" style={{ transform: "translate(250px, 95px)" }}>
      <rect
        width={140}
        height={134}
        rx={14}
        fill={C.paper}
        stroke={scene === 2 ? C.accent : C.line}
        strokeWidth={scene === 2 ? 2.5 : 1.5}
      />
      <text x={70} y={22} textAnchor="middle" fontSize={13} fontWeight={600} fill={C.ink}>
        {locked ? "🔒 Model" : "Model"}
      </text>
      {ws.map((v, i) => (
        <rect
          key={i}
          x={22 + (i % 4) * 25}
          y={32 + Math.floor(i / 4) * 20}
          width={21}
          height={16}
          rx={3}
          fill={cellColor(v)}
          style={{ transition: "fill 500ms ease" }}
        />
      ))}
      <text x={70} y={127} textAnchor="middle" fontSize={10.5} fill={C.muted}>
        {scene <= 1 ? "random weights" : scene === 2 ? "weights changing" : "weights frozen"}
      </text>
    </g>
  );
}

function Stage({ scene, tick }: StageProps) {
  const training = scene <= 3 || scene === 6;
  const inp = INPUTS[tick % INPUTS.length];
  const chatCount = Math.min(CHAT.length, 1 + Math.floor(tick / 3));
  return (
    <g>
      <Show when={scene === 1 || scene === 6}>
        <Tag x={110} y={26} text="TRAINING = studying" fill={C.accentSoft} />
        <Tag x={540} y={26} text="INFERENCE = the exam" fill={C.tealSoft} />
      </Show>

      {/* training side */}
      <Show when={training && scene !== 4 && scene !== 5}>
        <Box x={30} y={60} w={150} h={60} label="Labelled data" sub="inputs + right answers" icon="📚" />
        <Show when={scene === 2 || scene === 6}>
          <Arrow a={[182, 100]} b={[248, 130]} color={C.accent} flow={scene === 2} label="forward" />
          <Box x={460} y={60} w={140} h={56} label="Prediction" sub="0.73 → inside?" />
          <Arrow a={[392, 120]} b={[458, 92]} color={C.accent} flow={scene === 2} />
          <Label x={530} y={236} size={11}>
            gradients ↩ update the weights
          </Label>
          <Box x={460} y={160} w={140} h={56} label="Loss" sub="how wrong?" fill={C.redSoft} stroke={C.red} />
          <Arrow a={[530, 118]} b={[530, 158]} color={C.red} flow={scene === 2} />
          <Arrow a={[458, 196]} b={[392, 190]} color={C.teal} flow={scene === 2} curve={-10} />
        </Show>
      </Show>

      <Model scene={scene} tick={tick} locked={scene >= 3} />

      <Show when={scene === 0}>
        <Tag x={320} y={250} text="? ? ?  It knows nothing yet" fill={C.amberSoft} />
      </Show>

      <Show when={scene === 3 || scene === 4 || scene === 6}>
        <Arrow a={[320, 231]} b={[320, 248]} color={C.muted} flow={scene === 3} />
        <Box
          x={245}
          y={250}
          w={150}
          h={42}
          label="model_weights.npz"
          icon="💾"
          fill={C.amberSoft}
          stroke={C.amber}
          active={scene === 3}
        />
      </Show>

      {/* inference side */}
      <Show when={scene === 4}>
        <Box x={30} y={125} w={150} h={60} label="New point" sub={inp.p} icon="📍" active />
        <Arrow a={[182, 155]} b={[248, 155]} color={C.teal} flow />
        <Arrow a={[392, 155]} b={[458, 155]} color={C.teal} flow />
        <Box x={460} y={125} w={140} h={60} label="Answer" sub={inp.a} fill={C.tealSoft} stroke={C.teal} />
        <Tag x={530} y={230} text="weights changed? No" fill={C.greenSoft} />
      </Show>

      <Show when={scene === 5}>
        <g className="st-move" style={{ transform: "translate(22px, 70px)" }}>
          <rect width={175} height={170} rx={14} fill={C.paper} stroke={C.sky} strokeWidth={1.5} />
          <text x={87} y={22} textAnchor="middle" fontSize={12.5} fontWeight={600} fill={C.ink}>
            💬 Chat so far (context)
          </text>
          {CHAT.slice(0, chatCount).map((m, i) => (
            <g key={m} className="scene-caption">
              <rect x={12} y={36 + i * 42} width={150} height={30} rx={10} fill={C.skySoft} />
              <text x={22} y={56 + i * 42} fontSize={12} fill={C.ink}>
                {m}
              </text>
            </g>
          ))}
        </g>
        <Arrow a={[199, 155]} b={[248, 155]} color={C.sky} flow label="all of it, every turn" />
        <Arrow a={[392, 155]} b={[458, 155]} color={C.sky} flow />
        <Box
          x={460}
          y={125}
          w={150}
          h={60}
          label="Reply"
          sub={chatCount === 3 ? "“You're Sam!”" : "…"}
          fill={C.skySoft}
          stroke={C.sky}
        />
        <Tag x={320} y={255} text="no weight changed: it just re-read the chat" fill={C.greenSoft} />
      </Show>

      <Show when={scene === 6}>
        <Label x={110} y={150} size={11.5}>
          slow, costly, once
        </Label>
        <Label x={530} y={240} size={11.5}>
          fast, every request
        </Label>
      </Show>
    </g>
  );
}

const scenes: Scene[] = [
  {
    chapter: "Scenario",
    kind: "Story",
    title: "A brand-new network knows nothing",
    caption: "A new network's weights are random, so its answers are random too.",
    narration:
      "Here's a brand-new neural network. Its weights, the coloured squares, are random numbers, so every answer it gives is a coin flip. Our job is to make those weights good.",
    body: (
      <p>
        Each coloured square is one <strong>weight</strong>. Orange is positive, teal is negative. Right now they’re
        random, which is why they flicker. A model with random weights is useless.
      </p>
    ),
    changes: ["A model with 16 random weights"],
    metrics: [
      { label: "weights", value: "random" },
      { label: "accuracy", value: "~50%" },
    ],
  },
  {
    chapter: "The idea",
    kind: "Concept",
    title: "Two phases: study, then exam",
    caption: "Training learns the weights. Inference uses them.",
    narration:
      "Every model lives two lives. Training is studying: it learns the weights from examples, slowly and expensively. Inference is the exam: it uses those weights to answer new questions, fast, every time someone asks.",
    body: (
      <>
        <p>
          <strong>Training</strong> = studying with the answer key. Slow, expensive, done once (or occasionally).
        </p>
        <p>
          <strong>Inference</strong> = sitting the exam. No answer key, no learning, just applying what was learned.
        </p>
      </>
    ),
    changes: ["Training and inference labels"],
  },
  {
    chapter: "Training loop",
    kind: "Flow",
    title: "Forward, loss, backward, update",
    caption: "Predict, measure the mistake, nudge every weight, repeat thousands of times.",
    narration:
      "Training is a loop. Labelled examples go forward through the model to make predictions. The loss measures how wrong they are. Gradients flow back and every weight gets nudged. Repeat thousands of times and watch the weights settle as the loss falls.",
    body: (
      <>
        <p>Each lap of the loop:</p>
        <ol className="list-decimal space-y-1 pl-5">
          <li>Forward pass: data in, predictions out.</li>
          <li>Loss: compare with the right answers.</li>
          <li>Backward pass: gradients for every weight.</li>
          <li>Update: nudge each weight a little.</li>
        </ol>
      </>
    ),
    tip: "Training needs labels, because you can't measure a mistake without the right answer.",
    changes: ["Labelled data feeds the model", "Loss and gradients loop back", "Weights settle as loss falls"],
    legend: [
      { label: "forward", color: C.accent },
      { label: "loss", color: C.red },
      { label: "gradients", color: C.teal },
    ],
  },
  {
    chapter: "Save",
    kind: "Flow",
    title: "The weights file is the model",
    caption: "When the loss stops falling, save the weights. That file is the trained model.",
    narration:
      "When the loss stops improving, training ends and the weights are saved to a file. That file is the trained model. Everything it learned lives in those numbers, and from now on they're frozen.",
    body: (
      <p>
        The squares stop changing and get written to <strong>model_weights.npz</strong>. An open-weights model you
        download is exactly this kind of file, just with billions of numbers.
      </p>
    ),
    changes: ["Weights frozen 🔒", "Saved to model_weights.npz"],
    metrics: [
      { label: "parameters", value: "33" },
      { label: "accuracy", value: "99.6%" },
    ],
  },
  {
    chapter: "Inference",
    kind: "Demo",
    title: "Answering new questions",
    caption: "Load the file, run one forward pass, get an answer. Nothing is learned.",
    narration:
      "Inference. Load the saved weights, feed in a new point the model has never seen, and run a single forward pass. Out comes an answer in milliseconds. No labels, no loss, no gradients, and the weights never change.",
    body: (
      <>
        <p>
          Inference is just the forward pass, on new data, with frozen weights. It’s fast: in the exercise, 100,000 new
          points take about 13 ms.
        </p>
        <p>The model is exactly the same after a million answers as after the first.</p>
      </>
    ),
    changes: ["New points flow through", "Loss and gradients are gone", "Weights unchanged"],
    metrics: [
      { label: "time", value: "~13 ms" },
      { label: "weights", value: "frozen" },
    ],
  },
  {
    chapter: "Watch out",
    kind: "Watch out",
    title: "Remembering your chat isn't learning",
    caption: "A chatbot re-reads the whole conversation every turn. Its weights don't change.",
    narration:
      "Watch out for a common myth. When a chatbot remembers your name, it hasn't learned anything. The whole conversation is fed back in as input on every turn, and the frozen model simply reads it. That's context, not training.",
    body: (
      <>
        <p>
          The chat history is part of the <strong>input</strong> (the context). The model re-reads it on every turn, so
          it can use your name, but no weight changes.
        </p>
        <p>Fine-tuning, on the other hand, really is more training: it changes the weights.</p>
      </>
    ),
    changes: ["Chat history becomes the input", "Model stays locked"],
    legend: [{ label: "context", color: C.sky }],
  },
  {
    chapter: "Recap",
    kind: "Recap",
    title: "Training makes it, inference uses it",
    caption: "Training: forward + loss + backward + update. Inference: forward only.",
    narration:
      "Recap. Training uses labelled data and a loop of forward pass, loss, backward pass and update to produce a weights file. Inference loads that file and runs only the forward pass, on every request.",
    body: (
      <ul className="list-disc space-y-1 pl-5">
        <li>A model’s knowledge lives in its weights.</li>
        <li>Training: forward + loss + backward + update, repeated.</li>
        <li>Inference: forward pass only, weights frozen.</li>
        <li>Training is costly once; inference runs on every request.</li>
      </ul>
    ),
    changes: ["Both phases side by side"],
  },
];

export default function Walkthrough() {
  return (
    <ScenePlayer
      title="Training vs inference"
      scenes={scenes}
      Stage={Stage}
      metricsFor={(scene, tick) => {
        if (scene !== 2) return undefined;
        const loss = 0.66 * Math.exp(-tick / 4) + 0.03;
        const acc = Math.min(99.6, 50 + 49.6 * (1 - Math.exp(-tick / 4)));
        return [
          { label: "epoch", value: String(Math.min(3000, tick * 250)) },
          { label: "loss", value: loss.toFixed(3) },
          { label: "accuracy", value: `${acc.toFixed(0)}%` },
        ];
      }}
    />
  );
}
