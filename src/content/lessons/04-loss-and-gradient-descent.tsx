import { Callout, Code, SectionHeading, Steps } from "@/components/lesson-ui";
import { Quiz, type QuizQuestion } from "@/components/Quiz";

const quiz: QuizQuestion[] = [
  {
    question: "What is a loss function?",
    options: [
      "A function that deletes bad training examples",
      "A single number that measures how wrong the model’s predictions are; lower is better",
      "The part of the network that makes predictions",
      "A way to measure how fast the model runs",
    ],
    answer: 1,
    explanation:
      "The loss boils “how wrong are we, across all these examples?” down to one number. Training is nothing more than trying to make that number smaller.",
  },
  {
    question: "Mean squared error squares each error before averaging. Why square it?",
    options: [
      "To make the numbers smaller",
      "So that errors are always positive and big misses are punished much more than small ones",
      "Because computers can only add squares",
      "To turn the prediction into a probability",
    ],
    answer: 1,
    explanation:
      "A miss of −4 and a miss of +4 are equally bad, so squaring removes the sign. And a miss of 4 costs 16 while a miss of 1 costs 1, so the model cares most about fixing its worst mistakes.",
  },
  {
    question:
      "A model gives the correct answer a probability of 0.01 (it was confident in a wrong answer). What does cross-entropy loss do?",
    options: [
      "Gives a small loss, because the model was confident",
      "Gives zero loss, because probabilities don’t count",
      "Gives a large loss (−log 0.01 ≈ 4.6), punishing confident wrong answers hard",
      "Gives exactly the same loss as a probability of 0.9",
    ],
    answer: 2,
    explanation:
      "Cross-entropy is −log(probability of the correct answer). Near 1 it’s near 0; near 0 it shoots up. This is the loss LLMs are trained on, with the “correct answer” being the real next token.",
  },
  {
    question:
      "At the current weight, the gradient (slope of the loss) is +30. Which way should gradient descent move the weight?",
    options: [
      "Increase it, because the gradient is positive",
      "Decrease it, because a positive slope means the loss goes up as the weight goes up",
      "Leave it alone, because 30 is close enough",
      "Set it to 30",
    ],
    answer: 1,
    explanation:
      "The gradient points uphill. We want to go downhill, so we step in the opposite direction: new w = w − learning_rate × gradient. A positive gradient means w gets smaller.",
  },
  {
    question: "You train with a learning rate that is too large. What do you most likely see?",
    options: [
      "The loss goes down very slowly but steadily",
      "The loss bounces around or grows, because each step overshoots the bottom of the valley",
      "Training finishes perfectly in one step",
      "Nothing changes, because the learning rate doesn’t matter",
    ],
    answer: 1,
    explanation:
      "Too big a step jumps right over the minimum to the other side of the valley, often higher than where it started. In the exercise, learning_rate = 0.008 makes w swing from 0.5 to 2.9 to −0.55 and the loss explodes.",
  },
  {
    question: "How does a network with billions of weights get all its gradients?",
    options: [
      "It nudges each weight one at a time and measures the change in loss",
      "A human sets them by hand",
      "Backpropagation computes the gradient for every weight in one backward pass through the network",
      "It doesn’t need gradients; it guesses randomly",
    ],
    answer: 2,
    explanation:
      "Nudging each weight separately (as in Part B of the exercise) would need billions of extra forward passes per step. Backpropagation uses the chain rule to get all the slopes at once, for about the cost of one more forward pass.",
  },
];

export default function Lesson04() {
  return (
    <>
      <h1>Loss &amp; gradient descent</h1>
      <p>
        In the Training vs inference lesson you saw that training is a loop: forward pass, loss, backward pass, update.
        We waved our hands at the middle two steps and called them “measure the mistake, then fix it a little”. This
        lesson opens that box. By the end you’ll know <strong>how a model knows it’s wrong</strong>, and{" "}
        <strong>how it knows which way to change itself</strong>, without any heavy math.
      </p>

      <Callout title="The one-line version">
        <p>
          <strong>Loss</strong> is a single number that says how wrong the model is.
          <br />
          <strong>Gradient descent</strong> is repeatedly nudging every weight a little in the direction that makes that
          number smaller.
        </p>
      </Callout>

      <Callout kind="analogy" title="Analogy: walking down a hill in fog">
        <p>
          Imagine you’re on a hillside in thick fog and want to reach the lowest point of the valley. You can’t see the
          valley. All you can feel is the slope of the ground under your feet. So you take a small step downhill, feel
          the slope again, take another step, and repeat. Eventually you end up at the bottom.
        </p>
        <p>
          Your position is the model’s weights. Your height is the loss. The slope under your feet is the{" "}
          <strong>gradient</strong>. The size of each step is the <strong>learning rate</strong>.
        </p>
      </Callout>

      <SectionHeading id="loss">Loss: turning “how wrong?” into one number</SectionHeading>
      <p>
        A model makes predictions on many examples at once. Some are a bit off, some are way off. To improve, the model
        needs one score for the whole batch, so it can tell whether a change made things better or worse. That score is
        the <strong>loss</strong> (also called cost or error). The rule of every loss function is the same:{" "}
        <strong>perfect predictions give 0, and worse predictions give a bigger number.</strong>
      </p>
      <p>Which loss you use depends on what the model outputs. The two you’ll meet most:</p>

      <h3>Mean squared error (MSE): for predicting numbers</h3>
      <p>
        Used when the output is a number, like a price or a temperature. For each example, take the error (prediction
        minus truth), square it, then average over all examples.
      </p>
      <Code title="MSE on one bad guess (from the exercise)">{`
model: price = 1.0 * size        (true answer is about 1.5 * size)

size   truth   prediction   error   error²
   8    12.4          8.0    -4.4     19.4
  10    14.7         10.0    -4.7     22.1
  12    18.3         12.0    -6.3     39.7
  14    20.8         14.0    -6.8     46.2
  16    24.1         16.0    -8.1     65.6

MSE = average of error² = 38.60      (w = 1.5 gives 0.08)
`}</Code>
      <p>
        Squaring does two jobs. It makes every error positive (a miss of −4 is as bad as +4), and it punishes big misses
        far more than small ones (a miss of 8 costs 64, a miss of 1 costs only 1).
      </p>

      <h3>Cross-entropy: for picking from choices</h3>
      <p>
        Used when the model outputs probabilities over choices: spam or not spam, cat or dog, or which of 100,000 tokens
        comes next. It only looks at the probability the model gave to the <strong>correct</strong> answer, and the loss
        is <code>−log(that probability)</code>.
      </p>
      <table>
        <thead>
          <tr>
            <th>Probability given to the correct answer</th>
            <th>Loss</th>
            <th>Meaning</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>0.99</td>
            <td>0.01</td>
            <td>Confident and right: almost no penalty</td>
          </tr>
          <tr>
            <td>0.60</td>
            <td>0.51</td>
            <td>Leaning right, but unsure</td>
          </tr>
          <tr>
            <td>0.10</td>
            <td>2.30</td>
            <td>Mostly wrong</td>
          </tr>
          <tr>
            <td>0.01</td>
            <td>4.61</td>
            <td>Confident and wrong: big penalty</td>
          </tr>
        </tbody>
      </table>
      <Callout kind="idea" title="This is how LLMs are trained">
        <p>
          During pretraining, an LLM reads text and, at every position, gives a probability to every possible next
          token. The loss is cross-entropy on the token that actually came next. Push that loss down over trillions of
          tokens and you get a model that’s very good at predicting text (covered in the LLM section). When people say a
          model “has a lower loss”, this is the number they mean.
        </p>
      </Callout>

      <SectionHeading id="landscape">The loss landscape: a valley</SectionHeading>
      <p>
        For any choice of weights, you can compute the loss. So you can picture the loss as a surface over all possible
        weights: high where the model is bad, low where it’s good. With one weight it’s a simple curve:
      </p>
      <Code title="loss for different values of w">{`
w = 1.0   loss  38.60  ##############################
w = 1.2   loss  14.07  ##############
w = 1.4   loss   1.70  ##
w = 1.5   loss   0.08                    <- bottom of the valley
w = 1.6   loss   1.49  #
w = 1.8   loss  13.45  #############
w = 2.0   loss  37.56  ##############################
`}</Code>
      <p>
        Training means finding the bottom of this valley. With one weight you could just try every value. A real network
        has millions or billions of weights, so the “valley” lives in billions of dimensions and trying every
        combination is impossible. The model can’t see the whole landscape. It can only check the ground right where it
        stands.
      </p>

      <SectionHeading id="gradient">The gradient: which way is downhill?</SectionHeading>
      <p>Here’s the trick. Nudge the weight up by a tiny amount and see what happens to the loss:</p>
      <Code title="feeling the slope">{`
at w = 1.0           loss = 38.5980
at w = 1.001         loss = 38.4451
slope = (38.4451 - 38.5980) / 0.001 = -152.9
`}</Code>
      <p>
        That slope is the <strong>gradient</strong>. It tells you two things:
      </p>
      <ul>
        <li>
          <strong>Its sign says which direction is uphill.</strong> Negative means the loss goes down as the weight goes
          up, so increase the weight. Positive means decrease it.
        </li>
        <li>
          <strong>Its size says how steep it is.</strong> Far from the bottom the slope is steep (−152.9). Near the
          bottom it’s almost flat, so steps naturally get smaller as you arrive.
        </li>
      </ul>
      <p>
        A network has one gradient per weight: a whole list of slopes that together point uphill. Computing them by
        nudging every weight one at a time would be hopelessly slow. <strong>Backpropagation</strong> (the “backward
        pass” from the Training vs inference lesson) uses the chain rule from calculus to compute every gradient at
        once, in one pass backwards through the network. You don’t need to do that math yourself: libraries like PyTorch
        do it automatically.
      </p>

      <SectionHeading id="descent">Gradient descent: step, check, repeat</SectionHeading>
      <p>Put the pieces together and you get the algorithm that trains almost every neural network:</p>
      <Steps
        steps={[
          { label: "Start somewhere", detail: "Begin with random (or bad) weights." },
          { label: "Measure the loss", detail: "Run a forward pass on a batch of examples and compute the loss." },
          { label: "Get the gradient", detail: "Backpropagation gives the slope of the loss for every weight." },
          {
            label: "Step downhill",
            detail: "Move every weight a little against its gradient: w = w − learning_rate × gradient.",
          },
          { label: "Repeat", detail: "Go back to step 2 until the loss stops improving." },
        ]}
      />
      <Code title="10 steps of gradient descent (from the exercise)">{`
step  0   w = 0.5000   loss = 153.1180
step  1   w = 0.8050   loss =  74.2121
step  2   w = 1.0173   loss =  35.9888
step  4   w = 1.2680   loss =   8.5034
step  6   w = 1.3894   loss =   2.0537
step  8   w = 1.4482   loss =   0.5403
step 10   w = 1.4767   loss =   0.1851
`}</Code>
      <p>
        Notice the steps start big (0.5 → 0.8) and get smaller as the valley flattens (1.46 → 1.48). Nobody told the
        model to slow down. The gradient shrinks near the bottom, so the steps do too.
      </p>

      <Callout kind="tip" title="Why the minus sign?">
        <p>
          The gradient points <em>uphill</em> (towards higher loss). We want to go <em>downhill</em>, so we subtract it.
          That’s the whole reason it’s called gradient <strong>descent</strong>.
        </p>
      </Callout>

      <SectionHeading id="learning-rate">The learning rate: how big a step?</SectionHeading>
      <p>
        The <strong>learning rate</strong> is a number you choose before training (a <em>hyperparameter</em>). It scales
        every step. Get it wrong and training fails, even with perfect data:
      </p>
      <table>
        <thead>
          <tr>
            <th>Learning rate</th>
            <th>What w does (from 0.5)</th>
            <th>Result after 10 steps</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>0.0001 (too small)</td>
            <td>0.50 → 0.53 → 0.56 → 0.59 …</td>
            <td>Loss 82.6: barely moved</td>
          </tr>
          <tr>
            <td>0.001 (just right)</td>
            <td>0.50 → 0.81 → 1.02 → 1.17 …</td>
            <td>Loss 0.19: nearly at the bottom</td>
          </tr>
          <tr>
            <td>0.006 (a bit big)</td>
            <td>0.50 → 2.33 → 0.82 → 2.06 …</td>
            <td>Loss 3.26: zig-zagging across the valley</td>
          </tr>
          <tr>
            <td>0.008 (too big)</td>
            <td>0.50 → 2.94 → −0.55 → 4.45 …</td>
            <td>Diverged: the loss exploded</td>
          </tr>
        </tbody>
      </table>
      <Callout kind="warning" title="When the loss goes up, suspect the learning rate">
        <p>
          If you train a model and the loss gets bigger, bounces wildly, or turns into <code>nan</code> (“not a
          number”), the first thing to try is a smaller learning rate. If the loss falls painfully slowly, try a bigger
          one.
        </p>
      </Callout>

      <SectionHeading id="real-world">How this works in real training</SectionHeading>
      <ul>
        <li>
          <strong>Mini-batches (stochastic gradient descent).</strong> Computing the loss over the entire dataset for
          every single step is too slow. Instead, each step uses a small random batch (say 32 to a few thousand
          examples). The gradient is a bit noisy, but you get many more steps for the same compute, and it works very
          well.
        </li>
        <li>
          <strong>Smarter optimizers.</strong> Plain gradient descent uses the same step rule for every weight.
          Optimizers like <strong>Adam</strong> (and its variant AdamW, used for most LLMs) keep a running memory of
          past gradients to smooth out the zig-zags and give each weight its own effective step size. It’s still
          gradient descent at heart.
        </li>
        <li>
          <strong>Learning-rate schedules.</strong> Big models usually “warm up” with a tiny learning rate, then slowly
          lower it over training: big steps early to make progress, small steps late to settle into the valley.
        </li>
        <li>
          <strong>Not one valley but a mountain range.</strong> With billions of weights, the landscape has many dips,
          flat plateaus and ridges. Gradient descent won’t find the single best point, but in practice it finds points
          that are good enough, which is why it works at all.
        </li>
      </ul>

      <Callout kind="idea" title="Low training loss isn’t the goal by itself">
        <p>
          A model can drive its loss on the training data close to zero by memorising it, and then do badly on new data.
          Watching the loss on data the model has <em>not</em> trained on is how you catch that. That’s the overfitting
          topic in Machine learning fundamentals, together with train / validation / test splits.
        </p>
      </Callout>

      <SectionHeading id="hands-on">Hands-on: watch a model learn, one step at a time</SectionHeading>
      <p>
        The exercise is{" "}
        <a href="https://github.com/OmprakashKadur/ai-native-course/blob/main/exercises/04_loss_and_gradient_descent.py">
          <code>exercises/04_loss_and_gradient_descent.py</code>
        </a>{" "}
        in the course repo (one file, only needs numpy). The model is as small as a model can be: predict a pizza’s
        price from its size with <strong>one weight</strong>, <code>price = w × size</code>. The true answer is about{" "}
        <code>w = 1.5</code>, but the model starts from a bad guess and has to find it.
      </p>

      <Code title="terminal">{`
cd exercises
pip install numpy            # if you don't have it yet

python3 04_loss_and_gradient_descent.py
`}</Code>

      <p>It runs in four parts:</p>
      <ul>
        <li>
          <strong>Part A, loss.</strong> Computes MSE for a bad guess by hand, row by row, and prints a cross-entropy
          table.
        </li>
        <li>
          <strong>Part B, the nudge.</strong> Draws the loss valley, then finds the gradient by nudging <code>w</code>{" "}
          and watching the loss change.
        </li>
        <li>
          <strong>Part C, descent.</strong> Runs 10 steps of gradient descent and prints <code>w</code> and the loss at
          each one.
        </li>
        <li>
          <strong>Part D, learning rate.</strong> Repeats the descent with four learning rates, from too small to too
          big.
        </li>
      </ul>

      <h3>The heart of the code</h3>
      <Code title="the whole training algorithm">{`
def mse(w):
    predictions = w * SIZES
    return np.mean((predictions - PRICES) ** 2)        # the loss

def gradient(w):
    return np.mean(2 * (w * SIZES - PRICES) * SIZES)   # slope of the loss

for step in range(10):
    w = w - learning_rate * gradient(w)                # step downhill
`}</Code>
      <p>
        That last line is the same update you saw in the Training vs inference lesson’s training loop (
        <code>{`params["W1"] -= LEARNING_RATE * dW1`}</code>
        ). A network with billions of weights runs exactly this line for every weight, every step. The only difference
        is that backpropagation produces the gradients.
      </p>

      <h3>Your turn (try these)</h3>
      <ol>
        <li>
          In Part C, start from <code>w = 3.0</code> instead of <code>0.5</code>. Does the gradient have the opposite
          sign? Does it still reach about 1.5?
        </li>
        <li>
          Find the largest learning rate that still converges. (Hint: try values between <code>0.006</code> and{" "}
          <code>0.008</code>.)
        </li>
        <li>
          Change the prices so each inch costs $2 (for example <code>PRICES = 2 * SIZES</code>). Run Part C again. Where
          does <code>w</code> end up?
        </li>
        <li>
          In Part B, compare the nudge slope with the exact <code>gradient(w)</code> at the same point. How close are
          they? Try a bigger nudge like <code>0.5</code>.
        </li>
      </ol>

      <SectionHeading id="takeaways">Key takeaways</SectionHeading>
      <ul>
        <li>Loss is one number for “how wrong is the model?”. Training is just making it smaller.</li>
        <li>
          MSE is the usual loss for predicting numbers; cross-entropy is the usual loss for picking from choices (and
          for LLMs).
        </li>
        <li>The gradient is the slope of the loss for each weight. It points uphill, so we step the opposite way.</li>
        <li>
          Gradient descent: compute loss, get gradients (backprop), update w = w − learning_rate × gradient, repeat.
        </li>
        <li>The learning rate sets the step size: too small is slow, too big overshoots and can blow up.</li>
      </ul>

      <SectionHeading id="quiz">Quiz</SectionHeading>
      <p>Pick an answer to see the explanation. Aim for 6 / 6 before moving on.</p>
      <Quiz questions={quiz} />
    </>
  );
}
