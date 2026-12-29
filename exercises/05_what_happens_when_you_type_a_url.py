"""
What happens when you type a URL, hands-on.

A browser does a lot of work before you see a page. This script does the same
steps by hand, one at a time, and times each one:

  1. Parse the URL          (scheme, host, port, path)
  2. DNS lookup             (host name -> IP address)
  3. TCP connection         (the 3-way handshake)
  4. TLS handshake          (only for https: certificate + encryption)
  5. HTTP request/response  (send "GET /path", read status, headers, body)
  6. Follow redirects       (3xx + Location header)
  7. "Render"               (scan the HTML for the extra files a browser would fetch)

Only the Python standard library is used (no pip install needed).

Run:
    python3 05_what_happens_when_you_type_a_url.py                       # https://example.com/
    python3 05_what_happens_when_you_type_a_url.py https://www.wikipedia.org/
    python3 05_what_happens_when_you_type_a_url.py http://github.com/   # watch the redirect to https
    python3 05_what_happens_when_you_type_a_url.py --offline            # no internet? uses a saved response

Some networks (offices, schools) only allow web traffic through a proxy. If the
connection fails, try --offline, or run it on your home network.
"""

import socket
import ssl
import sys
import time
from html.parser import HTMLParser
from urllib.parse import urljoin, urlsplit

DEFAULT_URL = "https://example.com/"
MAX_REDIRECTS = 5


# ---------------------------------------------------------------------------
# Step 1: parse the URL
# ---------------------------------------------------------------------------
def parse_url(url):
    if "://" not in url:  # browsers add the scheme for you; so do we
        url = "https://" + url
    parts = urlsplit(url)
    scheme = parts.scheme.lower()
    if scheme not in ("http", "https"):
        raise ValueError(f"Only http and https are supported, not {scheme!r}")
    host = parts.hostname
    port = parts.port or (443 if scheme == "https" else 80)
    path = parts.path or "/"
    if parts.query:
        path += "?" + parts.query
    return {"url": url, "scheme": scheme, "host": host, "port": port, "path": path, "fragment": parts.fragment}


def show_parts(p):
    print(f"  scheme   {p['scheme']:<22} how to talk (https = HTTP inside an encrypted TLS tunnel)")
    print(f"  host     {p['host']:<22} which server (a name; DNS turns it into an IP)")
    print(f"  port     {p['port']:<22} which 'door' on that server (443 for https, 80 for http)")
    print(f"  path     {p['path']:<22} which page on that server")
    if p["fragment"]:
        print(f"  fragment #{p['fragment']:<21} never sent to the server; the browser uses it to scroll")


# ---------------------------------------------------------------------------
# Steps 2-5: DNS, TCP, TLS, HTTP
# ---------------------------------------------------------------------------
def dns_lookup(host, port):
    t0 = time.perf_counter()
    infos = socket.getaddrinfo(host, port, type=socket.SOCK_STREAM)
    ms = (time.perf_counter() - t0) * 1000
    ips = []
    for family, _, _, _, addr in infos:
        if addr[0] not in [ip for ip, _ in ips]:
            ips.append((addr[0], "IPv6" if family == socket.AF_INET6 else "IPv4"))
    return ips, ms


def tcp_connect(ip, port):
    t0 = time.perf_counter()
    sock = socket.create_connection((ip, port), timeout=10)
    return sock, (time.perf_counter() - t0) * 1000


def tls_handshake(sock, host):
    ctx = ssl.create_default_context()  # uses your computer's list of trusted CAs
    t0 = time.perf_counter()
    tls = ctx.wrap_socket(sock, server_hostname=host)  # SNI: tells the server which site we want
    ms = (time.perf_counter() - t0) * 1000
    cert = tls.getpeercert()
    subject = dict(x[0] for x in cert.get("subject", ()))
    issuer = dict(x[0] for x in cert.get("issuer", ()))
    info = {
        "version": tls.version(),
        "cipher": tls.cipher()[0],
        "issued_to": subject.get("commonName", "?"),
        "issued_by": issuer.get("organizationName", issuer.get("commonName", "?")),
        "expires": cert.get("notAfter", "?"),
    }
    return tls, ms, info


def build_request(host, path):
    # This plain text IS an HTTP/1.1 request. Each line ends with \r\n, and a blank line ends the headers.
    return (
        f"GET {path} HTTP/1.1\r\n"
        f"Host: {host}\r\n"
        "User-Agent: url-lesson/1.0 (learning exercise)\r\n"
        "Accept: text/html\r\n"
        "Accept-Encoding: identity\r\n"  # ask for an uncompressed body so we can read it
        "Connection: close\r\n"
        "\r\n"
    )


def send_and_receive(conn, request):
    t0 = time.perf_counter()
    conn.sendall(request.encode())
    first_byte_ms = None
    chunks = []
    while True:
        data = conn.recv(65536)
        if first_byte_ms is None:
            first_byte_ms = (time.perf_counter() - t0) * 1000
        if not data:
            break
        chunks.append(data)
    total_ms = (time.perf_counter() - t0) * 1000
    return b"".join(chunks), first_byte_ms or total_ms, total_ms


def parse_response(raw):
    head, _, body = raw.partition(b"\r\n\r\n")
    lines = head.decode("iso-8859-1").split("\r\n")
    version, status, *reason = lines[0].split(" ")
    headers = {}
    for line in lines[1:]:
        name, _, value = line.partition(":")
        headers[name.strip().lower()] = value.strip()
    if headers.get("transfer-encoding", "").lower() == "chunked":
        body = unchunk(body)
    return {"version": version, "status": int(status), "reason": " ".join(reason), "headers": headers, "body": body}


def unchunk(body):
    # "Chunked" bodies arrive as: <size in hex>\r\n<data>\r\n ... 0\r\n\r\n
    out = b""
    while body:
        size_line, _, rest = body.partition(b"\r\n")
        size = int(size_line.split(b";")[0] or b"0", 16)
        if size == 0:
            break
        out += rest[:size]
        body = rest[size + 2 :]
    return out


# ---------------------------------------------------------------------------
# Step 7: what the browser would do next with the HTML
# ---------------------------------------------------------------------------
class ResourceFinder(HTMLParser):
    def __init__(self):
        super().__init__()
        self.title = ""
        self._in_title = False
        self.found = {"stylesheets": [], "scripts": [], "images": [], "links": []}

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "title":
            self._in_title = True
        elif tag == "link" and "stylesheet" in (a.get("rel") or "") and a.get("href"):
            self.found["stylesheets"].append(a["href"])
        elif tag == "script" and a.get("src"):
            self.found["scripts"].append(a["src"])
        elif tag == "img" and a.get("src"):
            self.found["images"].append(a["src"])
        elif tag == "a" and a.get("href"):
            self.found["links"].append(a["href"])

    def handle_endtag(self, tag):
        if tag == "title":
            self._in_title = False

    def handle_data(self, data):
        if self._in_title:
            self.title += data.strip()


def render_summary(html, base_url):
    finder = ResourceFinder()
    finder.feed(html.decode("utf-8", errors="replace"))
    f = finder.found
    print(f"  <title>       {finder.title or '(none)'}")
    print(f"  stylesheets   {len(f['stylesheets'])}   (CSS: fetched before the page can be painted)")
    print(f"  scripts       {len(f['scripts'])}   (JavaScript: downloaded and run)")
    print(f"  images        {len(f['images'])}")
    print(f"  links         {len(f['links'])}   (only fetched if you click them)")
    extra = f["stylesheets"] + f["scripts"] + f["images"]
    for src in extra[:5]:
        print(f"    would also fetch: {urljoin(base_url, src)}")
    if len(extra) > 5:
        print(f"    ... and {len(extra) - 5} more")
    print(f"  => a browser makes about {1 + len(extra)} requests for this page, not just one.")


# ---------------------------------------------------------------------------
# Putting it together
# ---------------------------------------------------------------------------
def bar(ms, scale):
    return "█" * max(1, round(ms / scale))


def fetch(url, hop):
    p = parse_url(url)
    print(f"\n=== Request {hop + 1}: {p['url']} ===")
    print("\n[1] Parse the URL")
    show_parts(p)

    print(f"\n[2] DNS lookup: where is {p['host']}?")
    ips, dns_ms = dns_lookup(p["host"], p["port"])
    for ip, kind in ips[:4]:
        print(f"  {kind:<5} {ip}")
    print(f"  took {dns_ms:.1f} ms (often ~0 ms when the answer is already cached)")
    ip = ips[0][0]

    print(f"\n[3] TCP connection to {ip}:{p['port']} (SYN -> SYN-ACK -> ACK)")
    sock, tcp_ms = tcp_connect(ip, p["port"])
    print(f"  connected in {tcp_ms:.1f} ms (about one round trip to the server)")

    timings = {"DNS": dns_ms, "TCP": tcp_ms}
    conn = sock
    if p["scheme"] == "https":
        print("\n[4] TLS handshake: check the certificate, agree on encryption keys")
        conn, tls_ms, info = tls_handshake(sock, p["host"])
        print(f"  protocol    {info['version']}")
        print(f"  cipher      {info['cipher']}")
        print(f"  issued to   {info['issued_to']}")
        print(f"  issued by   {info['issued_by']}   (a Certificate Authority your computer trusts)")
        print(f"  expires     {info['expires']}")
        print(f"  took {tls_ms:.1f} ms")
        timings["TLS"] = tls_ms
    else:
        print("\n[4] TLS handshake: skipped, this is plain http (anyone on the network can read it)")

    print("\n[5] HTTP request: this text is exactly what we send")
    request = build_request(p["host"], p["path"])
    for line in request.split("\r\n")[:-2]:
        print(f"  > {line}")
    raw, ttfb_ms, total_ms = send_and_receive(conn, request)
    conn.close()
    resp = parse_response(raw)
    print(f"\n  < {resp['version']} {resp['status']} {resp['reason']}")
    for name in ("content-type", "content-length", "cache-control", "location", "server"):
        if name in resp["headers"]:
            print(f"  < {name}: {resp['headers'][name]}")
    print(f"  body: {len(resp['body']):,} bytes")
    print(f"  first byte after {ttfb_ms:.1f} ms (server thinking + one round trip), all of it after {total_ms:.1f} ms")
    timings["Waiting (TTFB)"] = ttfb_ms
    timings["Download"] = max(0.0, total_ms - ttfb_ms)
    return p, resp, timings


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if "--offline" in sys.argv:
        offline()
        return
    url = args[0] if args else DEFAULT_URL

    all_timings = []
    for hop in range(MAX_REDIRECTS + 1):
        try:
            p, resp, timings = fetch(url, hop)
        except (OSError, ssl.SSLError) as e:
            print(f"\n  ✗ Network error: {e}")
            print("  Your network may block direct connections. Try:  python3 05_what_happens_when_you_type_a_url.py --offline")
            return
        all_timings.append((p["url"], timings))
        if 300 <= resp["status"] < 400 and "location" in resp["headers"]:
            url = urljoin(p["url"], resp["headers"]["location"])
            print(f"\n[6] Redirect: status {resp['status']} says 'go to {url}' instead. Following it...")
            continue
        break

    print("\n[7] 'Render': what the browser does with the HTML")
    if "html" in resp["headers"].get("content-type", "text/html"):
        render_summary(resp["body"], p["url"])
    else:
        print(f"  not HTML ({resp['headers'].get('content-type')}), so nothing to render")

    print("\n=== Timeline ===")
    grand = sum(sum(t.values()) for _, t in all_timings)
    scale = max(grand / 50, 0.5)
    for u, timings in all_timings:
        print(f"  {u}")
        for step, ms in timings.items():
            print(f"    {step:<15} {ms:7.1f} ms  {bar(ms, scale)}")
    print(f"  total network time: {grand:.0f} ms")
    print("\nTry it again right away: DNS is usually faster the second time, because the answer is cached.")


SAMPLE_RESPONSE = (
    b"HTTP/1.1 200 OK\r\n"
    b"Content-Type: text/html; charset=UTF-8\r\n"
    b"Cache-Control: max-age=600\r\n"
    b"Content-Length: 368\r\n"
    b"\r\n"
    b"<!doctype html><html><head><title>Example Shop</title>"
    b'<link rel="stylesheet" href="/static/site.css">'
    b'<script src="/static/app.js"></script></head>'
    b'<body><h1>Hello!</h1><img src="/img/logo.png"><img src="https://cdn.example.net/hero.jpg">'
    b'<a href="/about">About</a><a href="/products">Products</a>'
    b'<script src="https://cdn.example.net/analytics.js"></script></body></html>'
)


def offline():
    url = "https://shop.example.com/products?page=2#reviews"
    print("Offline mode: steps 2-4 need a network, so we show what they would do and parse a saved response.")
    print(f"\n[1] Parse the URL: {url}")
    p = parse_url(url)
    show_parts(p)
    print(f"\n[2] DNS would ask: what is the IP address of {p['host']}?  (e.g. 93.184.215.14)")
    print(f"[3] TCP would connect to that IP on port {p['port']} with SYN, SYN-ACK, ACK")
    print("[4] TLS would check the certificate for shop.example.com and agree on encryption keys")
    print("\n[5] HTTP request we would send:")
    for line in build_request(p["host"], p["path"]).split("\r\n")[:-2]:
        print(f"  > {line}")
    resp = parse_response(SAMPLE_RESPONSE)
    print(f"\n  < {resp['version']} {resp['status']} {resp['reason']}")
    for name, value in resp["headers"].items():
        print(f"  < {name}: {value}")
    print(f"  body: {len(resp['body'])} bytes")
    print("\n[7] 'Render': what the browser does with the HTML")
    render_summary(resp["body"], url)


if __name__ == "__main__":
    main()
