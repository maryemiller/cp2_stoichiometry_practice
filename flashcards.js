/*
  The vocab page: flashcards here, and the four ways to quiz in vocab-quiz.js.
  The words are in vocab.js. Each page picks its chapter with data-set.
  A link can open one way to study, such as chapter-10-flashcards.html#test.
*/

const vocabButton = (className, text, onClick) => {
  const button = element("button", className, text);
  button.type = "button";
  button.addEventListener("click", onClick);
  return button;
};

function startFlashcards() {
  const groups = Object.entries(VOCAB[document.body.dataset.set]);
  const all = groups.flatMap(([, cards]) => cards);
  const MODES = [["flashcards", "Flashcards"], ["matching", "Matching"], ["choice", "Multiple Choice"], ["type", "Type the Word"], ["test", "Practice Test"]];
  let decks = [...groups, ["All Words", all]];
  const ALL = decks.length - 1;
  let mode = "flashcards";
  let group = 0;
  let isWordFirst = true;
  let deck, isFlipped;

  /* ---------- Buttons at the top ---------- */

  function chips(id, options, isOn, onPick) {
    $(id).replaceChildren(...options.map(([value, name]) => {
      const button = vocabButton("chip", name, () => {
        onPick(value);
        [...$(id).children].find((one) => one.textContent === name)?.focus();
      });
      button.setAttribute("aria-pressed", isOn(value));
      return button;
    }));
  }

  function drawMenu() {
    chips("modes", MODES, (value) => value === mode, (value) => { setMode(value); newRound(); });
    chips("groups", decks.map(([name, cards], i) => [i, `${name} (${cards.length})`]), (i) => i === group, (i) => { group = i; newRound(); });
    chips("sides", [[true, "Word"], [false, "Definition"]], (value) => value === isWordFirst, (value) => { isWordFirst = value; drawMenu(); draw(); });
    $("sides-line").hidden = mode !== "flashcards";
  }

  function setMode(value) {
    mode = value;
    if (mode === "test") group = ALL; // a test starts with every word. Students can still pick a group.
    history.replaceState(null, "", `#${mode}`);
  }

  function newRound() {
    drawMenu();
    $("finish").hidden = true;
    $("study").hidden = mode !== "flashcards";
    $("quiz").hidden = mode === "flashcards";
    $("quiz").replaceChildren();
    if (mode === "flashcards") {
      deck = shuffle(decks[group][1]);
      draw();
    } else {
      VOCAB_QUIZ[mode]($("quiz"), decks[group][1], all, finish);
    }
  }

  /* missed: the cards to study again. keep: leave the quiz on the screen, such as a test with its answers. */
  function finish({ title, message, missed = [], keep = false }) {
    $("study").hidden = true;
    $("quiz").hidden = !keep;
    $("finish").hidden = false;
    $("finish-title").textContent = title;
    $("result").textContent = message;
    const next = group < ALL - 1 && !missed.length ? decks[group + 1] : undefined;
    $("next").hidden = !next;
    if (next) $("next").textContent = `Next: ${next[0]}`;
    $("study-missed").hidden = !missed.length;
    $("study-missed").onclick = () => {
      decks = [...decks.slice(0, ALL + 1), ["Words I Missed", missed]];
      group = ALL + 1;
      setMode("flashcards");
      newRound();
      $("flashcard").focus({ preventScroll: true });
      $("app").scrollIntoView();
    };
    $("again").textContent = mode === "test" ? "Take a new test" : mode === "flashcards" ? "Study these again" : "Try again";
    $("finish-title").focus({ preventScroll: true });
    (keep ? $("finish") : $("app")).scrollIntoView({ block: keep ? "start" : "nearest" });
  }

  /* ---------- Flashcards ---------- */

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
    const [name, cards] = decks[group];
    finish({ title: "You did it!", message: `You learned ${cards.length === 1 ? "the word" : `all ${cards.length} words`} in ${name}.` });
  }

  /* ---------- Start ---------- */

  $("flashcard").addEventListener("click", flip);
  $("learning").addEventListener("click", () => sortCard(false));
  $("got-it").addEventListener("click", () => sortCard(true));
  $("again").addEventListener("click", () => { newRound(); $("app").scrollIntoView(); });
  $("next").addEventListener("click", () => { group += 1; newRound(); $("app").scrollIntoView(); });
  $("word-list").replaceChildren(...groups.flatMap(([name, cards]) => {
    const list = element("dl");
    cards.forEach(([word, definition]) => {
      const row = element("div");
      row.append(element("dt", "", word), element("dd", "", definition));
      list.append(row);
    });
    return [element("h3", "", name), list];
  }));
  const readLink = () => {
    const asked = location.hash.slice(1);
    if (MODES.some(([value]) => value === asked)) setMode(asked);
    newRound();
  };
  window.addEventListener("hashchange", readLink);
  $("app").hidden = false;
  readLink();
}
