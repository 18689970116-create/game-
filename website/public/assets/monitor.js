(function () {
  // Review abnormal operations in the browser. This does not wake anyone.
  var MARKS = ["../", "<script", "javascript:", "\\", "%2e%2e"];

  function abnormal(text) {
    var s = String(text || "").toLowerCase();
    for (var i = 0; i < MARKS.length; i++) {
      if (s.indexOf(MARKS[i]) !== -1) return true;
    }
    return false;
  }


  function detectDevice() {
    var ua = navigator.userAgent || "";
    if (/Android|iPhone|iPod|iPad|Mobile|HarmonyOS|HUAWEI|Phone/i.test(ua)) return "mobile";
    if (/Macintosh/i.test(ua) && (navigator.maxTouchPoints || 0) > 1) return "mobile";
    return "desktop";
  }

  function viewport() {
    return String(window.innerWidth || 0) + "x" + String(window.innerHeight || 0);
  }

  function send(op, detail) {
    var body = JSON.stringify({
      op: String(op || "").slice(0, 40),
      detail: String(detail || "").slice(0, 80),
      page: location.pathname,
      device: detectDevice(),
      viewport: viewport()
    });
    try {
      if (navigator.sendBeacon) {
        navigator.sendBeacon("/op", new Blob([body], { type: "application/json" }));
        return;
      }
    } catch (e) {}
    try {
      fetch("/op", { method: "POST", headers: { "Content-Type": "application/json" }, body: body, keepalive: true });
    } catch (e) {}
  }

  function review(op, detail, event) {
    var bad = abnormal(detail) || abnormal(location.href) || abnormal(location.pathname);
    if (bad && event) {
      event.preventDefault();
      event.stopPropagation();
    }
    send(bad ? "blocked" : op, detail);
    return !bad;
  }

  review("open", document.title || "");

  document.addEventListener("click", function (e) {
    var t = e.target;
    if (!t) return;
    var label = (t.innerText || t.getAttribute("aria-label") || t.id || t.tagName || "").replace(/\s+/g, " ").trim().slice(0, 40);
    var href = "";
    var link = t.closest ? t.closest("a") : null;
    if (link) href = link.getAttribute("href") || "";
    review("click", (label + " " + href).trim(), e);
  }, true);

  document.addEventListener("keydown", function (e) {
    if (e.repeat) return;
    var key = e.key || "";
    if (key.length === 1) key = "char";
    review("key", key, e);
  }, true);
})();
