/*
  Flashcards. Students flip a card, then say if they know it. "Still learning" cards come back at the end.
  The words are in vocab.js. Each page picks its chapter with data-set.
*/

function startFlashcards() {
  const groups = Object.entries(VOCAB[document.body.dataset.set]);
  const all = groups.flatMap(([, cards]) => cards);
  const decks = [...groups, ["All Words", all]];
  let group = 0;
  let isWordFirst = true;
  let deck, isFlipped;

  const make = (className, text, onClick) => {
    const button = element("button", className, text);
    button.type = "button";
    button.addEventListener("click", onClick);
    return button;
  };

  function newRound() {
    deck = shuffle(decks[group][1]);
    $("study").hidden = false;
    $("finish").hidden = true;
    drawMenu();
    draw();
  }

  function drawMenu() {
    $("groups").replaceChildren(...decks.map(([name, cards], i) => {
      const button = make("chip", `${name} (${cards.length})`, () => { group = i; newRound(); $("groups").children[i].focus(); });
      button.setAttribute("aria-pressed", i === group);
      return button;
    }));
    $("sides").replaceChildren(...[["Word", true], ["Definition", false]].map(([name, isWord], i) => {
      const button = make("chip", name, () => { isWordFirst = isWord; drawMenu(); draw(); $("sides").children[i].focus(); });
      button.setAttribute("aria-pressed", isWord === isWordFirst);
      return button;
    }));
  }

  function draw() {
    isFlipped = false;
    const total = decks[group][1].length;
    const known = total - deck.length;
    $("step").textContent = `${known} of ${total} words learned`;
    $("progress").max = total;
    $("progress").value = known;
    drawSide();
  }

  function drawSide() {
    const [word, definition] = deck[0];
    const isWord = isFlipped !== isWordFirst;
    $("flashcard").className = isWord ? "word" : "definition";
    $("flashcard").replaceChildren(
      element("span", "side-name", isWord ? "Word" : "Definition"),
      element("span", "side-text", isWord ? word : definition),
      element("span", "side-tip", "Tap to flip"),
    );
    $("know").hidden = !isFlipped;
    $("flip-tip").hidden = isFlipped;
  }

  function flip() {
    isFlipped = !isFlipped;
    drawSide();
    $("flashcard").animate?.(matchMedia("(prefers-reduced-motion: reduce)").matches ? [] : [{ transform: "scaleX(.1)" }, { transform: "scaleX(1)" }], 180);
    // Once a card has been flipped, the two buttons stay so students can look back at the first side
    $("know").hidden = false;
    $("flip-tip").hidden = true;
  }

  function sortCard(isKnown) {
    const card = deck.shift();
    if (!isKnown) deck.push(card);
    if (deck.length) {
      draw();
      $("flashcard").focus({ preventScroll: true });
      $("flashcard").scrollIntoView({ block: "nearest" });
      return;
    }
    const next = decks[group + 1];
    $("study").hidden = true;
    $("finish").hidden = false;
    $("result").textContent = `You learned all ${decks[group][1].length} words in ${decks[group][0]}.`;
    $("next").hidden = !next;
    if (next) $("next").textContent = `Next: ${next[0]}`;
    $("finish-title").focus({ preventScroll: true });
    $("app").scrollIntoView({ block: "nearest" });
  }

  $("flashcard").addEventListener("click", flip);
  $("learning").addEventListener("click", () => sortCard(false));
  $("got-it").addEventListener("click", () => sortCard(true));
  $("again").addEventListener("click", newRound);
  $("next").addEventListener("click", () => { group += 1; newRound(); $("flashcard").focus({ preventScroll: true }); });
  $("word-list").replaceChildren(...groups.flatMap(([name, cards]) => {
    const list = element("dl");
    cards.forEach(([word, definition]) => {
      const row = element("div");
      row.append(element("dt", "", word), element("dd", "", definition));
      list.append(row);
    });
    return [element("h3", "", name), list];
  }));
  $("app").hidden = false;
  newRound();
}
