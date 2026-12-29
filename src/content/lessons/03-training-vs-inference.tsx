import { Callout, Code, SectionHeading, Steps } from "@/components/lesson-ui";
import { Quiz, type QuizQuestion } from "@/components/Quiz";

const quiz: QuizQuestion[] = [
  {
    question: "During inference, what happens to the model’s weights?",
    options: [
      "They are updated a little after every prediction",
      "They stay exactly the same; they are only read",
      "They are reset to random values",
      "They are updated only if the prediction was wrong",
    ],
    answer: 1,
    explanation:
      "Inference only runs the forward pass using frozen weights. Nothing is learned. In the exercise, the script checks this and prints “Weights changed during inference? No”.",
  },
  {
    question: "Which of these steps happens in training but NOT in inference?",
    options: [
      "The forward pass",
      "Loading the weights",
      "Computing the loss and gradients (backpropagation)",
      "Producing an output",
    ],
    answer: 2,
    explanation:
      "Both phases run the forward pass and produce outputs. Only training compares the output to a correct label (loss), computes gradients, and updates weights.",
  },
  {
    question:
      "You chat with an AI assistant and tell it your name. Later in the same chat it uses your name. What happened?",
    options: [
      "The model was retrained on your message",
      "Your message changed the model’s weights a tiny bit",
      "Your name is in the conversation text the model reads on every turn; the weights did not change",
      "The model memorised you permanently",
    ],
    answer: 2,
    explanation:
      "Each reply is a fresh inference over the whole conversation so far (the context). Using information from the context is not training. Start a new chat without memory features and it won’t know your name.",
  },
  {
    question: "Why does training need labelled data (inputs + correct answers) but inference doesn’t?",
    options: [
      "Labels make the forward pass faster",
      "Training must measure how wrong the model is, which needs the right answer; inference is the model producing the answer",
      "Inference uses labels too, just hidden ones",
      "Labels are only needed for image models",
    ],
    answer: 1,
    explanation:
      "Loss = how far the prediction is from the correct answer. No correct answer, no loss, no gradient, no learning. At inference time, the whole point is that you don’t know the answer yet.",
  },
  {
    question: "Which statement about cost is most accurate for a popular AI product?",
    options: [
      "Training is expensive once; inference is cheap per request but runs so often that its total cost can be very large",
      "Inference is always more expensive than training per request",
      "Training is free once you have the data",
      "Inference costs nothing because the weights are already learned",
    ],
    answer: 0,
    explanation:
      "Training is a huge one-time (or occasional) bill. Each inference request is small, but millions of users sending requests every day add up, which is why companies work hard to make inference faster and cheaper.",
  },
  {
    question: "In the exercise file, what is the output of the training phase?",
    options: [
      "A list of predictions",
      "The training data",
      "A file of learned weights (model_weights.npz)",
      "The accuracy number",
    ],
    answer: 2,
    explanation:
      "The trained model IS its weights. Training produces model_weights.npz; inference loads that file and uses it. That’s the same idea as downloading an open-weights model to run on your laptop.",
  },
];

export default function Lesson03() {
  return (
    <>
      <h1>Training vs inference</h1>
      <p>
        In the Neural networks lesson you saw that a neural network is just layers of weights and biases, and that the
        forward pass turns an input into an output. But a network with random weights produces garbage. This lesson
        answers the question: <strong>how do the weights get good, and what happens once they are?</strong>
      </p>

      <Callout title="The one-line version">
        <p>
          <strong>Training</strong> is <em>learning</em> the weights from examples. It’s slow, expensive and happens
          once (or occasionally).
          <br />
          <strong>Inference</strong> is <em>using</em> the learned weights to answer new questions. It’s fast, cheap per
          call, and happens every time anyone uses the model.
        </p>
      </Callout>

      <Callout kind="analogy" title="Analogy: studying vs the exam">
        <p>
          Training is studying: you work through practice problems, check the answer key, notice your mistakes and
          adjust your understanding. Inference is sitting the exam: no answer key, no adjusting, you just apply what you
          already learned as fast as you can.
        </p>
      </Callout>

      <SectionHeading id="training">What happens during training</SectionHeading>
      <p>
        Training is a loop. You start with random weights and a pile of <strong>labelled examples</strong> (inputs
        paired with the correct answer). Then you repeat four steps, thousands or millions of times:
      </p>
      <Steps
        steps={[
          {
            label: "Forward pass",
            detail: "Run the inputs through the network with the current weights to get predictions.",
          },
          {
            label: "Loss",
            detail: "Compare predictions with the correct answers and boil “how wrong are we?” down to one number.",
          },
          {
            label: "Backward pass (backpropagation)",
            detail:
              "Work out, for every single weight, which direction to nudge it to make the loss smaller. These directions are called gradients.",
          },
          {
            label: "Update",
            detail: "Move every weight a small step in that direction. The step size is the learning rate.",
          },
        ]}
      />
      <p>
        Each full pass over the training data is called an <strong>epoch</strong>. When the loss stops going down, you
        stop, and <strong>save the weights to a file</strong>. That file <em>is</em> the trained model.
      </p>
      <p>
        (The Loss & gradient descent lesson zooms into steps 2 to 4: loss functions and gradient descent. For now, treat
        them as “measure the mistake, then fix it a little”.)
      </p>

      <SectionHeading id="inference">What happens during inference</SectionHeading>
      <p>Inference is just step 1, on new data, with the weights frozen:</p>
      <Steps
        steps={[
          { label: "Load the weights", detail: "Read the saved model file into memory." },
          { label: "Forward pass", detail: "Run a new, unlabelled input through the network and return the output." },
        ]}
      />
      <p>
        No labels, no loss, no gradients, no updates. The model is{" "}
        <strong>exactly the same after a million predictions</strong> as it was after the first.
      </p>

      <SectionHeading id="compare">Side by side</SectionHeading>
      <table>
        <thead>
          <tr>
            <th></th>
            <th>Training</th>
            <th>Inference</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Goal</td>
            <td>Find good weights</td>
            <td>Use the weights to get an answer</td>
          </tr>
          <tr>
            <td>Data needed</td>
            <td>Lots of labelled examples</td>
            <td>One new, unlabelled input</td>
          </tr>
          <tr>
            <td>Steps</td>
            <td>Forward + loss + backward + update, repeated</td>
            <td>Forward pass only, once</td>
          </tr>
          <tr>
            <td>Weights</td>
            <td>Change constantly</td>
            <td>Frozen (read-only)</td>
          </tr>
          <tr>
            <td>How often</td>
            <td>Once, or occasionally to make a new version</td>
            <td>Every request, from every user, forever</td>
          </tr>
          <tr>
            <td>Cost</td>
            <td>Huge up-front bill (big LLMs: thousands of GPUs for weeks or months)</td>
            <td>Small per request, but adds up with usage</td>
          </tr>
          <tr>
            <td>Memory</td>
            <td>Weights + gradients + optimizer state + saved activations</td>
            <td>Mostly just the weights</td>
          </tr>
          <tr>
            <td>What matters most</td>
            <td>Final quality</td>
            <td>Speed (latency), cost per request, reliability</td>
          </tr>
        </tbody>
      </table>

      <SectionHeading id="llms">How this maps to LLMs like ChatGPT and Claude</SectionHeading>
      <ul>
        <li>
          <strong>Training</strong> happens at the AI lab, before release. The model reads a huge amount of text and its
          billions of weights are adjusted to get better at predicting the next token. Then it’s further trained to be a
          helpful assistant (Lessons 12 and 13). The result is a fixed set of weights, released as a model version.
        </li>
        <li>
          <strong>Inference</strong> is every time you send a message. Your text goes through the frozen network to
          produce one token, that token is appended, and the forward pass runs again, token by token, until the answer
          is done (covered in the LLM section).
        </li>
        <li>
          <strong>Open-weights models</strong> (the kind you can download and run with tools like Ollama or LM Studio)
          are literally the saved weights file from training. Running them on your laptop is pure inference.
        </li>
      </ul>

      <Callout kind="warning" title="Common misconception: “it’s learning from my chat”">
        <p>
          When a chatbot remembers something you said earlier in the conversation, that is <strong>not</strong>{" "}
          training. The whole conversation is fed back in as input on every turn, and the model reads it. That’s called
          the <strong>context</strong>, and using it is sometimes called in-context learning, but no weight changes.
        </p>
        <p>
          Your chats can be used to train a <em>future</em> model version (if the provider’s policy allows it), but that
          is a separate training run done later, not something that happens live while you chat.
        </p>
      </Callout>

      <Callout kind="tip" title="Where fine-tuning fits">
        <p>
          Fine-tuning is <strong>more training</strong>: take an already-trained model and continue training it on a
          smaller, specific dataset. It changes the weights, so it’s training, even though it’s much cheaper than
          training from scratch.
        </p>
      </Callout>

      <SectionHeading id="hands-on">Hands-on: train a model, then use it</SectionHeading>
      <p>
        The exercise is{" "}
        <a href="https://github.com/OmprakashKadur/ai-native-course/blob/main/exercises/03_training_vs_inference.py">
          <code>exercises/03_training_vs_inference.py</code>
        </a>{" "}
        in the course repo (one file, only needs numpy). It builds the same kind of tiny network from the Neural
        networks lesson (2 inputs → 8 hidden neurons → 1 output, 33 parameters) and teaches it one thing:{" "}
        <strong>is a point (x, y) inside a circle of radius 1?</strong> The network is never told the formula{" "}
        <code>x² + y² &lt; 1</code>. It has to discover it from 500 labelled examples.
      </p>

      <Code title="terminal">{`
cd exercises
pip install numpy            # if you don't have it yet

python3 03_training_vs_inference.py              # train, then run inference
python3 03_training_vs_inference.py train        # training only -> writes model_weights.npz
python3 03_training_vs_inference.py predict 0.3 0.4   # inference only, one point
`}</Code>

      <h3>The two phases in the code</h3>
      <p>
        Both phases call the same <code>forward()</code> function. The difference is everything around it:
      </p>

      <Code title="training loop (simplified)">{`
for epoch in range(EPOCHS):
    p, h = forward(X, params)                 # 1. forward pass
    loss = cross_entropy(p, y)                # 2. loss (needs labels y)
    dW1, db1, dW2, db2 = backprop(...)        # 3. gradients
    params["W1"] -= LEARNING_RATE * dW1       # 4. update weights
    ...

np.savez("model_weights.npz", **params)       # the trained model
`}</Code>

      <Code title="inference (complete)">{`
params = load_model()                          # load frozen weights
p, _ = forward(new_points, params)            # forward pass only
`}</Code>

      <h3>What you should see</h3>
      <Code title="output (yours will be very similar)">{`
PHASE 1: TRAINING
epoch     0   loss 0.8945   accuracy  49.8%
epoch   500   loss 0.1008   accuracy  97.8%
...
epoch  3000   loss 0.0298   accuracy  99.6%
Training took 0.20s for 3000 passes over the data
= 1,500,000 forward + backward computations

PHASE 2: INFERENCE
  ( 0.00,  0.00)     0.999      inside      inside   ok
  ( 0.75,  0.75)     0.287      outside     outside  ok
Inference on 100,000 unseen points: 12.7 ms, accuracy 97.9%
Weights changed during inference? No
`}</Code>
      <p>Things to notice:</p>
      <ul>
        <li>
          At epoch 0 the accuracy is about 50%: random weights are a coin flip. The loss falls as the weights are
          adjusted.
        </li>
        <li>
          Training ran 1.5 million forward+backward computations. Inference handled 100,000 brand-new points in a few
          milliseconds, because it’s one forward pass with no backward pass.
        </li>
        <li>
          Accuracy on unseen points (≈98%) is a little lower than on the training points (≈99.6%). That gap is the topic
          of the overfitting lesson.
        </li>
        <li>
          <code>predict</code> works without retraining. Delete <code>model_weights.npz</code> and it refuses to run,
          because there is no model without the weights.
        </li>
      </ul>

      <h3>Your turn (try these)</h3>
      <ol>
        <li>
          Set <code>EPOCHS = 0</code> and run it. What does inference look like with an untrained model?
        </li>
        <li>
          Set <code>LEARNING_RATE = 0.01</code>. How does the loss curve change? Then try <code>5.0</code>.
        </li>
        <li>
          Set <code>N_TRAIN = 20</code>. Training accuracy may still look great. What happens on the 100,000 unseen
          points?
        </li>
        <li>
          Run <code>train</code> once, then run <code>predict</code> on 5 points of your choice. Notice you never pay
          the training cost again.
        </li>
      </ol>

      <SectionHeading id="takeaways">Key takeaways</SectionHeading>
      <ul>
        <li>A model’s knowledge lives entirely in its weights. Training makes the weights; inference reads them.</li>
        <li>Training = forward + loss + backward + update, repeated. Inference = forward pass only.</li>
        <li>
          Training needs labelled data and lots of compute, once. Inference needs one input and runs on every request.
        </li>
        <li>Chatbots using earlier messages is reading context, not learning. Fine-tuning is training.</li>
      </ul>

      <SectionHeading id="quiz">Quiz</SectionHeading>
      <p>Pick an answer to see the explanation. Aim for 6 / 6 before moving on.</p>
      <Quiz questions={quiz} />
    </>
  );
}
