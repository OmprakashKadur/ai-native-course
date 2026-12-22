"""
Lesson 4: Loss & gradient descent, hands-on.

How does a model know it's wrong, and which way to fix itself? Four short parts:

  Part A  LOSS          Turn "how wrong are we?" into one number (MSE and cross-entropy).
  Part B  THE NUDGE     Find which way to move a weight by nudging it and watching the loss.
                        That's all a gradient is.
  Part C  DESCENT       Repeat "step downhill" and watch the model learn.
  Part D  LEARNING RATE Too small, just right, too big.

The toy problem: predict a pizza's price from its size.
The model has ONE weight:   price = w * size
The true answer is w = 1.5 (each inch costs $1.50), but the model doesn't know that.

Run it:
    python3 04_loss_and_gradient_descent.py

Needs only numpy:  pip install numpy
"""

import numpy as np

# Pizza sizes (inches) and their prices ($). Roughly price = 1.5 * size, with a bit of noise.
SIZES = np.array([8.0, 10.0, 12.0, 14.0, 16.0])
PRICES = np.array([12.4, 14.7, 18.3, 20.8, 24.1])


def banner(title):
    print("\n" + "=" * 64)
    print(title)
    print("=" * 64)


def mse(w):
    """Mean squared error: average of (prediction - truth)^2."""
    predictions = w * SIZES
    return np.mean((predictions - PRICES) ** 2)


# =============================================================================
# Part A: LOSS = one number that says how wrong the model is
# =============================================================================

def part_a():
    banner("PART A: LOSS (how wrong are we, as one number?)")

    w = 1.0  # a bad guess
    print(f"Model guess: price = {w} * size\n")
    print("   size   truth   prediction   error   error²")
    for x, y in zip(SIZES, PRICES):
        p = w * x
        print(f"   {x:4.0f}   {y:5.1f}   {p:10.1f}   {p - y:5.1f}   {(p - y) ** 2:6.1f}")
    print(f"\nMean squared error (MSE) = average of error² = {mse(w):.2f}")
    print("Squaring makes every error positive and punishes big misses much more than small ones.")
    print(f"A better guess, w = 1.5, gives MSE = {mse(1.5):.2f}. Lower loss = better model.")

    print("\nFor yes/no or multiple-choice outputs we use CROSS-ENTROPY instead.")
    print("It looks at the probability the model gave to the CORRECT answer:\n")
    print("   P(correct answer)   loss = -log(P)")
    for p in [0.99, 0.9, 0.6, 0.3, 0.1, 0.01]:
        bar = "#" * int(-np.log(p) * 6)
        print(f"        {p:5.2f}            {-np.log(p):5.2f}  {bar}")
    print("\nConfident and right -> tiny loss. Confident and WRONG -> huge loss.")
    print("LLMs are trained with exactly this loss, on 'which token comes next?'.")


# =============================================================================
# Part B: THE NUDGE. Which way should w move? Try a tiny nudge and see.
# =============================================================================

def part_b():
    banner("PART B: THE NUDGE (what a gradient really is)")

    print("Loss for different values of w (the 'loss landscape'):\n")
    for w in np.arange(0.9, 2.15, 0.1):
        loss = mse(w)
        bar = "#" * min(60, int(loss * 2))
        print(f"   w = {w:4.1f}   loss {loss:7.2f}  {bar}")
    print("\nIt's a valley. The best w is at the bottom. But the model can't see this picture:")
    print("it only knows the loss at the w it currently has. So it feels the slope instead.\n")

    w = 1.0
    nudge = 0.001
    before, after = mse(w), mse(w + nudge)
    slope = (after - before) / nudge
    print(f"At w = {w}: loss = {before:.4f}")
    print(f"Nudge w up by {nudge}: loss = {after:.4f}")
    print(f"Slope = change in loss / change in w = {slope:.1f}")
    print("Negative slope -> loss goes DOWN when w goes up -> so increase w.\n")

    w = 2.0
    slope = (mse(w + nudge) - mse(w)) / nudge
    print(f"At w = {w}: slope = {slope:.1f}  -> positive, so DECREASE w.")
    print("\nThat slope is the GRADIENT. Big models have billions of weights, so they need")
    print("billions of slopes. Backpropagation computes all of them at once, efficiently,")
    print("instead of nudging each weight one by one.")


# =============================================================================
# Part C: GRADIENT DESCENT. Repeat: feel the slope, take a small step downhill.
# =============================================================================

def gradient(w):
    """Exact slope of the MSE loss with respect to w (what backprop would give us)."""
    return np.mean(2 * (w * SIZES - PRICES) * SIZES)


def descend(w, learning_rate, steps, verbose=True):
    history = []
    for step in range(steps + 1):
        loss = mse(w)
        history.append((step, w, loss))
        if not np.isfinite(loss) or loss > 1e12:
            break
        w = w - learning_rate * gradient(w)      # THE update rule
    if verbose:
        for step, w_, loss in history:
            print(f"   step {step:2d}   w = {w_:8.4f}   loss = {loss:10.4f}")
    return history


def part_c():
    banner("PART C: GRADIENT DESCENT (step downhill, repeat)")
    print("Update rule:   w  =  w  -  learning_rate * gradient\n")
    print("Start from a bad guess, w = 0.5, with learning_rate = 0.001:")
    history = descend(0.5, 0.001, 10)
    w_final = history[-1][1]
    print(f"\nIn 10 steps w went from 0.5 to {w_final:.4f}. The loss fell at every step.")
    print(f"Prediction for an 18-inch pizza: ${w_final * 18:.2f}")


# =============================================================================
# Part D: LEARNING RATE. The size of each step matters a lot.
# =============================================================================

def part_d():
    banner("PART D: LEARNING RATE (step size)")
    for lr, label in [(0.0001, "too small"), (0.001, "just right"), (0.006, "a bit big"), (0.008, "too big")]:
        history = descend(0.5, lr, 10, verbose=False)
        ws = " -> ".join(f"{w:.2f}" for _, w, _ in history[:7])
        step, w, loss = history[-1]
        verdict = "DIVERGED (loss exploded)" if loss > mse(0.5) else f"loss {loss:.3f}"
        print(f"\n  learning_rate = {lr} ({label})")
        print(f"   w: {ws} ...")
        print(f"   after {step} steps: {verdict}")
    print("\nToo small: safe but slow. Too big: overshoots the valley, bounces, and can blow up.")
    print("Picking the learning rate is one of the most important choices in training.")


if __name__ == "__main__":
    part_a()
    part_b()
    part_c()
    part_d()
