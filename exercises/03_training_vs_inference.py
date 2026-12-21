"""
Lesson 3: Training vs inference, hands-on.

We build the same tiny neural network from Lesson 2 (2 inputs -> 8 hidden -> 1 output)
and use it in two completely separate phases:

  1. TRAINING   : show it labelled examples, measure how wrong it is (loss),
                  compute gradients (backpropagation) and nudge the weights.
                  Repeat thousands of times. Output = a file of learned weights.

  2. INFERENCE  : load the frozen weights from that file and run ONLY the
                  forward pass on new points. No labels, no loss, no gradients,
                  no weight updates.

The task: is a 2D point (x, y) inside the unit circle?   x^2 + y^2 < 1  ->  1, else 0
The network is never told that formula. It has to learn it from examples.

Run it:
    python3 03_training_vs_inference.py              # train, then run inference
    python3 03_training_vs_inference.py train        # training only (writes model_weights.npz)
    python3 03_training_vs_inference.py predict 0.2 0.3   # inference only, on one point

Needs only numpy:  pip install numpy
"""

import sys
import time
from pathlib import Path

import numpy as np

WEIGHTS_FILE = Path(__file__).with_name("model_weights.npz")

# ---- Hyperparameters: knobs YOU choose before training. Try changing them. ----
HIDDEN_UNITS = 8
LEARNING_RATE = 0.5
EPOCHS = 3000
N_TRAIN = 500
SEED = 42


# =============================================================================
# Shared pieces (used by BOTH phases)
# =============================================================================

def sigmoid(z):
    return 1.0 / (1.0 + np.exp(-z))


def forward(X, params):
    """The forward pass. Training and inference both run this exact function."""
    W1, b1, W2, b2 = params["W1"], params["b1"], params["W2"], params["b2"]
    z1 = X @ W1 + b1          # (n, hidden)
    h = np.tanh(z1)           # hidden activations
    z2 = h @ W2 + b2          # (n, 1)
    p = sigmoid(z2)           # probability "inside the circle"
    return p, h               # h is kept only because training needs it for backprop


def make_data(n, rng):
    X = rng.uniform(-2, 2, size=(n, 2))
    y = ((X ** 2).sum(axis=1) < 1.0).astype(float).reshape(-1, 1)
    return X, y


# =============================================================================
# Phase 1: TRAINING
# =============================================================================

def train():
    print("=" * 60)
    print("PHASE 1: TRAINING")
    print("=" * 60)
    rng = np.random.default_rng(SEED)
    X, y = make_data(N_TRAIN, rng)
    print(f"Training data: {N_TRAIN} labelled points, {int(y.sum())} inside the circle")

    # Start from random weights: the model knows nothing yet.
    params = {
        "W1": rng.normal(0, 1, size=(2, HIDDEN_UNITS)),
        "b1": np.zeros(HIDDEN_UNITS),
        "W2": rng.normal(0, 1, size=(HIDDEN_UNITS, 1)),
        "b2": np.zeros(1),
    }
    n_params = sum(v.size for v in params.values())
    print(f"Model has {n_params} trainable parameters (weights + biases)\n")

    start = time.perf_counter()
    for epoch in range(EPOCHS + 1):
        # 1) Forward pass: make predictions with the current weights
        p, h = forward(X, params)

        # 2) Loss: how wrong are we? (binary cross-entropy, needs the labels y)
        eps = 1e-9
        loss = -np.mean(y * np.log(p + eps) + (1 - y) * np.log(1 - p + eps))

        # 3) Backward pass: which way should each weight move to reduce the loss?
        n = X.shape[0]
        dz2 = (p - y) / n                      # dLoss/dz2
        dW2 = h.T @ dz2
        db2 = dz2.sum(axis=0)
        dh = dz2 @ params["W2"].T
        dz1 = dh * (1 - h ** 2)                # derivative of tanh
        dW1 = X.T @ dz1
        db1 = dz1.sum(axis=0)

        # 4) Update: take a small step downhill (gradient descent)
        params["W1"] -= LEARNING_RATE * dW1
        params["b1"] -= LEARNING_RATE * db1
        params["W2"] -= LEARNING_RATE * dW2
        params["b2"] -= LEARNING_RATE * db2

        if epoch % max(1, EPOCHS // 6) == 0:
            acc = np.mean((p > 0.5) == y)
            print(f"epoch {epoch:5d}   loss {loss:.4f}   accuracy {acc:6.1%}")

    elapsed = time.perf_counter() - start
    print(f"\nTraining took {elapsed:.2f}s for {EPOCHS} passes over the data")
    print(f"= {EPOCHS * N_TRAIN:,} forward + backward computations")

    # 5) Freeze: save the learned weights. This file IS the trained model.
    np.savez(WEIGHTS_FILE, **params)
    print(f"Saved learned weights to {WEIGHTS_FILE.name}\n")


# =============================================================================
# Phase 2: INFERENCE
# =============================================================================

def load_model():
    if not WEIGHTS_FILE.exists():
        sys.exit(f"No {WEIGHTS_FILE.name} found. Run training first:  python3 {Path(__file__).name} train")
    data = np.load(WEIGHTS_FILE)
    return {k: data[k] for k in data.files}


def predict(points, params):
    """Inference = forward pass only. No labels, no loss, no gradients, no updates."""
    p, _ = forward(np.asarray(points, dtype=float), params)
    return p.ravel()


def inference_demo():
    print("=" * 60)
    print("PHASE 2: INFERENCE")
    print("=" * 60)
    params = load_model()
    before = {k: v.copy() for k, v in params.items()}

    new_points = [(0.0, 0.0), (0.5, 0.5), (0.9, 0.1), (0.75, 0.75), (1.5, 0.0), (-1.2, -1.2)]
    print("Brand-new points the model has never seen:\n")
    print("   point          P(inside)   prediction   truth")
    for (x, yv), prob in zip(new_points, predict(new_points, params)):
        truth = "inside" if x * x + yv * yv < 1 else "outside"
        guess = "inside" if prob > 0.5 else "outside"
        mark = "ok" if guess == truth else "WRONG"
        print(f"  ({x:5.2f}, {yv:5.2f})    {prob:6.3f}      {guess:8s}    {truth:8s} {mark}")

    # Inference speed: one forward pass over many points at once
    rng = np.random.default_rng(0)
    X_test, y_test = make_data(100_000, rng)
    start = time.perf_counter()
    probs = predict(X_test, params)
    elapsed = time.perf_counter() - start
    acc = np.mean((probs > 0.5) == y_test.ravel())
    print(f"\nInference on 100,000 unseen points: {elapsed * 1000:.1f} ms, accuracy {acc:.1%}")

    unchanged = all(np.array_equal(before[k], params[k]) for k in params)
    print(f"Weights changed during inference? {'No' if unchanged else 'YES (this should never happen)'}")
    print("The model did not learn anything new. It only used what training gave it.\n")


def predict_one(x, yv):
    params = load_model()
    prob = predict([(x, yv)], params)[0]
    print(f"P(({x}, {yv}) is inside the circle) = {prob:.3f}  ->  {'inside' if prob > 0.5 else 'outside'}")


if __name__ == "__main__":
    args = sys.argv[1:]
    if not args:
        train()
        inference_demo()
    elif args[0] == "train":
        train()
    elif args[0] == "predict" and len(args) == 3:
        predict_one(float(args[1]), float(args[2]))
    elif args[0] == "infer":
        inference_demo()
    else:
        print(__doc__)
