"use client";

import { ScenePlayer, type Scene, type StageProps } from "@/components/ScenePlayer";
import { Arrow, Box, C, Label, Show, Tag } from "@/components/stage";

const MONO = "ui-monospace, SFMono-Regular, Menlo, monospace";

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

// A distribution over birth years, drawn as thin bars.
const YEARS = Array.from({ length: 41 }, (_, i) => 1940 + i * 1.5);
function prior(y: number) {
  return Math.exp(-0.5 * ((y - 1960) / 12) ** 2);
}
function dist(peak: number | null, strength: number) {
  const raw = YEARS.map((y, i) => prior(y) + (peak !== null && i === peak ? strength : 0));
  const s = raw.reduce((a, b) => a + b, 0);
  return raw.map((v) => v / s);
}
const KNOWN = dist(8, 60); // sharp peak
const UNKNOWN = dist(null, 0); // just the prior

function YearBars({ probs, x, y, h, color }: { probs: number[]; x: number; y: number; h: number; color: string }) {
  const max = Math.max(...probs);
  return (
    <g>
      <line x1={x} y1={y + h} x2={x + probs.length * 6.5} y2={y + h} stroke={C.line} />
      {probs.map((p, i) => {
        const bh = Math.round(Math.max(1, (p / max) * h) * 10) / 10; // rounded so server and client render the same
        const top = p === max;
        return (
          <rect
            key={i}
            x={x + i * 6.5}
            y={Math.round((y + h - bh) * 10) / 10}
            width={5}
            height={bh}
            fill={top ? C.accent : color}
          />
        );
      })}
    </g>
  );
}

const PEOPLE = [
  { name: "Ada Rivers", seen: 400, conf: 1.0 },
  { name: "Leo Marsh", seen: 120, conf: 1.0 },
  { name: "Noor Haddad", seen: 2, conf: 0.09 },
  { name: "Ivan Petrov-Lund", seen: 1, conf: 0.07 },
  { name: "Priya Castellano", seen: 0, conf: 0.02 },
];

const SAMPLES_KNOWN = ["1952", "1952", "1952", "1952", "1952"];
const SAMPLES_UNKNOWN = ["1976", "1967", "1968", "1957", "1972"];

function Stage({ scene, tick }: StageProps) {
  return (
    <g>
      {/* 0. Confident and wrong */}
      <Show when={scene === 0}>
        <Bubble x={30} y={40} w={380} text="When was Priya Castellano born?" fill={C.accentSoft} stroke={C.accent} />
        <Show when={tick >= 1}>
          <Bubble
            x={150}
            y={96}
            w={460}
            text="Priya Castellano was born in 1960 in Lisbon."
            fill={C.tealSoft}
            stroke={C.teal}
          />
          <Label x={380} y={152} size={11.5} color={C.muted}>
            fluent, specific, confident
          </Label>
        </Show>
        <Show when={tick >= 3}>
          <Tag x={250} y={190} text="actually born in 1990, and not in Lisbon" fill={C.redSoft} />
        </Show>
        <Show when={tick >= 4}>
          <Tag x={320} y={240} text="a hallucination sounds exactly like a real answer" fill={C.amberSoft} />
        </Show>
      </Show>

      {/* 1. The objective: plausible text */}
      <Show when={scene === 1}>
        <text x={30} y={40} fontSize={13} fontFamily={MONO} fill={C.ink}>
          “… was born in ___”
        </text>
        <text x={40} y={74} fontSize={12} fontWeight={700} fill={C.ink}>
          a famous person
        </text>
        <YearBars probs={KNOWN} x={40} y={84} h={110} color={C.teal} />
        <Show when={tick >= 2}>
          <text x={350} y={74} fontSize={12} fontWeight={700} fill={C.ink}>
            someone it never saw
          </text>
          <YearBars probs={UNKNOWN} x={350} y={84} h={110} color={C.line} />
          <Label x={480} y={214} size={11.5}>
            still has a tallest bar: “1960”
          </Label>
        </Show>
        <Label x={170} y={214} size={11.5}>
          one clear answer
        </Label>
        <Show when={tick >= 4}>
          <Tag x={320} y={262} text="trained to sound likely, not to check facts" fill={C.amberSoft} />
        </Show>
      </Show>

      {/* 2. Uneven knowledge */}
      <Show when={scene === 2}>
        <text x={30} y={40} fontSize={12.5} fontWeight={700} fill={C.ink}>
          How often the fact appeared in training → how sure the model is
        </text>
        {PEOPLE.map((p, i) => (
          <Show key={p.name} when={tick >= Math.min(i, 3)}>
            <text x={30} y={78 + i * 34} fontSize={12} fill={C.ink}>
              {p.name}
            </text>
            <text x={190} y={78 + i * 34} fontSize={11.5} fontFamily={MONO} fill={C.muted}>
              {`seen ${p.seen}x`}
            </text>
            <rect x={290} y={64 + i * 34} width={260} height={18} rx={4} fill={C.paper} stroke={C.line} />
            <rect
              x={290}
              y={64 + i * 34}
              width={Math.max(3, p.conf * 260)}
              height={18}
              rx={4}
              fill={p.conf > 0.5 ? C.green : p.seen > 0 ? C.amber : C.red}
              opacity={0.8}
            />
            <text x={560} y={78 + i * 34} fontSize={11.5} fontFamily={MONO} fill={C.ink}>
              {p.conf.toFixed(2)}
            </text>
          </Show>
        ))}
        <Show when={tick >= 4}>
          <Tag x={320} y={262} text="rare facts and anything after the cutoff are the danger zone" fill={C.redSoft} />
        </Show>
      </Show>

      {/* 3. Guessing gets rewarded */}
      <Show when={scene === 3}>
        <Box x={40} y={40} w={250} h={54} label="Model A: always guesses" icon="🎲" />
        <Box x={350} y={40} w={250} h={54} label="Model B: says “I don’t know”" icon="🙋" />
        <Show when={tick >= 1}>
          <text x={40} y={128} fontSize={12.5} fontWeight={700} fill={C.ink}>
            Scoring: correct = 1, wrong = 0, “don’t know” = 0
          </text>
          <Tag x={165} y={160} text="A: +0.03 per question" fill={C.greenSoft} />
          <Tag x={475} y={160} text="B: 0.00" fill={C.paper} />
          <Label x={320} y={196} size={11.5}>
            the guesser tops the leaderboard
          </Label>
        </Show>
        <Show when={tick >= 3}>
          <text x={40} y={226} fontSize={12.5} fontWeight={700} fill={C.ink}>
            Scoring that also costs 1 point for a wrong answer
          </text>
          <Tag x={165} y={256} text="A: −0.94" fill={C.redSoft} />
          <Tag x={475} y={256} text="B: 0.00 wins" fill={C.greenSoft} />
        </Show>
      </Show>

      {/* 4. Self-consistency */}
      <Show when={scene === 4}>
        <text x={30} y={40} fontSize={12.5} fontWeight={700} fill={C.ink}>
          Ask the same question 5 times
        </text>
        {[
          { y: 70, name: "Ada Rivers (well known)", s: SAMPLES_KNOWN, fill: C.greenSoft },
          { y: 160, name: "Priya Castellano (unknown)", s: SAMPLES_UNKNOWN, fill: C.redSoft },
        ].map((row) => (
          <g key={row.name}>
            <text x={30} y={row.y} fontSize={12} fill={C.ink}>
              {row.name}
            </text>
            {row.s.slice(0, Math.min(5, tick + 1)).map((v, i) => (
              <g key={i} className="st-move" style={{ transform: `translate(${30 + i * 82}px, ${row.y + 10}px)` }}>
                <rect width={72} height={28} rx={7} fill={row.fill} stroke={C.line} />
                <text x={36} y={19} textAnchor="middle" fontSize={13} fontFamily={MONO} fill={C.ink}>
                  {v}
                </text>
              </g>
            ))}
          </g>
        ))}
        <Show when={tick >= 4}>
          <Label x={530} y={94} size={12} weight={700} color={C.green}>
            agreement 100%
          </Label>
          <Label x={530} y={184} size={12} weight={700} color={C.red}>
            agreement 20%
          </Label>
        </Show>
        <Show when={tick >= 5}>
          <Tag x={320} y={262} text="answers that scatter are a warning sign" fill={C.amberSoft} />
        </Show>
      </Show>

      {/* 5. Grounding */}
      <Show when={scene === 5}>
        <Box x={20} y={50} w={170} h={60} label="Your sources" sub="docs, DB rows, search" icon="📄" />
        <Arrow a={[192, 80]} b={[236, 80]} color={C.accent} flow />
        <g>
          <rect x={238} y={36} width={200} height={90} rx={10} fill={C.paper} stroke={C.ink} />
          <text x={250} y={58} fontSize={11.5} fontWeight={700} fill={C.ink}>
            Prompt
          </text>
          <text x={250} y={78} fontSize={11} fontFamily={MONO} fill={C.ink}>
            [1] Priya C., born 1990
          </text>
          <text x={250} y={98} fontSize={11} fontFamily={MONO} fill={C.muted}>
            answer only from [1];
          </text>
          <text x={250} y={114} fontSize={11} fontFamily={MONO} fill={C.muted}>
            else say “I don’t know”
          </text>
        </g>
        <Arrow a={[440, 80]} b={[480, 80]} color={C.teal} flow />
        <Box x={482} y={50} w={140} h={60} label="Model" icon="🧠" active />
        <Show when={tick >= 2}>
          <Bubble x={60} y={160} w={520} text="Born in 1990 [1]" fill={C.greenSoft} stroke={C.green} />
        </Show>
        <Show when={tick >= 3}>
          <Bubble
            x={60}
            y={206}
            w={520}
            text="Tomas E.? I don't know based on the documents."
            fill={C.skySoft}
            stroke={C.sky}
          />
        </Show>
        <Show when={tick >= 5}>
          <Tag x={320} y={268} text="copy from sources, and allow an honest “I don’t know”" fill={C.greenSoft} />
        </Show>
      </Show>

      {/* 6. Recap: toolkit */}
      <Show when={scene === 6}>
        {[
          { x: 20, y: 40, t: "Ground it", s: "RAG, sources in the prompt", icon: "📄" },
          { x: 230, y: 40, t: "Allow “I don’t know”", s: "an honest way out", icon: "🙋" },
          { x: 440, y: 40, t: "Use tools", s: "search, DB, calculator", icon: "🛠️" },
          { x: 20, y: 120, t: "Validate", s: "schemas, check quotes, IDs", icon: "✅" },
          { x: 230, y: 120, t: "Check consistency", s: "sample a few times", icon: "🎲" },
          { x: 440, y: 120, t: "Human review", s: "where errors are costly", icon: "🧑" },
        ].map((b, i) => (
          <Show key={b.t} when={tick >= Math.min(i, 5)}>
            <Box x={b.x} y={b.y} w={180} h={60} label={b.t} sub={b.s} icon={b.icon} />
          </Show>
        ))}
        <Show when={tick >= 5}>
          <Tag x={320} y={226} text="temperature 0 and “don’t hallucinate” are not enough" fill={C.redSoft} />
        </Show>
        <Show when={tick >= 6}>
          <Tag x={320} y={266} text="measure right / wrong / “don’t know” on a test set" fill={C.amberSoft} />
        </Show>
      </Show>
    </g>
  );
}

const scenes: Scene[] = [
  {
    chapter: "Scenario",
    kind: "Story",
    title: "Confident, specific, and wrong",
    caption: "Ask about someone obscure and you may get a precise answer that's simply made up.",
    narration:
      "Ask a model when Priya Castellano was born. It answers: 1960, in Lisbon. Fluent, specific, confident. But she was born in 1990, and not in Lisbon. That's a hallucination, and it sounds exactly like a real answer.",
    body: (
      <p>
        A <strong>hallucination</strong> is fluent, confident output that is false, or not supported by the sources the
        model was given. Nothing in the wording warns you.
      </p>
    ),
    changes: ["A made-up birth year", "Same confident tone as a real fact"],
  },
  {
    chapter: "Why",
    kind: "Concept",
    title: "Trained to sound likely",
    caption:
      "For a famous person the next-token guess has one clear peak. For an unknown one it's flat, but still has a top.",
    narration:
      "Remember, the model predicts the next token. For a famous person, the year after born in has one sharp peak. For someone it never saw, the guess is just a spread of typical years, but there is still a tallest bar, and the model writes it. Nothing in next-token prediction checks the fact.",
    body: (
      <p>
        There is no fact lookup inside the model. When it doesn’t know, the most <em>plausible</em> continuation is
        still a confident answer.
      </p>
    ),
    changes: ["Known: sharp peak", "Unknown: flat, but still a top answer"],
  },
  {
    chapter: "Rare facts",
    kind: "Concept",
    title: "Knowledge is uneven",
    caption: "Facts seen many times are learned sharply. Facts seen once or never leave the model guessing.",
    narration:
      "How sure the model is depends on how often a fact appeared in training. Seen hundreds of times, it's certain. Seen once or twice, the right answer is only slightly ahead. Never seen, or after the training cutoff, it's a pure guess. Rare facts and recent events are the danger zone.",
    body: (
      <p>
        These numbers come from the exercise. Watch out for rare facts, recent events, exact numbers, citations, URLs
        and API names.
      </p>
    ),
    changes: ["Frequency → confidence", "Rare and recent = risky"],
  },
  {
    chapter: "Incentives",
    kind: "Concept",
    title: "Guessing gets rewarded",
    caption: "If a wrong answer costs nothing, guessing beats “I don't know”. Penalise errors and that flips.",
    narration:
      "There's a second cause: incentives. If a benchmark gives one point for a right answer and zero for both a wrong answer and I don't know, a model that always guesses scores higher. Charge a point for a confident wrong answer, and admitting it doesn't know starts to win.",
    body: (
      <p>
        Training and evaluation that only count correct answers teach models to guess. Rewarding honest uncertainty, and
        penalising confident errors, pushes the other way.
      </p>
    ),
    changes: ["Accuracy-only: guesser wins", "Penalise errors: abstaining wins"],
  },
  {
    chapter: "Detect",
    kind: "Demo",
    title: "Ask more than once",
    caption: "Well-known facts come back the same. Made-up ones scatter.",
    narration:
      "One cheap way to spot a hallucination is to ask the same question a few times. A well-known fact comes back the same every time. A made-up one scatters: 1976, 1967, 1968. Low agreement is a warning sign. It costs extra calls, so use it where errors matter.",
    body: (
      <p>
        <strong>Self-consistency</strong>: sample several answers and compare. Disagreement means the model is guessing.
      </p>
    ),
    changes: ["100% vs 20% agreement", "Disagreement = uncertainty"],
  },
  {
    chapter: "Ground it",
    kind: "Flow",
    title: "Give it the facts, and a way out",
    caption: "Put sources in the prompt, ask for citations, and allow “I don't know”.",
    narration:
      "The strongest fix is grounding. Retrieve the facts from your documents or database and put them in the prompt. Tell the model to answer only from them, cite the source, and say I don't know if the answer isn't there. Now it copies instead of guessing.",
    body: (
      <p>
        This is the idea behind <strong>RAG</strong> (retrieval-augmented generation). Then check in code that each
        citation really is in the source.
      </p>
    ),
    tip: "“Don't hallucinate” on its own does little. Sources plus an explicit “I don't know” path do a lot.",
    changes: ["Sources in the prompt", "Cited answer, or an honest “I don't know”"],
  },
  {
    chapter: "Recap",
    kind: "Recap",
    title: "Your toolkit",
    caption: "Ground, allow “I don't know”, use tools, validate, check consistency, and keep humans in the loop.",
    narration:
      "Recap. Hallucinations come from training for plausible text, uneven knowledge, and incentives that rewarded guessing. Ground answers in sources, allow I don't know, use tools for exact work, validate outputs, check consistency, and keep a human in the loop where mistakes are costly. And measure it on a test set.",
    body: (
      <ul className="list-disc space-y-1 pl-5">
        <li>No model is free of hallucinations.</li>
        <li>Temperature 0 makes answers consistent, not correct.</li>
        <li>Track right, wrong and “don’t know” rates.</li>
      </ul>
    ),
    changes: ["Six practical defences", "Measure, don't guess"],
  },
];

export default function Walkthrough() {
  return <ScenePlayer title="Hallucinations & why they happen" scenes={scenes} Stage={Stage} />;
}
