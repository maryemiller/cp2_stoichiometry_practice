/* Guided practice: one small question at a time, following the 8 steps on the home page. */

let questions;
let position; // the question on the screen
let furthest; // the first question not answered yet
let misses;
let waiting; // feedback to bring back when a student returns from looking back

function startProblem(index) {
  beginProblem(index);
  questions = buildQuestions(problem);
  position = 0;
  furthest = 0;
  misses = 0;
  waiting = undefined;
  setFeedback("");
  drawAll();
}

function drawAll() {
  // Replay the answers before this question, so looking back shows the work as it was.
  state = { reached: 0, units: {}, numbers: {}, math: 0 };
  questions.slice(0, position).forEach((question) => question.done(state));

  drawPicker();
  drawPathway(problem.path.slice(0, state.reached).map(label), state.reached < problem.path.length);
  drawBars(state.finished ? undefined : questions[position].slot);
  drawMath();
  $("ask-box").hidden = Boolean(state.finished);
  $("finish").hidden = !state.finished;
  if (state.finished) drawFinish();
  else drawQuestion();
  $("back").hidden = position === 0;
  $("forward").hidden = position === furthest;
}

function drawMath() {
  const started = !state.finished && questions[position].step === 7;
  $("math").hidden = !started;
  if (!started) return;
  const steps = mathSteps(problem);
  $("math-label").textContent = state.math === steps.length ? "Type this:" : "Our math so far:";
  $("math-line").textContent = mathLine(steps.slice(0, state.math));
}

function drawQuestion() {
  const question = questions[position];
  const lookingBack = position < furthest;
  $("step").textContent = `Step ${question.step} of 8: ${question.title}`;
  $("progress").value = question.step;
  $("ask").textContent = question.ask;
  $("tip").textContent = question.tip || "";
  $("tip").hidden = !question.tip;

  const area = $("answers");
  if (lookingBack) {
    const options = question.options || [show(question.right)];
    area.replaceChildren(...options.map((option) => {
      const isRight = !question.options || option === question.right;
      return element("div", `choice past${isRight ? " right" : ""}`, isRight ? `✓ ${option}` : option);
    }));
  } else if (question.type === "number") {
    area.replaceChildren(numberForm(question.right, undefined, (typed) => {
      if (close(typed, question.right)) correct();
      else miss(typed);
    }));
  } else {
    drawChoices(area, question, correct, miss);
  }
}

function miss(choice) {
  const question = questions[position];
  misses += 1;
  const hint = misses === 1 ? question.hint(choice) : question.strongHint;
  setFeedback(`Not yet. ${hint}`, "hint", misses >= 3 ? showAnswer : undefined);
}

function showAnswer() {
  const { right, because } = questions[position];
  advance(`The answer is ${typeof right === "number" ? show(right) : right}. ${because}`, "shown");
}

function correct() {
  advance(`Yes! ${questions[position].because}`, "yes");
}

function advance(message, kind) {
  position += 1;
  furthest = position;
  misses = 0;
  if (furthest === questions.length) finishedProblems.add(current);
  setFeedback(message, kind);
  drawAll();
  moveTo();
}

/* The Back and Next arrows. */
function look(change) {
  if (position === furthest) waiting = [...$("feedback").childNodes, $("feedback").className];
  position += change;
  if (position === furthest) {
    const kind = waiting.pop();
    $("feedback").replaceChildren(...waiting);
    $("feedback").className = kind;
  } else {
    setFeedback(`Looking back. ${questions[position].because}`, "shown");
  }
  drawAll();
  moveTo();
}

function moveTo() {
  (state.finished ? $("finish-title") : $("ask")).focus({ preventScroll: true });
  $("feedback").scrollIntoView({ block: "nearest" });
  $("arrows").scrollIntoView({ block: "nearest" });
}

$("back").addEventListener("click", () => look(-1));
$("forward").addEventListener("click", () => look(1));
openPage();
