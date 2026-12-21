"""
Lesson 2: Neural networks, hands-on.

Build a neural network from scratch, one piece at a time, with NO training yet:
we set the weights by hand so you can see exactly what each number does.
(How a network finds its own weights is Lesson 3.)

  Part A  One neuron                 weighted sum + bias + activation
  Part B  Activation functions       step, sigmoid, tanh, ReLU side by side
  Part C  A neuron that computes AND / OR
  Part D  The XOR problem            one neuron can't do it...
  Part E  ...but two layers can      a tiny network, forward pass step by step
  Part F  Counting parameters        how big are real networks?

Run it:
    python3 02_neural_networks.py

Needs only numpy:  pip install numpy
"""

import itertools

import numpy as np


# ---- Activation functions -----------------------------------------------------

def step(z):
    return (z > 0).astype(float)


def sigmoid(z):
    return 1 / (1 + np.exp(-z))


def tanh(z):
    return np.tanh(z)


def relu(z):
    return np.maximum(0, z)


# ---- A neuron -----------------------------------------------------------------

def neuron(inputs, weights, bias, activation):
    z = np.dot(inputs, weights) + bias     # weighted sum + bias
    return activation(z)                   # squash it


def banner(title):
    print("\n" + "=" * 62)
    print(title)
    print("=" * 62)


def part_a():
    banner("PART A: ONE NEURON")
    x = np.array([2.0, 3.0])      # inputs, e.g. hours studied, hours slept
    w = np.array([0.6, -0.4])     # weights: how much each input matters (+ helps, - hurts)
    b = 0.5                        # bias: the neuron's starting tendency
    z = np.dot(x, w) + b
    print(f"inputs  x = {x}")
    print(f"weights w = {w}")
    print(f"bias    b = {b}")
    print(f"weighted sum z = {x[0]}*{w[0]} + {x[1]}*{w[1]} + {b} = {z:.2f}")
    print(f"after sigmoid activation: {sigmoid(z):.3f}   <- the neuron's output (between 0 and 1)")


def part_b():
    banner("PART B: ACTIVATION FUNCTIONS (what each does to z)")
    print("     z     step   sigmoid    tanh    ReLU")
    for z in [-3, -1, -0.5, 0, 0.5, 1, 3]:
        z = np.array(float(z))
        print(f"  {float(z):5.1f}   {float(step(z)):4.0f}   {float(sigmoid(z)):7.3f}  {float(tanh(z)):6.3f}  {float(relu(z)):5.1f}")
    print("\nWithout an activation, stacking layers just gives another straight line.")
    print("The bend in these functions is what lets networks learn curved patterns.")


def truth_table(name, fn):
    print(f"\n  {name}")
    print("   x1 x2 | output")
    for x1, x2 in itertools.product([0, 1], repeat=2):
        out = fn(np.array([x1, x2], dtype=float))
        print(f"    {x1}  {x2} |   {int(out)}")


def part_c():
    banner("PART C: A SINGLE NEURON CAN COMPUTE AND / OR")
    print("Same neuron, different weights and bias = different behaviour.")
    truth_table("AND  (w = [1, 1], b = -1.5)", lambda x: neuron(x, np.array([1.0, 1.0]), -1.5, step))
    truth_table("OR   (w = [1, 1], b = -0.5)", lambda x: neuron(x, np.array([1.0, 1.0]), -0.5, step))


def part_d():
    banner("PART D: THE XOR PROBLEM (output 1 when inputs DIFFER)")
    targets = {(0, 0): 0, (0, 1): 1, (1, 0): 1, (1, 1): 0}
    best = 0
    tried = 0
    grid = np.linspace(-3, 3, 25)
    for w1, w2, b in itertools.product(grid, grid, grid):
        tried += 1
        correct = sum(
            int(neuron(np.array(k, dtype=float), np.array([w1, w2]), b, step)) == v for k, v in targets.items()
        )
        best = max(best, correct)
    print(f"Tried {tried:,} different (w1, w2, b) settings for ONE neuron.")
    print(f"Best it ever got: {best} out of 4 XOR cases right.")
    print("A single neuron can only draw one straight line, and XOR can't be split by one line.")


def part_e():
    banner("PART E: TWO LAYERS SOLVE XOR (forward pass, step by step)")
    # Hidden layer: 2 neurons.  h1 = OR(x1, x2), h2 = AND(x1, x2)
    W1 = np.array([[1.0, 1.0],
                   [1.0, 1.0]])            # column 0 -> h1 (OR), column 1 -> h2 (AND)
    b1 = np.array([-0.5, -1.5])
    # Output neuron: "OR but not AND"  =  h1 - h2
    W2 = np.array([1.0, -2.0])
    b2 = -0.5

    print("Network: 2 inputs -> 2 hidden neurons (OR, AND) -> 1 output (OR and not AND)\n")
    for x in [(0, 0), (0, 1), (1, 0), (1, 1)]:
        x = np.array(x, dtype=float)
        h = step(x @ W1 + b1)           # layer 1
        y = step(h @ W2 + b2)           # layer 2
        print(f"  input {x.astype(int)} -> hidden {h.astype(int)} -> output {int(y)}")
    print("\nAll 4 correct. Each layer builds on the one before: that's 'deep' learning in miniature.")
    print("Here a human chose the weights. In Lesson 3 the network finds them itself (training).")


def part_f():
    banner("PART F: COUNTING PARAMETERS (weights + biases)")

    def count(layers):
        return sum(a * b + b for a, b in zip(layers, layers[1:]))

    for name, layers in [
        ("Our XOR network", [2, 2, 1]),
        ("Lesson 3 circle model", [2, 8, 1]),
        ("Small digit recogniser", [784, 128, 64, 10]),
    ]:
        print(f"  {name:24s} layers {str(layers):20s} -> {count(layers):>9,} parameters")
    print("  Large language models                                -> billions of parameters")
    print("\nSame building block every time: weighted sum + bias + activation, stacked in layers.")


if __name__ == "__main__":
    part_a()
    part_b()
    part_c()
    part_d()
    part_e()
    part_f()
