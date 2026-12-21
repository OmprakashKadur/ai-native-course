"""
Lesson 1: AI vs ML vs DL vs GenAI, hands-on.

Three tiny programs that show the difference between the terms:

  Part A  RULES (classic AI)   A human writes the rule. The computer just follows it.
  Part B  MACHINE LEARNING     The computer is given examples (inputs + answers)
                               and works out the rule itself.
  Part C  GENERATIVE AI        The computer learns the patterns in some text and then
                               CREATES new text that was never in the data.

(Deep learning is machine learning with neural networks. That gets its own
 hands-on file in Lesson 2.)

Run it:
    python3 01_ai_ml_dl_genai.py

Needs only numpy:  pip install numpy
"""

import random
from collections import Counter, defaultdict

import numpy as np


# =============================================================================
# Part A: RULES. A human figured out the formula and typed it in.
# =============================================================================

def celsius_to_fahrenheit_rule(c):
    return c * 1.8 + 32          # a person had to know this formula


def part_a():
    print("=" * 62)
    print("PART A: RULES (traditional programming / classic AI)")
    print("=" * 62)
    print("Rule written by a human:  F = C * 1.8 + 32\n")
    for c in [-40, 0, 37, 100]:
        print(f"  {c:5}°C  ->  {celsius_to_fahrenheit_rule(c):6.1f}°F")
    print("\nInput + RULES  ->  answers. The program is only as smart as its author.\n")


# =============================================================================
# Part B: MACHINE LEARNING. Nobody tells the program the formula.
# It sees examples and LEARNS the two numbers (1.8 and 32) by itself.
# =============================================================================

def part_b():
    print("=" * 62)
    print("PART B: MACHINE LEARNING (learn the rule from examples)")
    print("=" * 62)

    # Example data: thermometer readings, with a bit of measurement noise.
    rng = np.random.default_rng(0)
    celsius = rng.uniform(-20, 45, size=30)
    fahrenheit = celsius * 1.8 + 32 + rng.normal(0, 0.5, size=30)
    print("The model only gets 30 (°C, °F) example pairs, for example:")
    for c, f in list(zip(celsius, fahrenheit))[:4]:
        print(f"  {c:6.1f}°C  ->  {f:6.1f}°F")

    # The model: F = w * C + b. It starts knowing nothing (w = 0, b = 0).
    w, b = 0.0, 0.0
    lr = 0.0005
    for step in range(2001):
        pred = w * celsius + b
        error = pred - fahrenheit
        if step in (0, 10, 100, 500, 2000):
            print(f"  step {step:5d}: current rule  F = {w:.3f} * C + {b:6.3f}   (avg error {np.mean(np.abs(error)):5.2f}°F)")
        # Nudge w and b in the direction that shrinks the error (Lessons 3 and 4 explain this).
        w -= lr * 2 * np.mean(error * celsius)
        b -= lr * 2 * np.mean(error) * 20     # b learns slower, so give it a bigger step

    print(f"\nThe true rule is F = 1.800 * C + 32.000. The model found F = {w:.3f} * C + {b:.3f}")
    print("Data + ANSWERS  ->  rules. Nobody typed in 1.8 or 32.\n")
    print(f"Use the learned rule on a new value: 25°C -> {w * 25 + b:.1f}°F (true: 77.0°F)\n")


# =============================================================================
# Part C: GENERATIVE AI. Learn the patterns of some text, then CREATE new text.
# A (very) tiny cousin of ChatGPT: it predicts the next letter from the current one.
# =============================================================================

NAMES = """
aarav aditi akash amara anaya arjun asha bodhi chen dev diya elena emil
farah ishaan isla jaya kabir kai kiran leela lena luca maya meera mila
mira nadia neel nikhil nina noah omar priya raj rhea rohan rumi sana
sara siddh tara theo uma veda vikram yara zara zoya
""".split()


def part_c():
    print("=" * 62)
    print("PART C: GENERATIVE AI (learn patterns, then create)")
    print("=" * 62)
    print(f"Training text: {len(NAMES)} names, e.g. {', '.join(NAMES[:6])} ...\n")

    # "Training": count which letter tends to follow which. '^' = start, '$' = end.
    follows = defaultdict(Counter)
    for name in NAMES:
        chars = ["^"] + list(name) + ["$"]
        for a, b in zip(chars, chars[1:]):
            follows[a][b] += 1

    print("What the model learned after the letter 'a' (most likely next letters):")
    total = sum(follows["a"].values())
    for ch, n in follows["a"].most_common(5):
        label = "(end of name)" if ch == "$" else ""
        print(f"  'a' -> '{ch}'  {n / total:5.1%} {label}")

    # "Generation": start at '^' and keep sampling a likely next letter until '$'.
    def generate(rng):
        out, ch = "", "^"
        while True:
            options = follows[ch]
            ch = rng.choices(list(options), weights=list(options.values()))[0]
            if ch == "$" or len(out) > 10:
                return out
            out += ch

    rng = random.Random(7)
    print("\nBrand-new names the model generates:")
    made = []
    while len(made) < 10:
        name = generate(rng)
        if len(name) >= 3 and name not in made:
            made.append(name)
    for name in made:
        tag = "(copied from training data)" if name in NAMES else "(NEW, never seen)"
        print(f"  {name:12s} {tag}")
    print("\nIt produces new content that follows the patterns of its data.")
    print("Real GenAI does the same idea with a deep neural network and billions of words.\n")


if __name__ == "__main__":
    part_a()
    part_b()
    part_c()
