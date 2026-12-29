import { Callout, Code, SectionHeading, Steps } from "@/components/lesson-ui";
import { Quiz, type QuizQuestion } from "@/components/Quiz";

const quiz: QuizQuestion[] = [
  {
    question: "What does a language model actually output at each step?",
    options: [
      "The next word, already chosen",
      "A score (logit) for every token in its vocabulary; a sampler then picks one token",
      "A full sentence",
      "The temperature to use next",
    ],
    answer: 1,
    explanation:
      "The model produces a vector of logits, one per token. Softmax turns them into probabilities, and the sampling settings decide how one token is picked from them.",
  },
  {
    question: "You lower the temperature from 1.0 to 0.2. What happens?",
    options: [
      "The answers get longer",
      "The model gets more knowledge",
      "The distribution gets sharper: the most likely tokens get even more probability, so output is more focused and repetitive",
      "Rare tokens become more likely",
    ],
    answer: 2,
    explanation:
      "Temperature divides the logits before softmax. Dividing by a small number stretches the gaps between scores, so the top token dominates. Temperature 0 is greedy decoding.",
  },
  {
    question: "Why is top-p (nucleus sampling) often preferred over top-k?",
    options: [
      "It is faster to compute",
      "The number of tokens it keeps adapts to the model’s confidence: few when it is sure, more when many words fit",
      "It never removes any tokens",
      "It makes output fully deterministic",
    ],
    answer: 1,
    explanation:
      "Top-k always keeps exactly k tokens. Top-p keeps the smallest set whose probabilities add up to p, so the set shrinks when one token is very likely and grows when the distribution is flat.",
  },
  {
    question: "You need an LLM to extract fields from invoices into JSON. Which setting fits best?",
    options: [
      "Low temperature (0 to 0.3), because you want the most likely, consistent answer",
      "Temperature 1.5 for variety",
      "top_k = 1000",
      "It doesn’t matter for extraction",
    ],
    answer: 0,
    explanation:
      "Extraction, classification and code want the most likely answer, so use a low temperature. Higher temperatures suit brainstorming and creative writing.",
  },
  {
    question:
      "Your test calls the API twice with temperature 0 and compares the text exactly. It fails now and then. Why?",
    options: [
      "Temperature 0 is secretly 1",
      "The API is broken",
      "The context window is too small",
      "Even at temperature 0, hosted models can vary slightly between calls (batching, floating-point maths, model updates), so exact-text tests are fragile",
    ],
    answer: 3,
    explanation:
      "Temperature 0 makes the choice greedy, but the logits themselves can differ slightly between runs. Test the structure or meaning of the output (valid JSON, right fields, an eval) instead of the exact text.",
  },
  {
    question: "Without top-p or top-k, why does a high temperature sometimes produce nonsense?",
    options: [
      "It flattens the distribution, so the long tail of unlikely tokens (each tiny, but thousands of them) gets picked much more often",
      "It removes the system prompt",
      "It shortens the context window",
      "It changes the model’s weights",
    ],
    answer: 0,
    explanation:
      "A vocabulary has around 100,000 tokens. Each odd one is unlikely, but together, after flattening, they add up. Top-p cuts that tail off, which is why it’s usually combined with temperature.",
  },
];

export default function Lesson08() {
  return (
    <>
      <h1>Sampling: temperature, top-p, top-k</h1>
      <p>
        Ask the same question twice and you can get two different answers. That isn’t the model changing its mind: it’s{" "}
        <strong>sampling</strong>. A model never outputs a word. It outputs a score for every token it knows, and a
        small piece of code picks one. Temperature, top-p and top-k are the knobs on that code, and they’re among the
        first parameters you’ll set in any LLM API call.
      </p>

      <Callout title="The one-line version">
        <p>
          The model gives <strong>probabilities</strong> for the next token. <strong>Temperature</strong> makes them
          sharper or flatter, <strong>top-k</strong> and <strong>top-p</strong> cut off the unlikely tail, and then one
          token is <strong>drawn at random</strong>. Repeat for every token.
        </p>
      </Callout>

      <Callout kind="analogy" title="Analogy: picking a restaurant">
        <p>
          You have a ranked list of restaurants. <strong>Greedy</strong> always goes to number one. A low{" "}
          <strong>temperature</strong> means you nearly always pick the top few; a high one means you’re happy to try
          anything. <strong>Top-k</strong> says “only consider the top 5”. <strong>Top-p</strong> says “only consider
          the places that together make up 90% of my liking”: if one place is far better, that might be a single
          restaurant; if they’re all similar, it might be ten.
        </p>
      </Callout>

      <SectionHeading id="logits">From logits to one token</SectionHeading>
      <p>
        From the Tokenization lesson you know the model reads token ids. At each step it returns a{" "}
        <strong>logit</strong>, a raw score, for every token in the vocabulary (often about 100,000 of them). The{" "}
        <strong>softmax</strong> function turns those scores into probabilities that add up to 1:
      </p>
      <Code title="softmax">{`
p_i = exp(logit_i) / sum_j exp(logit_j)
`}</Code>
      <Code title='next token after "The weather today is" (toy numbers from the exercise)'>{`
sunny    0.303 ████████████
cloudy   0.225 █████████
nice     0.166 ███████
cold     0.101 ████
...
purple   0.005
banana   0.001
`}</Code>
      <p>
        <strong>Greedy decoding</strong> always takes the top token. It’s predictable but bland, and it can get stuck in
        loops (“the cat sat on the cat sat on the…”). <strong>Sampling</strong> draws a token in proportion to its
        probability: “sunny” about 30% of the time, “cloudy” about 22%. That variety is what makes text sound natural,
        and it’s why the same prompt gives different answers.
      </p>

      <SectionHeading id="temperature">Temperature</SectionHeading>
      <p>
        Temperature <code>T</code> divides every logit before softmax: <code>softmax(logits / T)</code>.
      </p>
      <ul>
        <li>
          <strong>T &lt; 1</strong> stretches the gaps between scores: the likely tokens get even more likely. Output is
          focused, consistent, sometimes repetitive.
        </li>
        <li>
          <strong>T = 1</strong> uses the model’s probabilities as they are.
        </li>
        <li>
          <strong>T &gt; 1</strong> squeezes the gaps: unlikely tokens get a real chance. Output is more varied, then
          more random, and eventually nonsense.
        </li>
        <li>
          <strong>T = 0</strong> is treated as greedy: always the top token.
        </li>
      </ul>
      <Code title="probability of the top token and of “purple” at different temperatures">{`
T = 0.2   sunny 0.78   purple 0.000
T = 0.7   sunny 0.38   purple 0.001
T = 1.0   sunny 0.30   purple 0.005
T = 1.5   sunny 0.24   purple 0.015
`}</Code>
      <Callout kind="warning" title="Temperature is not a creativity or accuracy dial">
        <p>
          A low temperature doesn’t make the model know more; it just picks its favourite answer more often. If that
          favourite is wrong, you get the same wrong answer every time. A high temperature doesn’t add ideas the model
          doesn’t have; it samples further down the list.
        </p>
      </Callout>

      <SectionHeading id="top-k">Top-k</SectionHeading>
      <p>
        Keep only the <code>k</code> most likely tokens, set the rest to probability 0, and renormalise. With{" "}
        <code>k = 3</code>, our example can only say sunny, cloudy or nice. It removes the weird tail, but{" "}
        <code>k</code> is fixed: when the model is very sure, even 3 options may be too many; when lots of words fit, 3
        may be too few.
      </p>

      <SectionHeading id="top-p">Top-p (nucleus sampling)</SectionHeading>
      <p>
        Sort the tokens by probability and keep the smallest set whose probabilities add up to at least <code>p</code>,
        then renormalise. That set is called the <strong>nucleus</strong>.
      </p>
      <Code title="top_p = 0.9 keeps a different number of tokens depending on confidence">{`
flat distribution:      sunny cloudy nice cold rainy warm   → 6 tokens kept
confident distribution: sunny                               → 1 token kept
`}</Code>
      <p>
        Because the nucleus grows and shrinks with the model’s confidence, top-p is the more common knob. Values around
        0.9 to 0.95 are typical. You’ll also see <strong>min-p</strong> in some open-source tools: keep tokens whose
        probability is at least a fraction of the top token’s. It’s another way to cut the tail adaptively.
      </p>

      <SectionHeading id="pipeline">The full pipeline</SectionHeading>
      <Steps
        steps={[
          { label: "Model", detail: "Produce logits for every token in the vocabulary." },
          { label: "Temperature", detail: "Divide the logits by T (sharper or flatter)." },
          { label: "Top-k", detail: "Optionally keep only the k highest." },
          { label: "Top-p", detail: "Optionally keep only the nucleus covering p of the probability." },
          { label: "Draw", detail: "Softmax what’s left and pick one token at random." },
          { label: "Repeat", detail: "Append the token and run the model again for the next one." },
        ]}
      />
      <p>
        The exact order and details differ a little between libraries, but this is the usual shape. Other settings you
        may meet: <strong>max tokens</strong> (a hard length limit), <strong>stop sequences</strong> (stop when a string
        appears), and <strong>frequency / presence penalties</strong> (lower the scores of tokens already used, to
        reduce repetition).
      </p>

      <SectionHeading id="choosing">Choosing settings in practice</SectionHeading>
      <table>
        <thead>
          <tr>
            <th>Task</th>
            <th>Starting point</th>
            <th>Why</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Extraction, classification, JSON, code</td>
            <td>Temperature 0 to 0.3</td>
            <td>You want the most likely, consistent answer</td>
          </tr>
          <tr>
            <td>Chat assistant, summaries</td>
            <td>The provider’s default (often around 0.7 to 1)</td>
            <td>Natural wording without wandering</td>
          </tr>
          <tr>
            <td>Brainstorming, creative writing, many variants</td>
            <td>Temperature 0.9 to 1.2, with top-p about 0.95</td>
            <td>More variety, with the nonsense tail cut off</td>
          </tr>
        </tbody>
      </table>
      <ul>
        <li>
          <strong>Change one knob at a time.</strong> Most guides suggest tuning temperature <em>or</em> top-p, not both
          at once.
        </li>
        <li>
          <strong>Check the provider’s docs.</strong> Ranges and defaults differ between APIs, some models (for example
          many reasoning models) fix or ignore these settings, and some reject certain combinations.
        </li>
        <li>
          <strong>Don’t test for exact text.</strong> Even at temperature 0, hosted models can vary slightly between
          calls. Test structure and meaning instead (valid JSON, correct fields, an eval score).
        </li>
        <li>
          <strong>Use variety on purpose.</strong> Sampling several answers at a higher temperature and then picking or
          voting (self-consistency) can beat a single greedy answer on hard questions.
        </li>
      </ul>
      <Code title="setting it in an API call (Python, Anthropic SDK; other SDKs look similar)">{`
from anthropic import Anthropic

client = Anthropic()
reply = client.messages.create(
    model="claude-sonnet-...",       # pick a current model name from the docs
    max_tokens=300,
    temperature=0.2,                 # low: we want a consistent extraction
    messages=[{"role": "user", "content": "Extract the invoice total as JSON: ..."}],
)
print(reply.content[0].text)
`}</Code>

      <SectionHeading id="hands-on">Hands-on: build the sampler</SectionHeading>
      <p>
        In{" "}
        <a href="https://github.com/OmprakashKadur/ai-native-course/blob/main/exercises/08_sampling_temperature_top_p_top_k.py">
          <code>exercises/08_sampling_temperature_top_p_top_k.py</code>
        </a>{" "}
        (numpy only) you write softmax, temperature, top-k and top-p yourself, plug them into a tiny story model, and
        sample thousands of times to see what each setting does.
      </p>
      <Code title="terminal">{`
cd exercises
python3 08_sampling_temperature_top_p_top_k.py
`}</Code>
      <Code title="output (shortened)">{`
greedy (T = 0)
  the cat sat on the cat sat on the cat sat on the cat
  the cat sat on the cat sat on the cat sat on the cat

T = 0.7, top_p = 0.9
  the robot beeped .
  the cat slept and the cat sat on the dog ran to the dog

T = 2.5 (too hot)
  the robot sang .
  our robot sang and the robot beeped .

how often each word followed "The weather today is" in 10,000 samples:
              T = 0.7, top_p = 0.9    T = 1.0    T = 2.5
  sunny                      0.411      0.288      0.186
  warm                       0.000      0.066      0.102
  purple                     0.000      0.004      0.035
  banana                     0.000      0.001      0.019
`}</Code>
      <p>
        Greedy repeats itself word for word. The moderate setting varies but stays sensible, and with top-p 0.9 “purple”
        and “banana” can never appear. At 2.5 the rare word “sang” shows up all the time, and about 1 in 20 weather
        reports would be purple or banana.
      </p>

      <Callout kind="idea" title="Try these">
        <ol>
          <li>
            In Part E, add a setting with <code>temperature=1.0, top_k=2</code>. Does it still loop like greedy? Why
            not?
          </li>
          <li>
            Run the 10,000-sample count with <code>top_p=0.5</code>. How many weather words survive?
          </li>
          <li>Change the seed in Part F from 42 to your own number. Is the text still the same on both runs?</li>
        </ol>
      </Callout>

      <SectionHeading id="takeaways">Key takeaways</SectionHeading>
      <ul>
        <li>The model outputs logits for every token; softmax turns them into probabilities.</li>
        <li>Greedy always takes the top token: consistent, but bland and prone to loops.</li>
        <li>Temperature divides the logits: low = focused, high = varied, then random. 0 = greedy.</li>
        <li>Top-k keeps a fixed number of tokens; top-p keeps a confidence-sized nucleus.</li>
        <li>Low temperature for extraction and code, defaults for chat, higher for brainstorming.</li>
        <li>Outputs vary even at temperature 0 on hosted APIs: test meaning and structure, not exact text.</li>
      </ul>

      <SectionHeading id="quiz">Quiz</SectionHeading>
      <Quiz questions={quiz} />
    </>
  );
}
