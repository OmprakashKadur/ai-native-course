import { Callout, Code, SectionHeading, Steps } from "@/components/lesson-ui";
import { Quiz, type QuizQuestion } from "@/components/Quiz";

const quiz: QuizQuestion[] = [
  {
    question: "What is the job of DNS when you type shop.example.com?",
    options: [
      "To encrypt the connection",
      "To turn the name shop.example.com into an IP address the computer can connect to",
      "To download the HTML page",
      "To check that the website is safe",
    ],
    answer: 1,
    explanation:
      "Computers connect to IP addresses, not names. DNS is the internet’s phone book: it looks up the name and returns an address like 93.184.215.14. Only then can the browser open a connection.",
  },
  {
    question: "Put these in the order they happen for https://example.com/",
    options: [
      "TLS handshake → DNS lookup → TCP connection → HTTP request",
      "DNS lookup → TCP connection → TLS handshake → HTTP request",
      "TCP connection → DNS lookup → HTTP request → TLS handshake",
      "HTTP request → DNS lookup → TLS handshake → TCP connection",
    ],
    answer: 1,
    explanation:
      "You need the address (DNS) before you can connect (TCP), you need a connection before you can set up encryption on it (TLS), and only then is it safe to send the request (HTTP).",
  },
  {
    question: "With https, which of these can someone on the same café Wi-Fi still see?",
    options: [
      "The full URL, including the path and the search query",
      "Your password typed into the page",
      "The site’s domain name (and its IP address), but not the path, query, headers or page content",
      "Nothing at all",
    ],
    answer: 2,
    explanation:
      "TLS encrypts the whole HTTP message: path, query, headers, cookies and body. But the IP address is visible, and the domain name usually leaks through the DNS lookup and the TLS “SNI” field. So they can tell you visited example.com, not which page.",
  },
  {
    question: "You type http://github.com and end up on https://github.com. What happened?",
    options: [
      "The browser guessed the right address",
      "The server replied with a 301 redirect whose Location header pointed to the https address, and the browser made a second request",
      "DNS returned a different address",
      "TLS converted the request automatically",
    ],
    answer: 1,
    explanation:
      "A 3xx status code means “not here, go there instead”. The Location header says where. The browser starts the whole process again for the new URL. You can watch this happen in the exercise.",
  },
  {
    question: "The HTML has arrived. Why can the page still take a while to appear?",
    options: [
      "The browser has to download the HTML again",
      "The browser must also fetch CSS, JavaScript and images, then build the DOM, work out layout and paint",
      "The server is still sending the TLS certificate",
      "DNS has to run once per word on the page",
    ],
    answer: 1,
    explanation:
      "The HTML is a list of instructions that points to more files. CSS is needed before the browser can paint, and scripts can pause parsing. One page is often dozens of requests, which is why caching and CDNs matter.",
  },
  {
    question:
      "Your Python backend calls an LLM API at https://api.example-ai.com/v1/messages. What happens on the network?",
    options: [
      "Something completely different from a browser loading a page",
      "The same steps: DNS lookup, TCP, TLS, then an HTTP POST request with JSON, and a response (often streamed)",
      "Only TLS, because APIs don’t use DNS",
      "Nothing goes over the network; the model runs inside your code",
    ],
    answer: 1,
    explanation:
      "An API call is just an HTTP request without a browser. Your code does DNS, TCP and TLS exactly like a browser, sends a POST with a JSON body and an API key header, and reads the response. Reusing the connection between calls skips DNS, TCP and TLS, which is why SDKs keep connections open.",
  },
];

export default function Lesson05() {
  return (
    <>
      <h1>What happens when you type a URL</h1>
      <p>
        You type <code>example.com</code>, press Enter, and a fraction of a second later a page appears. In that moment
        your computer finds a server somewhere in the world, opens a connection to it, sets up encryption, asks for a
        page, and turns the answer into pixels. This lesson walks through each step, because every web app, API and AI
        product you build sits on top of them.
      </p>

      <Callout title="The one-line version">
        <p>
          <strong>Parse</strong> the URL → <strong>DNS</strong> finds the server’s address → <strong>TCP</strong> opens
          a connection → <strong>TLS</strong> encrypts it → <strong>HTTP</strong> asks for the page and gets a response
          → the browser <strong>renders</strong> it (and fetches the extra files it needs).
        </p>
      </Callout>

      <Callout kind="analogy" title="Analogy: calling a restaurant to order">
        <p>
          You know the restaurant’s name but not its number, so you look it up in a phone book (<strong>DNS</strong>).
          You dial and wait until someone picks up and you both say hello (<strong>TCP</strong>). You agree to speak in
          a code only the two of you know, after checking it’s really the restaurant (<strong>TLS</strong>). Then you
          place your order and they read it back with your food (<strong>HTTP</strong>). Finally you unpack the bag and
          lay out the meal (<strong>rendering</strong>).
        </p>
      </Callout>

      <SectionHeading id="anatomy">Step 1: reading the URL</SectionHeading>
      <p>
        Before anything touches the network, the browser splits the URL into parts. Take{" "}
        <code>https://shop.example.com:443/products?page=2#reviews</code>:
      </p>
      <table>
        <thead>
          <tr>
            <th>Part</th>
            <th>Here</th>
            <th>What it means</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Scheme</td>
            <td>
              <code>https</code>
            </td>
            <td>How to talk. https is HTTP inside an encrypted TLS connection; http is the same without encryption.</td>
          </tr>
          <tr>
            <td>Host</td>
            <td>
              <code>shop.example.com</code>
            </td>
            <td>Which server. It’s a name for people; DNS turns it into an IP address.</td>
          </tr>
          <tr>
            <td>Port</td>
            <td>
              <code>443</code>
            </td>
            <td>Which “door” on the server. Usually hidden: 443 is the default for https, 80 for http.</td>
          </tr>
          <tr>
            <td>Path</td>
            <td>
              <code>/products</code>
            </td>
            <td>Which page or resource on that server.</td>
          </tr>
          <tr>
            <td>Query</td>
            <td>
              <code>?page=2</code>
            </td>
            <td>Extra key=value settings for the server (filters, search terms, page numbers).</td>
          </tr>
          <tr>
            <td>Fragment</td>
            <td>
              <code>#reviews</code>
            </td>
            <td>Never sent to the server. The browser uses it to jump to a spot on the page.</td>
          </tr>
        </tbody>
      </table>
      <p>
        The browser also decides whether you typed a URL at all. <code>cats</code> has no dot or scheme, so it becomes a
        search. If you type <code>example.com</code> without a scheme, modern browsers try https first.
      </p>

      <SectionHeading id="dns">Step 2: DNS, from a name to an address</SectionHeading>
      <p>
        Networks route packets to <strong>IP addresses</strong> such as <code>93.184.215.14</code> (IPv4) or{" "}
        <code>2606:2800:21f:cb07:6820:80da:af6b:8b2c</code> (IPv6). Names are for people. The{" "}
        <strong>Domain Name System</strong> translates one into the other, checking the nearest place first:
      </p>
      <Steps
        steps={[
          {
            label: "Caches close to you",
            detail:
              "The browser, then the operating system, check whether they looked this name up recently. Most lookups end here, in about 0 ms.",
          },
          {
            label: "Your resolver",
            detail:
              "If not, the question goes to a DNS resolver: usually your internet provider’s, or a public one like 1.1.1.1 or 8.8.8.8. It has a big cache too.",
          },
          {
            label: "Root → .com → example.com",
            detail:
              "On a miss, the resolver asks a root server “who handles .com?”, then a .com server “who handles example.com?”, then example.com’s own (authoritative) server “what is shop.example.com?”.",
          },
          {
            label: "Answer + TTL",
            detail:
              "The answer comes back with a TTL (time to live), such as 300 seconds: how long everyone may cache it. That’s why DNS changes can take a while to reach everyone.",
          },
        ]}
      />
      <p>
        You’ll meet DNS again when you deploy: pointing a domain at your app means adding <strong>A</strong> records (a
        name to an IPv4 address), <strong>AAAA</strong> records (IPv6) or a <strong>CNAME</strong> (a name to another
        name, such as your hosting provider’s).
      </p>

      <SectionHeading id="tcp">Step 3: TCP, opening a connection</SectionHeading>
      <p>
        With an IP address in hand, the browser opens a <strong>TCP connection</strong> to it on port 443. TCP gives you
        a reliable, ordered stream of bytes over an unreliable network: lost packets are resent, and pieces are put back
        in order. It starts with the <strong>three-way handshake</strong>:
      </p>
      <Code title="TCP three-way handshake">{`
browser → server   SYN       "I'd like to talk. My numbering starts at x."
server  → browser  SYN-ACK   "OK. Got x. Mine starts at y."
browser → server   ACK       "Got y. Let's go."
`}</Code>
      <p>
        That costs one <strong>round trip</strong> (RTT): the time for a message to reach the server and come back. To a
        server in the same city that might be 5 ms; to the other side of the world, 150 ms or more. Round trips, not
        bandwidth, are what make the first visit to a faraway site feel slow.
      </p>

      <SectionHeading id="tls">Step 4: TLS, making it private and proving who it is</SectionHeading>
      <p>
        For https, the browser and server now run a <strong>TLS handshake</strong> on top of the TCP connection. It does
        two jobs:
      </p>
      <ul>
        <li>
          <strong>Authentication.</strong> The server sends its <strong>certificate</strong>: a document saying “this
          key belongs to shop.example.com”, signed by a <strong>Certificate Authority</strong> (CA) such as Let’s
          Encrypt. Your computer ships with a list of CAs it trusts, so the browser can check the signature chain and
          that the name matches. If anything is off, you get the big red warning page.
        </li>
        <li>
          <strong>Encryption.</strong> Both sides agree on fresh secret keys (using asymmetric cryptography to agree,
          then fast symmetric encryption for the data). From now on, everything inside the connection is unreadable to
          anyone in between.
        </li>
      </ul>
      <p>
        TLS 1.3, the current version, needs just one extra round trip. The padlock in the address bar means this step
        succeeded. It means the connection is private and the server is who it claims to be. It doesn’t mean the site is
        honest.
      </p>

      <Callout kind="warning" title="What https hides, and what it doesn’t">
        <p>
          TLS encrypts the whole HTTP message: path, query, headers, cookies and body. Someone on the same Wi-Fi can
          still see the server’s IP address and, usually, the domain name (from the DNS lookup and the TLS “SNI” field
          that tells the server which site you want). They know you went to example.com, but not which page or what you
          typed.
        </p>
      </Callout>

      <SectionHeading id="http">Step 5: HTTP, the request and the response</SectionHeading>
      <p>
        Finally the browser asks for the page. An HTTP/1.1 request is plain text: a request line, some headers, a blank
        line, and an optional body.
      </p>
      <Code title="request (what the browser sends)">{`
GET /products?page=2 HTTP/1.1
Host: shop.example.com
User-Agent: Mozilla/5.0 ...
Accept: text/html
Accept-Language: en
Cookie: session=abc123
`}</Code>
      <ul>
        <li>
          The <strong>method</strong> says what you want to do: <code>GET</code> to read, <code>POST</code> to create or
          send data, <code>PUT</code>/<code>PATCH</code> to update, <code>DELETE</code> to remove.
        </li>
        <li>
          <code>Host</code> matters because one server (one IP address) often hosts many sites.
        </li>
        <li>
          <code>Cookie</code> is how the server recognises you between requests: HTTP itself remembers nothing.
        </li>
      </ul>
      <Code title="response (what the server sends back)">{`
HTTP/1.1 200 OK
Content-Type: text/html; charset=UTF-8
Content-Length: 1256
Cache-Control: max-age=600

<!doctype html>
<html>...the page...</html>
`}</Code>
      <p>
        The <strong>status code</strong> sums up the result. The first digit is the family:
      </p>
      <table>
        <thead>
          <tr>
            <th>Code</th>
            <th>Meaning</th>
            <th>Ones you’ll see daily</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>2xx</td>
            <td>Success</td>
            <td>200 OK, 201 Created, 204 No Content</td>
          </tr>
          <tr>
            <td>3xx</td>
            <td>Go somewhere else</td>
            <td>301 Moved Permanently, 302 Found, 304 Not Modified (use your cached copy)</td>
          </tr>
          <tr>
            <td>4xx</td>
            <td>You (the client) got something wrong</td>
            <td>400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found, 429 Too Many Requests</td>
          </tr>
          <tr>
            <td>5xx</td>
            <td>The server failed</td>
            <td>500 Internal Server Error, 502 Bad Gateway, 503 Service Unavailable, 504 Gateway Timeout</td>
          </tr>
        </tbody>
      </table>
      <p>
        <strong>Redirects</strong> are worth knowing well. A 301 or 302 comes with a <code>Location</code> header, and
        the browser starts over with that URL. Typing <code>http://github.com</code> gets a 301 to{" "}
        <code>https://github.com/</code>, so you pay for two full requests. Sites fix that with HSTS, a header that
        tells the browser “always use https for me”, so later visits skip the plain http request.
      </p>

      <SectionHeading id="render">Step 6: rendering, from HTML to pixels</SectionHeading>
      <p>The HTML is a set of instructions, not a picture. The browser now:</p>
      <Steps
        steps={[
          {
            label: "Parses HTML into the DOM",
            detail:
              "A tree of elements (html → body → h1, img, …). While parsing, it finds links to CSS, JavaScript and images and starts fetching them, each one a new request (often to the same connection).",
          },
          {
            label: "Parses CSS into the CSSOM",
            detail:
              "The style rules. The browser won’t paint until it has the CSS, or the page would flash unstyled. That’s why CSS is called render-blocking.",
          },
          {
            label: "Runs JavaScript",
            detail:
              "A plain <script> tag pauses HTML parsing while it downloads and runs. defer, async and type=module let parsing continue.",
          },
          {
            label: "Layout, paint, composite",
            detail:
              "It combines DOM and CSSOM into a render tree, works out where every box goes (layout), fills in pixels (paint), and stacks the layers on screen (composite).",
          },
        ]}
      />
      <p>
        A typical page triggers dozens of requests: stylesheets, scripts, fonts, images, analytics. Frameworks like
        Next.js and React exist partly to manage this, by sending useful HTML first and loading the rest smartly.
      </p>

      <SectionHeading id="fast">Why it’s usually fast anyway</SectionHeading>
      <ul>
        <li>
          <strong>Caching everywhere.</strong> DNS answers, TLS sessions and files (<code>Cache-Control</code>) are
          reused, so a second visit skips most steps.
        </li>
        <li>
          <strong>Keep-alive and HTTP/2.</strong> One connection is reused for many requests, and HTTP/2 sends many of
          them at once over it, so you pay for DNS, TCP and TLS once.
        </li>
        <li>
          <strong>HTTP/3 (QUIC).</strong> Runs over UDP and merges the connection and TLS handshakes, saving a round
          trip.
        </li>
        <li>
          <strong>CDNs.</strong> Copies of the files sit in data centres near users, so round trips are short. When you
          deploy to a platform like Vercel or Cloudflare, your static pages are served this way.
        </li>
      </ul>

      <SectionHeading id="ai">How this maps to AI apps</SectionHeading>
      <p>
        When your backend calls an LLM API, there’s no browser, but the network steps are identical. Your code looks up{" "}
        <code>api.example-ai.com</code> (DNS), connects (TCP), checks the certificate and encrypts (TLS), then sends an
        HTTP request:
      </p>
      <Code title="an LLM API call is just an HTTP request">{`
POST /v1/messages HTTP/1.1
Host: api.example-ai.com
Authorization: Bearer sk-...        <- your API key, safe only because TLS encrypts it
Content-Type: application/json

{"model": "some-model", "messages": [{"role": "user", "content": "Hi!"}], "stream": true}
`}</Code>
      <p>
        The reply is often <strong>streamed</strong>: the response stays open and the server sends tokens as they’re
        generated (Server-Sent Events), which is how chat apps show text appearing word by word. A <code>429</code>{" "}
        means you hit a rate limit and should retry later; a <code>5xx</code> means the provider had a problem. Official
        SDKs keep connections open between calls to skip DNS, TCP and TLS each time.
      </p>

      <Callout kind="tip" title="See it yourself in the browser">
        <p>
          Open DevTools (F12 or Cmd+Option+I), go to the <strong>Network</strong> tab and reload any page. Each row is
          one request. Click one to see its headers and status, and hover the “Waterfall” bar to see DNS, connection,
          TLS, waiting (time to first byte) and download times.
        </p>
      </Callout>

      <SectionHeading id="hands-on">Hands-on: load a page by hand</SectionHeading>
      <p>
        The exercise{" "}
        <a href="https://github.com/OmprakashKadur/ai-native-course/blob/main/exercises/05_what_happens_when_you_type_a_url.py">
          <code>exercises/05_what_happens_when_you_type_a_url.py</code>
        </a>{" "}
        does each step itself, with Python’s standard library only (no pip install), and times them: it parses the URL,
        resolves DNS, opens a TCP socket, runs the TLS handshake and prints the certificate, writes a raw HTTP request,
        follows redirects, and scans the HTML for the files a browser would fetch next.
      </p>
      <Code title="terminal">{`
cd exercises
python3 05_what_happens_when_you_type_a_url.py                        # https://example.com/
python3 05_what_happens_when_you_type_a_url.py http://github.com/     # watch the redirect to https
python3 05_what_happens_when_you_type_a_url.py https://www.wikipedia.org/
python3 05_what_happens_when_you_type_a_url.py --offline              # no internet? uses a saved response
`}</Code>
      <p>The core of it is a few lines. This is all a browser’s network layer does at heart:</p>
      <Code title="the heart of the exercise">{`
ip   = socket.getaddrinfo(host, 443)[0][4][0]              # DNS
sock = socket.create_connection((ip, 443))                 # TCP handshake
tls  = ssl.create_default_context().wrap_socket(sock, server_hostname=host)   # TLS
tls.sendall(b"GET / HTTP/1.1\\r\\nHost: " + host.encode() + b"\\r\\nConnection: close\\r\\n\\r\\n")  # HTTP
response = tls.recv(65536)                                 # status line, headers, body
`}</Code>
      <p>
        Here is the shape of what it prints. Your numbers will differ: they depend on where you are and where the server
        is.
      </p>
      <Code title="example output (shortened)">{`
[2] DNS lookup: where is example.com?
  IPv4  93.184.215.14
  took 18.4 ms (often ~0 ms when the answer is already cached)

[3] TCP connection to 93.184.215.14:443 (SYN -> SYN-ACK -> ACK)
  connected in 21.7 ms (about one round trip to the server)

[4] TLS handshake: check the certificate, agree on encryption keys
  protocol    TLSv1.3
  issued to   *.example.com
  issued by   DigiCert Inc   (a Certificate Authority your computer trusts)

[5] HTTP request: this text is exactly what we send
  > GET / HTTP/1.1
  > Host: example.com
  < HTTP/1.1 200 OK
  < content-type: text/html

=== Timeline ===
    DNS              18.4 ms  ████
    TCP              21.7 ms  █████
    TLS              45.2 ms  ██████████
    Waiting (TTFB)   23.9 ms  █████
    Download          0.4 ms  █
`}</Code>

      <Callout kind="idea" title="Try these">
        <ol>
          <li>Run it twice in a row. Is DNS faster the second time? Why?</li>
          <li>
            Compare a nearby site with a faraway one. Which step grows the most? (Hint: TCP and TLS each cost round
            trips.)
          </li>
          <li>
            Run it on <code>http://github.com/</code> and count the requests. What does the 301’s <code>Location</code>{" "}
            header say?
          </li>
          <li>Change the path to one that doesn’t exist, like /nope. Which status code comes back?</li>
        </ol>
      </Callout>

      <SectionHeading id="takeaways">Key takeaways</SectionHeading>
      <ul>
        <li>A URL is scheme + host + port + path + query + fragment; the fragment never leaves the browser.</li>
        <li>DNS turns the host name into an IP address, with caches at every level and a TTL on every answer.</li>
        <li>TCP opens a reliable connection with a three-way handshake, costing one round trip.</li>
        <li>TLS proves the server’s identity with a CA-signed certificate and encrypts everything after it.</li>
        <li>HTTP is a text request (method, path, headers, body) and a response (status code, headers, body).</li>
        <li>Rendering turns HTML and CSS into the DOM, CSSOM, layout and pixels, fetching more files on the way.</li>
        <li>An API call, including one to an LLM, goes through exactly the same network steps.</li>
      </ul>

      <SectionHeading id="quiz">Quiz</SectionHeading>
      <Quiz questions={quiz} />
    </>
  );
}
