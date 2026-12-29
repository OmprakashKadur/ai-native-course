"use client";

import { ScenePlayer, type Scene, type StageProps } from "@/components/ScenePlayer";
import { Arrow, C, Label, Show, Tag } from "@/components/stage";

// Same toy data as exercises/04_loss_and_gradient_descent.py
const SIZES = [8, 10, 12, 14, 16];
const PRICES = [12.4, 14.7, 18.3, 20.8, 24.1];
const mse = (w: number) => SIZES.reduce((s, x, i) => s + (w * x - PRICES[i]) ** 2, 0) / SIZES.length;
const grad = (w: number) => SIZES.reduce((s, x, i) => s + 2 * (w * x - PRICES[i]) * x, 0) / SIZES.length;
const descend = (w: number, lr: number, steps: number) => {
  const out = [w];
  for (let i = 0; i < steps; i++) out.push((w = w - lr * grad(w)));
  return out;
};
const GOOD = descend(0.5, 0.001, 10);
const WILD = descend(0.5, 0.0067, 6);
const BEST = 1.5034;

// Left plot: size 0..20 -> x 40..290, price 0..32 -> y 270..60
const px = (s: number) => 40 + (s / 20) * 250;
const py = (p: number) => 270 - (p / 32) * 210;
// Right plot: w 0.25..2.75 -> x 345..615, loss 0..245 -> y 270..60
const vx = (w: number) => 345 + ((w - 0.25) / 2.5) * 270;
const vy = (l: number) => 270 - (Math.min(l, 245) / 245) * 210;
const curve = Array.from({ length: 51 }, (_, i) => 0.25 + (i * 2.5) / 50)
  .map((w, i) => `${i ? "L" : "M"}${vx(w).toFixed(1)},${vy(mse(w)).toFixed(1)}`)
  .join(" ");

function wFor(scene: number, tick: number) {
  if (scene === 4) return GOOD[Math.min(tick % 15, 10)];
  if (scene === 5) return WILD[Math.min(tick % 10, 6)];
  if (scene === 6) return BEST;
  return 1.0;
}

function Stage({ scene, tick }: StageProps) {
  const w = wFor(scene, tick);
  const wild = scene === 5;
  // model line through the origin: rotate a horizontal line by the slope angle on screen
  const angle = (Math.atan2(py(0) - py(20 * w), px(20) - px(0)) * 180) / Math.PI;
  const showValley = scene >= 2;
  const ballX = Math.min(615, Math.max(345, vx(w)));
  const ballY = vy(mse(w));
  const g1 = grad(1.0);
  // tangent at w = 1, in screen units
  const sx = 270 / 2.5;
  const sy = 210 / 245;
  const tdx = 40;
  const tdy = (-g1 * sy * tdx) / sx;

  return (
    <g>
      <defs>
        <clipPath id="plot4">
          <rect x={40} y={50} width={255} height={222} />
        </clipPath>
      </defs>
      {/* left plot */}
      <Label x={165} y={34} size={13} color={C.ink} weight={600}>
        Pizza price vs size
      </Label>
      <line x1={40} y1={270} x2={295} y2={270} stroke={C.line} />
      <line x1={40} y1={270} x2={40} y2={55} stroke={C.line} />
      <Label x={290} y={288} anchor="end" size={11}>
        size (inches) →
      </Label>
      <Label x={46} y={62} anchor="start" size={11}>
        price ($)
      </Label>
      <g clipPath="url(#plot4)">
        <g className="st-move" style={{ transform: `translate(${px(0)}px, ${py(0)}px) rotate(${-angle}deg)` }}>
          <line x1={0} y1={0} x2={420} y2={0} stroke={wild ? C.red : C.accent} strokeWidth={3} strokeLinecap="round" />
        </g>
      </g>
      <Show when={scene === 1}>
        {SIZES.map((s, i) => (
          <line
            key={s}
            x1={px(s)}
            y1={py(PRICES[i])}
            x2={px(s)}
            y2={py(s * 1.0)}
            stroke={C.red}
            strokeWidth={2}
            strokeDasharray="4 3"
          />
        ))}
        <Tag x={200} y={250} text="errors: −4.4 … −8.1" fill={C.redSoft} />
      </Show>
      <Show when={scene === 1}>
        <Label x={480} y={34} size={13} color={C.ink} weight={600}>
          Square each miss, then average
        </Label>
        {SIZES.map((s, i) => {
          const e = Math.abs(PRICES[i] - s);
          const side = e * 8;
          const x = 352 + [0, 44, 92, 148, 208][i];
          return (
            <g key={s}>
              <rect
                x={x}
                y={250 - side}
                width={side}
                height={side}
                fill={C.redSoft}
                stroke={C.red}
                strokeWidth={1.5}
                rx={3}
              />
              <Label x={x + side / 2} y={266} size={10.5}>
                {(e * e).toFixed(0)}
              </Label>
            </g>
          );
        })}
        <Tag x={480} y={110} text="average = 38.6 = the loss" fill={C.redSoft} />
      </Show>
      {SIZES.map((s, i) => (
        <circle key={s} cx={px(s)} cy={py(PRICES[i])} r={6} fill={C.teal} stroke="white" strokeWidth={2} />
      ))}
      <Tag x={180} y={84} text={`price = ${w.toFixed(2)} × size`} fill={wild ? C.redSoft : C.accentSoft} />

      {/* right plot: the loss valley */}
      <Show when={showValley}>
        <Label x={480} y={34} size={13} color={C.ink} weight={600}>
          Loss for every w
        </Label>
        <line x1={345} y1={270} x2={615} y2={270} stroke={C.line} />
        <line x1={345} y1={270} x2={345} y2={55} stroke={C.line} />
        <Label x={612} y={288} anchor="end" size={11}>
          w →
        </Label>
        <Label x={351} y={62} anchor="start" size={11}>
          loss
        </Label>
        <path
          d={curve}
          fill="none"
          stroke={C.muted}
          strokeWidth={2.5}
          className={scene === 2 ? "st-draw" : undefined}
        />
        <line x1={vx(BEST)} y1={270} x2={vx(BEST)} y2={vy(0)} stroke={C.green} strokeWidth={2} />
        <Label x={vx(BEST)} y={288} size={11} color={C.green} weight={600}>
          best w ≈ 1.5
        </Label>
      </Show>
      <Show when={scene === 3}>
        <line
          x1={vx(1) - tdx}
          y1={vy(mse(1)) - tdy}
          x2={vx(1) + tdx}
          y2={vy(mse(1)) + tdy}
          stroke={C.sky}
          strokeWidth={3}
          strokeLinecap="round"
        />
        <Tag x={vx(1) - 70} y={vy(mse(1)) - 40} text="slope = −153" fill={C.skySoft} />
        <Arrow a={[vx(1) + 14, vy(mse(1)) - 4]} b={[vx(1) + 70, vy(mse(1)) - 4]} color={C.green} width={3} />
        <Tag x={vx(1) + 120} y={vy(mse(1)) - 4} text="increase w" fill={C.greenSoft} />
      </Show>
      <Show when={showValley}>
        <g className="st-move" style={{ transform: `translate(${ballX}px, ${ballY}px)` }}>
          <circle r={11} fill={wild ? C.red : C.accent} stroke="white" strokeWidth={3} />
        </g>
      </Show>
      <Show when={scene === 0}>
        <Tag x={470} y={170} text="Is this guess any good?" fill={C.amberSoft} />
        <Arrow a={[400, 170]} b={[300, 150]} color={C.amber} dashed />
      </Show>
    </g>
  );
}

const scenes: Scene[] = [
  {
    chapter: "Scenario",
    kind: "Story",
    title: "A model guesses pizza prices",
    caption: "A tiny model predicts price = w × size. It starts with a bad guess: w = 1.",
    narration:
      "Meet a tiny model that predicts a pizza's price from its size, using one number, w. Price equals w times size. It starts with a bad guess, w equals one, and its line sits well below the real prices.",
    body: (
      <>
        <p>
          The teal dots are real pizzas. The orange line is the model’s guess with <strong>w = 1.0</strong>. It’s
          clearly too low, but the model can’t “see” that. It needs a number that says how wrong it is.
        </p>
      </>
    ),
    changes: ["5 real pizzas (teal dots)", "The model's line, w = 1.0"],
    metrics: [
      { label: "weight w", value: "1.00" },
      { label: "loss", value: "?" },
    ],
    legend: [
      { label: "real prices", color: C.teal },
      { label: "model's guess", color: C.accent },
    ],
  },
  {
    chapter: "The idea",
    kind: "Concept",
    title: "Loss: one number for how wrong",
    caption: "Measure each miss, square it, and average: that's the loss (MSE).",
    narration:
      "The red dashed lines are the model's mistakes. Square each one so they're all positive and big misses count more, then take the average. That single number, about thirty eight point six, is the loss. Lower is better.",
    body: (
      <>
        <p>
          The red dashes are the errors. <strong>Mean squared error</strong> squares each one and averages them: 38.6
          for this guess.
        </p>
        <p>Training has one goal: make this number smaller.</p>
      </>
    ),
    tip: "Squaring makes a miss of 8 cost 64 but a miss of 1 cost only 1, so the model cares most about its worst mistakes.",
    changes: ["Error bars for every pizza", "Loss = 38.6"],
    metrics: [
      { label: "weight w", value: "1.00" },
      { label: "loss", value: "38.6" },
    ],
    legend: [
      { label: "real prices", color: C.teal },
      { label: "errors", color: C.red },
    ],
  },
  {
    chapter: "The valley",
    kind: "Concept",
    title: "Every w has a loss",
    caption: "Plot the loss for every possible w and you get a valley. The best w is at the bottom.",
    narration:
      "Try every possible value of w, work out the loss for each, and plot it. You get a valley. The model's ball sits on the slope at w equals one. The best w, about one point five, is at the bottom.",
    body: (
      <>
        <p>
          The right panel is the <strong>loss landscape</strong>. Our model is the ball at w = 1. The bottom, at w ≈
          1.5, is the best possible model.
        </p>
        <p>
          With one weight you could just check every value. Real networks have billions of weights, so they can’t see
          the whole valley. They can only feel the ground under the ball.
        </p>
      </>
    ),
    changes: ["The loss valley", "The model as a ball on the slope", "The best w ≈ 1.5"],
    metrics: [
      { label: "weight w", value: "1.00" },
      { label: "loss", value: "38.6" },
    ],
    legend: [
      { label: "loss curve", color: C.muted },
      { label: "current model", color: C.accent },
      { label: "best w", color: C.green },
    ],
  },
  {
    chapter: "Gradient",
    kind: "Flow",
    title: "The slope says which way is down",
    caption: "The gradient is the slope under the ball. Negative slope means: increase w.",
    narration:
      "The blue line is the slope of the valley right under the ball. That slope is the gradient. Here it's minus one hundred and fifty three. Negative means the loss goes down if w goes up, so the model should increase w.",
    body: (
      <>
        <p>
          The <strong>gradient</strong> is the slope of the loss at the current w: here −153. Its sign tells you which
          way is uphill, so you step the opposite way.
        </p>
        <p>
          The update rule is <strong>w = w − learning rate × gradient</strong>. Backpropagation computes this slope for
          every weight in a network at once.
        </p>
      </>
    ),
    changes: ["Tangent line (the gradient)", "Arrow pointing downhill"],
    metrics: [
      { label: "gradient", value: "−153" },
      { label: "direction", value: "w ↑" },
    ],
    legend: [
      { label: "slope (gradient)", color: C.sky },
      { label: "downhill", color: C.green },
    ],
  },
  {
    chapter: "In action",
    kind: "Demo",
    title: "Gradient descent, step by step",
    caption: "Step downhill, check the slope, repeat. Watch the line fit the dots.",
    narration:
      "Now gradient descent runs. Each step, the model checks the slope and moves w a little downhill. The ball rolls toward the bottom and, on the left, the line swings up to fit the pizzas. Steps get smaller as the valley flattens.",
    body: (
      <>
        <p>
          Starting from w = 0.5 with a learning rate of 0.001, ten steps take w to about 1.48. The loss falls from 153
          to 0.19.
        </p>
        <p>Notice the steps shrink near the bottom. Nobody told the model to slow down: the slope just gets flatter.</p>
      </>
    ),
    changes: ["Ball rolls down the valley", "Line rotates to fit the data", "Live w and loss"],
    legend: [
      { label: "current model", color: C.accent },
      { label: "best w", color: C.green },
    ],
  },
  {
    chapter: "Watch out",
    kind: "Watch out",
    title: "A learning rate that's too big",
    caption: "Too big a step jumps over the bottom, bounces across the valley, and blows up.",
    narration:
      "Watch out for the learning rate. Make the steps too big and the ball jumps right over the bottom, lands higher on the other side, and bounces further each time. The loss grows instead of shrinking.",
    body: (
      <>
        <p>
          With a learning rate of 0.0067 each step overshoots. The ball zig-zags across the valley and climbs higher
          every time: training <strong>diverges</strong>.
        </p>
        <p>Too small is the opposite problem: safe, but painfully slow.</p>
      </>
    ),
    tip: "If your loss goes up, jumps around, or becomes nan, try a smaller learning rate first.",
    changes: ["Learning rate raised to 0.0067", "Ball overshoots and bounces", "Loss grows"],
    legend: [{ label: "diverging model", color: C.red }],
  },
  {
    chapter: "Recap",
    kind: "Recap",
    title: "Measure, slope, step, repeat",
    caption: "Loss measures the mistake. The gradient points uphill. Step the other way, again and again.",
    narration:
      "Recap. The loss is one number for how wrong the model is. The gradient is the slope of the loss for each weight. Gradient descent steps against the slope, again and again, with a learning rate that's not too small and not too big.",
    body: (
      <ul className="list-disc space-y-1 pl-5">
        <li>Loss = one number for how wrong the model is.</li>
        <li>Gradient = slope of the loss for each weight.</li>
        <li>Update: w = w − learning rate × gradient.</li>
        <li>Learning rate: too small is slow, too big blows up.</li>
      </ul>
    ),
    changes: ["Model sits at the bottom: w ≈ 1.5", "Line fits the pizzas"],
    metrics: [
      { label: "weight w", value: "1.50" },
      { label: "loss", value: "0.08" },
    ],
  },
];

export default function Walkthrough() {
  return (
    <ScenePlayer
      title="Loss & gradient descent"
      scenes={scenes}
      Stage={Stage}
      metricsFor={(scene, tick) => {
        if (scene !== 4 && scene !== 5) return undefined;
        const seq = scene === 4 ? GOOD : WILD;
        const step = scene === 4 ? Math.min(tick % 15, 10) : Math.min(tick % 10, 6);
        const w = seq[step];
        return [
          { label: "step", value: String(step) },
          { label: "weight w", value: w.toFixed(2) },
          { label: "loss", value: mse(w).toFixed(mse(w) < 10 ? 2 : 1) },
        ];
      }}
    />
  );
}
