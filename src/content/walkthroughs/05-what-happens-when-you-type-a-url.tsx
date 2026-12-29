"use client";

import { ScenePlayer, type Scene, type StageProps } from "@/components/ScenePlayer";
import { Arrow, Box, C, Label, Show, Tag } from "@/components/stage";

const URL_TEXT = "https://shop.example.com/products?page=2";
const MONO = "ui-monospace, SFMono-Regular, Menlo, monospace";

const SEGMENTS = [
  { text: "https://", role: "scheme", note: "how to talk", fill: C.tealSoft, stroke: C.teal },
  { text: "shop.example.com", role: "host", note: "which server", fill: C.accentSoft, stroke: C.accent },
  { text: ":443", role: "port", note: "which door", fill: C.amberSoft, stroke: C.amber },
  { text: "/products", role: "path", note: "which page", fill: C.skySoft, stroke: C.sky },
  { text: "?page=2", role: "query", note: "settings", fill: C.greenSoft, stroke: C.green },
  { text: "#reviews", role: "fragment", note: "never sent", fill: C.redSoft, stroke: C.red },
];
const CHAR_W = 10.2;

const DNS_SERVERS = [
  { y: 40, label: "Root server", sub: "“who runs .com?”" },
  { y: 150, label: ".com server", sub: "“who runs example.com?”" },
  { y: 250, label: "example.com DNS", sub: "“shop.example.com?” → the IP" },
];

const HANDSHAKE = [
  { dir: 1, text: "SYN", note: "let’s talk", color: C.sky },
  { dir: -1, text: "SYN-ACK", note: "OK, let’s talk", color: C.sky },
  { dir: 1, text: "ACK", note: "connected", color: C.sky },
  { dir: 1, text: "ClientHello", note: "TLS 1.3, my key share", color: C.teal },
  { dir: -1, text: "ServerHello + certificate", note: "signed by a CA", color: C.teal },
  { dir: 1, text: "Finished", note: "keys agreed", color: C.teal },
];

const REQUEST = [
  "GET /products?page=2 HTTP/1.1",
  "Host: shop.example.com",
  "Accept: text/html",
  "Cookie: session=abc123",
];
const RESPONSE = [
  "HTTP/1.1 200 OK",
  "Content-Type: text/html",
  "Cache-Control: max-age=600",
  "",
  "<!doctype html>",
  "<html>…</html>",
];
const EXTRA_FILES = ["site.css", "app.js", "logo.png", "font.woff2", "hero.jpg"];

const WATERFALL = [
  { label: "DNS", ms: 20, color: C.accent },
  { label: "TCP", ms: 25, color: C.sky },
  { label: "TLS", ms: 30, color: C.teal },
  { label: "Waiting (TTFB)", ms: 35, color: C.amber },
  { label: "Download", ms: 10, color: C.green },
  { label: "Render", ms: 80, color: C.red },
];
const PX_PER_MS = 1.8;

function Browser({ typed }: { typed: string }) {
  return (
    <g className="st-move" style={{ transform: "translate(30px, 70px)" }}>
      <rect width={330} height={190} rx={14} fill={C.paper} stroke={C.line} strokeWidth={1.5} />
      <circle cx={18} cy={18} r={4.5} fill={C.red} opacity={0.6} />
      <circle cx={32} cy={18} r={4.5} fill={C.amber} opacity={0.6} />
      <circle cx={46} cy={18} r={4.5} fill={C.green} opacity={0.6} />
      <rect x={12} y={34} width={306} height={28} rx={8} fill="white" stroke={C.accent} strokeWidth={1.5} />
      <text x={22} y={53} fontSize={12} fontFamily={MONO} fill={C.ink}>
        {typed}
        <tspan fill={C.accent}>▍</tspan>
      </text>
      <rect x={12} y={76} width={306} height={100} rx={8} fill="#f7f2ea" />
      <text x={165} y={132} textAnchor="middle" fontSize={12} fill={C.muted}>
        (blank, waiting…)
      </text>
    </g>
  );
}

function Stage({ scene, tick }: StageProps) {
  const dnsStep = Math.min(tick, 6);
  const shakeStep = Math.min(tick, HANDSHAKE.length + 1);
  const renderStep = Math.min(tick, 6);

  return (
    <g>
      {/* 0. Story: you press Enter */}
      <Show when={scene === 0}>
        <Browser typed={URL_TEXT.slice(0, Math.min(URL_TEXT.length, 4 + tick * 5))} />
        <Box x={470} y={125} w={140} h={60} label="Server" sub="somewhere in the world" icon="🖥️" />
        <Arrow a={[362, 160]} b={[466, 155]} dashed color={C.muted} label="? ? ?" />
        <Tag x={320} y={288} text="Enter pressed. Page on screen in ~200 ms. What happened?" fill={C.amberSoft} />
      </Show>

      {/* 1. URL anatomy */}
      <Show when={scene === 1}>
        <Label x={320} y={70} size={13}>
          The browser splits the URL into parts before touching the network
        </Label>
        {SEGMENTS.map((s, i) => {
          const x = 50 + SEGMENTS.slice(0, i).reduce((n, p) => n + p.text.length * CHAR_W + 4, 0);
          const w = s.text.length * CHAR_W;
          return (
            <Show key={s.role} when={tick >= i} delay={0}>
              <rect x={x} y={130} width={w} height={36} rx={6} fill={s.fill} stroke={s.stroke} strokeWidth={1.5} />
              <text x={x + w / 2} y={153} textAnchor="middle" fontSize={15} fontFamily={MONO} fill={C.ink}>
                {s.text}
              </text>
              <line
                x1={x + w / 2}
                y1={168}
                x2={x + w / 2}
                y2={196 + (i % 2) * 34}
                stroke={s.stroke}
                strokeWidth={1.5}
              />
              <text
                x={x + w / 2}
                y={212 + (i % 2) * 34}
                textAnchor="middle"
                fontSize={12.5}
                fontWeight={600}
                fill={C.ink}
              >
                {s.role}
              </text>
              <text x={x + w / 2} y={226 + (i % 2) * 34} textAnchor="middle" fontSize={11} fill={C.muted}>
                {s.note}
              </text>
            </Show>
          );
        })}
        <Show when={tick >= 6}>
          <Tag x={320} y={288} text="port 443 is usually hidden: it's the https default" fill={C.amberSoft} />
        </Show>
      </Show>

      {/* 2. DNS */}
      <Show when={scene === 2}>
        <Box x={20} y={150} w={120} h={56} label="Browser" sub="cache: miss" icon="🧭" active={dnsStep === 0} />
        <Box
          x={190}
          y={150}
          w={130}
          h={56}
          label="Resolver"
          sub="ISP or 1.1.1.1"
          icon="📒"
          active={dnsStep >= 1 && dnsStep <= 4}
        />
        <Arrow a={[142, 170]} b={[188, 170]} color={C.accent} flow={dnsStep === 1} />
        <Label x={165} y={140} size={10.5}>
          ask
        </Label>
        {DNS_SERVERS.map((s, i) => (
          <Show key={s.label} when={dnsStep >= i + 2}>
            <Box x={420} y={s.y} w={190} h={56} label={s.label} sub={s.sub} active={dnsStep === i + 2} />
            <Arrow a={[322, 178]} b={[418, s.y + 28]} color={C.accent} flow={dnsStep === i + 2} />
          </Show>
        ))}
        <Show when={dnsStep >= 5}>
          <Arrow a={[188, 192]} b={[142, 192]} color={C.green} flow={dnsStep === 5} />
          <Tag x={175} y={245} text="shop.example.com → 93.184.215.14" fill={C.greenSoft} />
        </Show>
        <Show when={dnsStep >= 6}>
          <Tag x={175} y={282} text="cached for TTL = 300 s" fill={C.amberSoft} />
        </Show>
      </Show>

      {/* 3. TCP + TLS handshakes */}
      <Show when={scene === 3}>
        <Box x={70} y={18} w={140} h={40} label="Browser" icon="🧭" />
        <Box x={430} y={18} w={140} h={40} label="Server" icon="🖥️" />
        <line x1={140} y1={60} x2={140} y2={262} stroke={C.line} strokeDasharray="4 5" />
        <line x1={500} y1={60} x2={500} y2={262} stroke={C.line} strokeDasharray="4 5" />
        {HANDSHAKE.map((m, i) => {
          const y = 80 + i * 32;
          const [a, b]: [[number, number], [number, number]] =
            m.dir === 1
              ? [
                  [144, y],
                  [496, y + 12],
                ]
              : [
                  [496, y],
                  [144, y + 12],
                ];
          return (
            <Show key={m.text} when={shakeStep > i}>
              <Arrow a={a} b={b} color={m.color} flow={shakeStep === i + 1} />
              <text x={320} y={y - 2} textAnchor="middle" fontSize={12} fontWeight={600} fill={C.ink}>
                {m.text}
                <tspan fontWeight={400} fill={C.muted}>{`  · ${m.note}`}</tspan>
              </text>
            </Show>
          );
        })}
        <Show when={shakeStep >= 3}>
          <Label x={588} y={118} size={11}>
            TCP: 1 round trip
          </Label>
        </Show>
        <Show when={shakeStep >= 6}>
          <Label x={588} y={214} size={11}>
            TLS 1.3: 1 more
          </Label>
        </Show>
        <Show when={shakeStep > HANDSHAKE.length}>
          <Tag x={320} y={286} text="🔒 encrypted, and the server proved who it is" fill={C.tealSoft} />
        </Show>
      </Show>

      {/* 4. HTTP request + response */}
      <Show when={scene === 4}>
        <g className="st-move" style={{ transform: "translate(20px, 60px)" }}>
          <rect width={280} height={140} rx={12} fill={C.paper} stroke={C.accent} strokeWidth={1.5} />
          <text x={14} y={24} fontSize={12} fontWeight={600} fill={C.accent}>
            Request →
          </text>
          {REQUEST.map((line, i) => (
            <text key={line} x={14} y={50 + i * 20} fontSize={11.5} fontFamily={MONO} fill={C.ink}>
              {line}
            </text>
          ))}
        </g>
        <Show when={tick >= 1}>
          <Arrow a={[302, 120]} b={[338, 120]} color={C.accent} flow={tick < 3} />
        </Show>
        <Show when={tick >= 2}>
          <g className="st-move" style={{ transform: "translate(340px, 60px)" }}>
            <rect width={280} height={170} rx={12} fill={C.paper} stroke={C.teal} strokeWidth={1.5} />
            <text x={14} y={24} fontSize={12} fontWeight={600} fill={C.teal}>
              ← Response
            </text>
            {RESPONSE.map((line, i) => (
              <text
                key={`${i}-${line}`}
                x={14}
                y={50 + i * 20}
                fontSize={11.5}
                fontFamily={MONO}
                fontWeight={i === 0 ? 700 : 400}
                fill={i === 0 ? C.green : C.ink}
              >
                {line}
              </text>
            ))}
          </g>
        </Show>
        <Show when={tick >= 3}>
          <Tag x={160} y={222} text="method + path + headers" fill={C.accentSoft} />
          <Tag x={480} y={252} text="status code + headers + body" fill={C.tealSoft} />
        </Show>
        <Show when={tick >= 4}>
          <Tag
            x={320}
            y={288}
            text="2xx ok · 3xx go elsewhere · 4xx your mistake · 5xx server failed"
            fill={C.amberSoft}
          />
        </Show>
      </Show>

      {/* 5. Rendering */}
      <Show when={scene === 5}>
        <Box x={20} y={50} w={110} h={50} label="HTML" icon="📄" active={renderStep === 0} />
        <Show when={renderStep >= 1}>
          <Arrow a={[132, 75]} b={[178, 75]} color={C.accent} flow={renderStep === 1} />
          <Box x={180} y={50} w={110} h={50} label="DOM" sub="tree of elements" />
        </Show>
        <Show when={renderStep >= 2}>
          <Box x={20} y={150} w={110} h={50} label="CSS" icon="🎨" active={renderStep === 2} />
          <Arrow a={[132, 175]} b={[178, 175]} color={C.teal} flow={renderStep === 2} />
          <Box x={180} y={150} w={110} h={50} label="CSSOM" sub="style rules" />
        </Show>
        <Show when={renderStep >= 3}>
          <Arrow a={[292, 75]} b={[338, 115]} color={C.muted} flow={renderStep === 3} />
          <Arrow a={[292, 175]} b={[338, 135]} color={C.muted} flow={renderStep === 3} />
          <Box x={340} y={100} w={120} h={50} label="Render tree" active={renderStep === 3} />
        </Show>
        <Show when={renderStep >= 4}>
          <Arrow a={[462, 115]} b={[498, 78]} color={C.muted} flow={renderStep === 4} />
          <Box x={500} y={50} w={120} h={50} label="Layout" sub="where boxes go" active={renderStep === 4} />
        </Show>
        <Show when={renderStep >= 5}>
          <Arrow a={[560, 102]} b={[560, 148]} color={C.muted} flow={renderStep === 5} />
          <Box
            x={500}
            y={150}
            w={120}
            h={50}
            label="Paint"
            sub="pixels on screen"
            fill={C.greenSoft}
            stroke={C.green}
          />
        </Show>
        <Label x={320} y={228} size={11.5}>
          the HTML points to more files, each one another request
        </Label>
        {EXTRA_FILES.map((f, i) => (
          <Show key={f} when={tick >= 1 + i}>
            <Tag x={90 + i * 115} y={256} text={f} fill={i === 0 ? C.tealSoft : C.skySoft} />
          </Show>
        ))}
        <Show when={renderStep >= 6}>
          <Tag x={320} y={290} text="CSS blocks painting · a plain <script> pauses parsing" fill={C.amberSoft} />
        </Show>
      </Show>

      {/* 6. Recap waterfall */}
      <Show when={scene === 6}>
        <Label x={320} y={40} size={13}>
          One first visit, step by step (typical, not exact)
        </Label>
        {WATERFALL.map((w, i) => {
          const start = WATERFALL.slice(0, i).reduce((n, p) => n + p.ms, 0);
          const y = 58 + i * 36;
          return (
            <Show key={w.label} when={tick >= i}>
              <text x={150} y={y + 17} textAnchor="end" fontSize={12.5} fontWeight={600} fill={C.ink}>
                {w.label}
              </text>
              <rect
                x={162 + start * PX_PER_MS}
                y={y + 2}
                width={w.ms * PX_PER_MS}
                height={22}
                rx={5}
                fill={w.color}
                opacity={0.85}
              />
              <text x={168 + (start + w.ms) * PX_PER_MS} y={y + 18} fontSize={11} fill={C.muted}>
                {w.ms} ms
              </text>
            </Show>
          );
        })}
        <Show when={tick >= 6}>
          <Tag x={320} y={290} text="repeat visits reuse caches and connections: most bars vanish" fill={C.greenSoft} />
        </Show>
      </Show>
    </g>
  );
}

const scenes: Scene[] = [
  {
    chapter: "Scenario",
    kind: "Story",
    title: "You press Enter",
    caption: "You type a URL and press Enter. A page appears a moment later. What happened?",
    narration:
      "You type shop dot example dot com slash products into the address bar and press Enter. A fraction of a second later, a page appears. In between, your computer found a server somewhere in the world, connected to it, encrypted the line, asked for the page and drew it. Let's slow that down.",
    body: (
      <p>
        Your browser is on one side, the server holding the page is on the other, maybe thousands of kilometres away.
        Everything in this walkthrough happens in a few hundred milliseconds.
      </p>
    ),
    changes: ["A browser and a URL being typed", "A server somewhere far away"],
  },
  {
    chapter: "The URL",
    kind: "Concept",
    title: "Reading the address",
    caption: "Scheme, host, port, path, query, fragment. The fragment never leaves the browser.",
    narration:
      "First the browser reads the URL. The scheme says how to talk: https means encrypted. The host names the server. The port is the door on that server, 443 for https, so it's usually hidden. The path and query say which page and with what settings. The fragment, after the hash, is never sent at all.",
    body: (
      <ul className="list-disc space-y-1 pl-5">
        <li>
          <strong>scheme</strong>: https (encrypted) or http
        </li>
        <li>
          <strong>host</strong>: the server’s name, still needs DNS
        </li>
        <li>
          <strong>port</strong>: 443 for https, 80 for http
        </li>
        <li>
          <strong>path</strong> and <strong>query</strong>: which page, which settings
        </li>
        <li>
          <strong>fragment</strong>: stays in the browser, used for scrolling
        </li>
      </ul>
    ),
    tip: "No dot and no scheme, like “cats”? The browser treats it as a search instead.",
    changes: ["URL split into six coloured parts"],
  },
  {
    chapter: "DNS",
    kind: "Flow",
    title: "Finding the server’s address",
    caption: "DNS turns shop.example.com into an IP address, asking root, then .com, then example.com.",
    narration:
      "Computers connect to IP addresses, not names. So the browser asks DNS. Its own cache misses, so the question goes to a resolver. The resolver asks a root server who runs dot com, then a dot com server who runs example dot com, then example dot com's own server, which answers with the IP address. Everyone caches that answer for its time to live.",
    body: (
      <>
        <p>
          Most lookups end in a cache in about 0 ms. On a miss, the resolver walks the hierarchy:{" "}
          <strong>root → .com → example.com</strong>.
        </p>
        <p>
          The answer carries a <strong>TTL</strong>, how long it may be cached. That’s why DNS changes take time to
          spread.
        </p>
      </>
    ),
    changes: ["Browser cache misses", "Resolver asks root, .com, then example.com", "IP address comes back, cached"],
    legend: [
      { label: "question", color: C.accent },
      { label: "answer", color: C.green },
    ],
  },
  {
    chapter: "TCP + TLS",
    kind: "Flow",
    title: "Connect, then encrypt",
    caption: "TCP: SYN, SYN-ACK, ACK. TLS: hello, certificate, keys. Two round trips, then it's private.",
    narration:
      "With the address, the browser opens a TCP connection: SYN, SYN-ACK, ACK. That's one round trip. Then the TLS handshake: the browser says hello, the server answers with its certificate, signed by an authority your computer trusts, and both agree on secret keys. From here on, everything is encrypted.",
    body: (
      <>
        <p>
          <strong>TCP</strong> gives a reliable, ordered connection. Its handshake costs one round trip.
        </p>
        <p>
          <strong>TLS</strong> checks the certificate (is this really shop.example.com?) and sets up encryption. TLS 1.3
          adds one more round trip.
        </p>
      </>
    ),
    tip: "https hides the path, query, headers and page, but the domain name is still visible to the network.",
    changes: ["Three TCP messages", "Three TLS messages", "Padlock: encrypted connection"],
    legend: [
      { label: "TCP", color: C.sky },
      { label: "TLS", color: C.teal },
    ],
  },
  {
    chapter: "HTTP",
    kind: "Demo",
    title: "Asking for the page",
    caption: "The request is plain text: method, path, headers. The response: status code, headers, body.",
    narration:
      "Now the browser finally asks for the page. An HTTP request is just text: GET, the path, then headers like Host and Cookie. The server replies with a status line, two hundred OK, more headers, a blank line, and then the HTML itself.",
    body: (
      <>
        <p>
          <strong>Request</strong>: a method (GET, POST, PUT, DELETE), the path, and headers.
        </p>
        <p>
          <strong>Response</strong>: a status code, headers like Content-Type and Cache-Control, then the body.
        </p>
        <p>An API call to an LLM is exactly this, just a POST with JSON and no browser.</p>
      </>
    ),
    changes: ["Request text sent", "Response with 200 OK and HTML", "Status code families"],
    metrics: [
      { label: "status", value: "200" },
      { label: "type", value: "text/html" },
    ],
  },
  {
    chapter: "Render",
    kind: "Flow",
    title: "From HTML to pixels",
    caption: "HTML → DOM, CSS → CSSOM, then render tree, layout and paint, fetching more files on the way.",
    narration:
      "The HTML is instructions, not a picture. The browser parses it into the DOM, a tree of elements, and the CSS into the CSSOM. Together they make the render tree. Then it works out where every box goes, and paints the pixels. Along the way the HTML points to more files: stylesheets, scripts, images, fonts. Each one is another request.",
    body: (
      <ol className="list-decimal space-y-1 pl-5">
        <li>HTML becomes the DOM.</li>
        <li>CSS becomes the CSSOM (needed before painting).</li>
        <li>Both become the render tree.</li>
        <li>Layout: where each box goes.</li>
        <li>Paint: pixels on the screen.</li>
      </ol>
    ),
    changes: ["DOM and CSSOM built", "Render tree, layout, paint", "Extra files requested"],
  },
  {
    chapter: "Recap",
    kind: "Recap",
    title: "The whole trip in one timeline",
    caption: "DNS, TCP, TLS, waiting, download, render. Caches make repeat visits much faster.",
    narration:
      "Here is the whole trip as a timeline: DNS, TCP, TLS, waiting for the first byte, downloading, and rendering. On your next visit, cached DNS answers, reused connections and cached files make most of these bars disappear.",
    body: (
      <ul className="list-disc space-y-1 pl-5">
        <li>Parse the URL, then DNS finds the IP.</li>
        <li>TCP connects; TLS proves identity and encrypts.</li>
        <li>HTTP sends a request and gets a status, headers and body.</li>
        <li>The browser renders, fetching more files as it goes.</li>
      </ul>
    ),
    tip: "See the real numbers for any site: DevTools → Network tab → hover a request’s waterfall bar.",
    changes: ["Each step as a bar on one timeline"],
  },
];

export default function Walkthrough() {
  return (
    <ScenePlayer
      title="What happens when you type a URL"
      scenes={scenes}
      Stage={Stage}
      metricsFor={(scene, tick) => {
        if (scene === 2) {
          const steps = ["browser cache", "resolver", "root", ".com", "example.com", "answer", "cached"];
          return [{ label: "asking", value: steps[Math.min(tick, 6)] }];
        }
        if (scene === 6) {
          const shown = WATERFALL.slice(0, Math.min(tick + 1, WATERFALL.length));
          return [{ label: "elapsed", value: `${shown.reduce((n, w) => n + w.ms, 0)} ms` }];
        }
        return undefined;
      }}
    />
  );
}
