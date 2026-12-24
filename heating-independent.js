/*
  Independent practice for heating curves: students label the graph, pick the line segments,
  find each Q and add them up on their own. Hints come from the guided questions.
  Uses picker, typingBox, workForm, missed and guidedQuestion in equations-independent.js.
*/
let part; // "label", "segments", "type", "math", "total" or "done"
let turn; // which of the problem's line segments students are on

const PARTS = {
  label: { number: 1, title: HEATING_STEPS[1], ask: "Fill in each blank on the graph.", tip: "Find each letter on the graph." },
  segments: { number: 2, title: HEATING_STEPS[2] },
  type: { number: 3 },
  math: { number: 3 },
  total: { number: 4, title: HEATING_STEPS[4], ask: "What is the total energy?", tip: "Add up all the Q values on your calculator." },
};

const thisSegment = () => problem.segments[turn];

function startIndependentHeating(index) {
  useHeatingProblem(index);
  questions = buildHeatingQuestions();
  state = { ...newHeatingWork(), letters: true };
  turn = 0;
  setFeedback("");
  goToPart(problem.isWarmUp ? "segments" : "label");
}

function goToPart(next) {
  part = next;
  misses = 0;
  const isDone = part === "done";
  if (isDone) finishedProblems.add(current);
  if (part === "type") state.now = thisSegment().n;
  if (part === "total") state.now = undefined;
  drawPicker();
  drawWork([], false, { type: "formula", total: "total" }[part]);
  $("task").hidden = isDone;
  $("finish").hidden = !isDone;
  if (isDone) {
    drawFinish();
    return;
  }

  const { isWarmUp } = problem;
  const { number, title } = PARTS[part];
  let { ask, tip } = PARTS[part];
  let heading = title;
  if (part === "segments") {
    ask = isWarmUp ? "Which line segment is this?" : "Which line segments do you need?";
    tip = isWarmUp ? "Look at the graph." : "Look at where the water starts and ends. Pick every line segment you need.";
    if (isWarmUp) heading = "Look at the graph";
  }
  if (number === 3) {
    const question = guidedQuestion(`${thisSegment().n} type`);
    heading = question.title;
    ask = part === "type" ? question.ask : `Find ${thisSegment().name}.`;
    tip = part === "type" ? question.tip : `Match your numbers to your letters. Then solve for x. You can round to 2 decimal places.`;
  }
  $("step").textContent = isWarmUp ? heading : `Part ${number} of 4: ${heading}`;
  setText($("ask"), ask);
  setText($("tip"), tip);
  $("work-area").replaceChildren({ label: labelForm, segments: segmentForm, type: typeChoices, math: mathForm, total: totalForm }[part]());
}

function finishPart(next, message, isShown) {
  setFeedback(isShown ? message : `Yes! ${message}`, isShown ? "shown" : "yes");
  goToPart(next);
  const isOver = part === "done";
  $(isOver ? "finish-title" : "ask").focus({ preventScroll: true });
  $("feedback").scrollIntoView({ block: "nearest" });
  $(isOver ? "finish" : "task").scrollIntoView({ block: "nearest" });
}

function markWrong(boxes) {
  boxes.forEach((box) => box.classList.add("wrong"));
}

/* Part 1: a box for each lettered blank on the graph. */
function labelForm() {
  const fields = problem.labels.map((item, i) => {
    const letter = letterFor(i);
    const row = element("label", "match-row");
    const question = guidedQuestion(item.key);
    const kinds = [...Object.values(TRANSITIONS), "Solid", "Liquid", "Gas"];
    const box = picker(`Blank ${letter}`, i < 4 ? question.options : kinds);
    row.append(element("span", "", `${letter} =`), box);
    return { ...question, letter, row, box };
  });
  const finish = (isShown) => {
    fields.forEach(({ key }) => { state.labels[key] = true; });
    finishPart("segments", isShown ? "Here is the labeled graph." : "The graph is labeled.", isShown);
  };
  return workForm("match-form label-form", fields.map(({ row }) => row), () => {
    if (fields.some(({ box }) => !box.value)) return setFeedback("Fill in every box first.", "hint");
    const wrong = fields.filter(({ box, right }) => box.value !== right);
    if (!wrong.length) return finish();
    markWrong(wrong.map(({ box }) => box));
    const { letter, ask, strongHint } = wrong[0];
    return missed(`Look at ${letter}. ${misses ? strongHint : ask}`, () => finish(true));
  });
}

/* Part 2: a button for each line segment on the graph. */
function segmentForm() {
  const { isWarmUp, segments, first, last } = problem;
  const buttons = [1, 2, 3, 4, 5].map((n) => {
    const button = element("button", "choice toggle", String(n));
    button.type = "button";
    button.setAttribute("aria-label", `Line segment ${n}`);
    button.setAttribute("aria-pressed", "false");
    button.addEventListener("click", () => {
      const isOn = button.getAttribute("aria-pressed") === "true";
      if (isWarmUp) buttons.forEach((other) => other.setAttribute("aria-pressed", "false"));
      button.setAttribute("aria-pressed", String(!isOn));
    });
    return button;
  });
  const row = element("div", "toggles");
  row.append(...buttons);
  const finish = (isShown) => {
    state.isPicked = true;
    const { because } = guidedQuestion(isWarmUp ? "segment" : "count");
    finishPart("type", isWarmUp ? `This is line segment ${first}. ${because}` : `You need ${segments.length} line segments: ${listed(segments.map(({ n }) => n))}.`, isShown);
  };
  return workForm("", [row], () => {
    const picked = buttons.flatMap((button, i) => (button.getAttribute("aria-pressed") === "true" ? [i + 1] : []));
    if (!picked.length) return setFeedback(`Pick ${isWarmUp ? "a line segment" : "your line segments"} first.`, "hint");
    if (picked.join() === segments.map(({ n }) => n).join()) return finish();
    let hint;
    if (isWarmUp) hint = guidedQuestion("segment")[misses ? "strongHint" : "hint"];
    else if (picked[0] !== first) hint = guidedQuestion("start segment").tip + " " + guidedQuestion("start segment").hint();
    else if (picked.at(-1) !== last) hint = guidedQuestion("end segment").tip + " " + guidedQuestion("end segment").hint();
    else hint = "You cannot skip a line segment. Pick every one from the start to the end.";
    return missed(typeof hint === "function" ? hint() : hint, () => finish(true));
  });
}

/* Part 3, for each line segment: slanted or flat, then the numbers and the math. */
function typeChoices() {
  const area = element("div", "answers");
  const question = guidedQuestion(`${thisSegment().n} type`);
  const finish = (isShown) => {
    question.done(state);
    finishPart("math", question.because, isShown);
  };
  drawChoices(area, question, () => finish(), () => missed(question.hint(), () => finish(true)));
  return area;
}

function mathForm() {
  const segment = thisSegment();
  const { n, isSlanted, change, q, name } = segment;
  const field = (symbol, box, unit, isRight, hint) => {
    const row = element("label", "match-row");
    row.append(element("span", "", `${symbol} =`), box);
    if (unit) row.append(element("span", "", unit));
    return { symbol, box, row, isRight, hint, isTyped: Boolean(unit) };
  };
  const pick = (symbol) => {
    const question = guidedQuestion(`${n} ${symbol}`);
    const box = picker(symbol, question.options);
    return field(symbol, box, "", () => box.value === question.right, () => question.hint());
  };
  const type = (symbol, unit, isRight, hint) => {
    const box = typingBox(symbol);
    box.inputMode = "decimal";
    return field(symbol, box, unit, () => isRight(readNumber(box)), () => hint(segment, readNumber(box)));
  };
  const fields = [
    ...(turn ? [] : [pick("m")]),
    pick(isSlanted ? "c" : "ΔH"),
    ...(isSlanted ? [type("ΔT", "°C", (typed) => near(typed, change), changeHint)] : []),
    type("x", "J", (typed) => close(typed, q), heatHint),
  ];
  const finish = (isShown) => {
    questions.filter((question) => question.segment === n).forEach((question) => question.done(state));
    turn += 1;
    const next = turn < problem.segments.length ? "type" : problem.isWarmUp ? "done" : "total";
    finishPart(next, `${isShown ? "The answer is " : ""}${name} = ${show(q)} J`, isShown);
  };
  return workForm("match-form", fields.map(({ row }) => row), () => {
    if (fields.some(({ box }) => !box.value.trim())) return setFeedback("Fill in every box first.", "hint");
    const notNumber = fields.find(({ box, isTyped }) => isTyped && Number.isNaN(readNumber(box)));
    if (notNumber) return setFeedback(`Type a number for ${notNumber.symbol}.`, "hint");
    const wrong = fields.filter(({ isRight }) => !isRight());
    if (!wrong.length) return finish();
    markWrong(wrong.map(({ box }) => box));
    return missed(`Check ${wrong[0].symbol}. ${wrong[0].hint()}`, () => finish(true));
  });
}

/* Part 4 */
function totalForm() {
  const { total } = problem;
  const box = typingBox("Total energy");
  box.inputMode = "decimal";
  const line = element("div", "number-form");
  line.append(element("span", "sign", "Total ="), box, element("span", "times-ten", "J"));
  const finish = (isShown) => {
    state.isTotaled = true;
    finishPart("done", guidedQuestion("total").because, isShown);
  };
  return workForm("", [line], () => {
    const typed = readNumber(box);
    if (Number.isNaN(typed)) return setFeedback("Type a number in the box.", "hint");
    if (close(typed, total)) return finish();
    markWrong([box]);
    return missed(totalHint(typed), () => finish(true));
  });
}
