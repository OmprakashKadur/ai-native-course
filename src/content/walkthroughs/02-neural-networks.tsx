"use client";

import { ScenePlayer, type Scene, type StageProps } from "@/components/ScenePlayer";
import { Arrow, Box, C, Label, Show, Tag } from "@/components/stage";

const sigmoid = (z: number) => 1 / (1 + Math.exp(-z));

function Node({
  x,
  y,
  r = 22,
  fill = C.paper,
  stroke = C.line,
  lit = false,
  children,
}: {
  x: number;
  y: number;
  r?: number;
  fill?: string;
  stroke?: string;
  lit?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <g>
      {lit && <circle cx={x} cy={y} r={r + 6} fill="none" stroke={C.accent} strokeWidth={2} className="st-pulse" />}
      <circle
        cx={x}
        cy={y}
        r={r}
        fill={lit ? C.accentSoft : fill}
        stroke={lit ? C.accent : stroke}
        strokeWidth={1.8}
        style={{ transition: "fill 300ms" }}
      />
      {children}
    </g>
  );
}

function NeuronScene({ scene, tick }: StageProps) {
  // run decision: sunny = 1 (weight +3), tired = 4 (weight -0.5), bias +1
  const step = scene === 2 ? Math.min(tick, 4) : scene > 2 ? 4 : 0;
  const z = 2;
  return (
    <g>
      <Node x={90} y={100} r={30} lit={scene === 0}>
        <text x={90} y={107} textAnchor="middle" fontSize={22}>
          ☀️
        </text>
      </Node>
      <Label x={90} y={152}>
        sunny = 1
      </Label>
      <Node x={90} y={220} r={30} lit={scene === 0}>
        <text x={90} y={227} textAnchor="middle" fontSize={22}>
          😴
        </text>
      </Node>
      <Label x={90} y={272}>
        tired = 4
      </Label>

      <Show when={scene === 0}>
        <Tag x={330} y={160} text="Should I go for a run?" fill={C.amberSoft} />
      </Show>

      <Show when={scene >= 1}>
        <Arrow a={[122, 105]} b={[290, 150]} color={C.accent} flow={scene === 2 && step === 1} width={3} />
        <Arrow a={[122, 215]} b={[290, 172]} color={C.teal} flow={scene === 2 && step === 1} width={1.5} />
        <Tag x={200} y={112} text="weight +3" fill={C.accentSoft} />
        <Tag x={200} y={212} text="weight −0.5" fill={C.tealSoft} />
        <Node x={330} y={160} r={40} lit={scene === 2 && step >= 2}>
          <text x={330} y={156} textAnchor="middle" fontSize={13} fontWeight={600} fill={C.ink}>
            Σ + bias
          </text>
          <text x={330} y={174} textAnchor="middle" fontSize={11} fill={C.muted}>
            bias +1
          </text>
        </Node>
        <Arrow a={[372, 160]} b={[450, 160]} color={C.muted} flow={scene === 2 && step >= 3} />
        <Box
          x={452}
          y={128}
          w={160}
          h={64}
          label={step >= 4 ? "Go! (0.88)" : "output"}
          sub={step >= 4 ? "sigmoid(2) = 0.88" : "activation(z)"}
          fill={step >= 4 ? C.greenSoft : C.paper}
          stroke={step >= 4 ? C.green : C.line}
        />
      </Show>

      <Show when={scene === 2 && step >= 1}>
        <Tag x={200} y={140} text="1 × 3 = 3" />
        <Tag x={200} y={186} text="4 × −0.5 = −2" />
      </Show>
      <Show when={scene === 2 && step >= 2}>
        <Tag x={330} y={225} text={`z = 3 − 2 + 1 = ${z}`} fill={C.amberSoft} />
      </Show>
    </g>
  );
}

function ActivationScene({ tick }: { tick: number }) {
  const zs = [-4, -2, 0, 2, 4];
  const zc = zs[tick % zs.length];
  // sigmoid plot at x 60..290, relu plot at x 350..580, y 70..250
  const sx = (z: number) => 60 + ((z + 5) / 10) * 230;
  const sy = (v: number) => 250 - v * 160;
  const rx = (z: number) => 350 + ((z + 5) / 10) * 230;
  const ry = (v: number) => 250 - (v / 5) * 160;
  const sig = Array.from({ length: 41 }, (_, i) => -5 + i / 4)
    .map((z, i) => `${i ? "L" : "M"}${sx(z)},${sy(sigmoid(z))}`)
    .join(" ");
  return (
    <g>
      <Label x={175} y={50} size={13} color={C.ink} weight={600}>
        Sigmoid: squash to 0…1
      </Label>
      <Label x={465} y={50} size={13} color={C.ink} weight={600}>
        ReLU: negatives become 0
      </Label>
      <line x1={60} y1={250} x2={290} y2={250} stroke={C.line} />
      <line x1={175} y1={80} x2={175} y2={260} stroke={C.line} />
      <line x1={350} y1={250} x2={580} y2={250} stroke={C.line} />
      <line x1={465} y1={80} x2={465} y2={260} stroke={C.line} />
      <path d={sig} fill="none" stroke={C.accent} strokeWidth={3} className="st-draw" />
      <path
        d={`M${rx(-5)},${ry(0)} L${rx(0)},${ry(0)} L${rx(5)},${ry(5)}`}
        fill="none"
        stroke={C.teal}
        strokeWidth={3}
        className="st-draw"
      />
      <g className="st-move" style={{ transform: `translate(${sx(zc)}px, ${sy(sigmoid(zc))}px)` }}>
        <circle r={7} fill={C.accent} stroke="white" strokeWidth={2} />
      </g>
      <g className="st-move" style={{ transform: `translate(${rx(zc)}px, ${ry(Math.max(0, zc))}px)` }}>
        <circle r={7} fill={C.teal} stroke="white" strokeWidth={2} />
      </g>
      <Tag x={175} y={278} text={`z = ${zc} → ${sigmoid(zc).toFixed(2)}`} />
      <Tag x={465} y={278} text={`z = ${zc} → ${Math.max(0, zc)}`} fill={C.tealSoft} />
    </g>
  );
}

const IN = [90, 160, 230];
const HID = [65, 125, 195, 255];
function LayersScene({ tick }: { tick: number }) {
  const phase = tick % 4;
  return (
    <g>
      <Label x={110} y={36} size={12} weight={600}>
        input layer
      </Label>
      <Label x={300} y={36} size={12} weight={600}>
        hidden layer
      </Label>
      <Label x={480} y={36} size={12} weight={600}>
        output
      </Label>
      {IN.map((y) =>
        HID.map((h) => (
          <Arrow
            key={`${y}-${h}`}
            a={[132, y]}
            b={[278, h]}
            color={phase === 1 ? C.accent : C.line}
            flow={phase === 1}
            width={1.2}
          />
        )),
      )}
      {HID.map((h) => (
        <Arrow
          key={h}
          a={[322, h]}
          b={[458, 160]}
          color={phase === 2 ? C.accent : C.line}
          flow={phase === 2}
          width={1.2}
        />
      ))}
      {IN.map((y) => (
        <Node key={y} x={110} y={y} lit={phase === 0} />
      ))}
      {HID.map((h) => (
        <Node key={h} x={300} y={h} lit={phase === 1} />
      ))}
      <Node x={480} y={160} r={24} lit={phase >= 2} />
      <Tag x={560} y={160} text={phase === 3 ? "0.88" : "…"} fill={phase === 3 ? C.greenSoft : C.accentSoft} />
      <Tag x={300} y={290} text="3×4 + 4 + 4×1 + 1 = 21 parameters" fill={C.amberSoft} />
    </g>
  );
}

function XorScene({ tick, solved }: { tick: number; solved: boolean }) {
  const ang = (tick * 23) % 180;
  const pts = (ox: number) => [
    { x: ox, y: 250, c: C.accent },
    { x: ox + 180, y: 70, c: C.accent },
    { x: ox, y: 70, c: C.teal },
    { x: ox + 180, y: 250, c: C.teal },
  ];
  return (
    <g>
      <Label x={160} y={36} size={13} color={C.ink} weight={600}>
        One neuron: one straight line
      </Label>
      <rect x={50} y={50} width={220} height={220} fill="white" stroke={C.line} rx={8} />
      <g className="st-move" style={{ transform: `translate(160px, 160px) rotate(${ang}deg)` }}>
        <line x1={-150} y1={0} x2={150} y2={0} stroke={C.red} strokeWidth={3} strokeDasharray="6 4" />
      </g>
      {pts(70).map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={11} fill={p.c} stroke="white" strokeWidth={2} />
      ))}
      <Tag x={160} y={290} text="no angle separates the colours ✗" fill={C.redSoft} />

      <Show when={solved}>
        <Label x={470} y={36} size={13} color={C.ink} weight={600}>
          Add a hidden layer: two lines
        </Label>
        <rect x={360} y={50} width={220} height={220} fill="white" stroke={C.line} rx={8} />
        <polygon points="360,215 360,270 415,270 580,105 580,50 525,50" fill={C.accentSoft} opacity={0.8} />
        <line x1={360} y1={215} x2={525} y2={50} stroke={C.green} strokeWidth={2.5} />
        <line x1={415} y1={270} x2={580} y2={105} stroke={C.green} strokeWidth={2.5} />
        {pts(380).map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r={11} fill={p.c} stroke="white" strokeWidth={2} />
        ))}
        <Tag x={470} y={290} text="the band holds one colour ✓" fill={C.greenSoft} />
      </Show>
    </g>
  );
}

function Stage({ scene, tick }: StageProps) {
  return (
    <g>
      <Show when={scene <= 2}>
        <NeuronScene scene={scene} tick={tick} />
      </Show>
      <Show when={scene === 3}>{scene === 3 && <ActivationScene tick={tick} />}</Show>
      <Show when={scene === 4}>
        <LayersScene tick={tick} />
      </Show>
      <Show when={scene === 5}>
        <XorScene tick={tick} solved={tick >= 6} />
      </Show>
      <Show when={scene === 6}>
        <NeuronScene scene={4} tick={0} />
      </Show>
    </g>
  );
}

const scenes: Scene[] = [
  {
    chapter: "Scenario",
    kind: "Story",
    title: "Should I go for a run?",
    caption: "Two facts go in: is it sunny, and how tired am I? One decision comes out.",
    narration:
      "Let's build a tiny decision maker. Two facts go in: is it sunny, one for yes, and how tired am I, on a scale of zero to ten. We want one answer out: go for a run, or not.",
    body: (
      <p>
        A neural network is built from tiny decision makers called <strong>neurons</strong>. Each takes some numbers in
        and gives one number out. Here the inputs are <strong>sunny = 1</strong> and <strong>tired = 4</strong>.
      </p>
    ),
    changes: ["Two inputs: sunny and tired"],
  },
  {
    chapter: "One neuron",
    kind: "Concept",
    title: "Weights say how much each input matters",
    caption: "Each input has a weight. The neuron adds them up, plus a bias.",
    narration:
      "Each input travels along a wire with a weight. Sunshine matters a lot, plus three. Tiredness pulls you down, minus a half. The neuron adds the weighted inputs plus a bias, your general love of running, plus one.",
    body: (
      <>
        <p>
          <strong>Weights</strong>: sun +3 (matters a lot), tiredness −0.5 (pulls the other way). <strong>Bias</strong>:
          +1, a starting tendency before looking at any input.
        </p>
        <p>Thicker wire = bigger weight. Change the weights and you get a different “person”.</p>
      </>
    ),
    changes: ["Weighted wires", "A neuron with a bias"],
    legend: [
      { label: "positive weight", color: C.accent },
      { label: "negative weight", color: C.teal },
    ],
  },
  {
    chapter: "Forward pass",
    kind: "Flow",
    title: "Multiply, add, squash",
    caption: "z = 1×3 + 4×(−0.5) + 1 = 2. Sigmoid(2) = 0.88, so: go!",
    narration:
      "Now the numbers flow. One times three is three. Four times minus a half is minus two. Add them with the bias and z equals two. The activation function squashes that into a value between zero and one: point eight eight. Go for the run!",
    body: (
      <>
        <p>
          <strong>z</strong> = 1×3 + 4×(−0.5) + 1 = <strong>2</strong>
        </p>
        <p>
          The <strong>activation function</strong> (here sigmoid) turns z into the output: sigmoid(2) ≈ 0.88. Above 0.5
          means “yes”.
        </p>
      </>
    ),
    changes: ["Inputs × weights", "Sum plus bias: z = 2", "Output 0.88"],
  },
  {
    chapter: "The bend",
    kind: "Concept",
    title: "Activation functions add the bend",
    caption: "Sigmoid squashes to 0…1. ReLU turns negatives into 0. The bend is what makes networks powerful.",
    narration:
      "Activation functions add a bend. Sigmoid squashes any number into the range zero to one. ReLU keeps positive numbers and turns negatives into zero. Without a bend, stacking layers would just give one big straight line.",
    body: (
      <>
        <p>
          <strong>Sigmoid</strong> squashes any z into 0…1, handy for probabilities. <strong>ReLU</strong> keeps
          positives and zeroes negatives, the default inside big networks.
        </p>
        <p>Without the bend, a hundred layers would collapse into one straight line.</p>
      </>
    ),
    tip: "Watch the dots: the same z gives very different outputs through each function.",
    changes: ["Sigmoid curve", "ReLU curve", "A z value sliding along both"],
  },
  {
    chapter: "Layers",
    kind: "Flow",
    title: "Neurons in layers: the forward pass",
    caption: "Inputs feed a hidden layer, which feeds the output, layer by layer.",
    narration:
      "Put many neurons side by side and you get a layer. Stack layers and you get a network. Numbers flow forward, layer by layer, from the inputs through the hidden layer to the output. That's the forward pass.",
    body: (
      <>
        <p>
          Every input connects to every hidden neuron, and every hidden neuron to the output. Each wire has its own
          weight; each neuron has a bias.
        </p>
        <p>
          This 3 → 4 → 1 network has <strong>21 parameters</strong>. GPT-style models have billions, but it’s the same
          idea.
        </p>
      </>
    ),
    changes: ["Input, hidden and output layers", "Signals flow layer by layer", "Parameter count"],
  },
  {
    chapter: "Watch out",
    kind: "Watch out",
    title: "One neuron can't solve XOR",
    caption: "A single neuron draws one straight line. XOR needs two, so it needs a hidden layer.",
    narration:
      "Watch out: one neuron is limited. It can only split the space with one straight line. In XOR, the matching colours sit on opposite corners, and no line can separate them. Add a hidden layer and the network can draw two lines, carving out a band.",
    body: (
      <>
        <p>
          <strong>XOR</strong> is true when exactly one input is 1. The orange and teal points sit on opposite corners,
          so no single straight line separates them, however it turns.
        </p>
        <p>A hidden layer gives the network two lines to combine. That’s why depth matters.</p>
      </>
    ),
    changes: ["A line trying every angle", "Hidden layer solution appears"],
    legend: [
      { label: "XOR = 0", color: C.accent },
      { label: "XOR = 1", color: C.teal },
    ],
  },
  {
    chapter: "Recap",
    kind: "Recap",
    title: "Weights, sum, bend, layers",
    caption: "A network is layers of neurons. Its knowledge is its weights and biases.",
    narration:
      "Recap. A neuron multiplies inputs by weights, adds a bias and applies an activation. Layers of neurons make a network, and the forward pass runs numbers through it. Everything a network knows lives in its weights and biases.",
    body: (
      <ul className="list-disc space-y-1 pl-5">
        <li>Neuron: z = w·x + b, then activation(z).</li>
        <li>Activations (sigmoid, ReLU) add the bend.</li>
        <li>Layers + forward pass = a neural network.</li>
        <li>Hidden layers solve problems one neuron can’t.</li>
      </ul>
    ),
    changes: ["The full neuron, end to end"],
  },
];

export default function Walkthrough() {
  return <ScenePlayer title="Neural networks" scenes={scenes} Stage={Stage} />;
}
