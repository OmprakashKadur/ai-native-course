import { Callout, Code, SectionHeading, Steps } from "@/components/lesson-ui";
import { Quiz, type QuizQuestion } from "@/components/Quiz";

const quiz: QuizQuestion[] = [
  {
    question: "What does an LLM actually receive as input when you send it “Hello world”?",
    options: [
      "The letters H, e, l, l, o, …",
      "The two words “Hello” and “world” as strings",
      "A list of integer token ids, such as [15496, 995], one per token",
      "A picture of the text",
    ],
    answer: 2,
    explanation:
      "A tokenizer turns the text into tokens and each token into its id in a fixed vocabulary. The model only ever sees those integers (which it then looks up as embedding vectors). The exact ids depend on the model’s tokenizer.",
  },
  {
    question: "Why do LLM tokenizers use sub-word pieces instead of whole words or single characters?",
    options: [
      "Sub-words are easier for humans to read",
      "It balances the two: common words stay one token (short sequences), and rare or new words can still be built from smaller pieces (no unknown words)",
      "Characters are not allowed in neural networks",
      "Whole words would make the model more accurate but it is illegal",
    ],
    answer: 1,
    explanation:
      "Characters make sequences very long. Whole words need an enormous vocabulary and still fail on new words, typos and names. Sub-word tokens (like BPE) get short sequences for common text and can still spell out anything.",
  },
  {
    question: "In one step of BPE training, what happens?",
    options: [
      "The longest word in the corpus becomes a token",
      "The most frequent pair of adjacent tokens is merged into a new token and added to the vocabulary",
      "A random pair of letters is merged",
      "Every word is split into single characters",
    ],
    answer: 1,
    explanation:
      "BPE starts from single characters (or bytes) and repeatedly merges the most common adjacent pair, such as “t” + “h” → “th”, then “th” + “e” → “the”. The ordered list of merges is the tokenizer.",
  },
  {
    question: "A model has a 100,000-token context window. Which of these use up that window?",
    options: [
      "Only your latest message",
      "Only the model’s answer",
      "The system prompt, tool definitions, the whole chat history, any documents you include, and the answer it generates",
      "Nothing; the window is only a speed setting",
    ],
    answer: 2,
    explanation:
      "Everything the model reads in one request, plus what it writes back, has to fit. That’s why long chats, big tool lists and large retrieved documents all compete for the same space.",
  },
  {
    question:
      "A chatbot app keeps only the newest messages that fit in the window. Early on, the user said their name. Much later the bot can’t recall it. What happened?",
    options: [
      "The model’s weights forgot it",
      "That message was dropped from the input to make room, so the model never saw it in this request",
      "The tokenizer deleted the name",
      "The model is broken",
    ],
    answer: 1,
    explanation:
      "Each request only contains what fits in the context window. Once the old message is trimmed, it is simply not there. Apps fix this with summaries of older messages, or by storing facts and retrieving them when needed.",
  },
  {
    question: "Why can an LLM struggle to count the letter r in “strawberry”?",
    options: [
      "It was never trained on the word strawberry",
      "It sees tokens (chunks like “str” + “aw” + “berry”), not individual letters, so letter-level questions are indirect for it",
      "The letter r is not in its vocabulary",
      "Counting is impossible for neural networks",
    ],
    answer: 1,
    explanation:
      "The model works on token ids. Unless it has learned how each token is spelled, questions about individual characters are hard. In the exercise, ' strawberry' splits into 9 pieces with the tiny tokenizer; real tokenizers use fewer, bigger chunks, which hide the letters even more.",
  },
];

export default function Lesson06() {
  return (
    <>
      <h1>Tokenization, tokens & context windows</h1>
      <p>
        When you send text to an LLM, it doesn’t read letters or words. It reads <strong>tokens</strong>: chunks of text
        from a fixed vocabulary, each with a number. Tokens decide what the model can “see”, how much text fits in one
        request, how fast the answer comes back, and what you pay. If you build anything with LLMs, you’ll think in
        tokens every day.
      </p>

      <Callout title="The one-line version">
        <p>
          A <strong>tokenizer</strong> splits text into tokens and turns each into an integer id. The model reads and
          writes these ids. The <strong>context window</strong> is the maximum number of tokens one request can hold:
          your prompt, the history, any documents, <em>and</em> the answer.
        </p>
      </Callout>

      <Callout kind="analogy" title="Analogy: a box of word pieces">
        <p>
          Imagine writing with a box of rubber stamps. Very common words (“the”, “model”) have a stamp of their own.
          Rarer words are stamped from pieces (“token” + “ization”). Anything else can still be spelled letter by
          letter. The stamp box is the <strong>vocabulary</strong>, each stamp is a <strong>token</strong>, and the page
          you’re allowed to fill is the <strong>context window</strong>.
        </p>
      </Callout>

      <SectionHeading id="what">What a token is</SectionHeading>
      <p>
        A token is usually a common word, a piece of a word, a punctuation mark or a space. For English text with a
        typical tokenizer, it looks roughly like this (the exact split depends on the model):
      </p>
      <Code title="text → tokens → ids (illustrative)">{`
"Tokenization isn't hard!"

tokens:  "Token" "ization" " isn" "'t" " hard" "!"
ids:     [ 3404,   2065,     2125,  956, 2653,   0 ]
`}</Code>
      <ul>
        <li>
          <strong>Spaces are part of tokens.</strong> “ hard” (with a leading space) and “hard” are different tokens.
        </li>
        <li>
          <strong>Case matters.</strong> “Token” and “token” can be different tokens, or split differently.
        </li>
        <li>
          <strong>The model only sees the ids.</strong> Inside the model, each id is looked up as a vector (an
          embedding), and the model predicts the id of the next token. A tokenizer turns those ids back into text.
        </li>
      </ul>
      <p>
        A rough rule of thumb for English: <strong>1 token ≈ 4 characters ≈ ¾ of a word</strong>, so 1,000 tokens is
        about 750 words. It’s only a guide: code, numbers, unusual words and many non-English languages use more tokens
        for the same amount of text.
      </p>

      <SectionHeading id="why-subwords">Why not just letters or words?</SectionHeading>
      <table>
        <thead>
          <tr>
            <th>Split into…</th>
            <th>Vocabulary</th>
            <th>Sequence length</th>
            <th>Problem</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Characters</td>
            <td>Tiny (~100)</td>
            <td>Very long</td>
            <td>Every request is several times longer, so it’s slower and fits less text.</td>
          </tr>
          <tr>
            <td>Whole words</td>
            <td>Huge (millions)</td>
            <td>Short</td>
            <td>New words, names, typos and code have no token at all (“unknown word”).</td>
          </tr>
          <tr>
            <td>
              <strong>Sub-words (BPE)</strong>
            </td>
            <td>Medium (tens of thousands to a few hundred thousand)</td>
            <td>Short for common text</td>
            <td>The best of both: common words are one token, anything else is built from pieces.</td>
          </tr>
        </tbody>
      </table>

      <SectionHeading id="bpe">How BPE builds the vocabulary</SectionHeading>
      <p>
        Most LLM tokenizers use <strong>Byte Pair Encoding (BPE)</strong> or a close relative. Training a tokenizer is a
        separate, simple step that happens before the model is trained:
      </p>
      <Steps
        steps={[
          {
            label: "Start small",
            detail:
              "Split a huge amount of text into single characters (real tokenizers use the 256 possible bytes, so any text in any language can be represented).",
          },
          {
            label: "Count pairs",
            detail: "Count every pair of neighbouring tokens across the whole text: “t h”, “h e”, “e ␣”, …",
          },
          {
            label: "Merge the most common pair",
            detail: "Make it a new token. “t” + “h” → “th”. Add it to the vocabulary and record the merge rule.",
          },
          {
            label: "Repeat",
            detail:
              "“th” + “e” → “the”, “␣” + “the” → “␣the”… tens of thousands of times, until the vocabulary is the size you want.",
          },
        ]}
      />
      <p>
        To <strong>encode</strong> new text, you split it into characters and apply the learned merges in the same
        order. To <strong>decode</strong>, you look up each id and join the pieces. Because frequent text got merged
        into big tokens, the kind of text the tokenizer was trained on comes out short, and unusual text comes out long.
      </p>

      <Callout kind="warning" title="Quirks that come straight from tokenization">
        <ul>
          <li>
            <strong>Spelling and letter counting</strong> are hard, because the model sees chunks, not letters (“how
            many r’s in strawberry?”).
          </li>
          <li>
            <strong>Arithmetic on long numbers</strong> is harder when numbers are split into odd chunks.
          </li>
          <li>
            <strong>Other languages cost more.</strong> Text in languages that were rare in the tokenizer’s training
            data splits into more tokens, so the same message costs more and fills the window faster.
          </li>
          <li>
            <strong>Different models, different counts.</strong> Each model family has its own tokenizer, so the same
            text can be 1,000 tokens for one model and 1,200 for another. Count with the tokenizer of the model you use.
          </li>
        </ul>
      </Callout>

      <SectionHeading id="context">The context window</SectionHeading>
      <p>
        The <strong>context window</strong> is the most tokens a model can handle in one request. It has grown from a
        few thousand tokens in early models to hundreds of thousands, and even millions, in some current ones. Check the
        model’s documentation for the exact number. Everything in a request shares it:
      </p>
      <Code title="what fills the context window in one request">{`
┌──────────────────────── context window (e.g. 200,000 tokens) ────────────────────────┐
│ system prompt │ tool definitions │ chat history │ retrieved documents │ new message │ answer │
└──────────────────────────────────────────────────────────────────────────────────────┘
                     input tokens  ───────────────────────────────────────────▶   output tokens
`}</Code>
      <ul>
        <li>
          <strong>The answer counts too.</strong> APIs also have a separate cap on output tokens (often called max
          tokens). If the answer hits it, the text stops mid-sentence.
        </li>
        <li>
          <strong>The model has no memory between requests.</strong> A chat app re-sends the whole conversation every
          turn. That’s how the model “remembers” what you said, and why long chats get slower and more expensive.
        </li>
        <li>
          <strong>When it doesn’t fit</strong>, the API returns an error, so your app has to decide what to leave out:
          drop the oldest messages, replace them with a summary, or keep documents outside the prompt and retrieve only
          the relevant parts (that’s RAG, later in this section).
        </li>
        <li>
          <strong>Bigger isn’t free.</strong> More tokens means more cost and more time before the first token comes
          back, and models can pay less attention to details buried in the middle of a very long context. Put the most
          important instructions and facts where they’re easy to find, and send only what the task needs.
        </li>
      </ul>

      <SectionHeading id="cost">Tokens are money and time</SectionHeading>
      <p>
        API prices are per token, usually quoted per million tokens, with{" "}
        <strong>output tokens costing several times more than input tokens</strong>. Output is also what you wait for:
        the model generates one token at a time, so a 1,000-token answer takes much longer than a 100-token one.
      </p>
      <Code title="estimating cost (example prices, check your provider’s pricing page)">{`
price:      $3 per 1M input tokens,  $15 per 1M output tokens
request:    2,000 input tokens + 500 output tokens
cost:       2,000/1M × $3  +  500/1M × $15  =  $0.006 + $0.0075  =  $0.0135
per month:  10,000 requests a day × 30 days  ≈  $4,050
`}</Code>
      <p>
        Ways to spend fewer tokens: shorter system prompts, trimming or summarising history, retrieving only the
        relevant document chunks, asking for concise answers, and prompt caching (reusing a long, unchanging prefix at a
        discount), which is its own topic in this section.
      </p>

      <Callout kind="tip" title="Counting tokens in real code">
        <p>
          Don’t guess from character counts when it matters. Most providers return the exact input and output token
          counts with every response (in a <code>usage</code> field) and offer a way to count tokens before sending.
          Open-weight models ship their tokenizer, which you can load with Hugging Face’s <code>tokenizers</code> or{" "}
          <code>transformers</code> libraries and run locally.
        </p>
      </Callout>

      <SectionHeading id="hands-on">Hands-on: build a tokenizer</SectionHeading>
      <p>
        In{" "}
        <a href="https://github.com/OmprakashKadur/ai-native-course/blob/main/exercises/06_tokenization_and_context_windows.py">
          <code>exercises/06_tokenization_and_context_windows.py</code>
        </a>{" "}
        you train a real (tiny) BPE tokenizer from scratch with only the Python standard library, then use it to see why
        tokens behave the way they do.
      </p>
      <Code title="terminal">{`
cd exercises
python3 06_tokenization_and_context_windows.py
python3 06_tokenization_and_context_windows.py "Your own sentence to tokenize"
`}</Code>
      <p>The heart of BPE training is a short loop:</p>
      <Code title="BPE training, the core loop">{`
words = Counter(tuple(w) for w in pretokenize(text))     # each word as single characters
for step in range(num_merges):
    pairs = Counter()
    for w, n in words.items():
        for a, b in zip(w, w[1:]):
            pairs[(a, b)] += n                           # count neighbouring pairs
    (a, b), count = pairs.most_common(1)[0]              # most frequent pair
    merges.append((a, b))                                # learn the rule
    words = {merge_word(w, a, b): n for w, n in words.items()}   # apply it everywhere
`}</Code>
      <p>What it prints (▁ marks a space):</p>
      <Code title="output (parts A to C, shortened)">{`
Start: 96 single-character tokens (every printable character)
  merge  1: '▁' + 't' -> '▁t'         (seen 123 times)
  merge  2: 'h' + 'e' -> 'he'         (seen 93 times)
  merge  3: '▁t' + 'he' -> '▁the'     (seen 66 times)
  ...
End: 246 tokens in the vocabulary after 150 merges

text:    'the model reads the context window'
tokens:  'the' '▁model' '▁reads' '▁the' '▁context' '▁window'
ids:     [141, 114, 200, 98, 151, 140]
=> 34 characters, 6 words, 6 tokens

  '▁cat'           -> 1 token(s): '▁cat'
  '▁catapult'      -> 5 token(s): '▁cat' 'a' 'p' 'ul' 't'
  '▁strawberry'    -> 9 token(s): '▁s' 't' 'r' 'a' 'w' 'b' 'er' 'r' 'y'
  '▁tokenization'  -> 4 token(s): '▁token' 'iz' 'at' 'ion'
  '▁Tokenization'  -> 6 token(s): '▁T' 'o' 'ken' 'iz' 'at' 'ion'
`}</Code>
      <p>
        Part E fits a chat into a context window by keeping the system prompt and the newest messages. With a window one
        token too small, the message “My name is Sam” is dropped, and the script shows the model could no longer answer
        “what is my name?”. Part F turns token counts into a monthly bill.
      </p>

      <Callout kind="idea" title="Try these">
        <ol>
          <li>
            Set <code>NUM_MERGES</code> to 20, then 400. How do the token counts in Part D change? What does that tell
            you about vocabulary size?
          </li>
          <li>Tokenize a sentence in another language you know. How many characters per token do you get?</li>
          <li>Add a few sentences about your own hobby to the corpus. Do those words become single tokens?</li>
          <li>In Part F, double the output tokens instead of the input tokens. Which change costs more, and why?</li>
        </ol>
      </Callout>

      <SectionHeading id="takeaways">Key takeaways</SectionHeading>
      <ul>
        <li>LLMs read and write token ids, not letters or words.</li>
        <li>BPE builds the vocabulary by repeatedly merging the most frequent pair of neighbouring tokens.</li>
        <li>Common text packs into few tokens; rare words, numbers, code and many languages need more.</li>
        <li>Roughly 4 characters or ¾ of a word per token in English, but count with your model’s own tokenizer.</li>
        <li>
          The context window holds everything in one request: system prompt, tools, history, documents and the answer.
        </li>
        <li>The model has no memory between requests; apps re-send, trim or summarise the conversation.</li>
        <li>You pay per token, output tokens cost more, and more tokens means slower responses.</li>
      </ul>

      <SectionHeading id="quiz">Quiz</SectionHeading>
      <Quiz questions={quiz} />
    </>
  );
}
