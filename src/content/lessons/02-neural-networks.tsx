import { Callout, Code, SectionHeading, Steps } from "@/components/lesson-ui";
import { Quiz, type QuizQuestion } from "@/components/Quiz";

const EXERCISE_URL = "https://github.com/OmprakashKadur/ai-native-course/blob/main/exercises/02_neural_networks.py";

const quiz: QuizQuestion[] = [
  {
    question: "What does a single artificial neuron compute?",
    options: [
      "A random number",
      "A weighted sum of its inputs plus a bias, passed through an activation function",
      "The average of its inputs",
      "Whatever the previous neuron tells it to",
    ],
    answer: 1,
    explanation:
      "output = activation(w₁x₁ + w₂x₂ + … + b). Every neuron in every network, including LLMs, is this same small formula.",
  },
  {
    question: "In a neural network, what are the “parameters”?",
    options: ["The inputs you feed in", "The weights and biases", "The number of layers", "The activation functions"],
    answer: 1,
    explanation:
      "Weights and biases are the numbers the network can change. Everything a network “knows” is stored in them. The number of layers and the activation choice are design decisions (hyperparameters), not parameters.",
  },
  {
    question: "Why do neural networks need activation functions like ReLU or sigmoid?",
    options: [
      "To make the network run faster",
      "Without them, stacking layers only ever produces a straight-line (linear) function, so the network can’t learn curved patterns",
      "To store the training data",
      "They are only needed in the output layer",
    ],
    answer: 1,
    explanation:
      "A linear function of a linear function is still linear, so ten layers without activations are no better than one. The non-linear bend is what gives depth its power.",
  },
  {
    question: "In the exercise, why couldn’t a single neuron solve XOR, even after trying 15,625 weight settings?",
    options: [
      "It didn’t try enough settings",
      "XOR needs a bigger learning rate",
      "One neuron can only separate inputs with one straight line, and XOR’s outputs can’t be split by one line",
      "The step activation function is broken",
    ],
    answer: 2,
    explanation:
      "Put the 4 XOR points on a grid: the two 1s sit on opposite corners. No single line separates them from the two 0s. Two layers can: the hidden layer computes OR and AND, and the output combines them.",
  },
  {
    question: "What is the “forward pass”?",
    options: [
      "Adjusting the weights to reduce errors",
      "Feeding an input through the layers, one after another, to get an output",
      "Saving the model to a file",
      "Removing neurons that aren’t used",
    ],
    answer: 1,
    explanation:
      "Input → layer 1 → layer 2 → … → output. Adjusting weights is the backward pass, which is part of training (see the Training vs inference lesson).",
  },
  {
    question: "A network has layers of size [784, 128, 10] (fully connected). How many parameters does it have?",
    options: ["922", "101,770", "100,352", "1,280"],
    answer: 1,
    explanation:
      "Layer 1: 784 × 128 weights + 128 biases = 100,480. Layer 2: 128 × 10 + 10 = 1,290. Total 101,770. Each layer has (inputs × outputs) weights plus one bias per output neuron.",
  },
];

export default function Lesson02() {
  return (
    <>
      <h1>Neural networks</h1>
      <p>
        Neural networks are the engine of deep learning and every modern AI model, from image recognisers to ChatGPT and
        Claude. They sound mysterious, but they are built from one tiny, simple piece repeated many times. In this
        lesson you’ll build that piece, combine pieces into layers, and see why depth matters, all with weights you set
        by hand.
      </p>

      <Callout title="The one-line version">
        <p>
          A neural network is a big function made of simple <strong>neurons</strong>. Each neuron multiplies its inputs
          by <strong>weights</strong>, adds a <strong>bias</strong>, and passes the result through an{" "}
          <strong>activation function</strong>. Stack neurons into <strong>layers</strong> and the network can represent
          very complex patterns.
        </p>
      </Callout>

      <SectionHeading id="neuron">One neuron</SectionHeading>
      <p>
        An artificial neuron is loosely inspired by brain cells, but it’s really just a small formula. It takes some
        numbers in and gives one number out:
      </p>
      <Code title="one neuron">{`
z      = w1*x1 + w2*x2 + ... + b      # weighted sum + bias
output = activation(z)                # squash / bend it
`}</Code>
      <ul>
        <li>
          <strong>Inputs (x):</strong> the numbers coming in, like pixel brightness or hours studied.
        </li>
        <li>
          <strong>Weights (w):</strong> how much each input matters. A large positive weight means “this input pushes
          the output up a lot”, a negative weight pushes it down, and near zero means “ignore it”.
        </li>
        <li>
          <strong>Bias (b):</strong> the neuron’s starting tendency, before looking at any input. It shifts where the
          neuron “switches on”.
        </li>
        <li>
          <strong>Activation function:</strong> a non-linear function applied to the sum (see below).
        </li>
      </ul>

      <Callout kind="analogy" title="Analogy: deciding whether to go for a run">
        <p>
          Inputs: is it sunny (1 or 0), how tired are you (0 to 10). Weights: sun matters +3, tiredness matters −0.5.
          Bias: +1 because you generally like running. If the total is above 0, you go. Change the weights and you get a
          different person with different habits. A trained network is the set of weights that makes the right
          decisions.
        </p>
      </Callout>

      <SectionHeading id="activation">Activation functions</SectionHeading>
      <p>The activation function bends the straight-line sum into something non-linear. Common choices:</p>
      <table>
        <thead>
          <tr>
            <th>Function</th>
            <th>What it does</th>
            <th>Where you see it</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <strong>Step</strong>
            </td>
            <td>0 if z ≤ 0, else 1. A hard on/off switch.</td>
            <td>The original 1950s perceptron. Too abrupt to train with modern methods.</td>
          </tr>
          <tr>
            <td>
              <strong>Sigmoid</strong>
            </td>
            <td>Smoothly squashes any number into 0 to 1.</td>
            <td>Output layer when you want a probability (yes/no).</td>
          </tr>
          <tr>
            <td>
              <strong>Tanh</strong>
            </td>
            <td>Like sigmoid but from −1 to 1.</td>
            <td>Hidden layers in smaller networks (the Training vs inference exercise uses it).</td>
          </tr>
          <tr>
            <td>
              <strong>ReLU</strong>
            </td>
            <td>0 for negatives, unchanged for positives: max(0, z).</td>
            <td>The default for hidden layers in most modern deep networks. Simple and fast.</td>
          </tr>
        </tbody>
      </table>
      <Callout kind="tip" title="Why the bend matters">
        <p>
          Without activations, a layer is just multiplication and addition, which draws straight lines. Stack ten
          straight-line layers and you still only get a straight line. The bend is what lets many layers combine into
          curves, circles and the shape of a face.
        </p>
      </Callout>

      <SectionHeading id="layers">Layers and the forward pass</SectionHeading>
      <p>Neurons are arranged in layers. Each neuron in a layer receives every output from the layer before:</p>
      <Steps
        steps={[
          {
            label: "Input layer",
            detail:
              "Not real neurons, just the raw numbers coming in (for example 784 pixel values for a 28×28 image).",
          },
          {
            label: "Hidden layers",
            detail:
              "Where the work happens. Each layer turns the previous layer’s outputs into new, more useful features. “Deep” learning means many hidden layers.",
          },
          {
            label: "Output layer",
            detail:
              "The final answer: one probability, 10 scores for 10 digit classes, or a score for each possible next word.",
          },
        ]}
      />
      <p>
        Running an input through all the layers, in order, to get an output is called the <strong>forward pass</strong>.
        With many inputs at once, each layer is just a matrix multiplication, which is why GPUs (built for matrix maths)
        are so good at neural networks:
      </p>
      <Code title="a two-layer forward pass in numpy">{`
h = activation(x @ W1 + b1)     # hidden layer
y = activation(h @ W2 + b2)     # output layer
`}</Code>

      <SectionHeading id="why-deep">Why depth matters: the XOR problem</SectionHeading>
      <p>
        XOR (“exclusive or”) outputs 1 when its two inputs are <em>different</em>: (0,1) → 1 and (1,0) → 1, but (0,0) →
        0 and (1,1) → 0. It looks trivial, but in 1969 it was famously shown that a single neuron{" "}
        <strong>cannot</strong> learn it. A single neuron can only split its inputs with one straight line, and the two
        “1” cases sit on opposite corners.
      </p>
      <p>
        Add a hidden layer and it becomes easy. One hidden neuron computes OR, another computes AND, and the output
        neuron combines them into “OR but not AND”, which is XOR. That’s the core idea of deep learning:{" "}
        <strong>each layer builds new features out of the previous layer’s features</strong>. In an image network, early
        layers detect edges, middle layers detect shapes, and later layers detect whole objects.
      </p>

      <SectionHeading id="parameters">Parameters: what a network “knows”</SectionHeading>
      <p>
        All the weights and biases together are the network’s <strong>parameters</strong>. They are the only thing that
        changes when a network learns, so everything a model knows lives in them. For a fully connected layer:
      </p>
      <Code title="parameters in one layer">{`
parameters = (inputs × outputs) weights + outputs biases
`}</Code>
      <table>
        <thead>
          <tr>
            <th>Network</th>
            <th>Parameters</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>XOR network [2, 2, 1]</td>
            <td>9</td>
          </tr>
          <tr>
            <td>Small handwritten-digit recogniser [784, 128, 64, 10]</td>
            <td>109,386</td>
          </tr>
          <tr>
            <td>Large language models</td>
            <td>Billions to trillions</td>
          </tr>
        </tbody>
      </table>
      <p>
        Nobody sets billions of weights by hand. In this lesson you’ll set 9 of them yourself to see what they do. The
        Training vs inference lesson shows how a network <strong>finds its own weights</strong> from examples
        (training), and what happens when you then use it (inference).
      </p>

      <SectionHeading id="hands-on">Hands-on: build a network by hand</SectionHeading>
      <p>
        The exercise{" "}
        <a href={EXERCISE_URL}>
          <code>exercises/02_neural_networks.py</code>
        </a>{" "}
        walks through everything above in six short parts:
      </p>
      <ul>
        <li>
          <strong>A:</strong> one neuron, with every step of the maths printed out.
        </li>
        <li>
          <strong>B:</strong> step, sigmoid, tanh and ReLU side by side.
        </li>
        <li>
          <strong>C:</strong> the same neuron computing AND or OR, just by changing its weights and bias.
        </li>
        <li>
          <strong>D:</strong> trying 15,625 weight settings to make one neuron do XOR, and failing.
        </li>
        <li>
          <strong>E:</strong> a two-layer network that solves XOR, showing the hidden layer’s values.
        </li>
        <li>
          <strong>F:</strong> counting parameters in networks of different sizes.
        </li>
      </ul>
      <Code title="terminal">{`
cd exercises
python3 02_neural_networks.py
`}</Code>

      <h3>What you should see</h3>
      <Code title="output (shortened)">{`
PART A: ONE NEURON
weighted sum z = 2.0*0.6 + 3.0*-0.4 + 0.5 = 0.50
after sigmoid activation: 0.622

PART D: THE XOR PROBLEM (output 1 when inputs DIFFER)
Tried 15,625 different (w1, w2, b) settings for ONE neuron.
Best it ever got: 3 out of 4 XOR cases right.

PART E: TWO LAYERS SOLVE XOR (forward pass, step by step)
  input [0 0] -> hidden [0 0] -> output 0
  input [0 1] -> hidden [1 0] -> output 1
  input [1 0] -> hidden [1 0] -> output 1
  input [1 1] -> hidden [1 1] -> output 0
`}</Code>
      <p>Things to notice:</p>
      <ul>
        <li>
          In Part C, AND and OR are the <em>same neuron</em>. Only the bias changed (−1.5 vs −0.5). Behaviour lives in
          the numbers.
        </li>
        <li>
          In Part E, look at the hidden values: [1 0] means “OR is on, AND is off”. The hidden layer has turned the
          inputs into new features that make the final decision easy.
        </li>
      </ul>

      <h3>Your turn (try these)</h3>
      <ol>
        <li>
          In Part C, find weights and a bias that make a NAND gate (output 0 only when both inputs are 1). Hint: flip
          the signs.
        </li>
        <li>
          In Part E, replace <code>step</code> with <code>sigmoid</code> in the two layers. The outputs become decimals.
          Are they still on the right side of 0.5?
        </li>
        <li>
          In Part F, add the network <code>[2, 8, 1]</code> from the Training vs inference lesson and a bigger one like{" "}
          <code>[1000, 1000, 1000, 1000]</code>. How fast does the count grow?
        </li>
      </ol>

      <SectionHeading id="takeaways">Key takeaways</SectionHeading>
      <ul>
        <li>A neuron = weighted sum of inputs + bias, through an activation function.</li>
        <li>Activations add the non-linear bend; without them, depth is useless.</li>
        <li>
          Layers build features on top of features. That’s why deep networks can solve what one neuron can’t (XOR).
        </li>
        <li>Weights and biases are the parameters, and everything the network knows is stored in them.</li>
        <li>The forward pass runs an input through the layers to produce an output.</li>
      </ul>

      <SectionHeading id="quiz">Quiz</SectionHeading>
      <p>Pick an answer to see the explanation. Aim for 6 / 6 before moving on.</p>
      <Quiz questions={quiz} />
    </>
  );
}
