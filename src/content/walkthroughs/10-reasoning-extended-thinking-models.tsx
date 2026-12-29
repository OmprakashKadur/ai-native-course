"use client";

import { ScenePlayer, type Scene, type StageProps } from "@/components/ScenePlayer";
import { Arrow, Box, C, Label, Show, Tag } from "@/components/stage";

const MONO = "ui-monospace, SFMono-Regular, Menlo, monospace";

// Numbers from the exercise.
const STEPS = [1, 3, 6, 10];
const DIRECT = [0.98, 0.86, 0.57, 0.25];
const THINKING = [0.97, 0.91, 0.83, 0.75];
const BUDGET = [
  { label: "none", acc: 0.25, tokens: 6 },
  { label: "low", acc: 0.36, tokens: 34 },
  { label: "medium", acc: 0.58, tokens: 76 },
  { label: "high", acc: 0.74, tokens: 118 },
  { label: "max", acc: 0.76, tokens: 146 },
];
const RL = [
  { after: 1, p: [0.33, 0.33, 0.33] },
  { after: 300, p: [0.1, 0.23, 0.67] },
  { after: 1000, p: [0.03, 0.07, 0.9] },
  { after: 3000, p: [0.01, 0.02, 0.98] },
];
const STRATS = ["answer directly", "think step by step", "think + check"];

const THOUGHTS = ["12 + 47 = 59", "59 + 33 = 92", "92 + 85 = 177", "177 + 26 = 203", "check: 203 − 26 = 177 ✓"];

function Stage({ scene, tick }: StageProps) {
  // chart geometry for scene 2
  const cx = (i: number) => 90 + i * 150;
  const cy = (a: number) => Math.round(240 - a * 190);
  const rl = RL[Math.min(RL.length - 1, Math.floor(tick / 2))];

  return (
    <g>
      {/* 0. Two models, one problem */}
      <Show when={scene === 0}>
        <rect x={20} y={30} width={600} height={34} rx={9} fill={C.accentSoft} stroke={C.accent} />
        <text x={32} y={52} fontSize={13} fontFamily={MONO} fill={C.ink}>
          What is 12 + 47 + 33 + 85 + 26 ?
        </text>
        <Show when={tick >= 1}>
          <Box x={20} y={84} w={180} h={50} label="Chat model" sub="answers at once" icon="💬" />
          <rect x={220} y={92} width={150} height={34} rx={9} fill={C.redSoft} stroke={C.red} />
          <text x={232} y={114} fontSize={13} fontFamily={MONO} fill={C.ink}>
            193 ✗
          </text>
        </Show>
        <Show when={tick >= 2}>
          <Box x={20} y={154} w={180} h={50} label="Reasoning model" sub="thinks first" icon="🧠" active={tick < 6} />
          <rect x={220} y={150} width={400} height={112} rx={9} fill={C.paper} stroke={C.line} strokeDasharray="4 3" />
          <text x={232} y={168} fontSize={10.5} fontWeight={700} fill={C.muted}>
            THINKING
          </text>
          {THOUGHTS.slice(0, Math.max(0, tick - 2)).map((t, i) => (
            <text
              key={t}
              x={232 + (i % 2) * 190}
              y={190 + Math.floor(i / 2) * 22}
              fontSize={12}
              fontFamily={MONO}
              fill={C.ink}
            >
              {t}
            </text>
          ))}
        </Show>
        <Show when={tick >= 6}>
          <Tag x={110} y={232} text="answer: 203 ✓" fill={C.greenSoft} />
        </Show>
      </Show>

      {/* 1. A scratchpad */}
      <Show when={scene === 1}>
        <text x={30} y={40} fontSize={12.5} fontWeight={700} fill={C.ink}>
          Each token = a fixed amount of computation
        </text>
        <text x={30} y={78} fontSize={12} fill={C.ink}>
          answer now:
        </text>
        <rect x={130} y={62} width={44} height={26} rx={6} fill={C.redSoft} stroke={C.red} />
        <text x={152} y={80} textAnchor="middle" fontSize={12} fontFamily={MONO} fill={C.ink}>
          193
        </text>
        <Label x={360} y={78} size={11.5} color={C.muted}>
          the whole problem squeezed into one step
        </Label>
        <Show when={tick >= 2}>
          <text x={30} y={140} fontSize={12} fill={C.ink}>
            think first:
          </text>
          {Array.from({ length: Math.min(14, (tick - 1) * 3) }).map((_, i) => (
            <rect
              key={i}
              x={130 + i * 34}
              y={124}
              width={28}
              height={26}
              rx={5}
              fill={i === 13 ? C.greenSoft : C.tealSoft}
              stroke={i === 13 ? C.green : C.teal}
            />
          ))}
          <Label x={360} y={176} size={11.5} color={C.muted}>
            many steps, each one small, each building on the last
          </Label>
        </Show>
        <Show when={tick >= 5}>
          <Tag x={320} y={226} text="written steps work like scrap paper" fill={C.amberSoft} />
        </Show>
      </Show>

      {/* 2. Accuracy vs number of steps */}
      <Show when={scene === 2}>
        <text x={30} y={34} fontSize={12.5} fontWeight={700} fill={C.ink}>
          Accuracy as problems get longer
        </text>
        <line x1={70} y1={240} x2={560} y2={240} stroke={C.line} />
        {STEPS.map((s, i) => (
          <text key={s} x={cx(i)} y={258} textAnchor="middle" fontSize={11} fill={C.muted}>
            {`${s} step${s > 1 ? "s" : ""}`}
          </text>
        ))}
        {[
          { data: DIRECT, color: C.red, name: "answer directly", from: 0, dy: 18, ny: 36 },
          { data: THINKING, color: C.teal, name: "think step by step", from: 2, dy: -8, ny: -26 },
        ].map((line) => (
          <Show key={line.name} when={tick >= line.from}>
            <polyline
              points={line.data.map((a, i) => `${cx(i)},${cy(a)}`).join(" ")}
              fill="none"
              stroke={line.color}
              strokeWidth={2.5}
            />
            {line.data.map((a, i) => (
              <g key={i}>
                <circle cx={cx(i)} cy={cy(a)} r={4} fill={line.color} />
                <text x={cx(i) + 8} y={cy(a) + line.dy} fontSize={10.5} fontFamily={MONO} fill={line.color}>
                  {`${Math.round(a * 100)}%`}
                </text>
              </g>
            ))}
            <text
              x={cx(3) + 50}
              y={cy(line.data[3]) + line.ny}
              textAnchor="end"
              fontSize={11}
              fontWeight={700}
              fill={line.color}
            >
              {line.name}
            </text>
          </Show>
        ))}
        <Show when={tick >= 4}>
          <Tag x={250} y={290} text="easy: no difference · long: 25% vs 75%" fill={C.amberSoft} />
        </Show>
      </Show>

      {/* 3. Effort / budget */}
      <Show when={scene === 3}>
        <text x={30} y={40} fontSize={12.5} fontWeight={700} fill={C.ink}>
          Thinking effort on a 10-step problem
        </text>
        {BUDGET.slice(0, Math.min(BUDGET.length, tick + 1)).map((b, i) => (
          <g key={b.label}>
            <text x={30} y={78 + i * 36} fontSize={12} fill={C.ink}>
              {b.label}
            </text>
            <rect
              x={100}
              y={64 + i * 36}
              width={Math.max(3, b.acc * 300)}
              height={18}
              rx={4}
              fill={C.teal}
              opacity={0.8}
            />
            <text x={108 + b.acc * 300} y={78 + i * 36} fontSize={11.5} fontFamily={MONO} fill={C.ink}>
              {`${Math.round(b.acc * 100)}%`}
            </text>
            <text x={600} y={78 + i * 36} textAnchor="end" fontSize={11.5} fontFamily={MONO} fill={C.muted}>
              {`${b.tokens} tokens`}
            </text>
          </g>
        ))}
        <Show when={tick >= 5}>
          <Tag x={320} y={262} text="more effort = more accuracy and more cost; gains flatten" fill={C.amberSoft} />
        </Show>
      </Show>

      {/* 4. How it's trained */}
      <Show when={scene === 4}>
        <Box x={10} y={34} w={110} h={48} label="Task" sub="checkable" icon="🧮" />
        <Arrow a={[122, 58]} b={[146, 58]} color={C.accent} flow />
        <Box x={148} y={34} w={130} h={48} label="Think + answer" icon="🧠" active />
        <Arrow a={[280, 58]} b={[304, 58]} color={C.accent} flow />
        <Box x={306} y={34} w={130} h={48} label="Check in code" sub="tests / known answer" icon="✅" />
        <Arrow a={[438, 58]} b={[462, 58]} color={C.accent} flow />
        <Box x={464} y={34} w={160} h={48} label="Reward 1 or 0" sub="reinforce what worked" icon="🏅" />
        <text x={30} y={122} fontSize={12.5} fontWeight={700} fill={C.ink}>
          {`Strategy the model picks, after ${rl.after.toLocaleString("en-US")} task${rl.after > 1 ? "s" : ""}`}
        </text>
        {STRATS.map((s, i) => (
          <g key={s}>
            <text x={30} y={156 + i * 32} fontSize={12} fill={C.ink}>
              {s}
            </text>
            <rect x={170} y={143 + i * 32} width={360} height={18} rx={4} fill={C.paper} stroke={C.line} />
            <rect
              x={170}
              y={143 + i * 32}
              width={Math.max(3, rl.p[i] * 360)}
              height={18}
              rx={4}
              fill={i === 2 ? C.green : i === 1 ? C.sky : C.red}
              opacity={0.8}
              style={{ transition: "width 700ms ease" }}
            />
            <text x={540} y={156 + i * 32} fontSize={11.5} fontFamily={MONO} fill={C.ink}>
              {rl.p[i].toFixed(2)}
            </text>
          </g>
        ))}
        <Show when={tick >= 6}>
          <Tag x={320} y={262} text="nobody wrote the steps: correct answers were the only signal" fill={C.greenSoft} />
        </Show>
      </Show>

      {/* 5. The price */}
      <Show when={scene === 5}>
        {[
          { y: 40, name: "classify a ticket", d: "98% · 0.07s", r: "99% · 0.38s · 5× tokens", good: false },
          { y: 130, name: "10-step calculation", d: "24% · 0.07s", r: "94% · 3.1s · 42× tokens", good: true },
        ].map((row, i) => (
          <Show key={row.name} when={tick >= i * 2}>
            <text x={30} y={row.y + 10} fontSize={12.5} fontWeight={700} fill={C.ink}>
              {row.name}
            </text>
            <rect x={30} y={row.y + 22} width={250} height={34} rx={8} fill={C.paper} stroke={C.line} />
            <text x={42} y={row.y + 44} fontSize={12} fontFamily={MONO} fill={C.ink}>
              {`direct: ${row.d}`}
            </text>
            <rect
              x={300}
              y={row.y + 22}
              width={310}
              height={34}
              rx={8}
              fill={row.good ? C.greenSoft : C.amberSoft}
              stroke={row.good ? C.green : C.amber}
            />
            <text x={312} y={row.y + 44} fontSize={12} fontFamily={MONO} fill={C.ink}>
              {`reasoning: ${row.r}`}
            </text>
          </Show>
        ))}
        <Show when={tick >= 4}>
          <Tag x={320} y={240} text="thinking tokens are billed as output and add latency" fill={C.redSoft} />
        </Show>
      </Show>

      {/* 6. Recap */}
      <Show when={scene === 6}>
        <text x={160} y={40} textAnchor="middle" fontSize={13} fontWeight={700} fill={C.green}>
          Use reasoning for
        </text>
        <text x={480} y={40} textAnchor="middle" fontSize={13} fontWeight={700} fill={C.red}>
          Usually skip it for
        </text>
        {[
          ["maths & logic", "high-volume classification"],
          ["debugging & complex code", "quick chat replies"],
          ["planning & agents", "rewriting / formatting"],
          ["many-constraint analysis", "simple lookups"],
        ].map(([a, b], i) => (
          <Show key={a} when={tick >= i}>
            <rect x={40} y={56 + i * 40} width={240} height={30} rx={8} fill={C.greenSoft} stroke={C.green} />
            <text x={160} y={76 + i * 40} textAnchor="middle" fontSize={12} fill={C.ink}>
              {a}
            </text>
            <rect x={360} y={56 + i * 40} width={240} height={30} rx={8} fill={C.redSoft} stroke={C.red} />
            <text x={480} y={76 + i * 40} textAnchor="middle" fontSize={12} fill={C.ink}>
              {b}
            </text>
          </Show>
        ))}
        <Show when={tick >= 4}>
          <Tag x={320} y={238} text="start at low effort; raise it only if your evals improve" fill={C.amberSoft} />
        </Show>
      </Show>
    </g>
  );
}

const scenes: Scene[] = [
  {
    chapter: "Scenario",
    kind: "Story",
    title: "Answer now, or think first?",
    caption: "A chat model blurts out an answer. A reasoning model works it out, checks it, then answers.",
    narration:
      "Two models get the same sum. The chat model answers instantly: 193. Wrong. The reasoning model first writes out its working: 12 plus 47 is 59, then 92, then 177, then 203. It even checks a step. Then it answers 203, which is right.",
    body: (
      <p>
        A <strong>reasoning model</strong> generates thinking tokens before its final answer. That extra work at answer
        time is called <strong>test-time compute</strong>.
      </p>
    ),
    changes: ["Instant answer: wrong", "Thinking first: right"],
  },
  {
    chapter: "Why",
    kind: "Concept",
    title: "Thinking is scrap paper",
    caption: "Every token gets the same amount of computation. More tokens, more computation, smaller steps.",
    narration:
      "Why does this work? A model does a fixed amount of computation per token. Answering immediately squeezes the whole problem into one step. Writing intermediate results gives it many small steps, each building on the last, like scrap paper.",
    body: (
      <p>
        Asking any model to “think step by step” helps a little (<strong>chain-of-thought</strong>). Reasoning models
        are trained to do it well and at length.
      </p>
    ),
    changes: ["One step vs many small steps", "Tokens = computation"],
  },
  {
    chapter: "Accuracy",
    kind: "Demo",
    title: "The longer the problem, the bigger the gap",
    caption: "On one-step problems there's no difference. On ten-step problems: 25% vs 75%.",
    narration:
      "Here's the effect from the exercise. On a one-step sum, both approaches are fine. As problems get longer, answering directly falls apart, down to twenty five percent at ten steps. Thinking step by step holds up at seventy five.",
    body: <p>Every hidden step is a chance to slip. Writing steps down keeps each one easy.</p>,
    changes: ["Direct: 98% → 25%", "Thinking: 97% → 75%"],
  },
  {
    chapter: "Effort",
    kind: "Demo",
    title: "You choose how hard it thinks",
    caption: "More effort buys accuracy, paid for in tokens. The gains flatten out.",
    narration:
      "APIs let you choose how much the model thinks, with an effort level or a token budget. More thinking buys more accuracy, but every thinking token costs money and time, and past some point the gains flatten.",
    body: (
      <p>
        Typical controls: an <strong>effort</strong> level (low / medium / high…), a <strong>thinking budget</strong> in
        tokens, or <strong>adaptive</strong> thinking where the model decides per request.
      </p>
    ),
    tip: "Leave room in max tokens: thinking counts toward the output limit.",
    changes: ["Effort none → max", "Accuracy vs tokens"],
  },
  {
    chapter: "Training",
    kind: "Flow",
    title: "Trained by checking answers",
    caption: "Reward correct final answers on checkable tasks, and good reasoning habits emerge.",
    narration:
      "How do models learn to reason? Give them tasks whose answers code can check, like maths with known answers or code with tests. Grade only the final answer, and reinforce whatever led to a correct one. In the exercise, think and check goes from one third to ninety eight percent, and nobody wrote out a single reasoning step.",
    body: (
      <p>
        <strong>Reinforcement learning with verifiable rewards</strong>. It’s why reasoning models shine at maths and
        code, where answers can be checked.
      </p>
    ),
    changes: ["Task → think → check → reward", "Think + check: 0.33 → 0.98"],
  },
  {
    chapter: "Cost",
    kind: "Watch out",
    title: "Thinking isn't free",
    caption: "On a simple task it adds cost and delay for almost nothing. On a hard one it's worth it.",
    narration:
      "The catch is cost. Classifying a support ticket gains one point of accuracy for five times the tokens and five times the wait. A ten step calculation goes from twenty four to ninety four percent, at forty two times the tokens. Thinking tokens are billed as output, and they add latency.",
    body: (
      <p>
        Thinking tokens are billed like output tokens, even when the API only shows a summary. Match the effort to the
        task.
      </p>
    ),
    changes: ["Easy task: 5× tokens, +1 point", "Hard task: 42× tokens, +70 points"],
  },
  {
    chapter: "Recap",
    kind: "Recap",
    title: "When to reach for it",
    caption: "Reasoning for maths, code, planning and agents. Skip it for simple, high-volume work.",
    narration:
      "Recap. Reasoning models think in tokens before answering, trained by rewarding correct answers on checkable tasks. Use them for maths, debugging, planning and agents. Skip them for quick, simple, high volume work. Start at low effort, and raise it only when your evals improve.",
    body: (
      <ul className="list-disc space-y-1 pl-5">
        <li>Give goals and constraints; let it plan its own steps.</li>
        <li>Some reasoning models fix temperature and top-p.</li>
        <li>Thinking doesn’t remove hallucinations: still validate.</li>
      </ul>
    ),
    changes: ["Good fits vs poor fits", "Lowest effort that passes evals"],
  },
];

export default function Walkthrough() {
  return (
    <ScenePlayer
      title="Reasoning / extended-thinking models"
      scenes={scenes}
      Stage={Stage}
      metricsFor={(scene, tick) => {
        if (scene === 4) {
          const r = RL[Math.min(RL.length - 1, Math.floor(tick / 2))];
          return [
            { label: "tasks", value: r.after.toLocaleString("en-US") },
            { label: "think + check", value: r.p[2].toFixed(2) },
          ];
        }
        return undefined;
      }}
    />
  );
}
