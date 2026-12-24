/*
  Sort It. Students put 10 cards into two piles, or more cards when a chapter sets inARound. A missed card comes back at the end.
  The cards are in sort-cards.js. Each page picks its chapter with data-set.
*/

function startSort() {
  const chapter = document.body.dataset.set;
  const { piles, ask, cards, inARound = 10 } = SORTS[chapter];
  const streak = makeStreak(`sort-${chapter}`);
  let deck, right, done;

  function newRound() {
    // The same number from each pile, so the answer is never always the same.
    const all = shuffle(cards());
    deck = shuffle(piles.flatMap((pile) => all.filter((card) => card.pile === pile).slice(0, inARound / piles.length)));
    right = 0;
    done = Object.fromEntries(piles.map((pile) => [pile, 0]));
    draw();
  }

  function draw() {
    const sorted = inARound - deck.length;
    $("step").textContent = `${deck.length} ${deck.length === 1 ? "card" : "cards"} left`;
    $("progress").max = inARound;
    $("progress").value = sorted;
    $("ask").textContent = deck[0].ask || ask;
    setText($("card"), deck[0].text);
    if (deck[0].draw) $("card").append(deck[0].draw());
    animate($("card"), "deal");
    $("piles").replaceChildren(...piles.map((pile, i) => {
      const button = element("button", `pile pile-${i}`);
      button.type = "button";
      const stack = element("span", "stack");
      stack.setAttribute("aria-hidden", "true");
      stack.append(...Array.from({ length: done[pile] }, () => element("i")));
      button.append(element("span", "", pile), stack);
      button.addEventListener("click", () => choose(pile));
      return button;
    }));
  }

  function choose(pile) {
    const card = deck.shift();
    if (pile === card.pile) {
      done[pile] += 1;
      if (!card.isMissed) { right += 1; streak.add(); }
      showFeedback("yes", `Yes! ${card.why}`);
    } else {
      card.isMissed = true;
      deck.push(card);
      streak.reset();
      showFeedback("hint", `${card.short || `“${card.text}”`} ${card.goes || "goes in"} ${card.pile}. ${card.why} This card will come back.`);
    }
    if (deck.length) {
      draw();
      $("ask").focus({ preventScroll: true });
      bringIntoView($("feedback"));
    } else {
      showFeedback("");
      endGame(right, inARound, `You got ${right} out of ${inARound} right on the first try.`);
    }
  }

  openGame(newRound);
}
