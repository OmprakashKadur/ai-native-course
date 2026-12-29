"""
Model landscape: choosing a model, hands-on.

There are dozens of good models: closed APIs (Claude, GPT, Gemini) and open-weight
families (Llama, Mistral, Qwen, DeepSeek and more). Names and prices change every
few months, so this file teaches the part that lasts: how to compare models for
YOUR workload. Using numpy only, it:

  Part A  Estimates monthly cost per model for a real workload.
  Part B  Filters by hard requirements (quality bar, context, self-hosting).
  Part C  Routes easy requests to a cheap model and hard ones to a strong one.
  Part D  Works out when self-hosting an open-weight model beats paying per token.
  Part E  Runs a tiny eval, because benchmarks don't know your task.

The model names below are made up and the numbers are illustrative. Look up real
prices on each provider's pricing page before deciding.

Run:
    python3 12_model_landscape.py
"""

import numpy as np

rng = np.random.default_rng(8)

# name, quality (0-100 on a general benchmark), $/M input, $/M output,
# context (K tokens), tokens/second, open weights?
MODELS = [
    ("frontier-xl", 92, 5.00, 25.00, 1000, 60, False),
    ("balanced-m", 86, 3.00, 15.00, 1000, 90, False),
    ("fast-s", 76, 1.00, 5.00, 200, 180, False),
    ("open-large", 84, 0.90, 0.90, 128, 70, True),
    ("open-small", 70, 0.10, 0.10, 128, 250, True),
]
NAMES = [m[0] for m in MODELS]


def monthly_cost(model, requests, in_tok, out_tok):
    _, _, p_in, p_out, *_ = model
    return requests * (in_tok * p_in + out_tok * p_out) / 1e6


def main():
    print("=" * 72)
    print("Part A: what would this workload cost per month?")
    print("=" * 72)
    workloads = [
        ("support chatbot", 300_000, 1_500, 300),
        ("document summaries", 20_000, 12_000, 800),
        ("ticket classifier", 2_000_000, 400, 5),
    ]
    header = f"  {'model':<12}" + "".join(f"{w[0]:>22}" for w in workloads)
    print(header)
    for m in MODELS:
        row = f"  {m[0]:<12}"
        for _, n, i, o in workloads:
            row += f"{'$' + format(monthly_cost(m, n, i, o), ',.0f'):>22}"
        print(row)
    print("The same workload can cost 50x more on one model than another. Output tokens are")
    print("usually the expensive part, so long answers cost more than long prompts.\n")

    print("=" * 72)
    print("Part B: filter by what you can't compromise on")
    print("=" * 72)
    needs = [
        ("summaries of 300K-token contracts", dict(min_quality=80, min_context=300)),
        ("must run on our own servers (data can't leave)", dict(min_quality=80, open_only=True)),
        ("classifier, quality 70+ is enough", dict(min_quality=70)),
    ]
    workload_for = {
        "summaries of 300K-token contracts": (20_000, 300_000, 1_000),
        "must run on our own servers (data can't leave)": (300_000, 1_500, 300),
        "classifier, quality 70+ is enough": (2_000_000, 400, 5),
    }
    for need, rule in needs:
        ok = [
            m
            for m in MODELS
            if m[1] >= rule.get("min_quality", 0)
            and m[4] >= rule.get("min_context", 0)
            and (m[6] or not rule.get("open_only"))
        ]
        n, i, o = workload_for[need]
        ok.sort(key=lambda m: monthly_cost(m, n, i, o))
        names = ", ".join(f"{m[0]} (${monthly_cost(m, n, i, o):,.0f})" for m in ok) or "none"
        print(f"  {need}\n    -> {names}")
    print("Hard requirements (context length, hosting, licence, region) cut the list first.")
    print("Then pick the cheapest model that clears your quality bar, not the 'best' one.\n")

    print("=" * 72)
    print("Part C: route requests: cheap model first, escalate the hard ones")
    print("=" * 72)
    n = 300_000
    difficulty = rng.beta(2, 5, size=n)  # most support questions are easy
    hard = difficulty > 0.5
    strong, cheap = MODELS[1], MODELS[2]
    all_strong = monthly_cost(strong, n, 1_500, 300)
    routed = monthly_cost(cheap, (~hard).sum(), 1_500, 300) + monthly_cost(strong, hard.sum(), 1_500, 300)
    routed += monthly_cost(cheap, n, 200, 5)  # a tiny classification call to decide the route
    print(f"  {hard.mean():.0%} of requests are hard")
    print(f"  everything on {strong[0]:<12} ${all_strong:>9,.0f} / month")
    print(f"  routed (cheap + escalate)  ${routed:>9,.0f} / month  ({1 - routed / all_strong:.0%} saved)")
    print("Routing (a 'model cascade') is one of the biggest cost levers in production.\n")

    print("=" * 72)
    print("Part D: self-host an open-weight model, or pay per token?")
    print("=" * 72)
    gpu_per_hour = 4.0  # illustrative price for a GPU server that can run open-large
    tokens_per_sec = 1_500  # with batching, one server serves many users at once
    capacity = tokens_per_sec * 3600 * 24 * 30  # tokens per month at 100% busy
    fixed = gpu_per_hour * 24 * 30
    print(f"  one GPU server: ${fixed:,.0f}/month, up to {capacity / 1e9:.1f}B tokens/month if always busy")
    blended = (5 * 3.00 + 15.00) / 6  # balanced-m, assuming 5 input tokens per output token
    print(f"  compared with sending the same traffic to balanced-m at about ${blended:.2f}/M tokens:")
    for monthly_tokens in (50e6, 1e9, 5e9, 20e9):
        servers = int(np.ceil(monthly_tokens / (capacity * 0.6)))  # plan for 60% utilisation
        self_cost = servers * fixed
        api_cost = monthly_tokens * blended / 1e6
        cheaper = "self-host" if self_cost < api_cost else "API"
        print(
            f"  {monthly_tokens / 1e6:>7,.0f}M tokens/month: API ${api_cost:>8,.0f}   "
            f"self-host ${self_cost:>8,.0f} ({servers} server{'s' if servers > 1 else ''})  -> {cheaper}"
        )
    print("Self-hosting pays off only at high, steady volume, and you also pay engineers to run it.")
    print("Hosted APIs for open models are often cheaper still. Other reasons to self-host: data")
    print("control, customisation (fine-tuning), or running without internet access.\n")

    print("=" * 72)
    print("Part E: benchmarks vs your own eval")
    print("=" * 72)
    # Each model's true accuracy on YOUR task differs from its benchmark rank.
    true_acc = {"frontier-xl": 0.91, "balanced-m": 0.90, "fast-s": 0.88, "open-large": 0.80, "open-small": 0.62}
    eval_size = 200
    print(f"  {'model':<12} {'benchmark':>9} {'your eval (' + str(eval_size) + ' examples)':>26} {'cost/1K requests':>18}")
    for m in MODELS:
        acc = rng.binomial(eval_size, true_acc[m[0]]) / eval_size
        cost = monthly_cost(m, 1000, 1_500, 300)
        print(f"  {m[0]:<12} {m[1]:>9} {acc:>26.0%} {'$' + format(cost, '.2f'):>18}")
    print("On this task the cheap fast-s is nearly as good as the top models at a fraction of")
    print("the price. You only find that out by testing on your own examples. Re-run the eval")
    print("when new models come out: the landscape changes every few months.")


if __name__ == "__main__":
    main()
