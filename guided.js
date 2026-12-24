/* Guided practice: one small question at a time, following the 9 steps on the home page. */

let position; // the question on the screen
let furthest; // the first question not answered yet
let waiting; // feedback to bring back when a student returns from looking back

let replay; // limiting reactant problems use this to switch calculations

const newState = () => ({ reached: 0, units: {}, numbers: {}, math: 0 });
const isFinished = () => position === questions.length;

function startGuided(index) {
  beginProblem(index);
  askQuestions(buildQuestions(problem));
}

function askQuestions(list) {
  questions = list;
  position = 0;
  furthest = 0;
  misses = 0;
  waiting = undefined;
  setFeedback("");
  drawAll();
}

function drawAll() {
  // Replay the answers before this question, so looking back shows the work as it was.
  const answered = questions.slice(0, position);
  if (replay) {
    replay(answered);
  } else {
    state = newState();
    answered.forEach((question) => question.done(state));
  }

  drawPicker();
  drawWork(
    problem.path?.slice(0, state.reached).map(label),
    state.reached < problem.path?.length,
    questions[position]?.slot,
  );
  drawMath();
  $("task").hidden = isFinished();
  $("finish").hidden = !isFinished();
  if (isFinished()) drawFinish();
  else drawQuestion();
  $("back").hidden = position === 0;
  $("forward").hidden = position === furthest;
}

function drawMath() {
  const started = !isFinished() && questions[position].step === 8;
  $("math").hidden = !started;
  if (!started) return;
  const steps = mathSteps(problem);
  $("math-label").textContent = state.math === steps.length ? "Type this:" : "Our math so far:";
  $("math-line").textContent = mathLine(steps.slice(0, state.math), state.math === steps.length);
}

function drawQuestion() {
  const question = questions[position];
  const lookingBack = position < furthest;
  $("step").textContent = question.step ? `Step ${question.step} of ${$("progress").max}${question.reactant ? ` for ${question.reactant}` : ""}: ${question.title}` : question.title;
  $("progress").hidden = !question.step;
  $("progress").value = question.step || 0;
  setText($("ask"), question.ask);
  setText($("tip"), question.tip || "");
  $("tip").hidden = !question.tip;

  const area = $("answers");
  if (question.draw && !lookingBack) {
    question.draw(area, correct, miss);
  } else if (lookingBack) {
    const options = question.options || [question.text];
    area.replaceChildren(...options.map((option) => {
      const isRight = !question.options || option === question.right;
      return element("div", `choice past${isRight ? " right" : ""}`, isRight ? `✓ ${option}` : option);
    }));
  } else if (question.type === "number") {
    area.replaceChildren(numberForm(question.right, undefined, (typed) => {
      if (question.room ? Math.abs(typed - question.right) <= question.room : close(typed, question.right)) correct();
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
  const text = typeof hint === "function" ? hint(choice) : hint;
  setFeedback(`Not yet. ${text}`, "hint", misses >= 3 ? showAnswer : undefined);
}

function showAnswer() {
  const { right, text = right, because } = questions[position];
  advance(`The answer is ${text}. ${because}`, "shown");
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
  (isFinished() ? $("finish-title") : $("ask")).focus({ preventScroll: true });
  $("feedback").scrollIntoView({ block: "nearest" });
  $("arrows").scrollIntoView({ block: "nearest" });
}

$("back").addEventListener("click", () => look(-1));
$("forward").addEventListener("click", () => look(1));
