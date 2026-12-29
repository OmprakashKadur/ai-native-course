"""
Multimodal models (vision, audio), hands-on.

A multimodal model reads more than text. The trick is always the same: turn the
image or sound into a sequence of vectors ("tokens") that live in the same space
as text tokens, then let the transformer read them all together. This file shows
the pieces with numpy only:

  Part A  Images -> patches -> tokens (how a vision transformer sees a picture),
          and why image size drives token count and cost.
  Part B  A shared space for images and text: train a tiny CLIP-style model with
          a contrastive loss, then classify and search images with plain text.
  Part C  Audio -> spectrogram frames -> tokens, and a toy "transcription".
  Part D  Putting it together: what a multimodal request costs.

Run:
    python3 11_multimodal_models.py
"""

import numpy as np

rng = np.random.default_rng(5)
S = 16  # our images are 16 x 16 grayscale


# ---------------------------------------------------------------------------
# Tiny synthetic images: a circle, square or triangle, small or big, anywhere.
# ---------------------------------------------------------------------------
def draw(shape, size):
    img = np.zeros((S, S))
    r = 3 if size == "small" else 6
    cy, cx = rng.integers(r, S - r, size=2)
    yy, xx = np.mgrid[0:S, 0:S]
    if shape == "circle":
        mask = (yy - cy) ** 2 + (xx - cx) ** 2 <= r * r
    elif shape == "square":
        mask = (abs(yy - cy) <= r - 1) & (abs(xx - cx) <= r - 1)
    else:  # triangle pointing up
        mask = (yy >= cy - r) & (yy <= cy + r) & (abs(xx - cx) <= (yy - (cy - r)) / 2)
    img[mask] = 1.0
    return np.clip(img + rng.normal(0, 0.15, img.shape), 0, 1)


def to_patches(img, p):
    """Cut an image into p x p patches and flatten each one: one row per patch."""
    h, w = img.shape
    return img.reshape(h // p, p, w // p, p).swapaxes(1, 2).reshape(-1, p * p)


def ascii_image(img):
    chars = " .:-=+*#%@"
    return ["".join(chars[min(9, int(v * 9.99))] * 2 for v in row) for row in img]


# ---------------------------------------------------------------------------
# Part B helpers: image features and text features
# ---------------------------------------------------------------------------
SHAPES = ["circle", "square", "triangle"]
SIZES = ["small", "big"]
VOCAB = ["a", "small", "big", "circle", "square", "triangle"]


def image_features(img):
    """Patch statistics (how full each 4x4 patch is) plus simple shape cues.

    Hand-made features keep this file small. In a real CLIP the image encoder is a
    vision transformer that learns its own features from the patches.
    """
    patches = to_patches(img, 4)  # 16 patches of 16 pixels
    fill = patches.mean(axis=1)
    on = img > 0.5
    rows, cols = on.any(axis=1).sum(), on.any(axis=0).sum()
    area = on.sum()
    box = max(1, rows * cols)
    ys, xs = np.nonzero(on)
    if len(ys):
        top = on[ys.min() : ys.min() + max(1, rows // 3)].sum(axis=1).mean()
        bottom = on[ys.max() - max(1, rows // 3) + 1 : ys.max() + 1].sum(axis=1).mean()
    else:
        top = bottom = 0.0
    taper = (bottom - top) / max(1, cols)  # triangles are narrow at the top, wide at the bottom
    feats = np.concatenate([np.sort(fill)[::-1][:8], [area / 100, rows / S, cols / S, area / box, taper]])
    return feats


def text_features(caption):
    words = caption.split()
    return np.array([words.count(w) for w in VOCAB], dtype=float)


def l2norm(x):
    return x / np.linalg.norm(x, axis=-1, keepdims=True)


def train_clip(images, captions, dim=8, steps=1500, lr=0.5, tau=0.1):
    """Learn two linear maps so matching (image, caption) pairs point the same way.

    Contrastive (InfoNCE) loss: in a batch, each image should be most similar to its
    own caption, and each caption to its own image.
    """
    X = np.array([image_features(i) for i in images])
    mu, sd = X.mean(0), X.std(0) + 1e-6
    X = (X - mu) / sd
    T = np.array([text_features(c) for c in captions])
    Wi = rng.normal(0, 0.3, (X.shape[1], dim))
    Wt = rng.normal(0, 0.3, (T.shape[1], dim))
    n = len(X)
    for step in range(steps):
        idx = rng.choice(n, size=32, replace=False)
        x, t = X[idx], T[idx]
        zi, zt = x @ Wi, t @ Wt
        ni, nt = np.linalg.norm(zi, axis=1, keepdims=True), np.linalg.norm(zt, axis=1, keepdims=True)
        ei, et = zi / ni, zt / nt
        logits = ei @ et.T / tau
        # softmax over rows (image -> caption) and over columns (caption -> image)
        pr = np.exp(logits - logits.max(1, keepdims=True))
        pr /= pr.sum(1, keepdims=True)
        pc = np.exp(logits - logits.max(0, keepdims=True))
        pc /= pc.sum(0, keepdims=True)
        same = (np.array(captions)[idx][:, None] == np.array(captions)[idx][None, :]).astype(float)
        target_r = same / same.sum(1, keepdims=True)
        target_c = same / same.sum(0, keepdims=True)
        dlogits = ((pr - target_r) + (pc - target_c)) / (2 * len(idx) * tau)
        dei, det = dlogits @ et, dlogits.T @ ei
        # backprop through the normalisation
        dzi = (dei - ei * (dei * ei).sum(1, keepdims=True)) / ni
        dzt = (det - et * (det * et).sum(1, keepdims=True)) / nt
        Wi -= lr * x.T @ dzi
        Wt -= lr * t.T @ dzt
    return Wi, Wt, mu, sd


def embed_image(img, model):
    Wi, _, mu, sd = model
    return l2norm(((image_features(img) - mu) / sd) @ Wi)


def embed_text(caption, model):
    _, Wt, _, _ = model
    return l2norm(text_features(caption) @ Wt)


# ---------------------------------------------------------------------------
# Part C helpers: audio
# ---------------------------------------------------------------------------
SR = 8000  # samples per second
NOTES = {"do": 262, "re": 294, "mi": 330, "sol": 392, "la": 440}


def tone_sequence(names, seconds_each=0.25):
    t = np.arange(int(SR * seconds_each)) / SR
    wave = np.concatenate([np.sin(2 * np.pi * NOTES[n] * t) for n in names])
    return wave + rng.normal(0, 0.3, wave.shape)


def spectrogram(wave, frame=800, hop=400):
    """Short slices of sound -> how much of each frequency is in each slice."""
    window = np.hanning(frame)
    frames = [wave[i : i + frame] * window for i in range(0, len(wave) - frame + 1, hop)]
    return np.abs(np.fft.rfft(np.array(frames), axis=1))


def main():
    print("=" * 72)
    print("Part A: an image becomes a sequence of patch tokens")
    print("=" * 72)
    img = draw("circle", "big")
    for line in ascii_image(img):
        print("   " + line)
    patches = to_patches(img, 4)
    W_embed = rng.normal(0, 0.1, (16, 32))  # learned in a real model
    tokens = patches @ W_embed
    print(f"\n16x16 image -> {patches.shape[0]} patches of 4x4 pixels -> {tokens.shape[0]} tokens of size {tokens.shape[1]}")
    print("Each patch is flattened and projected into a vector, exactly like a word embedding.")
    print("A position embedding tells the model where each patch sits. Then image tokens and")
    print("text tokens go through the same transformer.\n")
    print("Token count grows with resolution (patch size 16, as many vision encoders use):")
    for side in (224, 512, 1024, 2048):
        n = (side // 16) ** 2
        print(f"  {side:>4} x {side:<4} -> {n:>6,} patches")
    print("That's why APIs resize large images and charge by image size: a big photo can cost")
    print("as much as thousands of words. Send the smallest size that keeps the detail you need.\n")

    print("=" * 72)
    print("Part B: one space for images and text (a tiny CLIP)")
    print("=" * 72)
    held_out = ("small", "triangle")  # never shown during training
    images, captions = [], []
    for _ in range(1200):
        size, shape = rng.choice(SIZES), rng.choice(SHAPES)
        if (size, shape) == held_out:
            continue
        images.append(draw(shape, size))
        captions.append(f"a {size} {shape}")
    model = train_clip(images, captions)
    print(f"trained on {len(images)} (image, caption) pairs; 'a small triangle' was never shown\n")

    labels = [f"a {sz} {sh}" for sz in SIZES for sh in SHAPES]
    label_vecs = np.array([embed_text(c, model) for c in labels])
    print("zero-shot classification: embed the image, embed every caption, pick the closest")
    total_right = 0
    for sz in SIZES:
        for sh in SHAPES:
            right = 0
            for _ in range(40):
                v = embed_image(draw(sh, sz), model)
                right += labels[int(np.argmax(label_vecs @ v))] == f"a {sz} {sh}"
            total_right += right
            note = "   <- never seen in training" if (sz, sh) == held_out else ""
            print(f"  a {sz:<5} {sh:<8}  {right / 40:>4.0%} correct{note}")
    print(f"  overall {total_right / (40 * len(labels)):.0%} (chance would be {1 / len(labels):.0%})\n")

    print("text search over a photo library: 'a big square'")
    library = [(sh, sz, draw(sh, sz)) for sh in SHAPES for sz in SIZES for _ in range(5)]
    q = embed_text("a big square", model)
    scores = [float(embed_image(im, model) @ q) for _, _, im in library]
    for i in np.argsort(scores)[::-1][:5]:
        sh, sz, _ = library[i]
        print(f"  similarity {scores[i]:+.2f}  -> a {sz} {sh}")
    print("Images and captions now live in one space, so text can find images and the other")
    print("way round. Vision LLMs and image search are built on this idea.\n")

    print("=" * 72)
    print("Part C: sound becomes spectrogram frames")
    print("=" * 72)
    melody = ["do", "mi", "sol", "mi", "do"]
    wave = tone_sequence(melody)
    spec = spectrogram(wave)
    freqs = np.fft.rfftfreq(800, 1 / SR)
    print(f"{len(wave) / SR:.2f} s of audio = {len(wave):,} samples -> {spec.shape[0]} frames x {spec.shape[1]} frequencies")
    heard = []
    for frame in spec:
        f = freqs[np.argmax(frame)]
        heard.append(min(NOTES, key=lambda n: abs(NOTES[n] - f)))
    collapsed = [heard[0]] + [h for a, h in zip(heard, heard[1:]) if h != a]
    print(f"loudest frequency per frame -> {' '.join(heard)}")
    print(f"merge repeats              -> {' '.join(collapsed)}   (played: {' '.join(melody)})")
    print("Speech models do this at scale: audio -> spectrogram frames -> an encoder turns frames")
    print("into tokens -> the model writes text (speech-to-text) or reads them alongside your prompt.\n")

    print("=" * 72)
    print("Part D: what a multimodal request costs")
    print("=" * 72)
    price_in = 3.00  # example price, $ per million input tokens
    examples = [
        ("a 200-word question", 270),
        ("+ a 512x512 screenshot", (512 // 16) ** 2),
        ("+ a 2048x2048 photo, not resized", (2048 // 16) ** 2),
        ("+ the same photo resized to 1024", (1024 // 16) ** 2),
    ]
    for name, tok in examples:
        print(f"  {name:<36} {tok:>6,} tokens  ${tok * price_in / 1e6:.4f}")
    print("(Token formulas differ by provider and model: check the docs. The shape is the same:")
    print("pixels and seconds of audio turn into tokens, and tokens are what you pay for.)")


if __name__ == "__main__":
    main()
