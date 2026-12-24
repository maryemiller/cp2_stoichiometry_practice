/*
  Independent practice for equations: students match the numbers, fill in the equation
  and solve for x on their own. Hints come from the guided questions.
*/
let stage; // "match", "law", "equation", "answer", "after" or "done"
let hintLines; // how many lines of algebra the hints have shown

const STAGES = {
  match: { part: 1, ask: "Match each number to its variable." },
  law: { part: 2, ask: "Which equation do you need?" },
  equation: { part: 2, ask: "Fill in the equation." },
  answer: { part: 3, ask: "Solve for x." },
  after: { part: 3 },
};

const guidedQuestion = (key) => questions.find((q) => q.key === key);

/* A <select> can only show plain text, so {a/b} becomes a/(b). */
const plain = (text) => text.replace(/\{([^{}/]*)\/([^{}]*)\}/g, "$1/($2)").replace(/_/g, "");

function stageTip() {
  const typed = problem.variables.filter((v) => v.typedHint).map((v) => v.symbol);
  return {
    match: `Look at the units.${typed.length ? ` Do the math for ${typed.join(" and ")} first.` : ""} ${problem.note || ""}`,
    law: "Look at your list.",
    equation: "Write x for the unknown.",
    answer: `Do the math on your calculator. Pick a unit too. ${roundingTip()}`,
    after: problem.after?.tip,
  }[stage];
}

function startIndependentEquation(index) {
  useEquationProblem(index);
  drawPage = drawEquation;
  questions = buildEquationQuestions();
  state = newWork();
  hintLines = 0;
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
  const { part, ask } = STAGES[stage];
  $("step").textContent = `Part ${part} of 3: ${STEP_TITLES[part]}`;
  setText($("ask"), ask || `Now find the ${problem.after.name.toLowerCase()}.`);
  setText($("tip"), stageTip());
  $("work-area").replaceChildren({ match: matchForm, law: lawChoices, equation: equationForm, answer: answerForm, after: afterForm }[stage]());
}

const redraw = () => drawWork([], false, { law: "formula", equation: "line-0", after: "after" }[stage]);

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
  box.setAttribute("aria-label", plain(name));
  box.append(element("option", "", ""), ...options.map((text) => {
    const option = element("option", "", plain(text));
    option.value = text;
    return option;
  }));
  box.addEventListener("change", () => box.classList.remove("wrong"));
  return box;
}

function typingBox(name) {
  const box = element("input");
  box.type = "text";
  box.inputMode = "text"; // phone number pads have no negative sign
  box.autocomplete = "off";
  box.setAttribute("aria-label", plain(name));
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

/* Part 1: the list of variables. Students type a number that needs some math first. */
function matchForm() {
  const rows = [];
  const fields = problem.variables.map((variable) => {
    const { symbol, name, unit, value, typedHint, twinValue, twinHint } = variable;
    const row = element("label", "match-row");
    const isTyped = Boolean(typedHint);
    const box = isTyped ? typingBox(`${symbol}, ${name}`) : picker(`${symbol}, ${name}`, matchOptions(variable));
    row.append(element("span", "", `${symbol} =`), box);
    if (isTyped) row.append(element("span", "", unit));
    rows.push(row);
    const room = guidedQuestion(`${symbol} work`)?.room;
    const isRight = () => {
      if (!isTyped) return box.value === matchAnswer(variable);
      return room ? near(readNumber(box), value, room) : close(readNumber(box), value);
    };
    const hint = () => {
      if (!isTyped) return matchHint(variable, box.value);
      const typed = readNumber(box);
      return twinValue !== undefined && near(typed, twinValue, room) ? twinHint : typedHint(typed);
    };
    return { symbol, box, isRight, hint, isTyped };
  });
  const finish = (kind) => {
    problem.variables.forEach(({ symbol }) => { state.matched[symbol] = true; });
    finishStage(problem.laws ? "law" : "equation", kind === "shown" ? "Here is the list. Look at each unit." : "Yes! Every number matches its variable.", kind);
  };
  return workForm("match-form", rows, () => {
    if (fields.some(({ box }) => !box.value.trim())) return setFeedback("Fill in every box first.", "hint");
    const notNumber = fields.find(({ box, isTyped }) => isTyped && Number.isNaN(readNumber(box)));
    if (notNumber) return setFeedback(`Type a number for ${notNumber.symbol}.`, "hint");
    const wrong = fields.filter((field) => !field.isRight());
    if (!wrong.length) return finish();
    wrong.forEach(({ box }) => box.classList.add("wrong"));
    return missed(wrong[0].hint(), () => finish("shown"));
  });
}

/* Part 2, when students pick the equation. */
function lawChoices() {
  const area = element("div", "answers");
  const question = guidedQuestion("law");
  const finish = (kind) => {
    question.done(state);
    finishStage("equation", kind === "shown" ? `The answer is ${problem.equationName}. ${question.because}` : `Yes! ${question.because}`, kind);
  };
  drawChoices(area, question, () => finish(), (choice) => missed(misses ? question.strongHint : question.hint(choice), () => finish("shown")));
  return area;
}

/* Part 2: a box for each spot in the equation. */
function equationForm() {
  const { values, template, variables } = problem;
  const right = (symbol) => (values[symbol] === undefined ? "x" : show(values[symbol]));
  const options = shuffle([...new Set(variables.map((v) => right(v.symbol)))]);
  const fields = [];
  const spot = (symbol) => {
    const box = picker(symbol, options);
    fields.push({ symbol, box });
    const place = element("label");
    place.append(element("span", "", symbol), box);
    return place;
  };
  const line = element("div", "equation-form");
  line.append(...template.map((part) => {
    if (typeof part === "string") return element("span", "sign", part);
    if (part.v) return spot(part.v);
    const fraction = element("span", "fraction-form");
    fraction.append(spot(part.top), spot(part.bottom));
    return fraction;
  }));
  const finish = (kind) => {
    state.lines = [problem.filled];
    finishStage("answer", kind === "shown" ? "Here is the equation. x goes in for the unknown." : `Yes! ${guidedQuestion("equation").because}`, kind);
  };
  return workForm("", [line], () => {
    if (fields.some(({ box }) => !box.value)) return setFeedback("Fill in every box first.", "hint");
    const wrong = fields.filter(({ symbol, box }) => box.value !== right(symbol));
    if (!wrong.length) return finish();
    wrong.forEach(({ box }) => box.classList.add("wrong"));
    return missed("Look at your list. Put each number with its letter.", () => finish("shown"));
  });
}

/* A line such as "x = [box] [unit]". */
function numberLine(name, box, unit) {
  const start = element("span", "sign");
  start.append(mathText(name));
  const line = element("div", "number-form");
  line.append(start, box, unit);
  return line;
}

/* Part 3: the answer and its unit. Each wrong number also shows the next line of the algebra. */
function answerForm() {
  const { answer, unknown, lines, after } = problem;
  const box = typingBox("Your answer");
  const power = problem.isWave && isScientific(answer) ? typingBox("Small number on the 10") : undefined;
  if (power) power.className = "power";
  const unit = picker("Unit", problem.units);
  const finish = (kind) => {
    state.lines = lines;
    state.answered = true;
    state.finished = true;
    const text = `x = ${problem.labeledAnswer}`;
    finishStage(after ? "after" : "done", kind === "shown" ? `The answer is ${text}.` : `Yes! ${text}`, kind);
  };
  const line = numberLine("x =", box, unit);
  if (power) box.after(element("span", "times-ten", "× 10"), power);
  return workForm("", [line], () => {
    const typed = readNumber(box) * (power ? 10 ** readNumber(power) : 1);
    if (Number.isNaN(typed)) return setFeedback(power ? "Type a number in both boxes." : "Type a number in the box.", "hint");
    if (!unit.value) return setFeedback("Don't forget units! Pick a unit.", "hint");
    const numberIsRight = close(typed, answer);
    if (numberIsRight && unit.value === unknown.unit) return finish();
    if (numberIsRight) {
      unit.classList.add("wrong");
      return missed(`The number is right. Check the unit. ${guidedQuestion("unit").strongHint}`, () => finish("shown"));
    }
    box.classList.add("wrong");
    const hint = after && near(typed, after.value, afterRoom()) ? `That is the ${after.name.toLowerCase()}. Type x first.` : answerHint(typed);
    if (!close(-typed, answer)) {
      hintLines += 1;
      state.lines = lines.slice(0, hintLines + 1);
      redraw();
    }
    return missed(hint, () => finish("shown"));
  });
}

/* One more step after x, such as the new boiling point. */
function afterForm() {
  const { value, name } = problem.after;
  const box = typingBox(name);
  const finish = (kind) => {
    state.after = "done";
    finishStage("done", kind === "shown" ? `The answer is ${withUnit(value, "°C")}. ${problem.after.because}` : `Yes! ${problem.after.because}`, kind);
  };
  return workForm("", [numberLine(`${name} =`, box, element("span", "times-ten", "°C"))], () => {
    const typed = readNumber(box);
    if (Number.isNaN(typed)) return setFeedback("Type a number in the box.", "hint");
    if (near(typed, value, afterRoom())) return finish();
    box.classList.add("wrong");
    return missed(afterHint(typed), () => finish("shown"));
  });
}
