/*
  Matching. Students tap one card on each side to make a pair.
  The pairs are in match-pairs.js. Each page picks its set with data-set.
*/
function startMatch() {
  const set = document.body.dataset.set;
  const { ask, deal } = MATCHES[set];
  const streak = makeStreak(`match-${set}`);
  let pairs, picked, matched, missed;

  function newRound() {
    pairs = deal();
    picked = {};
    matched = 0;
    missed = new Set();
    $("ask").textContent = ask;
    ["left", "right"].forEach((side) => {
      $(side).replaceChildren(...shuffle(pairs).map((pair) => {
        const card = element("button", "choice match-card", pair[side]);
        card.type = "button";
        if (side === "left" && pair.draw) {
          card.replaceChildren(pair.draw());
          card.setAttribute("aria-label", pair.left);
        }
        card.setAttribute("aria-pressed", "false");
        card.addEventListener("click", () => tap(side, pair, card));
        return card;
      }));
    });
    drawProgress();
  }

  function drawProgress() {
    $("step").textContent = `${matched} of ${pairs.length} pairs`;
    $("progress").max = pairs.length;
    $("progress").value = matched;
  }

  function choose(side, pair, card) {
    if (picked[side]) picked[side].card.setAttribute("aria-pressed", "false");
    picked[side] = pair && { pair, card };
    if (card) card.setAttribute("aria-pressed", "true");
  }

  function tap(side, pair, card) {
    const isSame = picked[side]?.card === card;
    choose(side, isSame ? undefined : pair, isSame ? undefined : card);
    const { left, right } = picked;
    if (!left || !right) return;
    choose("left");
    choose("right");
    if (left.pair !== right.pair) {
      missed.add(left.pair);
      streak.reset();
      [left.card, right.card].forEach((one) => animate(one, "shake"));
      showFeedback("hint", left.pair.hint);
      bringIntoView($("feedback"));
      return;
    }
    matched += 1;
    if (!missed.has(left.pair)) streak.add();
    [left.card, right.card].forEach((one) => {
      one.classList.add("matched", `color-${(matched - 1) % 4}`);
      one.prepend(element("span", "match-number", String(matched)));
      one.disabled = true;
    });
    showFeedback("yes", `Yes! ${left.pair.because || left.pair.hint}`);
    drawProgress();
    if (matched < pairs.length) {
      if (document.activeElement === document.body || document.activeElement.disabled) $("ask").focus({ preventScroll: true });
      return;
    }
    const firstTries = pairs.length - missed.size;
    showFeedback("");
    endGame(firstTries, pairs.length, `You matched ${firstTries} out of ${pairs.length} pairs on the first try.`);
  }

  openGame(newRound);
}
