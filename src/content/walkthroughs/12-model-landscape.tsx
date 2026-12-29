"use client";

import { ScenePlayer, type Scene, type StageProps } from "@/components/ScenePlayer";
import { Arrow, Box, C, Label, Show, Tag } from "@/components/stage";

const MONO = "ui-monospace, SFMono-Regular, Menlo, monospace";

const CLOSED = [
  { name: "Claude", by: "Anthropic" },
  { name: "GPT", by: "OpenAI" },
  { name: "Gemini", by: "Google" },
];
const OPEN = [
  { name: "Llama / Muse", by: "Meta" },
  { name: "Mistral", by: "Mistral AI" },
  { name: "Qwen", by: "Alibaba" },
  { name: "DeepSeek", by: "DeepSeek" },
];

// Illustrative monthly cost of the same chatbot workload (from the exercise).
const COSTS = [
  { name: "frontier-xl", cost: 4500 },
  { name: "balanced-m", cost: 2700 },
  { name: "fast-s", cost: 900 },
  { name: "open-large", cost: 486 },
  { name: "open-small", cost: 54 },
];

const FUNNEL = [
  { label: "every model", n: "40+", w: 560 },
  { label: "hard limits: context, hosting, licence, region", n: "12", w: 450 },
  { label: "clears your quality bar on YOUR eval", n: "4", w: 330 },
  { label: "cheapest + fast enough", n: "1", w: 210 },
];

function Stage({ scene, tick }: StageProps) {
  return (
    <g>
      {/* 0. Too many choices */}
      <Show when={scene === 0}>
        <Box x={250} y={40} w={140} h={54} label="Your app" icon="🧩" active />
        {[...CLOSED, ...OPEN].map((m, i) => {
          const x = 30 + (i % 4) * 150;
          const y = 140 + Math.floor(i / 4) * 64;
          return (
            <Show key={m.name} when={tick >= Math.min(4, Math.floor(i / 2))}>
              <rect x={x} y={y} width={130} height={44} rx={9} fill={i < 3 ? C.skySoft : C.greenSoft} stroke={C.line} />
              <text x={x + 65} y={y + 20} textAnchor="middle" fontSize={13} fontWeight={700} fill={C.ink}>
                {m.name}
              </text>
              <text x={x + 65} y={y + 36} textAnchor="middle" fontSize={10.5} fill={C.muted}>
                {m.by}
              </text>
            </Show>
          );
        })}
        <Show when={tick >= 5}>
          <Label x={540} y={225} size={12} weight={700}>
            …and many more
          </Label>
          <Tag x={320} y={282} text="names and prices change every few months" fill={C.amberSoft} />
        </Show>
      </Show>

      {/* 1. Closed vs open weights */}
      <Show when={scene === 1}>
        <rect x={20} y={30} width={290} height={230} rx={12} fill={C.skySoft} stroke={C.sky} />
        <text x={165} y={56} textAnchor="middle" fontSize={14} fontWeight={700} fill={C.ink}>
          Closed (API only)
        </text>
        <text x={165} y={76} textAnchor="middle" fontSize={11.5} fill={C.muted}>
          Claude · GPT · Gemini
        </text>
        <rect x={330} y={30} width={290} height={230} rx={12} fill={C.greenSoft} stroke={C.green} />
        <text x={475} y={56} textAnchor="middle" fontSize={14} fontWeight={700} fill={C.ink}>
          Open weights
        </text>
        <text x={475} y={76} textAnchor="middle" fontSize={11.5} fill={C.muted}>
          Llama · Mistral · Qwen · DeepSeek · Gemma …
        </text>
        {[
          ["usually the strongest models", "download and run anywhere"],
          ["nothing to host: pay per token", "fine-tune, inspect, keep data in-house"],
          ["data goes to the provider", "you run (and pay for) the GPUs"],
          ["they can change or retire models", "check the licence terms"],
        ].map(([a, b], i) => (
          <Show key={a} when={tick >= i + 1}>
            <text x={40} y={112 + i * 36} fontSize={12} fill={C.ink}>
              {`• ${a}`}
            </text>
            <text x={350} y={112 + i * 36} fontSize={12} fill={C.ink}>
              {`• ${b}`}
            </text>
          </Show>
        ))}
      </Show>

      {/* 2. What to compare */}
      <Show when={scene === 2}>
        <text x={30} y={40} fontSize={12.5} fontWeight={700} fill={C.ink}>
          What actually differs between models
        </text>
        {[
          { icon: "🎯", t: "Quality", s: "on your task, not just benchmarks" },
          { icon: "💵", t: "Price", s: "$ per million input / output tokens" },
          { icon: "⚡", t: "Speed", s: "time to first token, tokens per second" },
          { icon: "📏", t: "Context", s: "how much fits in one request" },
          { icon: "🧰", t: "Features", s: "vision, tools, thinking, JSON, caching" },
          { icon: "📜", t: "Licence & hosting", s: "closed API, open weights, regions" },
        ].map((b, i) => (
          <Show key={b.t} when={tick >= Math.min(i, 5)}>
            <Box
              x={20 + (i % 3) * 205}
              y={60 + Math.floor(i / 3) * 90}
              w={190}
              h={64}
              label={b.t}
              sub={b.s}
              icon={b.icon}
            />
          </Show>
        ))}
      </Show>

      {/* 3. Price spread */}
      <Show when={scene === 3}>
        <text x={30} y={40} fontSize={12.5} fontWeight={700} fill={C.ink}>
          Same chatbot, 300K requests a month (illustrative prices)
        </text>
        {COSTS.slice(0, Math.min(COSTS.length, tick + 1)).map((c, i) => (
          <g key={c.name}>
            <text x={30} y={82 + i * 38} fontSize={12} fontFamily={MONO} fill={C.ink}>
              {c.name}
            </text>
            <rect
              x={150}
              y={68 + i * 38}
              width={Math.max(4, Math.round((c.cost / 4500) * 380))}
              height={20}
              rx={4}
              fill={i < 3 ? C.sky : C.green}
              opacity={0.8}
            />
            <text
              x={158 + Math.round((c.cost / 4500) * 380)}
              y={83 + i * 38}
              fontSize={11.5}
              fontFamily={MONO}
              fill={C.ink}
            >
              {`$${c.cost.toLocaleString("en-US")}`}
            </text>
          </g>
        ))}
        <Show when={tick >= 5}>
          <Tag x={320} y={272} text="an 80× spread for the same work" fill={C.amberSoft} />
        </Show>
      </Show>

      {/* 4. Filter funnel */}
      <Show when={scene === 4}>
        {FUNNEL.slice(0, Math.min(FUNNEL.length, tick + 1)).map((f, i) => (
          <g key={f.label}>
            <rect
              x={320 - f.w / 2}
              y={30 + i * 56}
              width={f.w}
              height={44}
              rx={10}
              fill={[C.paper, C.skySoft, C.tealSoft, C.greenSoft][i]}
              stroke={C.line}
            />
            <text x={320} y={50 + i * 56} textAnchor="middle" fontSize={12} fill={C.ink}>
              {f.label}
            </text>
            <text x={320} y={66 + i * 56} textAnchor="middle" fontSize={11} fontFamily={MONO} fill={C.muted}>
              {`${f.n} left`}
            </text>
          </g>
        ))}
        <Show when={tick >= 4}>
          <Tag x={320} y={272} text="pick the cheapest model that passes, not the “best” one" fill={C.greenSoft} />
        </Show>
      </Show>

      {/* 5. Routing */}
      <Show when={scene === 5}>
        <Box x={20} y={110} w={130} h={54} label="Request" icon="📨" />
        <Arrow a={[152, 137]} b={[196, 137]} color={C.accent} flow />
        <Box x={198} y={110} w={130} h={54} label="Router" sub="easy or hard?" icon="🔀" active />
        <Show when={tick >= 1}>
          <Arrow a={[330, 125]} b={[420, 70]} color={C.green} flow />
          <Box x={422} y={40} w={200} h={54} label="Fast, cheap model" sub="~89% of requests" icon="⚡" />
        </Show>
        <Show when={tick >= 2}>
          <Arrow a={[330, 150]} b={[420, 205]} color={C.sky} flow />
          <Box x={422} y={180} w={200} h={54} label="Strong model" sub="~11%: the hard ones" icon="🧠" />
        </Show>
        <Show when={tick >= 4}>
          <Tag x={320} y={276} text="$2,700 → $1,165 a month: 57% saved (exercise numbers)" fill={C.amberSoft} />
        </Show>
      </Show>

      {/* 6. Recap */}
      <Show when={scene === 6}>
        {[
          { x: 20, t: "Shortlist", s: "hard limits first", icon: "📋" },
          { x: 230, t: "Eval", s: "50–200 of your examples", icon: "🧪" },
          { x: 440, t: "Decide", s: "cheapest that passes", icon: "✅" },
        ].map((b, i) => (
          <Show key={b.t} when={tick >= i}>
            <Box x={b.x} y={50} w={180} h={60} label={b.t} sub={b.s} icon={b.icon} active={tick % 3 === i} />
            {i < 2 ? <Arrow a={[b.x + 182, 80]} b={[b.x + 208, 80]} color={C.accent} flow /> : null}
          </Show>
        ))}
        <Show when={tick >= 3}>
          <Tag x={320} y={160} text="keep the model name in config, behind one interface" fill={C.skySoft} />
        </Show>
        <Show when={tick >= 4}>
          <Tag x={320} y={204} text="re-run the eval when new models launch" fill={C.greenSoft} />
        </Show>
        <Show when={tick >= 5}>
          <Tag x={320} y={248} text="check official pricing and licence pages before you commit" fill={C.amberSoft} />
        </Show>
      </Show>
    </g>
  );
}

const scenes: Scene[] = [
  {
    chapter: "Scenario",
    kind: "Story",
    title: "Which model should you use?",
    caption: "There are dozens of strong models, and the line-up changes every few months.",
    narration:
      "You're adding an AI feature. Claude, GPT, Gemini, Llama, Mistral, Qwen, DeepSeek, and many more. Which one? The names and prices change every few months, so instead of memorising a ranking, learn how to choose.",
    body: (
      <p>
        This lesson gives a snapshot of today’s families, but the lasting skill is a <strong>process</strong> for
        picking a model for your own workload.
      </p>
    ),
    changes: ["Seven major families", "A fast-moving market"],
  },
  {
    chapter: "Closed vs open",
    kind: "Concept",
    title: "API-only or open weights",
    caption: "Closed models are rented through an API. Open-weight models can be downloaded and run anywhere.",
    narration:
      "The first split is closed versus open weights. Closed models like Claude, GPT and Gemini are only available through an API: nothing to host, often the strongest, but your data goes to the provider. Open weight models like Llama, Mistral, Qwen and DeepSeek can be downloaded, fine tuned, and run on your own machines, under their licence terms.",
    body: (
      <p>
        “Open weights” isn’t always “open source”: licences differ. Some are permissive (Apache 2.0, MIT); others add
        conditions. Read the licence before shipping.
      </p>
    ),
    changes: ["Closed: rent via API", "Open: download, host, fine-tune"],
  },
  {
    chapter: "Compare",
    kind: "Concept",
    title: "What actually differs",
    caption: "Quality, price, speed, context, features, and licence or hosting.",
    narration:
      "When you compare models, look at six things. Quality on your task. Price per million input and output tokens. Speed. Context window. Features like vision, tools, thinking and structured output. And the licence and where it can be hosted.",
    body: <p>Benchmarks give a rough ranking. Only your own examples tell you how a model does on your task.</p>,
    changes: ["Six things to compare", "Quality is task-specific"],
  },
  {
    chapter: "Price",
    kind: "Demo",
    title: "The same job, very different bills",
    caption: "For one workload, monthly cost can vary 80× between models.",
    narration:
      "Price differences are huge. In the exercise, the same chatbot costs four and a half thousand dollars a month on a frontier model, and about fifty on a small open model. Output tokens usually cost the most, so long answers matter more than long prompts.",
    body: (
      <p>
        These are illustrative numbers from the exercise. Always check each provider’s pricing page: prices drop often,
        and caching or batch discounts can change the picture.
      </p>
    ),
    changes: ["$4,500 vs $54 per month", "Output tokens dominate"],
  },
  {
    chapter: "Choose",
    kind: "Flow",
    title: "Filter, test, then pick the cheapest",
    caption: "Hard limits first, then your own eval, then the cheapest model that passes.",
    narration:
      "A simple process. Start with every model. Remove the ones that fail hard limits: context length, hosting, licence, region. Test the rest on your own examples and keep those that clear your quality bar. Then pick the cheapest one that's fast enough. Not the best one: the cheapest one that's good enough.",
    body: (
      <p>
        In the exercise, a cheap fast model scores as well as the top models on the task at a fraction of the price:
        something only your own eval would reveal.
      </p>
    ),
    changes: ["Hard limits → eval → cost", "Good enough beats best"],
  },
  {
    chapter: "Routing",
    kind: "Flow",
    title: "Use more than one model",
    caption: "Send easy requests to a cheap model and escalate only the hard ones.",
    narration:
      "You don't have to pick just one. A router sends easy requests to a fast, cheap model, and escalates only the hard ones to a strong model. In the exercise that cuts the bill by more than half.",
    body: (
      <p>
        This is called <strong>routing</strong> or a <strong>model cascade</strong>. Keep the model name in config, so
        switching or mixing models is a one-line change.
      </p>
    ),
    changes: ["Easy → cheap model", "Hard → strong model"],
  },
  {
    chapter: "Recap",
    kind: "Recap",
    title: "A process that outlasts the rankings",
    caption: "Shortlist, eval, decide. Then re-check when new models launch.",
    narration:
      "Recap. Know the families: closed APIs and open weights. Shortlist by hard limits, run a small eval on your own examples, and choose the cheapest model that passes. Keep the model behind one interface, and re-run the eval when new models launch.",
    body: (
      <ul className="list-disc space-y-1 pl-5">
        <li>Closed: Claude, GPT, Gemini.</li>
        <li>Open weights: Llama, Mistral, Qwen, DeepSeek and more.</li>
        <li>Verify prices and licences at the source.</li>
      </ul>
    ),
    changes: ["Shortlist → eval → decide", "Re-evaluate regularly"],
  },
];

export default function Walkthrough() {
  return <ScenePlayer title="Model landscape" scenes={scenes} Stage={Stage} />;
}
