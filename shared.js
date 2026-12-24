/* Used by every practice page: the guided questions, the math, and drawing the fraction bars. */

const TOLERANCE = 0.01; // answers within 1% are right
const UNITS = ["g", "mol", "mc", "atoms"];

const $ = (id) => document.getElementById(id);
const label = ([unit, chemical]) => (chemical ? `${unit} ${chemical}` : unit);
const same = (a, b) => label(a) === label(b);
/* Very big numbers use × 10. In Chapter 11 waves, very small numbers do too. */
const isScientific = (n) => n >= 1e6 || Boolean(problem?.isWave && n > 0 && n < 1e-3);

/* Wave answers keep 3 significant figures, such as 5.20 × 10¹⁴. */
function parts(n) {
  const [front, power] = n.toExponential(problem?.isWave ? 2 : 3).split("e");
  return { front: problem?.isWave && n !== 3e8 ? front : String(Number(front)), power: String(Number(power)) };
}

const raise = (power) => [...String(power)].map((d) => (d === "-" ? "⁻" : "⁰¹²³⁴⁵⁶⁷⁸⁹"[d])).join("");

function show(n) {
  if (n < 0) return `−${show(-n)}`;
  if (n === 4.184 || n === 1.858) return String(n); // joules in a calorie and the freezing constant, exactly as they are in class
  // Metric conversions keep their powers of 10, such as 10⁻², the way they look on the map.
  if (problem?.isMetric && n !== 1 && Number.isInteger(Math.log10(n))) return `10${raise(Math.log10(n))}`;
  if (problem?.isWave && !isScientific(n)) return n.toPrecision(3);
  if (n < 1 && !isScientific(n)) return String(Number(n.toPrecision(4)));
  if (!isScientific(n)) return String(Number(n.toFixed(2)));
  const { front, power } = parts(n);
  return `${front} × 10${raise(power)}`;
}

/* The final answer. Chapter 2 rounds to 3 significant figures. */
function showAnswerNumber(calc) {
  const answer = solve(calc);
  if (!calc.sigFigs) return show(answer);
  return answer < 100 ? answer.toPrecision(calc.sigFigs) : String(Number(answer.toPrecision(calc.sigFigs)));
}

function shuffle(list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/* The right answer plus up to three different wrong ones, mixed up. */
function choices(right, others) {
  const wrong = [...new Set(others)].filter((o) => o !== right);
  return shuffle([right, ...wrong.slice(0, 3)]);
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) setText(node, text);
  return node;
}

/* Text on the page. K_b gets a small b, {a/b} is drawn as a fraction and [n] is marked. A noble gas such as [Ne] stays the same. */
function setText(node, text) {
  const pieces = String(text).split(/(\{[^{}]*\/[^{}]*\}|\[[^\]A-Z]*\]|_[a-z])/);
  node.replaceChildren(...pieces.filter(Boolean).map((piece) => {
    if (/^_[a-z]$/.test(piece)) return element("sub", "", piece[1]);
    if (/^\[[^A-Z]*\]$/.test(piece)) return element("span", "attached", piece.slice(1, -1));
    if (!/^\{.*\}$/.test(piece)) return piece;
    const fraction = element("span", "divided");
    const [top, bottom] = piece.slice(1, -1).split("/");
    fraction.append(element("span", "divide-top", top), element("span", "visually-hidden", " over "), element("span", "divide-by", bottom));
    return fraction;
  }));
}

/* ---------- Turning a problem into small questions ---------- */

/*
  Each question has: key (so independent practice can find it), step, title, ask, right, options (or type: "number"),
  hint(choice) for the first miss, strongHint for the second,
  because (shown with "Show me"), slot (what to highlight) and done(state).
*/
function buildQuestions(problem) {
  const { path, bars, given } = problem;
  const first = path[0];
  const last = path[path.length - 1];
  const chemicals = [...new Set(path.map(([, chemical]) => chemical))];
  const everyUnit = problem.unitBank ? problem.unitBank.map((unit) => [unit, ""]) : chemicals.flatMap((c) => UNITS.slice(0, chemicals.length > 1 ? 3 : 4).map((u) => [u, c]));
  const unitOptions = (right, close = []) =>
    choices(label(right), [...close.map(label), ...shuffle(everyUnit).map(label)]);
  const questions = [...(problem.openingQuestions || [])];

  // Steps 1 and 2: given and unknown, then the pathway
  const givenText = (unit) => `${show(given)} ${label(unit)}`;
  questions.push({
    step: 1, title: "Identify the given and the unknown",
    ask: "What is the given?",
    right: givenText(first),
    options: choices(givenText(first), [givenText(last), ...shuffle(everyUnit).map(givenText)]),
    hint: () => "Find the number in the question. What comes right after it?",
    strongHint: `The question says ${show(given)} ${first[0]} of ${first[1]}.`,
    because: "The given is the number in the question.",
    ...problem.givenQuestion, // limiting reactant problems have two givens
    done: (s) => { s.given = true; s.reached = 1; },
  }, {
    step: 1, title: "Identify the given and the unknown",
    ask: "What is the unknown?",
    right: label(last),
    options: unitOptions(last, [first]),
    hint: (choice) => choice === label(first)
      ? "That is the given. What is the question asking for?"
      : "Find the words “How many” in the question. What comes next?",
    strongHint: `The question asks: How many ${last[0]} of ${last[1]}?`,
    because: "The unknown is what the question asks for.",
    ...problem.unknownQuestion,
    done: (s) => { s.unknown = true; },
  });

  for (let i = 1; i < path.length; i++) {
    const here = path[i - 1];
    const next = path[i];
    const switching = Boolean(here[1] && next[1]) && here[1] !== next[1]; // energy has no chemical
    let hint, strongHint;
    if (problem.pathHints) {
      [hint, strongHint] = problem.pathHints(here[0], next[0]);
    } else if (switching) {
      hint = `You are at ${label(here)}. Now switch to the chemical in the unknown.`;
      strongHint = `Stay on mol. Switch from ${here[1]} to ${next[1]}.`;
    } else if (next[0] === "mol") {
      hint = `Find ${here[0]} on your map. What is it next to?`;
      strongHint = `${here[0]} is next to mol on the map. Keep the same chemical, ${here[1]}.`;
    } else if (i < path.length - 1) {
      hint = `Find ${here[0]} on your map. Which way is ${last[0]}?`;
      strongHint = `${next[0]} is next to ${here[0]} on the map. Keep the same chemical, ${here[1]}.`;
    } else {
      hint = "You have the right chemical. What unit is in the unknown?";
      strongHint = `The unknown is ${next[0]} of ${next[1]}.`;
    }
    questions.push({
      key: `path-${i}`,
      step: 2, title: "Find the pathway",
      ask: `Look at your map. We are at ${label(here)}. Where do we go next?`,
      right: label(next),
      options: unitOptions(next, [here, last]),
      hint: (choice) => {
        if (choice === label(here)) return `We are already at ${label(here)}. Move one arrow on your map.`;
        if (choice === label(last)) return "That is where we end. We can't jump there yet. Move one arrow on your map.";
        if (path.slice(0, i - 1).map(label).includes(choice)) return `We came from ${choice}. Keep going toward ${label(last)}.`;
        return problem.pathMistake?.(choice, next[0]) || hint;
      },
      strongHint,
      because: switching ? "We switch chemicals from mol to mol." : "It is one arrow away on the map.",
      done: (s) => { s.reached = i + 1; },
    });
  }

  // Step 3: how many fraction bars
  questions.push({
    step: 3, title: "Count the fraction bars",
    ask: "Count the units in your pathway. How many fraction bars do you need?",
    right: String(path.length),
    options: ["1", "2", "3", "4", "5"],
    hint: () => "Count each box in your pathway. Each box gets 1 fraction bar.",
    strongHint: `Count with me: ${path.map((unit, i) => `${i + 1} is ${label(unit)}`).join(", ")}.`,
    because: "Each unit in the pathway gets 1 fraction bar.",
    done: (s) => { s.drawn = true; },
  });

  // Step 4: given over 1
  questions.push({
    step: 4, title: "Put the given over 1",
    ask: "What goes on top of the first fraction bar?",
    key: "0-top", slot: "0-top",
    right: givenText(first),
    options: choices(givenText(first), ["1", label(last), givenText(last)]),
    hint: () => "Look at the given.",
    strongHint: `The given is ${givenText(first)}. It goes on top.`,
    because: "We always start with the given.",
    done: (s) => { s.units["0-top"] = true; s.numbers["0-top"] = true; },
  }, {
    step: 4, title: "Put the given over 1",
    ask: "What goes on the bottom of the first fraction bar?",
    key: "0-bottom", slot: "0-bottom",
    right: "1",
    // The most common mistakes: 1 with a unit, or the given again
    options: choices("1", [`1 ${label(last)}`, `1 ${label(first)}`, givenText(first)]),
    hint: (choice) => choice === givenText(first)
      ? "The given is already on the top. What do we put it over?"
      : "The number is right. Does the bottom of the first fraction bar need units?",
    strongHint: "The bottom of the first fraction bar is always just 1. It has no units.",
    because: "The bottom of the first fraction bar is always just 1. It has no units.",
    done: (s) => { s.numbers["0-bottom"] = true; },
  });

  // Step 5: units, bottom first so they zigzag
  bars.forEach((bar, index) => {
    const n = index + 1;
    const down = path[index];
    const up = path[n];
    questions.push({
      step: 5, title: "Fill in the units",
      ask: "Zigzag! What unit goes on the bottom of this fraction bar?",
      key: `${n}-bottom-unit`, slot: `${n}-bottom`,
      right: label(down),
      options: unitOptions(down, [up, ...path]),
      hint: (choice) => choice === label(up)
        ? "That one goes on top. The bottom comes first."
        : "Look at the top of the fraction bar before this one. That unit zigzags down.",
      strongHint: `${label(down)} is on top of the fraction bar before this one. Zigzag it down to the bottom.`,
      because: "It zigzags down from the fraction bar before this one.",
      done: (s) => { s.units[`${n}-bottom`] = true; },
    }, {
      step: 5, title: "Fill in the units",
      ask: "What unit goes on top of this fraction bar?",
      key: `${n}-top-unit`, slot: `${n}-top`,
      right: label(up),
      options: unitOptions(up, [down, ...path]),
      hint: (choice) => choice === label(down)
        ? "That one is already on the bottom. What is next in the pathway?"
        : "Look at your pathway. What is the next unit?",
      strongHint: `In the pathway, ${label(up)} comes after ${label(down)}.`,
      because: "It is the next unit in the pathway.",
      done: (s) => { s.units[`${n}-top`] = true; },
    });
  });

  // Steps 5 and 6: numbers, one whole bar at a time
  bars.forEach((bar, index) => {
    const heading = index === 0
      ? { step: 6, title: "Match numbers to the units" }
      : { step: 7, title: "Do it again for the next fraction bar" };
    const ask = { ratio: ratioQuestions, factor: factorQuestions }[bar.use] || bigNumberQuestions;
    const talk = ask(bar, index + 1, path, problem);
    questions.push(...talk.map((question) => ({ ...heading, ...question })));
  });

  // Step 8: math
  const math = mathSteps(problem);
  math.forEach((part, i) => {
    questions.push({
      step: 8, title: "Do the math",
      ask: `Find the yellow ${show(part.number)}. Do we multiply or divide?`,
      tip: "Skip the 1s. They do not change the answer.",
      slot: part.slot,
      right: part.times ? "× multiply" : "÷ divide",
      options: ["× multiply", "÷ divide"],
      hint: () => "Is the yellow number on the top or the bottom?",
      strongHint: "Top: multiply. Bottom: divide.",
      because: part.times ? "It is on the top, so we multiply." : "It is on the bottom, so we divide.",
      done: (s) => { s.math = i + 1; },
    });
  });

  const answer = solve(problem);
  questions.push({
    step: 8, title: "Do the math",
    ask: "Put the math into your calculator. What do you get?",
    tip: calculatorTip(problem),
    type: "number",
    right: answer, text: showAnswerNumber(problem),
    hint: (typed) => mathHint(problem, typed),
    strongHint: "Clear your calculator. Type the math slowly, one part at a time, from left to right. Then press =.",
    because: isScientific(answer) || Math.abs(answer - Number(showAnswerNumber(problem).replace("−", "-"))) > 1e-9
      ? "This is what the calculator shows, rounded."
      : "This is what the calculator shows.",
    done: (s) => { s.answered = true; },
  });

  // Step 9: units on the answer
  questions.push({
    step: 9, title: "Write your final answer",
    ask: "Your answer needs units. Which units go with it?",
    key: "answer", slot: "answer",
    right: label(last),
    options: unitOptions(last, path),
    hint: () => "Follow the zigzag to the end. What unit is on top of the last fraction bar?",
    strongHint: `Look at the unknown. It is ${label(last)}.`,
    because: problem.answerBecause || "It is the last unit in the pathway.",
    done: (s) => { s.finished = true; },
  });

  return questions;
}

const WORDS = { g: "grams", mol: "moles", mc: "molecules", atoms: "atoms", L: "liters" };
const named = (unit) => (WORDS[unit] === unit ? unit : `${WORDS[unit]} (${unit})`);
const capital = (text) => text[0].toUpperCase() + text.slice(1);
const NUMBER_NAMES = ["Molar mass", "Avogadro's number", "Coefficients"];

/* The number that is not 1 in a fraction bar: its name, what it tells us, and what the 1 means. */
const BIG_NUMBERS = {
  mass: (big, chemical) => ({
    name: "molar mass", the: "the molar mass", sum: "Grams and moles means molar mass.",
    fact: `The molar mass of ${chemical} is ${big} g.`, one: `${big} g is the mass of 1 mol of ${chemical}.`,
  }),
  avogadro: (big) => ({
    name: "Avogadro's number", the: "Avogadro's number", sum: "Molecules and moles means Avogadro's number.",
    fact: `Avogadro's number is ${big}.`, one: `${big} mc is the same as 1 mol.`,
  }),
  atoms: (big, chemical) => ({
    name: "atoms in 1 molecule", the: `the ${big}`, sum: "Atoms and molecules means count the atoms in 1 molecule.",
    rule: "The number of atoms always goes with atoms.",
    fact: `1 mc of ${chemical} has ${big} atoms.`, one: `${big} atoms are in 1 mc of ${chemical}.`,
  }),
  volume: (big) => ({
    name: "molar volume", the: "the molar volume", sum: "Liters and moles means molar volume.",
    fact: `At STP, the molar volume is ${big} L.`, one: `At STP, ${big} L is the same as 1 mol.`,
  }),
  molarity: (big, chemical) => ({
    name: "molarity", the: "the molarity", sum: "Moles and liters means molarity.",
    fact: `${big} M ${chemical} means ${big} mol in 1 L.`, one: `${big} M means ${big} mol in 1 L.`,
  }),
};

/* bar.big says where the number that is not 1 goes. Molarity can be smaller than 1. */
const bigPlace = (bar) => bar.big || (bar.top > bar.bottom ? "top" : "bottom");

/* Molar mass, Avogadro's number and others like them: which number, where does it go, why, then the 1. */
function bigNumberQuestions(bar, n, path, calc) {
  const place = bigPlace(bar);
  const otherPlace = place === "top" ? "bottom" : "top";
  const [unit, chemical] = path[place === "top" ? n : n - 1];
  const [other] = path[place === "top" ? n - 1 : n];
  const big = show(bar[place]);
  const { name, the, sum, fact, one, rule = `${capital(name)} always goes with ${WORDS[unit]}.` } = BIG_NUMBERS[bar.use](big, chemical);
  const [firstUnit, secondUnit] = unit === "mol" ? [other, unit] : [unit, other];
  return [{
    ask: `This fraction bar has ${named(firstUnit)} and ${named(secondUnit)}. What number do we need?`,
    key: `${n}-which`, slot: `${n}-bar`,
    right: capital(name),
    options: calc.numberNames || NUMBER_NAMES,
    hint: (choice) => choice === "Coefficients"
      ? "We use coefficients when both units are moles. Look at the units in the yellow fraction bar."
      : `Find ${firstUnit} and ${secondUnit} on your map. What is in the box between them?`,
    strongHint: sum,
    because: bar.extra?.length ? sum : fact,
    done: () => {},
  }, ...(bar.extra || []), {
    ask: `Where does ${the} go?`,
    tip: fact,
    key: `${n}-where`, slot: `${n}-bar`,
    right: `On the ${place}`,
    options: ["On the top", "On the bottom"],
    hint: () => `${rule} Find the ${WORDS[unit]} in the yellow fraction bar.`,
    strongHint: `${capital(named(unit))} is on the ${place}.`,
    because: `${big} goes on the ${place}.`,
    done: (s) => { s.numbers[`${n}-${place}`] = true; },
  }, {
    ask: `Why does ${the} go on the ${place}?`,
    slot: `${n}-${place}`,
    right: `It always goes with ${WORDS[unit]}`,
    options: shuffle([
      `It always goes with ${WORDS[unit]}`,
      `It always goes with ${WORDS[other]}`,
      `${bar.use === "molarity" ? "Decimals" : "Big numbers"} always go on the ${place}`,
    ]),
    hint: () => `Look at the yellow box. What unit is next to ${big}?`,
    strongHint: `${big} is next to ${unit}. That means ${WORDS[unit]}.`,
    because: rule,
    done: () => {},
  }, {
    ask: `What number goes with ${named(other)}?`,
    key: `${n}-${otherPlace}-number`, slot: `${n}-${otherPlace}`,
    right: "1",
    options: choices("1", [big, "2", "10", "3"]),
    hint: (choice) => choice === big
      ? `We already used ${big}. It goes with ${WORDS[unit]}.`
      : `${capital(the)} tells us about how many ${WORDS[other]}?`,
    strongHint: one,
    because: `In this fraction bar, ${WORDS[other]} gets a 1.`,
    done: (s) => { s.numbers[`${n}-${otherPlace}`] = true; },
  }];
}

/* Moles to moles: which number, where to find it, then one coefficient for each chemical. */
function ratioQuestions(bar, n, path, calc) {
  const inEquation = "In the balanced equation";
  const coefficient = (place) => {
    const [, chemical] = path[place === "top" ? n : n - 1];
    const number = bar[place];
    const fact = number === 1
      ? `There is no number in front of ${chemical}. That means 1.`
      : `The number in front of ${chemical} is ${number}.`;
    return {
      ask: `What is the coefficient for ${chemical}?`,
      key: `${n}-${place}-number`, slot: `${n}-${place}`,
      right: String(number),
      options: ["1", "2", "3", "4"],
      hint: () => `Find ${chemical} in the equation. What big number is in front of it?`,
      strongHint: fact,
      because: `${fact} It goes with ${chemical}.`,
      done: (s) => { s.numbers[`${n}-${place}`] = true; },
    };
  };
  return [{
    ask: "This fraction bar has moles (mol) and moles (mol). What numbers do we need?",
    slot: `${n}-bar`,
    right: NUMBER_NAMES[2],
    options: calc.numberNames || NUMBER_NAMES,
    hint: () => "Look at the yellow fraction bar. It has 2 different chemicals. What do we use to switch chemicals?",
    strongHint: "Moles and moles means coefficients.",
    because: "Moles and moles means coefficients.",
    done: () => {},
  }, {
    ask: "Where do we find the coefficients?",
    slot: `${n}-bar`,
    right: inEquation,
    options: shuffle([inEquation, "On the periodic table", "In the given"]),
    hint: () => "Coefficients are the big numbers in front of the chemicals.",
    strongHint: "Look right under the question. The balanced equation is there.",
    because: "Coefficients are the big numbers in front of the chemicals.",
    done: () => {},
  }, coefficient("bottom"), coefficient("top")];
}

/* Which conversion factor, then where each number goes. */
function factorQuestions(bar, n, path) {
  const [from, to] = [path[n - 1][0], path[n][0]];
  const place = (where, unit) => {
    const right = show(bar[where]);
    const other = show(bar[where === "top" ? "bottom" : "top"]);
    return {
      ask: `What number goes with ${unit}?`,
      tip: bar.fact,
      key: `${n}-${where}-number`, slot: `${n}-${where}`,
      right,
      options: choices(right, [other, ...[bar.commonMistake, ...shuffle(problem.numberBank)].filter(Boolean).map(show)]),
      hint: () => bar.numberHint(unit),
      strongHint: `${bar.fact}. The number next to ${unit} is ${right}.`,
      because: bar.numberBecause ? bar.numberBecause(unit) : `${right} goes with ${unit}.`,
      done: (s) => { s.numbers[`${n}-${where}`] = true; },
    };
  };
  return [{
    ask: "What conversion factor do I need for this fraction bar?",
    tip: `The units are ${to} and ${from}.`,
    key: `${n}-which`, slot: `${n}-bar`,
    right: bar.fact,
    options: choices(bar.fact, bar.others),
    hint: bar.hint,
    strongHint: bar.strongHint,
    because: `${bar.fact} has both units.`,
    done: (s) => { if (bar.note) s.factor = bar.note; },
  }, place("top", to), place("bottom", from)];
}

/* Every number except the given and the 1s, in the order it goes into the calculator. */
function mathSteps(problem) {
  return problem.bars.flatMap((bar, i) => [
    { number: bar.top, times: true, slot: `${i + 1}-top` },
    { number: bar.bottom, times: false, slot: `${i + 1}-bottom` },
  ]).filter((part) => part.number !== 1);
}

/*
  The math in order, such as "6 × 2 ÷ 3". A calculator screen shows 6.02 × 10²³ as 6.02E23.
  Everywhere else, write 6.02 × 10²³.
*/
function mathLine(steps, isCalculator) {
  const type = (n) => (isCalculator && isScientific(n) ? `${parts(n).front}E${parts(n).power}` : show(n));
  return type(problem.given) + steps.map((part) => ` ${part.times ? "×" : "÷"} ${type(part.number)}`).join("");
}

function solve(problem, flipped = -1) {
  return mathSteps(problem).reduce(
    (total, part, i) => (part.times !== (i === flipped) ? total * part.number : total / part.number),
    problem.given,
  );
}

const close = (a, b) => Math.abs(a - b) <= Math.abs(b) * TOLERANCE;

function mathHint(problem, typed) {
  const steps = mathSteps(problem);
  const wrong = steps.findIndex((_, i) => close(typed, solve(problem, i)));
  if (wrong >= 0) {
    const { number, times } = steps[wrong];
    return `Check the ${show(number)}. Did you ${times ? "multiply" : "divide"} by it?`;
  }
  const answer = solve(problem);
  if (close(-typed, answer)) return `The number is right. Check the sign. ${problem.signHint || ""}`;
  if (isScientific(answer) && close(typed / 10 ** Math.floor(Math.log10(typed)), Number(parts(answer).front))) {
    return "The first number is right. Check the small number on the 10.";
  }
  return "Check each number and each × and ÷. Then try again.";
}

/* ---------- Drawing the page ---------- */

let current = 0;
let problem, state;
let questions, misses;
let startProblem; // each page says how its problems start
let lastDrawn = []; // what drawPage was last given, to draw it again when the window changes size
let drawPage; // limiting reactant problems draw two calculations at once
const finishedProblems = new Set();

function beginProblem(index) {
  current = index;
  problem = PROBLEMS[index];
  history.replaceState(null, "", `#${index + 1}`);
  $("level").textContent = `Problem ${index + 1} of ${PROBLEMS.length}: ${problem.level}`;
  // Keep each number on the same line as its unit.
  $("question").textContent = problem.question.replace(/ × /g, "\u00a0×\u00a0").replace(/([\d⁰-⁹]) (?=[A-Za-z])/g, "$1\u00a0");
  $("equation").textContent = problem.equation || "";
  $("equation").hidden = !problem.equation;
}

function drawPicker() {
  $("picker").replaceChildren(...PROBLEMS.map((_, i) => {
    const done = finishedProblems.has(i);
    const button = element("button", "", done ? `${i + 1} ✓` : String(i + 1));
    button.type = "button";
    button.setAttribute("aria-label", `Problem ${i + 1}${done ? ", finished" : ""}`);
    if (i === current) button.setAttribute("aria-current", "true");
    button.addEventListener("click", () => openProblem(i));
    return button;
  }));
}

function openProblem(index) {
  startProblem(index);
  $("question").focus();
}

/* The notes and the fraction bars. */
function drawWork(units, more, active) {
  if (drawPage) {
    lastDrawn = [units, more, active];
    drawPage(...lastDrawn);
    return;
  }
  drawPathway(units, more, active);
  drawBars($("work"), problem, state, active);
}

/* Shows the units so far, with a "?" when there are more to find. */
function drawPathway(units, more, active) {
  const { path, given } = problem;
  $("given").textContent = state.given ? `${show(given)} ${label(path[0])}` : "?";
  $("unknown").textContent = state.unknown ? label(path[path.length - 1]) : "?";
  $("pathway").hidden = !state.unknown;
  $("path").replaceChildren(...pathBoxes(units, more));
  if ($("factor-row")) {
    $("factor-row").hidden = !state.factor;
    $("factor").textContent = state.factor || "";
  }
  if (problem.hasMassTable) drawMassTable(active);
}

function pathBoxes(units, more) {
  const boxes = units.map((unit, i) => element("li", `unit color-${i % 4}`, unit));
  if (more) boxes.push(element("li", "unit empty", "?"));
  return boxes;
}

/* Draws one calculation inside a .work area. active is the slot to highlight, if any. */
function drawBars(work, calc, state, active) {
  const { path, bars, given } = calc;
  work.hidden = !state.drawn;
  if (!state.drawn) return;
  const find = (name) => work.querySelector(name);

  const cell = (slot, number, unitIndex) => {
    const box = element("span", `cell${slot === active ? " active" : ""}`);
    box.dataset.slot = slot;
    if (state.numbers[slot]) box.append(element("span", "number", show(number)));
    if (unitIndex !== undefined && state.units[slot]) {
      box.append(element("span", `unit color-${unitIndex}`, label(path[unitIndex])));
    }
    if (!box.childNodes.length) box.classList.add("empty");
    return box;
  };

  const row = [];
  path.forEach((_, i) => {
    if (i > 0) row.push(element("span", "sign", "×"));
    const bar = element("span", `bar${active === `${i}-bar` ? " active" : ""}`);
    if (i === 0) bar.append(cell("0-top", given, 0), cell("0-bottom", 1));
    else bar.append(cell(`${i}-top`, bars[i - 1].top, i), cell(`${i}-bottom`, bars[i - 1].bottom, i - 1));
    row.push(bar);
  });
  find(".bars").replaceChildren(...row);

  find(".answer-row").hidden = !state.answered;
  if (state.answered) {
    const answer = element("span", `answer${active === "answer" ? " active" : ""}`);
    answer.append(element("span", "number", showAnswerNumber(calc)));
    if (state.finished) answer.append(element("span", `unit color-${path.length - 1}`, label(path[path.length - 1])));
    find(".answer-row").replaceChildren(element("span", "sign", "="), answer);
  }

  // On a computer, shrink long rows a little so every fraction bar shows. Phones slide sideways.
  const box = find(".bars-scroll");
  const inner = find(".bars-inner");
  inner.style.fontSize = "";
  if (box.clientWidth > 500) {
    for (let size = 95; size >= 65 && box.scrollWidth > box.clientWidth; size -= 5) inner.style.fontSize = `${size}%`;
  }
  drawZigzag(work, calc);

  const target = find(".bars .active");
  if (target && box.scrollWidth > box.clientWidth) {
    const offset = target.getBoundingClientRect().left - box.getBoundingClientRect().left;
    box.scrollLeft += offset - box.clientWidth / 2 + target.offsetWidth / 2;
  }
}

/* A line from the top of each bar down to the same unit on the next fraction bar. */
function drawZigzag(work, calc) {
  const svg = work.querySelector(".zigzag");
  const frame = work.querySelector(".bars-inner").getBoundingClientRect();
  svg.replaceChildren();
  calc.bars.forEach((_, i) => {
    const from = work.querySelector(`[data-slot="${i}-top"] .unit`);
    const to = work.querySelector(`[data-slot="${i + 1}-bottom"] .unit`);
    if (!from || !to) return;
    const a = from.getBoundingClientRect();
    const b = to.getBoundingClientRect();
    const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
    line.setAttribute("class", `color-${i}`);
    line.setAttribute("x1", a.right - frame.left);
    line.setAttribute("y1", a.bottom - frame.top - a.height / 2);
    line.setAttribute("x2", b.left - frame.left + b.width / 2);
    line.setAttribute("y2", b.top - frame.top);
    svg.append(line);
  });
}

/* Answer buttons for one question. A wrong pick is marked, and can be changed. */
function drawChoices(area, question, onRight, onMiss) {
  area.classList.toggle("wide", Boolean(question.wide)); // one long answer on each line
  area.replaceChildren(...question.options.map((option) => {
    const button = element("button", "choice", option);
    button.type = "button";
    button.addEventListener("click", () => {
      if (option === question.right) {
        onRight();
        return;
      }
      for (const other of area.children) other.classList.remove("wrong");
      button.classList.add("wrong");
      onMiss(option);
    });
    return button;
  }));
}

/* The number typed in a box, or NaN. */
function readNumber(box) {
  const text = box.value.replace(/[\s,]/g, "").replace(/[−–]/, "-");
  return /^[+-]?(\d+\.?\d*|\.\d+)$/.test(text) ? Number(text) : NaN;
}

/* A box for a calculator answer, with a second box for the power of 10 when needed. */
function numberForm(right, extra, onSubmit) {
  const form = element("form", "number-form");
  const input = (name) => {
    const box = element("input");
    box.type = "text";
    box.inputMode = problem.hasSign ? "text" : "decimal"; // phone number pads have no negative sign
    box.autocomplete = "off";
    box.setAttribute("aria-label", name);
    return box;
  };
  const main = input("Your answer");
  form.append(main);
  let power;
  if (isScientific(right)) {
    power = input("Small number on the 10");
    power.className = "power";
    form.append(element("span", "times-ten", "× 10"), power);
  }
  if (extra) form.append(extra);
  const check = element("button", "choice", "Check");
  check.type = "submit";
  form.append(check);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const typed = readNumber(main) * (power ? 10 ** readNumber(power) : 1);
    if (Number.isNaN(typed)) setFeedback(power ? "Type a number in both boxes." : "Type a number in the box.", "hint");
    else onSubmit(typed);
  });
  return form;
}

function calculatorTip(calc) {
  if (calc.tip) return calc.tip;
  return isScientific(solve(calc))
    ? "Type 6.02 × 10²³ as 6.02 EE 23. Some calculators have an EXP button instead. If you see 5E23, that means 5 × 10²³."
    : "You can round to 2 decimal places.";
}

function setFeedback(message, kind = "", onShowMe) {
  $("feedback").className = `feedback ${kind}`;
  $("feedback").replaceChildren(...(message ? [element("p", "", message)] : []));
  if (onShowMe) {
    const button = element("button", "show-me", "Show me");
    button.type = "button";
    button.addEventListener("click", onShowMe);
    $("feedback").append(button);
  }
}

function drawFinish() {
  $("finish").hidden = false;
  $("final-answer").hidden = !problem.path && !problem.finalText; // limiting reactant problems show their blanks instead
  if (problem.finalText) $("final-answer").textContent = problem.finalText;
  if (problem.path) $("final-answer").textContent = `${showAnswerNumber(problem)} ${label(problem.path[problem.path.length - 1])}`;
  const isLast = current === PROBLEMS.length - 1;
  $("next").hidden = isLast;
  $("last").hidden = !isLast;
}

function openPage(start) {
  startProblem = start;
  $("next").addEventListener("click", () => openProblem(current + 1));
  $("again").addEventListener("click", () => openProblem(current));
  window.addEventListener("resize", () => {
    if (drawPage) drawPage(...lastDrawn);
    else if (state.drawn) drawZigzag($("work"), problem);
  });
  const requested = Number(location.hash.slice(1)) - 1;
  startProblem(PROBLEMS[requested] ? requested : 0);
  $("app").hidden = false;
}
