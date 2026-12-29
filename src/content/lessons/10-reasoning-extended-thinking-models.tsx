import { Callout, Code, SectionHeading, Steps } from "@/components/lesson-ui";
import { Quiz, type QuizQuestion } from "@/components/Quiz";

const quiz: QuizQuestion[] = [
  {
    question: "What makes a “reasoning” (extended-thinking) model different from a standard chat model?",
    options: [
      "It generates intermediate thinking tokens before its final answer, spending more computation at answer time on hard problems",
      "It has access to the internet",
      "It never makes mistakes",
      "It uses a different tokenizer",
    ],
    answer: 0,
    explanation:
      "Reasoning models are trained to work through a problem step by step (and check themselves) before answering. That extra “test-time compute” is what improves results on multi-step tasks.",
  },
  {
    question: "Why does writing steps down help on multi-step problems?",
    options: [
      "It makes the answer shorter",
      "Each generated token is a fixed amount of computation, so breaking a problem into written steps gives the model more computation and keeps each step simple",
      "It hides the answer from the user",
      "It lowers the temperature",
    ],
    answer: 1,
    explanation:
      "A model does a limited amount of work per token. Answering a 10-step problem in one token asks too much; writing intermediate results lets each step build on the last, like a scratchpad.",
  },
  {
    question: "How are modern reasoning models mainly trained to reason well?",
    options: [
      "Only by reading more web text",
      "By removing the chat template",
      "By increasing the context window",
      "By reinforcement learning on tasks whose answers can be checked automatically (maths, code with tests), rewarding correct final answers",
    ],
    answer: 3,
    explanation:
      "Rewarding verifiably correct answers lets the model discover useful habits, like breaking problems down, trying alternatives and checking its work, without people writing every reasoning step.",
  },
  {
    question: "Which task is the weakest fit for a high reasoning effort?",
    options: [
      "Debugging a tricky concurrency bug",
      "Planning a multi-step data migration",
      "Classifying short support tickets into five categories at high volume",
      "Solving a competition maths problem",
    ],
    answer: 2,
    explanation:
      "Simple, high-volume tasks rarely gain accuracy from long thinking, but they pay for it in tokens and latency. Use the lowest effort that passes your evals.",
  },
  {
    question: "How are thinking tokens usually billed?",
    options: [
      "They are free",
      "As input tokens",
      "As output tokens, even when you only see a summary of the thinking or none of it",
      "Only when you display them",
    ],
    answer: 2,
    explanation:
      "Providers generally bill reasoning tokens like output tokens. They also take time to generate and use up the output limit, so long thinking increases cost and latency.",
  },
  {
    question: "What is the best way to prompt a reasoning model?",
    options: [
      "Write a long, rigid step-by-step script for it to follow",
      "Give a clear goal, the context and constraints, and what a good answer looks like; let the model plan its own steps, and use the effort setting to control depth",
      "Always add “think step by step” to every message",
      "Use temperature 2",
    ],
    answer: 1,
    explanation:
      "Reasoning models already plan their own steps. Clear goals and success criteria help most; detailed hand-written procedures can get in the way. Control depth with the provider’s effort or budget setting.",
  },
];

export default function Lesson10() {
  return (
    <>
      <h1>Reasoning / extended-thinking models</h1>
      <p>
        Ask a standard chat model a hard maths problem and it often answers straight away, and gets it wrong. A{" "}
        <strong>reasoning model</strong> (also called an extended-thinking or “thinking” model) first writes out its
        working: it breaks the problem down, tries an approach, checks it, and only then answers. That extra work at
        answer time is called <strong>test-time compute</strong>, and it’s behind the big jumps in maths, coding and
        agent tasks over the last two years.
      </p>

      <Callout title="The one-line version">
        <p>
          Reasoning models <strong>spend tokens thinking before they answer</strong>. That makes them much better at
          multi-step problems, and slower and more expensive on everything. You choose how much thinking to allow.
        </p>
      </Callout>

      <Callout kind="analogy" title="Analogy: mental maths vs paper">
        <p>
          Add two numbers in your head and you’ll be fine. Add twelve numbers in your head and you’ll probably slip
          somewhere. With paper, you write each running total down, so every step stays easy, and you can go back and
          check. A reasoning model gets the paper.
        </p>
      </Callout>

      <SectionHeading id="why">Why thinking out loud helps</SectionHeading>
      <p>
        A model does a fixed amount of computation for each token it generates. If it must produce the final answer as
        its very next token, the whole problem has to be solved inside that one step. When it writes intermediate
        results instead, each new token can build on the ones before. The text it writes works as a scratchpad, and more
        tokens means more total computation.
      </p>
      <p>
        You could already get some of this from a normal model by asking it to “think step by step” (called{" "}
        <strong>chain-of-thought prompting</strong>). Reasoning models go further: they are trained to do it well, at
        length, with habits like trying alternatives and saying “wait, let me check that”.
      </p>

      <SectionHeading id="training">How reasoning models are trained</SectionHeading>
      <Steps
        steps={[
          {
            label: "Start from a strong model",
            detail: "A pretrained and instruction-tuned model, as in the Pretraining lesson.",
          },
          {
            label: "Collect checkable tasks",
            detail:
              "Maths problems with known answers, coding tasks with unit tests, puzzles, and other problems where code can verify the result.",
          },
          {
            label: "Let it think, then check the answer",
            detail:
              "The model writes its reasoning and a final answer. Only the final answer is graded, automatically: right or wrong.",
          },
          {
            label: "Reinforce what worked",
            detail:
              "Reinforcement learning makes reasoning that led to correct answers more likely. Over many rounds the model learns to break problems down, back-track and verify, without anyone writing those steps for it.",
          },
        ]}
      />
      <p>
        This is <strong>reinforcement learning with verifiable rewards</strong>. It works best where answers can be
        checked, which is why reasoning models shine at maths and code, and gain less on open-ended writing.
      </p>

      <SectionHeading id="api">Using thinking in an API</SectionHeading>
      <p>
        Each provider exposes thinking a little differently, and the details change often, so check the current docs.
        The common ideas:
      </p>
      <ul>
        <li>
          <strong>Turn it on, and set how much.</strong> Recent APIs use an <strong>effort</strong> level (low, medium,
          high, and so on) and/or a <strong>thinking budget</strong> in tokens. Some models decide for themselves how
          much to think on each request (“adaptive” thinking).
        </li>
        <li>
          <strong>You may not see the raw thinking.</strong> Many APIs return a summary of the reasoning, or nothing,
          while still billing for it.
        </li>
        <li>
          <strong>Thinking tokens are billed like output tokens</strong> and take time to generate. They count toward
          your maximum output, so leave room: a low <code>max_tokens</code> can cut the answer off.
        </li>
        <li>
          <strong>Sampling knobs may be fixed.</strong> Some reasoning models ignore or reject temperature and top-p.
        </li>
        <li>
          <strong>With tools, keep the reasoning in the conversation.</strong> In multi-step tool use, pass the returned
          thinking or reasoning items back unchanged, as the docs describe, so the model can continue its train of
          thought.
        </li>
      </ul>
      <Code title="Anthropic (Python): let the model decide how much to think">{`
import anthropic

client = anthropic.Anthropic()
response = client.messages.create(
    model="claude-...",                # a current model that supports thinking
    max_tokens=16000,                  # leave room for thinking + answer
    thinking={"type": "adaptive"},
    messages=[{"role": "user", "content": "Plan a zero-downtime migration from ..."}],
)
for block in response.content:
    if block.type == "text":           # thinking blocks may or may not be present
        print(block.text)
`}</Code>
      <Code title="OpenAI Responses API (Python): set a reasoning effort">{`
from openai import OpenAI

client = OpenAI()
response = client.responses.create(
    model="...",                       # a current reasoning model
    reasoning={"effort": "low", "summary": "auto"},
    input=[{"role": "user", "content": "Find the bug in this function: ..."}],
)
print(response.output_text)
`}</Code>

      <SectionHeading id="when">When to use it, and when not</SectionHeading>
      <table>
        <thead>
          <tr>
            <th>Good fit</th>
            <th>Usually not worth it</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Maths, logic, tricky calculations</td>
            <td>Simple classification or extraction at high volume</td>
          </tr>
          <tr>
            <td>Debugging, writing and reviewing complex code</td>
            <td>Short chat replies where speed matters</td>
          </tr>
          <tr>
            <td>Planning, multi-step agents, tool-heavy tasks</td>
            <td>Rewriting or formatting text</td>
          </tr>
          <tr>
            <td>Analysing long documents with many constraints</td>
            <td>Anything a lookup or a single fact answers</td>
          </tr>
        </tbody>
      </table>
      <Callout kind="tip" title="Prompting reasoning models">
        <ul>
          <li>
            State the <strong>goal, context, constraints and what a good answer looks like</strong>. Let the model plan
            its own steps rather than scripting every one.
          </li>
          <li>
            Control depth with the <strong>effort or budget setting</strong> rather than prompt tricks. Start low and
            raise it only if your evals improve.
          </li>
          <li>
            Ask it to <strong>verify</strong> (“check the result against the tests before answering”) when there’s
            something concrete to check against.
          </li>
        </ul>
      </Callout>
      <Callout kind="warning" title="Thinking is not a guarantee">
        <p>
          Reasoning reduces mistakes on multi-step problems, but it doesn’t remove hallucinations, and the written
          reasoning isn’t always a faithful account of how the model reached its answer. Keep validating outputs, as in
          the Hallucinations lesson.
        </p>
      </Callout>

      <SectionHeading id="hands-on">Hands-on: why thinking pays (and what it costs)</SectionHeading>
      <p>
        In{" "}
        <a href="https://github.com/OmprakashKadur/ai-native-course/blob/main/exercises/10_reasoning_models.py">
          <code>exercises/10_reasoning_models.py</code>
        </a>{" "}
        (numpy only) a noisy “model” adds up lists of numbers, either in its head or by writing each step down. You’ll
        vary a thinking budget, add a check-and-retry habit, train a strategy with reinforcement learning on checkable
        answers, and compare tokens and time.
      </p>
      <Code title="terminal">{`
cd exercises
python3 10_reasoning_models.py
`}</Code>
      <Code title="output (shortened)">{`
Part A: answer directly vs think step by step
  steps   direct  thinking
      1      98%       97%
      3      86%       91%
     10      25%       75%

Part C: check your work
  10 steps  thinking 75% (146 tokens)  ->  thinking + checking 94% (252 tokens)

Part D: RL on verifiable answers
  after    1 tasks: answer directly 0.33  think step by step 0.33  think + check 0.33
  after 1000 tasks: answer directly 0.03  think step by step 0.07  think + check 0.90

Part E: the price
  classify a support ticket  direct  98% in 0.07s   reasoning  99% in 0.38s (5x tokens)
  10-step calculation        direct  24% in 0.07s   reasoning  94% in 3.14s (42x tokens)
`}</Code>
      <p>
        On a one-step task, thinking adds nothing but cost. On a ten-step task it’s the difference between 24% and 94%,
        at around 40 times the tokens. In Part D nobody shows the model how to reason: rewarding correct answers alone
        makes “think, then check” win.
      </p>

      <Callout kind="idea" title="Try these">
        <ol>
          <li>
            Set <code>CHECK_CATCH_RATE</code> to 0.3. How much does checking still help, and what does it cost?
          </li>
          <li>
            In Part D, only give the model 1-step problems (<code>rng.integers(1, 2)</code>). Which strategy wins now,
            and why?
          </li>
          <li>Add a 20-step task to Part E. How do accuracy, tokens and time compare?</li>
        </ol>
      </Callout>

      <SectionHeading id="takeaways">Key takeaways</SectionHeading>
      <ul>
        <li>Reasoning models think in tokens before answering: more computation at answer time.</li>
        <li>Written steps act as a scratchpad, so long problems become many small ones.</li>
        <li>They’re trained with reinforcement learning on checkable tasks (maths, code with tests).</li>
        <li>APIs control depth with an effort level or thinking budget; some models adapt on their own.</li>
        <li>Thinking tokens are billed as output and add latency: use the lowest effort that passes your evals.</li>
        <li>Great for maths, code, planning and agents; usually wasteful for simple, high-volume tasks.</li>
      </ul>

      <SectionHeading id="quiz">Quiz</SectionHeading>
      <Quiz questions={quiz} />
    </>
  );
}
