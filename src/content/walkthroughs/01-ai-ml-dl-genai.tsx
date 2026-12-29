"use client";

import { ScenePlayer, type Scene, type StageProps } from "@/components/ScenePlayer";
import { Arrow, Box, C, Label, Show, Tag } from "@/components/stage";

const RINGS = [
  { key: "AI", r: 140, fill: "#fff4ec", stroke: "var(--a-300)", label: "AI", y: 52 },
  { key: "ML", r: 106, fill: "#ffe4d1", stroke: "var(--a-400)", label: "Machine learning", y: 86 },
  { key: "DL", r: 72, fill: "#ccfbf1", stroke: "var(--a-2)", label: "Deep learning", y: 120 },
  { key: "GenAI", r: 38, fill: "#99f6e4", stroke: "var(--a-2)", label: "GenAI", y: 166 },
];
const CX = 175;
const CY = 175;
const TOKENS = ["mat", "and", "purred", "."];

function Rings({ upTo, focus }: { upTo: number; focus: number }) {
  return (
    <g>
      {RINGS.map((ring, i) => (
        <Show key={ring.key} when={i <= upTo} delay={i * 120}>
          <circle
            cx={CX}
            cy={CY + (140 - ring.r)}
            r={ring.r}
            fill={ring.fill}
            stroke={ring.stroke}
            strokeWidth={i === focus ? 3 : 1.5}
            style={{ transition: "stroke-width 400ms" }}
          />
          <text x={CX} y={ring.y + 2} textAnchor="middle" fontSize={i === 3 ? 12 : 13} fontWeight={700} fill={C.ink}>
            {ring.label}
          </text>
        </Show>
      ))}
    </g>
  );
}

function Stage({ scene, tick }: StageProps) {
  const ringsUpTo = scene === 0 ? -1 : scene >= 4 ? 3 : scene - 1;
  const focus = scene >= 1 && scene <= 4 ? scene - 1 : -1;
  const tokensShown = Math.min(TOKENS.length, tick % 8);
  return (
    <g>
      <Rings upTo={ringsUpTo} focus={focus} />

      <Show when={scene === 0}>
        <Box x={40} y={70} w={260} h={46} label="“You WON a FREE prize!!!”" icon="✉️" />
        <Box x={40} y={135} w={260} h={46} label="“Lunch at 1 tomorrow?”" icon="✉️" />
        <Box x={40} y={200} w={260} h={46} label="“Claim your FREE gift now”" icon="✉️" />
        <Tag x={470} y={160} text="How would a computer spot spam?" fill={C.amberSoft} />
      </Show>

      {/* AI: rules written by people */}
      <Show when={scene === 1}>
        <Box x={380} y={60} w={220} h={44} label="Email" icon="✉️" />
        <Arrow a={[490, 106]} b={[490, 132]} flow />
        <Box
          x={380}
          y={134}
          w={220}
          h={60}
          label="IF it says “FREE”"
          sub="THEN spam (a person wrote this)"
          fill={C.accentSoft}
          stroke={C.accent}
          active
        />
        <Arrow a={[490, 196]} b={[490, 222]} flow />
        <Box x={380} y={224} w={220} h={44} label="Spam ✓" />
      </Show>

      {/* ML: learn the rule from examples */}
      <Show when={scene === 2}>
        <Box x={370} y={50} w={110} h={56} label="Examples" sub="10,000 emails" icon="📚" />
        <Box x={495} y={50} w={110} h={56} label="Answers" sub="spam / not spam" icon="🏷️" />
        <Arrow a={[425, 108]} b={[470, 140]} flow color={C.accent} />
        <Arrow a={[550, 108]} b={[510, 140]} flow color={C.accent} />
        <Box
          x={400}
          y={142}
          w={180}
          h={50}
          label="Learning"
          sub="finds the pattern"
          fill={C.accentSoft}
          stroke={C.accent}
          active
        />
        <Arrow a={[490, 194]} b={[490, 220]} flow color={C.accent} />
        <Box x={400} y={222} w={180} h={48} label="Learned rules" sub="nobody wrote them" />
      </Show>

      {/* DL: many-layer neural network */}
      <Show when={scene === 3}>
        <Label x={495} y={58} size={12.5} color={C.ink} weight={600}>
          a neural network with many layers
        </Label>
        {[0, 1, 2, 3].map((layer) =>
          [0, 1, 2, 3].map((n) => (
            <circle
              key={`${layer}-${n}`}
              cx={400 + layer * 62}
              cy={95 + n * 42}
              r={11}
              fill={(tick + layer) % 4 === 0 ? "var(--a-2)" : C.tealSoft}
              stroke="var(--a-2)"
              style={{ transition: "fill 300ms" }}
            />
          )),
        )}
        {[0, 1, 2].map((layer) => (
          <Arrow key={layer} a={[412 + layer * 62, 158]} b={[450 + layer * 62, 158]} color="var(--a-2)" flow />
        ))}
        <Tag x={495} y={290} text="learns features from raw data" fill={C.tealSoft} />
      </Show>

      {/* GenAI: generate new content token by token */}
      <Show when={scene === 4}>
        <Label x={495} y={70} size={12.5} color={C.ink} weight={600}>
          predicts the next word, again and again
        </Label>
        <g>
          <rect x={360} y={100} width={270} height={90} rx={14} fill={C.paper} stroke={C.line} />
          <text x={378} y={135} fontSize={15} fill={C.ink}>
            The cat sat on the
          </text>
          <text x={378} y={165} fontSize={15} fontWeight={700} fill="var(--a-2)">
            {TOKENS.slice(0, tokensShown).join(" ")}
            <tspan fill={C.muted}>{tokensShown < TOKENS.length ? " ▍" : ""}</tspan>
          </text>
        </g>
        <Tag x={495} y={230} text="new text that didn't exist before" fill={C.tealSoft} />
      </Show>

      {/* Mix-ups */}
      <Show when={scene === 5}>
        <Tag x={470} y={70} text="✗ “AI” doesn't just mean ChatGPT" fill={C.redSoft} />
        <Tag x={470} y={120} text="✗ Not all AI learns (rules are AI too)" fill={C.redSoft} />
        <Tag x={470} y={170} text="✗ Not all ML is deep learning" fill={C.redSoft} />
        <Tag x={470} y={220} text="✓ Each ring sits inside the one before" fill={C.greenSoft} />
      </Show>

      {/* Recap examples */}
      <Show when={scene === 6}>
        <Arrow a={[322, 90]} b={[372, 70]} color={C.line} />
        <Label x={380} y={74} anchor="start" size={12.5} color={C.ink}>
          AI: chess engines, route planners
        </Label>
        <Arrow a={[290, 140]} b={[372, 120]} color={C.line} />
        <Label x={380} y={124} anchor="start" size={12.5} color={C.ink}>
          ML: spam filters, recommendations
        </Label>
        <Arrow a={[255, 190]} b={[372, 170]} color={C.line} />
        <Label x={380} y={174} anchor="start" size={12.5} color={C.ink}>
          DL: face unlock, speech recognition
        </Label>
        <Arrow a={[215, 245]} b={[372, 220]} color={C.line} />
        <Label x={380} y={224} anchor="start" size={12.5} color={C.ink}>
          GenAI: chatbots, image generators
        </Label>
      </Show>
    </g>
  );
}

const scenes: Scene[] = [
  {
    chapter: "Scenario",
    kind: "Story",
    title: "Teach a computer to spot spam",
    caption: "Some emails are spam, some aren't. How could a computer tell them apart?",
    narration:
      "Imagine your inbox. Some emails are spam, some are real. How could a computer learn to tell them apart? The answer shows the difference between AI, machine learning, deep learning and generative AI.",
    body: (
      <p>
        The four terms describe <strong>different ways</strong> to make a computer act smart. They’re not rivals: each
        one sits inside the one before it, like rings.
      </p>
    ),
    changes: ["Three emails to sort"],
  },
  {
    chapter: "AI",
    kind: "Concept",
    title: "AI: anything that acts smart",
    caption: "AI is the biggest ring. Early AI was rules written by people.",
    narration:
      "Artificial intelligence is the biggest ring: any technique that makes a computer do something we'd call smart. It doesn't have to learn. Early AI was rules that people wrote by hand, like: if the email says free, it's spam.",
    body: (
      <>
        <p>
          <strong>AI</strong> = any technique that makes a computer act intelligently. It doesn’t have to learn.
        </p>
        <p>A hand-written rule like “IF it says FREE, THEN spam” is AI. It works until spammers write “FR3E”.</p>
      </>
    ),
    changes: ["The AI ring", "A rule written by a person"],
  },
  {
    chapter: "ML",
    kind: "Concept",
    title: "Machine learning: learn the rules from data",
    caption: "Give it examples and answers. It works out the rules itself.",
    narration:
      "Machine learning is a ring inside AI. Instead of writing rules, you show the computer thousands of examples with the right answers, and it works out the pattern itself. Rules plus data give answers became data plus answers give rules.",
    body: (
      <>
        <p>
          <strong>Machine learning</strong> = AI that learns from data instead of hand-written rules.
        </p>
        <p>
          The key shift: <strong>rules + data → answers</strong> became <strong>data + answers → rules</strong>.
        </p>
      </>
    ),
    tip: "In this lesson’s exercise, the model learns the °C to °F formula from examples instead of being told it.",
    changes: ["The ML ring inside AI", "Examples + answers → learned rules"],
  },
  {
    chapter: "DL",
    kind: "Concept",
    title: "Deep learning: many-layer neural networks",
    caption: "Deep learning is ML using neural networks with many layers.",
    narration:
      "Deep learning is a ring inside machine learning. It uses neural networks with many layers, which can learn straight from raw pixels, sound or text, finding useful features on their own. It powers face unlock and speech recognition.",
    body: (
      <>
        <p>
          <strong>Deep learning</strong> = machine learning with <strong>deep</strong> (many-layer) neural networks.
        </p>
        <p>
          It learns its own features from raw data, so nobody has to hand-design them. The Neural networks lesson builds
          one.
        </p>
      </>
    ),
    changes: ["The DL ring inside ML", "A many-layer network"],
  },
  {
    chapter: "GenAI",
    kind: "Demo",
    title: "Generative AI: create new content",
    caption: "GenAI generates new text, images or audio, one piece at a time.",
    narration:
      "Generative AI is the innermost ring. These deep learning models create new content. A language model predicts the next word, adds it, and repeats: the cat sat on the mat, and purred.",
    body: (
      <>
        <p>
          <strong>Generative AI</strong> = deep learning models that <strong>create</strong> new text, images, audio or
          code, instead of just labelling things.
        </p>
        <p>An LLM writes by predicting the next token over and over (covered in the LLM section).</p>
      </>
    ),
    changes: ["The GenAI ring", "Text generated word by word"],
  },
  {
    chapter: "Watch out",
    kind: "Watch out",
    title: "Common mix-ups",
    caption: "GenAI is one small ring, not the whole of AI.",
    narration:
      "Watch out for common mix-ups. AI doesn't just mean ChatGPT. Not all AI learns, rule systems count too. And not all machine learning is deep learning. Each ring sits inside the one before.",
    body: (
      <ul className="list-disc space-y-1 pl-5">
        <li>“AI” is much bigger than chatbots.</li>
        <li>Rule-based systems are AI without learning.</li>
        <li>Plenty of useful ML isn’t deep learning (e.g. decision trees).</li>
      </ul>
    ),
    changes: ["Myths vs facts"],
  },
  {
    chapter: "Recap",
    kind: "Recap",
    title: "Four rings, one inside the other",
    caption: "AI ⊃ Machine learning ⊃ Deep learning ⊃ Generative AI.",
    narration:
      "Recap. AI is the big ring. Machine learning is AI that learns from data. Deep learning is machine learning with many-layer neural networks. And generative AI is deep learning that creates new content.",
    body: (
      <ul className="list-disc space-y-1 pl-5">
        <li>AI: acts smart (rules or learning).</li>
        <li>ML: learns patterns from data.</li>
        <li>DL: ML with many-layer neural networks.</li>
        <li>GenAI: DL that creates new content.</li>
      </ul>
    ),
    changes: ["An example for every ring"],
  },
];

export default function Walkthrough() {
  return <ScenePlayer title="AI vs ML vs DL vs GenAI" scenes={scenes} Stage={Stage} />;
}
