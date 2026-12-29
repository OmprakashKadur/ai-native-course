"use client";

import { ScenePlayer, type Scene, type StageProps } from "@/components/ScenePlayer";
import { Arrow, Box, C, Label, Show, Tag } from "@/components/stage";

const MONO = "ui-monospace, SFMono-Regular, Menlo, monospace";
const CW = 9.6; // width of one monospace character at fontSize 15

/** A row of token chips. Each chip is as wide as its text. */
function Chips({
  tokens,
  x,
  y,
  fill = C.paper,
  stroke = C.line,
  highlight = [],
  colors,
  gap = 4,
  size = 15,
}: {
  tokens: string[];
  x: number;
  y: number;
  fill?: string;
  stroke?: string;
  highlight?: number[];
  colors?: string[];
  gap?: number;
  size?: number;
}) {
  const cw = (CW * size) / 15;
  const widths = tokens.map((t) => Math.max(1, t.length) * cw + 10);
  const lefts = widths.map((_, i) => x + widths.slice(0, i).reduce((n, w) => n + w + gap, 0));
  return (
    <g>
      {tokens.map((t, i) => {
        const w = widths[i];
        const left = lefts[i];
        const hot = highlight.includes(i);
        return (
          <g key={`${i}-${t}`} style={{ transform: `translate(${left}px, ${y}px)` }} className="st-move">
            <rect
              width={w}
              height={size + 13}
              rx={6}
              fill={colors ? colors[i % colors.length] : hot ? C.amberSoft : fill}
              stroke={hot ? C.amber : stroke}
              strokeWidth={hot ? 2 : 1.2}
            />
            <text x={w / 2} y={size + 3} textAnchor="middle" fontSize={size} fontFamily={MONO} fill={C.ink}>
              {t}
            </text>
          </g>
        );
      })}
    </g>
  );
}

const PASTELS = [C.accentSoft, C.tealSoft, C.skySoft, C.amberSoft, C.greenSoft, C.redSoft];

// Scene 2: BPE on a tiny text. ▁ marks a space.
const BPE_TEXT = "▁the▁cat▁sat▁on▁the▁mat";
const BPE_MERGES: [string, string][] = [
  ["a", "t"],
  ["h", "e"],
  ["▁", "t"],
  ["▁t", "he"],
];
function bpeState(steps: number) {
  let toks = [...BPE_TEXT];
  for (const [a, b] of BPE_MERGES.slice(0, steps)) {
    const out: string[] = [];
    for (let i = 0; i < toks.length; i++) {
      if (i < toks.length - 1 && toks[i] === a && toks[i + 1] === b) {
        out.push(a + b);
        i++;
      } else out.push(toks[i]);
    }
    toks = out;
  }
  return toks;
}
function pairIndexes(toks: string[], pair: [string, string] | undefined) {
  if (!pair) return [];
  const idx: number[] = [];
  for (let i = 0; i < toks.length - 1; i++)
    if (toks[i] === pair[0] && toks[i + 1] === pair[1] && !idx.includes(i)) idx.push(i, i + 1);
  return idx;
}

// Scene 3: encode
const ENC_TOKENS = ["the", "▁model", "▁reads", "▁token", "ization"];
const ENC_IDS = ["141", "114", "200", "87", "203"];

// Scene 4: context window
const WINDOW_W = 560;
const PER_TOKEN = WINDOW_W / 1000; // the window holds 1,000 tokens in this picture
const FIXED = [
  { label: "system", tokens: 120, fill: C.tealSoft, stroke: C.teal },
  { label: "tools", tokens: 110, fill: C.skySoft, stroke: C.sky },
];
const ANSWER = { label: "answer", tokens: 150 };
const MESSAGES = [130, 90, 160, 120, 140, 100, 150];

function Stage({ scene, tick }: StageProps) {
  // scene 2
  const bpeSteps = Math.min(BPE_MERGES.length, Math.floor(tick / 2));
  const bpeTokens = bpeState(bpeSteps);
  const nextPair = tick % 2 === 1 ? BPE_MERGES[bpeSteps] : undefined;
  // scene 4
  const sent = Math.min(MESSAGES.length, 1 + tick);
  const budget = 1000 - ANSWER.tokens - FIXED.reduce((n, f) => n + f.tokens, 0);
  let used = 0;
  let firstKept = sent;
  for (let i = sent - 1; i >= 0; i--) {
    if (used + MESSAGES[i] > budget) break;
    used += MESSAGES[i];
    firstKept = i;
  }

  return (
    <g>
      {/* 0. The model reads numbers */}
      <Show when={scene === 0}>
        <Box x={30} y={110} w={190} h={60} label="“Hello world”" sub="what you send" icon="💬" />
        <Arrow a={[222, 140]} b={[262, 140]} color={C.accent} flow />
        <Box x={264} y={110} w={120} h={60} label="Tokenizer" icon="✂️" active={tick % 4 < 2} />
        <Arrow a={[386, 140]} b={[426, 140]} color={C.accent} flow />
        <Box x={428} y={110} w={180} h={60} label="[15496, 995]" sub="what the model sees" icon="🔢" />
        <Show when={tick >= 2}>
          <Chips tokens={["Hello", "▁world"]} x={60} y={205} colors={[C.accentSoft, C.tealSoft]} />
          <Label x={400} y={225} size={12}>
            2 tokens, 2 ids. No letters ever reach the model.
          </Label>
        </Show>
        <Show when={tick >= 4}>
          <Tag x={320} y={280} text="the model reads ids, and writes ids back" fill={C.amberSoft} />
        </Show>
      </Show>

      {/* 1. characters vs words vs sub-words */}
      <Show when={scene === 1}>
        {[
          {
            y: 50,
            name: "characters",
            toks: [..."the▁model▁reads▁tokenization"],
            note: "28 tokens: tiny vocab, very long",
            size: 11,
          },
          {
            y: 135,
            name: "words",
            toks: ["the", "▁model", "▁reads", "▁tokenization"],
            note: "4 tokens, but a new word has no token",
            size: 15,
          },
          {
            y: 215,
            name: "sub-words",
            toks: ["the", "▁model", "▁reads", "▁token", "ization"],
            note: "5 tokens, and anything can be spelled",
            size: 15,
          },
        ].map((row, i) => (
          <Show key={row.name} when={tick >= i * 2}>
            <text x={20} y={row.y - 8} fontSize={12.5} fontWeight={700} fill={C.ink}>
              {row.name}
              <tspan fontWeight={400} fill={C.muted}>{`  ·  ${row.note}`}</tspan>
            </text>
            <Chips
              tokens={row.toks}
              x={20}
              y={row.y}
              size={row.size}
              gap={row.size < 15 ? 2 : 4}
              colors={i === 2 ? PASTELS : undefined}
              stroke={i === 1 ? C.red : C.line}
            />
          </Show>
        ))}
        <Show when={tick >= 5}>
          <Tag x={320} y={290} text="LLMs use sub-words: short for common text, never stuck" fill={C.greenSoft} />
        </Show>
      </Show>

      {/* 2. BPE */}
      <Show when={scene === 2}>
        <Label x={320} y={36} size={12.5}>
          {bpeSteps === 0 && !nextPair
            ? "Start: every character is its own token"
            : nextPair
              ? `Most common pair: “${nextPair[0]}” + “${nextPair[1]}”, merge it`
              : `After ${bpeSteps} merge${bpeSteps > 1 ? "s" : ""}`}
        </Label>
        <Chips tokens={bpeTokens} x={22} y={70} highlight={pairIndexes(bpeTokens, nextPair)} gap={3} />
        <text x={22} y={134} fontSize={12} fill={C.muted}>
          {bpeTokens.length} tokens for this text
        </text>
        <g className="st-move" style={{ transform: "translate(22px, 160px)" }}>
          <rect width={596} height={98} rx={12} fill={C.paper} stroke={C.line} />
          <text x={14} y={22} fontSize={12} fontWeight={700} fill={C.ink}>
            Learned merges (the tokenizer)
          </text>
          {BPE_MERGES.slice(0, bpeSteps).map(([a, b], i) => (
            <text key={a + b} x={14 + i * 146} y={56} fontSize={14} fontFamily={MONO} fill={C.ink}>
              {`${i + 1}. ${a}+${b}`}
              <tspan fill={C.accent}>{` →${a + b}`}</tspan>
            </text>
          ))}
          <text x={14} y={84} fontSize={11} fill={C.muted}>
            real tokenizers repeat this tens of thousands of times on huge amounts of text
          </text>
        </g>
        <Show when={bpeSteps === BPE_MERGES.length}>
          <Tag x={320} y={288} text="“▁the” is now one token: frequent text gets short" fill={C.greenSoft} />
        </Show>
      </Show>

      {/* 3. encode / decode */}
      <Show when={scene === 3}>
        <text x={30} y={60} fontSize={16} fontFamily={MONO} fill={C.ink}>
          “the model reads tokenization”
        </text>
        <Show when={tick >= 1}>
          <Arrow a={[200, 72]} b={[200, 100]} color={C.accent} flow={tick < 3} />
          <Label x={240} y={92} size={11}>
            encode
          </Label>
          <Chips tokens={ENC_TOKENS} x={30} y={110} colors={PASTELS} />
        </Show>
        <Show when={tick >= 2}>
          <Arrow a={[200, 150]} b={[200, 178]} color={C.accent} flow={tick < 4} />
          <Label x={250} y={170} size={11}>
            look up ids
          </Label>
          <Chips tokens={ENC_IDS} x={30} y={186} colors={PASTELS} />
        </Show>
        <Show when={tick >= 3}>
          <Box x={470} y={176} w={140} h={50} label="Model" sub="embeds each id" icon="🧠" active />
          <Arrow a={[300, 200]} b={[466, 200]} color={C.teal} flow />
        </Show>
        <Show when={tick >= 4}>
          <Tag x={320} y={262} text="decode = look up each id and join the pieces" fill={C.tealSoft} />
        </Show>
        <Show when={tick >= 5}>
          <Tag x={320} y={292} text="~4 characters or ¾ of a word per token (English, rough)" fill={C.amberSoft} />
        </Show>
      </Show>

      {/* 4. context window */}
      <Show when={scene === 4}>
        <text x={40} y={60} fontSize={12.5} fontWeight={700} fill={C.ink}>
          Context window: 1,000 tokens in this picture
        </text>
        <rect x={40} y={74} width={WINDOW_W} height={64} rx={8} fill="white" stroke={C.ink} strokeWidth={2} />
        {(() => {
          let x = 40;
          const parts: { label: string; w: number; fill: string; stroke: string }[] = [
            ...FIXED.map((f) => ({ label: f.label, w: f.tokens * PER_TOKEN, fill: f.fill, stroke: f.stroke })),
            ...MESSAGES.slice(firstKept, sent).map((t, i) => ({
              label: `msg ${firstKept + i + 1}`,
              w: t * PER_TOKEN,
              fill: C.accentSoft,
              stroke: C.accent,
            })),
          ];
          return parts.map((p) => {
            const left = x;
            x += p.w;
            return (
              <g key={p.label} className="st-move" style={{ transform: `translate(${left}px, 78px)` }}>
                <rect width={p.w - 3} height={56} rx={6} fill={p.fill} stroke={p.stroke} />
                <text x={(p.w - 3) / 2} y={33} textAnchor="middle" fontSize={11.5} fill={C.ink}>
                  {p.label}
                </text>
              </g>
            );
          });
        })()}
        <rect
          x={40 + WINDOW_W - ANSWER.tokens * PER_TOKEN}
          y={78}
          width={ANSWER.tokens * PER_TOKEN - 4}
          height={56}
          rx={6}
          fill={C.greenSoft}
          stroke={C.green}
          strokeDasharray="4 4"
        />
        <text
          x={40 + WINDOW_W - (ANSWER.tokens * PER_TOKEN) / 2}
          y={111}
          textAnchor="middle"
          fontSize={11.5}
          fill={C.ink}
        >
          answer
        </text>
        {MESSAGES.slice(0, firstKept).map((_, i) => (
          <g key={i} className="scene-caption">
            <Tag x={70 + i * 78} y={176} text={`msg ${i + 1} ✗`} fill={C.redSoft} />
          </g>
        ))}
        <Label x={320} y={226} size={12}>
          {firstKept > 0
            ? "The chat outgrew the window, so the oldest messages are left out of the request"
            : "Every turn re-sends the whole chat. It keeps growing…"}
        </Label>
        <Show when={firstKept > 0}>
          <Tag
            x={320}
            y={262}
            text="the model never sees dropped messages: it can't “remember” them"
            fill={C.amberSoft}
          />
        </Show>
      </Show>

      {/* 5. quirks */}
      <Show when={scene === 5}>
        <text x={30} y={50} fontSize={12.5} fontWeight={700} fill={C.ink}>
          “How many r’s in strawberry?”
        </text>
        <Chips tokens={["str", "aw", "berry"]} x={30} y={62} colors={PASTELS} />
        <Label x={420} y={80} size={11.5}>
          the model sees 3 chunks, not 10 letters
        </Label>
        <Show when={tick >= 2}>
          <text x={30} y={140} fontSize={12.5} fontWeight={700} fill={C.ink}>
            Numbers split oddly
          </text>
          <Chips tokens={["202", "6", "-", "12", "-", "29"]} x={30} y={152} colors={PASTELS} />
          <Label x={420} y={170} size={11.5}>
            arithmetic on digits gets harder
          </Label>
        </Show>
        <Show when={tick >= 4}>
          <text x={30} y={230} fontSize={12.5} fontWeight={700} fill={C.ink}>
            Same meaning, different token counts
          </text>
          <rect x={30} y={242} width={120} height={18} rx={4} fill={C.tealSoft} stroke={C.teal} />
          <text x={158} y={256} fontSize={11.5} fill={C.ink}>
            common language: fewer tokens
          </text>
          <rect x={30} y={266} width={250} height={18} rx={4} fill={C.redSoft} stroke={C.red} />
          <text x={288} y={280} fontSize={11.5} fill={C.ink}>
            rarer language or code: more tokens, more cost
          </text>
        </Show>
      </Show>

      {/* 6. recap: tokens are cost and time */}
      <Show when={scene === 6}>
        <Box x={20} y={70} w={110} h={50} label="Text" icon="💬" />
        <Arrow a={[132, 95]} b={[160, 95]} color={C.accent} flow />
        <Box x={162} y={70} w={110} h={50} label="Token ids" icon="🔢" />
        <Arrow a={[274, 95]} b={[302, 95]} color={C.accent} flow />
        <Box x={304} y={70} w={110} h={50} label="Model" icon="🧠" active />
        <Arrow a={[416, 95]} b={[444, 95]} color={C.teal} flow />
        <Box x={446} y={70} w={170} h={50} label="Ids → text" sub="one token at a time" icon="✍️" />
        <Show when={tick >= 1}>
          <Tag x={160} y={160} text="input tokens: cheaper" fill={C.accentSoft} />
          <Tag x={480} y={160} text="output tokens: pricier and slower" fill={C.tealSoft} />
        </Show>
        <Show when={tick >= 3}>
          <Label x={320} y={212} size={12.5}>
            2,000 in × $3/M + 500 out × $15/M = $0.0135 per request (example prices)
          </Label>
        </Show>
        <Show when={tick >= 4}>
          <Tag x={320} y={262} text="everything must fit in the context window" fill={C.amberSoft} />
        </Show>
      </Show>
    </g>
  );
}

const scenes: Scene[] = [
  {
    chapter: "Scenario",
    kind: "Story",
    title: "The model never sees your text",
    caption: "Text goes through a tokenizer and becomes a list of numbers. That's all the model reads.",
    narration:
      "You type Hello world and send it to a model. But the model never sees those letters. A tokenizer first cuts the text into tokens and swaps each one for a number. The model reads only those numbers, and writes numbers back.",
    body: (
      <p>
        A <strong>tokenizer</strong> sits in front of every LLM. It turns text into <strong>token ids</strong>, and
        turns the model’s output ids back into text.
      </p>
    ),
    changes: ["Text → tokenizer → ids", "Two tokens: “Hello” and “ world”"],
  },
  {
    chapter: "Why pieces",
    kind: "Concept",
    title: "Letters, words, or pieces?",
    caption: "Characters are too long, whole words break on new words. Sub-word pieces get the best of both.",
    narration:
      "How should text be cut? Single characters work for anything, but make every request very long. Whole words are short, but a new word, a name or a typo has no token at all. LLMs use sub-word pieces: common words stay whole, rare ones are built from smaller parts.",
    body: (
      <ul className="list-disc space-y-1 pl-5">
        <li>
          <strong>Characters</strong>: tiny vocabulary, very long sequences.
        </li>
        <li>
          <strong>Words</strong>: short, but unknown words break it.
        </li>
        <li>
          <strong>Sub-words</strong>: short for common text, and anything can still be spelled.
        </li>
      </ul>
    ),
    changes: ["The same sentence split three ways"],
  },
  {
    chapter: "BPE",
    kind: "Flow",
    title: "Merge the most common pair, repeat",
    caption: "BPE starts from characters and keeps merging the most frequent neighbouring pair.",
    narration:
      "This is Byte Pair Encoding. Start with every character as its own token. Find the pair that appears together most often, like a and t, and merge it into one token. Then do it again: h and e, space and t, and then space t plus h e makes the whole word the. Each merge is a rule. The list of rules is the tokenizer.",
    body: (
      <>
        <p>
          Each step merges the <strong>most frequent pair</strong> of neighbouring tokens into a new token and saves the
          rule.
        </p>
        <p>Frequent text ends up as single tokens, so it’s short. Rare text stays in smaller pieces.</p>
      </>
    ),
    tip: "▁ marks a space. Spaces are part of tokens, so “▁the” and “the” are different tokens.",
    changes: ["Pairs highlighted, then merged", "Merge rules collected", "Token count shrinks"],
  },
  {
    chapter: "Encode",
    kind: "Demo",
    title: "Text to ids and back",
    caption: "Encode: split into tokens, look up ids. Decode: look up each id, join the pieces.",
    narration:
      "Encoding new text applies the learned merges. The model reads tokenization becomes five tokens: the, model, reads, token, and ization. Each token is looked up as an id, and the model turns each id into a vector. Decoding goes the other way. In English, a token is about four characters, or three quarters of a word.",
    body: (
      <>
        <p>
          <strong>Encode</strong>: text → tokens → ids. <strong>Decode</strong>: ids → tokens → text.
        </p>
        <p>Rule of thumb for English: 1,000 tokens ≈ 750 words. Count with your model’s tokenizer when it matters.</p>
      </>
    ),
    changes: ["Sentence split into 5 tokens", "Tokens mapped to ids", "Ids go into the model"],
    metrics: [
      { label: "characters", value: "28" },
      { label: "words", value: "4" },
      { label: "tokens", value: "5" },
    ],
  },
  {
    chapter: "Context",
    kind: "Flow",
    title: "The context window fills up",
    caption: "System prompt, tools, history and the answer all share one fixed budget of tokens.",
    narration:
      "The context window is the most tokens one request can hold. The system prompt and tool definitions take their share. Space is kept for the answer. Every turn, the app re-sends the whole chat, so it keeps growing, until it no longer fits. Then the oldest messages are left out, and the model simply never sees them.",
    body: (
      <>
        <p>
          Everything in one request shares the window:{" "}
          <strong>system prompt, tools, chat history, documents and the answer</strong>.
        </p>
        <p>The model has no memory between requests. When the chat is too long, apps drop or summarise old messages.</p>
      </>
    ),
    changes: ["Fixed parts: system and tools", "Messages added each turn", "Oldest messages dropped"],
    legend: [
      { label: "system/tools", color: C.teal },
      { label: "messages", color: C.accent },
      { label: "answer space", color: C.green },
    ],
  },
  {
    chapter: "Watch out",
    kind: "Watch out",
    title: "Quirks that come from tokens",
    caption: "Letters and digits are hidden inside chunks, and some text costs far more tokens than other text.",
    narration:
      "Watch out for quirks that come straight from tokenization. Ask how many r's are in strawberry, and the model sees three chunks, not ten letters. Numbers split into odd pieces, which makes arithmetic harder. And text in rarer languages, or code, can need many more tokens for the same meaning, so it costs more.",
    body: (
      <ul className="list-disc space-y-1 pl-5">
        <li>Letter counting and spelling are hard: the model sees chunks.</li>
        <li>Numbers split oddly.</li>
        <li>Rarer languages and code use more tokens.</li>
        <li>Each model family has its own tokenizer, so counts differ.</li>
      </ul>
    ),
    changes: ["strawberry as 3 chunks", "A date split into pieces", "Token counts by language"],
  },
  {
    chapter: "Recap",
    kind: "Recap",
    title: "Tokens are the unit of everything",
    caption: "Text → ids → model → ids → text. You pay per token, and output tokens cost the most.",
    narration:
      "Recap. Text becomes token ids, the model reads them and writes new ids one at a time, and those become text. Tokens are what you pay for, with output tokens costing more and taking longer. And everything in a request has to fit in the context window.",
    body: (
      <ul className="list-disc space-y-1 pl-5">
        <li>LLMs read and write token ids.</li>
        <li>BPE builds the vocabulary from frequent pairs.</li>
        <li>The context window holds prompt, history, documents and answer.</li>
        <li>Cost and speed are measured in tokens.</li>
      </ul>
    ),
    tip: "API responses report exact input and output token counts in a usage field. Log them.",
    changes: ["The full pipeline", "Input vs output token cost"],
  },
];

export default function Walkthrough() {
  return (
    <ScenePlayer
      title="Tokenization, tokens & context windows"
      scenes={scenes}
      Stage={Stage}
      metricsFor={(scene, tick) => {
        if (scene === 2) {
          const steps = Math.min(BPE_MERGES.length, Math.floor(tick / 2));
          return [
            { label: "merges", value: String(steps) },
            { label: "tokens", value: String(bpeState(steps).length) },
          ];
        }
        if (scene === 4) {
          const sent = Math.min(MESSAGES.length, 1 + tick);
          return [
            { label: "messages", value: String(sent) },
            { label: "chat tokens", value: String(MESSAGES.slice(0, sent).reduce((n, t) => n + t, 0)) },
          ];
        }
        return undefined;
      }}
    />
  );
}
