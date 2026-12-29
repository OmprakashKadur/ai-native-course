"""
Sampling: temperature, top-p, top-k, hands-on.

An LLM doesn't output a word. For every next token it outputs a score (a "logit")
for every token in its vocabulary. A sampler turns those scores into one choice.
This file builds that sampler step by step, using numpy only:

  Part A  Logits -> probabilities (softmax), and greedy decoding.
  Part B  Temperature: sharpen or flatten the distribution.
  Part C  Top-k: keep only the k most likely tokens.
  Part D  Top-p (nucleus): keep the smallest set that covers p of the probability.
  Part E  The full pipeline, and what it does to generated text: greedy loops,
          high temperature rambles, sensible settings sit in between.
  Part F  Seeds and reproducibility.

Run:
    python3 08_sampling_temperature_top_p_top_k.py
"""

import numpy as np

# ---------------------------------------------------------------------------
# Made-up logits for the next token after "The weather today is". A real model
# produces one of these vectors (about 100,000 numbers) for every token it writes.
# ---------------------------------------------------------------------------
VOCAB = ["sunny", "cloudy", "nice", "cold", "rainy", "warm", "perfect", "purple", "banana", "the"]
LOGITS = np.array([3.2, 2.9, 2.6, 2.1, 1.9, 1.7, 1.2, -1.0, -2.5, -0.5])


def softmax(logits):
    z = logits - logits.max()  # subtract the max so exp() can't overflow; result is the same
    e = np.exp(z)
    return e / e.sum()


def apply_temperature(logits, t):
    """Divide logits by t. t < 1 sharpens, t > 1 flattens. t = 0 means greedy."""
    if t == 0:
        out = np.full_like(logits, -np.inf)
        out[np.argmax(logits)] = 0.0
        return out
    return logits / t


def top_k_filter(logits, k):
    """Keep the k highest logits; set the rest to -inf (probability 0)."""
    if k <= 0 or k >= len(logits):
        return logits
    cutoff = np.sort(logits)[-k]
    return np.where(logits >= cutoff, logits, -np.inf)


def top_p_filter(logits, p):
    """Keep the smallest set of top tokens whose probabilities add up to at least p."""
    if p >= 1.0:
        return logits
    probs = softmax(logits)
    order = np.argsort(-probs)
    cumulative = np.cumsum(probs[order])
    n_keep = int(np.searchsorted(cumulative, p) + 1)  # always keep at least one token
    keep = order[:n_keep]
    out = np.full_like(logits, -np.inf)
    out[keep] = logits[keep]
    return out


def sample(logits, rng, temperature=1.0, top_k=0, top_p=1.0):
    """The usual order: temperature, then top-k, then top-p, then draw one token."""
    x = apply_temperature(logits, temperature)
    x = top_k_filter(x, top_k)
    x = top_p_filter(x, top_p)
    probs = softmax(x)
    return int(rng.choice(len(probs), p=probs)), probs


def entropy_bits(probs):
    """How 'spread out' a distribution is. 0 bits = always the same token."""
    p = probs[probs > 0]
    return max(0.0, float(-(p * np.log2(p)).sum()))


def show(probs, title, width=40):
    print(title)
    for i in np.argsort(-probs):
        if probs[i] < 0.0005:
            continue
        print(f"  {VOCAB[i]:<8} {probs[i]:.3f} {'█' * int(round(probs[i] * width))}")
    kept = int((probs > 0).sum())
    print(f"  tokens that can be picked: {kept} of {len(probs)}, spread: {entropy_bits(probs):.2f} bits\n")


# ---------------------------------------------------------------------------
# Part E uses a tiny "language model": a table of next-word logits. It's enough to
# show how sampling settings change what gets written.
# ---------------------------------------------------------------------------
NEXT = {
    "<start>": {"the": 3.0, "a": 2.2, "our": 1.0},
    "the": {"cat": 2.6, "dog": 2.4, "robot": 1.6, "moon": 0.8},
    "a": {"cat": 2.2, "dog": 2.3, "robot": 1.9},
    "our": {"cat": 2.0, "robot": 2.4},
    "cat": {"sat": 2.5, "slept": 2.0, "ran": 1.4, "sang": -0.5},
    "dog": {"ran": 2.4, "barked": 2.3, "slept": 1.6, "sang": -0.3},
    "robot": {"beeped": 2.6, "ran": 1.5, "sang": 1.0},
    "moon": {"glowed": 2.8, "sang": 0.5},
    "sat": {"on": 2.8, "and": 1.4, ".": 1.2},
    "slept": {"on": 1.6, "and": 2.2, ".": 2.0},
    "ran": {"and": 2.6, "to": 1.8, ".": 1.4},
    "barked": {"and": 2.5, ".": 2.0},
    "beeped": {"and": 2.4, ".": 2.0},
    "sang": {"and": 2.0, ".": 1.8},
    "glowed": {".": 2.5, "and": 1.5},
    "on": {"the": 3.0, "a": 1.8},
    "to": {"the": 2.8, "a": 1.6},
    "and": {"the": 2.9, "ran": 1.0, "slept": 0.9, "sang": 0.2},
    ".": {"<end>": 3.0},
}
WORDS = sorted({w for d in NEXT.values() for w in d} | set(NEXT))
WIDX = {w: i for i, w in enumerate(WORDS)}


def next_logits(word):
    x = np.full(len(WORDS), -np.inf)
    for w, s in NEXT[word].items():
        x[WIDX[w]] = s
    return x


def generate(rng, max_words=14, **settings):
    word, out = "<start>", []
    for _ in range(max_words):
        x = next_logits(word)
        if settings.get("temperature", 1.0) == 0:
            i = int(np.argmax(x))
        else:
            i, _ = sample(x, rng, **settings)
        word = WORDS[i]
        if word == "<end>":
            break
        out.append(word)
    return " ".join(out)


def main():
    print("=" * 72)
    print('Part A: logits -> probabilities.  Prompt: "The weather today is ..."')
    print("=" * 72)
    probs = softmax(LOGITS)
    show(probs, "softmax(logits), temperature 1:")
    print(f"greedy decoding always picks the top token: {VOCAB[int(np.argmax(LOGITS))]!r}")
    print("Safe, but the same every time, and it can get stuck repeating itself (Part E).\n")

    print("=" * 72)
    print("Part B: temperature = divide the logits by T before softmax")
    print("=" * 72)
    for t in (0.2, 0.7, 1.0, 1.5):
        p = softmax(apply_temperature(LOGITS, t))
        print(f"T = {t:<4} top: sunny {p[0]:.2f}  purple {p[7]:.3f}  banana {p[8]:.3f}   spread {entropy_bits(p):.2f} bits")
    print("Low T: the top token takes almost everything (focused, repetitive).")
    print("High T: odd tokens like 'purple' and 'banana' get real chances (creative, then nonsense).\n")

    print("=" * 72)
    print("Part C: top-k = keep only the k most likely tokens")
    print("=" * 72)
    show(softmax(top_k_filter(LOGITS, 3)), "top_k = 3:")
    print("Problem: k is fixed. When the model is sure, 3 may be too many; when many words fit,")
    print("3 may be too few. Top-p adapts instead.\n")

    print("=" * 72)
    print("Part D: top-p (nucleus) = keep the smallest set covering p of the probability")
    print("=" * 72)
    show(softmax(top_p_filter(LOGITS, 0.9)), "top_p = 0.9 (flat-ish distribution: many words fit):")
    confident = np.array([6.0, 2.0, 1.5, 1.0, 0.5, 0.2, 0.0, -1.0, -2.5, -0.5])
    show(softmax(top_p_filter(confident, 0.9)), "top_p = 0.9 on a CONFIDENT distribution:")
    print("Same p, different number of tokens kept: the nucleus grows and shrinks with the model's")
    print("confidence. That's why top-p is the more common knob.\n")

    print("=" * 72)
    print("Part E: the full pipeline on a tiny story model")
    print("=" * 72)
    print("order: logits -> / temperature -> top-k -> top-p -> softmax -> draw one\n")
    settings = [
        ("greedy (T = 0)", dict(temperature=0)),
        ("T = 0.7, top_p = 0.9", dict(temperature=0.7, top_p=0.9)),
        ("T = 1.0", dict(temperature=1.0)),
        ("T = 2.5 (too hot)", dict(temperature=2.5)),
    ]
    for name, s in settings:
        rng = np.random.default_rng(7)
        print(name)
        for _ in range(3):
            print(f"  {generate(rng, **s)}")
        print()
    print("Greedy gives the same text 3 times and loops ('the cat sat on the cat sat on ...').")
    print("Moderate settings vary but stay sensible. Too hot picks rare words like 'sang' much more.\n")

    rng = np.random.default_rng(0)
    n = 10_000
    counts = {name: np.zeros(len(VOCAB)) for name, _ in settings[1:]}
    for name, s in settings[1:]:
        for _ in range(n):
            i, _ = sample(LOGITS, rng, **s)
            counts[name][i] += 1
    print(f'how often each word followed "The weather today is" in {n:,} samples:')
    print(f"  {'':<8}" + "".join(f"{name:>24}" for name, _ in settings[1:]))
    for i in np.argsort(-LOGITS):
        print(f"  {VOCAB[i]:<8}" + "".join(f"{counts[name][i] / n:>24.3f}" for name, _ in settings[1:]))
    print("With top_p = 0.9, 'purple' and 'banana' can never appear. Without it, they sometimes do.\n")

    print("=" * 72)
    print("Part F: seeds and reproducibility")
    print("=" * 72)
    a = [generate(np.random.default_rng(42), temperature=1.0) for _ in range(2)]
    b = [generate(np.random.default_rng(s), temperature=1.0) for s in (1, 2)]
    print(f"same seed 42, twice:  {a[0]!r}\n                      {a[1]!r}")
    print(f"seeds 1 and 2:        {b[0]!r}\n                      {b[1]!r}")
    print("Sampling is random, but a fixed seed repeats it exactly. Hosted APIs may not offer a")
    print("seed, and even temperature 0 can vary slightly between calls (batching, GPU maths),")
    print("so don't build tests that expect identical text: check the meaning or the structure.")


if __name__ == "__main__":
    main()
