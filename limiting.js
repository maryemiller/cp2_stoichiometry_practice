/*
  Limiting reactant practice, in the same order as the class cheat sheet: molar masses in the
  table, both pathways, a row of fraction bars for each reactant, then LR, EX and max amount.
  The rows run through guided.js (every small question) or independent.js (fill in the bars).
*/

/* Atomic number and mass for each element in the problems, from the periodic table. */
const ELEMENTS = {
  H: [1, 1.01], C: [6, 12.01], N: [7, 14.01], O: [8, 16], Na: [11, 22.99],
  Mg: [12, 24.31], Al: [13, 26.98], Cl: [17, 35.45], Fe: [26, 55.85],
};

const round = (n) => Number(n.toFixed(2));

/* "Al₂O₃" becomes [["Al", 2], ["O", 3]]. */
function atoms(chemical) {
  return [...chemical.matchAll(/([A-Z][a-z]?)([₀-₉]*)/g)].map(([, element, small]) => [
    element, Number([...small].map((d) => "₀₁₂₃₄₅₆₇₈₉".indexOf(d)).join("")) || 1,
  ]);
}

const molarMass = (chemical) => round(atoms(chemical).reduce((sum, [e, count]) => sum + count * ELEMENTS[e][1], 0));

/* "2 Mg + O₂ → 2 MgO" becomes { Mg: 2, "O₂": 1, MgO: 2 }. */
function coefficients(equation) {
  return Object.fromEntries(equation.split(/ [+→] /).map((part) => {
    const words = part.split(" ");
    return words.length === 2 ? [words[1], Number(words[0])] : [words[0], 1];
  }));
}

/* Common mistakes when adding up a molar mass, with a hint for each. */
function massMistakes(chemical, coefficient) {
  const add = (each) => round(atoms(chemical).reduce((sum, part) => sum + each(part), 0));
  const mass = molarMass(chemical);
  const found = new Map();
  const mistake = (number, hint) => { if (number !== mass && !found.has(number)) found.set(number, hint); };
  mistake(add(([e]) => ELEMENTS[e][1]), `Look at the small numbers in ${chemical}. Did you count every atom?`);
  if (coefficient > 1) mistake(round(coefficient * mass), "The big number in front does not change the molar mass.");
  mistake(add(([e, count]) => count * ELEMENTS[e][0]), "Did you use the atomic number? Use the mass. It has decimals.");
  mistake(round(2 * mass), `That is too big. Count the atoms in ${chemical} again.`);
  return new Map([...found].slice(0, 3));
}

function massQuestion(chemical, coefficient) {
  const mass = molarMass(chemical);
  const mistakes = massMistakes(chemical, coefficient);
  const hints = Object.fromEntries([...mistakes].map(([number, hint]) => [show(number), hint]));
  const parts = atoms(chemical).map(([e, count]) => (count > 1 ? `${count} × ` : "") + ELEMENTS[e][1].toFixed(2));
  const isOneAtom = parts.length === 1 && !parts[0].includes("×");
  return {
    title: "Fill in the molar masses",
    ask: `What is the molar mass of ${chemical}?`,
    tip: "Use your periodic table. Round each mass to 2 decimal places.",
    slot: `mass-${chemical}`,
    right: show(mass),
    options: choices(show(mass), Object.keys(hints)),
    hint: (choice) => hints[choice],
    strongHint: isOneAtom ? `Find ${chemical} on the periodic table. The mass is ${parts[0]}.` : `Add it up: ${parts.join(" + ")}.`,
    because: `The molar mass of ${chemical} is ${show(mass)} g.`,
    done: () => { view.masses.add(chemical); },
  };
}

/* One reactant's grams to grams, in the same format as the other Chapter 9 problems. */
function calculation({ equation, reactants, product }, i) {
  const [reactant, given] = reactants[i];
  const [other, otherGiven] = reactants[1 - i];
  const count = coefficients(equation);
  return {
    given,
    reactant,
    path: [["g", reactant], ["mol", reactant], ["mol", product], ["g", product]],
    bars: [
      { use: "mass", top: 1, bottom: molarMass(reactant) },
      { use: "ratio", top: count[product], bottom: count[reactant] },
      { use: "mass", top: molarMass(product), bottom: 1 },
    ],
    molarMasses: Object.fromEntries(Object.keys(count).map((chemical) => [chemical, molarMass(chemical)])),
    givenQuestion: {
      ask: `Look at ${reactant} in the table. What is the given for ${reactant}?`,
      options: choices(`${show(given)} g ${reactant}`, [
        `${show(otherGiven)} g ${other}`, `${show(given)} mol ${reactant}`, `${show(given)} g ${product}`,
      ]),
      hint: () => `Find ${reactant} in the question. What number goes with it?`,
      because: `${show(given)} g goes with ${reactant}.`,
    },
  };
}

for (const each of PROBLEMS) {
  const [[a, gramsA], [b, gramsB]] = each.reactants;
  each.question = `How many g of ${each.product} can you make from ${show(gramsA)} g of ${a} and ${show(gramsB)} g of ${b}?`;
  each.calculations = [calculation(each, 0), calculation(each, 1)];
  const [first, second] = each.calculations;
  [each.limiting, each.excess] = solve(first) < solve(second) ? [first, second] : [second, first];
}

const amount = (calc) => `${show(solve(calc))} ${label(calc.path.at(-1))}`;
const givenAmount = (calc) => `${show(calc.given)} ${label(calc.path[0])}`;
const massChemicals = ({ reactants, product }) => [...reactants.map(([chemical]) => chemical), product];
const allMassQuestions = (whole) => {
  const count = coefficients(whole.equation);
  return massChemicals(whole).map((chemical) => massQuestion(chemical, count[chemical]));
};

/* ---------- Comparing the two answers ---------- */

function compareQuestions({ calculations, limiting, excess, product }) {
  const reactants = calculations.map((calc) => calc.reactant);
  const [less, more] = [limiting, excess].map((calc) => show(solve(calc)));
  const title = "Compare your two answers";
  const fill = (count) => () => { view.blanks = count; };
  return [{
    title, slot: "LR",
    ask: "Which of these made less?",
    tip: `Look at the grams of ${product} for each one.`,
    right: limiting.reactant, options: reactants,
    hint: () => `Look at the two amounts of ${product}. Which number is smaller?`,
    strongHint: `${less} is smaller than ${more}. Which one made ${less}?`,
    because: `${limiting.reactant} made less, so it is the LR.`,
    done: fill(1),
  }, {
    title, slot: "EX",
    ask: "Which of these made extra?",
    right: excess.reactant, options: reactants,
    hint: () => `${limiting.reactant} made less. It is the LR. Which one made more?`,
    strongHint: `${more} is bigger than ${less}. Which one made ${more}?`,
    because: `${excess.reactant} made extra, so it is the EX.`,
    done: fill(2),
  }, {
    title, slot: "Max",
    ask: "What is the amount made by the LR?",
    right: amount(limiting),
    options: shuffle([...calculations.map(amount), ...calculations.map(givenAmount)]),
    hint: (choice) => (choice === amount(excess)
      ? "That is the amount made by the EX. Look at the LR."
      : `That is what we started with. We want the amount of ${product} made.`),
    strongHint: `The LR is ${limiting.reactant}. How much ${product} did ${limiting.reactant} make?`,
    because: `The LR made ${amount(limiting)}. That is the max amount of ${product}.`,
    done: fill(3),
  }];
}

/* ---------- Drawing the problem ---------- */

let whole; // the limiting reactant problem. problem is the calculation being worked on.
let view; // everything filled in so far

const newView = () => ({
  masses: new Set(), // chemicals with their molar mass filled in
  isTyping: false, // true while students type the molar masses
  rows: whole.calculations.map(() => ({ units: [], more: false, state: newRowState() })),
  current: undefined, // the row being worked on
  blanks: undefined, // how many of LR, EX and max amount are filled in
  slot: undefined, // what to highlight
});
const newRowState = () => ({ reached: 0, units: {}, numbers: {}, math: 0 });

function beginLimiting(index) {
  beginProblem(index);
  whole = problem;
  view = newView();
  state = {};
  $("equation").hidden = true; // it is in the table
  $("goal").textContent = `Find the LR, the EX and the max amount of ${whole.product}.`;
  $("rows").replaceChildren(...whole.calculations.map((calc) => {
    const row = element("div", "work");
    const scroll = element("div", "bars-scroll");
    scroll.tabIndex = 0;
    scroll.setAttribute("role", "group");
    scroll.setAttribute("aria-label", `Fraction bars for ${calc.reactant}`);
    const inner = element("div", "bars-inner");
    const zigzag = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    zigzag.setAttribute("class", "zigzag");
    zigzag.setAttribute("aria-hidden", "true");
    inner.append(zigzag, element("div", "bars"));
    scroll.append(inner);
    row.append(element("h3", "", `${calc.reactant}:`), scroll, element("div", "answer-row"));
    return row;
  }));
  setFeedback("");
}

function drawLimiting(units, more, slot) {
  if (units && view.current !== undefined) Object.assign(view.rows[view.current], { units, more });
  if (arguments.length) view.slot = slot;
  if (!view.isTyping) drawTable();
  drawNotes();
  whole.calculations.forEach((calc, i) => {
    drawBars($("rows").children[i], calc, view.rows[i].state, i === view.current ? view.slot : undefined);
  });
  drawBlanks();
}

/* The balanced equation, with the amount and molar mass of each chemical. */
function drawTable() {
  const sides = whole.equation.split(" ");
  const chemicals = Object.keys(coefficients(whole.equation));
  const grams = Object.fromEntries(whole.reactants);
  const table = element("table");
  const head = element("tr");
  head.append(element("td", "sign", ""));
  let words = [];
  for (const part of [...sides, ""]) {
    if (part && !["+", "→"].includes(part)) {
      words.push(part);
      continue;
    }
    head.append(element("th", "", words.join(" ")));
    if (part) head.append(element("td", "sign", part));
    words = [];
  }
  const row = (name, fill) => {
    const line = element("tr");
    line.append(element("th", "", name));
    chemicals.forEach((chemical, i) => {
      if (i > 0) line.append(element("td", "sign", ""));
      const cell = element("td", `mass-${chemical}` === view.slot && name === "Molar mass" ? "active" : "");
      cell.append(fill(chemical));
      line.append(cell);
    });
    return line;
  };
  const amountOf = (chemical) => {
    if (chemical === whole.product) return "? g";
    return grams[chemical] ? `${show(grams[chemical])} g` : "";
  };
  const massOf = (chemical) => {
    if (!massChemicals(whole).includes(chemical)) return "";
    if (view.masses.has(chemical)) return `${molarMass(chemical).toFixed(2)} g/mol`;
    return view.isTyping ? massInput(chemical) : "?";
  };
  const top = element("thead");
  const body = element("tbody");
  top.append(head);
  body.append(row("Amount", amountOf), row("Molar mass", massOf));
  table.append(top, body);
  $("table").replaceChildren(table);
}

/* Both givens, the unknown and both pathways, the way they are written on paper. */
function drawNotes() {
  const known = whole.calculations.filter((_, i) => view.rows[i].state.given).map(givenAmount);
  const isUnknownFound = view.rows[0].state.unknown;
  const line = (name, text) => {
    const p = element("p");
    p.append(element("strong", "", `${name}:`), ` ${text}`);
    return p;
  };
  const notes = [
    line("Given", known.length === 2 ? known.join(" and ") : [...known, "?"].join(" and ")),
    line("Unknown", isUnknownFound ? label(whole.calculations[0].path.at(-1)) : "?"),
  ];
  if (isUnknownFound) {
    view.rows.forEach(({ units, more }, i) => {
      const pathway = element("div");
      const list = element("ol", "path");
      list.append(...pathBoxes(units, more || !units.length));
      pathway.append(element("strong", "", `Pathway #${i + 1}:`), list);
      notes.push(pathway);
    });
  }
  $("notes").replaceChildren(...notes);
}

const blankNames = () => [["LR", "LR"], ["EX", "EX"], ["Max", `Max amount of ${whole.product}`]];
const blankAnswers = () => [whole.limiting.reactant, whole.excess.reactant, amount(whole.limiting)];

function drawBlanks() {
  $("blanks").hidden = view.blanks === undefined;
  if (view.blanks === undefined) return;
  $("blanks").replaceChildren(...blankNames().map(([key, name], i) => {
    const row = element("div", key === view.slot ? "active" : "");
    row.append(element("dt", "", `${name}:`), element("dd", "", i < view.blanks ? blankAnswers()[i] : ""));
    return row;
  }));
}

/* ---------- Guided ---------- */

function startLimitingGuided(index) {
  drawPage = drawLimiting;
  beginLimiting(index);
  if (whole.everyStep) {
    showFillIn(false);
    askLimiting([...allMassQuestions(whole), ...rowQuestions()]);
  } else {
    showFillIn(true);
    fillInAll(() => {
      showFillIn(false);
      const feedback = [$("feedback").className, ...$("feedback").childNodes];
      const { masses, rows } = view;
      askLimiting([], { masses, rows });
      $("feedback").className = feedback.shift();
      $("feedback").replaceChildren(...feedback);
    });
  }
}

/* Every small question for both rows: both givens, the unknown, both pathways, then each row. */
function rowQuestions() {
  const [first, second] = whole.calculations.map((calc, row) => {
    const list = buildQuestions(calc).map((question) => ({ ...question, row, reactant: calc.reactant }));
    list.at(-1).because = madeMessage(row);
    return list;
  });
  const [given, unknown, ...rest] = first;
  const [otherGiven, , ...otherRest] = second;
  const isPath = (question) => question.step === 2;
  const markUnknown = () => view.rows.forEach((row) => { row.state.unknown = true; });
  return [
    given, otherGiven, { ...unknown, reactant: undefined, done: markUnknown },
    ...rest.filter(isPath), ...otherRest.filter(isPath),
    ...rest.filter((q) => !isPath(q)), ...otherRest.filter((q) => !isPath(q)),
  ];
}

/* start is what was already filled in before these questions. */
function askLimiting(list, start = {}) {
  const compare = compareQuestions(whole);
  replay = (answered) => {
    view = { ...newView(), ...start };
    answered.forEach((question) => question.done(view.rows[question.row]?.state));
    const next = questions[position];
    if (list.length) {
      view.rows.forEach((row, i) => {
        const { path } = whole.calculations[i];
        row.units = path.slice(0, row.state.reached).map(label);
        row.more = row.state.reached < path.length;
      });
    }
    view.current = next?.row;
    if (!next || compare.includes(next)) view.blanks ??= 0;
    problem = whole.calculations[view.current] || whole;
    state = view.rows[view.current]?.state || {};
  };
  askQuestions([...list, ...compare]);
}

/* Shows the parts of the page for filling in fraction bars, or for one question at a time. */
function showFillIn(isFillIn) {
  $("work-area").replaceChildren();
  $("answers").replaceChildren();
  $("help").hidden = true;
  $("math").hidden = true;
  $("progress").hidden = isFillIn;
  $("arrows").hidden = isFillIn;
}

/* ---------- Fill in: molar masses, both pathways, then each row ---------- */

function startLimitingIndependent(index) {
  drawPage = drawLimiting;
  beginLimiting(index);
  fillInAll(drawBlanksTask);
}

const madeMessage = (i) => `${whole.calculations[i].reactant} makes ${amount(whole.calculations[i])}. ${
  i === 0 ? `Now do the same thing for ${whole.calculations[1].reactant}.` : "Now compare your two answers."}`;

function addToFeedback(text) {
  $("feedback").querySelector(".show-me")?.remove();
  $("feedback").querySelector("p").append(` ${text}`);
}

function fillInAll(onAllSolved) {
  const works = []; // each row's questions and pathway, saved while the other row is worked on
  const open = (i, next) => {
    view.current = i;
    problem = whole.calculations[i];
    ({ questions, state } = works[i]);
    chosen = view.rows[i].units;
    goTo(next);
  };
  partName = (part) => (part === 1
    ? `Part 2 of 5: Pathway #${view.current + 1}`
    : `Part ${3 + view.current} of 5: ${problem.reactant}`);
  beforeStage = (next) => {
    const row = view.current;
    if (next === "units" && !works[row].hasPath) {
      works[row].hasPath = true;
      Object.assign(view.rows[row], { units: chosen, more: false });
      if (row === 0) {
        addToFeedback(`Now find the pathway for ${whole.calculations[1].reactant}.`);
        open(1, "path");
      } else {
        addToFeedback(`Start with ${whole.calculations[0].reactant}.`);
        open(0, "units");
      }
      return true;
    }
    if (next === "done") {
      state.answered = true;
      state.finished = true;
      closeHelp();
      addToFeedback(madeMessage(row));
      if (row === 0) {
        open(1, "units");
      } else {
        view.current = undefined;
        problem = whole;
        state = {};
        misses = 0;
        onAllSolved();
      }
      return true;
    }
    return false;
  };
  drawMassTask(() => {
    whole.calculations.forEach((calc, i) => {
      const rowState = { given: true, unknown: true, units: {}, numbers: {} };
      view.rows[i] = { units: [label(calc.path[0])], more: true, state: rowState };
      works.push({ questions: buildQuestions(calc), state: rowState });
    });
    open(0, "path");
    $("ask").focus({ preventScroll: true });
    $("feedback").scrollIntoView({ block: "nearest" });
  });
}

function massInput(chemical) {
  const input = element("input");
  input.type = "text";
  input.inputMode = "decimal";
  input.autocomplete = "off";
  input.dataset.chemical = chemical;
  input.setAttribute("form", "mass-form");
  input.setAttribute("aria-label", `Molar mass of ${chemical}`);
  input.addEventListener("input", () => input.classList.remove("wrong"));
  return input;
}

function drawMassTask(onDone) {
  misses = 0;
  closeHelp();
  drawPicker();
  $("finish").hidden = true;
  $("task").hidden = false;
  $("step").textContent = "Part 1 of 5: Molar masses";
  $("ask").textContent = "Fill in the molar masses in the table.";
  $("tip").textContent = "Use your periodic table. Round each mass to 2 decimal places.";
  $("tip").hidden = false;
  view.isTyping = true;
  drawTable();
  drawLimiting();
  const inputs = [...$("table").querySelectorAll("input")];
  const asks = allMassQuestions(whole);
  const count = coefficients(whole.equation);
  const finish = (message, kind) => {
    view.isTyping = false;
    massChemicals(whole).forEach((chemical) => view.masses.add(chemical));
    setFeedback(message, kind);
    onDone();
  };
  const form = element("form");
  form.id = "mass-form";
  const check = element("button", "button", "Check my molar masses");
  check.type = "submit";
  form.append(check);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (inputs.some((input) => Number.isNaN(readNumber(input)))) {
      setFeedback("Type a number in every molar mass box first.", "hint");
      return;
    }
    // Periodic tables round a little differently, so allow half a percent.
    const isRight = (input) => {
      const mass = molarMass(input.dataset.chemical);
      return Math.abs(readNumber(input) - mass) <= mass * 0.005;
    };
    const wrong = inputs.filter((input) => !isRight(input));
    if (!wrong.length) {
      finish("Yes! Your molar masses are right.", "yes");
      return;
    }
    misses += 1;
    inputs.forEach((input) => input.classList.toggle("wrong", wrong.includes(input)));
    const { chemical } = wrong[0].dataset;
    const boxes = wrong.length === 1 ? "1 box" : `${wrong.length} boxes`;
    const mistake = massMistakes(chemical, count[chemical]).get(round(readNumber(wrong[0])));
    showMiss(`Not yet. Fix ${boxes} in yellow. ${mistake ? `For ${chemical}: ${mistake}` : "This question can help."}`,
      () => finish("Here are the molar masses.", "shown"));
    openHelp([asks[inputs.indexOf(wrong[0])]], () => {
      setFeedback("Yes! Now fix the yellow boxes and check again.", "yes");
      wrong[0].focus();
    });
  });
  $("work-area").replaceChildren(form);
}

/* ---------- Independent: LR, EX and max amount ---------- */

function drawBlanksTask() {
  drawLimiting();
  $("step").textContent = "Part 5 of 5: Compare your two answers";
  $("ask").textContent = "Fill in the blanks.";
  $("tip").textContent = `Look at the grams of ${whole.product} for each one.`;
  const right = blankAnswers();
  const chemicals = [...whole.calculations.map((calc) => calc.reactant), whole.product];
  const amounts = shuffle([...whole.calculations.map(amount), ...whole.calculations.map(givenAmount)]);
  const form = element("form", "blanks-form");
  const boxes = blankNames().map(([key, name]) => {
    const line = element("label", "", `${name}: `);
    const box = dropDown(`blank-${key}`, name, key === "Max" ? amounts : chemicals, "choose");
    line.append(box);
    form.append(line);
    return box;
  });
  const check = element("button", "button", "Check my answers");
  check.type = "submit";
  form.append(check);

  const finish = (message, kind) => {
    closeHelp();
    finishedProblems.add(current);
    setFeedback(message, kind);
    drawPicker();
    view.blanks = 3;
    drawLimiting();
    $("task").hidden = true;
    drawFinish();
    $("finish-title").focus({ preventScroll: true });
    $("finish").scrollIntoView({ block: "nearest" });
  };
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (boxes.some((box) => !box.value)) {
      setFeedback("Fill in every blank first.", "hint");
      return;
    }
    const wrong = boxes.filter((box, i) => box.value !== right[i]);
    if (!wrong.length) {
      finish(`Yes! The LR is ${right[0]}. It made less.`, "yes");
      return;
    }
    misses += 1;
    boxes.forEach((box) => box.classList.toggle("wrong", wrong.includes(box)));
    showMiss(`Not yet. Fix ${wrong.length === 1 ? "1 blank" : `${wrong.length} blanks`} in yellow. This question can help.`,
      () => finish(`${right[0]} made less, so it is the LR. The LR tells us the max amount of ${whole.product}.`, "shown"));
    openHelp([compareQuestions(whole)[boxes.indexOf(wrong[0])]], () => {
      setFeedback("Yes! Now fix the yellow blanks and check again.", "yes");
      wrong[0].focus();
    });
  });
  $("work-area").replaceChildren(form);
}
