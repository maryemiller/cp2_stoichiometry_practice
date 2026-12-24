/*
  Independent practice for the energy equation: students match the numbers, fill in the
  equation and solve for x on their own. Hints come from the guided questions.
*/
let stage; // "match", "equation", "answer" or "done"

const STAGES = {
  match: { part: 1, ask: "Match each number to its variable.", tip: "Look at the units. ΔT is the end minus the beginning." },
  equation: { part: 2, ask: "Fill in the equation.", tip: "Write x for the unknown." },
  answer: { part: 3, ask: "Solve for x.", tip: "Do the math on your calculator. Pick a unit too." },
};

const guidedQuestion = (key) => questions.find((q) => q.key === key);

function startIndependentEnergy(index) {
  useEnergyProblem(index);
  drawPage = drawEnergy;
  questions = buildEnergyQuestions();
  state = newWork();
  setFeedback("");
  goTo("match");
}

function goTo(next) {
  stage = next;
  misses = 0;
  const isDone = stage === "done";
  if (isDone) finishedProblems.add(current);
  drawPicker();
  redraw();
  $("task").hidden = isDone;
  $("finish").hidden = !isDone;
  if (isDone) {
    drawFinish();
    return;
  }
  const { part, ask, tip } = STAGES[stage];
  $("step").textContent = `Part ${part} of 3: ${STEP_TITLES[part]}`;
  $("ask").textContent = ask;
  $("tip").textContent = stage === "answer" ? `${tip} ${roundingTip()}` : tip;
  $("work-area").replaceChildren({ match: matchForm, equation: equationForm, answer: answerForm }[stage]());
}

const redraw = () => drawWork([], false, { equation: "line-0" }[stage]);

function finishStage(next, message, kind = "yes") {
  setFeedback(message, kind);
  goTo(next);
  const isOver = stage === "done";
  $(isOver ? "finish-title" : "ask").focus({ preventScroll: true });
  $("feedback").scrollIntoView({ block: "nearest" });
  $(isOver ? "finish" : "task").scrollIntoView({ block: "nearest" });
}

function missed(text, onShowMe) {
  misses += 1;
  setFeedback(`Not yet. ${text}`, "hint", misses >= 3 ? onShowMe : undefined);
  $("feedback").scrollIntoView({ block: "nearest" });
}

function picker(name, options) {
  const box = element("select");
  box.setAttribute("aria-label", name);
  box.append(element("option", "", ""), ...options.map((text) => element("option", "", text)));
  box.addEventListener("change", () => box.classList.remove("wrong"));
  return box;
}

function typingBox(name) {
  const box = element("input");
  box.type = "text";
  box.inputMode = "text"; // phone number pads have no negative sign
  box.autocomplete = "off";
  box.setAttribute("aria-label", name);
  box.addEventListener("input", () => box.classList.remove("wrong"));
  return box;
}

/* A form with a Check button. */
function workForm(className, content, onCheck) {
  const form = element("form", className);
  const check = element("button", "choice", "Check");
  check.type = "submit";
  form.append(...content, check);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    onCheck();
  });
  return form;
}

/* Part 1: the list of variables. */
function matchForm() {
  const { temps, values } = problem;
  const rows = [];
  const fields = VARIABLES.map((variable) => {
    const { symbol, name, unit } = variable;
    const row = element("label", "match-row");
    const isTyped = symbol === "ΔT" && temps;
    const box = isTyped ? typingBox(`${symbol}, ${name}`) : picker(`${symbol}, ${name}`, matchOptions(variable));
    row.append(element("span", "", `${symbol} =`), box);
    if (isTyped) row.append(element("span", "", unit));
    rows.push(row);
    const isRight = () => (isTyped ? close(readNumber(box), values[symbol]) : box.value === guidedQuestion(symbol).right);
    const hint = () => {
      const typed = isTyped ? readNumber(box) : box.value;
      return isTyped ? changeHint(typed) : matchHint(variable, typed);
    };
    return { symbol, box, isRight, hint, isTyped };
  });
  const finish = (kind) => {
    VARIABLES.forEach(({ symbol }) => { state.matched[symbol] = true; });
    state.temps = true;
    finishStage("equation", kind === "shown" ? "Here is the list. Look at each unit." : "Yes! Every number matches its variable.", kind);
  };
  return workForm("match-form", rows, () => {
    if (fields.some(({ box }) => !box.value.trim())) return setFeedback("Fill in every box first.", "hint");
    if (fields.some(({ box, isTyped }) => isTyped && Number.isNaN(readNumber(box)))) return setFeedback("Type a number for ΔT.", "hint");
    const wrong = fields.filter((field) => !field.isRight());
    if (!wrong.length) return finish();
    wrong.forEach(({ box }) => box.classList.add("wrong"));
    return missed(wrong[0].hint(), () => finish("shown"));
  });
}

/* Part 2: a box for each spot in Q = m * c * ΔT. */
function equationForm() {
  const { values } = problem;
  const right = VARIABLES.map(({ symbol }) => (values[symbol] === undefined ? "x" : show(values[symbol])));
  const options = shuffle([...right]);
  const boxes = VARIABLES.map(({ symbol }) => picker(symbol, options));
  const line = element("div", "equation-form");
  boxes.forEach((box, i) => {
    const spot = element("label");
    spot.append(element("span", "", VARIABLES[i].symbol), box);
    line.append(...(i ? [element("span", "sign", i === 1 ? "=" : "*")] : []), spot);
  });
  const finish = (kind) => {
    state.lines = 1;
    finishStage("answer", kind === "shown" ? "Here is the equation. x goes in for the unknown." : `Yes! ${guidedQuestion("equation").because}`, kind);
  };
  return workForm("", [line], () => {
    if (boxes.some((box) => !box.value)) return setFeedback("Fill in every box first.", "hint");
    const wrong = boxes.filter((box, i) => box.value !== right[i]);
    if (!wrong.length) return finish();
    wrong.forEach((box) => box.classList.add("wrong"));
    return missed("Look at your list. Put each number under its letter.", () => finish("shown"));
  });
}

/* Part 3: the answer and its unit. Each wrong number also shows the next line of the algebra. */
function answerForm() {
  const { answer, unknown, isAlone } = problem;
  const box = typingBox("Your answer");
  const unit = picker("Unit", ALL_UNITS);
  const start = element("span", "sign");
  start.append(mathText("x ="));
  const line = element("div", "number-form");
  line.append(start, box, unit);
  const finish = (kind) => {
    state.lines = isAlone ? 1 : 3;
    state.answered = true;
    state.finished = true;
    finishStage("done", kind === "shown" ? `The answer is ${problem.finalText}.` : `Yes! ${problem.finalText}`, kind);
  };
  return workForm("", [line], () => {
    const typed = readNumber(box);
    if (Number.isNaN(typed)) return setFeedback("Type a number in the box.", "hint");
    if (!unit.value) return setFeedback("Don't forget units! Pick a unit.", "hint");
    const numberIsRight = close(typed, answer);
    if (numberIsRight && unit.value === unknown.unit) return finish();
    if (numberIsRight) {
      unit.classList.add("wrong");
      return missed(`The number is right. Check the unit. ${guidedQuestion("unit").strongHint}`, () => finish("shown"));
    }
    box.classList.add("wrong");
    const hint = answerHint(typed);
    if (!isAlone && !close(-typed, answer)) {
      state.lines = Math.min(state.lines + 1, 3);
      redraw();
    }
    return missed(hint, () => finish("shown"));
  });
}
