import { Callout, Code, SectionHeading, Steps } from "@/components/lesson-ui";
import { Quiz, type QuizQuestion } from "@/components/Quiz";

const quiz: QuizQuestion[] = [
  {
    question: "You ask a base (pretrained-only) model “What is the capital of France?”. What is it most likely to do?",
    options: [
      "Refuse to answer",
      "Answer “Paris” politely, like a chat assistant",
      "Continue the text in a plausible way, for example by writing more quiz questions",
      "Ask you a clarifying question",
    ],
    answer: 2,
    explanation:
      "Pretraining only teaches “predict the next token of internet text”. A question on the web is often followed by more questions, so the base model may just continue the list. Following instructions comes from the later stages.",
  },
  {
    question: "What is the main difference between pretraining and instruction tuning (SFT)?",
    options: [
      "They use completely different training algorithms",
      "Same next-token objective, but different data: huge amounts of raw text vs a smaller set of curated instruction → ideal response examples in a chat format",
      "Instruction tuning trains a new model from scratch",
      "Pretraining uses labels written by people; SFT does not",
    ],
    answer: 1,
    explanation:
      "Both are next-token prediction. Pretraining reads trillions of tokens of raw text for knowledge; SFT continues training on far fewer, carefully written conversations so the model learns the assistant format and how to follow instructions.",
  },
  {
    question: "Why collect preference pairs (“answer A is better than B”) instead of only more written examples?",
    options: [
      "Comparing two answers is easier and more consistent for people than writing the perfect answer, and it captures qualities like tone, helpfulness and safety",
      "Pairs take less disk space",
      "Models can’t learn from written examples",
      "It removes the need for pretraining",
    ],
    answer: 0,
    explanation:
      "Writing an ideal answer to every prompt is slow and hard; judging which of two answers is better is quick. Those judgements carry exactly the qualities that are hard to specify: helpfulness, honesty, style and safety.",
  },
  {
    question: "In RLHF, what is the KL penalty (the “beta” leash) for?",
    options: [
      "To make training faster",
      "To keep the tuned model close to the starting model, so it doesn’t drift into strange text that games the reward model",
      "To reduce the number of tokens in the answer",
      "To encrypt the reward model",
    ],
    answer: 1,
    explanation:
      "The reward model is an imperfect proxy. Without a leash, RL finds odd outputs that score high but aren’t actually good (reward hacking). The KL term penalises moving too far from the reference model.",
  },
  {
    question: "How is DPO different from classic RLHF?",
    options: [
      "DPO needs more human labels",
      "DPO is only for images",
      "DPO replaces pretraining",
      "DPO trains directly on the preference pairs with a simple loss, with no separate reward model and no RL loop",
    ],
    answer: 3,
    explanation:
      "DPO (Direct Preference Optimisation) turns “prefer A over B, but stay near the reference model” into one classification-style loss on the pairs. It’s simpler and more stable to run, which made it popular for open models.",
  },
  {
    question: "What does the “AI” in RLAIF replace?",
    options: [
      "The pretraining data",
      "The reward model’s math",
      "The human labellers: an AI model, guided by written principles or a rubric, judges which answer is better",
      "The tokenizer",
    ],
    answer: 2,
    explanation:
      "RLAIF (reinforcement learning from AI feedback) uses a model to make the comparisons, often guided by a written set of principles. It scales cheaply, and its quality depends on the judge and the principles.",
  },
];

export default function Lesson07() {
  return (
    <>
      <h1>Pretraining, instruction tuning, RLHF / RLAIF / DPO</h1>
      <p>
        A chat assistant isn’t trained in one go. First a model reads a huge amount of text and learns to predict the
        next token. Then it is taught to follow instructions. Then it is tuned toward the answers people actually
        prefer. Knowing these stages explains a lot of everyday behaviour: why base models ramble, why chat templates
        matter, why models are polite, and why they sometimes say what sounds good rather than what’s true.
      </p>

      <Callout title="The one-line version">
        <p>
          <strong>Pretraining</strong> gives knowledge (predict the next token of internet-scale text).{" "}
          <strong>Instruction tuning</strong> gives the format (learn from example conversations).{" "}
          <strong>Preference tuning</strong> (RLHF, RLAIF or DPO) gives the judgement (shift toward the answers people,
          or an AI judge, prefer).
        </p>
      </Callout>

      <Callout kind="analogy" title="Analogy: becoming a good help-desk agent">
        <p>
          First you read the whole library: you know a lot, but you only talk like the books you read (
          <strong>pretraining</strong>). Then you shadow a senior colleague and copy how they answer customers (
          <strong>instruction tuning</strong>). Finally a coach watches your answers and says “this one was better than
          that one”, and you adjust your style (<strong>preference tuning</strong>).
        </p>
      </Callout>

      <SectionHeading id="pretraining">Stage 1: pretraining</SectionHeading>
      <p>
        The model starts with random weights and reads trillions of tokens of text: web pages, books, code, papers. Its
        only task is the one from the Tokenization lesson: <strong>predict the next token</strong>. Nobody labels
        anything; the next token in the text <em>is</em> the label. That’s called <strong>self-supervised</strong>{" "}
        learning, and it’s why it can use so much data.
      </p>
      <ul>
        <li>
          <strong>What it learns:</strong> grammar, facts, reasoning patterns, coding styles, several languages, all as
          a side effect of predicting text well.
        </li>
        <li>
          <strong>What it costs:</strong> this is by far the most expensive stage, run on thousands of GPUs for weeks or
          months.
        </li>
        <li>
          <strong>What you get:</strong> a <strong>base model</strong>. It continues text. Ask it a question and it may
          answer, or it may write three more questions, because that’s what often follows a question online.
        </li>
      </ul>
      <Code title="a base model just continues the text">{`
prompt:   What is the capital of France?
base:     What is the capital of Spain? What is the capital of Italy? ...
`}</Code>

      <SectionHeading id="sft">Stage 2: instruction tuning (SFT)</SectionHeading>
      <p>
        Next, the base model is trained further on examples of the behaviour we want: an instruction and an ideal
        response, written or checked by people. This is <strong>supervised fine-tuning (SFT)</strong>, also called
        instruction tuning. The training objective doesn’t change (still next-token prediction); only the data does.
      </p>
      <p>
        Each example is wrapped in a <strong>chat template</strong>: special tokens that mark who is speaking. The model
        learns that after the assistant marker comes a helpful answer, and then an end-of-turn token.
      </p>
      <Code title="one SFT example in a chat template (format varies by model)">{`
<|system|>You are a helpful assistant.<|end|>
<|user|>What is the capital of France?<|end|>
<|assistant|>The capital of France is Paris.<|end|>
`}</Code>
      <ul>
        <li>
          SFT datasets are tiny next to pretraining (thousands to millions of examples, not trillions of tokens), but
          they change the behaviour a lot: follow instructions, answer in the right format, stop when done, decline
          harmful requests.
        </li>
        <li>
          It mostly teaches <strong>format and behaviour</strong>, not new facts. The knowledge still comes from
          pretraining, which is why a model can answer questions that weren’t in its SFT data.
        </li>
      </ul>

      <Callout kind="tip" title="Why this matters when you use open models">
        <p>
          On Hugging Face you’ll see pairs like <code>Llama-…</code> and <code>Llama-…-Instruct</code>, or{" "}
          <code>-base</code> and <code>-chat</code>. The base model is stage 1 only; the instruct model has stages 2 and
          3. For a chatbot, use the instruct model, and format messages with the model’s own chat template (for example{" "}
          <code>tokenizer.apply_chat_template</code> in the <code>transformers</code> library). Getting the template
          wrong is a common reason a self-hosted model gives strange answers.
        </p>
      </Callout>

      <SectionHeading id="preferences">Stage 3: preference tuning</SectionHeading>
      <p>
        After SFT the model answers, but not always well: sometimes too long, too short, unhelpful, overconfident or
        unsafe. Writing a perfect answer for every prompt is slow. <strong>Comparing two answers is easy.</strong> So
        people are shown a prompt and two model answers and pick the better one. Thousands of these{" "}
        <strong>preference pairs</strong> are the data for the last stage. There are three common ways to use them.
      </p>

      <h3>RLHF: reinforcement learning from human feedback</h3>
      <Steps
        steps={[
          {
            label: "Collect comparisons",
            detail: "People rank answers to the same prompt: A is better than B.",
          },
          {
            label: "Train a reward model",
            detail:
              "A separate model learns to give each answer a score, so that preferred answers score higher (P(A beats B) = sigmoid(score A − score B)).",
          },
          {
            label: "Optimise with RL",
            detail:
              "The chat model generates answers, the reward model scores them, and reinforcement learning (classically PPO) nudges the model toward higher scores.",
          },
          {
            label: "Keep it on a leash",
            detail:
              "A KL penalty (strength beta) punishes drifting far from the SFT model. Without it, the model finds odd outputs that fool the reward model: reward hacking.",
          },
        ]}
      />

      <h3>RLAIF: reinforcement learning from AI feedback</h3>
      <p>
        Same idea, but an AI model makes the comparisons, guided by a written set of principles or a rubric (“prefer the
        answer that is honest, helpful and harmless…”). It’s much cheaper and faster than human labelling and easy to
        update by editing the principles. Its quality depends on the judge model and on how good those principles are.
        Anthropic’s Constitutional AI is a well-known example of this approach.
      </p>

      <h3>DPO: direct preference optimisation</h3>
      <p>
        DPO skips the reward model and the RL loop. It trains the model directly on the pairs with one simple loss:
        increase the probability of the preferred answer, relative to the starting model, more than the probability of
        the rejected one. The same “don’t drift too far” idea is built into the loss through beta. Because it’s just
        supervised-style training on pairs, it’s simpler and more stable to run, and it’s widely used for open models.
      </p>
      <Code title="the DPO loss for one pair (w = preferred, l = rejected)">{`
loss = -log σ( β · [ (log p(w) - log p_ref(w))  -  (log p(l) - log p_ref(l)) ] )
`}</Code>

      <table>
        <thead>
          <tr>
            <th>Method</th>
            <th>Who judges</th>
            <th>Reward model?</th>
            <th>Trade-off</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>RLHF</td>
            <td>People</td>
            <td>Yes, then RL (e.g. PPO)</td>
            <td>Powerful, but complex and costly to run and label</td>
          </tr>
          <tr>
            <td>RLAIF</td>
            <td>An AI judge with written principles</td>
            <td>Usually yes</td>
            <td>Cheap and scalable; only as good as the judge and principles</td>
          </tr>
          <tr>
            <td>DPO</td>
            <td>People or AI (any preference pairs)</td>
            <td>No</td>
            <td>Simple and stable; learns only from the pairs you have</td>
          </tr>
        </tbody>
      </table>

      <Callout kind="warning" title="Side effects you’ll notice in real models">
        <ul>
          <li>
            <strong>Sycophancy:</strong> people tend to prefer answers that agree with them, so models can learn to
            agree too readily. Ask for critique explicitly when you need it.
          </li>
          <li>
            <strong>Confident-sounding answers:</strong> fluent, confident text is often preferred, which can hide
            uncertainty. Preference tuning shapes style; it doesn’t add knowledge. (Hallucinations get their own
            lesson.)
          </li>
          <li>
            <strong>Verbosity:</strong> longer answers can look more helpful to raters, so models may over-explain. Ask
            for a length or format.
          </li>
        </ul>
      </Callout>

      <SectionHeading id="beyond">Beyond the classic three stages</SectionHeading>
      <p>
        Modern models add more steps, but they build on the same pieces. Reasoning models, for example, are further
        trained with reinforcement learning on tasks whose answers can be checked automatically, like maths problems and
        code with tests, so the reward comes from a checker instead of a person. Training pipelines also mix SFT and
        preference rounds several times.
      </p>

      <SectionHeading id="you">Where you come in as an engineer</SectionHeading>
      <ul>
        <li>You’ll almost never pretrain a model; that’s for labs with large GPU budgets.</li>
        <li>
          You might <strong>fine-tune</strong> an open model on your own examples (SFT, often with LoRA to keep it
          cheap) or with <strong>DPO</strong> on your own preference pairs, for example to match a house style or a
          narrow task.
        </li>
        <li>
          Most of the time you’ll get further with <strong>prompting and retrieval (RAG)</strong> on a strong instruct
          model. A later topic in this section covers when to fine-tune versus prompt versus retrieve.
        </li>
        <li>
          Your app’s thumbs-up / thumbs-down buttons produce exactly the kind of preference data these methods use, and
          are useful for evals even if you never train.
        </li>
      </ul>

      <SectionHeading id="hands-on">Hands-on: take a toy model through every stage</SectionHeading>
      <p>
        In{" "}
        <a href="https://github.com/OmprakashKadur/ai-native-course/blob/main/exercises/07_pretraining_instruction_tuning_rlhf.py">
          <code>exercises/07_pretraining_instruction_tuning_rlhf.py</code>
        </a>{" "}
        (numpy only) a tiny n-gram language model goes through pretraining and instruction tuning. Then you fit a reward
        model to human comparisons, apply the RLHF update with different betas, run DPO, and finally let a rubric-based
        “AI judge” label the pairs (RLAIF).
      </p>
      <Code title="terminal">{`
cd exercises
python3 07_pretraining_instruction_tuning_rlhf.py
`}</Code>
      <Code title="output (shortened)">{`
Part A: pretraining
prompt:       what is the capital of france ?
base model:   what is the capital of france ? what is the capital of france ? what is

Part B: instruction tuning
prompt:       <user> what is the capital of france ? <assistant>
base model:   is the capital of france ? what is the capital of france ? what is the
tuned model:  the capital of france is paris . <end>

Part D: RLHF   p_new ∝ p_ref · exp(reward / beta)
learned reward:  full answer +1.89   too short +0.55   unhelpful -1.79   rambling -0.66
  beta = 10.0  full answer=0.46  too short=0.25  unhelpful=0.12  rambling=0.18   KL=0.01
  beta = 1.0   full answer=0.82  too short=0.14  unhelpful=0.01  rambling=0.03   KL=0.43
  beta = 0.2   full answer=1.00  too short=0.00  unhelpful=0.00  rambling=0.00   KL=0.91

Part E: DPO
  full answer  before 0.40 -> after 0.97
  too short    before 0.25 -> after 0.03
`}</Code>
      <p>
        Watch the beta line in Part D: a big beta barely moves the model (small KL), a small beta pushes almost all the
        probability onto the top-scoring answer (large KL). In a real model, pushing that hard against an imperfect
        reward model is where reward hacking comes from.
      </p>

      <Callout kind="idea" title="Try these">
        <ol>
          <li>
            In Part B, change <code>qq</code> to ask about Spain. The tuned model still answers “paris”, even though
            Spain is in its training data. Why? (Hint: how many words back can this toy model see? A transformer sees
            the whole prompt.)
          </li>
          <li>
            Flip one human comparison in <code>human_pairs</code> so “rambling” beats “full answer”. How do the rewards
            and the DPO result change? (One noisy labeller matters.)
          </li>
          <li>
            In Part F, make <code>judge</code> return <code>len(words)</code>, a judge that likes long answers. Which
            answer wins now? That’s how a careless rubric teaches a model to ramble.
          </li>
        </ol>
      </Callout>

      <SectionHeading id="takeaways">Key takeaways</SectionHeading>
      <ul>
        <li>Pretraining: next-token prediction on huge raw text → a base model with knowledge that continues text.</li>
        <li>
          Instruction tuning (SFT): same objective on curated chat examples → follows instructions, uses a template.
        </li>
        <li>
          Preference tuning uses “A is better than B” pairs, because comparing is easier than writing the ideal answer.
        </li>
        <li>RLHF: reward model + RL, with a KL leash (beta) to prevent reward hacking.</li>
        <li>RLAIF: an AI judge with written principles replaces human labellers.</li>
        <li>DPO: learns directly from pairs with one simple loss, no reward model or RL loop.</li>
        <li>Use instruct models with their own chat template; fine-tune only when prompting and RAG aren’t enough.</li>
      </ul>

      <SectionHeading id="quiz">Quiz</SectionHeading>
      <Quiz questions={quiz} />
    </>
  );
}
