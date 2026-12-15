#!/usr/bin/env python3
"""Static server for the game site, with a small application firewall."""
import json
import os
import re
import secrets
import threading
import time
import urllib.request
from collections import defaultdict, deque
from datetime import datetime
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from urllib.parse import unquote, urlsplit

ROOT = "/workspace/yuexia-site/public"
LOG = "/workspace/yuexia-site/access.log"
FWLOG = "/workspace/yuexia-site/firewall.log"
PORT = int(os.environ.get("PORT", "8088"))
COOKIE = "yx_vid"
FEEDBACK = "/workspace/yuexia-site/feedback.jsonl"

ALLOWED_GET = {"/", "/index.html", "/game.html", "/assets/yuexia-cover.png", "/assets/monitor.js", "/favicon.ico"}
ALLOWED_POST = {"/feedback", "/op"}
MAX_PATH = 200
MAX_BODY = 8000

# Per browser cookie, and a site-wide cap because the tunnel hides the real client address.
GET_LIMIT = 90
GET_WINDOW = 60
POST_LIMIT = 5
POST_WINDOW = 600
GLOBAL_GET_LIMIT = 600
GLOBAL_GET_WINDOW = 60
GLOBAL_POST_LIMIT = 30
GLOBAL_POST_WINDOW = 600

_lock = threading.Lock()
_hits = defaultdict(deque)
_global_get = deque()
_global_post = deque()
_strikes = defaultdict(deque)
_bans = {}
OPLOG = "/workspace/yuexia-site/operations.log"
MONITOR_TAG = b'<script src="/assets/monitor.js" defer></script>'

def cookie_value(header, name):
    if not header:
        return ""
    for part in header.split(";"):
        if "=" not in part:
            continue
        k, v = part.split("=", 1)
        if k.strip() == name:
            return v.strip()
    return ""

def prune(q, now, window):
    while q and now - q[0] > window:
        q.popleft()

def too_many(bucket, key, limit, window, global_q, global_limit, global_window):
    now = time.time()
    with _lock:
        prune(global_q, now, global_window)
        if len(global_q) >= global_limit:
            return "global"
        q = bucket[key]
        prune(q, now, window)
        if len(q) >= limit:
            return "visitor"
        q.append(now)
        global_q.append(now)
        if len(bucket) > 5000:
            stale = [k for k, v in bucket.items() if not v or now - v[-1] > 3600]
            for k in stale[:1000]:
                bucket.pop(k, None)
    return ""

# Live webhook URL is omitted because this repository may be public. Set it locally to enable feedback notifications.
WEBHOOK = ""

def notify_feedback(rec):
    secret = os.environ.get("ROUTINE_WEBHOOK_SECRET_DA6C9D847B54", "")
    if not secret:
        return
    payload = json.dumps({"event": "feedback", "time": rec.get("time"), "game": rec.get("game")}, ensure_ascii=False).encode("utf-8")
    req = urllib.request.Request(
        WEBHOOK,
        data=payload,
        method="POST",
        headers={
            "Content-Type": "application/json",
            "Authorization": "Bearer " + secret,
        },
    )
    status = "error"
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            status = str(resp.status)
    except Exception as exc:
        status = type(exc).__name__
    with open("/workspace/yuexia-site/feedback-notify.log", "a", encoding="utf-8") as f:
        f.write(datetime.now().astimezone().isoformat(timespec="seconds") + " " + status + "\n")

# ---- Reply language for feedback emails (server-side only; the pages are not changed) ----
import ipaddress

# Cloudflare ranges (https://www.cloudflare.com/ips/). Serveo usually forwards one of these instead of the visitor IP.
_CF_NETS = [ipaddress.ip_network(n) for n in (
    "173.245.48.0/20", "103.21.244.0/22", "103.22.200.0/22", "103.31.4.0/22", "141.101.64.0/18",
    "108.162.192.0/18", "190.93.240.0/20", "188.114.96.0/20", "197.234.240.0/22", "198.41.128.0/17",
    "162.158.0.0/15", "104.16.0.0/13", "104.24.0.0/14", "172.64.0.0/13", "131.0.72.0/22",
    # ARIN registers 104.16.0.0-104.31.255.255 to Cloudflare; Serveo forwards 104.28.x addresses.
    "104.16.0.0/12",
    "2400:cb00::/32", "2606:4700::/32", "2803:f800::/32", "2405:b500::/32", "2405:8100::/32",
    "2a06:98c0::/29", "2c0f:f248::/32",
)]

COUNTRY_LANG = {
    "CN": "zh-CN",
    "TW": "zh-TW", "HK": "zh-TW", "MO": "zh-TW",
    "JP": "ja", "KR": "ko", "KP": "ko",
    "FR": "fr", "BE": "fr", "LU": "fr", "MC": "fr",
    "DE": "de", "AT": "de", "LI": "de",
    "ES": "es", "MX": "es", "AR": "es", "CO": "es", "CL": "es", "PE": "es", "VE": "es",
    "EC": "es", "UY": "es", "PY": "es", "BO": "es", "CR": "es", "PA": "es", "GT": "es", "CU": "es",
    "DO": "es", "HN": "es", "SV": "es", "NI": "es",
    "PT": "pt", "BR": "pt",
    "IT": "it", "SM": "it",
    "RU": "ru", "BY": "ru",
}
SUPPORTED_LANGS = {"zh-CN", "zh-TW", "en", "ja", "ko", "fr", "de", "es", "pt", "it", "ru"}

_geo_cache = {}
_geo_lock = threading.Lock()


def _parse_ip(text):
    text = (text or "").strip().strip('"')
    if text.startswith("[") and "]" in text:
        text = text[1:text.index("]")]
    elif text.count(":") == 1 and "." in text:
        text = text.split(":", 1)[0]
    try:
        return ipaddress.ip_address(text)
    except ValueError:
        return None


def is_tunnel_ip(addr):
    return any(addr in net for net in _CF_NETS if net.version == addr.version)


def visitor_ip_from_headers(headers):
    """Return (ip, reason). ip is '' when the real visitor IP is not available."""
    candidates = []
    for name in ("CF-Connecting-IP", "True-Client-IP"):
        v = headers.get(name, "")
        if v:
            candidates.append(v)
    xff = headers.get("X-Forwarded-For", "")
    candidates.extend(p for p in xff.split(",") if p.strip())
    real = headers.get("X-Real-IP", "")
    if real:
        candidates.append(real)
    if not candidates:
        return "", "no-forwarded-ip"
    saw_tunnel = False
    for c in candidates:
        addr = _parse_ip(c)
        if addr is None:
            continue
        if is_tunnel_ip(addr):
            saw_tunnel = True
            continue
        if not addr.is_global:
            continue
        return str(addr), "forwarded"
    return "", ("tunnel-ip-only" if saw_tunnel else "no-public-ip")


def geolocate_country(ip):
    """Server-side country lookup. Sends only the IP to the lookup service."""
    now = time.time()
    with _geo_lock:
        hit = _geo_cache.get(ip)
        if hit and now - hit[1] < 86400:
            return hit[0]
    country = ""
    for url, key in (("https://api.country.is/", "country"), ("https://ipwho.is/", "country_code")):
        try:
            req = urllib.request.Request(url + ip, headers={"User-Agent": "yuexia-site/1.0", "Accept": "application/json"})
            with urllib.request.urlopen(req, timeout=4) as resp:
                data = json.loads(resp.read(20000).decode("utf-8"))
            if isinstance(data, dict) and data.get("success", True) is not False:
                c = str(data.get(key, "") or "").upper()
                if re.fullmatch(r"[A-Z]{2}", c):
                    country = c
                    break
        except Exception:
            continue
    if country:
        with _geo_lock:
            if len(_geo_cache) > 5000:
                _geo_cache.clear()
            _geo_cache[ip] = (country, now)
    return country


def lang_from_accept_language(value):
    """Map the browser's Accept-Language header to a supported reply language, or ''."""
    items = []
    for i, part in enumerate((value or "").split(",")):
        part = part.strip()
        if not part:
            continue
        tag, q = part, 1.0
        if ";" in part:
            tag, _, params = part.partition(";")
            m = re.search(r"q=([0-9.]+)", params)
            try:
                q = float(m.group(1)) if m else 1.0
            except ValueError:
                q = 0.0
        items.append((-q, i, tag.strip().lower()))
    for _, _, tag in sorted(items):
        if tag == "*":
            continue
        primary = tag.split("-")[0]
        if primary == "zh":
            if any(x in tag for x in ("hant", "-tw", "-hk", "-mo")):
                return "zh-TW"
            return "zh-CN"
        if primary in SUPPORTED_LANGS:
            return primary
    return ""


def lang_for_country(country, accept_language=""):
    country = (country or "").upper()
    if country == "SG":
        # Singapore: Chinese only when the browser prefers Chinese; otherwise English.
        bl = lang_from_accept_language(accept_language)
        return bl if bl in ("zh-CN", "zh-TW") else "en"
    if country in COUNTRY_LANG:
        return COUNTRY_LANG[country]
    if country:
        return "en"
    return ""


def detect_reply_language(headers, lookup=None):
    """Decide the email reply language. Returns a dict of fields for the feedback record."""
    lookup = lookup or geolocate_country
    accept = headers.get("Accept-Language", "") or ""
    ip, why = visitor_ip_from_headers(headers)
    country = ""
    if ip:
        country = lookup(ip)
        if not country:
            why = "geo-lookup-failed"
    lang = lang_for_country(country, accept) if country else ""
    if lang:
        source = "ip-country"
    else:
        lang = lang_from_accept_language(accept)
        source = "accept-language" if lang else "default"
        if not lang:
            lang = "zh-CN"
    return {
        "country": country,
        "reply_lang": lang,
        "reply_lang_source": source,
        "visitor_ip": ip,
        "visitor_ip_status": "available" if ip else "unavailable",
        "visitor_ip_note": "" if (ip and country) else why,
        "accept_language": accept[:120],
    }



def classify_device(ua, reported=""):
    """Return desktop or mobile. Prefer the page's own report when it is one of those two."""
    reported = str(reported or "").strip().lower()
    if reported in ("desktop", "mobile"):
        return reported, "page"
    text = str(ua or "")
    low = text.lower()
    mobile_marks = ("android", "iphone", "ipod", "ipad", "mobile", "harmonyos", "huawei", "phone")
    if any(mark in low for mark in mobile_marks):
        return "mobile", "user-agent"
    return "desktop", "user-agent"

class Handler(SimpleHTTPRequestHandler):
    server_version = "web"
    sys_version = ""
    timeout = 15

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def version_string(self):
        return "web"

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-Frame-Options", "SAMEORIGIN")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("Permissions-Policy", "camera=(), microphone=(), geolocation=()")
        self.send_header(
            "Content-Security-Policy",
            "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; "
            "img-src 'self' data: blob:; media-src 'self' data: blob:; connect-src 'self'; "
            "font-src 'self' data:; frame-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'",
        )
        vid = getattr(self, "_new_vid", "")
        if vid:
            self.send_header(
                "Set-Cookie",
                f"{COOKIE}={vid}; Path=/; Max-Age=31536000; SameSite=Lax",
            )
        super().end_headers()

    def log_message(self, fmt, *args):
        pass

    def list_directory(self, path):
        self.send_error(404)
        return None

    def visitor_key(self):
        vid = cookie_value(self.headers.get("Cookie", ""), COOKIE)
        if vid and all(c.isalnum() for c in vid) and len(vid) <= 32:
            return vid
        return "anon"

    def block(self, code, reason):
        try:
            with open(FWLOG, "a", encoding="utf-8") as f:
                f.write(json.dumps({
                    "time": datetime.now().astimezone().isoformat(timespec="seconds"),
                    "reason": reason,
                    "method": getattr(self, "command", ""),
                    "path": getattr(self, "path", "")[:300],
                    "vid": self.visitor_key(),
                }, ensure_ascii=False) + "\n")
        except Exception:
            pass
        if reason != "banned":
            self.note_abnormal()
        self.send_error(code)

    def normalized_path(self):
        raw = self.path or "/"
        if len(raw) > MAX_PATH:
            return None, "long-path"
        parts = urlsplit(raw)
        path = unquote(parts.path or "/")
        if "\x00" in path or "\\" in path:
            return None, "bad-path"
        if ".." in path.split("/"):
            return None, "traversal"
        if not path.startswith("/"):
            return None, "bad-path"
        return path, ""

    def banned(self):
        key = self.visitor_key()
        if key == "anon":
            return False
        now = time.time()
        with _lock:
            until = _bans.get(key, 0)
            if until and until > now:
                return True
            if until:
                _bans.pop(key, None)
        return False

    def note_abnormal(self):
        key = self.visitor_key()
        if key == "anon":
            return
        now = time.time()
        with _lock:
            q = _strikes[key]
            prune(q, now, 120)
            q.append(now)
            if len(q) >= 8:
                _bans[key] = now + 600

    def guard(self, method):
        if self.banned():
            self.block(403, "banned")
            return None
        path, reason = self.normalized_path()
        if path is None:
            self.block(400, reason)
            return None
        if method in ("GET", "HEAD"):
            if path not in ALLOWED_GET:
                self.block(404, "path")
                return None
            # Page requests are not rate-limited.
        elif method == "POST":
            if path not in ALLOWED_POST:
                self.block(404, "path")
                return None
            if path == "/feedback":
                why = too_many(_hits, "p:" + self.visitor_key(), POST_LIMIT, POST_WINDOW, _global_post, GLOBAL_POST_LIMIT, GLOBAL_POST_WINDOW)
                if why:
                    self.block(429, "feedback-rate-" + why)
                    return None
        else:
            self.block(405, "method")
            return None
        return path


    def send_html(self, path):
        file_path = ROOT + ("/index.html" if path in ("/", "/index.html") else path)
        try:
            data = Path(file_path).read_bytes()
        except OSError:
            self.send_error(404)
            return
        if MONITOR_TAG not in data and b"</body>" in data:
            data = data.replace(b"</body>", MONITOR_TAG + b"\n</body>", 1)
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(data)

    def do_GET(self):
        if self.guard("GET") is None:
            return
        existing = cookie_value(self.headers.get("Cookie", ""), COOKIE)
        if existing and all(c.isalnum() for c in existing) and len(existing) <= 32:
            self._vid = existing
            self._new_vid = ""
        else:
            self._vid = secrets.token_hex(8)
            self._new_vid = self._vid
        path = urlsplit(self.path).path
        if path in ("/", "/index.html", "/game.html"):
            self.send_html(path)
            return
        super().do_GET()

    def do_HEAD(self):
        if self.guard("HEAD") is None:
            return
        path = urlsplit(unquote(self.path)).path
        if path in ("/", "/index.html", "/game.html"):
            self.send_html(path)
            return
        super().do_HEAD()

    def do_POST(self):
        path = self.guard("POST")
        if path is None:
            return
        if path == "/op":
            self.handle_op()
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            length = 0
        if length <= 0 or length > MAX_BODY:
            self.block(400, "body-size")
            return
        raw = self.rfile.read(length)
        try:
            data = json.loads(raw.decode("utf-8"))
        except Exception:
            self.send_error(400)
            return
        if not isinstance(data, dict):
            self.send_error(400)
            return
        message = str(data.get("message", "")).strip()
        if not message or len(message) > 2000:
            self.send_error(400)
            return
        email = str(data.get("email", "") or data.get("contact", "")).strip()[:120]
        if not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", email):
            self.send_error(400)
            return
        device, device_source = classify_device(self.headers.get("User-Agent", ""), data.get("device", ""))
        rec = {
            "time": datetime.now().astimezone().isoformat(timespec="seconds"),
            "vid": cookie_value(self.headers.get("Cookie", ""), COOKIE),
            "game": str(data.get("game", "")).strip()[:80],
            "message": message,
            "email": email,
            "device": device,
            "device_source": device_source,
            "viewport": str(data.get("viewport", "")).strip()[:20],
        }
        try:
            rec.update(detect_reply_language(self.headers))
        except Exception:
            rec.update({"country": "", "reply_lang": "zh-CN", "reply_lang_source": "default", "visitor_ip": "",
                        "visitor_ip_status": "unavailable", "visitor_ip_note": "detect-error"})
        with open(FEEDBACK, "a", encoding="utf-8") as f:
            f.write(json.dumps(rec, ensure_ascii=False) + "\n")
        threading.Thread(target=notify_feedback, args=(rec,), daemon=True).start()
        body = b'{"ok":true}'
        self.send_response(200)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


    def handle_op(self):
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            length = 0
        if length <= 0 or length > 2000:
            self.block(400, "op-size")
            return
        raw = self.rfile.read(length)
        try:
            data = json.loads(raw.decode("utf-8"))
        except Exception:
            self.block(400, "op-json")
            return
        if not isinstance(data, dict):
            self.block(400, "op-json")
            return
        op = str(data.get("op", "")).strip()[:40]
        detail = str(data.get("detail", "")).strip()[:80]
        page = str(data.get("page", "")).strip()[:80]
        blob = (op + " " + detail + " " + page).lower()
        abnormal = any(x in blob for x in ("../", "<script", "javascript:", "\\", "%2e%2e"))
        device, device_source = classify_device(self.headers.get("User-Agent", ""), data.get("device", ""))
        rec = {
            "time": datetime.now().astimezone().isoformat(timespec="seconds"),
            "vid": self.visitor_key(),
            "op": op,
            "detail": detail,
            "page": page,
            "abnormal": abnormal,
            "device": device,
            "device_source": device_source,
            "viewport": str(data.get("viewport", "")).strip()[:20],
        }
        with open(OPLOG, "a", encoding="utf-8") as f:
            f.write(json.dumps(rec, ensure_ascii=False) + "\n")
        if abnormal:
            self.block(400, "abnormal-op")
            return
        self.send_response(204)
        self.send_header("Content-Length", "0")
        self.end_headers()

    def reject_method(self):
        self.block(405, "method")

    do_PUT = reject_method
    do_DELETE = reject_method
    do_PATCH = reject_method
    do_OPTIONS = reject_method
    do_TRACE = reject_method

    def log_request(self, code="-", size="-"):
        try:
            status = int(code)
        except Exception:
            status = str(code)
        forwarded = self.headers.get("X-Forwarded-For", "")
        proxy_ip = (forwarded.split(",")[0].strip() if forwarded else "") or self.headers.get("X-Real-IP", "")
        rec = {
            "time": datetime.now().astimezone().isoformat(timespec="seconds"),
            "vid": getattr(self, "_vid", ""),
            "new": bool(getattr(self, "_new_vid", "")),
            "proxy_ip": proxy_ip,
            "method": getattr(self, "command", ""),
            "path": getattr(self, "path", ""),
            "status": status,
            "referer": self.headers.get("Referer", ""),
            "ua": self.headers.get("User-Agent", ""),
            "device": classify_device(self.headers.get("User-Agent", ""))[0],
        }
        with open(LOG, "a", encoding="utf-8") as f:
            f.write(json.dumps(rec, ensure_ascii=False) + "\n")

if __name__ == "__main__":
    httpd = ThreadingHTTPServer(("127.0.0.1", PORT), Handler)
    httpd.serve_forever()
