// Runs a Hugging Face text-to-speech model (Supertonic, via @huggingface/transformers)
// inside a Web Worker, so generating speech never freezes the page.
// The model is downloaded from huggingface.co on first use and then cached by the browser.

import { env, pipeline, type TextToAudioPipeline } from "@huggingface/transformers";

export const TTS_MODEL = "onnx-community/Supertonic-TTS-ONNX";

env.allowLocalModels = false;

type InMsg = { type: "load" } | { type: "speak"; id: number; text: string; voice: string };

let synth: Promise<TextToAudioPipeline> | null = null;

function post(msg: unknown, transfer: Transferable[] = []) {
  (self as unknown as Worker).postMessage(msg, transfer);
}

async function create(device: "webgpu" | "wasm") {
  return (await pipeline("text-to-speech", TTS_MODEL, {
    device,
    dtype: "fp32", // the model repo only ships full-precision weights (~260 MB, cached after the first visit)
    progress_callback: (p: unknown) => post({ type: "progress", data: p }),
  })) as TextToAudioPipeline;
}

function load() {
  if (!synth) {
    const hasGpu = typeof navigator !== "undefined" && "gpu" in navigator;
    synth = (hasGpu ? create("webgpu").catch(() => create("wasm")) : create("wasm")).catch((err) => {
      synth = null;
      throw err;
    });
  }
  return synth;
}

self.onmessage = async (e: MessageEvent<InMsg>) => {
  const msg = e.data;
  try {
    const tts = await load();
    if (msg.type === "load") {
      post({ type: "ready" });
      return;
    }
    const speaker_embeddings = `https://huggingface.co/${TTS_MODEL}/resolve/main/voices/${msg.voice}.bin`;
    const out = await tts(msg.text, { speaker_embeddings, num_inference_steps: 5, speed: 1.05 });
    const audio = out.audio as Float32Array;
    post({ type: "audio", id: msg.id, audio, sampling_rate: out.sampling_rate }, [audio.buffer]);
  } catch (err) {
    post({
      type: "error",
      id: msg.type === "speak" ? msg.id : -1,
      message: err instanceof Error ? err.message : String(err),
    });
  }
};
