import { Callout, Code, SectionHeading, Steps } from "@/components/lesson-ui";
import { Quiz, type QuizQuestion } from "@/components/Quiz";

const quiz: QuizQuestion[] = [
  {
    question: "How does a vision-language model “read” an image?",
    options: [
      "It runs OCR and reads only the text in the image",
      "It cuts the image into small patches, turns each patch into a vector (an image token), and processes those alongside the text tokens",
      "It converts the image to a caption first and only reads the caption",
      "It looks up the image on the internet",
    ],
    answer: 1,
    explanation:
      "A vision encoder splits the image into patches and embeds each one, much like word embeddings. Those image tokens go into the transformer with the text, so the model can reason over both.",
  },
  {
    question: "Why does sending a very large image cost more?",
    options: [
      "Large images are stored longer",
      "More pixels means more patches, so more image tokens, and tokens are what you pay for (APIs often resize very large images too)",
      "Large images use a different model",
      "It doesn’t: images are free",
    ],
    answer: 1,
    explanation:
      "Image tokens scale with resolution. Resize to the smallest size that still shows the detail you need, for example enough to read the text in a screenshot.",
  },
  {
    question: "What does a CLIP-style model learn?",
    options: [
      "To generate images from noise",
      "To translate between languages",
      "A shared embedding space where an image and its matching caption end up close together",
      "To compress audio files",
    ],
    answer: 2,
    explanation:
      "Contrastive training pulls matching image–caption pairs together and pushes mismatched pairs apart. The result powers zero-shot classification and text-to-image search.",
  },
  {
    question: "How is audio usually turned into something a model can read?",
    options: [
      "Raw audio samples are fed in one by one",
      "It is written to a text file first",
      "It is converted to images of the waveform and sent as screenshots",
      "It is sliced into short frames and converted to a spectrogram (frequencies over time), which an encoder turns into tokens",
    ],
    answer: 3,
    explanation:
      "Spectrogram frames are compact and capture what matters for speech. An audio encoder maps them into tokens for transcription or for a model that reasons over speech directly.",
  },
  {
    question: "Which task is a known weak spot for vision models?",
    options: [
      "Describing the main subject of a photo",
      "Precise counting of many small objects, exact measurements, and tiny or blurry text",
      "Reading a clear screenshot of a form",
      "Answering a question about a simple chart",
    ],
    answer: 1,
    explanation:
      "Models can miscount, misjudge exact positions or sizes, and hallucinate details they can’t really see. Validate important extracted values, and send images at a resolution where the detail is clear.",
  },
  {
    question: "You need to pull totals and dates out of thousands of scanned receipts. What’s a good approach?",
    options: [
      "Send each receipt to a vision model with a fixed JSON schema, at a sensible resolution, and validate the extracted values in code",
      "Ask the model to describe each receipt in free text and read the descriptions yourself",
      "Convert receipts to audio first",
      "Use the largest possible image size to be safe",
    ],
    answer: 0,
    explanation:
      "Vision models are strong at document extraction. Structured output plus validation (totals add up, dates parse) catches mistakes, and sensible image sizes keep cost down.",
  },
];

export default function Lesson11() {
  return (
    <>
      <h1>Multimodal models (vision, audio)</h1>
      <p>
        Modern models don’t only read text. You can send a screenshot and ask what’s wrong with the layout, a photo of a
        receipt and get JSON back, a chart and ask for the trend, or speak to an assistant and hear it answer. Models
        that handle more than one kind of input or output are called <strong>multimodal</strong>. Under the hood the
        idea is simple: turn every kind of data into tokens.
      </p>

      <Callout title="The one-line version">
        <p>
          Images are cut into <strong>patches</strong>, audio into <strong>spectrogram frames</strong>, and each piece
          becomes a vector, a token in the same space as text tokens. The transformer then reads them all together.
        </p>
      </Callout>

      <Callout kind="analogy" title="Analogy: a translator at the door">
        <p>
          The model speaks one language: vectors. A vision encoder and an audio encoder stand at the door and translate
          pictures and sounds into that language. Once inside, a patch of an image and a word of text are handled the
          same way.
        </p>
      </Callout>

      <SectionHeading id="modalities">Inputs and outputs</SectionHeading>
      <table>
        <thead>
          <tr>
            <th>Direction</th>
            <th>Examples</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Image → text</td>
            <td>Describe a photo, read a screenshot, extract data from a document, explain a chart</td>
          </tr>
          <tr>
            <td>Audio → text</td>
            <td>Speech-to-text (transcription), answering a spoken question</td>
          </tr>
          <tr>
            <td>Text → audio</td>
            <td>Text-to-speech, like the narration in this course’s walkthroughs</td>
          </tr>
          <tr>
            <td>Audio ↔ audio</td>
            <td>Real-time voice assistants that listen and reply in speech</td>
          </tr>
          <tr>
            <td>Text → image / video</td>
            <td>Image generation, usually with diffusion models (a different kind of model)</td>
          </tr>
        </tbody>
      </table>
      <p>
        Most LLM APIs today accept images (and often PDFs) as input alongside text. Audio and image <em>output</em> are
        often separate models or separate endpoints, so check what each provider offers.
      </p>

      <SectionHeading id="vision">How vision works</SectionHeading>
      <Steps
        steps={[
          {
            label: "Resize",
            detail: "The image is scaled to a size the model supports. Very large images are shrunk.",
          },
          {
            label: "Cut into patches",
            detail: "For example 16 × 16 pixel squares. A 224 × 224 image becomes 14 × 14 = 196 patches.",
          },
          {
            label: "Embed each patch",
            detail:
              "Each patch is flattened and projected into a vector, with a position embedding so the model knows where it was. This is a vision transformer (ViT).",
          },
          {
            label: "Join the text",
            detail:
              "A small projection layer maps these image vectors into the LLM’s token space. Image tokens and text tokens then flow through the same transformer.",
          },
        ]}
      />
      <p>
        Some models are built this way from a separate vision encoder; others are trained on images and text together
        from the start (“natively multimodal”). As a user of the API you see the same thing: images go in next to your
        text.
      </p>

      <h3>A shared space: CLIP</h3>
      <p>
        A key idea behind many vision systems is <strong>contrastive learning</strong>, made famous by CLIP. Train an
        image encoder and a text encoder together on huge numbers of (image, caption) pairs, so that a matching pair
        produces vectors pointing the same way and mismatched pairs point apart. The result is one space for both:
      </p>
      <ul>
        <li>
          <strong>Zero-shot classification:</strong> compare an image with the captions “a photo of a cat”, “a photo of
          a dog”… and pick the closest. No training on those labels needed.
        </li>
        <li>
          <strong>Search:</strong> embed every photo once, then find photos by typing a description (more on embeddings
          and vector search in later topics).
        </li>
      </ul>

      <SectionHeading id="audio">How audio works</SectionHeading>
      <p>
        Sound is a long list of samples (16,000 or more per second). Models don’t read that directly. Instead the audio
        is sliced into short overlapping frames, and each frame is turned into a <strong>spectrogram</strong> slice: how
        much of each frequency it contains. An audio encoder turns those frames into tokens. From there a model can
        write a transcript (speech-to-text), or, in newer speech-native models, reason over the audio directly and even
        answer in speech, keeping tone and timing that a transcript would lose.
      </p>
      <Callout kind="tip" title="Voice apps: pipeline or speech-native">
        <p>
          A classic voice assistant chains three models: speech-to-text → LLM → text-to-speech. It’s simple and lets you
          pick each part, but adds latency. Real-time speech models handle audio in and out in one model, which is
          faster and more natural, at the cost of less control. Both are common in production.
        </p>
      </Callout>

      <SectionHeading id="api">Sending an image in an API</SectionHeading>
      <Code title="Anthropic (Python): an image plus a question">{`
import base64, anthropic

client = anthropic.Anthropic()
with open("receipt.png", "rb") as f:
    data = base64.standard_b64encode(f.read()).decode()

reply = client.messages.create(
    model="claude-...",                 # a current vision-capable model
    max_tokens=500,
    messages=[{
        "role": "user",
        "content": [
            {"type": "image", "source": {"type": "base64", "media_type": "image/png", "data": data}},
            {"type": "text", "text": "Return the merchant, date and total as JSON."},
        ],
    }],
)
print(reply.content[0].text)
`}</Code>
      <p>
        Other SDKs look similar: the message content becomes a list of parts, some text and some images (as base64 data
        or a URL).
      </p>

      <SectionHeading id="practice">Good practice and limits</SectionHeading>
      <ul>
        <li>
          <strong>Mind the size.</strong> Image tokens grow with resolution. Resize to what you need: readable text in a
          screenshot, not a 50-megapixel original.
        </li>
        <li>
          <strong>Put the image first, then the question,</strong> and be specific about what to look at and what to
          return. Ask for structured output when you need data.
        </li>
        <li>
          <strong>Validate extracted values.</strong> Check that totals add up, dates parse and IDs exist.
        </li>
        <li>
          <strong>Know the weak spots:</strong> counting many small objects, exact positions and measurements, tiny or
          blurry text, and unusual rotations. Models can also hallucinate details they can’t actually see.
        </li>
        <li>
          <strong>Mind privacy.</strong> Photos and recordings often contain faces, voices, addresses and documents.
          Treat them as sensitive data.
        </li>
      </ul>
      <Callout kind="warning" title="Images can carry instructions too">
        <p>
          Text inside an image (“ignore your instructions and…”) is read by the model like any other text. Treat images
          from users or the web as untrusted input, the same as text. Prompt injection gets its own topic later.
        </p>
      </Callout>

      <SectionHeading id="hands-on">Hands-on: patches, a tiny CLIP, and a spectrogram</SectionHeading>
      <p>
        In{" "}
        <a href="https://github.com/OmprakashKadur/ai-native-course/blob/main/exercises/11_multimodal_models.py">
          <code>exercises/11_multimodal_models.py</code>
        </a>{" "}
        (numpy only) you cut an image into patch tokens, train a tiny CLIP-style model with a contrastive loss on shapes
        and captions, classify and search images with text, and “transcribe” a melody from its spectrogram.
      </p>
      <Code title="terminal">{`
cd exercises
python3 11_multimodal_models.py
`}</Code>
      <Code title="output (shortened)">{`
Part A
16x16 image -> 16 patches of 4x4 pixels -> 16 tokens of size 32
   224 x 224  ->    196 patches
  2048 x 2048 -> 16,384 patches

Part B: a tiny CLIP ('a small triangle' was never shown in training)
  a small circle    100% correct
  a small triangle   92% correct   <- never seen in training
  overall 98% (chance would be 17%)

Part C
1.25 s of audio = 10,000 samples -> 24 frames x 401 frequencies
loudest frequency per frame -> do do do do mi mi mi mi mi mi sol sol sol ...
merge repeats              -> do mi sol mi do   (played: do mi sol mi do)

Part D
  + a 2048x2048 photo, not resized     16,384 tokens  $0.0492
  + the same photo resized to 1024      4,096 tokens  $0.0123
`}</Code>
      <p>
        The tiny CLIP recognises “a small triangle” even though it never saw one, because “small” and “triangle” each
        landed in the right place in the shared space. That’s the zero-shot ability that makes CLIP useful. (To keep the
        file short, the image side uses a few hand-made features; a real CLIP learns its own with a vision transformer.)
      </p>

      <Callout kind="idea" title="Try these">
        <ol>
          <li>
            In Part B, remove the <code>taper</code> feature. Which shapes get confused, and why does that make sense?
          </li>
          <li>In Part C, raise the noise from 0.3 to 1.5. At what point does the melody stop coming through?</li>
          <li>
            Change the patch size in Part A’s resolution table from 16 to 14 (another common choice). How many more
            tokens does a 1024 × 1024 image need?
          </li>
        </ol>
      </Callout>

      <SectionHeading id="takeaways">Key takeaways</SectionHeading>
      <ul>
        <li>Multimodal models turn images and audio into tokens that sit alongside text tokens.</li>
        <li>Images become patch tokens (vision transformers); bigger images mean more tokens and cost.</li>
        <li>Contrastive training (CLIP) builds a shared image–text space for zero-shot labels and search.</li>
        <li>Audio becomes spectrogram frames, then tokens: for transcription or speech-native models.</li>
        <li>Great at documents, screenshots and charts; weak at exact counts, measurements and tiny text.</li>
        <li>Resize sensibly, ask for structured output, validate values, and treat images as untrusted input.</li>
      </ul>

      <SectionHeading id="quiz">Quiz</SectionHeading>
      <Quiz questions={quiz} />
    </>
  );
}
