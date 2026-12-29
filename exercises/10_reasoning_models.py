"""
Reasoning / extended-thinking models, hands-on.

A reasoning model writes out intermediate steps (its "thinking") before the final
answer. That spends extra tokens at answer time ("test-time compute") to get hard,
multi-step problems right. This file simulates the idea with numpy only:

  Part A  Answering directly vs thinking step by step on multi-step sums.
  Part B  A thinking budget: more thinking helps, with diminishing returns.
  Part C  Checking work: a verify-and-retry loop catches mistakes.
  Part D  How reasoning is trained: reward only verifiable answers (RL), and the
          model learns on its own that working it out pays.
  Part E  The cost: tokens and time per task, and when NOT to use it.

The "model" here is a noisy calculator, not a neural network, but the trade-offs
(accuracy vs tokens vs latency) are the same ones you tune in a real API.

Run:
    python3 10_reasoning_models.py
"""

import numpy as np

rng = np.random.default_rng(11)

# Error rates of our noisy "model".
def direct_step_error(j):
    """Error rate of the j-th step done "in its head" (j = 0, 1, ...): the more it has
    to hold in mind without writing anything down, the easier it is to slip."""
    return 0.02 + 0.03 * j


WRITTEN_STEP_ERROR = 0.03  # each addition when it writes the step down
CHECK_CATCH_RATE = 0.8  # how often re-checking a written step spots a mistake

TOKENS_DIRECT = 6  # just the answer
TOKENS_PER_STEP = 14  # e.g. "12 + 7 = 19, carry on with 19 + ..."
TOKENS_PER_CHECK = 10
TOKENS_PER_SECOND = 80  # rough output speed for timing estimates


def make_problem(n_steps):
    return rng.integers(10, 99, size=n_steps + 1)


def noisy_add(a, b, error_rate):
    if rng.random() < error_rate:
        return a + b + int(rng.choice([-10, -1, 1, 10]))  # a typical slip
    return a + b


def answer_direct(nums):
    total = int(nums[0])
    for j, x in enumerate(nums[1:]):
        total = noisy_add(total, int(x), direct_step_error(j))
    return total, TOKENS_DIRECT


def answer_thinking(nums, budget_steps=None, check=False):
    """Write each step down. If the budget runs out, guess the rest directly."""
    total, tokens = int(nums[0]), 0
    for i, x in enumerate(nums[1:]):
        if budget_steps is not None and i >= budget_steps:
            total = noisy_add(total, int(x), direct_step_error(i - budget_steps))
            continue
        step = noisy_add(total, int(x), WRITTEN_STEP_ERROR)
        tokens += TOKENS_PER_STEP
        if check:
            tokens += TOKENS_PER_CHECK
            while step != total + int(x) and rng.random() < CHECK_CATCH_RATE:
                step = noisy_add(total, int(x), WRITTEN_STEP_ERROR)  # spotted it: redo the step
                tokens += TOKENS_PER_STEP + TOKENS_PER_CHECK
        total = step
    return total, tokens + TOKENS_DIRECT


def accuracy(method, n_steps, trials=3000, **kw):
    right, tokens = 0, 0
    for _ in range(trials):
        nums = make_problem(n_steps)
        got, t = method(nums, **kw)
        right += got == int(nums.sum())
        tokens += t
    return right / trials, tokens / trials


def main():
    print("=" * 72)
    print("Part A: answer directly vs think step by step")
    print("=" * 72)
    print(f"  {'steps':>5} {'direct':>8} {'thinking':>9} {'tokens (direct / thinking)':>30}")
    for n in (1, 3, 6, 10):
        a_dir, t_dir = accuracy(answer_direct, n)
        a_cot, t_cot = accuracy(answer_thinking, n)
        print(f"  {n:>5} {a_dir:>8.0%} {a_cot:>9.0%} {t_dir:>18.0f} / {t_cot:.0f}")
    print("Easy problems: both are fine. As steps pile up, the direct answer falls apart,")
    print("because every hidden step can slip. Writing steps down keeps each one small.\n")

    print("=" * 72)
    print("Part B: a thinking budget (10-step problems)")
    print("=" * 72)
    for budget in (0, 2, 5, 8, 10):
        acc, tok = accuracy(answer_thinking, 10, budget_steps=budget)
        print(f"  budget {budget:>2} steps  accuracy {acc:>4.0%}  avg tokens {tok:>5.0f}  {'█' * int(acc * 40)}")
    print("More thinking buys more accuracy, paid for in tokens. Real APIs expose this as an")
    print("effort level or a token budget. In real models the gains flatten out: past some point")
    print("extra thinking adds cost and time but little accuracy.\n")

    print("=" * 72)
    print("Part C: check your work (verify and retry)")
    print("=" * 72)
    for n in (6, 10):
        a1, t1 = accuracy(answer_thinking, n)
        a2, t2 = accuracy(answer_thinking, n, check=True)
        print(f"  {n:>2} steps  thinking {a1:.0%} ({t1:.0f} tokens)  ->  thinking + checking {a2:.0%} ({t2:.0f} tokens)")
    print("Reasoning models learn habits like 'wait, let me check that' because they pay off.\n")

    print("=" * 72)
    print("Part D: how it's trained, reinforcement learning on verifiable answers")
    print("=" * 72)
    print("Each task: the model picks a strategy, we check the final answer with code")
    print("(reward 1 if right, else 0), and nudge it toward strategies that earned reward.")
    strategies = ["answer directly", "think step by step", "think + check"]
    methods = [
        lambda nums: answer_direct(nums),
        lambda nums: answer_thinking(nums),
        lambda nums: answer_thinking(nums, check=True),
    ]
    prefs = np.zeros(3)  # the policy: a preference score per strategy
    lr = 0.05
    for step in range(1, 3001):
        probs = np.exp(prefs - prefs.max())
        probs /= probs.sum()
        k = int(rng.choice(3, p=probs))
        nums = make_problem(int(rng.integers(1, 11)))
        got, _ = methods[k](nums)
        reward = float(got == int(nums.sum()))
        baseline = 0.6
        grad = -probs
        grad[k] += 1.0
        prefs += lr * (reward - baseline) * grad  # REINFORCE: more of what got rewarded
        if step in (1, 300, 1000, 3000):
            shown = "  ".join(f"{s} {p:.2f}" for s, p in zip(strategies, probs))
            print(f"  after {step:>4} tasks: {shown}")
    print("No one showed it worked examples. Rewarding correct final answers was enough for")
    print("'think, then check' to win. That's the core idea behind training reasoning models:")
    print("reinforcement learning on tasks with checkable answers (maths, code with tests).\n")

    print("=" * 72)
    print("Part E: the price, and when not to use it")
    print("=" * 72)
    tasks = [("classify a support ticket", 1), ("sum 3 numbers", 3), ("10-step calculation", 10)]
    for name, n in tasks:
        a_dir, t_dir = accuracy(answer_direct, n, trials=1000)
        a_th, t_th = accuracy(answer_thinking, n, trials=1000, check=True)
        print(
            f"  {name:<26} direct {a_dir:>4.0%} in {t_dir / TOKENS_PER_SECOND:.2f}s   "
            f"reasoning {a_th:>4.0%} in {t_th / TOKENS_PER_SECOND:.2f}s ({t_th / t_dir:.0f}x tokens)"
        )
    print("Thinking tokens are billed (as output tokens) and add latency. Use reasoning for")
    print("multi-step problems: maths, code, planning, agents. For simple tasks it mostly costs")
    print("more and answers slower. Pick the lowest effort level that passes your evals.")


if __name__ == "__main__":
    main()
