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

/* 3 stars: every first try was right. 2 stars: at least 3 out of 4. 1 star: finished. */
function drawStars(right, total) {
  const stars = right === total ? 3 : right / total >= 0.75 ? 2 : 1;
  $("stars").replaceChildren(...[1, 2, 3].map((n) => element("span", n <= stars ? "won" : "", "★")));
  $("stars").setAttribute("aria-label", `${stars} out of 3 stars`);
}
