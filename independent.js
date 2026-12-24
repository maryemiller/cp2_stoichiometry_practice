/*
  Independent practice: students build the pathway, place all the units, match the numbers
  and do the math on their own. A wrong answer brings up the matching question from guided practice.
*/

let stage; // "path", "units", "numbers", "answer" or "done"
let chosen; // the pathway the student is building
let onSolved; // limiting reactant problems use this to go on after each calculation

const question = (key) => questions.find((q) => q.key === key);
const pathLabels = () => problem.path.map(label);

function startIndependent(index) {
  beginProblem(index);
  startWork();
  setFeedback("");
}

function startWork() {
  questions = buildQuestions(problem);
  state = { given: true, unknown: true, units: {}, numbers: {} };
  chosen = [label(problem.path[0])];
  drawMolarMasses();
  goTo("path");
}

function goTo(next) {
  if (next === "done" && onSolved) {
    onSolved();
    return;
  }
  stage = next;
  misses = 0;
  if (stage === "answer") {
    state.drawn = true;
    questions.filter((q) => q.step >= 4 && q.step <= 7).forEach((q) => q.done(state));
  }
  if (stage === "done") {
    state.answered = true;
    state.finished = true;
    finishedProblems.add(current);
  }
  closeHelp();
  drawPicker();
  drawPathway(chosen, stage === "path");
  drawBars();
  $("task").hidden = stage === "done";
  $("masses").hidden = stage !== "numbers";
  $("finish").hidden = stage !== "done";
  if (stage === "path") drawPathTask();
  if (stage === "units" || stage === "numbers") drawBarsTask();
  if (stage === "answer") drawAnswerTask();
  if (stage === "done") drawFinish();
}

function finishStage(next, message, kind = "yes") {
  setFeedback(message, kind);
  goTo(next);
  const isOver = !$("finish").hidden;
  const target = isOver ? $("finish-title") : $("ask");
  target.focus({ preventScroll: true });
  $("feedback").scrollIntoView({ block: "nearest" });
  (isOver ? $("finish") : $("task")).scrollIntoView({ block: "nearest" });
}

function setTask(part, ask, tip) {
  $("step").textContent = `Part ${part} of 4`;
  $("ask").textContent = ask;
  $("tip").textContent = tip;
}

function button(text, className, onClick) {
  const node = element("button", className, text);
  node.type = "button";
  node.addEventListener("click", onClick);
  return node;
}

/* ---------- Part 1: pathway ---------- */

function drawPathTask() {
  setTask(1, "Build your pathway.", "Look at your map. Tap the units in order. Stop when you get to the unknown.");
  const chemicals = [...new Set(problem.path.map(([, chemical]) => chemical))];
  const units = chemicals.flatMap((c) => ["g", "mol", "mc"].map((u) => `${u} ${c}`));
  const bank = element("div", "bank");
  bank.append(...units.map((unit) => button(unit, "choice", () => {
    if (chosen.length < 6) chosen.push(unit);
    drawPathway(chosen, true);
  })));
  const actions = element("div", "actions");
  actions.append(
    button("Check my pathway", "button", checkPath),
    button("Undo", "button plain", () => {
      if (chosen.length > 1) chosen.pop();
      drawPathway(chosen, true);
    }),
  );
  $("work-area").replaceChildren(bank, actions);
}

function checkPath() {
  const right = pathLabels();
  let i = 0;
  while (i < right.length && chosen[i] === right[i]) i += 1;
  if (i === right.length && chosen.length === right.length) {
    finishStage("units", `Yes! Your pathway has ${right.length} units, so you need ${right.length} fraction bars.`);
    return;
  }
  misses += 1;
  const tooLong = i === right.length;
  const unfinished = i === chosen.length;
  chosen = chosen.slice(0, i); // keep the part that is right
  drawPathway(chosen, true);
  let message = "Not yet. The first part is right. Let's look at the next unit.";
  if (i === 1 && !unfinished) message = "Not yet. Let's look at the first move.";
  if (unfinished) message = "Good so far, but you are not at the unknown yet.";
  if (tooLong) message = "You went too far. Stop at the unknown. I took off the extra units. Check it again.";
  showMiss(message, () => {
    chosen = right;
    finishStage("units", `Here is the pathway: ${right.join(" → ")}. You need ${right.length} fraction bars.`, "shown");
  });
  if (!tooLong) {
    openHelp([question(`path-${i}`)], () => {
      chosen.push(right[i]);
      drawPathway(chosen, true);
      setFeedback(i + 1 === right.length ? "Yes! Now check your pathway." : "Yes! Now keep going.", "yes");
    });
  }
}

/* ---------- Parts 2 and 3: units, then numbers ---------- */

/*
  The spots to fill in for this part, in the order we check them.
  Part 2 is the given over 1 and every unit. Part 3 is the rest of the numbers.
*/
function spots() {
  return allSpots().filter(({ id }) => {
    const isUnitsPart = id.startsWith("0-") || id.endsWith("-unit");
    return isUnitsPart === (stage === "units");
  });
}

function allSpots() {
  const { path, bars, given } = problem;
  const list = [
    { id: "0-top-number", right: show(given), help: ["0-top"] },
    { id: "0-top-unit", right: label(path[0]), help: ["0-top"] },
    { id: "0-bottom-number", right: "1", help: ["0-bottom"] },
  ];
  bars.forEach((bar, index) => {
    const n = index + 1;
    const numberHelp = (place) => (question(`${n}-${place}-number`)
      ? [`${n}-${place}-number`] : [`${n}-which`, `${n}-where`]);
    list.push(
      { id: `${n}-bottom-unit`, right: label(path[index]), help: [`${n}-bottom-unit`] },
      { id: `${n}-top-unit`, right: label(path[n]), help: [`${n}-top-unit`] },
    );
    // Ask about molar mass or Avogadro's number before asking about the 1.
    const places = bar.top > bar.bottom ? ["top", "bottom"] : ["bottom", "top"];
    places.forEach((place) => list.push({
      id: `${n}-${place}-number`, right: show(bar[place]), help: numberHelp(place),
      massHelp: question(`${n}-mass`) && show(bar[place]) !== "1" ? `${n}-mass` : undefined,
    }));
  });
  return list;
}

function dropDown(id, name, options, empty = id.endsWith("unit") ? "unit" : "number") {
  const select = element("select");
  select.id = id;
  select.setAttribute("aria-label", name);
  select.append(new Option(empty, ""));
  select.append(...options.map((option) => new Option(option, option)));
  select.addEventListener("change", () => select.classList.remove("wrong"));
  return select;
}

function drawBarsTask() {
  if (stage === "units") setTask(2, "Put the given over 1. Then place all the units.", "The units zigzag! We will do the other numbers next.");
  else setTask(3, "Now match the numbers to the units.", "Look at the units in each fraction bar. What number do you need?");
  const toFill = new Set(spots().map(({ id }) => id));
  const masses = [...Object.values(problem.molarMasses), ...(problem.wrongMasses || [])];
  const numbers = [...new Set([1, 2, 3, 4, problem.given, ...masses, 6.02e23])].sort((a, b) => a - b).map(show);
  const units = [...new Set([...pathLabels(), ...problem.path.flatMap(([, c]) => ["g", "mol", "mc"].map((u) => `${u} ${c}`))])].sort();
  const form = element("form");
  const row = element("div", "fill-bars");
  problem.path.forEach((_, n) => {
    if (n > 0) row.append(element("span", "sign", "×"));
    const bar = element("fieldset", "fill-bar");
    bar.append(element("legend", "", `Fraction Bar ${n + 1}`));
    for (const place of ["top", "bottom"]) {
      const line = element("div", "fill-line");
      const number = `${n}-${place}-number`;
      const unit = `${n}-${place}-unit`;
      if (toFill.has(number)) line.append(dropDown(number, `Fraction Bar ${n + 1} ${place} number`, numbers));
      else if (n === 0) line.append(element("span", "number", place === "top" ? show(problem.given) : "1"));
      if (toFill.has(unit)) {
        line.append(dropDown(unit, `Fraction Bar ${n + 1} ${place} unit`, units));
      } else if (stage === "numbers" && (n > 0 || place === "top")) {
        const i = place === "top" ? n : n - 1;
        line.append(element("span", `unit color-${i}`, label(problem.path[i])));
      }
      bar.append(line);
    }
    row.append(bar);
  });
  const check = element("button", "button", stage === "units" ? "Check my units" : "Check my numbers");
  check.type = "submit";
  form.append(row, check);
  form.addEventListener("submit", (event) => { event.preventDefault(); checkBars(); });
  $("work-area").replaceChildren(form);
}

function checkBars() {
  const list = spots();
  if (list.some((spot) => !$(spot.id).value)) {
    setFeedback("Fill in every box first.", "hint");
    return;
  }
  const wrong = list.filter((spot) => $(spot.id).value !== spot.right);
  const isUnits = stage === "units";
  if (!wrong.length) {
    if (isUnits) finishStage("numbers", "Yes! All your units are in the right place.");
    else finishStage("answer", "Yes! Your fraction bars are right.");
    return;
  }
  misses += 1;
  list.forEach((spot) => $(spot.id).classList.toggle("wrong", wrong.includes(spot)));
  const count = wrong.length === 1 ? "1 box" : `${wrong.length} boxes`;
  showMiss(`Not yet. Fix ${count} in yellow. This question can help.`, () => {
    if (isUnits) finishStage("numbers", "Here are the units. The matching colors zigzag down.", "shown");
    else finishStage("answer", "Here are the fraction bars. Follow the zigzag to see how they fit.", "shown");
  });
  // A molar mass that was added up wrong gets its own question.
  const { id, massHelp, help } = wrong[0];
  const isWrongMass = massHelp && problem.wrongMasses.map(show).includes($(id).value);
  openHelp((isWrongMass ? [massHelp] : help).map(question), () => {
    setFeedback("Yes! Now fix the yellow boxes and check again.", "yes");
    $(id).focus();
  });
}

function drawMolarMasses() {
  $("mass-list").replaceChildren(...Object.entries(problem.molarMasses)
    .map(([chemical, mass]) => element("li", "", `${chemical} = ${mass.toFixed(2)} g`)));
  $("masses").open = false;
}

/* ---------- Part 4: answer ---------- */

function drawAnswerTask() {
  const answer = solve(problem);
  const last = pathLabels().at(-1);
  setTask(4, "Do the math. Write your final answer with units.", `Multiply the tops. Divide the bottoms. ${calculatorTip(answer)}`);
  const units = dropDown("answer-unit", "Units for your answer", [...new Set(pathLabels())].sort());
  $("work-area").replaceChildren(numberForm(answer, units, (typed) => {
    if (!units.value) {
      setFeedback("Your answer needs units too.", "hint");
      return;
    }
    const numberRight = close(typed, answer);
    if (numberRight && units.value === last) {
      finishStage("done", "Yes! You have a number and units.");
      return;
    }
    misses += 1;
    const showMe = () => finishStage("done", `The math is ${mathLine(mathSteps(problem))}.`, "shown");
    if (numberRight) {
      showMiss("Your number is right. Check your units.", showMe);
      openHelp([question("answer")], () => setFeedback("Yes! Now fix your units and check again.", "yes"));
    } else {
      closeHelp();
      showMiss(misses === 1
        ? `Not yet. ${mathHint(problem, typed)}`
        : `Not yet. Type this into your calculator: ${mathLine(mathSteps(problem))}`, showMe);
    }
  }));
}

/* ---------- Help ---------- */

function showMiss(message, onShowMe) {
  setFeedback(message, "hint", misses >= 3 ? onShowMe : undefined);
}

/* Asks one or more guided questions, then hands the student back to their work. */
function openHelp(list, onDone) {
  const [first, ...rest] = list;
  let helpMisses = 0;
  $("help").hidden = false;
  $("help-ask").textContent = first.ask.replace(/this fraction bar/i, barName(first));
  $("help-tip").textContent = first.tip || "";
  $("help-tip").hidden = !first.tip;
  $("help-hint").textContent = "";
  drawChoices($("help-answers"), first, () => {
    if (rest.length) {
      openHelp(rest, onDone);
      $("help-ask").focus({ preventScroll: true });
    } else {
      closeHelp();
      onDone();
    }
  }, (choice) => {
    helpMisses += 1;
    $("help-hint").textContent = `Not yet. ${helpMisses === 1 ? first.hint(choice) : first.strongHint}`
      .replace("the yellow fraction bar", barName(first));
  });
}

/* Guided practice points at a yellow fraction bar. Here they have numbers instead. */
function barName({ slot }) {
  return slot && slot !== "answer" ? `Fraction Bar ${Number(slot.split("-")[0]) + 1}` : "this fraction bar";
}

function closeHelp() {
  $("help").hidden = true;
}

