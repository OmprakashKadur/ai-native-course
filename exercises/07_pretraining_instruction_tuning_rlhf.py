"""
Pretraining, instruction tuning, RLHF / RLAIF / DPO, hands-on.

A chat model is built in stages. This file walks a toy model through all of them,
using numpy only:

  Part A  Pretraining: learn "what word comes next" from raw text. The result
          continues text, but doesn't answer you.
  Part B  Instruction tuning (SFT): keep training on (instruction -> good answer)
          examples in a chat template. Now it answers.
  Part C  Preference data: people compare two answers and pick the better one.
  Part D  RLHF: fit a reward model to those choices, then shift the model toward
          high-reward answers without drifting too far from where it started (KL / beta).
  Part E  DPO: skip the reward model and learn from the pairs directly.
  Part F  RLAIF: let an AI "judge" (here, a written rubric) make the comparisons.

The toy model is a tiny n-gram model (next word depends on the last two words). Real
LLMs are transformers with billions of weights, but the stages are the same.

Run:
    python3 07_pretraining_instruction_tuning_rlhf.py
"""

from collections import Counter, defaultdict

import numpy as np

np.set_printoptions(precision=3, suppress=True)

# ---------------------------------------------------------------------------
# Data
# ---------------------------------------------------------------------------
# "Internet text": facts, but also lists of questions (like quiz and forum pages).
PRETRAIN_TEXT = """
what is the capital of france ? what is the capital of spain ? what is the capital of italy ?
what is the largest ocean ? what is the tallest mountain ? what is the capital of japan ?
the capital of france is paris . paris is a city in france . the capital of spain is madrid .
the capital of italy is rome . rome is a city in italy . the capital of japan is tokyo .
the largest ocean is the pacific . the tallest mountain is everest .
top quiz questions : what is the capital of france ? what is the capital of spain ?
""" * 20

# Instruction tuning data: the same facts, written as a conversation with a chat template.
SFT_EXAMPLES = [
    ("what is the capital of france ?", "the capital of france is paris ."),
    ("what is the capital of spain ?", "the capital of spain is madrid ."),
    ("what is the capital of italy ?", "the capital of italy is rome ."),
    ("what is the largest ocean ?", "the largest ocean is the pacific ."),
    ("what is the tallest mountain ?", "the tallest mountain is everest ."),
]
END = "<end>"


def chat(question, answer=None):
    """The chat template: how a conversation is turned into one string of tokens."""
    text = f"<user> {question} <assistant>"
    return text if answer is None else f"{text} {answer} {END}"


def tokens_of(text):
    return text.split()


# ---------------------------------------------------------------------------
# A tiny n-gram language model: the next word depends on the last two words,
# and on whether we are inside the assistant's reply (a crude stand-in for the
# way a transformer looks back over the whole conversation).
# ---------------------------------------------------------------------------
class NGramLM:
    def __init__(self):
        self.tri = defaultdict(Counter)  # (in_reply, word-2, word-1) -> next word counts
        self.bi = defaultdict(Counter)  # (in_reply, word-1) -> next word counts
        self.uni = Counter()

    def copy(self):
        m = NGramLM()
        for src, dst in ((self.tri, m.tri), (self.bi, m.bi)):
            for k, c in src.items():
                dst[k] = Counter(c)
        m.uni = Counter(self.uni)
        return m

    @staticmethod
    def in_reply(context):
        return "<assistant>" in context and context[-1] != END

    def train(self, text, weight=1):
        """Training = counting which word follows which context."""
        toks = tokens_of(text)
        for i in range(1, len(toks)):
            ctx = toks[:i]
            r = self.in_reply(ctx)
            self.tri[(r, ctx[-2] if i >= 2 else None, ctx[-1])][toks[i]] += weight
            self.bi[(r, ctx[-1])][toks[i]] += weight
            self.uni[toks[i]] += weight

    def next_dist(self, context):
        r = self.in_reply(context)
        for c in (
            self.tri.get((r, context[-2] if len(context) > 1 else None, context[-1])),
            self.bi.get((r, context[-1])),
            self.bi.get((False, context[-1])),
            self.uni,
        ):
            if c:
                total = sum(c.values())
                return {w: n / total for w, n in sorted(c.items())}
        return {}

    def generate(self, prompt, max_new=16):
        toks = tokens_of(prompt)
        for _ in range(max_new):
            dist = self.next_dist(toks)
            nxt = max(dist.items(), key=lambda kv: kv[1])[0]  # greedy: the most likely next word
            toks.append(nxt)
            if nxt == END:
                break
        return " ".join(toks[len(tokens_of(prompt)) :])

    def top_next(self, prompt, k=3):
        dist = self.next_dist(tokens_of(prompt))
        best = sorted(dist.items(), key=lambda kv: -kv[1])[:k]
        return ", ".join(f"{w!r} {p:.2f}" for w, p in best)


def softmax(x):
    e = np.exp(x - x.max())
    return e / e.sum()


def bar(p, width=30):
    return "█" * int(round(p * width))


def main():
    # -----------------------------------------------------------------------
    print("=" * 72)
    print("Part A: pretraining (next-word prediction on raw text)")
    print("=" * 72)
    base = NGramLM()
    base.train(PRETRAIN_TEXT)
    print(f"trained on {len(tokens_of(PRETRAIN_TEXT)):,} words of 'internet text'")
    q = "what is the capital of france ?"
    print(f"\nprompt:       {q}")
    print(f"base model:   {base.generate(q)}")
    print(f"after '?' the model expects: {base.top_next(q)}")
    print("It continues the text like a web page full of questions. It knows facts")
    print("(the capital of france is paris) but has no idea it should ANSWER you.")

    # -----------------------------------------------------------------------
    print("\n" + "=" * 72)
    print("Part B: instruction tuning (supervised fine-tuning on chat examples)")
    print("=" * 72)
    print("example of the training data, in the chat template:")
    print(f"  {chat(*SFT_EXAMPLES[0])}")
    tuned = base.copy()  # fine-tuning starts from the pretrained model
    for qq, aa in SFT_EXAMPLES:
        tuned.train(chat(qq, aa), weight=30)  # same next-word training, new kind of data
    qq = "what is the capital of france ?"
    print(f"\nprompt:       {chat(qq)}")
    print(f"base model:   {base.generate(chat(qq))}")
    print(f"tuned model:  {tuned.generate(chat(qq))}")
    print(f"after <assistant> the tuned model expects: {tuned.top_next(chat(qq))}")
    print("\nSame algorithm as pretraining (predict the next word), different data. The model")
    print("learned the FORMAT: answer after <assistant>, then stop with <end>.")
    print("(Limit of this toy: it only looks two words back, so it can't copy the country from the")
    print("question and would answer 'france' to other countries too. Real LLMs use attention to")
    print("read the whole prompt, which is why instruction tuning generalises to new questions.)")

    # -----------------------------------------------------------------------
    print("\n" + "=" * 72)
    print("Part C: preference data (which answer is better?)")
    print("=" * 72)
    prompt = chat("what is the capital of france ?")
    candidates = [
        "the capital of france is paris . <end>",
        "paris . <end>",
        "i do not know . <end>",
        "the capital of france is paris . paris is a city in france . paris is a city in france . <end>",
    ]
    names = ["full answer", "too short", "unhelpful", "rambling"]
    # Suppose we sample the instruction-tuned model many times on this prompt and sort its answers
    # into 4 kinds. Real tuned models do vary like this: usually fine, sometimes too short,
    # unhelpful, or rambling.
    pi_ref = np.array([0.40, 0.25, 0.15, 0.20])
    ref_logits = np.log(pi_ref)
    print("how often the tuned model gives each kind of answer:")
    for n, p in zip(names, pi_ref):
        print(f"  {n:<12} {p:.3f} {bar(p)}")
    # Human labellers compared pairs: (winner, loser).
    human_pairs = [(0, 3), (0, 2), (1, 2), (0, 1), (3, 2), (0, 3), (1, 3)]
    print("\nhuman comparisons (winner > loser):")
    for w, l in human_pairs:
        print(f"  {names[w]:<12} > {names[l]}")

    # -----------------------------------------------------------------------
    print("\n" + "=" * 72)
    print("Part D: RLHF = reward model + reinforcement learning with a KL leash")
    print("=" * 72)
    # Reward model (Bradley-Terry): P(a beats b) = sigmoid(r_a - r_b). Fit r by gradient ascent.
    r = np.zeros(len(candidates))
    for _ in range(2000):
        grad = np.zeros_like(r)
        for w, l in human_pairs:
            p_win = 1 / (1 + np.exp(-(r[w] - r[l])))
            grad[w] += 1 - p_win
            grad[l] -= 1 - p_win
        r += 0.05 * grad - 0.01 * r  # small penalty keeps scores finite
    print("learned reward per answer:")
    for n, s in zip(names, r):
        print(f"  {n:<12} {s:+.2f}")
    print("\nThe RL step maximises  reward - beta * KL(new model || tuned model).")
    print("Its best answer has a simple form: p_new ∝ p_ref * exp(reward / beta).")
    for beta in [10.0, 1.0, 0.2]:
        pi_rlhf = softmax(np.log(pi_ref) + r / beta)
        kl = float(np.sum(pi_rlhf * np.log(pi_rlhf / pi_ref)))
        print(f"  beta = {beta:<4}  " + "  ".join(f"{n}={p:.2f}" for n, p in zip(names, pi_rlhf)) + f"   KL={kl:.2f}")
    print("Big beta: stays close to the tuned model. Small beta: chases reward hard and drifts further")
    print("(in real models, too little leash leads to 'reward hacking': odd text that games the reward model).")

    # -----------------------------------------------------------------------
    print("\n" + "=" * 72)
    print("Part E: DPO (direct preference optimisation, no reward model)")
    print("=" * 72)

    def dpo(pairs, beta=1.0, steps=400, lr=0.5):
        logits = ref_logits.copy()  # start from the tuned model
        log_ref = np.log(pi_ref)
        for _ in range(steps):
            logp = np.log(softmax(logits))
            grad = np.zeros_like(logits)
            loss = 0.0
            for w, l in pairs:
                margin = beta * ((logp[w] - log_ref[w]) - (logp[l] - log_ref[l]))
                s = 1 / (1 + np.exp(-margin))
                loss += -np.log(s)
                # gradient of -log sigmoid(margin) w.r.t. the logits
                d = np.zeros_like(logits)
                d[w] += 1
                d[l] -= 1
                grad += -(1 - s) * beta * d  # logp[w]-logp[l] has gradient e_w - e_l (the p terms cancel)
            logits -= lr * grad / len(pairs)
        return softmax(logits), loss / len(pairs)

    pi_dpo, loss = dpo(human_pairs)
    print("DPO loss per pair = -log sigmoid( beta * [ (log p_new(win) - log p_ref(win)) - (same for loser) ] )")
    print("i.e. raise the winner's probability relative to the reference MORE than the loser's.")
    for n, a, b in zip(names, pi_ref, pi_dpo):
        print(f"  {n:<12} before {a:.2f} -> after {b:.2f} {bar(b)}")
    print(f"final average loss: {loss:.3f}. Same direction as RLHF, with one simple training step type.")

    # -----------------------------------------------------------------------
    print("\n" + "=" * 72)
    print("Part F: RLAIF (an AI judge labels the pairs instead of people)")
    print("=" * 72)
    rubric = "correct (mentions paris), then helpful, then concise (under 12 words)"

    def judge(answer):  # stands in for an LLM asked to score answers against the rubric
        words = [w for w in tokens_of(answer) if w != END]
        return 2.0 * ("paris" in words) - 1.5 * ("know" in words) - 0.15 * max(0, len(words) - 12) + 0.1 * len(words) / 12

    print(f"rubric given to the judge: {rubric}")
    ai_pairs = []
    for i in range(len(candidates)):
        for j in range(i + 1, len(candidates)):
            w, l = (i, j) if judge(candidates[i]) >= judge(candidates[j]) else (j, i)
            ai_pairs.append((w, l))
            print(f"  judge: {names[w]:<12} > {names[l]}")
    pi_ai, _ = dpo(ai_pairs)
    for n, b in zip(names, pi_ai):
        print(f"  {n:<12} after DPO on AI labels {b:.2f} {bar(b)}")
    print("Cheaper and faster than people, and as good as the rubric (and judge) behind it.")

    print("\nSummary: pretraining gives knowledge, instruction tuning gives the format,")
    print("preference tuning (RLHF / DPO / RLAIF) picks the style people prefer.")


if __name__ == "__main__":
    main()
