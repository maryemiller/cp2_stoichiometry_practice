/*
  Fix the Mistake. Students find the one wrong step in a finished problem, then fix it.
  The problems are in fix-problems.js. Each page picks its chapter with data-set.
*/
const PROBLEMS_IN_A_ROUND = 5;

function startFix() {
  const chapter = document.body.dataset.set;
  const streak = makeStreak(`fix-${chapter}`);
  let round, current, wrongTries, points;

  const count = (isRight) => {
    if (isRight) { points += 1; streak.add(); } else streak.reset();
  };

  function newRound() {
    round = shuffle(MISTAKES[chapter]).slice(0, PROBLEMS_IN_A_ROUND);
    current = points = 0;
    openProblemToFix();
  }

  function openProblemToFix() {
    round[current] = round[current]();
    const { question, notes = [] } = round[current];
    wrongTries = 0;
    $("step").textContent = `Problem ${current + 1} of ${round.length}`;
    $("progress").max = round.length;
    $("progress").value = current;
    setText($("question"), question);
    $("notes").replaceChildren(...notes.map((note) => element("p", "", note)));
    $("notes").hidden = !notes.length;
    drawCurveToFix();
    $("ask").textContent = "";
    $("find").textContent = "A student made one mistake. Tap the wrong step.";
    $("answers").replaceChildren();
    $("next").hidden = true;
    drawSteps("find");
  }

  function drawCurveToFix() {
    const { temps } = round[current];
    if (!$("plot")) return;
    const [start, end] = temps;
    const { nodes } = heatingCurve();
    const height = (temp) => (temp < 0 ? 92 : temp > 100 ? 8 : 74 - (44 * temp) / 100);
    $("plot").replaceChildren(...nodes, ...temps.map((temp) => plotNode("tag temperature", [0, height(temp)], degrees(temp))));
  }

  /* when: "find" (steps are buttons), "fix" (the wrong step is marked) or "fixed" */
  function drawSteps(when) {
    const { steps, wrong, answers } = round[current];
    const rows = steps.filter((step) => when === "fixed" || !step.isNew).map((step) => {
      const isWrong = step === steps[wrong];
      const row = element(when === "find" ? "button" : "div", "work-step");
      if (when === "find") {
        row.type = "button";
        row.addEventListener("click", () => tap(step, row));
      }
      if (isWrong && when !== "find") row.classList.add(when === "fix" ? "mistake" : "repaired");
      row.append(element("span", "work-name", step.name), element("span", "work-text", when === "fixed" ? step.after || step.text : step.text));
      if (step.draw) row.lastChild.replaceChildren(step.draw(when === "fixed"));
      const li = element("li");
      li.append(row);
      return li;
    });
    $("steps").replaceChildren(...rows);
    $("answer").textContent = when === "fixed" ? `Right answer: ${answers[1]}` : `Wrong answer: ${answers[0]}`;
    $("answer").classList.toggle("repaired", when === "fixed");
  }

  function tap(step, row) {
    const { steps, wrong, clue, fix } = round[current];
    if (step !== steps[wrong]) {
      animate(row, "shake");
      if (steps.indexOf(step) > wrong && step.after) {
        // This number is wrong because of the mistake, so it is a fair guess.
        showFeedback("hint", "This step used a number from an earlier step. Look higher up for the first mistake.");
        bringIntoView($("feedback"));
        return;
      }
      if (!wrongTries) count(false);
      wrongTries += 1;
      row.disabled = true;
      showFeedback("hint", `This step is right. ${wrongTries > 1 ? clue : step.ok || "Keep looking."}`);
      bringIntoView($("feedback"));
      return;
    }
    if (!wrongTries) count(true);
    wrongTries = 0;
    showFeedback("yes", "You found the mistake! Now fix it.");
    drawSteps("fix");
    $("ask").textContent = fix.ask;
    $("find").textContent = "A student made one mistake. You found it!";
    drawChoices(shuffle([fix.right, ...fix.others]), repair, "wide");
    $("ask").focus({ preventScroll: true });
    bringIntoView($("answers"));
  }

  function repair(option, button) {
    const { fix } = round[current];
    if (option !== fix.right) {
      if (!wrongTries) count(false);
      wrongTries += 1;
      button.disabled = true;
      showFeedback("hint", fix.hint);
      $("ask").focus({ preventScroll: true });
      bringIntoView($("feedback"));
      return;
    }
    if (!wrongTries) count(true);
    showFeedback("yes", fix.because);
    drawSteps("fixed");
    $("progress").value = current + 1;
    $("answers").replaceChildren();
    $("ask").textContent = "You fixed it!";
    $("next").hidden = false;
    $("next").textContent = current + 1 === round.length ? "See my stars" : "Next problem";
    $("next").focus({ preventScroll: true });
    bringIntoView($("steps").querySelector(".repaired"));
    bringIntoView($("next"));
  }

  $("next").addEventListener("click", () => {
    showFeedback("");
    current += 1;
    if (current < round.length) {
      openProblemToFix();
      $("question").focus({ preventScroll: true });
      $("app").scrollIntoView();
    } else {
      endGame(points, round.length * 2, `You got ${points} out of ${round.length * 2} right on the first try.`);
    }
  });
  openGame(newRound);
}
