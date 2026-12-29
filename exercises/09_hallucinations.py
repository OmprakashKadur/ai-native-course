"""
Hallucinations & why they happen, hands-on.

A hallucination is fluent, confident output that is false or unsupported. This
file builds a toy "model" that answers "When was <person> born?" and shows,
using numpy only:

  Part A  Why it happens: the model always produces a likely-looking answer,
          even for a person it knows nothing about.
  Part B  Why training and scoring encourage guessing: if wrong answers cost
          nothing, guessing beats saying "I don't know".
  Part C  Detecting it: ask several times. Known facts come back the same;
          made-up ones scatter (self-consistency).
  Part D  Grounding: put a source in the prompt and only answer from it.
  Part E  Abstaining: trade a little coverage for far fewer wrong answers.

Run:
    python3 09_hallucinations.py
"""

import numpy as np

rng = np.random.default_rng(3)

YEARS = np.arange(1900, 2001)

# What the toy model "learned" in pretraining. Famous people appeared many times,
# so their birth year is a sharp peak. Rare people appeared once or twice, so the
# peak is weak. Unknown people never appeared at all.
PEOPLE = {
    # name: (true year, how many times the fact appeared in training)
    "Ada Rivers": (1952, 400),
    "Leo Marsh": (1968, 120),
    "Noor Haddad": (1981, 2),
    "Ivan Petrov-Lund": (1947, 1),
    "Priya Castellano": (1990, 0),
    "Tomas Ekwueme": (1975, 0),
}


def year_prior():
    """Birth years in general: most people in the training text were born mid-century."""
    p = np.exp(-0.5 * ((YEARS - 1960) / 18) ** 2)
    return p / p.sum()


def model_distribution(name):
    """The model's probability for each year, given the name.

    Every appearance in training adds evidence for the true year. With no evidence
    the model falls back to the general prior: it still has a 'most likely' year.
    """
    true_year, seen = PEOPLE[name]
    logits = np.log(year_prior())
    if seen:
        logits = logits + 2.0 * np.log1p(seen) * (YEARS == true_year)
    p = np.exp(logits - logits.max())
    return p / p.sum()


def answer(name, temperature=1.0):
    p = model_distribution(name)
    if temperature != 1.0:
        p = p ** (1 / temperature)
        p /= p.sum()
    return int(rng.choice(YEARS, p=p))


def main():
    print("=" * 72)
    print("Part A: the model always has an answer")
    print("=" * 72)
    for name, (true_year, seen) in PEOPLE.items():
        p = model_distribution(name)
        top = int(YEARS[np.argmax(p)])
        verdict = "correct" if top == true_year else "WRONG  "
        print(
            f"  {name:<18} seen {seen:>3}x  says: born in {top}  "
            f"(model's confidence {p.max():.2f})  {verdict} (true {true_year})"
        )
    print("Every answer is a fluent, specific year. Nothing in the text tells you which ones")
    print("are made up: the model predicts what a plausible answer looks like, not what it knows.")
    print("Rarely seen facts are the danger zone: the top answer may be right, but with so little")
    print("confidence that sampling often picks something else.\n")

    print("=" * 72)
    print("Part B: why guessing gets rewarded")
    print("=" * 72)
    p_right = 0.03  # a blind guess at an unknown birth year is right about 3% of the time
    print(f"An unknown person: a guess is right {p_right:.0%} of the time.")
    for name, wrong_cost in (("accuracy only (wrong = 0)", 0.0), ("wrong answers cost 1 point", 1.0)):
        guess = p_right * 1 - (1 - p_right) * wrong_cost
        print(f"  scoring '{name}': guess scores {guess:+.2f}, 'I don't know' scores +0.00")
    print("If a benchmark (or a training signal) only counts correct answers, a model that always")
    print("guesses looks better than one that admits it doesn't know. Penalise confident errors")
    print("and abstaining starts to win. That's one reason models were pushed toward guessing.\n")

    print("=" * 72)
    print("Part C: detect it by asking several times (self-consistency)")
    print("=" * 72)
    agreement = {}
    for name, (true_year, _) in PEOPLE.items():
        samples = [answer(name) for _ in range(10)]
        values, counts = np.unique(samples, return_counts=True)
        best = int(values[np.argmax(counts)])
        agreement[name] = counts.max() / len(samples)
        print(f"  {name:<18} 10 answers: {' '.join(str(s) for s in samples)}   agreement {agreement[name]:.0%}")
    print("Well-known facts come back the same every time. Rare and unknown ones scatter. Low agreement is a")
    print("warning sign. It is easy to compute, but costs extra calls.\n")

    print("=" * 72)
    print("Part D: grounding = answer from a source you provide")
    print("=" * 72)
    source = {"Priya Castellano": 1990, "Noor Haddad": 1981}  # e.g. rows retrieved from your database

    def grounded_answer(name):
        if name in source:
            return f"{source[name]} (from the provided source)"
        return "I don't know: it isn't in the provided source."

    for name in ("Priya Castellano", "Noor Haddad", "Tomas Ekwueme"):
        print(f"  {name:<18} -> {grounded_answer(name)}")
    print("With the fact in the prompt the model can copy it instead of guessing. Telling it to say")
    print("'I don't know' when the source is silent matters as much as the source itself.\n")

    print("=" * 72)
    print("Part E: abstain when unsure, and measure the trade-off")
    print("=" * 72)
    questions = [n for n in PEOPLE for _ in range(50)]
    print(f"  {'threshold':>10} {'answered':>10} {'right':>7} {'wrong':>7} {'abstained':>10}")
    for threshold in (0.0, 0.5, 0.8):
        right = wrong = abstain = 0
        for name in questions:
            samples = [answer(name) for _ in range(5)]
            values, counts = np.unique(samples, return_counts=True)
            if counts.max() / 5 < threshold:
                abstain += 1
            elif int(values[np.argmax(counts)]) == PEOPLE[name][0]:
                right += 1
            else:
                wrong += 1
        n = len(questions)
        print(f"  {threshold:>10.1f} {(right + wrong) / n:>10.0%} {right / n:>7.0%} {wrong / n:>7.0%} {abstain / n:>10.0%}")
    print("Raising the bar answers fewer questions but cuts wrong answers sharply. Which point is")
    print("right depends on the product: a wrong drug dose is worse than 'please check with a")
    print("pharmacist'; a wrong movie suggestion costs little.")


if __name__ == "__main__":
    main()
