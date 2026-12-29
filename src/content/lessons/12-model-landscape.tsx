import { Callout, Code, SectionHeading, Steps } from "@/components/lesson-ui";
import { Quiz, type QuizQuestion } from "@/components/Quiz";

const quiz: QuizQuestion[] = [
  {
    question: "What is the main practical difference between a closed model and an open-weight model?",
    options: [
      "Closed models are always free",
      "Open-weight models can’t do coding",
      "Closed models are only available through the provider’s API; open-weight models can be downloaded and run on your own (or any) infrastructure under their licence",
      "There is no difference",
    ],
    answer: 2,
    explanation:
      "With a closed model you rent access per token and your data goes to the provider. With open weights you can host, inspect and fine-tune the model yourself, subject to its licence, but you run the infrastructure.",
  },
  {
    question: "Why should you check the licence of an “open” model before shipping a product with it?",
    options: [
      "Licences differ: some are permissive (Apache 2.0, MIT), others add conditions such as attribution, revenue thresholds or banned uses",
      "Open models expire after a year",
      "All open models forbid commercial use",
      "Licences only matter for images",
    ],
    answer: 0,
    explanation:
      "“Open weights” is not one licence. Some allow almost anything; others require attribution, a separate agreement above a company size, or forbid offering the model as a hosted service.",
  },
  {
    question: "Your workload produces long answers from short prompts. Which price matters most?",
    options: [
      "The input price",
      "The output price, since most tokens are output and output usually costs several times more per token",
      "The context window size",
      "The model’s release date",
    ],
    answer: 1,
    explanation:
      "Output tokens are typically 3 to 5 times the input price. Workloads that write a lot (reports, code, long chats) are dominated by output cost.",
  },
  {
    question: "A benchmark ranks Model X above Model Y. What should you do before choosing X for your app?",
    options: [
      "Nothing: benchmarks decide",
      "Pick Y because it’s probably cheaper",
      "Choose the model with the longest name",
      "Run both on a small eval set of your own examples, and compare quality, cost and latency for your task",
    ],
    answer: 3,
    explanation:
      "Benchmarks measure general ability. Your task may favour a different model, and a cheaper one is often good enough. Only your own eval tells you.",
  },
  {
    question: "What is model routing (a model cascade)?",
    options: [
      "Sending easy requests to a cheap, fast model and escalating hard ones to a stronger model",
      "Running every request on every model and averaging",
      "Translating prompts between languages",
      "Using a VPN to reach a model",
    ],
    answer: 0,
    explanation:
      "Most traffic is usually easy. Routing it to a cheap model and keeping the expensive model for the hard cases can cut costs a lot with little quality loss.",
  },
  {
    question: "When does self-hosting an open-weight model usually make sense?",
    options: [
      "Always, because it’s free",
      "For a prototype with a few hundred requests",
      "At high, steady volume, or when data must stay in-house, you need deep customisation, or you must run offline",
      "Only when the model is closed",
    ],
    answer: 2,
    explanation:
      "GPU servers cost money whether busy or idle, plus engineering time. Per-token APIs win at low volume; self-hosting wins at high, steady volume or when control matters more than convenience.",
  },
];

export default function Lesson12() {
  return (
    <>
      <h1>Model landscape: Claude, GPT, Gemini, Llama, Mistral, Qwen, DeepSeek</h1>
      <p>
        Every few weeks a new model claims the top spot. For an engineer the useful questions are simpler: which
        families exist, how they differ (closed or open, price, context, licence), and how to pick one for a specific
        job. This lesson gives a snapshot of today’s main families, and then the part that won’t go out of date: a
        process for choosing.
      </p>

      <Callout title="The one-line version">
        <p>
          Models split into <strong>closed APIs</strong> (Claude, GPT, Gemini) and <strong>open-weight</strong> families
          (Mistral, Qwen, DeepSeek, Meta’s open releases and more). Shortlist by hard limits, test on{" "}
          <strong>your own examples</strong>, and choose the <strong>cheapest model that passes</strong>.
        </p>
      </Callout>

      <Callout kind="analogy" title="Analogy: hiring for a job">
        <p>
          You don’t hire the most famous person for every role. You list must-haves, interview a few candidates on the
          real work, and pick the one who does it well at a sensible cost. Benchmarks are CVs; your eval is the
          interview.
        </p>
      </Callout>

      <SectionHeading id="closed-open">Closed vs open weights</SectionHeading>
      <table>
        <thead>
          <tr>
            <th></th>
            <th>Closed (API only)</th>
            <th>Open weights</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Access</td>
            <td>Through the provider’s API (or a cloud partner)</td>
            <td>Download the weights; run anywhere, or use a hosted API</td>
          </tr>
          <tr>
            <td>Strength</td>
            <td>Usually the most capable models</td>
            <td>Close behind, and often far cheaper</td>
          </tr>
          <tr>
            <td>Data</td>
            <td>Sent to the provider (check their data policies)</td>
            <td>Can stay entirely on your infrastructure</td>
          </tr>
          <tr>
            <td>Customising</td>
            <td>Prompting; limited fine-tuning on some models</td>
            <td>Full fine-tuning, quantising, inspecting</td>
          </tr>
          <tr>
            <td>Operations</td>
            <td>Nothing to run; the provider may change or retire models</td>
            <td>You run GPUs and serving (or pay a host); versions stay fixed</td>
          </tr>
        </tbody>
      </table>
      <Callout kind="warning" title="“Open weights” is not always “open source”">
        <p>
          You get the trained weights, not necessarily the training data or code, and licences vary a lot. Apache 2.0
          and MIT allow almost anything. Others add conditions: attribution, a separate agreement above a revenue or
          user threshold, a ban on offering the model as a paid hosted service, or restricted uses. Read the licence
          before you ship.
        </p>
      </Callout>

      <SectionHeading id="snapshot">The families: a snapshot (December 2026)</SectionHeading>
      <p>
        Names and prices below were checked against official pages in late December 2026. They will change: treat this
        as an example of what to look for, and always confirm on the provider’s own pricing and model pages. Prices are
        US dollars per million tokens, input / output, standard tier.
      </p>
      <table>
        <thead>
          <tr>
            <th>Family</th>
            <th>Type</th>
            <th>Current line-up (examples)</th>
            <th>Example prices</th>
            <th>Known for</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Claude (Anthropic)</td>
            <td>Closed</td>
            <td>Fable 5.2 (top), Opus 5.6 (default), Sonnet 5.6, Haiku 5.5</td>
            <td>Fable 5.2: $8 / $40; Opus 5.6: $4 / $20; Haiku 5.5: from $0.10 / $0.50</td>
            <td>Agentic coding, long tasks, hard reasoning; 1M context</td>
          </tr>
          <tr>
            <td>GPT (OpenAI)</td>
            <td>Closed (also some open-weight releases)</td>
            <td>gpt-6.3-astra (flagship) down to gpt-6-luna</td>
            <td>astra: $8 / $40 (short prompts); luna: $0.10 / $0.50</td>
            <td>Reasoning, coding, research; about 1M context</td>
          </tr>
          <tr>
            <td>Gemini (Google)</td>
            <td>Closed (Gemma is Google’s open family)</td>
            <td>Gemini 3.1 Pro, plus Flash and Flash-Lite tiers</td>
            <td>3.1 Pro: $2 / $12 (up to 200K tokens)</td>
            <td>Native multimodal (text, image, audio, video), long context</td>
          </tr>
          <tr>
            <td>Llama / Muse (Meta)</td>
            <td>Mixed</td>
            <td>Llama 4 (2025, open, community licence); newer Muse models, including an open-weight release</td>
            <td>Check Meta’s pages</td>
            <td>Popular open base for fine-tuning; licences carry conditions</td>
          </tr>
          <tr>
            <td>Mistral</td>
            <td>Mostly open weights</td>
            <td>Mistral Large 4, Small 4, Ministral 3 (3B–14B)</td>
            <td>Large 4: $0.70 / $2.10</td>
            <td>Strong open models, coding, European provider</td>
          </tr>
          <tr>
            <td>Qwen (Alibaba)</td>
            <td>Mixed</td>
            <td>Qwen4-Max (API), open models such as Qwen4-35B-A3B (Apache 2.0)</td>
            <td>Qwen4-Max: $1.50 / $4.50</td>
            <td>Coding, multilingual, many open sizes</td>
          </tr>
          <tr>
            <td>DeepSeek</td>
            <td>Open weights (MIT)</td>
            <td>DeepSeek V4 Pro, V4.1 Flash</td>
            <td>V4 Pro: $1.32 / $3.96 (peak; half off-peak)</td>
            <td>Near-frontier quality at low prices</td>
          </tr>
        </tbody>
      </table>
      <p>
        Notice the shape more than the numbers: every family has a <strong>big, expensive tier</strong> and{" "}
        <strong>small, cheap, fast tiers</strong>; most top models now accept around a million tokens of context; and
        open-weight models trail the best closed ones by a small margin at a fraction of the price.
      </p>
      <Callout kind="tip" title="Where to find and run open models">
        <ul>
          <li>
            <strong>Hugging Face</strong> hosts the official weights for nearly every open model.
          </li>
          <li>
            <strong>Ollama</strong> and <strong>llama.cpp</strong> run smaller models on a laptop; <strong>vLLM</strong>{" "}
            and <strong>SGLang</strong> serve them in production.
          </li>
          <li>
            Cloud catalogues (Amazon Bedrock, Google Vertex AI, Microsoft Foundry) and hosted APIs (OpenRouter,
            Together, Fireworks, Groq and others) let you call open models per token without running GPUs.
          </li>
          <li>
            For comparisons, see <a href="https://lmarena.ai">LMArena</a> (human preference rankings) and{" "}
            <a href="https://artificialanalysis.ai">Artificial Analysis</a> (quality, speed and price).
          </li>
        </ul>
      </Callout>

      <SectionHeading id="compare">What to compare</SectionHeading>
      <ul>
        <li>
          <strong>Quality on your task</strong>: benchmarks for a first cut, your own eval for the decision.
        </li>
        <li>
          <strong>Price</strong>: input and output per million tokens, plus discounts for caching and batch jobs.
        </li>
        <li>
          <strong>Speed</strong>: time to first token and tokens per second matter for chat and voice.
        </li>
        <li>
          <strong>Context window and output limit</strong>: can your documents and answers fit?
        </li>
        <li>
          <strong>Features</strong>: vision, audio, tool use, structured outputs, thinking, prompt caching.
        </li>
        <li>
          <strong>Licence, hosting and region</strong>: where data is processed, compliance needs, and terms of use.
        </li>
      </ul>

      <SectionHeading id="choose">A process for choosing</SectionHeading>
      <Steps
        steps={[
          {
            label: "Write down the hard limits",
            detail:
              "Context length, data residency, self-hosting, licence, budget, latency. These remove most options.",
          },
          {
            label: "Shortlist 3–4 models",
            detail: "Include at least one cheap tier and one strong tier, and an open model if hosting matters.",
          },
          {
            label: "Build a small eval",
            detail:
              "50–200 real examples with expected answers or a scoring rubric. Include hard and edge cases. (Evals get their own topic later.)",
          },
          {
            label: "Measure quality, cost and latency",
            detail: "Run every shortlisted model, and estimate monthly cost from your real traffic.",
          },
          {
            label: "Pick the cheapest that passes",
            detail: "Then consider routing: the cheap model for most traffic, the strong one for hard requests.",
          },
          {
            label: "Keep it swappable",
            detail: "Put the model name in config behind one interface, and re-run the eval when new models launch.",
          },
        ]}
      />
      <Code title="keep the model swappable (Python sketch)">{`
# config.py
MODELS = {
    "default": {"provider": "anthropic", "name": "claude-..."},
    "cheap":   {"provider": "openai",    "name": "gpt-..."},
    "local":   {"provider": "vllm",      "name": "qwen-..."},
}

# app code depends on one function, not on a vendor SDK
def complete(prompt: str, tier: str = "default") -> str:
    cfg = MODELS[tier]
    return CLIENTS[cfg["provider"]].complete(cfg["name"], prompt)
`}</Code>

      <SectionHeading id="hands-on">Hands-on: choose a model with numbers</SectionHeading>
      <p>
        In{" "}
        <a href="https://github.com/OmprakashKadur/ai-native-course/blob/main/exercises/12_model_landscape.py">
          <code>exercises/12_model_landscape.py</code>
        </a>{" "}
        (numpy only) you compare five made-up models with illustrative prices: estimate monthly costs for three
        workloads, filter by hard requirements, route traffic between two models, work out when self-hosting pays off,
        and run a small eval.
      </p>
      <Code title="terminal">{`
cd exercises
python3 12_model_landscape.py
`}</Code>
      <Code title="output (shortened)">{`
Part A: monthly cost        support chatbot
  frontier-xl                       $4,500
  fast-s                              $900
  open-small                           $54

Part C: routing
  everything on balanced-m   $    2,700 / month
  routed (cheap + escalate)  $    1,165 / month  (57% saved)

Part D: self-host or pay per token?
       50M tokens/month: API $     250   self-host $   2,880 (1 server)  -> API
    5,000M tokens/month: API $  25,000   self-host $   8,640 (3 servers)  -> self-host

Part E: benchmarks vs your own eval
  model        benchmark   your eval (200 examples)   cost/1K requests
  frontier-xl         92                        94%             $15.00
  fast-s              76                        93%              $3.00
`}</Code>
      <p>
        The same chatbot costs between $54 and $4,500 a month depending on the model. Routing cuts the bill by more than
        half. Self-hosting only wins at billions of tokens a month. And on this task the model ranked third on the
        benchmark is as good as the top one at a fifth of the price, which only your own eval reveals.
      </p>

      <Callout kind="idea" title="Try these">
        <ol>
          <li>
            Replace the made-up prices in <code>MODELS</code> with real ones from two providers’ pricing pages. How do
            the monthly costs change?
          </li>
          <li>In Part C, change the difficulty threshold from 0.5 to 0.3. What happens to the savings?</li>
          <li>In Part D, plan for 30% utilisation instead of 60%. Where is the break-even now?</li>
        </ol>
      </Callout>

      <SectionHeading id="takeaways">Key takeaways</SectionHeading>
      <ul>
        <li>Closed APIs (Claude, GPT, Gemini) vs open weights (Mistral, Qwen, DeepSeek, Meta and more).</li>
        <li>Open weights give control and low cost; check licences, which vary a lot.</li>
        <li>Every family has expensive strong tiers and cheap fast tiers; output tokens dominate cost.</li>
        <li>Shortlist by hard limits, test on your own examples, choose the cheapest model that passes.</li>
        <li>Route easy traffic to cheap models; keep model names in config; re-evaluate regularly.</li>
        <li>Names and prices change monthly: always confirm on official pages.</li>
      </ul>

      <SectionHeading id="quiz">Quiz</SectionHeading>
      <Quiz questions={quiz} />
    </>
  );
}
