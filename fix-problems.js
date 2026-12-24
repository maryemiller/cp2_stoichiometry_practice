/*
  Problems for Fix the Mistake, by chapter. Each one is a function, so the numbers are new every time.

  question  The word problem.        notes  Lines under it, such as the equation and the pathway.
  steps     The work. Each has name, text and ok (why it is right). after is how it looks once the mistake is fixed.
            isNew is for a step the student left out.
            draw(isFixed) makes a picture to show in place of text (Chapters 12 and 14).
  wrong     Which step has the mistake (0 is the first).
  clue      The hint after two misses.
  fix       ask, right, others, hint and because
  answers   [wrong answer, right answer]
  temps     Chapter 14: the beginning and end temperatures.
*/

/* ---------- Fraction bars (Chapters 2, 8, 9 and 10) ---------- */

const barText = ([top, topUnit, bottom, bottomUnit], say = show) => `{${say(top)} ${topUnit}/${say(bottom)} ${bottomUnit}}`;
const upsideDown = ([top, topUnit, bottom, bottomUnit]) => [bottom, bottomUnit, top, topUnit];
const worked = (given, bars) => bars.reduce((x, [top, , bottom]) => (x * top) / bottom, given);

/* bars are right. mistake is [which bar, how it looks when it is wrong]. say writes the numbers, and sayAnswer writes the answer. */
function barProblem({ question, notes, given, givenUnit, bars, unit, mistake: [at, wrongBar], oks, clue, fix, say = show, sayAnswer = show }) {
  const write = (bar) => barText(bar, say);
  const wrongBars = bars.map((bar, i) => (i === at ? wrongBar : bar));
  return {
    question, notes, clue, wrong: at + 1,
    steps: [
      { name: "Given", text: `${show(given)} ${givenUnit}`, ok: "It matches the question." },
      ...wrongBars.map((bar, i) => ({
        name: `Fraction bar ${i + 1}`, text: write(bar), ok: oks[i], after: i === at ? write(bars[i]) : undefined,
      })),
    ],
    fix: { ask: `What should fraction bar ${at + 1} be?`, right: write(bars[at]), ...fix, others: fix.others.map(write) },
    answers: [worked(given, wrongBars), worked(given, bars)].map((n) => `${sayAnswer(n)} ${unit}`),
  };
}

/* Grams of one chemical to grams of another. type picks the mistake. */
function gramsToGrams(equation, from, to, low, high, type) {
  const count = coefficients(equation);
  const [a, b] = [molarMass(from), molarMass(to)];
  const given = pickNumber(low, high);
  const [gFrom, molFrom, molTo, gTo] = [`g ${from}`, `mol ${from}`, `mol ${to}`, `g ${to}`];
  const bars = [[1, molFrom, a, gFrom], [count[to], molTo, count[from], molFrom], [b, gTo, 1, molTo]];
  const ratioRule = `The equation has ${count[from]} ${from} and ${count[to]} ${to}.`;
  const zigzagFix = (i, start) => ({
    mistake: [i, upsideDown(bars[i])], clue: "Check that the units zigzag from the top to the bottom.",
    fix: {
      others: [[bars[i][2], bars[i][1], bars[i][0], bars[i][3]]],
      hint: `${start} is on the top before this. It goes on the bottom next. Then check which number goes with each unit.`,
      because: `Yes! ${start} zigzags from the top to the bottom.`,
    },
  });
  const massFix = (i, chemical, mass, n) => {
    const isLast = i === 2;
    return {
      mistake: [i, isLast ? [round(mass * n), gTo, 1, molTo] : [1, molFrom, round(mass * n), gFrom]],
      clue: "Check each molar mass with your periodic table.",
      fix: {
        others: [upsideDown(bars[i]), isLast ? [mass, gTo, n, molTo] : [n, molFrom, mass, gFrom]],
        hint: `Molar mass is for 1 mol. The big number in front of ${chemical} does not change it. Check that the units zigzag too.`,
        because: `Yes! The molar mass of ${chemical} is ${show(mass)}. The big number in front does not change it.`,
      },
    };
  };
  const kinds = {
    "first mass": () => massFix(0, from, a, count[from]),
    "last mass": () => massFix(2, to, b, count[to]),
    "swapped coefficients": () => ({
      mistake: [1, [count[from], molTo, count[to], molFrom]], clue: "Check the coefficients in the equation.",
      fix: { others: [[1, molTo, 1, molFrom], upsideDown(bars[1])], hint: `${ratioRule} Each number stays with its chemical.`, because: `Yes! ${ratioRule}` },
    }),
    "no coefficients": () => ({
      mistake: [1, [1, molTo, 1, molFrom]], clue: "Check the coefficients in the equation.",
      fix: { others: [[count[from], molTo, count[to], molFrom], upsideDown(bars[1])], hint: `${ratioRule} Each number stays with its chemical.`, because: `Yes! ${ratioRule}` },
    }),
    "upside down mass": () => zigzagFix(0, gFrom),
    "upside down ratio": () => zigzagFix(1, molFrom),
  };
  return barProblem({
    question: `How many g of ${to} can you make from ${show(given)} g of ${from}?`,
    notes: [equation, `Pathway: ${[gFrom, molFrom, molTo, gTo].join(" → ")}`],
    given, givenUnit: gFrom, bars, unit: gTo,
    oks: [`The molar mass of ${from} is ${show(a)}, and the units zigzag.`, "The numbers match the coefficients, and the units zigzag.", `The molar mass of ${to} is ${show(b)}, and the units zigzag.`],
    ...kinds[type](),
  });
}

/* Limiting reactants: the two amounts are right. The mistake comes after them. */
function limitingToFix(type) {
  const { product, reactants } = pickLimiting();
  const [less, more] = [...reactants].sort((a, b) => a.makes - b.makes);
  const amount = (n) => `${show(n)} g of ${product}`;
  const isLabels = type === "labels";
  const right = `LR: ${less.name}, EX: ${more.name}`;
  const compare = "The mistake comes after this. Compare the two amounts.";
  return {
    question: `${show(reactants[0].grams)} g of ${reactants[0].name} reacts with ${show(reactants[1].grams)} g of ${reactants[1].name}. Find the LR, the EX and the max amount of ${product}.`,
    notes: [pickLimiting.equations[product]],
    steps: [
      ...reactants.map(({ name, makes }) => ({ name: `${name} makes`, text: amount(makes), ok: compare })),
      { name: "LR and EX", text: isLabels ? `LR: ${more.name}, EX: ${less.name}` : right, after: isLabels ? right : undefined, ok: `${less.name} made less, so it is the LR.` },
      { name: `Max amount of ${product}`, text: amount(isLabels ? less.makes : more.makes), after: isLabels ? undefined : amount(less.makes), ok: "This is the smaller amount." },
    ],
    wrong: isLabels ? 2 : 3,
    clue: isLabels ? "The LR makes less. The EX makes extra." : "The max amount is the amount made by the LR.",
    fix: isLabels ? {
      ask: "Which of these made less?", right: less.name, others: [more.name],
      hint: `Compare ${show(less.makes)} and ${show(more.makes)}. Which one is smaller?`,
      because: `Yes! ${less.name} made less, so it is the LR. ${more.name} made extra, so it is the EX.`,
    } : {
      ask: "What is the amount made by the LR?", right: amount(less.makes), others: [amount(more.makes), amount(less.makes + more.makes)],
      hint: `The LR is ${less.name}. How much ${product} did ${less.name} make?`,
      because: `Yes! The LR made ${amount(less.makes)}. That is the max amount.`,
    },
    answers: isLabels
      ? [`The LR is ${more.name}`, `The LR is ${less.name}`]
      : [amount(more.makes), amount(less.makes)],
  };
}

/* ---------- Chapter 10 ---------- */

const METALS = { copper: 0.385, aluminum: 0.897, iron: 0.449, silver: 0.235, zinc: 0.388 };

/* Find Q for a metal that warms up. type: "backward" or "final only" */
function findEnergy(type) {
  const metal = pickOne(Object.keys(METALS));
  const [m, c] = [pickNumber(20, 60), METALS[metal]];
  const start = pickNumber(18, 26);
  const end = tidy(start + 5 * pickOne([10, 11, 12, 13, 14, 15]));
  const change = tidy(end - start);
  const isBackward = type === "backward";
  const wrongChange = isBackward ? -change : end;
  const line = (d) => `x = ${[m, c, d].map(show).join(" * ")}`;
  const right = `${show(end)} − ${show(start)} = ${degrees(change)}`;
  const backward = `${show(start)} − ${show(end)} = ${degrees(-change)}`;
  return {
    question: `How much energy is needed to warm up ${show(m)} g of ${metal} (specific heat capacity ${show(c)} J/g·°C) from ${degrees(start)} to ${degrees(end)}?`,
    notes: ["Q = m * c * ΔT"],
    steps: [
      { name: "m", text: `${show(m)} g`, ok: "m is mass, and g is the unit for mass." },
      { name: "c", text: `${show(c)} J/g·°C`, ok: "c has the longest unit." },
      { name: "ΔT", text: isBackward ? backward : degrees(end), after: right },
      { name: "Fill in", text: line(wrongChange), after: line(change) },
    ],
    wrong: 2, clue: "ΔT means the change in temperature.",
    fix: {
      ask: "What should ΔT be?", right, others: [isBackward ? `${show(end)} + ${show(start)} = ${degrees(tidy(end + start))}` : backward, degrees(start)],
      hint: "ΔT is the end minus the beginning.", because: "Yes! ΔT is the end minus the beginning.",
    },
    answers: [wrongChange, change].map((d) => `x = ${show(multiply([m, c, d]))} J`),
  };
}

/* Find m. type: "sign" (released energy without its negative) or "algebra" */
function findMass(type) {
  const metal = pickOne(Object.keys(METALS));
  const c = METALS[metal];
  const isSign = type === "sign";
  const low = pickNumber(18, 26);
  const size = 5 * pickOne([10, 11, 12, 13, 14, 15]);
  const [start, end] = isSign ? [tidy(low + size), low] : [low, tidy(low + size)];
  const change = tidy(end - start);
  const energy = pickNumber(500, 950);
  const Q = isSign ? -energy : energy;
  const attached = tidy(c * change);
  const mass = Q / attached;
  const fill = (q) => `${show(q)} = x * ${show(c)} * ${show(change)}`;
  const divide = (q) => `x = {${show(q)}/${show(attached)}}`;
  const wrongLast = isSign ? divide(energy) : `x = ${show(energy)} * ${show(attached)}`;
  return {
    question: `What mass of ${metal} (specific heat capacity ${show(c)} J/g·°C) ${isSign ? "releases" : "absorbs"} ${show(energy)} J of energy when it ${isSign ? "cools" : "warms up"} from ${degrees(start)} to ${degrees(end)}?`,
    notes: ["Q = m * c * ΔT"],
    steps: [
      { name: "Q", text: `${show(energy)} J`, after: isSign ? `${show(-energy)} J` : undefined, ok: "Absorbed means positive." },
      { name: "ΔT", text: `${show(end)} − ${show(start)} = ${degrees(change)}`, ok: "It is the end minus the beginning." },
      { name: "Fill in", text: fill(energy), after: isSign ? fill(Q) : undefined, ok: "Each number is in the right place." },
      { name: "Solve for x", text: wrongLast, after: divide(Q) },
    ],
    wrong: isSign ? 0 : 3,
    clue: isSign ? "Is energy released or absorbed?" : `The number attached to the x is ${show(attached)}.`,
    fix: isSign ? {
      ask: "What should Q be?", right: `${show(-energy)} J`, others: [`${show(energy)} J`, `${show(change)} J`],
      hint: "The problem says releases. Released means negative.", because: "Yes! Released means negative.",
    } : {
      ask: `${show(energy)} = x * ${show(attached)}. How do we solve for x?`,
      right: `Divide by ${show(attached)}`, others: [`Subtract ${show(attached)}`, `Divide by ${show(energy)}`],
      hint: "Divide by the number attached to the x.", because: "Yes! Divide by the number attached to the x.",
    },
    answers: [`x = ${show(isSign ? -mass : energy * attached)} g`, `x = ${show(mass)} g`],
  };
}

/* Grams to mol to energy. type: "sign", "moles" or "upside down" */
function enthalpyToFix(type) {
  const [chemical, moles, size, direction, verb] = {
    sign: ["C₃H₈", 1, 2220, "released", "burns"], moles: ["Mg", 2, 1204, "released", "burns"], "upside down": ["CaCO₃", 1, 178, "absorbed", "breaks down"],
  }[type];
  const isReleased = direction === "released";
  const amount = isReleased ? -size : size;
  const rule = isReleased ? "Released means negative." : "Absorbed means positive.";
  const mass = molarMass(chemical);
  const given = pickNumber(20, 80);
  const [g, mol] = [`g ${chemical}`, `mol ${chemical}`];
  const bars = [[1, mol, mass, g], [amount, "kJ", moles, mol]];
  const story = `The problem says ${moles} mol and ${show(size)} kJ ${direction}. ${rule}`;
  const kinds = {
    sign: {
      mistake: [1, [size, "kJ", moles, mol]], clue: "Is energy released or absorbed?",
      fix: { others: [[size, "kJ", moles, mol], [moles, mol, amount, "kJ"]], hint: `${rule} Check that the units zigzag too.`, because: `Yes! ${rule}` },
    },
    moles: {
      mistake: [1, [amount, "kJ", 1, mol]], clue: `How many mol of ${chemical} are in the first sentence?`,
      fix: { others: [[size, "kJ", moles, mol], [amount, "kJ", mass, mol]], hint: story, because: `Yes! The first sentence says ${moles} mol of ${chemical}.` },
    },
    "upside down": {
      mistake: [0, [mass, g, 1, mol]], clue: "Check that the units zigzag from the top to the bottom.",
      fix: { others: [[mass, mol, 1, g]], hint: `${g} is on the top before this. It goes on the bottom next. Molar mass goes with g.`, because: `Yes! ${g} zigzags from the top to the bottom.` },
    },
  };
  return barProblem({
    question: `When ${moles} mol of ${chemical} ${verb}, ${show(size)} kJ is ${direction}. How many kJ are ${direction} when ${show(given)} g of ${chemical} ${verb}?`,
    notes: [`Pathway: ${g} → ${mol} → kJ`],
    given, givenUnit: g, bars, unit: "kJ",
    oks: [`The molar mass of ${chemical} is ${show(mass)}, and the units zigzag.`, `The problem says ${show(size)} kJ is ${direction}. ${rule}`],
    ...kinds[type],
  });
}

/* ---------- Chapter 14 ---------- */

/* at: the line segment with the mistake. type: "constant", "change", "equation" or "count" */
function heatingToFix(temps, at, type) {
  const mass = pickNumber(25, 95);
  const { segments, start, end, total } = prepareHeating({ mass, temps });
  const target = segments.find(({ n }) => n === at);
  const { from, to, isSlanted, constant, change } = target;
  const all = segments.map(({ n }) => n);
  const line = (slanted, numbers) => `${slanted ? "m * c * ΔT" : "m * ΔH"} = ${numbers.map(show).join(" * ")}`;
  const takeAway = (a, b) => `${show(a)} − ${b < 0 ? `(${show(b)})` : show(b)} = ${degrees(tidy(a - b))}`;
  let numbers = target.numbers;
  let wrongSlanted = isSlanted;
  let clue, fix;

  if (type === "constant") {
    const mixedUp = isSlanted ? (at === 3 ? 2.06 : 4.184) : at === 2 ? 2260 : 334;
    numbers = isSlanted ? [mass, mixedUp, change] : [mass, mixedUp];
    const choice = isSlanted ? heatChoice : enthalpyChoice;
    clue = isSlanted ? "Check c. Pick it based on the state of matter." : "Check ΔH. Pick it based on the temperature.";
    fix = {
      ask: `What is ${isSlanted ? "c" : "ΔH"} for line segment ${at}?`, right: choice(at), others: (isSlanted ? SLANTED : [2, 4]).filter((n) => n !== at).map(choice),
      hint: isSlanted ? `Find line segment ${at} on the graph. Is the water a solid, a liquid, or a gas?` : `Find line segment ${at} on the graph. What temperature is it?`,
      because: isSlanted ? `Yes! The water is a ${SEGMENTS[at].state.toLowerCase()}.` : `Yes! Line segment ${at} is at ${SEGMENTS[at].at}°C.`,
    };
  } else if (type === "change") {
    // The student used the whole trip, or forgot to subtract 100.
    const whole = at === 5 ? [end, 0] : [end, start];
    numbers = [mass, constant, tidy(whole[0] - whole[1])];
    clue = "Check ΔT for each slanted line segment.";
    fix = {
      ask: `What is ΔT for line segment ${at}?`, right: takeAway(to, from), others: [takeAway(from, to), takeAway(...whole)],
      hint: `Look only at line segment ${at}. It starts at ${degrees(from)} and ends at ${degrees(to)}.`,
      because: `Yes! Line segment ${at} goes from ${degrees(from)} to ${degrees(to)}.`,
    };
  } else if (type === "equation") {
    wrongSlanted = true;
    numbers = [mass, 4.184, 100];
    clue = "Look for the flat line segments on the graph.";
    fix = {
      ask: `Which equation goes with line segment ${at}?`, right: "Q = m * ΔH", others: ["Q = m * c * ΔT"],
      hint: `Find line segment ${at} on the graph. Is it slanted or flat?`, because: `Yes! Line segment ${at} is flat, so use Q = m * ΔH.`,
    };
  } else {
    const say = (list) => `${list.length}: line segments ${listed(list)}`;
    clue = "Count the line segments on the graph again.";
    fix = {
      ask: "How many line segments do you need?", right: say(all), others: [say(all.filter((n) => n !== at)), say(all.slice(0, 2))],
      hint: "Count the slanted ones and the flat ones.", because: `Yes! You need line segment ${at} too. It is flat, but it still uses energy.`,
    };
  }
  const isCount = type === "count";
  const wrongTotal = isCount ? total - target.q : total - target.q + multiply(numbers);
  return {
    question: `How much energy is needed to heat ${show(mass)} g of water from ${degrees(start)} to ${degrees(end)}?`,
    temps,
    steps: [
      { name: "Line segments", text: listed(isCount ? all.filter((n) => n !== at) : all), after: isCount ? listed(all) : undefined, ok: "These are the line segments we need." },
      ...segments.map((segment) => {
        const text = line(segment.isSlanted, segment.numbers);
        const isTarget = segment.n === at;
        return {
          name: segment.name, text: isTarget && !isCount ? line(wrongSlanted, numbers) : text, after: isTarget ? text : undefined, isNew: isTarget && isCount,
          ok: segment.isSlanted ? "The equation, c and ΔT are right." : "The equation and ΔH are right.",
        };
      }),
    ],
    wrong: isCount ? 0 : all.indexOf(at) + 1, clue, fix,
    answers: [wrongTotal, total].map((n) => `${show(cents(n))} J`),
  };
}

const coldStart = () => -pickNumber(15, 45);
const warmStart = () => pickNumber(25, 45);
const warmEnd = () => pickNumber(55, 85);
const hotEnd = () => pickNumber(125, 165);

/* ---------- Chapter 2 ---------- */

/* 3 significant figures, the way Chapter 2 answers are rounded. */
function threeFigures(n) {
  if (n >= 0.001 && n < 1e6) return n < 100 ? n.toPrecision(3) : String(Number(n.toPrecision(3)));
  const [front, power] = n.toExponential(2).split("e");
  return `${front} × 10${raise(Number(power))}`;
}

/*
  Converts along a path. facts has one conversion factor for each fraction bar, such as { in: 12, ft: 1 }.
  type: "upside down", "wrong units" (the numbers trade places) or a wrong factor such as { lb: 1, oz: 12 }
*/
function convert(path, facts, at, type, { low = 11, high = 90, isMetric = false } = {}) {
  const given = pickNumber(low, high);
  const bars = facts.map((fact, i) => [fact[path[i + 1]], path[i + 1], fact[path[i]], path[i]]);
  const [top, topUnit, bottom, bottomUnit] = bars[at];
  const tradedNumbers = [bottom, topUnit, top, bottomUnit];
  const say = (n) => (isMetric && n !== 1 ? `10${raise(Math.round(Math.log10(n)))}` : show(n));
  const fact = Object.entries(facts[at]).sort(([, a], [, b]) => (isMetric ? (b === 1) - (a === 1) : b - a)).map(([unit, n]) => `${say(n)} ${unit}`).join(" = ");
  const isFlip = type === "upside down";
  const isTrade = type === "wrong units";
  const wrongBar = isFlip ? upsideDown(bars[at]) : isTrade ? tradedNumbers : [type[topUnit], topUnit, type[bottomUnit], bottomUnit];
  const rule = isMetric ? "1 goes with the prefix. 10ˣ goes with the base." : `Your map says ${fact}.`;
  return barProblem({
    question: `Convert ${show(given)} ${path[0]} to ${path.at(-1)}.`,
    notes: [`Pathway: ${path.join(" → ")}`],
    given, givenUnit: path[0], bars, unit: path.at(-1), say, sayAnswer: threeFigures,
    oks: bars.map(() => "The numbers match your map, and the units zigzag."),
    mistake: [at, wrongBar],
    clue: isFlip ? "Check that the units zigzag from the top to the bottom." : isTrade ? `Check which number goes with each unit.${isMetric ? ` ${rule}` : ""}` : "Check each conversion factor with your map.",
    fix: {
      others: isFlip ? [tradedNumbers] : [isTrade ? upsideDown(bars[at]) : tradedNumbers, wrongBar],
      hint: isFlip ? `${bottomUnit} is on the top before this. It goes on the bottom next. ${rule}` : `${rule} Check that the units zigzag too.`,
      because: isFlip ? `Yes! ${bottomUnit} zigzags from the top to the bottom.` : `Yes! ${fact}.`,
    },
  });
}

const metric = { isMetric: true };

/* ---------- Chapter 6 ---------- */

/* The counts on each side, such as [{ N: 2, H: 6 }, { N: 2, H: 6 }]. coefs has one number for each formula. */
function countSides(equation, coefs) {
  const ions = ionsInEquation(equation);
  let i = 0;
  return equation.split(" → ").map((side) => side.split(" + ").reduce((counts, chemical) => {
    const coefficient = coefs[i++];
    countUnits(chemical, ions).forEach(([unit, n]) => { counts[unit] = (counts[unit] || 0) + n * coefficient; });
    return counts;
  }, {}));
}

const withCoefficient = (n, chemical) => (n > 1 ? `${n}\u00A0${chemical}` : chemical);

function writeEquation(equation, coefs) {
  let i = 0;
  return equation.split(" → ").map((side) => side.split(" + ").map((chemical) => withCoefficient(coefs[i++], chemical)).join(" + ")).join(" → ");
}

const listCounts = (counts) => Object.entries(counts).map(([e, n]) => `${e}\u00A0=\u00A0${n}`).join(", ");
const listBoth = ([left, right]) => `Left: ${listCounts(left)}\nRight: ${listCounts(Object.fromEntries(Object.keys(left).map((e) => [e, right[e]])))}`;

/* Each formula is a step. One of them is wrong. looks is how the wrong formula is written. */
function balanceToFix(equation, answer, at, wrongCoefficient, looks) {
  const formulas = equation.split(/ [+→] /);
  const coefs = answer.map((n, i) => (i === at ? wrongCoefficient : n));
  const written = formulas.map((chemical, i) => (looks && i === at ? looks : chemical));
  const leftSize = equation.split(" → ")[0].split(" + ").length;
  const wrongEquation = `${written.slice(0, leftSize).join(" + ")} → ${written.slice(leftSize).join(" + ")}`;
  const wrongCounts = countSides(wrongEquation, coefs);
  const rightCounts = countSides(equation, answer);
  const off = lastHandO(Object.keys(wrongCounts[0])).filter((unit) => wrongCounts[0][unit] !== wrongCounts[1][unit]);
  const chemical = formulas[at];
  const right = withCoefficient(answer[at], chemical);
  const extra = [1, 2, 3, 4, 5, 6].filter((n) => n !== answer[at] && n !== wrongCoefficient);
  const inIt = countUnits(chemical, ionsInEquation(equation)).map(([unit]) => unit);
  const mine = off.find((unit) => inIt.includes(unit)) || off[0];
  return {
    question: `Balance this equation: ${equation}`,
    steps: [
      ...formulas.map((_, i) => ({
        name: i < leftSize ? "Left side" : "Right side", text: withCoefficient(coefs[i], written[i]), after: i === at ? right : undefined,
        ok: looks ? "The small numbers match the equation in the question. Check the other formulas." : `Look at the counts. ${off.join(" and ")} ${off.length > 1 ? "do" : "does"} not match.`,
      })),
      { name: "Counts", text: listBoth(wrongCounts), after: listBoth(rightCounts) },
    ],
    wrong: at,
    clue: looks ? "Look at the small numbers. Do they match the equation in the question?" : "Only one coefficient is wrong. Try changing one at a time and count again.",
    fix: looks ? {
      ask: `The equation has ${chemical}. What should this say?`, right, others: [looks, chemical],
      hint: "Never change the small numbers. Add a big number in front, then count again.",
      because: "Yes! Only add coefficients in front. Never change the small numbers.",
    } : {
      ask: `What should go here for ${chemical}?`, right, others: shuffle(extra).slice(0, 1).concat(wrongCoefficient).map((n) => withCoefficient(n, chemical)),
      hint: `Count ${mine}. The left side and the right side must be equal.`,
      because: `Yes! Now ${mine} = ${rightCounts[0][mine]} on both sides.`,
    },
    answers: ["The counts are not equal", writeEquation(equation, answer)],
  };
}

/* Counting something like 3 Ca(OH)₂. forgot: "outside" (the small number after the ( )) or "coefficient" */
function countToFix(coefficient, chemical, unit, forgot) {
  const all = countUnits(chemical);
  const isIon = POLYATOMIC.includes(unit);
  const work = (e) => {
    const { small, outside } = unitParts(chemical).find((part) => part.unit === e);
    return { small, outside, numbers: [coefficient, outside, small].filter((n) => n > 1) };
  };
  const { small, outside, numbers } = work(unit);
  const right = coefficient * outside * small;
  const wrong = forgot === "outside" ? coefficient * small : outside * small;
  const list = (count) => (keepsIonsTogether
    ? all.map(([e, n]) => `${e} = ${e === unit ? count : n * coefficient}`).join(", ")
    : `${countAtoms(chemical) * coefficient - right + count} atoms in all`);
  const say = (n) => `${unit} = ${n}`;
  return {
    question: `Count the atoms${keepsIonsTogether ? " and polyatomic ions" : ""} in ${coefficient} ${chemical}.`,
    steps: all.map(([e, n]) => ({
      name: `Count ${e}`, text: `${e} = ${e === unit ? wrong : n * coefficient}`, after: e === unit ? say(right) : undefined,
      ok: `${e} = ${work(e).numbers.length > 1 ? `${work(e).numbers.join(" × ")} = ` : ""}${n * coefficient}.`,
    })),
    wrong: all.findIndex(([e]) => e === unit),
    clue: forgot === "outside" ? "Look at the small number outside the ( ). It multiplies everything inside." : "The big number in front multiplies everything.",
    fix: {
      ask: `How many ${unit}${isIon ? "" : " atoms"} are in ${coefficient} ${chemical}?`, right: say(right),
      others: [...new Set([wrong, right + coefficient, coefficient + outside + small])].filter((n) => n !== right).slice(0, 2).map(say),
      hint: isIon
        ? `Multiply the big number in front and the small number outside the ( ). No small number means 1.`
        : "Multiply the big number in front, the small number outside the ( ), and the small number after the element.",
      because: `Yes! ${numbers.join(" × ")} = ${right}.`,
    },
    answers: [list(wrong), list(right)],
  };
}

/* Balanced, but the coefficients can be simplified. */
function simplifyToFix(equation, answer) {
  const twice = answer.map((n) => n * 2);
  const front = twice.join(", ");
  const counts = [...new Set(Object.values(countSides(equation, twice)[0]))];
  return {
    question: `Balance this equation: ${equation}`,
    steps: [
      { name: "Coefficients", text: writeEquation(equation, twice), after: writeEquation(equation, answer), ok: "The counts are equal." },
      { name: "Check 1", text: `Are the counts equal? Yes.\n${listBoth(countSides(equation, twice))}`, after: `Are the counts equal? Yes.\n${listBoth(countSides(equation, answer))}`, ok: "The counts are equal on both sides." },
      { name: "Check 2", text: "Can you simplify the coefficients? No", after: "Can you simplify the coefficients? Not anymore" },
    ],
    wrong: 2, clue: "Look at the coefficients in front. Is there a number that divides all of them?",
    fix: {
      ask: "Can you simplify the coefficients?", right: "Yes, divide them all by 2", others: ["No, they are simplified", `Yes, divide the counts ${counts.join(", ").replace(/, (\d+)$/, " and $1")} by 2`],
      hint: `Counts are not coefficients. The coefficients are the big numbers in front: ${front}. Is there a number that divides all of them?`, because: `Yes! ${front} are all even, so divide them all by 2.`,
    },
    answers: [writeEquation(equation, twice), writeEquation(equation, answer)],
  };
}

/* [coefficient, chemical, what was counted wrong] */
const COUNT_FORGOT_OUTSIDE = {
  together: [[2, "Al(NO₃)₃", "NO₃"], [3, "Ca(OH)₂", "OH"], [2, "Mg(NO₃)₂", "NO₃"], [3, "(NH₄)₂CO₃", "NH₄"]],
  separate: [[2, "Al(NO₃)₃", "N"], [3, "Ca(OH)₂", "H"], [2, "Mg(NO₃)₂", "O"], [3, "(NH₄)₂CO₃", "N"]],
};
const COUNT_FORGOT_FRONT = {
  together: [[3, "H₂SO₄", "H"], [2, "Na₂CO₃", "Na"], [4, "Ca(NO₃)₂", "NO₃"], [2, "K₃PO₄", "K"]],
  separate: [[3, "H₂SO₄", "O"], [2, "Na₂CO₃", "Na"], [4, "Ca(NO₃)₂", "N"], [2, "K₃PO₄", "O"]],
};
const pickCount = (list) => pickOne(list[keepsIonsTogether ? "together" : "separate"]);

/* ---------- Chapter 8 ---------- */

const AVOGADRO = 6.02e23;

/*
  Along the Chapter 8 map: g, mol, mc, atoms. at is the fraction bar with the mistake.
  type: "upside down", "wrong units" (the numbers trade places), "outside" (forgot the small number outside
  the ( )), "atomic number", or "count" (counted the atoms wrong)
*/
function molesToFix(chemical, path, at, type) {
  const mass = molarMass(chemical);
  const inOne = countAtoms(chemical);
  const factors = { g: [mass, 1], mc: [AVOGADRO, 1], atoms: [inOne, 1] }; // [with this unit, with the other one]
  const names = path.map((unit) => `${unit} ${chemical}`);
  const bars = path.slice(1).map((to, i) => {
    const from = path[i];
    const big = [to, from].includes("g") ? "g" : [to, from].includes("atoms") ? "atoms" : "mc";
    const [own, other] = factors[big];
    return [to === big ? own : other, names[i + 1], from === big ? own : other, names[i]];
  });
  const [top, topUnit, bottom, bottomUnit] = bars[at];
  const traded = [bottom, topUnit, top, bottomUnit];
  const used = [path[at], path[at + 1]];
  const rule = used.includes("g") ? `The molar mass of ${chemical} is ${show(mass)}. Molar mass goes with g.`
    : used.includes("atoms") ? `Count the atoms in 1 molecule: ${atoms(chemical).map(([e]) => countingWork(chemical, e)).join(", ")}.`
      : "Avogadro's number goes with mc.";
  const swapNumber = (right, wrong) => [top === right ? wrong : top, topUnit, bottom === right ? wrong : bottom, bottomUnit];
  const parts = formulaParts(chemical);
  const kinds = {
    "upside down": [upsideDown(bars[at]), "Check that the units zigzag from the top to the bottom."],
    "wrong units": [traded, "Check which number goes with each unit."],
    outside: [swapNumber(mass, round(parts.reduce((sum, { element: e, small }) => sum + small * ELEMENTS[e][1], 0))), "Check the molar mass. Look at the small number outside the ( )."],
    "atomic number": [swapNumber(mass, atoms(chemical).reduce((sum, [e, n]) => sum + n * ELEMENTS[e][0], 0)), "Check the molar mass with your periodic table. The mass has decimals."],
    count: [swapNumber(inOne, parts.reduce((sum, { small }) => sum + small, 0)), "Count the atoms in 1 molecule again. Look at the small number outside the ( )."],
  };
  const [wrongBar, clue] = kinds[type];
  const isFlip = type === "upside down";
  const given = path[0] === "mc" ? tidy(pickNumber(1.1, 9.8, 2) * 1e23) : path[0] === "g" ? pickNumber(20, 95) : pickNumber(1.2, 8, 2);
  return barProblem({
    question: `How many ${path.at(-1)} are in ${show(given)} ${path[0]} of ${chemical}?`,
    notes: [`Pathway: ${names.join(" → ")}`],
    given, givenUnit: names[0], bars, unit: names.at(-1),
    sayAnswer: (n) => (n < 0.001 ? threeFigures(n) : show(n)),
    oks: path.slice(1).map(() => "The numbers go with the right units, and the units zigzag."),
    mistake: [at, wrongBar], clue,
    fix: {
      others: isFlip ? [traded] : [wrongBar, type === "wrong units" ? upsideDown(bars[at]) : traded],
      hint: `${isFlip ? `${bottomUnit} is on the top before this. It goes on the bottom next. ` : ""}${rule}${isFlip ? "" : " Check that the units zigzag too."}`,
      because: isFlip ? `Yes! ${bottomUnit} zigzags from the top to the bottom.` : `Yes! ${rule}`,
    },
  });
}

/* ---------- Chapter 11 ---------- */

const holdsText = ([section, n]) => (n === holds(section) ? `${section} is full with ${n} electrons.` : `The last ${n === 1 ? "electron goes" : `${n} electrons go`} in ${section}.`);

/* Orbital notation. type: "pair" (paired too soon) or "spin" (both arrows up) */
function orbitalToFix(symbol, type) {
  const [name, count] = ELEMENT_LIST[symbol];
  const parts = electronParts(symbol);
  const right = parts.map(([section, n]) => shareBoxes(section, n));
  const at = parts.length - 1;
  const n = parts[at][1];
  const early = right[at].map((_, i) => Math.min(2, Math.max(0, n - i * 2)));
  const spin = right[at].map((box) => (box === 2 ? "↑↑" : box));
  const [wrongBoxes, other] = type === "pair" ? [early, spin] : [spin, early];
  const rule = type === "pair" ? "Share before we pair." : "Two arrows in one box spin in opposite directions.";
  const answer = writeBoxes(right[at]);
  return {
    question: `Fill in the orbital notation for ${name} (${symbol}).`, notes: [`${capital(name)} has ${count} electrons.`],
    steps: parts.map((part, i) => ({
      name: part[0], text: writeBoxes(i === at ? wrongBoxes : right[i]), after: i === at ? answer : undefined, ok: holdsText(part),
    })),
    wrong: at, clue: type === "pair" ? "Look for a box with 2 arrows next to an empty box." : "Look at which way the arrows point.",
    fix: {
      ask: `What should ${parts[at][0]} look like?`, right: answer,
      others: [...new Set([writeBoxes(other), writeBoxes(shareBoxes(parts[at][0], n - 1)), writeBoxes(shareBoxes(parts[at][0], n + 1))])].filter((text) => text !== answer && text !== writeBoxes(wrongBoxes)),
      hint: `Count ${n} arrows. ${type === "pair" ? "Each box gets 1 arrow first." : "One arrow goes up and one goes down."}`, because: `Yes! ${rule}`,
    },
    answers: [wrongBoxes, right[at]].map((boxes) => `${parts[at][0]} is ${writeBoxes(boxes)}`),
  };
}

/* Electron configurations. at is the wrong part, and wrongPart is how the student wrote it. */
function configurationToFix(symbol, at, wrongPart, { others, hint, because, clue, gas }) {
  const [name, count] = ELEMENT_LIST[symbol];
  const parts = partsAfter(symbol, gas);
  const start = gas ? [{ name: "Noble gas", text: `[${gas}]`, ok: `${gas} is at the end of the row above ${symbol}.` }] : [];
  const wrongParts = parts.map((part, i) => (i === at ? wrongPart : part));
  const right = writePart(parts[at]);
  return {
    question: `Write the ${gas ? "noble gas notation" : "full electron configuration"} for ${name} (${symbol}).`, notes: [`${capital(name)} has ${count} electrons.`],
    steps: [...start, ...parts.map((part, i) => ({
      name: `Part ${i + 1}`, text: writePart(wrongParts[i]), after: i === at ? right : undefined, ok: holdsText(part),
    }))],
    wrong: at + start.length, clue,
    fix: { ask: `What should part ${at + 1} be?`, right, others: others.map(writePart), hint, because: `Yes! ${because}` },
    answers: [writeParts(wrongParts, gas), writeParts(parts, gas)],
  };
}

/* The wrong noble gas. */
function nobleGasToFix(symbol) {
  const [name, count] = ELEMENT_LIST[symbol];
  const gas = nobleGasFor(symbol);
  const at = NOBLE_GASES.indexOf(gas);
  const wrongGas = NOBLE_GASES[at + 1];
  const parts = partsAfter(symbol, gas);
  return {
    question: `Write the noble gas notation for ${name} (${symbol}).`, notes: [`${capital(name)} has ${count} electrons.`],
    steps: [{ name: "Noble gas", text: `[${wrongGas}]`, after: `[${gas}]` }, ...parts.map((part, i) => ({ name: `Part ${i + 1}`, text: writePart(part), ok: holdsText(part) }))],
    wrong: 0, clue: "Check that the noble gas comes before the element.",
    fix: {
      ask: "Which noble gas should it be?", right: `[${gas}]`, others: [NOBLE_GASES[at - 1], NOBLE_GASES[at - 2]].filter(Boolean).map((each) => `[${each}]`),
      hint: `Find ${symbol}. Go to the end of the row above it.`, because: `Yes! ${gas} is at the end of the row above ${symbol}.`,
    },
    answers: [writeParts(parts, wrongGas), writeParts(parts, gas)],
  };
}

/* Copper and chromium, written the regular way by mistake. */
function exceptionToFix(symbol) {
  const [name, count] = ELEMENT_LIST[symbol];
  const [right, regular] = [partsAfter(symbol, "Ar"), buildUp(count).slice(5)];
  const n = right[1][1];
  return {
    question: `Write the noble gas notation for ${name} (${symbol}).`, notes: [`${capital(name)} has ${count} electrons.`],
    steps: [
      { name: "Noble gas", text: "[Ar]", ok: `Ar is at the end of the row above ${symbol}.` },
      { name: "4s and 3d", text: writeParts(regular), after: writeParts(right) },
    ],
    wrong: 1, clue: `${capital(name)} is one of the two exceptions.`,
    fix: {
      ask: "What should 4s and 3d be?", right: writeParts(right), others: [writeParts([["4s", 2], ["3d", n]]), writeParts([["4s", 1], ["3d", n - 1]])],
      hint: "Take 1 electron from 4s and move it to 3d.", because: "Yes! Take 1 electron from 4s and move it to 3d.",
    },
    answers: [writeParts(regular, "Ar"), writeParts(right, "Ar")],
  };
}

/* ---------- Chapter 12 ---------- */

/*
  A whole row of the practice table. mistake says what the student did:
  count (the wrong number of valence electrons), drawing (the wrong structure), b and lp, or isPolar.
  Everything after the mistake follows from it.
*/
function lewisToFix(formula, mistake, { clue, fix }) {
  const one = makeMolecule(formula);
  const { center, valence, sum, drawing } = one;
  const drawn = mistake.drawing || drawing;
  const sitesOf = (each) => [each.outers.length + each.centerPairs, each.centerPairs];
  const [b, lp] = [mistake.b, mistake.lp].map((n, i) => n ?? sitesOf(drawn)[i]);
  const shape = findShape(b, lp);
  const isPolar = mistake.isPolar ?? (lp > 0 || !one.isSame);
  const polarWord = (polar) => (polar ? "Polar" : "Nonpolar");
  const pair = (wrong, right) => ({ text: wrong, after: wrong === right ? undefined : right });
  const steps = [
    { name: "Valence electrons", ...pair(mistake.count || `${sum} = ${valence}`, `${sum} = ${valence}`), ok: `${sum} = ${valence}` },
    ...(mistake.count ? [] : [{
      name: "Lewis structure", text: describeDrawing(drawn), after: mistake.drawing ? describeDrawing(drawing) : undefined,
      draw: (isFixed) => drawLewis(isFixed ? drawing : drawn, { scale: 0.85 }), ok: `It has ${valence} electrons, and every atom is full.`,
    }]),
    { name: "Sites", ...pair(`B = ${b}, LP = ${lp}`, `B = ${one.b}, LP = ${one.lp}`), ok: `Count the bonds and lone pairs on ${center}.` },
    { name: "Geometry", ...pair(shapeText(shape), shapeText(one.shape)), ok: `That is the shape for B = ${one.b} and LP = ${one.lp}.` },
    { name: "Polarity", ...pair(polarWord(isPolar), polarWord(one.isPolar)), ok: whyPolar(one) },
  ];
  return {
    question: `Fill in the table for ${formula}.`, notes: ["B = bonding sites. LP = lone pairs on the center atom."], steps,
    wrong: steps.findIndex((step) => step.after), clue, fix: typeof fix === "function" ? fix(one) : fix,
    answers: mistake.count ? [mistake.count, `${sum} = ${valence}`].map((text) => `${text.split(" = ")[1]} valence electrons`)
      : [`${shapeText(shape)}, ${polarWord(isPolar)}`, `${shapeText(one.shape)}, ${polarWord(one.isPolar)}`],
  };
}

/* The charge went the wrong way. */
function chargeToFix(formula) {
  const { sum, valence, charge, isNegative } = makeMolecule(formula);
  const noCharge = sum.slice(0, sum.lastIndexOf(isNegative ? "+" : "−")).trim();
  const wrongSum = `${noCharge} ${isNegative ? "−" : "+"} ${charge}`;
  const wrongTotal = valence + (isNegative ? -2 : 2) * charge;
  return lewisToFix(formula, { count: `${wrongSum} = ${wrongTotal}` }, {
    clue: "Look at the charge.",
    fix: {
      ask: "How many valence electrons should there be?", right: `${sum} = ${valence}`, others: [`${noCharge} = ${valence + (isNegative ? -charge : charge)}`],
      hint: `${formula} has a ${isNegative ? "negative" : "positive"} charge. That changes the electrons.`, because: `Yes! ${isNegative ? "Negative charge → add electrons." : "Positive charge → subtract electrons."}`,
    },
  });
}

/* The student forgot to finish the center atom's octet. */
function octetToFix(formula) {
  const { drawing, center, lp } = makeMolecule(formula);
  const count = (n) => `Add ${n} lone pair${n === 1 ? "" : "s"} to ${center}`;
  return lewisToFix(formula, { drawing: { ...drawing, centerPairs: 0 } }, {
    clue: `Count the electrons around ${center}.`,
    fix: {
      ask: "How do we fix the drawing?", right: count(lp), others: [count(lp === 1 ? 2 : 1), "Add 1 more bond"],
      hint: `${center} needs 8 electrons. It has ${8 - 2 * lp} now.`, because: `Yes! Now ${center} has 8 electrons.`,
    },
  });
}

/* B got an octet, but B = 6. */
function boronToFix(formula) {
  const { drawing } = makeMolecule(formula);
  return lewisToFix(formula, { drawing: { ...drawing, centerPairs: 1 } }, {
    clue: "B is one of the exceptions.",
    fix: { ask: "How do we fix the drawing?", right: "Take the lone pair off B", others: ["Add another lone pair to B", "Change a bond to a double bond"], hint: "B = 6. How many electrons does it have now?", because: "Yes! B = 6, so 3 bonds is enough." },
  });
}

/* The student did not do step 5. */
function reduceToFix(formula) {
  const { drawings, valence, extra } = makeMolecule(formula);
  const total = countDrawn(drawings[0]);
  return lewisToFix(formula, { drawing: drawings[0] }, {
    clue: "Count the electrons in the drawing. Do they match the valence electrons?",
    fix: {
      ask: `The drawing has ${total} electrons. It should have ${valence}. What do we do?`, right: `Remove 2 lone pairs, then add a bond${extra === 2 ? ". Do it 2 times" : ""}`, others: ["Add another lone pair", "Add a bond and keep every lone pair"],
      hint: "We need fewer electrons, but every atom still needs an octet.", because: `Yes! Now the drawing has ${valence} electrons.`,
    },
  });
}

/* The wrong B or LP. type: "double" (a double bond counted as 2 sites), "bonds only" or "no lone pairs" */
function sitesToFix(formula, type) {
  const { b, lp, center, outers, extra } = makeMolecule(formula);
  const text = (sites, lone) => `B = ${sites}, LP = ${lone}`;
  const [wrongB, wrongLp] = type === "double" ? [b + extra, lp] : type === "bonds only" ? [outers.length, 0] : [b, 0];
  return lewisToFix(formula, { b: wrongB, lp: wrongLp }, {
    clue: type === "double" ? "Look at the double bond. How many sites is it?" : `Look for lone pairs on ${center}.`,
    fix: {
      ask: "What should B and LP be?", right: text(b, lp), others: [text(b + 1, lp), text(b, lp + 1)].filter((each) => each !== text(wrongB, wrongLp)),
      hint: type === "double" ? "A double bond is only 1 place, so it is 1 site." : `Lone pairs on ${center} count for B and for LP.`,
      because: `Yes! ${center} has ${outers.length} places with a bond and ${lp} lone pair${lp === 1 ? "" : "s"}.`,
    },
  });
}

function polarToFix(formula) {
  const { isPolar, isSame, lp, center } = makeMolecule(formula);
  const reasons = [`Polar, because there ${lp > 1 ? "are lone pairs" : "is a lone pair"} on ${center}`, `Polar, because there are different atoms around ${center}`, `Nonpolar, because there are no lone pairs on ${center} and the atoms around it are the same`];
  const right = lp ? 0 : isSame ? 2 : 1;
  return lewisToFix(formula, { isPolar: !isPolar }, {
    clue: `Look for lone pairs on ${center} or different surrounding atoms.`,
    fix: { ask: "Which one is right?", right: reasons[right], others: reasons.filter((_, i) => i !== right), hint: "Look at the drawing. Check the center atom. Then check the atoms around it.", because: `Yes! ${reasons[right]}.` },
  });
}

/* ---------- Chapter 14: intermolecular forces and types of solids ---------- */

/*
  Going down the forces flowchart. type is what the student did:
  "polarity" (picked the wrong side), "hydrogen" (wrong about the H) or "end" (followed the wrong arrow at the end).
*/
function forceToFix(formula, type) {
  const one = makeForce(formula);
  const { isPolar, hasStrongH, force, whyPolar: why, whyH } = one;
  const saidPolar = type === "polarity" ? !isPolar : isPolar;
  const saidH = type === "hydrogen" ? !hasStrongH : hasStrongH;
  const polarWord = (polar) => (polar ? "Polar" : "Nonpolar");
  const hydrogen = (polar, strong) => (!polar ? "Skip this box" : strong ? "Yes" : "No");
  const said = type === "end" ? forceNamed(force.short === "H-B" ? "DDI" : "H-B") : forceNamed(!saidPolar ? "LDF" : saidH ? "H-B" : "DDI");
  const pair = (wrong, right) => ({ text: wrong, after: wrong === right ? undefined : right });
  const steps = [
    { name: "Lewis structure", text: formula, draw: () => one.draw(0.85), ok: "The Lewis structure is right." },
    { name: "Polar or nonpolar?", ...pair(polarWord(saidPolar), polarWord(isPolar)), ok: why },
    { name: "H bonded to O, N, or F?", ...pair(hydrogen(saidPolar, saidH), hydrogen(isPolar, hasStrongH)), ok: isPolar ? whyH : "Nonpolar molecules skip this box." },
    { name: "Force", ...pair(said.name, force.name), ok: "It follows the flowchart." },
  ];
  const fixes = {
    polarity: { ask: `Is ${formula} polar or nonpolar?`, right: polarWord(isPolar), others: [polarWord(!isPolar)], hint: "Check for lone pairs on the center atom and different surrounding atoms.", because: `Yes! ${why} It is ${polarWord(isPolar).toLowerCase()}.` },
    hydrogen: {
      ask: "Is there an H bonded to O, N, or F?", right: `${hasStrongH ? "Yes" : "No"}. ${whyH}`, others: [hasStrongH ? "No. There is no H bonded to O, N, or F." : "Yes. The H is bonded to O, N, or F."],
      hint: "Find each H. Follow its bond to the next atom.", because: `Yes! ${whyH}`,
    },
    end: { ask: "Which force is it?", right: force.name, others: FORCE_TYPES.filter((each) => each !== force).map((each) => each.name), hint: `It is polar. Follow the “${hasStrongH ? "yes" : "no"}” arrow.`, because: `Yes! ${whyH}` },
  };
  return {
    question: `Which intermolecular force is present in ${formula}?`, notes: ["Use your flowchart."], steps, wrong: steps.findIndex((step) => step.after),
    clue: { polarity: "Check the first box on the flowchart.", hydrogen: "Look at what each H is bonded to.", end: "Follow the last arrow on the flowchart." }[type], fix: fixes[type], answers: [said.name, force.name],
  };
}

/* type: "count" (counted atoms, not elements), "kind" (mixed up metals and nonmetals) or "end" (followed the wrong arrow) */
function solidToFix(formula, type) {
  const one = makeSolid(formula);
  const { isOne, kind, solid, count, whyCount, whyKind } = one;
  const swap = (list, item) => list.find((each) => each !== item);
  const saidOne = type === "count" ? !isOne : isOne;
  const saidKind = type === "count" ? TWO_KINDS[1] : type === "kind" ? swap(isOne ? ONE_KIND : TWO_KINDS, kind) : kind;
  const solidFor = (single, each) => SOLID_TYPES[(single ? 0 : 2) + (single ? ONE_KIND : TWO_KINDS).indexOf(each)];
  const said = solidFor(saidOne, type === "end" ? swap(isOne ? ONE_KIND : TWO_KINDS, kind) : saidKind);
  const pair = (wrong, right) => ({ text: wrong, after: wrong === right ? undefined : right });
  const steps = [
    { name: "How many elements?", ...pair(saidOne ? "1" : "2 or more", count), ok: whyCount },
    { name: "Metal or nonmetal?", ...pair(saidKind, kind), ok: whyKind },
    { name: "Type of solid", ...pair(`${said} solid`, `${solid} solid`), ok: "It follows the flowchart." },
  ];
  const fixes = {
    count: { ask: `How many elements are in ${formula}?`, right: "1", others: ["2 or more"], hint: "Count the different elements, not the atoms.", because: `Yes! ${whyCount}` },
    kind: { ask: `What is ${formula} made of?`, right: kind, others: [swap(isOne ? ONE_KIND : TWO_KINDS, kind)], hint: "Metals are left of the staircase on your periodic table.", because: `Yes! ${whyKind}` },
    end: { ask: "Which type of solid is it?", right: solid, others: SOLID_TYPES.filter((each) => each !== solid), hint: `Follow the arrow for ${kind.toLowerCase()}.`, because: `Yes! ${isOne ? `A ${kind.toLowerCase()}` : kind} makes ${/^[AI]/.test(solid) ? "an" : "a"} ${solid.toLowerCase()} solid.` },
  };
  return {
    question: `What type of solid does ${formula} form?`, notes: ["Use your flowchart."], steps, wrong: steps.findIndex((step) => step.after),
    clue: { count: "Check the first box on the flowchart.", kind: "Look at your periodic table.", end: "Follow the last arrow on the flowchart." }[type], fix: fixes[type], answers: [`${said} solid`, `${solid} solid`],
  };
}

const MISTAKES = {
  "14-forces": [
    () => forceToFix(pickOne(["PCl₃", "PH₃", "H₂S", "OF₂"]), "polarity"),
    () => forceToFix(pickOne(["CF₄", "SO₃", "CO₂", "C₃H₈"]), "polarity"),
    () => forceToFix(pickOne(["CHF₃", "CH₂O", "CH₃OCH₃"]), "hydrogen"),
    () => forceToFix(pickOne(["CH₃OH", "N₂H₄", "HF", "NH₂F"]), "hydrogen"),
    () => forceToFix(pickOne(["CH₃NH₂", "H₂O₂", "CHCl₃", "HCl"]), "end"),
    () => solidToFix(pickOne(["O₂", "I₂", "S₈"]), "count"),
    () => solidToFix(pickOne(["MgO", "Fe₂O₃", "CaF₂"]), "kind"),
    () => solidToFix(pickOne(["SO₂", "PCl₃", "NH₃"]), "kind"),
    () => solidToFix(pickOne(["Al", "Zn", "Si", "Au"]), "end"),
  ],
  2: [
    () => convert(["ft", "in"], [{ in: 12, ft: 1 }], 0, "upside down"),
    () => convert(["in", "ft", "yd"], [{ in: 12, ft: 1 }, { ft: 3, yd: 1 }], 1, "wrong units"),
    () => convert(["g", "lb", "oz"], [{ g: 454, lb: 1 }, { oz: 16, lb: 1 }], 1, { oz: 12, lb: 1 }, { low: 500, high: 950 }),
    () => convert(["km", "mile", "ft"], [{ km: 1.61, mile: 1 }, { ft: 5280, mile: 1 }], 0, "wrong units", { low: 2, high: 9 }),
    () => convert(["cm", "in", "ft"], [{ cm: 2.54, in: 1 }, { in: 12, ft: 1 }], 1, "upside down"),
    () => convert(["g", "cg"], [{ cg: 1, g: 1e-2 }], 0, "wrong units", metric),
    () => convert(["mL", "L", "dL"], [{ mL: 1, L: 1e-3 }, { dL: 1, L: 1e-1 }], 0, { mL: 1, L: 1e3 }, metric),
    () => convert(["km", "m", "cm"], [{ km: 1, m: 1e3 }, { cm: 1, m: 1e-2 }], 1, "wrong units", { ...metric, low: 2, high: 9 }),
  ],
  6: [
    () => balanceToFix("Ca(OH)₂ + HNO₃ → Ca(NO₃)₂ + H₂O", [1, 2, 1, 2], 1, 1),
    () => balanceToFix("AgNO₃ + K₃PO₄ → Ag₃PO₄ + KNO₃", [3, 1, 1, 3], 0, pickOne([1, 2])),
    () => pickOne([
      () => balanceToFix("Mg + AgNO₃ → Ag + Mg(NO₃)₂", [1, 2, 2, 1], 2, 1),
      () => balanceToFix("Al + Pb(NO₃)₂ → Pb + Al(NO₃)₃", [2, 3, 3, 2], 3, 1),
    ])(),
    () => pickOne([
      () => balanceToFix("N₂ + H₂ → NH₃", [1, 3, 2], 1, 2),
      () => balanceToFix("C₃H₈ + O₂ → CO₂ + H₂O", [1, 5, 3, 4], 1, pickOne([3, 7])),
      () => balanceToFix("Al + Cl₂ → AlCl₃", [2, 3, 2], 0, 1),
    ])(),
    () => pickOne([
      () => balanceToFix("K₂SO₄ + Ba(NO₃)₂ → BaSO₄ + KNO₃", [1, 1, 1, 2], 3, 1, "K(NO₃)₂"),
      () => balanceToFix("Mg + O₂ → MgO", [2, 1, 2], 2, 1, "MgO₂"),
    ])(),
    () => countToFix(...pickCount(COUNT_FORGOT_OUTSIDE), "outside"),
    () => countToFix(...pickCount(COUNT_FORGOT_FRONT), "coefficient"),
    () => pickOne([
      () => simplifyToFix("Ca(OH)₂ + HNO₃ → Ca(NO₃)₂ + H₂O", [1, 2, 1, 2]),
      () => simplifyToFix("SO₂ + O₂ → SO₃", [2, 1, 2]),
    ])(),
  ],
  8: [
    () => molesToFix(pickOne(["CO₂", "NH₃"]), ["g", "mol"], 0, "upside down"),
    () => molesToFix(pickOne(["Ca(NO₃)₂", "Mg(OH)₂"]), ["g", "mol"], 0, "outside"),
    () => molesToFix(pickOne(["H₂O", "CH₄"]), ["mol", "mc"], 0, "wrong units"),
    () => molesToFix(pickOne(["K₂CO₃", "H₂SO₄"]), ["g", "mol", "mc"], 0, "wrong units"),
    () => molesToFix(pickOne(["C₃H₈", "O₂"]), ["mc", "mol", "g"], 0, "upside down"),
    () => molesToFix(pickOne(["NaCl", "MgCl₂"]), ["mol", "g"], 0, "atomic number"),
    () => molesToFix(pickOne(["Al(NO₃)₃", "Ca(OH)₂"]), ["mol", "mc", "atoms"], 1, "count"),
  ],
  9: [
    () => gramsToGrams("2 Mg + O₂ → 2 MgO", "Mg", "MgO", 20, 60, "first mass"),
    () => gramsToGrams("4 Al + 3 O₂ → 2 Al₂O₃", "Al", "Al₂O₃", 20, 60, "last mass"),
    () => gramsToGrams("N₂ + 3 H₂ → 2 NH₃", "H₂", "NH₃", 11, 19, "swapped coefficients"),
    () => gramsToGrams("2 Na + Cl₂ → 2 NaCl", "Cl₂", "NaCl", 20, 60, "no coefficients"),
    () => gramsToGrams("CH₄ + 2 O₂ → CO₂ + 2 H₂O", "CH₄", "H₂O", 20, 60, "upside down mass"),
    () => gramsToGrams("2 H₂ + O₂ → 2 H₂O", "O₂", "H₂O", 20, 60, "upside down ratio"),
    () => limitingToFix("labels"),
    () => limitingToFix("max"),
  ],
  10: [
    () => findEnergy("backward"), () => findEnergy("final only"), () => findMass("sign"), () => findMass("algebra"),
    () => enthalpyToFix("sign"), () => enthalpyToFix("moles"), () => enthalpyToFix("upside down"),
  ],
  11: [
    () => orbitalToFix(pickOne(["C", "N", "Si", "P"]), "pair"),
    () => orbitalToFix(pickOne(["O", "F", "S", "Cl"]), "spin"),
    () => configurationToFix("K", 5, ["3d", 1], {
      others: [["4p", 1], ["4s", 2]], clue: "Read across the periodic table. Check the order.",
      hint: "Find 3p on your periodic table. Go down to the start of the next row. K has 1 electron there.", because: "4s comes after 3p.",
    }),
    () => {
      const [symbol, n] = pickOne([["Cl", 5], ["S", 4], ["P", 3]]);
      return configurationToFix(symbol, 4, ["3p", n + 2], {
        others: [["3p", 6], ["3p", n - 1]], clue: "Add up all the small numbers.",
        hint: `3s already has 2 electrons. The small numbers add up to ${ELEMENT_LIST[symbol][1]}.`, because: `There are ${n} electrons left for 3p.`,
      });
    },
    () => {
      const [symbol, n] = pickOne([["Fe", 6], ["Co", 7], ["Ni", 8]]);
      return configurationToFix(symbol, 1, ["4d", n], {
        gas: "Ar", others: [["4p", n > 6 ? 6 : n], ["3d", 10]], clue: "Look at the big numbers. Check each section on your periodic table.",
        hint: `The d sections start with 3d. ${symbol} has ${n} electrons left after 4s.`, because: "3d comes after 4s.",
      });
    },
    () => configurationToFix(pickOne(["Al", "Si"]), 2, ["2p", 2], {
      others: [["2p", 8], ["3p", 6]], clue: "Check that each section is full before the next one.",
      hint: "How many electrons can p hold?", because: "2p holds 6 electrons. Fill it all the way first.",
    }),
    () => nobleGasToFix(pickOne(["Br", "As", "Se"])),
    () => exceptionToFix(pickOne(["Cr", "Cu"])),
  ],
  12: [
    () => chargeToFix(pickOne(["PH₄¹⁺", "H₃O¹⁺"])),
    () => chargeToFix(pickOne(["SO₄²⁻", "PO₄³⁻", "ClO₃¹⁻"])),
    () => octetToFix(pickOne(["PCl₃", "NH₃", "H₂O", "OF₂"])),
    () => boronToFix(pickOne(["BCl₃", "BH₃", "BBr₃"])),
    () => reduceToFix("CO₂"),
    () => sitesToFix(pickOne(["CO₂", "CH₂O", "SO₃"]), "double"),
    () => sitesToFix(pickOne(["NCl₃", "PBr₃"]), "bonds only"),
    () => sitesToFix(pickOne(["H₂S", "OCl₂"]), "no lone pairs"),
    () => polarToFix(pickOne(["PH₃", "CH₃Cl", "CHF₃", "CCl₄", "SO₃"])),
  ],
  14: [
    () => heatingToFix([coldStart(), warmEnd()], 2, "constant"),
    () => heatingToFix([warmStart(), hotEnd()], 5, "constant"),
    () => heatingToFix([coldStart(), warmEnd()], 1, "change"),
    () => heatingToFix([warmStart(), hotEnd()], 5, "change"),
    () => heatingToFix([warmStart(), hotEnd()], 4, "equation"),
    () => heatingToFix([coldStart(), warmEnd()], 2, "count"),
    () => heatingToFix([coldStart(), hotEnd()], 4, "constant"),
  ],
};
