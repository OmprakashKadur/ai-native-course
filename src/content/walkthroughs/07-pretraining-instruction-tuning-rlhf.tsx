"use client";

import { ScenePlayer, type Scene, type StageProps } from "@/components/ScenePlayer";
import { Arrow, Box, C, Label, Show, Tag } from "@/components/stage";

const MONO = "ui-monospace, SFMono-Regular, Menlo, monospace";

// The four kinds of answer from the exercise, with the SFT model's probabilities
// and the reward model's scores.
const ANSWERS = ["full answer", "too short", "unhelpful", "rambling"];
const P_REF = [0.4, 0.25, 0.15, 0.2];
const REWARD = [1.89, 0.55, -1.79, -0.66];
const DPO_AFTER = [0.97, 0.03, 0.0, 0.0];
const BETAS = [10, 1, 0.2];
const COLORS = [C.green, C.sky, C.red, C.amber];

function rlhf(beta: number) {
  const w = P_REF.map((p, i) => p * Math.exp(REWARD[i] / beta));
  const z = w.reduce((a, b) => a + b, 0);
  return w.map((v) => v / z);
}

/** Horizontal probability bars, one per answer kind. */
function Bars({ probs, x, y, w = 260, title }: { probs: number[]; x: number; y: number; w?: number; title: string }) {
  return (
    <g>
      <text x={x} y={y - 10} fontSize={12.5} fontWeight={700} fill={C.ink}>
        {title}
      </text>
      {ANSWERS.map((a, i) => (
        <g key={a}>
          <text x={x} y={y + 16 + i * 30} fontSize={12} fill={C.ink}>
            {a}
          </text>
          <rect x={x + 92} y={y + 4 + i * 30} width={w} height={16} rx={4} fill={C.paper} stroke={C.line} />
          <rect
            x={x + 92}
            y={y + 4 + i * 30}
            width={Math.max(2, probs[i] * w)}
            height={16}
            rx={4}
            fill={COLORS[i]}
            opacity={0.75}
            style={{ transition: "width 700ms ease" }}
          />
          <text x={x + 98 + w} y={y + 17 + i * 30} fontSize={11.5} fontFamily={MONO} fill={C.ink}>
            {probs[i].toFixed(2)}
          </text>
        </g>
      ))}
    </g>
  );
}

/** A speech bubble with monospace text. */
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

const NEXT_WORD = [
  { w: "Paris", p: 0.62 },
  { w: "the", p: 0.18 },
  { w: "a", p: 0.11 },
  { w: "London", p: 0.04 },
];

function Stage({ scene, tick }: StageProps) {
  const betaIdx = Math.min(BETAS.length - 1, Math.floor(tick / 2));
  const beta = BETAS[betaIdx];

  return (
    <g>
      {/* 0. A base model continues text */}
      <Show when={scene === 0}>
        <Bubble x={30} y={50} w={330} text="What is the capital of France?" fill={C.accentSoft} stroke={C.accent} />
        <Label x={420} y={72} size={12}>
          you, to a model that was only pretrained
        </Label>
        <Show when={tick >= 1}>
          <Box x={30} y={110} w={170} h={54} label="Base model" sub="pretraining only" icon="📚" active={tick < 3} />
          <Arrow a={[202, 137]} b={[240, 137]} color={C.accent} flow />
        </Show>
        <Show when={tick >= 2}>
          <Bubble x={244} y={100} w={370} text="What is the capital of Spain?" fill={C.paper} stroke={C.line} />
          <Bubble x={244} y={142} w={370} text="What is the capital of Italy? ..." fill={C.paper} stroke={C.line} />
          <Label x={430} y={196} size={11.5} color={C.muted}>
            a plausible next line of a quiz web page
          </Label>
        </Show>
        <Show when={tick >= 4}>
          <Tag x={320} y={240} text="it knows facts, but it continues text instead of answering" fill={C.amberSoft} />
        </Show>
      </Show>

      {/* 1. Pretraining */}
      <Show when={scene === 1}>
        <Box x={20} y={50} w={180} h={64} label="Trillions of tokens" sub="web, books, code" icon="🌐" />
        <Arrow a={[202, 82]} b={[240, 82]} color={C.accent} flow />
        <Box x={242} y={50} w={150} h={64} label="Transformer" sub="random weights" icon="🧠" active />
        <Arrow a={[394, 82]} b={[432, 82]} color={C.accent} flow />
        <Box x={434} y={50} w={186} h={64} label="Guess next token" sub="compare with the real one" icon="🎯" />
        <Show when={tick >= 1}>
          <text x={30} y={160} fontSize={14} fontFamily={MONO} fill={C.ink}>
            “The capital of France is ___”
          </text>
          {NEXT_WORD.map((n, i) => (
            <g key={n.w}>
              <text x={30} y={190 + i * 22} fontSize={12} fontFamily={MONO} fill={C.ink}>
                {n.w}
              </text>
              <rect
                x={100}
                y={178 + i * 22}
                width={Math.max(2, (tick >= 2 ? n.p : 0.25) * 240)}
                height={14}
                rx={3}
                fill={i === 0 ? C.green : C.line}
                style={{ transition: "width 700ms ease" }}
              />
            </g>
          ))}
        </Show>
        <Show when={tick >= 3}>
          <Label x={500} y={190} size={11.5}>
            the next word in the text is the label:
          </Label>
          <Label x={500} y={208} size={11.5}>
            no human labelling needed
          </Label>
        </Show>
        <Show when={tick >= 4}>
          <Tag x={480} y={250} text="the most expensive stage" fill={C.redSoft} />
        </Show>
      </Show>

      {/* 2. Instruction tuning (SFT) */}
      <Show when={scene === 2}>
        <text x={30} y={46} fontSize={12.5} fontWeight={700} fill={C.ink}>
          One training example, in a chat template
        </text>
        {[
          { tag: "<|user|>", text: "What is the capital of France?", fill: C.accentSoft, stroke: C.accent },
          { tag: "<|assistant|>", text: "The capital of France is Paris.", fill: C.tealSoft, stroke: C.teal },
        ].map((r, i) => (
          <Show key={r.tag} when={tick >= i}>
            <rect x={30} y={58 + i * 44} width={580} height={36} rx={8} fill={r.fill} stroke={r.stroke} />
            <text x={42} y={81 + i * 44} fontSize={13} fontFamily={MONO} fill={C.ink}>
              <tspan fontWeight={700}>{r.tag}</tspan>
              {`  ${r.text}`}
              {i === 1 ? <tspan fontWeight={700}>{"  <|end|>"}</tspan> : null}
            </text>
          </Show>
        ))}
        <Show when={tick >= 2}>
          <Label x={320} y={174} size={12}>
            same next-token training, but on thousands of example conversations
          </Label>
        </Show>
        <Show when={tick >= 3}>
          <Box x={30} y={196} w={170} h={50} label="Base model" icon="📚" />
          <Arrow a={[202, 221]} b={[250, 221]} color={C.teal} flow />
          <Box x={252} y={196} w={170} h={50} label="Instruct model" icon="💬" active />
          <Label x={520} y={216} size={11.5}>
            answers after the marker,
          </Label>
          <Label x={520} y={234} size={11.5}>
            then stops at the end token
          </Label>
        </Show>
        <Show when={tick >= 5}>
          <Tag x={320} y={278} text="SFT teaches format and behaviour, not new facts" fill={C.greenSoft} />
        </Show>
      </Show>

      {/* 3. Preference pairs */}
      <Show when={scene === 3}>
        <Bubble x={150} y={30} w={340} text="What is the capital of France?" fill={C.accentSoft} stroke={C.accent} />
        <Show when={tick >= 1}>
          <rect
            x={30}
            y={90}
            width={270}
            height={70}
            rx={10}
            fill={C.paper}
            stroke={tick >= 3 ? C.green : C.line}
            strokeWidth={tick >= 3 ? 2.5 : 1.2}
          />
          <text x={44} y={114} fontSize={12} fontWeight={700} fill={C.ink}>
            Answer A
          </text>
          <text x={44} y={140} fontSize={12.5} fontFamily={MONO} fill={C.ink}>
            Paris is the capital.
          </text>
          <rect x={340} y={90} width={270} height={70} rx={10} fill={C.paper} stroke={C.line} />
          <text x={354} y={114} fontSize={12} fontWeight={700} fill={C.ink}>
            Answer B
          </text>
          <text x={354} y={140} fontSize={12.5} fontFamily={MONO} fill={C.ink}>
            Great question! Many...
          </text>
        </Show>
        <Show when={tick >= 2}>
          <Box x={240} y={180} w={160} h={50} label="A person picks" icon="🧑" active={tick < 4} />
        </Show>
        <Show when={tick >= 3}>
          <Tag x={165} y={180} text="A ✓" fill={C.greenSoft} />
        </Show>
        <Show when={tick >= 4}>
          <Tag x={320} y={262} text="comparing is easier than writing the perfect answer" fill={C.amberSoft} />
        </Show>
      </Show>

      {/* 4. RLHF */}
      <Show when={scene === 4}>
        <Box x={20} y={30} w={150} h={50} label="Pairs" sub="A beats B" icon="⚖️" />
        <Arrow a={[172, 55]} b={[206, 55]} color={C.accent} flow />
        <Box x={208} y={30} w={170} h={50} label="Reward model" sub="scores an answer" icon="🏅" />
        <Arrow a={[380, 55]} b={[414, 55]} color={C.accent} flow />
        <Box x={416} y={30} w={204} h={50} label="RL (e.g. PPO)" sub="push toward high scores" icon="🔁" active />
        <Bars probs={rlhf(beta)} x={30} y={128} w={220} title={`answer probabilities with beta = ${beta}`} />
        <g>
          {REWARD.map((r, i) => (
            <text key={i} x={420} y={148 + i * 30} fontSize={11.5} fontFamily={MONO} fill={r >= 0 ? C.green : C.red}>
              {`reward ${r >= 0 ? "+" : ""}${r.toFixed(2)}`}
            </text>
          ))}
        </g>
        <Show when={tick >= 2}>
          <Label x={540} y={128} size={11.5} weight={700}>
            {betaIdx === 0 ? "big beta: tight leash" : betaIdx === 1 ? "beta 1: clear shift" : "tiny beta: all in"}
          </Label>
        </Show>
        <Show when={tick >= 5}>
          <Tag x={320} y={270} text="too little leash → reward hacking: text that fools the scorer" fill={C.redSoft} />
        </Show>
      </Show>

      {/* 5. DPO and RLAIF */}
      <Show when={scene === 5}>
        <Bars
          probs={tick >= 2 ? DPO_AFTER : P_REF}
          x={30}
          y={56}
          w={160}
          title={tick >= 2 ? "DPO: after" : "DPO: before"}
        />
        <Label x={160} y={190} size={11.5}>
          no reward model, no RL loop:
        </Label>
        <Label x={160} y={208} size={11.5}>
          one simple loss on the pairs
        </Label>
        <Show when={tick >= 3}>
          <line x1={330} y1={40} x2={330} y2={230} stroke={C.line} strokeDasharray="4 4" />
          <Box
            x={360}
            y={46}
            w={250}
            h={54}
            label="RLAIF: an AI judge"
            sub="instead of human raters"
            icon="🤖"
            active
          />
          <rect x={360} y={114} width={250} height={74} rx={10} fill={C.amberSoft} stroke={C.amber} />
          <text x={374} y={136} fontSize={12} fontWeight={700} fill={C.ink}>
            Written principles / rubric
          </text>
          <text x={374} y={156} fontSize={11.5} fill={C.ink}>
            1. correct 2. helpful 3. concise
          </text>
          <text x={374} y={176} fontSize={11.5} fill={C.muted}>
            the judge labels the pairs
          </text>
        </Show>
        <Show when={tick >= 5}>
          <Tag x={320} y={262} text="cheap and fast; only as good as the judge and the rubric" fill={C.tealSoft} />
        </Show>
      </Show>

      {/* 6. Recap */}
      <Show when={scene === 6}>
        {[
          { x: 20, label: "Pretraining", sub: "knowledge", icon: "📚" },
          { x: 230, label: "Instruction tuning", sub: "format", icon: "💬" },
          { x: 440, label: "Preference tuning", sub: "judgement", icon: "⚖️" },
        ].map((s, i) => (
          <Show key={s.label} when={tick >= i}>
            <Box x={s.x} y={70} w={180} h={60} label={s.label} sub={s.sub} icon={s.icon} active={tick % 3 === i} />
            {i < 2 ? <Arrow a={[s.x + 182, 100]} b={[s.x + 208, 100]} color={C.accent} flow /> : null}
          </Show>
        ))}
        <Show when={tick >= 1}>
          <Label x={110} y={160} size={11.5} color={C.muted}>
            next token, raw text
          </Label>
          <Label x={320} y={160} size={11.5} color={C.muted}>
            next token, chat examples
          </Label>
          <Label x={530} y={160} size={11.5} color={C.muted}>
            RLHF · RLAIF · DPO
          </Label>
        </Show>
        <Show when={tick >= 3}>
          <Tag x={320} y={214} text="use the -instruct model, with its own chat template" fill={C.greenSoft} />
        </Show>
        <Show when={tick >= 4}>
          <Tag x={320} y={258} text="watch for sycophancy, verbosity, confident-sounding answers" fill={C.amberSoft} />
        </Show>
      </Show>
    </g>
  );
}

const scenes: Scene[] = [
  {
    chapter: "Scenario",
    kind: "Story",
    title: "A model that doesn’t answer",
    caption: "A pretrained-only model continues your text. Here, it writes more quiz questions.",
    narration:
      "Ask a model that was only pretrained: what is the capital of France? It may reply with: what is the capital of Spain? It knows the answer, but it was trained to continue text, and on the web a question is often followed by more questions.",
    body: (
      <p>
        A <strong>base model</strong> has read a huge amount of text, so it knows a lot. But it was only trained to{" "}
        <strong>continue text</strong>, not to help you. Turning it into an assistant takes two more stages.
      </p>
    ),
    changes: ["Base model = pretraining only", "Continues text, doesn’t follow instructions"],
  },
  {
    chapter: "Pretraining",
    kind: "Concept",
    title: "Stage 1: predict the next token",
    caption: "Read trillions of tokens and keep guessing the next one. The text itself is the answer key.",
    narration:
      "Stage one is pretraining. The model reads trillions of tokens of web pages, books and code, and keeps guessing the next token. The real next token is the answer key, so nobody has to label anything. Doing this well forces it to learn grammar, facts and reasoning patterns. It's by far the most expensive stage.",
    body: (
      <p>
        This is <strong>self-supervised</strong> learning: the label is simply the next token in the text. To predict
        well, the model has to absorb grammar, facts, code and reasoning patterns.
      </p>
    ),
    tip: "Pretraining runs on thousands of GPUs for weeks or months. Application teams almost never do it.",
    changes: ["Huge raw text → next-token guesses", "Knowledge comes from here"],
  },
  {
    chapter: "SFT",
    kind: "Flow",
    title: "Stage 2: instruction tuning",
    caption: "Same next-token training, now on example conversations wrapped in a chat template.",
    narration:
      "Stage two is instruction tuning, also called supervised fine-tuning. The training is the same, predict the next token, but the data is different: thousands of example conversations, written or checked by people, wrapped in a chat template with markers for the user and the assistant. The model learns to answer after the assistant marker, and to stop.",
    body: (
      <p>
        The <strong>chat template</strong> marks who is speaking. After SFT the model answers in the assistant turn and
        stops at the end token. It mostly learns <strong>format and behaviour</strong>; its facts still come from
        pretraining.
      </p>
    ),
    tip: "Self-hosting an open model? Use its own chat template (apply_chat_template). The wrong template gives odd answers.",
    changes: ["Chat template: user / assistant / end", "Base model → instruct model"],
  },
  {
    chapter: "Preferences",
    kind: "Concept",
    title: "Which answer is better?",
    caption: "People compare two answers and pick one. Those pairs carry tone, helpfulness and safety.",
    narration:
      "After instruction tuning, answers can still be too long, too short, or unhelpful. Writing the perfect answer for every prompt is slow, but comparing two answers is quick. So people see two answers and pick the better one. Thousands of these preference pairs are the data for the last stage.",
    body: (
      <p>
        <strong>Preference pairs</strong> (“A is better than B”) capture qualities that are hard to write down:
        helpfulness, honesty, tone and safety.
      </p>
    ),
    changes: ["Two answers, one prompt", "A person picks the better one"],
  },
  {
    chapter: "RLHF",
    kind: "Demo",
    title: "RLHF: reward model plus a leash",
    caption: "A reward model learns the preferences; RL pushes the model toward high scores, held back by beta.",
    narration:
      "RLHF uses the pairs in two steps. First, train a reward model that gives each answer a score, so preferred answers score higher. Then use reinforcement learning to push the chat model toward high scores. A leash, set by beta, keeps it close to where it started. With a big beta it barely moves. With a tiny beta it bets everything on the top answer, and in real models that's where reward hacking begins.",
    body: (
      <p>
        The KL penalty with strength <strong>beta</strong> keeps the model close to the SFT model. The reward model is
        only a proxy, so pushing too hard finds outputs that score high but aren’t good: <strong>reward hacking</strong>
        .
      </p>
    ),
    tip: "These numbers come from the lesson’s exercise: p_new ∝ p_ref · exp(reward / beta).",
    changes: ["Reward model scores answers", "Smaller beta = bigger shift"],
  },
  {
    chapter: "DPO & RLAIF",
    kind: "Concept",
    title: "Simpler, and cheaper",
    caption: "DPO learns straight from the pairs. RLAIF lets an AI judge with a rubric do the labelling.",
    narration:
      "Two popular variations. DPO, direct preference optimisation, skips the reward model and the RL loop. One simple loss raises the preferred answer's probability more than the rejected one's. RLAIF swaps the human raters for an AI judge that follows written principles. It's cheap and fast, but only as good as the judge and its rubric.",
    body: (
      <ul className="list-disc space-y-1 pl-5">
        <li>
          <strong>DPO</strong>: one loss on the pairs, no reward model, stable and easy to run.
        </li>
        <li>
          <strong>RLAIF</strong>: an AI judge labels the pairs using written principles.
        </li>
      </ul>
    ),
    changes: ["DPO: full answer 0.40 → 0.97", "RLAIF: AI judge + rubric"],
  },
  {
    chapter: "Recap",
    kind: "Recap",
    title: "Three stages, three jobs",
    caption: "Pretraining gives knowledge, instruction tuning gives format, preference tuning gives judgement.",
    narration:
      "Recap. Pretraining gives knowledge by predicting the next token of raw text. Instruction tuning gives the chat format. Preference tuning, with RLHF, RLAIF or DPO, shifts the model toward answers people prefer. As a developer, use the instruct model with its own chat template, and watch for side effects like agreeing too easily or over-explaining.",
    body: (
      <ul className="list-disc space-y-1 pl-5">
        <li>Pretraining → base model (knowledge).</li>
        <li>SFT → instruct model (format).</li>
        <li>RLHF / RLAIF / DPO → preferred style and safety.</li>
      </ul>
    ),
    tip: "Most apps get further with prompting and retrieval than with fine-tuning.",
    changes: ["The full training pipeline", "What it means for your apps"],
  },
];

export default function Walkthrough() {
  return (
    <ScenePlayer
      title="Pretraining, instruction tuning, RLHF / RLAIF / DPO"
      scenes={scenes}
      Stage={Stage}
      metricsFor={(scene, tick) => {
        if (scene === 4) {
          const b = BETAS[Math.min(BETAS.length - 1, Math.floor(tick / 2))];
          return [
            { label: "beta", value: String(b) },
            { label: "full answer", value: rlhf(b)[0].toFixed(2) },
          ];
        }
        if (scene === 5) {
          return [{ label: "full answer", value: (tick >= 2 ? DPO_AFTER[0] : P_REF[0]).toFixed(2) }];
        }
        return undefined;
      }}
    />
  );
}
