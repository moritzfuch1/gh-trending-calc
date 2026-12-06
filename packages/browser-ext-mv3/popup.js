(function () {
  const boards = {
    python: [70, 125, 9],
    typescript: [65, 115, 8],
    rust: [38, 70, 7],
    go: [42, 75, 9],
    "ai-mcp": [65, 140, 10],
    cli: [38, 80, 8],
  };
  const elLang = document.getElementById("lang");
  const elStars = document.getElementById("stars");
  const elForks = document.getElementById("forks");
  const elOut = document.getElementById("out");
  function update() {
    const b = boards[elLang.value] || boards.python;
    const s = Math.max(0, parseInt(elStars.value || "0", 10) || 0);
    const f = Math.max(0, parseInt(elForks.value || "0", 10) || 0);
    const ratio = s > 0 ? ((f / s) * 100).toFixed(1) : "0.0";
    const status = s < 30 || Number(ratio) >= 6 ? "Healthy" : "Below 6% baseline";
    elOut.textContent = `Daily floor: ${b[0]}-${b[1]} stars | Ratio: ${ratio}% (${status})`;
  }
  [elLang, elStars, elForks].forEach((el) => el.addEventListener("input", update));
  update();
})();
