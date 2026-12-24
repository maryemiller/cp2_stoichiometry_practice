/* Walks a student through one problem at a time, following the 8 steps on the home page. */

const TOLERANCE = 0.01; // answers within 1% are right
const UNITS = ["g", "mol", "mc", "atoms"];

const $ = (id) => document.getElementById(id);
const label = ([unit, chemical]) => `${unit} ${chemical}`;
const same = (a, b) => label(a) === label(b);
const isScientific = (n) => n >= 1e6;

function parts(n) {
  const [front, power] = n.toExponential(3).split("e");
  return { front: String(Number(front)), power: String(Number(power)) };
}

function show(n) {
  if (!isScientific(n)) return String(Number(n.toFixed(2)));
  const { front, power } = parts(n);
  return `${front} × 10${[...power].map((d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[d]).join("")}`;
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
  if (text !== undefined) node.textContent = text;
  return node;
}

/* ---------- Turning a problem into small questions ---------- */

/*
  Each question has: step, title, ask, right, options (or type: "number"),
  hint(choice) for the first miss, strongHint for the second,
  because (shown with "Show me"), slot (what to highlight) and done(state).
*/
function buildQuestions(problem) {
  const { path, bars, given } = problem;
  const first = path[0];
  const last = path[path.length - 1];
  const chemicals = [...new Set(path.map(([, chemical]) => chemical))];
  const everyUnit = chemicals.flatMap((c) => UNITS.slice(0, chemicals.length > 1 ? 3 : 4).map((u) => [u, c]));
  const unitOptions = (right, close = []) =>
    choices(label(right), [...close.map(label), ...shuffle(everyUnit).map(label)]);
  const questions = [];

  // Step 1: known, unknown, pathway
  const givenText = (unit) => `${show(given)} ${label(unit)}`;
  questions.push({
    step: 1, title: "Find the pathway",
    ask: "What do we know?",
    right: givenText(first),
    options: choices(givenText(first), [givenText(last), ...shuffle(everyUnit).map(givenText)]),
    hint: () => "Find the number in the question. What comes right after it?",
    strongHint: `The question says ${show(given)} ${first[0]} of ${first[1]}.`,
    because: "This is the number the question gives us.",
    done: (s) => { s.known = true; s.reached = 1; },
  }, {
    step: 1, title: "Find the pathway",
    ask: "What do we want to find?",
    right: label(last),
    options: unitOptions(last, [first]),
    hint: (choice) => choice === label(first)
      ? "That is what we already know. What do we want?"
      : "Find the words “How many” in the question. What comes next?",
    strongHint: `The question asks: How many ${last[0]} of ${last[1]}?`,
    because: "This is what the question asks for.",
    done: (s) => { s.want = true; },
  });

  for (let i = 1; i < path.length; i++) {
    const here = path[i - 1];
    const next = path[i];
    const switching = here[1] !== next[1];
    let hint, strongHint;
    if (switching) {
      hint = `You are at ${label(here)}. Now switch to the chemical we want.`;
      strongHint = `Stay on mol. Switch from ${here[1]} to ${next[1]}.`;
    } else if (next[0] === "mol") {
      hint = `Find ${here[0]} on your map. What is it next to?`;
      strongHint = `${here[0]} is next to mol on the map. Keep the same chemical, ${here[1]}.`;
    } else {
      hint = "You have the right chemical. What unit do we want?";
      strongHint = `We want ${next[0]} of ${next[1]}.`;
    }
    questions.push({
      step: 1, title: "Find the pathway",
      ask: `Look at your map. We are at ${label(here)}. Where do we go next?`,
      right: label(next),
      options: unitOptions(next, [here, last]),
      hint: (choice) => {
        if (choice === label(here)) return `We are already at ${label(here)}. Move one arrow on your map.`;
        if (choice === label(last)) return "That is where we end. We can't jump there yet. Move one arrow on your map.";
        return hint;
      },
      strongHint,
      because: switching ? "We switch chemicals from mol to mol." : "It is one arrow away on the map.",
      done: (s) => { s.reached = i + 1; },
    });
  }

  // Step 2: how many fraction bars
  questions.push({
    step: 2, title: "Count the fraction bars",
    ask: "Count the units in your pathway. How many fraction bars do you need?",
    right: String(path.length),
    options: ["1", "2", "3", "4", "5"],
    hint: () => "Count each box in your pathway. Each box gets 1 fraction bar.",
    strongHint: `Count with me: ${path.map((unit, i) => `${i + 1} is ${label(unit)}`).join(", ")}.`,
    because: "Each unit in the pathway gets 1 fraction bar.",
    done: (s) => { s.drawn = true; },
  });

  // Step 3: given over 1
  questions.push({
    step: 3, title: "Put the given over 1",
    ask: "What goes on top of the first bar?",
    slot: "0-top",
    right: givenText(first),
    options: choices(givenText(first), ["1", label(last), givenText(last)]),
    hint: () => "Start with what we know. Look at “We know” above.",
    strongHint: `We know ${givenText(first)}. It goes on top.`,
    because: "We always start with what we know.",
    done: (s) => { s.units["0-top"] = true; s.numbers["0-top"] = true; },
  }, {
    step: 3, title: "Put the given over 1",
    ask: "What goes on the bottom of the first bar?",
    slot: "0-bottom",
    right: "1",
    options: choices("1", ["0", show(given), label(last)]),
    hint: () => "The step says: put the given over …",
    strongHint: "The bottom of the first bar is always 1.",
    because: "The bottom of the first bar is always 1.",
    done: (s) => { s.numbers["0-bottom"] = true; },
  });

  // Step 4: units, bottom first so they zigzag
  bars.forEach((bar, index) => {
    const n = index + 1;
    const down = path[index];
    const up = path[n];
    questions.push({
      step: 4, title: "Fill in the units",
      ask: "Zigzag! What unit goes on the bottom of this bar?",
      slot: `${n}-bottom`,
      right: label(down),
      options: unitOptions(down, [up, ...path]),
      hint: (choice) => choice === label(up)
        ? "That one goes on top. The bottom comes first."
        : "Look at the top of the bar before this one. That unit zigzags down.",
      strongHint: `${label(down)} is on top of the bar before this one. Zigzag it down to the bottom.`,
      because: "It zigzags down from the bar before this one.",
      done: (s) => { s.units[`${n}-bottom`] = true; },
    }, {
      step: 4, title: "Fill in the units",
      ask: "What unit goes on top of this bar?",
      slot: `${n}-top`,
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

  // Steps 5 and 6: numbers
  const pool = [1, ...bars.flatMap((bar) => [bar.top, bar.bottom]), 2, 3, 5];
  bars.forEach((bar, index) => {
    const n = index + 1;
    for (const place of ["bottom", "top"]) {
      const unit = path[place === "top" ? n : index];
      questions.push({
        step: index === 0 ? 5 : 6,
        title: index === 0 ? "Match numbers to the units" : "Do it again for the next bar",
        ask: `What number goes with ${label(unit)}?`,
        tip: numberTip(bar),
        slot: `${n}-${place}`,
        right: show(bar[place]),
        options: choices(show(bar[place]), [show(bar.top), show(bar.bottom), ...pool.map(show)]),
        hint: () => numberHint(bar, unit),
        strongHint: numberFact(bar, unit, bar[place]),
        because: numberFact(bar, unit, bar[place]),
        done: (s) => { s.numbers[`${n}-${place}`] = true; },
      });
    }
  });

  // Step 7: math
  const math = mathSteps(problem);
  math.forEach((part, i) => {
    questions.push({
      step: 7, title: "Do the math",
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
    step: 7, title: "Do the math",
    ask: "Put the math into your calculator. What do you get?",
    tip: isScientific(answer)
      ? "Type 6.02 × 10²³ as 6.02 EE 23. Some calculators have an EXP button instead. If you see 5E23, that means 5 × 10²³."
      : "You can round to 2 decimal places.",
    type: "number",
    right: answer,
    hint: (typed) => mathHint(problem, typed),
    strongHint: "Clear your calculator. Type the math slowly, one part at a time, from left to right. Then press =.",
    because: "This is what the calculator shows.",
    done: (s) => { s.answered = true; },
  });

  // Step 8: units on the answer
  questions.push({
    step: 8, title: "Write your final answer",
    ask: "Your answer needs units. Which units go with it?",
    slot: "answer",
    right: label(last),
    options: unitOptions(last, path),
    hint: () => "Follow the zigzag to the end. What unit is on top of the last bar?",
    strongHint: `Look at “We want” above. We want ${label(last)}.`,
    because: "It is the last unit in the pathway.",
    done: (s) => { s.finished = true; },
  });

  return questions;
}

function numberTip(bar) {
  if (bar.use === "mass") return "This bar has g and mol. Use the molar mass.";
  if (bar.use === "avogadro") return "This bar has mol and mc. Use Avogadro's number.";
  return "This bar has 2 different chemicals. Use the big numbers in the equation.";
}

function numberHint(bar, [unit, chemical]) {
  if (bar.use === "ratio") return `Find ${chemical} in the equation. What big number is in front of it?`;
  return `Look at “Numbers you need.” Find the number next to ${unit}.`;
}

function numberFact(bar, [unit, chemical], number) {
  if (bar.use === "ratio") {
    return number === 1
      ? `There is no big number in front of ${chemical}. That means 1.`
      : `The big number in front of ${chemical} is ${show(number)}.`;
  }
  return `The number next to ${unit} is ${show(number)}.`;
}

/* Every number except the given and the 1s, in the order it goes into the calculator. */
function mathSteps(problem) {
  return problem.bars.flatMap((bar, i) => [
    { number: bar.top, times: true, slot: `${i + 1}-top` },
    { number: bar.bottom, times: false, slot: `${i + 1}-bottom` },
  ]).filter((part) => part.number !== 1);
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
  if (isScientific(answer) && close(typed / 10 ** Math.floor(Math.log10(typed)), Number(parts(answer).front))) {
    return "The first number is right. Check the small number on the 10.";
  }
  return "Check each number and each × and ÷. Then try again.";
}

/* ---------- Drawing the page ---------- */

let current = 0;
let problem, questions, state, position, misses;
const finishedProblems = new Set();

function startProblem(index) {
  current = index;
  problem = PROBLEMS[index];
  questions = buildQuestions(problem);
  state = { reached: 0, units: {}, numbers: {}, math: 0 };
  position = 0;
  misses = 0;
  history.replaceState(null, "", `#${index + 1}`);

  $("level").textContent = `Problem ${index + 1} of ${PROBLEMS.length}: ${problem.level}`;
  $("question").textContent = problem.question;
  $("equation").textContent = problem.equation || "";
  $("equation").hidden = !problem.equation;
  drawNumbersYouNeed();
  setFeedback("");
  drawAll();
}

function drawNumbersYouNeed() {
  const facts = problem.bars.flatMap((bar, i) => {
    if (bar.use === "ratio") return [];
    const other = Math.max(bar.top, bar.bottom);
    return bar.use === "mass"
      ? [`1 mol ${problem.path[i][1]} = ${show(other)} g`]
      : [`1 mol = ${show(other)} mc`];
  });
  if (problem.equation) facts.push("Big numbers in the equation. No number means 1.");
  $("facts").replaceChildren(...facts.map((fact) => element("li", "", fact)));
}

function drawAll() {
  drawPicker();
  drawPathway();
  drawBars();
  drawMath();
  if (state.finished) drawFinish();
  else drawQuestion();
}

function drawPicker() {
  $("picker").replaceChildren(...PROBLEMS.map((_, i) => {
    const button = element("button", finishedProblems.has(i) ? "finished" : "", finishedProblems.has(i) ? `${i + 1} ✓` : String(i + 1));
    button.type = "button";
    button.setAttribute("aria-label", `Problem ${i + 1}${finishedProblems.has(i) ? ", finished" : ""}`);
    if (i === current) button.setAttribute("aria-current", "true");
    button.addEventListener("click", () => { startProblem(i); $("question").focus(); });
    return button;
  }));
}

function drawPathway() {
  const { path, given } = problem;
  $("know").textContent = state.known ? `${show(given)} ${label(path[0])}` : "?";
  $("want").textContent = state.want ? label(path[path.length - 1]) : "?";
  $("pathway").hidden = !state.want;
  const boxes = path.slice(0, state.reached).map((unit, i) => element("li", `unit color-${i}`, label(unit)));
  if (state.reached < path.length) boxes.push(element("li", "unit empty", "?"));
  $("path").replaceChildren(...boxes);
}

function drawBars() {
  const { path, bars, given } = problem;
  $("work").hidden = !state.drawn;
  if (!state.drawn) return;
  const active = state.finished ? undefined : questions[position].slot;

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
    const bar = element("span", "bar");
    if (i === 0) bar.append(cell("0-top", given, 0), cell("0-bottom", 1));
    else bar.append(cell(`${i}-top`, bars[i - 1].top, i), cell(`${i}-bottom`, bars[i - 1].bottom, i - 1));
    row.push(bar);
  });
  $("bars").replaceChildren(...row);

  $("answer-row").hidden = !state.answered;
  if (state.answered) {
    const answer = element("span", `answer${active === "answer" ? " active" : ""}`);
    answer.append(element("span", "number", show(solve(problem))));
    if (state.finished) answer.append(element("span", `unit color-${path.length - 1}`, label(path[path.length - 1])));
    $("answer-row").replaceChildren(element("span", "sign", "="), answer);
  }
  drawZigzag();

  const target = $("bars").querySelector(".active");
  const box = $("bars-scroll");
  if (target && box.scrollWidth > box.clientWidth) {
    const offset = target.getBoundingClientRect().left - box.getBoundingClientRect().left;
    box.scrollLeft += offset - box.clientWidth / 2 + target.offsetWidth / 2;
  }
}

/* A line from the top of each bar down to the same unit on the next bar. */
function drawZigzag() {
  const svg = $("zigzag");
  const frame = $("bars-inner").getBoundingClientRect();
  svg.replaceChildren();
  problem.bars.forEach((_, i) => {
    const from = $("bars").querySelector(`[data-slot="${i}-top"] .unit`);
    const to = $("bars").querySelector(`[data-slot="${i + 1}-bottom"] .unit`);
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

function drawMath() {
  const started = !state.finished && questions[position].step === 7;
  $("math").hidden = !started;
  if (!started) return;
  const typed = mathSteps(problem).slice(0, state.math)
    .map((part) => ` ${part.times ? "×" : "÷"} ${show(part.number)}`);
  $("math-label").textContent = state.math === mathSteps(problem).length ? "Type this:" : "Our math so far:";
  $("math-line").textContent = show(problem.given) + typed.join("");
}

function drawQuestion() {
  const question = questions[position];
  $("ask-box").hidden = false;
  $("finish").hidden = true;
  $("step").textContent = `Step ${question.step} of 8: ${question.title}`;
  $("progress").value = question.step;
  $("ask").textContent = question.ask;
  $("tip").textContent = question.tip || "";
  $("tip").hidden = !question.tip;

  const area = $("answers");
  if (question.type === "number") {
    area.replaceChildren(numberForm(question));
    return;
  }
  area.replaceChildren(...question.options.map((option) => {
    const button = element("button", "choice", option);
    button.type = "button";
    button.addEventListener("click", () => {
      if (option === question.right) return correct();
      for (const other of area.children) other.classList.remove("wrong");
      button.classList.add("wrong");
      miss(option);
    });
    return button;
  }));
}

function numberForm(question) {
  const form = element("form", "number-form");
  const input = (name) => {
    const box = element("input");
    box.type = "text";
    box.inputMode = "decimal";
    box.autocomplete = "off";
    box.setAttribute("aria-label", name);
    return box;
  };
  const main = input("Your answer");
  form.append(main);
  let power;
  if (isScientific(question.right)) {
    power = input("Small number on the 10");
    power.className = "power";
    form.append(element("span", "times-ten", "× 10"), power);
  }
  const check = element("button", "choice", "Check");
  check.type = "submit";
  form.append(check);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const read = (box) => (/^-?(\d+\.?\d*|\.\d+)$/.test(box.value.replace(/[\s,]/g, ""))
      ? Number(box.value.replace(/[\s,]/g, "")) : NaN);
    const typed = read(main) * (power ? 10 ** read(power) : 1);
    if (Number.isNaN(typed)) {
      setFeedback(power ? "Type a number in both boxes." : "Type a number in the box.", "hint");
    } else if (close(typed, question.right)) {
      correct();
    } else {
      miss(typed);
    }
  });
  return form;
}

function miss(choice) {
  const question = questions[position];
  misses += 1;
  setFeedback(`Not yet. ${misses === 1 ? question.hint(choice) : question.strongHint}`, "hint");
  if (misses >= 3) {
    const button = element("button", "show-me", "Show me");
    button.type = "button";
    button.addEventListener("click", () => {
      const right = typeof question.right === "number" ? show(question.right) : question.right;
      advance(`The answer is ${right}. ${question.because}`, "shown");
    });
    $("feedback").append(button);
  }
}

function correct() {
  advance(`Yes! ${questions[position].because}`, "yes");
}

function advance(message, kind) {
  questions[position].done(state);
  position += 1;
  misses = 0;
  if (state.finished) finishedProblems.add(current);
  setFeedback(message, kind);
  drawAll();
  (state.finished ? $("finish-title") : $("ask")).focus({ preventScroll: true });
  $("feedback").scrollIntoView({ block: "nearest" });
  (state.finished ? $("finish") : $("ask-box")).scrollIntoView({ block: "nearest" });
}

function setFeedback(message, kind = "") {
  $("feedback").className = `feedback ${kind}`;
  $("feedback").replaceChildren(...(message ? [element("p", "", message)] : []));
}

function drawFinish() {
  $("ask-box").hidden = true;
  $("finish").hidden = false;
  const last = problem.path[problem.path.length - 1];
  $("final-answer").textContent = `${show(solve(problem))} ${label(last)}`;
  const isLast = current === PROBLEMS.length - 1;
  $("next").hidden = isLast;
  $("home").hidden = !isLast;
}

$("next").addEventListener("click", () => { startProblem(current + 1); $("question").focus(); });
$("again").addEventListener("click", () => { startProblem(current); $("question").focus(); });
window.addEventListener("resize", () => { if (state.drawn) drawZigzag(); });

const requested = Number(location.hash.slice(1)) - 1;
startProblem(PROBLEMS[requested] ? requested : 0);
$("app").hidden = false;
