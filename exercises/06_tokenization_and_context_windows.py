"""
Tokenization, tokens & context windows, hands-on.

LLMs don't read letters or words. They read TOKENS: chunks of text from a fixed
vocabulary. In this file you build a tiny BPE (Byte Pair Encoding) tokenizer, the
same idea real LLM tokenizers use, and then use it to see:

  Part A  Training BPE: start from single characters, merge the most common pair, repeat
  Part B  Encoding and decoding text with the learned merges
  Part C  Why common words are 1 token and rare words are several
  Part D  Characters vs words vs tokens (and why "~4 characters per token" is only a rule of thumb)
  Part E  A context window: fitting a chat into a fixed token budget (and what gets dropped)
  Part F  Estimating cost from token counts

Only the Python standard library is used.

Run:
    python3 06_tokenization_and_context_windows.py
    python3 06_tokenization_and_context_windows.py "Your own sentence to tokenize"
"""

import re
import sys
from collections import Counter

# A small training corpus. Real tokenizers train on terabytes of text; the idea is the same.
CORPUS = """
the cat sat on the mat. the cat ate the rat. the rat ran from the cat.
a model reads tokens. the model predicts the next token. tokens are pieces of text.
training a model takes time. the model learns from the training data.
the context window is the number of tokens the model can read at once.
when the chat gets longer than the context window, the oldest messages are dropped.
tokenization splits text into tokens. a tokenizer has a vocabulary of tokens.
the cat and the rat are friends now. the model is reading the text again and again.
What is a token? A token is a piece of text. What is the context window? It is what the model can see.
You are a helpful tutor. Answer the question. The chat gets longer. My name is not important here.
When the messages are too long, what happens? The model can only read what is in the window.
""" * 3

NUM_MERGES = 150

# Split text into "words", keeping a leading space attached (like GPT-style tokenizers do).
PRETOKENIZE = re.compile(r" ?[A-Za-z]+| ?[0-9]+| ?[^\sA-Za-z0-9]+|\s+")


def pretokenize(text):
    return PRETOKENIZE.findall(text)


# ---------------------------------------------------------------------------
# Part A: train BPE
# ---------------------------------------------------------------------------
def train_bpe(text, num_merges, verbose=True):
    # Each word starts as a tuple of single characters. Count how often each word appears.
    words = Counter(tuple(w) for w in pretokenize(text))
    merges = []  # ordered list of (a, b): the learned rules, in the order they were learned
    # Start with every printable ASCII character, so any English text can be encoded,
    # even letters that never appear in the corpus. (Real tokenizers start from all 256 bytes.)
    vocab = sorted({chr(c) for c in range(32, 127)} | {ch for w in words for ch in w})
    if verbose:
        print(f"Start: {len(vocab)} single-character tokens (every printable character)")
    for step in range(num_merges):
        pairs = Counter()
        for w, n in words.items():
            for a, b in zip(w, w[1:]):
                pairs[(a, b)] += n
        if not pairs:
            break
        (a, b), count = pairs.most_common(1)[0]
        merges.append((a, b))
        vocab.append(a + b)
        words = Counter({merge_word(w, a, b): n for w, n in words.items()})
        if verbose and (step < 12 or step % 25 == 24):
            print(f"  merge {step + 1:>2}: {show(a)} + {show(b)} -> {show(a + b):<12} (seen {count} times)")
    if verbose:
        print(f"End: {len(vocab)} tokens in the vocabulary after {len(merges)} merges")
    return merges, vocab


def merge_word(word, a, b):
    out, i = [], 0
    while i < len(word):
        if i < len(word) - 1 and word[i] == a and word[i + 1] == b:
            out.append(a + b)
            i += 2
        else:
            out.append(word[i])
            i += 1
    return tuple(out)


def show(tok):
    return "'" + tok.replace(" ", "▁") + "'"  # ▁ makes the leading space visible


# ---------------------------------------------------------------------------
# Part B: encode and decode
# ---------------------------------------------------------------------------
def encode(text, merges, vocab):
    ids = {tok: i for i, tok in enumerate(vocab)}
    tokens = []
    for w in pretokenize(text):
        parts = tuple(w)
        for a, b in merges:  # apply the rules in the order they were learned
            parts = merge_word(parts, a, b)
        tokens.extend(parts)
    # Characters outside the base vocabulary (e.g. é or emoji) get id -1 here. Real tokenizers
    # work on bytes, so they can always fall back to single bytes and never hit an unknown.
    return tokens, [ids.get(t, -1) for t in tokens]


def decode(token_ids, vocab):
    return "".join(vocab[i] if i >= 0 else "?" for i in token_ids)


# ---------------------------------------------------------------------------
# Part E: context window
# ---------------------------------------------------------------------------
def fit_to_window(messages, count_tokens, window, reserve_for_answer):
    """Keep the system prompt, then as many of the NEWEST messages as fit."""
    budget = window - reserve_for_answer
    system, rest = messages[0], messages[1:]
    used = count_tokens(system[1])
    kept = []
    for role, text in reversed(rest):
        n = count_tokens(text)
        if used + n > budget:
            break
        kept.insert(0, (role, text))
        used += n
    return [system] + kept, used


def main():
    print("=" * 70)
    print("Part A: training a BPE tokenizer on a small corpus")
    print("=" * 70)
    merges, vocab = train_bpe(CORPUS, NUM_MERGES)

    def count(text):
        return len(encode(text, merges, vocab)[0])

    print("\n" + "=" * 70)
    print("Part B: encode text into tokens and ids, then decode it back")
    print("=" * 70)
    sentence = sys.argv[1] if len(sys.argv) > 1 else "the model reads the context window"
    tokens, ids = encode(sentence, merges, vocab)
    print(f"text:    {sentence!r}")
    print(f"tokens:  {' '.join(show(t) for t in tokens)}")
    print(f"ids:     {ids}")
    print(f"decoded: {decode(ids, vocab)!r}")
    print(f"=> {len(sentence)} characters, {len(sentence.split())} words, {len(tokens)} tokens")

    print("\n" + "=" * 70)
    print("Part C: common words become one token, rare words get split into pieces")
    print("=" * 70)
    for word in [" the", " model", " tokens", " cat", " catapult", " strawberry", " tokenization", " Tokenization", " 2026"]:
        toks = encode(word, merges, vocab)[0]
        print(f"  {show(word):<16} -> {len(toks)} token(s): {' '.join(show(t) for t in toks)}")
    print("  Notice ' Tokenization' (capital T) splits differently from ' tokenization'.")
    print("  Case, spaces and spelling all change the tokens. The model never 'sees' letters directly,")
    print("  which is why LLMs can struggle to count the r's in 'strawberry'.")

    print("\n" + "=" * 70)
    print("Part D: characters vs words vs tokens")
    print("=" * 70)
    samples = {
        "familiar text": "the model reads tokens from the context window",
        "new words": "photosynthesis converts sunlight into chemical energy",
        "numbers/code": "x = 3.14159 * r ** 2  # area 2026-12-29",
    }
    for name, text in samples.items():
        n = count(text)
        print(f"  {name:<14} {len(text):>3} chars, {len(text.split()):>2} words, {n:>3} tokens"
              f"  -> {len(text) / n:.1f} chars/token")
    print("  Text the tokenizer was trained on packs into few tokens. Unfamiliar words, numbers and")
    print("  code (and many non-English languages) need more tokens for the same length of text.")

    print("\n" + "=" * 70)
    print("Part E: a chat that doesn't fit in the context window")
    print("=" * 70)
    chat = [
        ("system", "You are a helpful tutor. Answer briefly."),
        ("user", "What is a token?"),
        ("assistant", "A token is a piece of text the model reads, often part of a word."),
        ("user", "And what is the context window?"),
        ("assistant", "It is the number of tokens the model can read at once, including its answer."),
        ("user", "My name is Sam. What happens when the chat gets too long?"),
        ("assistant", "The oldest messages must be dropped or summarised to make room."),
        ("user", "So what is my name?"),
    ]
    total = sum(count(t) for _, t in chat)
    reserve = 20
    print(f"  the whole chat is {total} tokens; {reserve} tokens are kept free for the answer")
    # A window just big enough for the system prompt and the last three messages
    # (one of them says "My name is Sam")...
    roomy = count(chat[0][1]) + sum(count(t) for _, t in chat[-3:]) + reserve
    # ...and one just 1 token too small for that.
    tight = roomy - 1
    for window in (roomy, tight):
        kept, used = fit_to_window(chat, count, window, reserve)
        print(f"\n  context window = {window} tokens")
        for role, text in chat:
            mark = "kept   " if (role, text) in kept else "dropped"
            print(f"    [{mark}] {role:<9} ({count(text):>2} tok) {text[:50]}")
        print(f"    sent: {used} tokens + up to {reserve} for the answer = {used + reserve} <= {window}")
        knows = any("Sam" in t for _, t in kept)
        print(f"    can the model answer 'what is my name?'  {'yes' if knows else 'NO: it never saw that message'}")
    print("\n  The model didn't 'forget' Sam. The message simply wasn't in its input any more.")

    print("\n" + "=" * 70)
    print("Part F: what does a request cost?")
    print("=" * 70)
    # Example prices only, to show the arithmetic. Check your provider's pricing page for real numbers.
    price_in, price_out = 3.00, 15.00  # dollars per 1 million tokens
    in_tokens, out_tokens, requests_per_day = 2_000, 500, 10_000
    per_request = in_tokens / 1e6 * price_in + out_tokens / 1e6 * price_out
    print(f"  example prices: ${price_in}/M input tokens, ${price_out}/M output tokens")
    print(f"  one request: {in_tokens} in + {out_tokens} out = ${per_request:.4f}")
    print(f"  {requests_per_day:,} requests a day = ${per_request * requests_per_day:,.2f}/day,"
          f" ${per_request * requests_per_day * 30:,.0f}/month")
    print("  Output tokens usually cost several times more than input tokens, and every turn of a chat")
    print("  re-sends the whole history as input, so long chats get more expensive per message.")


if __name__ == "__main__":
    main()
