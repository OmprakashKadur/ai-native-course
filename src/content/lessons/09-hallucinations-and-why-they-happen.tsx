import { Callout, Code, SectionHeading, Steps } from "@/components/lesson-ui";
import { Quiz, type QuizQuestion } from "@/components/Quiz";

const quiz: QuizQuestion[] = [
  {
    question: "Which is the best description of a hallucination?",
    options: [
      "Any answer the user doesn’t like",
      "Fluent, confident output that is false or not supported by the sources it was given",
      "A crash in the model server",
      "An answer that is too long",
    ],
    answer: 1,
    explanation:
      "Hallucinations sound just as confident as correct answers. That’s what makes them dangerous: the wording gives no warning.",
  },
  {
    question: "What is the root cause of hallucinations?",
    options: [
      "Bugs in the tokenizer",
      "The model looks facts up in a database that is out of date",
      "The model is trained to produce likely-looking text, not to check facts, so it produces a plausible answer even when it doesn’t know",
      "Users type too fast",
    ],
    answer: 2,
    explanation:
      "Next-token prediction rewards text that looks right. There’s no built-in fact lookup, so a gap in knowledge is filled with the most plausible-sounding continuation.",
  },
  {
    question: "Which facts is a model most likely to get wrong?",
    options: [
      "Facts that appear thousands of times in its training data",
      "Rare facts (seen once or twice) and anything after its training cutoff",
      "Simple arithmetic like 2 + 2",
      "Facts written in English",
    ],
    answer: 1,
    explanation:
      "Frequent facts form a sharp, confident prediction. Rare facts leave only a weak signal, and facts after the cutoff aren’t there at all, so the model fills in a plausible guess.",
  },
  {
    question: "Why can benchmarks that only count correct answers make hallucinations worse?",
    options: [
      "They take too long to run",
      "A wrong guess costs the same as saying “I don’t know” (zero), so a model that always guesses scores higher",
      "They don’t use enough GPUs",
      "They only test images",
    ],
    answer: 1,
    explanation:
      "If abstaining scores 0 and a guess scores 0 or 1, guessing always wins on average. Scoring that penalises confident errors makes “I don’t know” worthwhile.",
  },
  {
    question: "Your support bot invents refund policies. What is the most effective first fix?",
    options: [
      "Raise the temperature",
      "Ground it: retrieve the real policy documents into the prompt, tell it to answer only from them, and to say it doesn’t know otherwise",
      "Use a longer system prompt saying “never hallucinate”",
      "Switch off streaming",
    ],
    answer: 1,
    explanation:
      "Grounding gives the model the facts to copy instead of guess, and an explicit “say you don’t know” path gives it an honest alternative. Asking it not to hallucinate does little on its own.",
  },
  {
    question: "Does setting temperature to 0 stop hallucinations?",
    options: [
      "Yes, completely",
      "Yes, but only for code",
      "It makes the output only slightly shorter",
      "No. It makes the model repeat its most likely answer, which can be consistently wrong",
    ],
    answer: 3,
    explanation:
      "Temperature 0 picks the top token every time. If the model’s top guess is made up, you just get the same made-up answer every time.",
  },
];

export default function Lesson09() {
  return (
    <>
      <h1>Hallucinations & why they happen</h1>
      <p>
        Ask a model for the birth year of someone obscure, the citation for a claim, or the name of a function in a
        library, and it may give you a precise, confident answer that is simply made up. This is called a{" "}
        <strong>hallucination</strong>. It’s the biggest reason LLM features need checks around them, and knowing why it
        happens tells you how to reduce it.
      </p>

      <Callout title="The one-line version">
        <p>
          An LLM is trained to produce <strong>likely-looking text</strong>, not to look facts up. When it doesn’t know,
          the most likely-looking text is still a confident answer, so that’s what you get. The fixes are to{" "}
          <strong>give it the facts</strong> (grounding), <strong>let it say “I don’t know”</strong>, and{" "}
          <strong>check the output</strong>.
        </p>
      </Callout>

      <Callout kind="analogy" title="Analogy: the student who never leaves a blank">
        <p>
          On a test where blanks score zero and wrong answers also score zero, a smart student writes something for
          every question. Their guesses are well-formed and plausible, and some are even right. An LLM has been trained
          and graded in a similar way, so it learned the same habit.
        </p>
      </Callout>

      <SectionHeading id="what">What a hallucination looks like</SectionHeading>
      <ul>
        <li>
          <strong>Made-up facts:</strong> wrong dates, numbers, people, events.
        </li>
        <li>
          <strong>Fake sources:</strong> citations, URLs, paper titles or court cases that don’t exist.
        </li>
        <li>
          <strong>Invented APIs:</strong> functions, parameters or package names that look right but aren’t real.
          (Attackers have even published packages under names models tend to invent.)
        </li>
        <li>
          <strong>Unfaithful summaries:</strong> a summary or answer that adds claims not in the document it was given.
          This one matters most in RAG apps.
        </li>
      </ul>
      <p>
        It helps to separate two kinds. <strong>Factual</strong> errors contradict the real world.{" "}
        <strong>Faithfulness</strong> errors contradict, or go beyond, the context you provided. You fix them
        differently: the first with better sources, the second with stricter instructions and checks.
      </p>

      <SectionHeading id="why">Why it happens</SectionHeading>
      <Steps
        steps={[
          {
            label: "The objective rewards plausibility",
            detail:
              "Pretraining teaches “predict the next token”. A sentence with a wrong year is almost as likely as one with the right year, so nothing in that objective separates true from false.",
          },
          {
            label: "Knowledge is uneven",
            detail:
              "Facts that appeared thousands of times are learned sharply. Facts seen once or twice leave only a weak signal, and events after the training cutoff aren’t there at all. The model still has a “most likely” answer for them.",
          },
          {
            label: "Saying “I don’t know” wasn’t rewarded",
            detail:
              "If training data and benchmarks score a confident guess and an honest “I don’t know” the same (or the guess higher), the model learns to guess. Preference tuning can add to this: confident, complete-looking answers tend to get picked.",
          },
          {
            label: "Generation can’t take things back",
            detail:
              "The model writes one token at a time. Once it has written “was born in 19”, it has to finish with some year, and each later sentence builds on the earlier ones.",
          },
          {
            label: "Sampling adds randomness",
            detail:
              "With temperature above 0, a less likely (and sometimes wrong) token is sometimes picked, especially when the model was unsure to begin with.",
          },
        ]}
      />
      <Callout kind="warning" title="Confident tone is not evidence">
        <p>
          A model’s wording doesn’t tell you how sure it is. A made-up citation is formatted just like a real one. Never
          treat fluency as a sign of accuracy.
        </p>
      </Callout>

      <SectionHeading id="reduce">How to reduce hallucinations</SectionHeading>
      <table>
        <thead>
          <tr>
            <th>Technique</th>
            <th>What it does</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Grounding / RAG</td>
            <td>
              Put the relevant facts (documents, database rows, search results) in the prompt so the model copies
              instead of recalls.
            </td>
          </tr>
          <tr>
            <td>Allow “I don’t know”</td>
            <td>
              Say explicitly: “If the answer isn’t in the provided documents, say you don’t know.” Give it an honest way
              out.
            </td>
          </tr>
          <tr>
            <td>Ask for citations, then check them</td>
            <td>
              Have the model quote or point to the source passage, and verify in code that the quote really is in the
              source.
            </td>
          </tr>
          <tr>
            <td>Tools for exact work</td>
            <td>
              Let the model call a calculator, a database query, a search API or code execution instead of answering
              from memory.
            </td>
          </tr>
          <tr>
            <td>Structured outputs + validation</td>
            <td>Force JSON with a schema and validate it, for example check that IDs and enum values really exist.</td>
          </tr>
          <tr>
            <td>Self-consistency</td>
            <td>Ask several times; if the answers disagree, treat the result as uncertain.</td>
          </tr>
          <tr>
            <td>A second check</td>
            <td>
              A verifier model or rule checks the answer against the sources (an “LLM as judge” for faithfulness).
            </td>
          </tr>
          <tr>
            <td>Human review where it matters</td>
            <td>For medical, legal, financial or irreversible actions, keep a person in the loop.</td>
          </tr>
        </tbody>
      </table>
      <Code title="a grounded prompt">{`
System: Answer using only the documents below. Quote the sentence you used.
If the documents don't contain the answer, reply exactly: "I don't know based on the provided documents."

<documents>
[1] Refunds are available within 30 days of purchase with a receipt.
[2] Gift cards cannot be refunded.
</documents>

User: Can I get a refund on a gift card after 10 days?
`}</Code>
      <Callout kind="tip" title="Things that don’t work well on their own">
        <ul>
          <li>
            <strong>“Don’t hallucinate” in the prompt.</strong> The model can’t tell which of its own answers are made
            up, so this instruction does little without sources and an “I don’t know” path.
          </li>
          <li>
            <strong>Temperature 0.</strong> It makes the answer consistent, not correct.
          </li>
          <li>
            <strong>A bigger model.</strong> Newer, larger models hallucinate less on common facts, but none are free of
            it. Rare facts and recent events still trip them up.
          </li>
        </ul>
      </Callout>

      <SectionHeading id="measure">Measuring it in your app</SectionHeading>
      <p>
        You can’t fix what you don’t measure. Build a small test set of questions with known answers, including some
        whose answer is <em>not</em> in your documents, and track three numbers: how often the app answers correctly,
        how often it answers wrongly, and how often it correctly says it doesn’t know. Usually you want to drive the
        wrong-answer rate down, even if a few more questions get “I don’t know”. Later topics on evals and RAG go deeper
        into this.
      </p>

      <SectionHeading id="hands-on">Hands-on: watch a model make things up</SectionHeading>
      <p>
        In{" "}
        <a href="https://github.com/OmprakashKadur/ai-native-course/blob/main/exercises/09_hallucinations.py">
          <code>exercises/09_hallucinations.py</code>
        </a>{" "}
        (numpy only) a toy model answers “When was this person born?”. It learned some people from many examples, some
        from one or two, and some never. You’ll see why it still answers, why guessing pays under accuracy-only scoring,
        and how self-consistency, grounding and abstaining help.
      </p>
      <Code title="terminal">{`
cd exercises
python3 09_hallucinations.py
`}</Code>
      <Code title="output (shortened)">{`
Part A: the model always has an answer
  Ada Rivers         seen 400x  says: born in 1952  (confidence 1.00)  correct
  Noor Haddad        seen   2x  says: born in 1981  (confidence 0.09)  correct
  Priya Castellano   seen   0x  says: born in 1960  (confidence 0.02)  WRONG (true 1990)

Part B: why guessing gets rewarded
  scoring 'accuracy only (wrong = 0)': guess scores +0.03, 'I don't know' scores +0.00
  scoring 'wrong answers cost 1 point': guess scores -0.94, 'I don't know' scores +0.00

Part C: self-consistency
  Ada Rivers         10 answers: 1952 1952 1952 1952 1952 ...   agreement 100%
  Priya Castellano   10 answers: 1976 1967 1968 1976 1957 ...   agreement 20%

Part E: abstain when unsure
   threshold   answered   right   wrong  abstained
         0.0       100%     36%     64%         0%
         0.5        34%     34%      1%        66%
`}</Code>
      <p>
        Every answer in Part A looks equally confident as text. Only the hidden probabilities, or asking several times,
        reveal which ones are guesses. In Part E, refusing to answer when the samples disagree cuts wrong answers from
        64% to about 1%, at the cost of answering far fewer questions. In this toy, most people are rare or unknown; in
        a real app with grounding, far more questions would be answered.
      </p>

      <Callout kind="idea" title="Try these">
        <ol>
          <li>Change how often “Noor Haddad” was seen from 2 to 20. How do the confidence and agreement change?</li>
          <li>
            In Part B, set <code>wrong_cost</code> to 0.05. Does guessing still beat abstaining? At what cost does it
            flip?
          </li>
          <li>Add “Tomas Ekwueme” to the source in Part D. What does the grounded answer say now?</li>
        </ol>
      </Callout>

      <SectionHeading id="takeaways">Key takeaways</SectionHeading>
      <ul>
        <li>Hallucinations are fluent, confident, and false or unsupported.</li>
        <li>They come from the objective (plausible text), uneven knowledge, and training that rewarded guessing.</li>
        <li>Rare facts, recent events, citations and exact details are the danger zones.</li>
        <li>Ground answers in sources, allow “I don’t know”, use tools for exact work, and validate outputs.</li>
        <li>Temperature 0 and “don’t hallucinate” prompts don’t fix it on their own.</li>
        <li>Measure right, wrong and abstained answers on a test set, and push the wrong rate down.</li>
      </ul>

      <SectionHeading id="quiz">Quiz</SectionHeading>
      <Quiz questions={quiz} />
    </>
  );
}
