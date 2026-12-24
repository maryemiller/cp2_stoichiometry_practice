/*
  Chapter 5 independent practice. Students type names and build formulas with buttons.
  Mixed practice asks for the type first. After each problem, the page shows the work.
*/
let stages, stage;

function startNamingIndependent(index) {
  beginProblem(index);
  state = blankWork();
  stages = [
    ...(document.body.dataset.set.startsWith("mixed") ? [drawType] : []),
    ...(problem.give === "elements" ? [drawAnionBox] : []),
    problem.give === "formula" ? drawNameBox : drawBuilder,
  ];
  stage = 0;
  misses = 0;
  setFeedback("");
  drawStage();
}

function drawStage() {
  const isDone = stage === stages.length;
  drawPicker();
  $("task").hidden = isDone;
  $("finish").hidden = !isDone;
  $("naming").replaceChildren();
  if (isDone) {
    namingQuestions().forEach((question) => question.done(state));
    drawNaming();
    drawFinish();
    return;
  }
  $("step").textContent = stages.length > 1 ? `Part ${stage + 1} of ${stages.length}` : "";
  $("work-area").replaceChildren();
  stages[stage]();
}

function heading(ask, tip = "") {
  $("ask").textContent = ask;
  $("tip").textContent = tip;
  $("tip").hidden = !tip;
}

function finishStage(message, kind = "yes") {
  stage += 1;
  misses = 0;
  if (stage === stages.length) finishedProblems.add(current);
  setFeedback(message, kind);
  drawStage();
  (stage === stages.length ? $("finish-title") : $("ask")).focus({ preventScroll: true });
  $("feedback").scrollIntoView({ block: "nearest" });
}

/* The first miss gets a hint. After that comes a stronger hint, then "Show me". */
function missAnswer(hint, more = strongHint(), answer = problem.finalText) {
  misses += 1;
  const text = misses === 1 ? hint : [...new Set([hint, more])].join(" ");
  setFeedback(`Not yet. ${text}`, "hint", misses >= 3 ? () => finishStage(`The answer is ${answer}.`, "shown") : undefined);
}

function drawType() {
  heading("Which type is it?", "Look at the first element.");
  const area = element("div", "answers");
  $("work-area").append(area);
  const { typeName } = problem;
  const why = isAmmonium() ? whyThisType() : `${whyThisType()} It is ${problem.type === 4 ? "an acid" : typeName}.`;
  drawChoices(area, { options: COMPOUND_TYPES, right: typeName }, () => finishStage(`Yes! ${why}`), () => {
    misses += 1;
    const { first, firstName } = problem;
    if (isAmmonium()) {
      setFeedback(`Not yet. ${misses === 1 ? "The first part is ammonium, a polyatomic ion. Which type does it act like?" : why}`, "hint",
        misses >= 3 ? () => finishStage(why, "shown") : undefined);
      return;
    }
    setFeedback(`Not yet. ${misses === 1 ? `The first element is ${firstName}${problem.give === "formula" ? `, ${first}` : ""}. What kind of element is it?` : TYPE_HINTS[problem.type - 1]}`, "hint",
      misses >= 3 ? () => finishStage(why, "shown") : undefined);
  });
}

function strongHint() {
  const { type, give, first, second, firstCharge, charge, isIon, ide, counts, raw, firstName } = problem;
  if (give === "formula") {
    const total = counts[1] * charge;
    switch (type) {
      case 1: return `Write ${firstName}, then ${isIon ? `the name of ${second} from your sheet` : `${NONMETALS[second][0]} with the ending -ide`}.`;
      case 2: return `Draw the bubbles. ${counts[1] === 1 ? `There is 1 ${second}, and it is −${charge}.` : `Each ${second} is −${charge}, so ${counts[1]} of them make −${total}.`} ${
        counts[0] === 1 ? `So 1 ${first} has to be +${total}.` : `Share +${total} between ${counts[0]} ${first}.`}`;
      case 3: return `There ${counts[0] === 1 ? "is" : "are"} ${counts[0]} ${first} and ${counts[1]} ${second}. Use your prefix list.`;
      default: return `The rule is hydro-nonmetal-ic acid. The nonmetal is ${NONMETALS[second][0]}.`;
    }
  }
  if (type === 3) return `The prefixes mean ${counts[0]} ${first} and ${counts[1]} ${second}.`;
  const by = commonFactor(...raw);
  return `Criss cross ${withCharge(first, firstCharge, "⁺")} and ${withCharge(second, charge, "⁻")}.${by > 1 ? " Then simplify." : ""}`;
}

/* ---------- Typing a name ---------- */

/* Spaces, capital letters, and both spellings such as tetroxide and tetraoxide do not matter. */
function tidyName(text) {
  return text.toLowerCase().replace(/[-–]/g, "").replace(/\s*\(\s*/g, " (").replace(/\s*\)\s*/g, ") ").replace(/\s+/g, " ").trim()
    .replace(/\b(mon|tetr|pent|hex|hept|oct|non|dec)[ao]?oxide\b/g, "$1oxide");
}

/* How many letters are different. */
function lettersOff(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}

/* Names that can be the second part, and what they are. */
const SECOND_WORDS = Object.fromEntries([
  ...Object.entries(NONMETALS).map(([symbol, [, ide, charge]]) => [ide, withCharge(symbol, charge, "⁻")]),
  ...Object.entries(IONS).map(([ion, [name, charge, sign]]) => [name, withCharge(ion, charge, sign || "⁻")]),
]);

const PREFIX_START = /^(mon|di|tri|tetr|pent|hex|hept|oct|non|dec)/;

function nameHint(typed) {
  const { type, second, isIon, ide, firstName, firstCharge, counts, words } = problem;
  const right = tidyName(problem.name);
  const numeral = typed.match(/\(([^)]*)\)/)?.[1];
  const list = typed.replace(/\([^)]*\)/g, " ").split(" ").filter(Boolean);
  const last = list.at(-1);
  if (type === 4) {
    if (/(ide|ate|ine) acid$/.test(typed)) return "The nonmetal gets the ending -ic.";
    if (lettersOff(typed.replace(/^hydro /, "hydro"), right) <= 2) return "You are very close. Check your spelling and spaces.";
    if (!/ acid$/.test(typed)) return "It starts with hydrogen, so the name ends with the word acid.";
    if (!typed.startsWith("hydro")) return "An acid name starts with hydro-.";
    if (typed.startsWith("hydrogen")) return "Start with hydro-, not hydrogen.";
    return `Which nonmetal is ${second}?`;
  }
  if (list.length < 2) return "The name needs 2 parts.";
  if (type === 2) {
    if (numeral === undefined) return /\d| [iv]+ /.test(typed) ? "Write a Roman numeral in parentheses, like (VI)." : "This is Type 2. It needs a Roman numeral in parentheses.";
    if (numeral.toUpperCase().trim() !== ROMAN[firstCharge]) return "Check the Roman numeral. Use the bubble method to find the charge of the metal.";
  } else if (numeral !== undefined) {
    return `${problem.typeName} does not need a Roman numeral.`;
  }
  if (type !== 3 && last !== ide && !SECOND_WORDS[last] && PREFIX_START.test(last)) return "Only Type 3 uses prefixes.";
  if (last !== tidyName(words[1]) && SECOND_WORDS[last]) {
    if (type === 3) return last === ide ? "The second element needs a prefix." : `${capital(last)} is ${SECOND_WORDS[last]}. Look at ${second} again.`;
    return `${capital(last)} is ${SECOND_WORDS[last]}. This one has ${isIon ? `(${second})` : second}.`;
  }
  if (!isIon && last.endsWith(NONMETALS[second][0])) return "Change the ending to -ide.";
  if (type === 3) {
    if (list[0].startsWith("mono")) return "Mono can't go on the first element.";
    if (counts[0] > 1 && list[0] === firstName) return "The first element needs a prefix too.";
    if (counts[0] === 1 && list[0] !== firstName && list[0].endsWith(firstName)) return `There is only 1 ${problem.first}, so it gets no prefix.`;
    const wrong = [0, 1].find((i) => {
      const word = i ? ide : firstName;
      const start = list[i]?.endsWith(word) && list[i].slice(0, -word.length);
      return start && withPrefix(counts[i], word) !== list[i] && PREFIX_LIST.some((prefix) => prefix && (prefix === start || prefix.slice(0, -1) === start));
    });
    if (wrong !== undefined && tidyName(words[wrong]) !== list[wrong]) return `Check the prefix for ${wrong ? second : problem.first}.`;
  }
  const isFirstRight = list.slice(0, -1).join(" ") === tidyName(words[0]).replace(/ \(.*/, "");
  if (lettersOff(typed, right) <= 3) return `You are very close. Check the spelling of the ${isFirstRight ? "second" : "first"} part.`;
  return isFirstRight ? "The first part is right. Check the second part." : `Check the name of ${problem.first}.`;
}

/* A box to type in. onCheck gets the tidy text. */
function nameForm(name, onCheck) {
  const form = element("form", "number-form name-form");
  const box = element("input");
  box.type = "text";
  box.autocomplete = "off";
  box.autocapitalize = "none";
  box.spellcheck = false;
  box.setAttribute("autocorrect", "off");
  box.setAttribute("aria-label", name);
  const check = element("button", "choice", "Check");
  check.type = "submit";
  form.append(box, check);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const typed = tidyName(box.value);
    if (!typed) setFeedback("Type the name in the box.", "hint");
    else onCheck(typed);
  });
  $("work-area").append(form);
}

function drawNameBox() {
  // In mixed practice the type is known by now, so the tip gives nothing away.
  heading("Type the name.", { 2: "Write the Roman numeral like this: (VI)" }[problem.type]);
  nameForm(`Name of ${problem.formula}`, (typed) => {
    if (typed === tidyName(problem.name)) finishStage(`Yes! ${problem.finalText}.`);
    else missAnswer(nameHint(typed));
  });
}

/* Chapters 3 & 4: bromine changes to bromide. */
function drawAnionBox() {
  const { second, ide, firstName } = problem;
  const [name] = NONMETALS[second];
  heading("Type the name of the anion.", "The anion is the negative ion.");
  nameForm("Name of the anion", (typed) => {
    const word = typed.replace(new RegExp(`^${firstName} `), "");
    if (word === ide) {
      finishStage(`Yes! ${capital(name)} changes to ${ide}.`);
      return;
    }
    let hint = `The anion is ${name}. Change its ending.`;
    if (word === name) hint = "The anion gets a new ending.";
    else if (word === firstName) hint = `${capital(firstName)} is the positive ion. Which one is negative?`;
    else if (lettersOff(word, ide) <= 2) hint = word.endsWith("ide") ? "You are very close. Check your spelling." : "You are very close. Check the ending.";
    missAnswer(hint, `Change the end of ${name} to -ide.`, ide);
  });
}

/* ---------- Building a formula ---------- */

/* An ion can keep its parentheses when there is only 1. */
const tidyFormula = (text) => text.replace(/\(([^)]*)\)(?![₀-₉])/g, "$1");

const lettersOnly = (text) => text.replace(/[₀-₉()]/g, "");

function formulaHint(built) {
  const { type, first, second, raw, rawFormula, counts, formula, isIon, simplifies, firstName, ide } = problem;
  const write = (a, b) => withCount(first, a) + withCount(second, b);
  if (built === formula.replace(/[()]/g, "")) return `There is more than 1 ${isAmmonium() && counts[0] > 1 ? first : second}. Put it in parentheses.`;
  if (!built.replace(/[()]/g, "").startsWith(first)) return isAmmonium() ? "Start with ammonium. Find it on your polyatomic ion sheet." : `Start with the symbol for ${firstName}.`;
  if (built.includes("₁")) return "Don't write 1s in chemical formulas.";
  if (type === 3) {
    if (built === write(counts[1], counts[0])) return "That is criss crossed. Type 3 does not criss cross.";
    const by = commonFactor(...counts);
    if (by > 1 && built === write(counts[0] / by, counts[1] / by)) return "Don't simplify Type 3. The prefixes tell exactly how many.";
    return built.includes(second) ? "The prefixes tell the small numbers. No prefix means 1." : `Check the symbol for ${NONMETALS[second][0]}.`;
  }
  if (simplifies && built === rawFormula) return "Good criss cross! Now simplify.";
  if (!built.includes(second) || (!isIon && lettersOnly(built) !== lettersOnly(first + second))) {
    return isIon ? `Find ${ide} on your polyatomic ion sheet.` : `The second part is ${NONMETALS[second][0]}. Check its symbol.`;
  }
  if (built === write(raw[1], raw[0])) return "Each charge number goes down to the OTHER one.";
  if (type === 2) return "The Roman numeral is the charge of the metal. Drop the charges and criss cross.";
  return "Write each symbol with its charge. Then criss cross.";
}

/* The symbols to pick from: the right ones, plus some that are easy to mix up. */
function symbolButtons() {
  const { first, second, isIon, firstName, type } = problem;
  const near = isIon
    ? [...lookalikes(second), nonmetalIn(second)]
    : [guessSymbol(NONMETALS[second][0]), ...shuffle(["NO₃", "SO₄", "PO₄"]).slice(0, type === 3 || problem.give === "elements" ? 0 : 1)];
  const extra = shuffle([...Object.keys(NONMETALS), ...(problem.give === "elements" ? [] : ["OH"])]);
  const all = [...new Set([first, second, ...near.filter((symbol) => symbol !== "NH₄"), guessSymbol(type === 4 ? "helium" : firstName), ...extra])];
  return shuffle(all.slice(0, 6));
}

function drawBuilder() {
  heading("Build the formula.", "Tap the buttons in order. No small number means 1.");
  let picked = [];
  const line = element("div", "built");
  line.setAttribute("role", "status");
  const draw = () => {
    line.textContent = picked.join("") || "?";
    line.classList.toggle("empty", !picked.length);
  };
  const tap = (text, name, onTap) => {
    const button = element("button", "choice", text);
    button.type = "button";
    if (name) button.setAttribute("aria-label", name);
    button.addEventListener("click", () => { onTap(); draw(); });
    return button;
  };
  const key = (text, name) => tap(text, name, () => { if (picked.length < 12) picked.push(text); });
  const group = (name, className, keys) => {
    const box = element("div", `keys ${className}`);
    box.setAttribute("role", "group");
    box.setAttribute("aria-label", name);
    box.append(...keys);
    return box;
  };
  const check = element("button", "button", "Check my formula");
  check.type = "button";
  check.addEventListener("click", () => {
    if (!picked.length) {
      setFeedback("Tap the buttons to build the formula.", "hint");
      return;
    }
    const built = tidyFormula(picked.join(""));
    if (built === problem.formula) finishStage(`Yes! ${problem.finalText}.`);
    else missAnswer(formulaHint(built));
  });
  const area = element("div", "builder");
  area.append(
    line,
    group("Symbols", "symbols", symbolButtons().map((symbol) => key(symbol))),
    group("Small numbers", "numbers", (problem.give === "elements" ? [1, 2, 3, 4, 5, 6, 7, 8] : [2, 3, 4, 5, 6, 7, 8, 9]).map((n) => key(smallText(n) || "₁", `small ${n}`))),
    group("Undo and clear", "tools", [
      ...(problem.give === "elements" ? [] : [key("(", "open parenthesis"), key(")", "close parenthesis")]),
      tap("Undo", "", () => { picked.pop(); }), tap("Clear", "", () => { picked = []; }),
    ]),
    check,
  );
  draw();
  $("work-area").append(area);
}
