/*
  Limiting reactant practice: grams of each reactant to grams of the product, then compare.
  Each calculation runs through guided.js (every small question) or independent.js (fill in the bars).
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

function massQuestion(chemical, n, coefficient) {
  const mass = molarMass(chemical);
  const mistakes = massMistakes(chemical, coefficient);
  const hints = Object.fromEntries([...mistakes].map(([number, hint]) => [show(number), hint]));
  const parts = atoms(chemical).map(([e, count]) => (count > 1 ? `${count} × ` : "") + ELEMENTS[e][1].toFixed(2));
  const isOneAtom = parts.length === 1 && !parts[0].includes("×");
  return {
    ask: `What is the molar mass of ${chemical}?`,
    tip: "Use your periodic table. Round each mass to 2 decimal places.",
    key: `${n}-mass`, slot: `${n}-bar`,
    right: show(mass),
    options: choices(show(mass), Object.keys(hints)),
    hint: (choice) => hints[choice],
    strongHint: isOneAtom ? `Find ${chemical} on the periodic table. The mass is ${parts[0]}.` : `Add it up: ${parts.join(" + ")}.`,
    because: `The molar mass of ${chemical} is ${show(mass)} g.`,
    done: () => {},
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
    wrongMasses: [reactant, product].flatMap((c) => [...massMistakes(c, count[c]).keys()]),
    massQuestion: (chemical, n) => massQuestion(chemical, n, count[chemical]),
    givenQuestion: {
      ask: `${i === 0 ? "Start with" : "Now do"} ${reactant}. What is the given?`,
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

/* ---------- Comparing the two answers ---------- */

function compareQuestions({ calculations, limiting, excess, product }) {
  const reactants = calculations.map((calc) => calc.reactant);
  const [less, more] = [limiting, excess].map((calc) => show(solve(calc)));
  const title = "Compare your two answers";
  return [{
    key: "LR", title, slot: "LR",
    ask: "Which of these made less?",
    tip: `Look at the grams of ${product} for each one.`,
    right: limiting.reactant, options: reactants,
    hint: () => `Look at the two amounts of ${product}. Which number is smaller?`,
    strongHint: `${less} is smaller than ${more}. Which one made ${less}?`,
    because: `${limiting.reactant} made less, so it is the LR.`,
    done: (s) => { s.blanks = 1; },
  }, {
    key: "EX", title, slot: "EX",
    ask: "Which of these made extra?",
    right: excess.reactant, options: reactants,
    hint: () => `${limiting.reactant} made less. It is the LR. Which one made more?`,
    strongHint: `${more} is bigger than ${less}. Which one made ${more}?`,
    because: `${excess.reactant} made extra, so it is the EX.`,
    done: (s) => { s.blanks = 2; },
  }, {
    key: "Max", title, slot: "Max",
    ask: "What is the amount made by the LR?",
    right: amount(limiting),
    options: shuffle([...calculations.map(amount), ...calculations.map(givenAmount)]),
    hint: (choice) => (choice === amount(excess)
      ? "That is the amount made by the EX. Look at the LR."
      : `That is what we started with. We want the amount of ${product} made.`),
    strongHint: `The LR is ${limiting.reactant}. How much ${product} did ${limiting.reactant} make?`,
    because: `The LR made ${amount(limiting)}. That is the max amount of product.`,
    done: (s) => { s.blanks = 3; },
  }];
}

/* The reactants down the left side, like on paper, with what each one made. */
function drawResults(whole, active, solved) {
  $("results").replaceChildren(...whole.calculations.map((calc, i) => {
    const row = element("div", `result${i === active ? " active" : ""}`);
    row.append(
      element("strong", "", calc.reactant),
      element("span", "", `${givenAmount(calc)} → ${i < solved ? amount(calc) : `? ${label(calc.path.at(-1))}`}`),
    );
    return row;
  }));
  $("calculation").hidden = active === undefined;
  if (active !== undefined) $("reactant").textContent = `Reactant ${active + 1}: ${whole.calculations[active].reactant}`;
}

const BLANKS = [["LR", "LR"], ["EX", "EX"], ["Max", "Max amount of product"]];
const blankAnswers = (whole) => [whole.limiting.reactant, whole.excess.reactant, amount(whole.limiting)];

function drawBlanks(whole, filled, active) {
  $("blanks").hidden = filled === undefined;
  if (filled === undefined) return;
  $("blanks").replaceChildren(...BLANKS.map(([key, name], i) => {
    const row = element("div", key === active ? "active" : "");
    row.append(element("dt", "", `${name}:`), element("dd", "", i < filled ? blankAnswers(whole)[i] : ""));
    return row;
  }));
}

/* ---------- Guided ---------- */

function startLimitingGuided(index) {
  beginProblem(index);
  const whole = problem;
  if (whole.everyStep) {
    showFillIn(false);
    askLimiting(whole, whole.calculations.flatMap((calc, i) => {
      const list = buildQuestions(calc).map((question) => ({ ...question, calculation: calc }));
      list.at(-1).because = madeMessage(whole, i);
      return list;
    }));
  } else {
    showFillIn(true);
    fillInBoth(whole, () => {
      showFillIn(false);
      const message = [...$("feedback").childNodes];
      const kind = $("feedback").className;
      askLimiting(whole, []);
      $("feedback").className = kind;
      $("feedback").replaceChildren(...message);
    });
  }
}

function askLimiting(whole, calculationQuestions) {
  beforeDraw = () => {
    const { calculation: calc } = questions[position] || {};
    const active = calc ? whole.calculations.indexOf(calc) : undefined;
    problem = calc || whole;
    drawResults(whole, active, active ?? 2);
    drawBlanks(whole, calc ? undefined : questions.slice(0, position).filter((q) => !q.calculation).length, questions[position]?.slot);
  };
  askQuestions([...calculationQuestions, ...compareQuestions(whole)]);
}

/* Shows the parts of the page for filling in fraction bars, or for one question at a time. */
function showFillIn(isFillIn) {
  $("work-area").replaceChildren();
  $("answers").replaceChildren();
  $("help").hidden = true;
  $("masses").hidden = true;
  $("math").hidden = true;
  $("progress").hidden = isFillIn;
  $("arrows").hidden = isFillIn;
}

/* ---------- Independent ---------- */

function startLimitingIndependent(index) {
  beginProblem(index);
  const whole = problem;
  fillInBoth(whole, () => {
    problem = whole;
    state = {};
    misses = 0;
    drawResults(whole, undefined, 2);
    $("masses").hidden = true;
    drawBlanksTask(whole);
  });
}

const madeMessage = (whole, i) => `${whole.calculations[i].reactant} makes ${amount(whole.calculations[i])}. ${
  i === 0 ? `Now do the same thing for ${whole.calculations[1].reactant}.` : "Now compare your two answers."}`;

/* Both calculations with independent.js, then whatever comes next. */
function fillInBoth(whole, onBothSolved) {
  const run = (i) => {
    problem = whole.calculations[i];
    drawResults(whole, i, i);
    drawBlanks(whole);
    onSolved = () => {
      closeHelp();
      $("feedback").querySelector("p").append(` ${madeMessage(whole, i)}`);
      $("feedback").querySelector(".show-me")?.remove();
      if (i === 0) run(1);
      else onBothSolved();
    };
    startWork();
  };
  setFeedback("");
  run(0);
}

function drawBlanksTask(whole) {
  $("step").textContent = "Compare your two answers";
  $("ask").textContent = "Fill in the blanks.";
  $("tip").textContent = "Look at what each reactant made.";
  const right = blankAnswers(whole);
  const chemicals = [...whole.calculations.map((calc) => calc.reactant), whole.product];
  const amounts = shuffle([...whole.calculations.map(amount), ...whole.calculations.map(givenAmount)]);
  const form = element("form", "blanks-form");
  const boxes = BLANKS.map(([key, name]) => {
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
    drawBlanks(whole, 3);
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
      () => finish(`${right[0]} made less, so it is the LR. The LR tells us the max amount of product.`, "shown"));
    const first = boxes.indexOf(wrong[0]);
    openHelp([compareQuestions(whole)[first]], () => {
      setFeedback("Yes! Now fix the yellow blanks and check again.", "yes");
      wrong[0].focus();
    });
  });
  $("work-area").replaceChildren(form);
}
