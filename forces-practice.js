/*
  Chapter 14 practice for intermolecular forces and types of solids, guided and independent.
  The page looks like one row of the class practice table. The rules are in forces.js, and the flowcharts are in flowcharts.js.
*/
const [topic, kindOfPractice] = document.body.dataset.set.split("-"); // "forces" or "solids", then "guided" or "independent"
const isGuided = kindOfPractice === "guided";
const forceNames = FORCE_TYPES.map((each) => each.name);
const PLACES = ["Weakest", "Middle", "Strongest"];

/* { formula }, { rank: [3 formulas] } or, for independent solids, { formulas: [4 of them] } */
function forcesProblem({ level, formula, rank, formulas }) {
  if (rank) {
    const all = rank.map(makeForce);
    const inOrder = FORCE_TYPES.map((type) => all.find((each) => each.force === type));
    return { level, all, inOrder, question: "Put the molecules in order from the weakest force to the strongest force.", finalText: inOrder.map((each) => `${each.formula} (${each.force.short})`).join(", then ") };
  }
  if (formulas) return { level, solids: formulas.map(makeSolid), question: "Identify the type of solid each one forms." };
  if (topic === "solids") {
    const one = makeSolid(formula);
    return { ...one, level, question: `What type of solid does ${formula} form?`, finalText: `${formula}: ${one.solid} solid` };
  }
  const one = makeForce(formula);
  return { ...one, level, question: `Which intermolecular force (IMF) is present in ${formula}?`, finalText: `${formula}: ${one.force.name}` };
}

/* ---------- The practice table ---------- */

function drawForcesSheet(active) {
  const { formula, all, solids } = problem;
  if (solids) { $("worksheet").replaceChildren(); return; } // the table has the answer boxes in it
  if (all) {
    const cards = element("div", "rank-cards");
    cards.append(...all.map((each) => {
      const card = element("div", "rank-card");
      card.append(element("strong", "", each.formula), each.draw(0.7), element("span", "rank-force", state.known.includes(each.formula) ? each.force.short : " "));
      return card;
    }));
    $("worksheet").replaceChildren(cards, ...(isGuided ? [drawFlowchart("forces")] : []));
    return;
  }
  const table = element("div", `sheet sheet-${topic}`);
  const cell = (name, title, inside) => {
    const box = element("div", `sheet-cell cell-${name}${active === name ? " active" : ""}`);
    const body = element("div", "sheet-body");
    body.append(inside);
    box.append(element("div", "sheet-title", title), body);
    table.append(box);
  };
  const answer = element("span", state.answer ? "filled" : "blank", state.answer || (active === "answer" ? "?" : ""));
  cell("molecule", topic === "forces" ? "Formula" : "Compound", element("strong", "", formula));
  if (topic === "forces") cell("lewis", "Lewis Structure", problem.draw());
  cell("answer", topic === "forces" ? "IMF Present" : "Type of Solid", answer);
  $("worksheet").replaceChildren(table, ...(isGuided ? [drawFlowchart(topic, state.on, state.now)] : []));
}

const newForcesState = () => ({ answer: "", on: [], now: undefined, known: [] });

/* ---------- Guided practice ---------- */

function forceQuestions() {
  const { formula, isPolar, isPair, hasH, hasStrongH, force, whyPolar: why, whyH } = problem;
  const list = [{
    title: "Polar or nonpolar?", box: "polarity", ask: `Is ${formula} polar or nonpolar?`,
    tip: isPair ? "Are the 2 atoms the same or different?" : "Likely polar if there are lone pairs on the center atom or different surrounding atoms.",
    right: isPolar ? "Polar" : "Nonpolar", options: ["Polar", "Nonpolar"],
    hint: () => (isPair ? "2 of the same atom have an equal pull. 2 different atoms have an unequal pull." : "Look at the Lewis structure. Check the center for lone pairs. Then check the atoms around it."),
    strongHint: why, because: `${why} It is ${isPolar ? "polar" : "nonpolar"}.`, done: (s) => { s.on.push("polarity"); },
  }];
  if (isPolar) {
    list.push({
      title: "Look for H", box: "hydrogen", ask: "Is there an H bonded to O, N, or F?", tip: "The H has to touch the O, N, or F.",
      right: hasStrongH ? "Yes" : "No", options: ["Yes", "No"],
      hint: () => (hasStrongH || hasH ? "Find each H. Follow its bond. Which atom is it connected to?" : "Look for an H in the Lewis structure."),
      strongHint: whyH, because: whyH, done: (s) => { s.on.push("hydrogen"); },
    });
  }
  list.push({
    title: "Name the force", ask: "Follow the arrow on the flowchart. Which force is it?", tip: "", wide: true,
    right: force.name, options: forceNames,
    hint: () => (isPolar ? `It is polar. Go to the box about H, and follow “${hasStrongH ? "yes" : "no"}.”` : "It is nonpolar. Follow the “nonpolar” arrow."),
    strongHint: `${isPolar ? `Polar → ${hasStrongH ? "yes" : "no"}` : "Nonpolar"} → ${force.name}`,
    because: isPolar ? `It is polar, and ${hasStrongH ? "there is" : "there is not"} an H bonded to O, N, or F.` : "Nonpolar molecules have London Dispersion Force.",
    done: (s) => { s.on.push(force.short); s.answer = force.short; },
  });
  return list;
}

function rankQuestions() {
  const { all, inOrder } = problem;
  const formulas = all.map((each) => each.formula);
  const pick = (word, one) => ({
    title: `Find the ${word}`, ask: `Which one has the ${word} force?`, tip: "Weak to strong: LDF, DDI, H-B", right: one.formula, options: formulas,
    hint: (choice) => `${choice} has ${all.find((each) => each.formula === choice).force.short}. Look at the arrow under the flowchart.`, strongHint: `${one.force.short} is the ${word}.`,
    because: `${one.formula} has ${one.force.short}. That is the ${word}.`, done: () => {},
  });
  return [
    ...all.map((each) => ({
      title: `Name the force in ${each.formula}`, ask: `Which force does ${each.formula} have?`, tip: "Use the flowchart.", wide: true, right: each.force.name, options: forceNames,
      hint: () => "Is it polar or nonpolar? If it is polar, is there an H bonded to O, N, or F?", strongHint: `${each.whyPolar} It is ${each.isPolar ? "polar" : "nonpolar"}.${each.isPolar ? ` ${each.whyH}` : ""}`,
      because: `${each.whyPolar} It is ${each.isPolar ? "polar" : "nonpolar"}.${each.isPolar ? ` ${each.whyH}` : ""}`, done: (s) => { s.known.push(each.formula); },
    })),
    pick("weakest", inOrder[0]), pick("strongest", inOrder[2]),
  ];
}

function solidQuestions() {
  const { formula, elements, isOne, kind, solid, count, whyCount, whyKind } = problem;
  const box = isOne ? "one" : "two";
  return [{
    title: "Count the elements", box: "count", ask: `How many elements are in ${formula}?`, tip: "Each capital letter starts a new element.",
    right: count, options: ["1", "2 or more"], hint: () => (isOne ? "Count the different elements, not the atoms." : "Count the capital letters."), strongHint: whyCount, because: whyCount, done: (s) => { s.on.push("count"); },
  }, {
    title: isOne ? "Metal or nonmetal?" : "Metals and nonmetals", box, ask: isOne ? `Is ${formula} a metal or a nonmetal?` : `What is ${formula} made of?`,
    tip: `Metals are left of the staircase. Nonmetals are right of it.${elements.includes("H") ? " H is a nonmetal." : ""}`,
    right: kind, options: isOne ? ONE_KIND : TWO_KINDS, wide: !isOne, hint: () => `Find ${isOne ? elements[0] : elements.join(", ")} on your periodic table.`, strongHint: whyKind, because: whyKind, done: (s) => { s.on.push(box); },
  }, {
    title: "Name the solid", ask: "Follow the arrow on the flowchart. What type of solid is it?", tip: "",
    right: solid, options: SOLID_TYPES, hint: () => `There ${isOne ? "is 1 element" : "are 2 or more elements"}, and it is ${isOne ? "a " : ""}${kind.toLowerCase()}. Follow that arrow.`, strongHint: `${count} → ${kind.toLowerCase()} → ${solid}`,
    because: `${isOne ? `A ${kind.toLowerCase()}` : kind} makes ${/^[AI]/.test(solid) ? "an" : "a"} ${solid.toLowerCase()} solid.`, done: (s) => { s.on.push(solid); s.answer = solid; },
  }];
}

function startForcesGuided(index) {
  beginProblem(index);
  const list = (problem.all ? rankQuestions() : topic === "solids" ? solidQuestions() : forceQuestions())
    .map((question, i, { length }) => ({ ...question, slot: "answer", title: `Question ${i + 1} of ${length}: ${question.title}` }));
  replay = (answered) => {
    state = newForcesState();
    answered.forEach((question) => question.done(state));
    state.now = list[answered.length]?.box;
  };
  drawPage = (units, more, active) => drawForcesSheet(active);
  state = newForcesState();
  askQuestions(list);
}

/* ---------- Independent practice: 1 question for each problem ---------- */

function startForcesIndependent(index) {
  beginProblem(index);
  drawPage = () => {};
  state = newForcesState();
  misses = 0;
  setFeedback("");
  $("task").hidden = false;
  $("finish").hidden = true;
  $("step").textContent = "";
  $("work-area").replaceChildren();
  drawPicker();
  drawForcesSheet("answer");
  if (problem.solids) askSolids();
  else if (problem.all) askRank();
  else askForce();
}

function setAsk(ask, tip) {
  $("ask").textContent = ask;
  $("tip").textContent = tip;
  $("tip").hidden = !tip;
}

function finishForces(message, kind = "yes") {
  finishedProblems.add(current);
  setFeedback(message, kind);
  drawPicker();
  $("task").hidden = true;
  drawForcesSheet();
  drawFinish();
  $("finish-title").focus({ preventScroll: true });
  $("feedback").scrollIntoView({ block: "nearest" });
}

/* The first miss gets a hint, the second one gets more help, and then there is a Show me button. */
function missForces(hint, strongHint, showMe) {
  misses += 1;
  setFeedback(`Not yet. ${misses === 1 ? hint : strongHint}`, "hint", misses >= 3 ? showMe : undefined);
  $("feedback").scrollIntoView({ block: "nearest" });
}

function askForce() {
  const { isPolar, force, whyPolar: why, whyH } = problem;
  setAsk("Which IMF is present?", "Use your flowchart.");
  const because = `${why} It is ${isPolar ? "polar" : "nonpolar"}.${isPolar ? ` ${whyH}` : ""}`;
  const finish = (message, kind) => { state.answer = force.short; finishForces(message, kind); };
  const area = element("div", "answers");
  $("work-area").append(area);
  drawChoices(area, { right: force.name, options: forceNames, wide: true }, () => finish(`Yes! ${because}`), (choice) => {
    const saidPolar = choice !== forceNames[0];
    const hint = saidPolar !== isPolar ? "Start at the top of your flowchart. Is this molecule polar or nonpolar?" : "It is polar. Now check each H. Which atom is it bonded to?";
    missForces(hint, saidPolar !== isPolar ? `${why} It is ${isPolar ? "polar" : "nonpolar"}.` : whyH, () => finish(`The answer is ${force.name}. ${because}`, "shown"));
  });
}

/* Rows with a menu in each one. onMiss gets the number of the first wrong row. */
function menuForm(rows, onRight, onMiss) {
  const form = element("form", "match-form menu-form");
  const menus = rows.map(({ name, options }) => {
    const label = element("label", "match-row", name);
    const select = element("select");
    select.setAttribute("aria-label", name);
    select.append(...["", ...options].map((option) => element("option", "", option)));
    label.append(select);
    form.append(label);
    return select;
  });
  const check = element("button", "choice", "Check");
  check.type = "submit";
  form.append(check);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (menus.some((menu) => !menu.value)) { setFeedback("Pick an answer in every row.", "hint"); return; }
    const isWrong = menus.map((menu, i) => menu.value !== rows[i].right);
    menus.forEach((menu, i) => menu.classList.toggle("wrong", isWrong[i]));
    if (isWrong.includes(true)) onMiss(isWrong.indexOf(true), menus);
    else onRight();
  });
  $("work-area").append(form);
}

function askRank() {
  const { all, inOrder } = problem;
  setAsk("Pick a molecule for each place.", "Find the force in each one first.");
  const reason = (each) => `${each.formula}: ${each.whyPolar} It is ${each.isPolar ? "polar" : "nonpolar"}.${each.isPolar ? ` ${each.whyH}` : ""}`;
  const finish = (message, kind) => { state.known = all.map((each) => each.formula); finishForces(message, kind); };
  menuForm(PLACES.map((name, i) => ({ name, options: all.map((each) => each.formula), right: inOrder[i].formula })), () => finish("Yes! LDF is the weakest, DDI is in the middle, and H-B is the strongest."), (at, menus) => {
    const values = menus.map((menu) => menu.value);
    if (new Set(values).size < 3) { setFeedback("Use each molecule 1 time.", "hint"); return; }
    missForces("Weak to strong is LDF, DDI, H-B. Use your flowchart on each molecule.", reason(all.find((each) => each.formula === values[at])), () => finish(`The answer is ${problem.finalText}.`, "shown"));
  });
}

function askSolids() {
  const { solids } = problem;
  setAsk("Pick the type of solid for each one.", "Use your flowchart.");
  const finish = (message, kind) => {
    finishForces(message, kind);
    const table = element("div", "sheet sheet-solids");
    solids.forEach(({ formula, solid }) => table.append(...[formula, solid].map((text) => {
      const box = element("div", "sheet-cell");
      box.append(element("div", "sheet-body", text));
      return box;
    })));
    $("worksheet").replaceChildren(table);
  };
  menuForm(solids.map(({ formula, solid }) => ({ name: formula, options: SOLID_TYPES, right: solid })), () => finish("Yes! You got every one."), (at) => {
    const { formula, count, whyCount, whyKind } = solids[at];
    missForces(`Check ${formula}. How many elements are there? Is it a metal or a nonmetal?`, `Check ${formula}. ${whyCount} Follow “${count}.” ${whyKind}`, () => finish(`${solids.map((each) => `${each.formula}: ${each.solid}`).join("; ")}.`, "shown"));
  });
  $("worksheet").replaceChildren();
}

const PROBLEMS = SETS[document.body.dataset.set].map(forcesProblem);
