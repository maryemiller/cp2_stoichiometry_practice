/*
  Chapter 12 practice, guided and independent. The page looks like one row of the class practice table.
  The rules and drawings are in lewis.js.
*/
const kindOfPage = document.body.dataset.set.split("-")[0]; // "lewis", "geometry", "polarity" or "mixed"
const hasLewis = ["lewis", "mixed"].includes(kindOfPage);
const hasGeometry = ["geometry", "mixed"].includes(kindOfPage);
const hasPolarity = ["polarity", "mixed"].includes(kindOfPage);

const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
const POLAR = ["Nonpolar", "Polar"];
const polarName = (isPolar) => POLAR[Number(isPolar)];

function lewisProblem({ level, formula }) {
  const one = makeMolecule(formula);
  const answers = [
    ...(hasLewis ? [`${one.valence} valence electrons`] : []),
    ...(hasGeometry ? [shapeText(one.shape)] : []),
    ...(hasPolarity ? [polarName(one.isPolar)] : []),
  ];
  return {
    ...one, level,
    question: { lewis: `Draw the Lewis structure for ${formula}.`, geometry: `Find the molecular geometry of ${formula}.`, polarity: `Is ${formula} polar or nonpolar?`, mixed: `Fill in the table for ${formula}.` }[kindOfPage],
    finalText: `${formula}: ${answers.join("; ")}`,
  };
}

/* ---------- The practice table ---------- */

/* What is filled in so far. The Lewis structure is given on the geometry and polarity pages. */
const newSheet = () => ({ valence: undefined, drawing: hasLewis ? undefined : problem.drawing, b: undefined, lp: undefined, shape: undefined, isPolar: undefined, isShaped: !hasLewis, showsAll: false });

function drawSheet(active) {
  const { formula, isPair, structures } = problem;
  const table = element("div", `sheet sheet-${kindOfPage}`);
  const cell = (name, title, ...inside) => {
    const box = element("div", `sheet-cell cell-${name}${active === name ? " active" : ""}`);
    const body = element("div", "sheet-body");
    body.append(...inside);
    box.append(element("div", "sheet-title", title), body);
    table.append(box);
  };
  const blank = (value) => element("span", value === undefined ? "blank" : "filled", value === undefined ? (active ? "?" : "") : String(value));
  const line = (name, value) => {
    const row = element("div", "sheet-line", `${name} `);
    row.append(blank(value));
    return row;
  };
  cell("molecule", "Molecule", element("strong", "", formula));
  if (hasLewis) cell("valence", "Valence Electrons", blank(state.valence));
  cell("lewis", "Lewis Structure", state.drawing ? drawLewis(state.drawing, { isShaped: state.isShaped }) : blank());
  if (hasGeometry) {
    const sites = isPair ? [element("div", "sheet-line", "2 atoms")] : [line("B =", state.b), line("LP =", state.lp)];
    const name = element("div", "sheet-line", "Geometry:");
    name.append(element("br"), blank(state.shape?.name));
    cell("geometry", "Molecular Geometry", ...sites, name);
    cell("angle", "Bond Angle(s)", blank(state.shape?.angle));
  }
  if (hasPolarity) {
    const choice = (text, isPolar) => {
      const node = element("span", state.isPolar === isPolar ? "circled" : "", text);
      if (state.isPolar === isPolar) node.setAttribute("aria-label", `${polarName(isPolar)} is circled`);
      return node;
    };
    cell("polar", "Polar/ Nonpolar", choice("P", true), " or ", choice("NP", false));
  }
  const nodes = [table];
  if (state.showsAll && structures.length > 1) {
    const all = element("div", "structures");
    all.append(...structures.map((each) => drawLewis(each, { isShaped: state.isShaped, scale: 0.75 })));
    nodes.push(element("p", "structures-title", `Resonance: draw all ${structures.length}!`), all);
  }
  $("worksheet").replaceChildren(...nodes);
}

/* Bonds and lone pairs both hold 2. */
const COUNT_TIP = "Each bond is 2 electrons. Each lone pair is 2 electrons.";

/* ---------- Guided practice: Lewis structures ---------- */

const numbersNear = (right, others) => choices(String(right), [...others, right + 1, right - 1, right + 2, right + 3].filter((n) => n >= 0 && n !== right).map(String));

function valenceQuestions() {
  const { formula, atoms, elements, charge, isNegative, sum, valence } = problem;
  const list = elements.map((symbol) => ({
    title: "Count valence electrons", slot: "valence", ask: `How many valence electrons does ${symbol} have?`, tip: "Look at the column on your periodic table.",
    right: String(VALENCE[symbol]), options: numbersNear(VALENCE[symbol], [ELEMENT_LIST[symbol][1], 8 - VALENCE[symbol]]),
    hint: (choice) => (Number(choice) === ELEMENT_LIST[symbol][1] ? "That is the atomic number. Look at the number at the top of the column." : `Find ${symbol}. Go to the top of its column.`),
    strongHint: "For the tall columns, count 1, 2 on the left. Then skip the middle and count 3 to 8.",
    because: `${symbol} has ${plural(VALENCE[symbol], "valence electron")}.`, done: () => {},
  }));
  if (charge) {
    const [add, subtract] = [`Add ${plural(charge, "electron")}`, `Subtract ${plural(charge, "electron")}`];
    list.push({
      title: "Count valence electrons", slot: "valence", ask: `${formula} has a ${isNegative ? "negative" : "positive"} charge. What do we do?`, tip: "Cation: positive. Anion: negative.", wide: true,
      right: isNegative ? add : subtract, options: shuffle([add, subtract, "Nothing. The charge does not matter."]),
      hint: () => "Electrons are negative. More electrons make the charge more negative.", strongHint: isNegative ? "Negative charge → add electrons." : "Positive charge → subtract electrons.",
      because: isNegative ? "Negative charge → add electrons." : "Positive charge → subtract electrons.", done: () => {},
    });
  }
  list.push({
    title: "Count valence electrons", slot: "valence", ask: "How many valence electrons are there in all?", tip: `${sum} = ?`, type: "number", right: valence, text: String(valence), room: 0,
    hint: () => `Add every atom. There are ${atoms.length} atoms${charge ? `, and don't forget the charge` : ""}.`, strongHint: `Type ${sum} on your calculator.`,
    because: `${sum} = ${valence}`, done: (s) => { s.valence = valence; },
  });
  return list;
}

/* Why this atom goes in the center, by the 2 rules on the cheat sheet. */
function whyCenter() {
  const { center, outers, elements } = problem;
  const others = elements.filter((symbol) => symbol !== center && symbol !== "H");
  if (!others.length) return `H can never go in the center, so it is ${center}.`;
  if (others.some((symbol) => STEPS_FROM_F[symbol] === STEPS_FROM_F[center])) return `${center} and ${others[0]} are the same distance from F. There is only 1 ${center}, so it goes in the center.`;
  if (others.includes("F")) return `F is the most electronegative, so ${center} goes in the center.${outers.includes("H") ? " H can never go in the center." : ""}`;
  return `${center} is the farthest from F, so it is the least electronegative.${outers.includes("H") ? " H can never go in the center." : ""}`;
}

function centerQuestion() {
  const { center, elements } = problem;
  return {
    title: "Identify the central atom", slot: "lewis", ask: "Which atom goes in the center?", tip: "Least electronegative, but NOT hydrogen.",
    right: center, options: shuffle(elements),
    hint: (choice) => (choice === "H" ? "Hydrogen can never go in the center." : "Look at your periodic table. Which one is farther from F?"),
    strongHint: whyCenter, because: whyCenter(), done: (s) => { s.drawing = { ...problem.drawings[0], orders: problem.outers.map(() => 0), pairs: problem.outers.map(() => 0), centerPairs: 0 }; },
  };
}

function connectQuestion() {
  const { outers, center, isPair, atoms } = problem;
  const n = outers.length;
  return {
    title: "Connect atoms with bonds", slot: "lewis", ask: "How many bonds do we need to connect the atoms?", tip: isPair ? "There are only 2 atoms." : `Start with 1 bond from ${center} to each atom.`,
    right: String(n), options: numbersNear(n, [atoms.length, n * 2]),
    hint: () => (isPair ? "1 bond connects 2 atoms." : `Count the atoms around ${center}. Each one needs 1 bond.`), strongHint: isPair ? "Draw 1 line between them." : `There are ${n} atoms around ${center}.`,
    because: isPair ? "1 bond connects 2 atoms." : `${center} has ${n} atoms around it, so we draw ${n} bonds.`,
    done: (s) => { s.drawing = { ...problem.drawings[0], pairs: outers.map(() => 0), centerPairs: 0 }; },
  };
}

/* How many lone pairs does this atom need to finish its octet? */
function octetQuestion(symbol, isCenter) {
  const { center, outers, isPair, drawings: [first] } = problem;
  const right = isCenter ? first.centerPairs : first.pairs[outers.indexOf(symbol)];
  const bonds = isCenter ? outers.length : 1;
  const needed = electronsNeeded(symbol, bonds);
  const howMany = isCenter ? 1 : outers.filter((each) => each === symbol).length + (isPair && symbol === center ? 1 : 0);
  const rule = needed > 8 ? `${symbol} already has ${bonds} bonds, so it is full.` : { H: "H = 2, so H only needs its bond.", B: `B = 6. ${bonds} bonds is ${bonds * 2} electrons.` }[symbol]
    || `${symbol} needs 8. ${plural(bonds, "bond")} is ${bonds * 2} electrons${right ? `, so it needs ${8 - bonds * 2} more.` : ", so it is full."}`;
  return {
    title: "Complete octets with lone pairs", slot: "lewis", ask: `How many lone pairs does ${howMany > 1 ? "each " : ""}${symbol} need?`,
    tip: "An octet is 8 electrons. Exceptions: H = 2 and B = 6.",
    right: String(right), options: choices(String(right), [3, 0, 2, 1, 4].filter((n) => n !== right).map(String)),
    hint: () => `Count the electrons ${symbol} has now. Each bond is 2. Then add lone pairs until ${symbol} is full.`, strongHint: rule,
    because: rule,
    done: (s) => {
      s.drawing = {
        ...s.drawing, centerPairs: isCenter || (isPair && symbol === center) ? first.centerPairs : s.drawing.centerPairs,
        pairs: s.drawing.pairs.map((n, i) => (outers[i] === symbol && !isCenter ? first.pairs[i] : n)),
      };
    },
  };
}

const REDUCE = "Remove 2 lone pairs, then add a bond";
const MATCHES_NOW = "Nothing. It matches!";

/* Count what we drew, then reduce until it matches the valence electrons. */
function reduceQuestions() {
  const { drawings, valence, center, isPair, outers } = problem;
  const total = countDrawn(drawings[0]);
  return [{
    title: "Check the electrons", slot: "lewis", ask: "How many electrons are in our drawing?", tip: COUNT_TIP,
    right: String(total), options: numbersNear(total, [total - 2, total + 2, total + 4]),
    hint: () => "Count by 2. Count every line and every lone pair.", strongHint: `There are ${plural(sumOf(drawings[0].orders), "bond")} and ${plural(total / 2 - sumOf(drawings[0].orders), "lone pair")}.`,
    because: `Our drawing has ${total} electrons.`, done: () => {},
  }, ...drawings.map((drawing, step) => {
    const drawn = countDrawn(drawing);
    const isDone = drawn === valence;
    const next = drawings[step + 1];
    const to = next && outers[next.orders.findIndex((n, i) => n !== drawing.orders[i])];
    return {
      title: "Reduce valence electrons", slot: "lewis", ask: `Our drawing has ${drawn} electrons. We have ${valence} valence electrons. What do we do?`, tip: "The 2 numbers have to match.", wide: true,
      right: isDone ? MATCHES_NOW : REDUCE, options: shuffle([MATCHES_NOW, REDUCE, "Add another lone pair"]),
      hint: () => (isDone ? `Compare ${drawn} and ${valence}.` : `${drawn} is too many. We need to get down to ${valence}.`), strongHint: isDone ? "They are the same, so we can stop." : "Remove 2 lone pairs, then add a bond. That takes away 2 electrons.",
      because: isDone ? `${drawn} = ${valence}, so the drawing is finished.` : `Take 1 lone pair off ${isPair ? "each atom" : `${center} and 1 off ${to}`}. Then add a bond between them.`,
      done: (s) => { if (!isDone) s.drawing = next; },
    };
  })];
}

/* Only when a double bond could go in more than 1 place. */
function resonanceQuestion() {
  const { structures, center, outers } = problem;
  const n = structures.length;
  return {
    title: "Look for resonance", slot: "lewis", ask: "The double bond can move. How many structures are possible?", tip: "Resonance = multiple structures possible",
    right: String(n), options: shuffle(["1", "2", "3", "4"]),
    hint: () => `Which atoms could have the double bond to ${center}?`, strongHint: `Each ${outers.at(-1)} can take a turn with the double bond. There are ${n}.`,
    because: `The double bond can go to any of the ${n} ${outers.at(-1)} atoms. Draw ALL ${n}!`, done: (s) => { s.showsAll = true; },
  };
}

function lewisQuestions() {
  const { center, outers, isPair, structures, elements } = problem;
  const around = [...new Set(isPair ? elements : outers)];
  return [
    ...valenceQuestions(), ...(isPair ? [] : [centerQuestion()]), connectQuestion(),
    ...around.map((symbol) => octetQuestion(symbol, false)), ...(isPair ? [] : [octetQuestion(center, true)]),
    ...reduceQuestions(), ...(structures.length > 1 ? [resonanceQuestion()] : []),
  ];
}

/* ---------- Guided practice: geometry and polarity ---------- */

const allLonePairs = ({ centerPairs, pairs }) => centerPairs + sumOf(pairs);

/* The class chart, as buttons. The row for B is marked. */
function drawChart(area, onRight, onMiss) {
  const { b, shape } = problem;
  const chart = element("div", "chart");
  chart.append(element("span", "chart-head", ""), ...[0, 1, 2].map((n) => element("span", "chart-head", `LP = ${n}`)));
  [2, 3, 4, 5, 6].forEach((row) => {
    chart.append(element("span", `chart-head${row === b ? " now" : ""}`, `B = ${row}`));
    [0, 1, 2].forEach((column) => {
      const each = findShape(row, column);
      if (!each) {
        chart.append(element("span", "chart-empty"));
        return;
      }
      const button = element("button", "choice chart-shape");
      button.type = "button";
      button.setAttribute("aria-label", shapeText(each));
      button.append(drawShape(each, 0.4), element("span", "", each.name), element("span", "", each.angle));
      button.addEventListener("click", () => {
        if (each === shape) { onRight(); return; }
        chart.querySelectorAll(".wrong").forEach((other) => other.classList.remove("wrong"));
        button.classList.add("wrong");
        onMiss(shapeText(each));
      });
      chart.append(button);
    });
  });
  area.classList.add("wide");
  area.replaceChildren(chart);
}

function geometryQuestions() {
  const { b, lp, center, outers, drawing, shape, isPair } = problem;
  if (isPair) {
    return [{
      title: "Find the geometry", slot: "geometry", ask: "There are only 2 atoms. What is the geometry?", tip: "Think about how 2 atoms line up.",
      right: "Linear, 180°", options: choices("Linear, 180°", ["Bent, <120°", "Trigonal Planar, 120°", "Tetrahedral, 109°"]),
      hint: () => "Put 2 dots on your paper. What can you draw through them?", strongHint: "2 atoms are always in a line.", because: "2 atoms are in a line, so it is linear.",
      done: (s) => { s.shape = shape; s.isShaped = true; },
    }];
  }
  const bonds = sumOf(drawing.orders);
  return [{
    title: "Count bonding sites (B)", slot: "geometry", ask: `How many bonding sites are around ${center}?`, tip: "Any place a bond or a lone pair is on the center atom.",
    right: String(b), options: numbersNear(b, [...(bonds > outers.length ? [bonds + lp] : []), ...(lp ? [outers.length] : []), b + 1]),
    hint: (choice) => {
      if (bonds > outers.length && Number(choice) === bonds + lp) return "A double or triple bond is only 1 place, so it is 1 site.";
      if (lp && Number(choice) === outers.length) return `Those are the bonds. Count the lone ${lp === 1 ? "pair" : "pairs"} on ${center} too.`;
      return `Look only at ${center}. Count the places with a bond, then the lone pairs.`;
    },
    strongHint: `${center} has ${plural(outers.length, "place")} with a bond and ${plural(lp, "lone pair")}.`,
    because: `${outers.length} with a bond + ${plural(lp, "lone pair")} = ${b}.${bonds > outers.length ? " A double or triple bond is 1 site." : ""}`, done: (s) => { s.b = b; },
  }, {
    title: "Count non-bonding sites (LP)", slot: "geometry", ask: "How many lone pairs are on the center atom?", tip: `Only look at ${center}.`,
    right: String(lp), options: choices(String(lp), [allLonePairs(drawing), 0, 1, 2, 3].filter((n) => n !== lp).map(String)),
    hint: () => `Don't count lone pairs on the outside atoms. Only count the ones on ${center}.`, strongHint: lp ? `${center} has ${plural(lp, "lone pair")}.` : `${center} only has bonds.`,
    because: lp ? `${center} has ${plural(lp, "lone pair")}.` : `${center} has no lone pairs.`, done: (s) => { s.lp = lp; },
  }, {
    title: "Find the geometry", slot: "geometry", ask: `B = ${b} and LP = ${lp}. Tap the shape.`, tip: "Find the row for B. Then go across to LP.",
    right: shapeText(shape), draw: drawChart,
    hint: (choice) => (SHAPES.filter((each) => each.b === b).some((each) => shapeText(each) === choice) ? `You are in the right row. Now find LP = ${lp}.` : `Find the row for B = ${b}.`),
    strongHint: `Go to B = ${b}. Then go across to LP = ${lp}.`, because: `B = ${b} and LP = ${lp} is ${shape.name}, with ${shape.angle}.`,
    done: (s) => { s.shape = shape; s.isShaped = true; },
  }];
}

const isNonpolarBond = (a, b) => a === b || [a, b].sort().join("") === "CH";

function polarityQuestions() {
  const { center, outers, lp, isPair, isSame, isPolar, formula } = problem;
  const other = outers.find((symbol) => symbol !== "H") || "H";
  const nonpolar = isNonpolarBond(center, other);
  const [polarBond, nonpolarBond] = ["Polar bond (unequal pull)", "Nonpolar bond (equal pull)"];
  const bond = {
    title: "Look at the bond", slot: "polar", ask: `What kind of bond is ${center}–${other}?`, tip: "Equal pull: the same 2 atoms, or C–H.", wide: true,
    right: nonpolar ? nonpolarBond : polarBond, options: shuffle([polarBond, nonpolarBond]),
    hint: () => (center === other ? "Both atoms are the same." : nonpolar ? "C–H is on the nonpolar list." : `${center} and ${other} are different atoms.`), strongHint: nonpolar ? "The pull is equal." : "One atom pulls harder. Fluorine is the strongest.",
    because: center === other ? "The 2 atoms are the same, so the pull is equal." : nonpolar ? "C–H has an equal pull." : `${center} and ${other} are different, so the pull is unequal.`, done: () => {},
  };
  const last = {
    title: "Polar or nonpolar?", slot: "polar", ask: `Is ${formula} polar or nonpolar?`, tip: "A polar molecule “moves.” A nonpolar molecule is non-moving.",
    right: polarName(isPolar), options: ["Polar", "Nonpolar"],
    hint: () => (isPair ? "Look at the bond. Is the pull equal?" : "Likely polar if there are lone pairs on the center atom or different surrounding atoms."), strongHint: whyPolar(problem),
    because: `${whyPolar(problem)} It is ${polarName(isPolar).toLowerCase()}.`, done: (s) => { s.isPolar = isPolar; },
  };
  if (isPair) return [bond, last];
  return [bond, {
    title: "Look at the center atom", slot: "lewis", ask: `Are there any lone pairs on ${center}?`, tip: "Only look at the center atom.", right: lp ? "Yes" : "No", options: ["Yes", "No"],
    hint: () => `Lone pairs are 2 dots together. Look right next to ${center}.`, strongHint: lp ? `There ${lp === 1 ? "is 1 lone pair" : `are ${lp} lone pairs`} on ${center}.` : `${center} only has bonds.`,
    because: lp ? `${center} has ${plural(lp, "lone pair")}.` : `${center} has no lone pairs.`, done: () => {},
  }, {
    title: "Look at the surrounding atoms", slot: "lewis", ask: `Are the atoms around ${center} the same or different?`, tip: "Look at every atom around the center.", right: isSame ? "Same" : "Different", options: ["Same", "Different"],
    hint: () => `Read each letter around ${center}.`, strongHint: `The atoms are ${outers.join(", ")}.`, because: isSame ? `They are all ${outers[0]}.` : `There are ${[...new Set(outers)].join(" and ")} atoms.`, done: () => {},
  }, last];
}

function startLewisGuided(index) {
  beginProblem(index);
  replay = (answered) => {
    state = newSheet();
    answered.forEach((question) => question.done(state));
    if (answered.length === questions.length) state.showsAll = hasLewis;
  };
  drawPage = (units, more, active) => drawSheet(active);
  state = newSheet();
  const list = [...(hasLewis ? lewisQuestions() : []), ...(hasGeometry ? geometryQuestions() : []), ...(hasPolarity ? polarityQuestions() : [])];
  askQuestions(list.map((question, i) => ({ ...question, title: `Question ${i + 1} of ${list.length}: ${question.title}` })));
}

/* ---------- Independent practice ---------- */

let stages, stage;

function startLewisIndependent(index) {
  beginProblem(index);
  drawPage = () => {};
  state = newSheet();
  const { isPair, elements, structures } = problem;
  stages = [
    ...(hasLewis ? [askValence, ...(isPair || elements.length === 1 ? [] : [askCenter]), askDrawing, ...(structures.length > 1 || (problem.extra === 1 && !isPair) ? [askResonance] : [])] : []),
    ...(hasGeometry ? [askGeometry] : []),
    ...(hasPolarity ? [askPolar] : []),
    ...(kindOfPage === "polarity" ? [askWhy] : []),
  ];
  stage = 0;
  misses = 0;
  setFeedback("");
  drawStage();
}

function drawStage() {
  const isDone = stage === stages.length;
  drawPicker();
  $("task").hidden = isDone;
  $("finish").hidden = !isDone;
  $("work-area").replaceChildren();
  if (isDone) {
    state.showsAll = hasLewis;
    drawSheet();
    drawFinish();
    return;
  }
  $("step").textContent = stages.length > 1 ? `Part ${stage + 1} of ${stages.length}` : "";
  stages[stage]();
}

function heading(ask, tip, slot) {
  $("ask").textContent = ask;
  $("tip").textContent = tip;
  $("tip").hidden = !tip;
  drawSheet(slot);
}

function finishStage(change, message, kind = "yes") {
  Object.assign(state, change);
  stage += 1;
  misses = 0;
  if (stage === stages.length) finishedProblems.add(current);
  setFeedback(message, kind);
  drawStage();
  (stage === stages.length ? $("finish-title") : $("ask")).focus({ preventScroll: true });
  $("feedback").scrollIntoView({ block: "nearest" });
}

/* The first miss gets a hint, the second one gets more help, and then there is a Show me button. */
function missStage([hint, strongHint], change, answer) {
  misses += 1;
  setFeedback(`Not yet. ${misses === 1 ? hint : [...new Set([hint, strongHint])].join(" ")}`, "hint", misses >= 3 ? () => finishStage(change, answer, "shown") : undefined);
  $("feedback").scrollIntoView({ block: "nearest" });
}

/* A stage with answer buttons. */
function askChoices({ right, options, wide }, onRight, onMiss) {
  const area = element("div", "answers");
  $("work-area").append(area);
  drawChoices(area, { right, options, wide }, onRight, onMiss);
}

function askValence() {
  const { valence, sum, atoms, charge, isNegative } = problem;
  heading("How many valence electrons are there in all?", "Use your periodic table.", "valence");
  const change = { valence };
  const noCharge = valence + (isNegative ? -charge : charge);
  const flipped = noCharge + (isNegative ? -charge : charge);
  $("work-area").append(numberForm(valence, undefined, (typed) => {
    if (typed === valence) finishStage(change, `Yes! ${sum} = ${valence}`);
    else if (charge && typed === noCharge) missStage(["Don't forget the charge.", isNegative ? "Negative charge → add electrons." : "Positive charge → subtract electrons."], change, `${sum} = ${valence}`);
    else if (charge && typed === flipped) missStage(["Check what you did with the charge.", isNegative ? "Negative charge → add electrons." : "Positive charge → subtract electrons."], change, `${sum} = ${valence}`);
    else missStage([`Add the valence electrons for all ${atoms.length} atoms.`, `Add ${sum}.`], change, `${sum} = ${valence}`);
  }));
}

function askCenter() {
  const { center, elements } = problem;
  heading("Which atom goes in the center?", "", "lewis");
  const change = {};
  askChoices({ right: center, options: shuffle(elements) }, () => finishStage(change, `Yes! ${whyCenter()}`), (choice) => missStage(
    [choice === "H" ? "Hydrogen can never go in the center." : "Which one is the least electronegative?", whyCenter()], change, whyCenter(),
  ));
}

/* What to look at when the drawing is wrong. The second one says more. Nothing means it is right. */
function drawingHint(drawing) {
  const { center, outers, valence, isPair, extra } = problem;
  const { orders, pairs, centerPairs } = drawing;
  const total = countDrawn(drawing);
  const loose = orders.findIndex((n) => !n);
  if (loose >= 0) return [`Connect every atom with a bond.`, `Tap the space between ${center} and ${outers[loose]}.`];
  const all = [...outers.map((symbol, i) => [symbol, orders[i], pairs[i], 1]), [center, sumOf(orders), centerPairs, outers.length]];
  for (const [symbol, bonds, lone, around] of all) {
    const has = 2 * (bonds + lone);
    const needs = electronsNeeded(symbol, around);
    if (has !== needs) {
      if (symbol === "H") return ["Check H. It is an exception.", "H = 2, so H gets 1 bond and no lone pairs."];
      if (symbol === "B") return ["Check B. It is an exception.", `B = 6. It has ${has} electrons now.`];
      const more = has < needs && total >= valence ? " You used all of the electrons, so change a lone pair into another bond." : "";
      return [`Check ${symbol}. It has ${has} electrons around it.`, `${symbol} needs ${needs}. Count 2 for each bond and 2 for each lone pair.${more}`];
    }
  }
  if (total > valence) return [`Every atom is full, but count the electrons. You have ${total}. We need ${valence}.`, "Reduce: remove 2 lone pairs, then add a bond."];
  if (total < valence) return [`Count the electrons. You have ${total}. We need ${valence}.`, "There are too many bonds. Take 1 bond away, then add 2 lone pairs."];
  if (!isPair && extra === 2 && outers.length === 2 && !outers.includes("H") && orders[0] !== orders[1]) return ["So close! Every atom is full, but the bonds are not even.", `Give each ${outers[0]} a double bond.`];
  return undefined;
}

/* Tap between atoms to add bonds. Tap an atom to add lone pairs. */
function askDrawing() {
  const { center, outers, isPair } = problem;
  heading(isPair ? "Draw the Lewis structure." : "Finish the Lewis structure.", "Tap a dotted line to add bonds. Tap an atom to add lone pairs. Keep tapping to start over.", "lewis");
  const drawing = { center, outers, orders: outers.map(() => 0), pairs: outers.map(() => 0), centerPairs: 0 };
  const area = element("div", "builder");
  const board = element("div", "lewis-board");
  const { middle, spots, box } = layOut(drawing);
  board.style.width = `${(box.width * 1.4) / 16}rem`;
  const button = (className, [x, y], tap, name) => {
    const node = element("button", className);
    node.type = "button";
    node.style.left = `${((x - box.x) / box.width) * 100}%`;
    node.style.top = `${((y - box.y) / box.height) * 100}%`;
    node.setAttribute("aria-label", name());
    node.addEventListener("click", () => {
      tap();
      node.setAttribute("aria-label", name());
      board.firstChild.replaceWith(drawLewis(drawing));
    });
    return node;
  };
  board.append(
    drawLewis(drawing),
    ...spots.map((spot, i) => button("bond-button", [(middle[0] + spot[0]) / 2, (middle[1] + spot[1]) / 2], () => { drawing.orders[i] = (drawing.orders[i] + 1) % 4; }, () => `Bond from ${center} to ${outers[i]} number ${i + 1}: ${drawing.orders[i]}`)),
    button("atom-button", middle, () => { drawing.centerPairs = (drawing.centerPairs + 1) % 4; }, () => `${center}${isPair ? "" : " in the center"}: ${pairWords(drawing.centerPairs)}`),
    ...spots.map((spot, i) => button("atom-button", spot, () => { drawing.pairs[i] = (drawing.pairs[i] + 1) % 4; }, () => `${outers[i]} number ${i + 1}: ${pairWords(drawing.pairs[i])}`)),
  );
  const check = element("button", "button", "Check my drawing");
  check.type = "button";
  const answer = `Here is the drawing. It has ${problem.valence} electrons, and every atom is full.`;
  check.addEventListener("click", () => {
    const hint = drawingHint(drawing);
    if (hint) missStage(hint, { drawing: problem.drawing }, answer);
    else finishStage({ drawing }, `Yes! You used ${problem.valence} electrons, and every atom is full.`);
  });
  area.append(board, check);
  $("work-area").append(area);
}

function askResonance() {
  const { structures, center, outers } = problem;
  const n = structures.length;
  const why = n > 1 ? `The double bond can go to any of the ${n} ${outers.at(-1)} atoms. That is resonance.` : "The double bond can't move. H = 2, so H can't have a double bond.";
  heading("How many structures are possible?", "Can the double bond go in a different place?", "lewis");
  askChoices({ right: String(n), options: ["1", "2", "3", "4"] }, () => finishStage({ showsAll: true }, `Yes! ${why}`), () => missStage([`Which atoms could have a double bond to ${center}?`, why], { showsAll: true }, why));
}

function askGeometry() {
  const { b, lp, shape, isPair, center, outers, drawing } = problem;
  heading("Fill in the molecular geometry.", isPair ? "" : "B = bonding sites. LP = lone pairs on the center atom.", "geometry");
  const form = element("form", "match-form");
  const row = (name, control) => {
    const label = element("label", "match-row", name);
    control.setAttribute("aria-label", name);
    label.append(control);
    form.append(label);
    return control;
  };
  const number = () => {
    const input = element("input");
    input.type = "text";
    input.inputMode = "numeric";
    input.autocomplete = "off";
    return input;
  };
  const pick = (options) => {
    const select = element("select");
    select.append(...["", ...options].map((option) => element("option", "", option)));
    return select;
  };
  const sites = isPair ? [] : [row("B =", number()), row("LP =", number())];
  const name = row("Geometry:", pick([...new Set(SHAPES.map((each) => each.name))]));
  const angle = row("Bond angle(s):", pick([...new Set(SHAPES.map((each) => each.angle))]));
  const check = element("button", "choice", "Check");
  check.type = "submit";
  form.append(check);
  const change = { b, lp, shape, isShaped: true };
  const answer = `${isPair ? "2 atoms are in a line, so it" : `B = ${b} and LP = ${lp}, so it`} is ${shape.name}, ${shape.angle}.`;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const boxes = [...sites, name, angle];
    if (boxes.some((box) => !box.value.trim())) { setFeedback("Fill in every box.", "hint"); return; }
    const right = [...(isPair ? [] : [b, lp]), shape.name, shape.angle];
    const isWrong = boxes.map((box, i) => (typeof right[i] === "number" ? readNumber(box) !== right[i] : box.value !== right[i]));
    boxes.forEach((box, i) => box.classList.toggle("wrong", isWrong[i]));
    const first = boxes[isWrong.indexOf(true)];
    if (!first) { finishStage(change, `Yes! ${answer}`); return; }
    const places = `${center} has ${plural(outers.length, "place")} with a bond and ${plural(lp, "lone pair")}.`;
    if (first === name && isPair) missStage(["There are only 2 atoms. How do they line up?", "2 atoms are always in a line."], change, answer);
    else if (first === sites[0]) {
      const isDoubled = sumOf(drawing.orders) > outers.length;
      missStage([`Check B. Count each place on ${center} with a bond${lp ? " or a lone pair" : ""}.${isDoubled ? " A double or triple bond is 1 site." : ""}`, places], change, answer);
    } else if (first === sites[1]) missStage([`Check LP. Only count lone pairs on ${center}.`, places], change, answer);
    else if (first === name) missStage(["B and LP are right. Check the geometry on your chart.", `Find the row for ${plural(b, "bonding site")}. Go across to ${plural(lp, "non-bonding site")}.`], change, answer);
    else missStage(["Check the bond angle on your chart.", isPair ? "Linear is a straight line. That is 180°." : `${shape.name} with ${b} bonding sites is ${shape.angle}.`], change, answer);
  });
  $("work-area").append(form);
}

function askPolar() {
  const { formula, isPolar, isPair, center } = problem;
  heading(`Is ${formula} polar or nonpolar?`, "", "polar");
  const why = `${whyPolar(problem)} It is ${polarName(isPolar).toLowerCase()}.`;
  // The polarity page asks why next, so don't give it away.
  askChoices({ right: polarName(isPolar), options: ["Polar", "Nonpolar"] }, () => finishStage({ isPolar }, kindOfPage === "polarity" ? `Yes! It is ${polarName(isPolar).toLowerCase()}.` : `Yes! ${why}`), () => missStage(
    [isPair ? "Are the 2 atoms the same or different?" : `Look for lone pairs on ${center} or different surrounding atoms.`, whyPolar(problem)], { isPolar }, why,
  ));
}

function askWhy() {
  const { isPolar, isPair, isSame, lp } = problem;
  heading(`Why is it ${polarName(isPolar).toLowerCase()}?`, "", "lewis");
  const reasons = isPair ? ["The 2 atoms are the same: equal pull", "The 2 atoms are different: unequal pull", "There is a lone pair on the center atom"]
    : ["There is a lone pair on the center atom", "There are different surrounding atoms", "No lone pairs on the center atom, and the surrounding atoms are the same"];
  const right = isPair ? reasons[Number(isPolar)] : lp ? reasons[0] : isSame ? reasons[2] : reasons[1];
  askChoices({ right, options: shuffle(reasons), wide: true }, () => finishStage({}, `Yes! ${whyPolar(problem)}`), () => missStage(
    [isPair ? "There are only 2 atoms, so there is no center atom. Compare the 2 atoms." : "Look at the drawing. Check the center atom first. Then check the atoms around it.", whyPolar(problem)], {}, whyPolar(problem),
  ));
}

const PROBLEMS = SETS[document.body.dataset.set].map(lewisProblem);
