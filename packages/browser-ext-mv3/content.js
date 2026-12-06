(function () {
  function parseCount(el) {
    if (!el) return 0;
    const raw = (el.getAttribute("title") || el.textContent || "").trim().replace(/,/g, "");
    const m = raw.match(/^([\d.]+)\s*([kKmM])?$/);
    if (!m) return parseInt(raw, 10) || 0;
    const num = parseFloat(m[1]);
    if (m[2] && m[2].toLowerCase() === "k") return Math.round(num * 1000);
    if (m[2] && m[2].toLowerCase() === "m") return Math.round(num * 1000000);
    return Math.round(num);
  }

  function injectBadge() {
    if (document.getElementById("gst-fork-ratio-badge")) return;
    const starEl = document.querySelector("#repo-stars-counter-star");
    const forkEl = document.querySelector("#repo-network-counter");
    if (!starEl || !forkEl) return;
    const stars = parseCount(starEl);
    const forks = parseCount(forkEl);
    if (stars < 10) return;
    const pct = ((forks / stars) * 100).toFixed(1);
    const healthy = Number(pct) >= 6;
    const badge = document.createElement("a");
    badge.id = "gst-fork-ratio-badge";
    badge.href = "https://gitstar.dev/tools/trending-calculator";
    badge.target = "_blank";
    badge.rel = "noopener noreferrer";
    badge.textContent = `Fork ratio ${pct}% (${healthy ? "healthy" : "low"})`;
    badge.style.cssText = [
      "display:inline-flex",
      "align-items:center",
      "margin-left:8px",
      "padding:2px 8px",
      "border-radius:999px",
      "font-size:11px",
      "font-weight:600",
      "text-decoration:none",
      healthy
        ? "background:rgba(46,160,67,0.14);color:#3fb950;border:1px solid rgba(46,160,67,0.4);"
        : "background:rgba(210,153,34,0.14);color:#e3b341;border:1px solid rgba(210,153,34,0.45);",
    ].join(";");
    const actions = document.querySelector(".pagehead-actions");
    if (actions) actions.appendChild(badge);
  }

  injectBadge();
  const obs = new MutationObserver(injectBadge);
  obs.observe(document.documentElement, { childList: true, subtree: true });
})();
