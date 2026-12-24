/* Used by every game page: hints, the streak and the best score, which is saved on this device only. */

function readBest(name) {
  try { return Number(localStorage.getItem(`best-${name}`)) || 0; } catch { return 0; }
}

function saveBest(name, score) {
  try { localStorage.setItem(`best-${name}`, score); } catch { /* Private windows can block saving. The game still works. */ }
}

/* Counts right answers in a row. Only the first try counts. */
function makeStreak(name) {
  let streak = 0;
  let best = readBest(name);
  const draw = () => {
    $("streak").textContent = streak;
    $("best").textContent = best;
  };
  draw();
  return {
    add() {
      streak += 1;
      if (streak > best) saveBest(name, best = streak);
      draw();
    },
    reset() {
      streak = 0;
      draw();
    },
  };
}

/* kind: "yes", "hint" or "" to clear it */
function showFeedback(kind, text) {
  const box = $("feedback");
  box.className = `feedback ${kind}`;
  box.replaceChildren(...(text ? [element("p", "", text)] : []));
}

/* Scrolls only when part of it is off the screen, such as a hint on a phone. */
function bringIntoView(node) {
  const isCalm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  node.scrollIntoView({ block: "nearest", behavior: isCalm ? "auto" : "smooth" });
}

/* 3 stars: every first try was right. 2 stars: at least 3 out of 4. 1 star: finished. */
function drawStars(right, total) {
  const stars = right === total ? 3 : right / total >= 0.75 ? 2 : 1;
  $("stars").replaceChildren(...[1, 2, 3].map((n) => element("span", n <= stars ? "won" : "", "★")));
  $("stars").setAttribute("aria-label", `${stars} out of 3 stars`);
}

/* ---------- Making up numbers and wrong answers ---------- */

/* A number such as 36.5 or 0.385. It never ends in 0, so it keeps its significant figures. */
function pickNumber(low, high, places = 1) {
  const size = 10 ** places;
  let n;
  do { n = Math.round((low + Math.random() * (high - low)) * size); } while (n % 10 === 0);
  return n / size;
}

const pickOne = (list) => list[Math.floor(Math.random() * list.length)];

/* Answer buttons. onPick(option, button) */
function drawChoices(options, onPick, look = "") {
  $("answers").className = look;
  $("answers").replaceChildren(...options.map((option) => {
    const button = element("button", "choice", option);
    button.type = "button";
    button.addEventListener("click", () => onPick(option, button));
    return button;
  }));
}

/* Plays a small shake or pop, unless the device asks for less motion. */
function animate(node, name) {
  node.classList.remove(name);
  void node.offsetWidth;
  node.classList.add(name);
}

function endGame(right, total, message) {
  $("play").hidden = true;
  $("finish").hidden = false;
  drawStars(right, total);
  $("result").textContent = message;
  $("finish-title").focus({ preventScroll: true });
  $("app").scrollIntoView();
}

/* Shows the game, then deals a new round now and each time students play again. */
function openGame(newRound) {
  const begin = () => {
    $("play").hidden = false;
    $("finish").hidden = true;
    showFeedback("");
    newRound();
  };
  $("again").addEventListener("click", begin);
  $("app").hidden = false;
  if ("ions" in document.body.dataset) askAboutIons(begin);
  else begin();
}

/* ---------- The heating curve (the page also needs heating.js) ---------- */

function plotNode(className, [x, y], text) {
  const node = element("span", className, text);
  node.style.left = `${x}%`;
  node.style.top = `${y}%`;
  return node;
}

/* The curve with its numbers, 0°C and 100°C. line() adds more to the drawing. */
function heatingCurve() {
  const svg = svgNode("svg", { viewBox: "0 0 100 100", preserveAspectRatio: "none", "aria-hidden": "true" });
  const line = (className, a, b) => {
    const node = svgNode("line", { class: className, x1: a[0], y1: a[1], x2: b[0], y2: b[1] });
    svg.append(node);
    return node;
  };
  [74, 30].forEach((y) => line("dotted", [0, y], [100, y]));
  const nodes = [svg];
  for (let n = 1; n <= 5; n++) {
    line("curve", POINTS[n - 1], POINTS[n]);
    nodes.push(plotNode("circle", between(POINTS[n - 1], POINTS[n], 0.5), String(n)));
  }
  nodes.push(plotNode("tag temperature", [0, 74], "0°C"), plotNode("tag temperature", [0, 30], "100°C"));
  return { nodes, line };
}
