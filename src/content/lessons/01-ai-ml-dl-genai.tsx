import { Callout, Code, SectionHeading } from "@/components/lesson-ui";
import { Quiz, type QuizQuestion } from "@/components/Quiz";

const EXERCISE_URL = "https://github.com/OmprakashKadur/ai-native-course/blob/main/exercises/01_ai_ml_dl_genai.py";

const quiz: QuizQuestion[] = [
  {
    question: "Which of these correctly shows how the four terms relate?",
    options: [
      "They are four separate fields that don’t overlap",
      "AI ⊃ ML ⊃ Deep Learning ⊃ Generative AI (each one sits inside the previous one)",
      "Generative AI ⊃ Deep Learning ⊃ ML ⊃ AI",
      "ML and AI are the same thing; DL and GenAI are the same thing",
    ],
    answer: 1,
    explanation:
      "They are nested circles. All GenAI is deep learning, all deep learning is machine learning, and all machine learning is AI. Not the other way round.",
  },
  {
    question: "A program flags an email as spam if it contains the word “lottery”. A developer wrote that rule. Is this machine learning?",
    options: [
      "Yes, because it’s classifying emails",
      "Yes, because spam filters always use ML",
      "No. It’s AI in the broad sense, but the rule was written by a person, not learned from data",
      "No, it isn’t AI at all",
    ],
    answer: 2,
    explanation:
      "The test for ML is: was the behaviour learned from examples? Here a human wrote the rule, so it’s rule-based (classic) AI. A spam filter trained on thousands of labelled emails would be ML.",
  },
  {
    question: "In traditional programming you give the computer rules + data and get answers. What do you give it in machine learning?",
    options: [
      "Rules + answers, and it produces data",
      "Data + answers (examples), and it produces the rules",
      "Only rules",
      "Only answers",
    ],
    answer: 1,
    explanation:
      "That’s exactly Part B of the exercise: the model gets (°C, °F) pairs and works out the rule F = 1.8 × C + 32 by itself.",
  },
  {
    question: "What makes deep learning different from other machine learning?",
    options: [
      "It uses more data, nothing else",
      "It uses neural networks with many layers that learn useful features from raw data by themselves",
      "It doesn’t need any data",
      "It only works on text",
    ],
    answer: 1,
    explanation:
      "Older ML usually needs humans to hand-design features (for example “number of exclamation marks”). Deep networks learn their own features, layer by layer, from raw pixels, audio or text.",
  },
  {
    question: "Which of these is Generative AI?",
    options: [
      "A model that labels a photo as “cat” or “dog”",
      "A model that predicts tomorrow’s temperature",
      "A model that writes a new paragraph or creates a new image",
      "A hand-written chess rule book",
    ],
    answer: 2,
    explanation:
      "Generative models create new content. Labelling (classification) and predicting a number (regression) are ML too, but they don’t generate new content.",
  },
  {
    question: "In Part C of the exercise, the name generator produced names like “rakaya” that weren’t in its data. How?",
    options: [
      "It copied them from the internet",
      "It learned which letters tend to follow which, then sampled new sequences that follow those patterns",
      "A human wrote a list of new names",
      "It picked random letters with no pattern",
    ],
    answer: 1,
    explanation:
      "It learned patterns (after ‘a’, ‘r’ or ‘n’ are common…) and used them to create something new. LLMs do the same thing at a vastly bigger scale: they predict the next token using a deep neural network.",
  },
];

export default function Lesson01() {
  return (
    <>
      <h1>AI vs ML vs DL vs GenAI</h1>
      <p>
        People use “AI”, “machine learning”, “deep learning” and “generative AI” as if they mean the same thing. They
        don’t, and knowing the difference makes everything else in this course easier to place. This lesson defines each
        one, shows how they fit together, and lets you run a tiny example of each.
      </p>

      <Callout title="The one-line version">
        <p>
          The four terms are nested, each one a subset of the one before:{" "}
          <strong>AI ⊃ Machine Learning ⊃ Deep Learning ⊃ Generative AI</strong>.
        </p>
      </Callout>

      <div className="not-prose my-8 flex justify-center">
        <div className="w-full max-w-md rounded-[2rem] border-2 border-indigo-300 bg-indigo-50/60 p-4 dark:border-indigo-500/40 dark:bg-indigo-500/5">
          <p className="mb-3 text-center text-sm font-semibold">Artificial Intelligence</p>
          <div className="rounded-[1.6rem] border-2 border-sky-300 bg-sky-50/70 p-4 dark:border-sky-500/40 dark:bg-sky-500/5">
            <p className="mb-3 text-center text-sm font-semibold">Machine Learning</p>
            <div className="rounded-[1.2rem] border-2 border-emerald-300 bg-emerald-50/70 p-4 dark:border-emerald-500/40 dark:bg-emerald-500/5">
              <p className="mb-3 text-center text-sm font-semibold">Deep Learning</p>
              <div className="rounded-[0.9rem] border-2 border-amber-300 bg-amber-50 p-4 text-center text-sm font-semibold dark:border-amber-500/40 dark:bg-amber-500/10">
                Generative AI
              </div>
            </div>
          </div>
        </div>
      </div>

      <SectionHeading id="ai">Artificial Intelligence (AI)</SectionHeading>
      <p>
        <strong>AI</strong> is the broadest term: any technique that makes a computer do something we’d normally call
        intelligent, like playing chess, recognising speech, planning a route or answering questions.
      </p>
      <p>
        Crucially, AI does <em>not</em> have to learn. Early AI (from the 1950s to the 1980s) was mostly{" "}
        <strong>rules written by people</strong>: “if the patient has a fever and a rash, suggest measles”. These
        “expert systems” worked in narrow areas but broke as soon as the world got messy, because nobody can write a
        rule for everything.
      </p>
      <ul>
        <li>Examples: a chess engine with hand-coded search, a rule-based chatbot, a route planner.</li>
      </ul>

      <SectionHeading id="ml">Machine Learning (ML)</SectionHeading>
      <p>
        <strong>Machine learning</strong> is AI where the behaviour is <strong>learned from data</strong> instead of
        written by hand. You show the computer lots of examples and it works out the pattern itself.
      </p>
      <Callout kind="idea" title="The key shift">
        <p>
          <strong>Traditional programming:</strong> rules + data → answers
          <br />
          <strong>Machine learning:</strong> data + answers → rules
        </p>
      </Callout>
      <p>The main kinds of ML you’ll hear about:</p>
      <ul>
        <li>
          <strong>Supervised learning:</strong> learn from labelled examples (this email is spam, this one isn’t). Most
          of what we build in this course.
        </li>
        <li>
          <strong>Unsupervised learning:</strong> find structure in unlabelled data (group customers into segments).
        </li>
        <li>
          <strong>Reinforcement learning:</strong> learn by trial and error from rewards (a game-playing agent).
        </li>
      </ul>
      <ul>
        <li>Examples: spam filters, credit-card fraud detection, house-price prediction, product recommendations.</li>
      </ul>

      <SectionHeading id="dl">Deep Learning (DL)</SectionHeading>
      <p>
        <strong>Deep learning</strong> is machine learning that uses <strong>neural networks with many layers</strong>{" "}
        (that’s what “deep” means). It’s the subject of Lesson 2.
      </p>
      <p>
        Its superpower is learning <strong>features</strong> by itself. With classic ML, a person often had to decide
        what to measure: for a spam filter, maybe “number of links” or “uses the word FREE”. A deep network can start
        from raw pixels, raw audio or raw text, and its layers discover useful features on their own: edges, then shapes,
        then faces.
      </p>
      <p>
        Deep learning took off around 2012, once there was enough data and enough GPU power to train big networks.
      </p>
      <ul>
        <li>Examples: face recognition, speech-to-text, translation, self-driving perception.</li>
      </ul>

      <SectionHeading id="genai">Generative AI (GenAI)</SectionHeading>
      <p>
        <strong>Generative AI</strong> is deep learning that <strong>creates new content</strong> (text, images, audio,
        video, code) instead of only labelling or scoring existing content.
      </p>
      <table>
        <thead>
          <tr>
            <th>Discriminative (most ML)</th>
            <th>Generative</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>“Is this email spam?” → yes / no</td>
            <td>“Write a reply to this email” → a new email</td>
          </tr>
          <tr>
            <td>“Is there a cat in this photo?”</td>
            <td>“Draw a cat wearing a hat”</td>
          </tr>
        </tbody>
      </table>
      <p>
        Large language models (LLMs) such as ChatGPT, Claude and Gemini are generative AI. Under the hood they keep
        predicting <em>the next piece of text</em>, one token at a time (Lesson 8), using a very large deep neural network
        (a transformer, Lesson 7).
      </p>

      <SectionHeading id="compare">All four side by side</SectionHeading>
      <table>
        <thead>
          <tr>
            <th>Term</th>
            <th>Learns from data?</th>
            <th>Uses neural networks?</th>
            <th>Creates new content?</th>
            <th>Example</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <strong>AI</strong>
            </td>
            <td>Not necessarily</td>
            <td>Not necessarily</td>
            <td>Not necessarily</td>
            <td>Rule-based chess engine</td>
          </tr>
          <tr>
            <td>
              <strong>ML</strong>
            </td>
            <td>Yes</td>
            <td>Not necessarily</td>
            <td>Usually not</td>
            <td>Spam filter</td>
          </tr>
          <tr>
            <td>
              <strong>DL</strong>
            </td>
            <td>Yes</td>
            <td>Yes, many layers</td>
            <td>Not necessarily</td>
            <td>Face recognition</td>
          </tr>
          <tr>
            <td>
              <strong>GenAI</strong>
            </td>
            <td>Yes</td>
            <td>Yes, usually very large</td>
            <td>Yes</td>
            <td>ChatGPT, Claude, image generators</td>
          </tr>
        </tbody>
      </table>

      <Callout kind="warning" title="Common mix-ups">
        <p>
          <strong>“AI” in the news usually means GenAI.</strong> When people say “AI” today they mostly mean LLMs and
          image generators, but the word covers much more.
        </p>
        <p>
          <strong>Not all AI is ML.</strong> A thermostat schedule or a hand-written rule engine can be called AI, but
          nothing is learned.
        </p>
        <p>
          <strong>Not all deep learning is generative.</strong> Most deep learning in production classifies or predicts
          (fraud, faces, speech) rather than creating.
        </p>
      </Callout>

      <SectionHeading id="hands-on">Hands-on: rules vs learning vs generating</SectionHeading>
      <p>
        The exercise{" "}
        <a href={EXERCISE_URL}>
          <code>exercises/01_ai_ml_dl_genai.py</code>
        </a>{" "}
        has three short parts, one per idea:
      </p>
      <ul>
        <li>
          <strong>Part A, rules:</strong> converts °C to °F with a formula a human typed in.
        </li>
        <li>
          <strong>Part B, machine learning:</strong> gets 30 example (°C, °F) pairs and <em>learns</em> the formula,
          starting from nothing.
        </li>
        <li>
          <strong>Part C, generative AI:</strong> learns which letters tend to follow which in a list of names, then
          invents brand-new names.
        </li>
      </ul>
      <Code title="terminal">{`
cd exercises
pip install numpy      # if you don't have it yet
python3 01_ai_ml_dl_genai.py
`}</Code>

      <h3>What you should see</h3>
      <Code title="output (shortened)">{`
PART B: MACHINE LEARNING (learn the rule from examples)
  step     0: current rule  F = 0.000 * C +  0.000   (avg error 59.01°F)
  step    10: current rule  F = 2.436 * C +  5.006   (avg error 17.88°F)
  step   100: current rule  F = 1.994 * C + 23.850   (avg error  5.45°F)
  step  2000: current rule  F = 1.800 * C + 32.141   (avg error  0.38°F)
The true rule is F = 1.800 * C + 32.000.

PART C: GENERATIVE AI (learn patterns, then create)
Brand-new names the model generates:
  raya         (NEW, never seen)
  rakaya       (NEW, never seen)
  meaya        (NEW, never seen)
`}</Code>
      <p>Things to notice:</p>
      <ul>
        <li>
          In Part B nobody typed in 1.8 or 32. The model started at 0 and 0, and the numbers moved towards the right
          answer as it saw its own mistakes. It ends up at 32.14 instead of exactly 32 because the example data has a
          little noise in it, just like real measurements.
        </li>
        <li>
          In Part C some generated names sound plausible and some are odd (“kidemirayay”). It only looks one letter
          back. Real LLMs look at thousands of previous tokens, which is why they sound fluent.
        </li>
      </ul>

      <h3>Your turn (try these)</h3>
      <ol>
        <li>
          In Part B, change the data to a different rule, for example <code>fahrenheit = celsius * 3 - 7</code>. Does
          the model find the new rule without you changing the learning code?
        </li>
        <li>
          In Part C, replace <code>NAMES</code> with a list of city names, or Pokémon-style made-up words. What does it
          generate now?
        </li>
        <li>
          Classify these as AI-only, ML, DL or GenAI: a calculator, Netflix recommendations, Google Translate, a
          music-generating app.
        </li>
      </ol>

      <SectionHeading id="takeaways">Key takeaways</SectionHeading>
      <ul>
        <li>AI is the goal (intelligent behaviour). ML is one way to get there: learning from data.</li>
        <li>Deep learning is ML with many-layered neural networks that learn their own features.</li>
        <li>Generative AI is deep learning that creates new content. LLMs are generative AI.</li>
        <li>Traditional programming: rules + data → answers. ML: data + answers → rules.</li>
      </ul>

      <SectionHeading id="quiz">Quiz</SectionHeading>
      <p>Pick an answer to see the explanation. Aim for 6 / 6 before moving on.</p>
      <Quiz questions={quiz} />
    </>
  );
}
