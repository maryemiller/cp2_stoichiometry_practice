/*
  Four ways to quiz on vocab. Each one gets the box to draw in, the cards to ask, every card in the
  chapter, and finish({ title, message, missed }). A card is ["word", "definition", [other right answers]].
*/

/* ---------- Checking a typed word ---------- */

const plainWord = (text) => text.toLowerCase().replace(/1st/g, "first").replace(/2nd/g, "second").replace(/['’]/g, "").replace(/[^a-z0-9]+/g, " ").trim().replace(/^(the|a|an) /, "");

/* How many letters to add, take out or change to turn one word into the other */
function lettersApart(one, two) {
  let row = Array.from({ length: two.length + 1 }, (_, i) => i);
  for (let i = 1; i <= one.length; i += 1) {
    const next = [i];
    for (let j = 1; j <= two.length; j += 1) next.push(Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (one[i - 1] === two[j - 1] ? 0 : 1)));
    row = next;
  }
  return row[two.length];
}

/* The words in ( ) are extra, so "molarity (M)" is also "molarity" */
const shortName = (word) => word.replace(/\s*\([^)]*\)/g, "");

/* Real chemistry words that are only 1 or 2 letters away from a vocab word. These are never a spelling mistake. */
const NOT_SPELLING = ["molality", "polarity", "proton", "orbit", "orbits", "intramolecular forces", "manometer", "entropy"];

/* The best match for a card: how many letters off it is, and whether that is close enough to count */
function closest(typed, [word, , others = []]) {
  return [word, shortName(word), ...others].map((one) => {
    const name = plainWord(one);
    const apart = lettersApart(typed, name);
    return { apart, isClose: apart <= (name.length > 6 ? 2 : name.length > 3 ? 1 : 0) };
  }).sort((one, two) => one.apart - two.apart)[0];
}

/* "right", "spelling" (close enough), "other" (a different vocab word) or "wrong" */
function checkWord(text, card, all) {
  const typed = plainWord(text);
  const mine = closest(typed, card);
  if (mine.apart === 0) return "right";
  if (NOT_SPELLING.includes(typed)) return "other";
  const rival = all.filter((one) => one !== card).map((one) => closest(typed, one)).sort((one, two) => one.apart - two.apart)[0];
  // Between two words, such as "exdothermic", is not close enough to either one
  if (rival && rival.apart <= mine.apart) return rival.isClose && rival.apart < mine.apart ? "other" : "wrong";
  return mine.isClose ? "spelling" : "wrong";
}

const VOCAB_QUIZ = (() => {
  const missedMessage = (missed, total) => {
    const right = total - missed.size;
    return `You got ${right} out of ${total} right on the first try.`;
  };
  const wrapUp = (cards, missed, finish) => finish({ title: "You did it!", message: missedMessage(missed, cards.length), missed: cards.filter((card) => missed.has(card)) });

  /* The words "3 of 7 words" with a bar under them */
  function progressLine(total) {
    const text = element("p", "quiz-step");
    const bar = element("progress", "quiz-progress");
    bar.max = total;
    bar.setAttribute("aria-label", "Progress");
    return { nodes: [text, bar], set: (n) => { text.textContent = `${n} of ${total} words`; bar.value = n; } };
  }

  function feedbackBox() {
    const box = element("div", "feedback");
    box.setAttribute("role", "status");
    const say = (kind, ...lines) => {
      box.className = `feedback ${kind}`;
      box.replaceChildren(...lines.map((line) => element("p", "", line)));
      if (lines.length) box.scrollIntoView({ block: "nearest" });
    };
    return { box, say };
  }

  const heading = (text) => {
    const node = element("h2", "question", text);
    node.tabIndex = -1;
    return node;
  };

  /* ---------- Matching ---------- */

  function matching(stage, cards, all, finish) {
    const missed = new Set();
    const mixed = shuffle(cards);
    const rounds = Math.ceil(mixed.length / 6);
    let done = 0;
    const line = progressLine(cards.length);

    function round(n) {
      const now = mixed.filter((_, i) => i % rounds === n); // 7 words make rounds of 4 and 3
      const { box, say } = feedbackBox();
      let picked = {};
      let left = now.length;
      const side = (index, name) => {
        const column = element("div", "quiz-side");
        column.setAttribute("role", "group");
        column.setAttribute("aria-label", name);
        column.append(...shuffle(now).map((card) => {
          const button = vocabButton("choice match-card", card[index], () => tap(index, card, button));
          button.setAttribute("aria-pressed", "false");
          return button;
        }));
        return column;
      };
      const pick = (index, value) => {
        picked[index]?.button.setAttribute("aria-pressed", "false");
        picked[index] = value;
        value?.button.setAttribute("aria-pressed", "true");
      };
      const tap = (index, card, button) => {
        pick(index, picked[index]?.button === button ? undefined : { card, button });
        const [word, definition] = [picked[0], picked[1]];
        if (!word || !definition) return;
        pick(0);
        pick(1);
        if (word.card !== definition.card) {
          missed.add(word.card);
          [word.button, definition.button].forEach((one) => { one.classList.remove("shake"); void one.offsetWidth; one.classList.add("shake"); });
          say("hint", "Those two don't go together. Look for key words in the definition.");
          return;
        }
        done += 1;
        left -= 1;
        line.set(done);
        [word.button, definition.button].forEach((one) => {
          one.classList.add("matched", `color-${(done - 1) % 4}`);
          one.prepend(element("span", "match-number", String(now.length - left)));
          one.disabled = true;
        });
        if (left) { say("yes", "Yes! That is a match."); title.focus({ preventScroll: true }); return; }
        if (n + 1 === rounds) { wrapUp(cards, missed, finish); return; }
        say("yes", "Yes! You matched all of these.");
        const next = vocabButton("button", "Next words", () => { round(n + 1); stage.scrollIntoView({ block: "nearest" }); });
        box.after(next);
        next.focus();
      };
      const title = heading("Match each word to its definition.");
      const board = element("div", "quiz-board");
      board.append(side(0, "Words"), side(1, "Definitions"));
      stage.replaceChildren(...line.nodes, title, board, box);
    }
    line.set(0);
    round(0);
  }

  /* ---------- Multiple Choice and Type the Word share the same loop ---------- */

  /* Asks one card at a time. A missed card goes to the back and comes around again. */
  function oneAtATime(stage, cards, finish, ask) {
    const missed = new Set();
    const deck = shuffle(cards);
    const line = progressLine(cards.length);
    const nextCard = () => {
      line.set(cards.length - deck.length);
      if (!deck.length) { wrapUp(cards, missed, finish); return; }
      const card = deck.shift();
      const { box, say } = feedbackBox();
      const next = vocabButton("button quiz-next", "Next", nextCard);
      next.hidden = true;
      const over = (isRight) => {
        if (!isRight) { missed.add(card); deck.push(card); } else line.set(cards.length - deck.length);
        if (isRight && !deck.length) next.textContent = "Finish";
        next.hidden = false;
        next.focus();
      };
      const title = heading(card[1]);
      stage.replaceChildren(...line.nodes, ...[title].flat(), ...ask({ card, say, over, miss: () => missed.add(card) }), box, next);
      (stage.querySelector(".quiz-form input") || title).focus({ preventScroll: true });
      stage.scrollIntoView({ block: "nearest" });
    };
    nextCard();
  }

  function choice(stage, cards, all, finish) {
    oneAtATime(stage, cards, finish, ({ card, say, over }) => {
      // Wrong answers come from the same group first, since those are the easiest to mix up
      const others = shuffle(cards.filter((one) => one !== card));
      const more = shuffle(all.filter((one) => one !== card && !cards.includes(one)));
      const list = element("div", "quiz-choices");
      list.append(...shuffle([card, ...[...others, ...more].slice(0, 3)]).map((option) => {
        const button = vocabButton("choice", option[0], () => {
          const isRight = option === card;
          [...list.children].forEach((one) => {
            one.disabled = true;
            one.classList.add("past");
            if (one.dataset.right) one.classList.add("right");
          });
          if (!isRight) button.classList.add("missed");
          if (isRight) say("yes", `Yes! It is ${card[0]}.`);
          else say("hint", `The answer is ${card[0]}.`, `${option[0]}: ${option[1]}`, "You will see this one again.");
          over(isRight);
        });
        if (option === card) button.dataset.right = "yes";
        return button;
      }));
      return [element("p", "quiz-tip", "Which word is it?"), list];
    });
  }

  function type(stage, cards, all, finish) {
    oneAtATime(stage, cards, finish, ({ card, say, over, miss }) => {
      let tries = 0;
      let hints = 0;
      const form = element("form", "quiz-form");
      const input = element("input");
      Object.entries({ type: "text", id: "typed-word", "aria-label": "Type the word", autocomplete: "off", autocapitalize: "off", autocorrect: "off", spellcheck: "false" }).forEach(([name, value]) => input.setAttribute(name, value));
      const check = element("button", "button", "Check");
      const end = (isRight) => {
        input.disabled = true;
        check.disabled = true;
        help.hidden = true;
        over(isRight);
      };
      const help = vocabButton("show-me", "Give me a hint", () => {
        hints += 1;
        if (hints === 1) {
          say("shown", `It starts with “${card[0][0]}”.`);
          help.textContent = "Give me another hint";
        } else if (hints === 2) {
          // "heat" becomes h _ _ _
          const words = shortName(card[0]).split(" ");
          const blanks = words.map((word) => [...word].map((letter, i) => (i && /[a-z0-9]/i.test(letter) ? "_" : letter)).join(" ")).join("\u00a0\u00a0\u00a0 ");
          say("shown", blanks, `${words.map((word) => word.replace(/[^a-z0-9]/gi, "").length).join(" + ")} letters`);
          help.textContent = "Show me the answer";
        } else {
          say("hint", `The answer is ${card[0]}.`, "You will see this one again.");
          end(false);
          return;
        }
        input.focus();
      });
      form.append(input, check, help);
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        if (check.disabled) return;
        if (!plainWord(input.value)) { say("hint", "Type a word first."); return; }
        const result = checkWord(input.value, card, all);
        if (result === "right") { say("yes", `Yes! It is ${card[0]}.`); end(true); return; }
        if (result === "spelling") { say("yes", "Yes! Check your spelling:", card[0]); end(true); return; }
        tries += 1;
        miss();
        if (tries === 2) { say("hint", `The answer is ${card[0]}.`, "You will see this one again."); end(false); return; }
        say("hint", result === "other" ? "That is a different word. Try one more time, or get a hint." : "Not quite. Try one more time, or get a hint.");
        input.select();
      });
      return [element("p", "quiz-tip", "Type the word."), form];
    });
  }

  /* ---------- Practice Test ---------- */

  function test(stage, cards, all, finish) {
    const asked = shuffle(cards).slice(0, 10);
    const bank = shuffle(asked).map((card, i) => ({ card, letter: String.fromCharCode(65 + i) }));
    const letterOf = (card) => bank.find((one) => one.card === card).letter;
    const { box, say } = feedbackBox();
    let isSure = false;

    const words = element("ul", "test-bank");
    words.setAttribute("aria-label", "Word bank");
    words.append(...bank.map(({ card, letter }) => {
      const item = element("li");
      item.append(element("strong", "", `${letter}.`), element("span", "", card[0]));
      return item;
    }));

    const questions = element("ol", "test-questions");
    const inputs = asked.map((card, i) => {
      const item = element("li");
      const input = element("input");
      Object.entries({ type: "text", id: `test-${i + 1}`, maxlength: 1, "aria-label": `Letter for number ${i + 1}`, autocomplete: "off", autocapitalize: "characters", spellcheck: "false" }).forEach(([name, value]) => input.setAttribute(name, value));
      const text = element("label", "", card[1]);
      text.htmlFor = input.id;
      item.append(input, element("span", "test-number", `${i + 1}.`), text);
      questions.append(item);
      input.addEventListener("focus", () => input.select());
      input.addEventListener("input", () => {
        const letter = input.value.toUpperCase();
        input.value = bank.some((one) => one.letter === letter) ? letter : "";
        const used = inputs.map((one) => one.value);
        [...words.children].forEach((one, n) => one.classList.toggle("used", used.includes(bank[n].letter)));
        isSure = false;
        say("");
      });
      input.addEventListener("keydown", (event) => {
        const step = { Enter: 1, ArrowDown: 1, ArrowUp: -1 }[event.key];
        if (!step) return;
        event.preventDefault();
        (inputs[i + step] || (step > 0 ? turnIn : undefined))?.focus();
      });
      return input;
    });

    const turnIn = vocabButton("button", "Turn it in", () => {
      const blank = inputs.flatMap((input, i) => (input.value ? [] : [i + 1]));
      if (blank.length && !isSure) {
        isSure = true;
        say("hint", `You left ${blank.length === 1 ? "number" : "numbers"} ${blank.join(", ")} blank. Fill ${blank.length === 1 ? "it" : "them"} in, or press Turn it in again.`);
        return;
      }
      say("");
      const missed = asked.filter((card, i) => {
        const input = inputs[i];
        const isRight = input.value === letterOf(card);
        const item = input.parentNode;
        input.disabled = true;
        item.classList.add(isRight ? "is-right" : "is-wrong");
        item.append(element("p", "test-result", isRight ? `✓ ${card[0]}` : `✗ The answer is ${letterOf(card)}. ${card[0]}`));
        return !isRight;
      });
      turnIn.hidden = true;
      finish({
        title: `Your score: ${asked.length - missed.length} out of ${asked.length}`,
        message: missed.length ? `Study: ${missed.map(([word]) => word).join(", ")}` : "You got every word right!",
        missed, keep: true,
      });
    });

    const sheet = element("div", "test-sheet");
    sheet.append(questions, words);
    stage.replaceChildren(heading("Write the letter of the word next to its definition."), sheet, box, turnIn);
  }

  return { matching, choice, type, test };
})();
