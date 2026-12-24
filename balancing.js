/*
  Chapter 6: balancing equations, following the class steps.
    1. List the elements and polyatomic ions   4. Adjust the counts
    2. Count them                              5. Repeat steps 3 and 4 until the counts match
    3. Add 1 coefficient (H and O last)        6. Simplify if needed
*/

const SOLUBILITY = {
  alkali: "Alkali metals (like Na and K) are always soluble.",
  "NH₄": "NH₄ is always soluble.",
  "NO₃": "NO₃ is always soluble.",
  Cl: "Cl is soluble, except with silver, lead(II) and mercury(I).",
  Br: "Br is soluble, except with silver, lead(II) and mercury(I).",
  "SO₄": "SO₄ is soluble, except with calcium, strontium, barium and lead(II).",
  OH: "OH is insoluble, except with calcium, strontium and barium.",
  S: "S is insoluble, except with alkaline earth metals.",
  "CO₃": "CO₃ is insoluble.",
  "PO₄": "PO₄ is insoluble.",
};

const ACTIVITY = ["Li", "Rb", "K", "Ba", "Ca", "Na", "Mg", "Al", "Mn", "Zn", "Cr", "Fe", "Cd", "Co", "Ni", "Sn", "Pb", "H", "Cu", "Ag", "Hg", "Pt", "Au"];

const PHASES = { s: "(s) solid", aq: "(aq) dissolved" };
const isLast = (unit) => unit === "H" || unit === "O";
const sideName = (side) => (side ? "right" : "left");
const gcd = (a, b) => (b ? gcd(b, a % b) : a);

/* The pieces of a formula. "Ca(NO₃)₂" becomes Ca and (NO₃)₂. Each piece says what it counts. */
function pieces(chemical, together = []) {
  const found = [];
  let rest = chemical;
  while (rest) {
    const group = rest.match(/^\(([^)]*)\)([₀-₉]*)/);
    const ion = together.find((name) => rest.startsWith(name) && !/^[₀-₉]/.test(rest.slice(name.length)));
    let text, counts;
    if (group) {
      [text] = group;
      counts = together.includes(group[1])
        ? [[group[1], smallNumber(group[2])]]
        : atoms(text);
    } else if (ion) {
      text = ion;
      counts = [[ion, 1]];
    } else {
      [text] = rest.match(/^[A-Z][a-z]?[₀-₉]*/);
      counts = atoms(text);
    }
    found.push({ text, counts, isIon: Boolean(ion || (group && together.includes(group[1]))) });
    rest = rest.slice(text.length);
  }
  return found;
}

function balancing(source) {
  const [left, right] = source.equation.split(" → ").map((side) => side.split(" + "));
  const isNoReaction = right[0] === "NR";
  const formulas = [...left, ...(isNoReaction ? [] : right)].map((chemical, i) => ({
    chemical, side: i < left.length ? 0 : 1, pieces: pieces(chemical, source.together),
  }));
  const each = { ...source, formulas, isNoReaction, reactants: left };
  each.units = [...new Set(formulas.filter((f) => !f.side).flatMap((f) => f.pieces.flatMap((p) => p.counts.map(([unit]) => unit))))];
  const isHidden = source.products || source.metals;
  each.question = source.student ? "Another student balanced this equation. Check their work." : {
    basic: "Balance this equation.",
    combustion: "This is a combustion reaction. Find the products. Then balance the equation.",
    double: isHidden
      ? "This is a double displacement reaction. Find the products and the solid. Then balance the equation."
      : "This is a double displacement reaction. Find the solid. Then balance the equation.",
    single: "Is there a reaction? If there is, find the products and balance the equation.",
  }[kind];
  return each;
}

const [kind, practice] = document.body.dataset.set.split("-");

/* How many of a unit are on one side. coefs is a list, one for each formula. */
function countOn(side, unit, coefs, only) {
  return problem.formulas.reduce((sum, formula, i) => {
    if (formula.side !== side || (only !== undefined && only !== i)) return sum;
    return sum + (coefs[i] || 1) * formula.pieces.flatMap((p) => p.counts).filter(([name]) => name === unit).reduce((n, [, count]) => n + count, 0);
  }, 0);
}

const unitsOf = (i) => [...new Set(problem.formulas[i].pieces.flatMap((p) => p.counts.map(([unit]) => unit)))];
const matches = (coefs) => problem.units.every((unit) => countOn(0, unit, coefs) === countOn(1, unit, coefs));
const firstOff = (coefs) => [...problem.units].sort((a, b) => isLast(a) - isLast(b)).find((unit) => countOn(0, unit, coefs) !== countOn(1, unit, coefs));
const written = (coefs) => [0, 1].map((side) => problem.formulas.map((f, i) => ({ ...f, i })).filter((f) => f.side === side)
  .map(({ chemical, i }) => ((coefs[i] || 1) > 1 ? `${coefs[i]} ${chemical}` : chemical)).join(" + ")).join(" → ");

/* "2 × 3 + 1 = 7", the way it is counted on paper. */
function countWork(side, unit, coefs) {
  const work = problem.formulas.flatMap((formula, i) => (formula.side !== side ? [] : formula.pieces.flatMap(({ text, counts }) => {
    const own = counts.find(([name]) => name === unit);
    if (!own) return [];
    const inside = text.startsWith("(") && !problem.together?.includes(unit) ? text.match(/\)([₀-₉]*)/)[1] : "";
    const outside = inside ? smallNumber(inside) : 1;
    const numbers = [coefs[i] || 1, outside, own[1] / outside].filter((n) => n !== 1);
    return [numbers.length ? numbers.join(" × ") : "1"];
  })));
  const total = countOn(side, unit, coefs);
  return work.join(" + ") === String(total) ? `${unit} = ${total}` : `${unit} = ${work.join(" + ")} = ${total}`;
}

/* ---------- Drawing the equation and the list ---------- */

const blank = () => ({ shows: !problem.products && !problem.metals, hasList: Boolean(problem.student), coefs: [...(problem.student || [])], history: [{}, {}], phases: [] });

/* Adds the newest count beside the old one. */
function record(s, side, units, coefs) {
  units.forEach((unit) => {
    const total = countOn(side, unit, coefs);
    const list = s.history[side][unit] || [];
    if (list.at(-1) !== total) s.history[side][unit] = [...list, total];
  });
}

function formulaBox({ chemical, pieces: list }, i, active, input) {
  const box = element("span", "formula");
  box.dataset.formula = i;
  const coefficient = state.coefs[i];
  if (input) box.append(input);
  else box.append(element("span", `coefficient${active === `coef-${i}` || active === "all-coefs" ? " active" : ""}`, coefficient > 1 ? String(coefficient) : active === "all-coefs" ? "1" : ""));
  const name = element("span", `name${active === `formula-${i}` ? " active" : ""}`);
  name.append(...list.map((piece) => element("span", piece.isIon ? "piece ion" : "piece", piece.text)));
  box.append(name);
  if (state.phases[i]) box.append(element("span", "phase", `(${state.phases[i]})`));
  box.setAttribute("aria-label", `${coefficient > 1 ? `${coefficient} ` : ""}${chemical}`);
  return box;
}

let inputs; // independent practice types coefficients right in the equation

function drawEquation(active) {
  const sides = [0, 1].map((side) => {
    const box = element("div", "side");
    const row = element("div", "side-formulas");
    if (side && !state.shows) {
      row.append(element("span", "unknown", state.isNoReaction ? "NR" : "?"));
    } else {
      problem.formulas.forEach((formula, i) => {
        if (formula.side !== side) return;
        if (row.childNodes.length) row.append(element("span", "sign", "+"));
        row.append(formulaBox(formula, i, active, inputs?.[i]));
      });
    }
    box.append(row);
    if (state.hasList) {
      const list = element("ul", `counts${active === "all-counts" ? " checking" : ""}`);
      list.append(...problem.units.map((unit) => {
        const counts = state.history[side][unit] || [];
        const item = element("li", active === `count-${side}-${unit}` || active === `counts-${side}` || active === `row-${unit}` ? "active" : "");
        item.append(element("span", "", `${unit} = `));
        counts.forEach((count, i) => {
          if (i < counts.length - 1) item.append(element("s", "", String(count)), " ");
          else item.append(element("strong", "", String(count)));
        });
        if (!counts.length) item.append(element("strong", "", "?"));
        return item;
      }));
      box.append(list);
    }
    return box;
  });
  $("balance").replaceChildren(sides[0], element("span", "yields", "→"), sides[1]);
  drawArrows();
}

/* Curved arrows from a new coefficient to everything it multiplies. */
function drawArrows() {
  $("balance").querySelector("svg")?.remove();
  if (!state.arrows?.length) return;
  const frame = $("balance").getBoundingClientRect();
  const NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("class", "arrows");
  svg.setAttribute("aria-hidden", "true");
  state.arrows.forEach((i) => {
    const box = $("balance").querySelector(`[data-formula="${i}"]`);
    const from = box.querySelector(".coefficient").getBoundingClientRect();
    box.querySelectorAll(".piece").forEach((piece, n) => {
      const to = piece.getBoundingClientRect();
      const [x1, y1] = [from.left - frame.left + from.width / 2, from.top - frame.top];
      const [x2, y2] = [to.left - frame.left + to.width / 2, to.top - frame.top];
      const high = Math.min(y1, y2) - 14 - n * 8;
      const path = document.createElementNS(NS, "path");
      path.setAttribute("d", `M${x1} ${y1} C${x1} ${high} ${x2} ${high} ${x2} ${y2} m-5 -7 l5 7 l5 -7`);
      svg.append(path);
    });
  });
  $("balance").append(svg);
}

/* ---------- Typing counts ---------- */

/* Boxes for a list of counts. wants is [{ side, unit }]. onSubmit gets the boxes that are wrong. */
function countForm(wants, coefs, onRight, onMiss) {
  const form = element("form", "count-form");
  const boxes = wants.map(({ side, unit }) => {
    const name = element("label", "", `${unit} = `);
    const box = element("input");
    box.type = "text";
    box.inputMode = "numeric";
    box.autocomplete = "off";
    box.setAttribute("aria-label", `${unit} on the ${sideName(side)}`);
    name.append(box);
    return { side, unit, name, box };
  });
  [0, 1].forEach((side) => {
    const own = boxes.filter((each) => each.side === side);
    if (!own.length) return;
    const group = element("fieldset");
    group.append(element("legend", "", side ? "Right side" : "Left side"), ...own.map(({ name }) => name));
    form.append(group);
  });
  const check = element("button", "choice", "Check");
  check.type = "submit";
  form.append(check);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (boxes.some(({ box }) => Number.isNaN(readNumber(box)))) {
      setFeedback("Type a number in every box.", "hint");
      return;
    }
    const wrong = boxes.filter(({ side, unit, box }) => {
      const isWrong = readNumber(box) !== countOn(side, unit, coefs);
      box.classList.toggle("wrong", isWrong);
      return isWrong;
    });
    if (wrong.length) onMiss(wrong);
    else onRight();
  });
  return form;
}

const sideHint = (wrong) => `Check ${wrong.unit} on the ${sideName(wrong.side)}.`;

/* ---------- Guided practice ---------- */

const STEPS = [
  "", "List the elements and polyatomic ions", "Count them", "Add 1 coefficient",
  "Adjust the counts", "Repeat until the counts match",
];
const step = (n) => ({ title: `Step ${n} of 6: ${STEPS[n]}` });

function countQuestions(side) {
  const coefs = [];
  const units = problem.units;
  if (problem.everyStep) {
    return units.map((unit) => {
      const right = countOn(side, unit, coefs);
      const small = `Find ${unit} on the ${sideName(side)}. The small number after it tells how many. No small number means 1.`;
      return {
        ...step(2), ask: `How many ${unit} are on the ${sideName(side)}?`, slot: `count-${side}-${unit}`,
        right: String(right), options: choices(String(right), [right + 1, right + 2, right > 1 ? right - 1 : right + 3].map(String)),
        hint: () => small, strongHint: `Count it like this: ${countWork(side, unit, coefs)}.`,
        because: `${countWork(side, unit, coefs)}.`,
        done: (s) => record(s, side, [unit], coefs),
      };
    });
  }
  return [typedCounts({
    ...step(2), side, units, coefs, ask: `Count everything on the ${sideName(side)} side.`,
    tip: "No small number means 1.", because: "Those are the starting counts.",
    done: (s) => record(s, side, units, coefs),
  })];
}

function typedCounts({ side, units, coefs, ...rest }) {
  const text = units.map((unit) => `${unit} = ${countOn(side, unit, coefs)}`).join(", ");
  return {
    slot: `counts-${side}`, right: text, text, ...rest,
    draw: (area, onRight, onMiss) => area.replaceChildren(countForm(units.map((unit) => ({ side, unit })), coefs, onRight, onMiss)),
    hint: ([wrong]) => `${sideHint(wrong)} ${countsHint(wrong, coefs)}`,
    strongHint: ([wrong]) => `Count ${wrong.unit} like this: ${countWork(side, wrong.unit, coefs)}.`,
  };
}

/* What to look at when a count is wrong. */
function countsHint({ side, unit }, coefs) {
  const own = problem.formulas.map((f, i) => ({ ...f, i })).filter((f) => f.side === side && unitsOf(f.i).includes(unit));
  if (own.some(({ i }) => (coefs[i] || 1) > 1)) {
    return own.length > 1
      ? `It is in ${own.map((f) => f.chemical).join(" and ")}. Count both. Multiply by the big number.`
      : "Multiply the big number by the small number.";
  }
  if (own.length > 1) return `It is in ${own.map((f) => f.chemical).join(" and ")}. Count both.`;
  return problem.together?.includes(unit)
    ? `Count ${unit} as one group. How many groups are there?`
    : "Look at the small number after it.";
}

function listQuestion() {
  const { units, together } = problem;
  const right = units.join(", ");
  const split = [...new Set(problem.formulas.filter((f) => !f.side).flatMap((f) => atoms(f.chemical).map(([e]) => e)))];
  const wrong = [
    ...(together ? [split.join(", ")] : []),
    units.slice(0, -1).join(", "),
    problem.reactants.join(", "),
    units.slice(1).join(", "),
  ].filter(Boolean);
  const elements = together ? "elements and polyatomic ions" : "elements";
  return {
    ...step(1), ask: `Which list has all the ${elements}?`,
    tip: together ? "Keep polyatomic ions together. They are on both sides." : undefined,
    right, options: choices(right, wrong),
    hint: (choice) => {
      if (together && choice === split.join(", ")) return `${together.join(" and ")} ${together.length > 1 ? "are polyatomic ions" : "is a polyatomic ion"}. Keep ${together.length > 1 ? "them" : "it"} together.`;
      if (choice === problem.reactants.join(", ")) return "Those are the reactants. What elements are in them?";
      return "Something is missing. Look at every formula on the left.";
    },
    strongHint: `Go from left to right. Start with ${units.slice(0, 2).join(", ")}.`,
    because: "Now we have a list for each side.",
    done: (s) => { s.hasList = true; },
  };
}

function coefficientQuestions([unit, chemical, number], before, isFirst) {
  const { formulas } = problem;
  const i = formulas.findIndex((f) => f.chemical === chemical);
  const { side } = formulas[i];
  const after = [...before];
  after[i] = number;
  const [left, right] = [0, 1].map((s) => countOn(s, unit, before));
  const own = countOn(side, unit, before);
  const other = countOn(1 - side, unit, before);
  const one = countOn(side, unit, [], i); // how many are in one of this chemical
  const extra = own - countOn(side, unit, before, i); // how many the other chemicals on this side have
  const goal = countOn(side, unit, after);
  const isBoth = goal !== other; // both sides need a coefficient, like 2 and 3
  const units = unitsOf(i);
  const askOrder = isFirst && problem.everyStep;

  const numberReason = isBoth
    ? `${own} and ${other} both go into ${goal}. ${number} × ${one} = ${goal}.`
    : `${number} × ${one}${extra ? ` + ${extra}` : ""} = ${goal}.${number === 1 ? "" : ` Now ${unit} matches.`}`;
  const questions = [];
  if (askOrder) {
    questions.push({
      ...step(3), ask: "Which elements should we balance last?",
      right: "H and O", options: shuffle(["H and O", "The first ones in the list", "The metals"]),
      hint: () => "Look at your cheat sheet. Step 3 tells you.",
      strongHint: "They are in a lot of formulas, so we save them. They are H and O.",
      because: "Save H and O for last.", done: () => {},
    }, {
      ...step(3), ask: `The left has ${left} ${unit}. The right has ${right}. How can we get more ${unit} on the ${sideName(side)}?`,
      slot: `row-${unit}`,
      right: `Put a big number in front of ${chemical}`,
      options: shuffle([`Put a big number in front of ${chemical}`, `Change the small number in ${chemical}`, `Add ${unit} by itself`]),
      hint: (choice) => (choice.startsWith("Change")
        ? "Changing a small number makes a different chemical. We can only add big numbers in front."
        : "We can't add new chemicals. We can only add big numbers in front."),
      strongHint: "We can only add big numbers in front. They are called coefficients.",
      because: "A big number in front is called a coefficient.", done: () => {},
    });
  } else {
    questions.push({
      ...step(3), ask: `Now balance ${unit}. The left has ${left}. The right has ${right}. Where does the coefficient go?`,
      tip: `Add to the side with less ${unit}.`,
      slot: `row-${unit}`,
      right: `In front of ${chemical}`, options: formulas.map((f) => `In front of ${f.chemical}`),
      hint: (choice) => {
        const pick = formulas.findIndex((f) => `In front of ${f.chemical}` === choice);
        if (!unitsOf(pick).includes(unit)) return `There is no ${unit} in ${formulas[pick].chemical}.`;
        if (formulas[pick].side !== side) return `The ${sideName(1 - side)} already has more ${unit}. Which side has less?`;
        return `That changes other counts too. ${chemical} is by itself, so it is easier.`;
      },
      strongHint: `The ${sideName(side)} side has less ${unit}. Find the formula with ${unit} on that side.`,
      because: `${chemical} has the ${unit} on the ${sideName(side)}.`, done: () => {},
    });
  }
  questions.push({
    ...step(3), ask: `What coefficient goes in front of ${chemical}?`,
    tip: isBoth
      ? `The counts are ${own} and ${other}. Find a number that both go into.`
      : `We need ${goal} ${unit} on the ${sideName(side)}.${extra ? ` ${formulas.filter((f, n) => f.side === side && n !== i && unitsOf(n).includes(unit)).map((f) => f.chemical).join(" and ")} already has ${extra}.` : ""}`,
    slot: `coef-${i}`,
    right: String(number),
    options: choices(String(number), [goal, number + 1, number > 2 ? number - 1 : number + 2, number + 3].map(String)),
    hint: () => `1 ${chemical} has ${one} ${unit}. How many times do you need it?`,
    strongHint: isBoth
      ? `${own} and ${other} both go into ${goal}. What times ${one} is ${goal}?`
      : `What times ${one}${extra ? ` plus ${extra}` : ""} is ${goal}?`,
    because: numberReason,
    done: (s) => { s.coefs[i] = number; s.arrows = [i]; },
  });
  if (problem.everyStep) {
    questions.push(...units.map((u) => {
      const total = countOn(side, u, after);
      const old = countOn(side, u, before);
      return {
        ...step(4), ask: `Now there are ${number} ${chemical}. How many ${u} are on the ${sideName(side)}?`,
        tip: "The coefficient multiplies everything after it.", slot: `count-${side}-${u}`,
        right: String(total), options: choices(String(total), [old, total + 1, total + number].map(String)),
        hint: () => `Multiply. The big number times the small number after ${u}.`,
        strongHint: `Count it like this: ${countWork(side, u, after)}.`, because: `${countWork(side, u, after)}.`,
        done: (s) => record(s, side, [u], after),
      };
    }));
  } else {
    questions.push(typedCounts({
      ...step(4), side, units, coefs: after,
      ask: `Now there ${number === 1 ? "is" : "are"} ${number} ${chemical}. What are the new counts on the ${sideName(side)}?`,
      tip: "The coefficient multiplies everything after it.",
      because: "The old counts are crossed out.",
      done: (s) => record(s, side, units, after),
    }));
  }
  questions.push(matchQuestion(after));
  return { questions, after };
}

function matchQuestion(coefs) {
  const isDone = matches(coefs);
  const off = firstOff(coefs);
  const yes = "Yes, I think it is balanced";
  const no = "No, keep going";
  return {
    ...step(5), ask: "Do you think it is balanced yet?", tip: "Look at the counts on both sides.",
    right: isDone ? yes : no, options: [yes, no],
    hint: () => (isDone ? "Check each line. Is the left the same as the right?" : `Look at ${off} on both sides.`),
    strongHint: isDone ? "Every line is the same on both sides." : `${off} is ${countOn(0, off, coefs)} on the left and ${countOn(1, off, coefs)} on the right.`,
    because: isDone ? "Now check 2 things." : `${off} does not match yet. Repeat steps 3 and 4.`,
    done: (s) => { s.arrows = []; },
  };
}

/* O₂ comes in 2s, so an odd number of O can't work. Double everything. */
function doubleQuestions(before) {
  const oxygen = problem.formulas.findIndex((f) => f.chemical === "O₂");
  const extra = countOn(0, "O", before) - countOn(0, "O", before, oxygen);
  const total = countOn(1, "O", before);
  const need = total - extra;
  const after = problem.formulas.map((_, i) => (i === oxygen ? undefined : 2 * (before[i] || 1)));
  const others = problem.formulas.map((f, i) => ({ ...f, i })).filter(({ i }) => i !== oxygen);
  const fuel = problem.formulas.find((f, i) => !f.side && i !== oxygen).chemical;
  const wants = [0, 1].flatMap((side) => problem.units.map((unit) => ({ side, unit })))
    .filter(({ side, unit }) => countOn(side, unit, after) !== countOn(side, unit, before));
  const text = [0, 1].map((side) => `${sideName(side)}: ${wants.filter((w) => w.side === side).map(({ unit }) => `${unit} = ${countOn(side, unit, after)}`).join(", ")}`).join("; ");
  return {
    after,
    questions: [{
      ...step(3), ask: `Now balance O. We need ${need} O from O₂. Can O₂ make exactly ${need}?`,
      tip: `The right has ${total} O.${extra ? ` ${fuel} already has ${extra}.` : ""}`, slot: "row-O",
      right: `No, ${need} is odd`, options: shuffle([`No, ${need} is odd`, `Yes, use ${need}`, `Yes, use ${Math.ceil(need / 2)}`]),
      hint: (choice) => {
        const used = Number(choice.match(/\d+/)[0]);
        return `${used} O₂ has ${used} × 2 = ${used * 2} O. We need ${need}.`;
      },
      strongHint: `O₂ comes in 2s: 2, 4, 6, 8. Is ${need} in that pattern?`,
      because: "O₂ comes in 2s, so we can only make even numbers.", done: () => {},
    }, {
      ...step(3), ask: "O is odd. What do we do?", slot: "row-O",
      right: "Double everything", options: shuffle(["Double everything", "Change O₂ to O₃", "Double only the O₂"]),
      hint: (choice) => (choice.startsWith("Change")
        ? "Changing a small number makes a different chemical."
        : "Then C and H will still make an odd number of O. What else has to change?"),
      strongHint: "Double all the coefficients you have so far. Then O will be even.",
      because: "Every coefficient so far gets doubled. Then we can find O₂.", done: () => {},
    }, {
      ...step(3), ask: `Double each coefficient. What do you get for ${others.map((f) => f.chemical).join(", ")}?`,
      tip: "A blank means 1.",
      right: others.map(({ i }) => after[i]).join(", "),
      options: choices(others.map(({ i }) => after[i]).join(", "), [
        others.map(({ i }) => ((before[i] || 1) === 1 ? 1 : after[i])).join(", "),
        others.map(({ i }) => (before[i] || 1)).join(", "),
        others.map(({ i }) => (before[i] || 1) + 2).join(", "),
      ]),
      hint: () => "Multiply each coefficient by 2. A blank means 1, and 1 × 2 = 2.",
      strongHint: `Start with ${fuel}. It was 1, so now it is 2.`,
      because: others.map(({ chemical, i }) => `${after[i]} ${chemical}`).join(", ") + ".",
      done: (s) => { others.forEach(({ i }) => { s.coefs[i] = after[i]; }); s.arrows = others.map(({ i }) => i); },
    }, {
      ...step(4), ask: "Everything doubled. What are the new counts?",
      tip: "O₂ still has a blank, so count it 1 time.",
      right: text, text,
      draw: (area, onRight, onMiss) => area.replaceChildren(countForm(wants, after, onRight, onMiss)),
      hint: ([wrong]) => `${sideHint(wrong)} ${countsHint(wrong, after)}`,
      strongHint: ([wrong]) => `Count ${wrong.unit} on the ${sideName(wrong.side)} like this: ${countWork(wrong.side, wrong.unit, after)}.`,
      because: "Now O is even on the right.",
      done: (s) => { wants.forEach(({ side, unit }) => record(s, side, [unit], after)); },
    }],
  };
}

/*
  The 2 checks at the end of every problem. Students often mix up the coefficients (in front) and
  the counts (at the bottom), so the wrong answers use the wrong set of numbers.
*/
function finalChecks(coefs = problem.answer) {
  const { units } = problem;
  const front = coefs.join(",\u00a0"); // stays on one line
  const totals = units.map((unit) => countOn(0, unit, coefs));
  const bottom = units.map((unit, i) => `${unit}\u00a0=\u00a0${totals[i]}`).join(", ");
  const allOnes = coefs.every((n) => n === 1);

  const equal = `Yes, both sides have ${bottom}`;
  const usedFront = allOnes ? `Yes, because ${front} are all the same` : `No, ${front} are not equal`;
  const isMixed = new Set(totals).size > 1;
  const usedList = `No, ${units.slice(0, -1).join(", ")} and ${units.at(-1)} have different counts`;

  const canSimplify = coefs.every((n) => n % 2 === 0);
  const share = [2, 3].find((n) => totals.every((total) => total % n === 0));
  const simple = "No, they are simplified";
  const byTwo = "Yes, divide them all by 2";
  const usedCounts = share && `Yes, divide ${[...new Set(totals)].join(", ")} by ${share}`;

  return [{
    title: "Check 1 of 2: The counts", ask: "Are the counts at the bottom equal?",
    tip: "Counts are the numbers in the lists. Compare the left list to the right list.", slot: "all-counts",
    right: equal, options: shuffle([equal, usedFront, ...(isMixed ? [usedList] : [])]),
    hint: (choice) => (choice === usedFront
      ? `${front} are the coefficients. They go in front. Look at the counts at the bottom.`
      : `${units[0]} only has to match ${units[0]}. Compare each line on the left to the same line on the right.`),
    strongHint: `Go line by line. ${units[0]} is ${totals[0]} on the left and ${totals[0]} on the right. Do the rest match too?`,
    because: "The counts are equal, so the equation is balanced.",
    done: (s) => { s.arrows = []; },
  }, {
    title: "Check 2 of 2: The coefficients", ask: "Can you simplify the coefficients?",
    tip: `Coefficients are the big numbers in front.${coefs.includes(1) ? " A blank means 1." : ""} They are ${front}.`, slot: "all-coefs",
    right: canSimplify ? byTwo : simple, options: shuffle([simple, byTwo, usedCounts || "Yes, divide them all by 3"]),
    hint: (choice) => {
      if (choice === usedCounts) return `${[...new Set(totals)].join(", ")} ${isMixed ? "are counts" : "is a count"}. We only simplify the coefficients in front.`;
      if (choice === simple) return `Look at ${front}. Is there a number that divides all of them?`;
      const by = Number(choice.match(/\d/)[0]);
      return `Try it with ${front}. Does ${coefs.find((n) => n % by)} divide evenly by ${by}?`;
    },
    strongHint: canSimplify ? `The coefficients are ${front}. They are all even.`
      : coefs.includes(1) ? "One coefficient is 1. We can't make 1 any smaller." : `Look at ${front}. No number divides all of them.`,
    because: canSimplify ? `The coefficients ${front} are all even, so 2 divides all of them.` : `The coefficients ${front} are the smallest whole numbers.`,
    done: () => {},
  }];
}

/* Checking another student's work. It is balanced, but it can be simplified. */
function studentQuestions() {
  const { student, answer, units, formulas } = problem;
  const right = answer.join(", ");
  const all = [0, 1].flatMap((side) => units.map((unit) => ({ side, unit })));
  const text = [0, 1].map((side) => `${sideName(side)}: ${units.map((unit) => `${unit} = ${countOn(side, unit, answer)}`).join(", ")}`).join("; ");
  const big = Math.max(...student);
  return [
    ...[0, 1].map((side) => typedCounts({
      title: "Count their work", side, units, coefs: student, ask: `Count everything on the ${sideName(side)} side.`,
      tip: "The coefficient multiplies everything after it.", because: `Those are the counts on the ${sideName(side)}.`,
      done: (s) => record(s, side, units, student),
    })),
    ...finalChecks(student),
    {
      title: "Simplify", ask: "Divide each coefficient by 2. What do you get?",
      tip: `The coefficients are ${student.join(",\u00a0")}.`, slot: "all-coefs",
      right, options: choices(right, [
        student.map((n) => (n === big ? n / 2 : n)).join(", "),
        student.map((n) => n * 2).join(", "),
        student.map((n) => (n > 2 ? n - 2 : n)).join(", "),
      ]),
      hint: () => "Divide every coefficient by 2. Don't skip any.",
      strongHint: `Start with ${formulas[0].chemical}. ${student[0]} ÷ 2 = ${answer[0]}.`,
      because: `The new coefficients are ${right}.`,
      done: (s) => { s.coefs = [...answer]; s.arrows = answer.map((_, i) => i).filter((i) => answer[i] > 1); },
    },
    {
      title: "Adjust the counts", ask: "The coefficients changed. What are the new counts?",
      tip: "The coefficient multiplies everything after it. A blank means 1.",
      right: text, text,
      draw: (area, onRight, onMiss) => area.replaceChildren(countForm(all, answer, onRight, onMiss)),
      hint: ([wrong]) => `${sideHint(wrong)} ${countsHint(wrong, answer)}`,
      strongHint: ([wrong]) => `Count ${wrong.unit} on the ${sideName(wrong.side)} like this: ${countWork(wrong.side, wrong.unit, answer)}.`,
      because: "The old counts are crossed out. Now check 2 things again.",
      done: (s) => { all.forEach(({ side, unit }) => record(s, side, [unit], answer)); },
    },
    ...finalChecks(),
  ];
}

/* ---------- Questions before balancing ---------- */

const isHigher = ([alone, inside]) => ACTIVITY.indexOf(alone) < ACTIVITY.indexOf(inside);

function productQuestion(title) {
  const { products, reactants } = problem;
  const burning = [
    ["CO₂ + H₂", "O₂ goes to both C and H. H needs O too."],
    ["C + H₂O", "O₂ goes to both C and H. C needs O too."],
    ["CO + H₂O", "Close! Combustion makes carbon dioxide. That has 2 O."],
  ];
  const wrong = products.wrong || burning;
  const hints = Object.fromEntries(wrong);
  return {
    title, ask: `${reactants.join(" + ")} makes what products?`,
    tip: { combustion: "Something with C and H burns in O₂.", double: "The positives switch places. Then use the charges.", single: `${problem.metals?.[0]} takes the place of ${problem.metals?.[1]}. Then use the charges.` }[kind],
    slot: "products", right: products.right, options: choices(products.right, wrong.map(([text]) => text)),
    hint: (choice) => hints[choice],
    strongHint: products.why || "Combustion always makes the same 2 products: CO₂ and H₂O.",
    because: products.why || "Combustion always makes CO₂ and H₂O.",
    done: (s) => { s.shows = true; },
  };
}

function phaseQuestions() {
  return problem.formulas.map(({ chemical }, i) => {
    const phase = problem.phases[i];
    return {
      title: "Find the solid", ask: `Is ${chemical} soluble?`,
      tip: "Look it up on your solubility rules.", slot: `formula-${i}`,
      right: phase === "aq" ? "Soluble (aq)" : "Insoluble (s)", options: ["Soluble (aq)", "Insoluble (s)"],
      hint: () => "Find each part of the formula on your solubility rules.",
      strongHint: SOLUBILITY[problem.rules[i]],
      because: SOLUBILITY[problem.rules[i]] + (phase === "s" ? ` ${chemical} is the solid.` : ""),
      done: (s) => { s.phases[i] = phase; },
    };
  });
}

function reactionQuestions() {
  const [alone, inside] = problem.metals;
  const higher = isHigher(problem.metals) ? alone : inside;
  const lower = higher === alone ? inside : alone;
  return [{
    title: "Is there a reaction?", ask: `Which one is higher on the activity series, ${alone} or ${inside}?`,
    tip: "Look at your activity series.",
    right: higher, options: [alone, inside],
    hint: () => "Higher means more reactive. The most reactive ones are at the top.",
    strongHint: `Find both. ${higher} is above ${lower}.`,
    because: `${higher} is above ${lower}, so ${higher} is more reactive.`, done: () => {},
  }, {
    title: "Is there a reaction?", ask: `${alone} is alone. Can it take the place of ${inside}?`,
    tip: "NR means no reaction.",
    right: problem.isNoReaction ? "No, NR" : "Yes, there is a reaction", options: ["Yes, there is a reaction", "No, NR"],
    hint: () => `The one that is alone has to be higher. Is ${alone} higher than ${inside}?`,
    strongHint: `${alone} is ${problem.isNoReaction ? "lower" : "higher"} than ${inside}.`,
    because: problem.isNoReaction ? `${alone} is lower than ${inside}, so nothing changes.` : `${alone} is higher, so it takes the place of ${inside}.`,
    done: (s) => { s.isNoReaction = problem.isNoReaction; },
  }];
}

function guidedQuestions() {
  if (problem.student) return studentQuestions();
  const questions = [];
  if (problem.metals) questions.push(...reactionQuestions());
  if (problem.isNoReaction) return questions;
  if (problem.products) questions.push(productQuestion("Find the products"));
  if (problem.phases) questions.push(...phaseQuestions());
  questions.push(listQuestion(), ...countQuestions(0), ...countQuestions(1), matchQuestion([]));
  let coefs = [];
  problem.steps.forEach((each, i) => {
    const next = each === "double" ? doubleQuestions(coefs) : coefficientQuestions(each, coefs, i === 0);
    questions.push(...next.questions);
    coefs = next.after;
  });
  questions.push(...finalChecks());
  return questions;
}

function prepare(index) {
  beginProblem(index);
  $("equation").hidden = true;
  problem.finalText = problem.isNoReaction ? `${problem.reactants.join(" + ")} → NR` : written(problem.answer);
}

function startBalancingGuided(index) {
  prepare(index);
  replay = (answered) => {
    state = blank();
    answered.forEach((question) => question.done(state));
  };
  drawPage = (units, more, active) => drawEquation(active);
  state = blank();
  askQuestions(guidedQuestions());
}

/* ---------- Independent practice: find the products or the solid, count, then balance ---------- */

let stages, stage;

function startBalancingIndependent(index) {
  prepare(index);
  state = blank();
  inputs = undefined;
  stages = [
    ...(problem.metals ? [drawReaction] : []),
    ...(problem.isNoReaction ? [] : [
      ...(problem.products ? [drawProducts] : []),
      ...(problem.phases ? [drawPhases] : []),
      drawCounts, drawBalance,
    ]),
  ];
  stage = 0;
  misses = 0;
  drawPage = () => drawArrows();
  setFeedback("");
  drawStage();
}

function drawStage() {
  const isDone = stage === stages.length;
  drawPicker();
  $("task").hidden = isDone;
  $("finish").hidden = !isDone;
  drawEquation();
  if (isDone) {
    drawFinish();
    return;
  }
  $("step").textContent = stages.length > 1 ? `Part ${stage + 1} of ${stages.length}` : "";
  $("work-area").replaceChildren();
  stages[stage]();
}

function heading(ask, tip = "") {
  $("ask").textContent = ask;
  $("tip").textContent = tip;
  $("tip").hidden = !tip;
}

function finishStage(message, kind = "yes") {
  stage += 1;
  misses = 0;
  if (stage === stages.length) finishedProblems.add(current);
  setFeedback(message, kind);
  drawStage();
  (stage === stages.length ? $("finish-title") : $("ask")).focus({ preventScroll: true });
  $("feedback").scrollIntoView({ block: "nearest" });
}

/* A hint, a stronger hint, then "Show me". */
function missStage(hint, strongHint, showMe) {
  misses += 1;
  setFeedback(`Not yet. ${misses === 1 ? hint : strongHint}`, "hint", misses >= 3 ? showMe : undefined);
}

/* Uses one of the guided questions as a whole stage. */
function drawQuestionStage(question) {
  heading(question.ask, question.tip);
  const area = element("div", "answers");
  $("work-area").append(area);
  const finish = (message, kind) => { question.done(state); finishStage(message, kind); };
  drawChoices(area, question, () => finish(`Yes! ${question.because}`), (choice) => missStage(
    question.hint(choice), question.strongHint, () => finish(`The answer is ${question.right}. ${question.because}`, "shown"),
  ));
}

function drawReaction() {
  const [alone, inside] = problem.metals;
  const [higher, reaction] = reactionQuestions();
  drawQuestionStage({
    ...reaction, ask: `${problem.reactants.join(" + ")}: is there a reaction?`, tip: "Use your activity series. NR means no reaction.",
    because: `${higher.because}${problem.isNoReaction ? " Nothing changes." : ` It takes the place of ${inside}.`}`,
    hint: () => `${alone} is alone. Find ${alone} and ${inside} on your activity series.`,
    strongHint: `${higher.right} is higher. The one that is alone has to be higher.`,
  });
}

const drawProducts = () => drawQuestionStage(productQuestion());

function drawPhases() {
  heading("Label each one (s) or (aq).", "Use your solubility rules. There is 1 solid.");
  const form = element("form", "blanks-form");
  const lists = problem.formulas.map(({ chemical }) => {
    const row = element("label", "phase-row", `${chemical} `);
    const list = element("select");
    list.append(...["", "s", "aq"].map((value) => {
      const option = element("option", "", value ? PHASES[value] : "Pick one");
      option.value = value;
      return option;
    }));
    row.append(list);
    form.append(row);
    return list;
  });
  const check = element("button", "button", "Check my labels");
  check.type = "submit";
  form.append(check);
  const finish = (message, kind) => { state.phases = [...problem.phases]; finishStage(message, kind); };
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (lists.some((list) => !list.value)) {
      setFeedback("Pick a label for each one.", "hint");
      return;
    }
    const wrong = lists.map((list, i) => {
      const isWrong = list.value !== problem.phases[i];
      list.classList.toggle("wrong", isWrong);
      return isWrong;
    }).indexOf(true);
    const solid = problem.formulas[problem.phases.indexOf("s")].chemical;
    if (wrong < 0) finish(`Yes! ${solid} is the solid.`);
    else {
      missStage(`Look up ${problem.formulas[wrong].chemical} on your solubility rules.`,
        `Look at ${problem.formulas[wrong].chemical}. ${SOLUBILITY[problem.rules[wrong]]}`,
        () => finish(`${solid} is the solid. ${SOLUBILITY[problem.rules[problem.phases.indexOf("s")]]}`, "shown"));
    }
  });
  $("work-area").append(form);
}

function drawCounts() {
  heading("List and count.", problem.together
    ? `Keep ${problem.together.join(" and ")} together. No small number means 1.`
    : "No small number means 1.");
  const wants = [0, 1].flatMap((side) => problem.units.map((unit) => ({ side, unit })));
  const finish = (message, kind) => {
    state.hasList = true;
    [0, 1].forEach((side) => record(state, side, problem.units, []));
    finishStage(message, kind);
  };
  $("work-area").append(countForm(wants, [], () => finish("Yes! Those are the starting counts."), ([wrong]) => missStage(
    `${sideHint(wrong)} ${countsHint(wrong, [])}`,
    `Count ${wrong.unit} on the ${sideName(wrong.side)} like this: ${countWork(wrong.side, wrong.unit, [])}.`,
    () => finish("Here are the starting counts.", "shown"),
  )));
}

function drawBalance() {
  heading("Now balance it.", "Type your coefficients in the equation. Leave a box blank if it is 1. Adjust the counts on your paper.");
  inputs = problem.formulas.map(({ chemical }) => {
    const box = element("input", "coefficient-box");
    box.type = "text";
    box.inputMode = "numeric";
    box.autocomplete = "off";
    box.setAttribute("aria-label", `Coefficient for ${chemical}`);
    return box;
  });
  drawEquation();
  const finish = (message, kind) => {
    inputs = undefined;
    state.coefs = [...problem.answer];
    [0, 1].forEach((side) => record(state, side, problem.units, problem.answer));
    finishStage(message, kind);
  };
  const form = element("form");
  const check = element("button", "button", "Check my equation");
  check.type = "submit";
  form.append(check);
  form.id = "balance-form";
  inputs.forEach((box) => box.setAttribute("form", "balance-form"));
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const coefs = inputs.map((box) => (box.value.trim() ? readNumber(box) : 1));
    if (coefs.some((n) => !Number.isInteger(n) || n < 1)) {
      setFeedback("Use whole numbers like 1, 2 or 3. If you have a half, double everything.", "hint");
      return;
    }
    if (matches(coefs)) {
      const by = coefs.reduce(gcd);
      if (by === 1) finish(problem.answer.every((n) => n === 1) ? "Yes! It was balanced already." : "Yes! Every count matches.");
      else {
        misses += 1;
        setFeedback(`It's balanced! Now simplify. Divide every coefficient by ${misses > 1 ? by : "the same number"}.`, "hint");
      }
      return;
    }
    const off = firstOff(coefs);
    const [left, right] = [0, 1].map((side) => countOn(side, off, coefs));
    const isOdd = off === "O" && (right - countOn(0, "O", coefs)) % 2 !== 0 && problem.reactants.includes("O₂");
    missStage(`Check ${off}. Is it the same on both sides?`,
      `With your coefficients, ${off} is ${left} on the left and ${right} on the right.${isOdd ? " O₂ comes in 2s. If you need an odd number, double everything else." : ""}`,
      () => finish(`The answer is ${problem.finalText}.`, "shown"));
  });
  $("work-area").append(form);
}

const PROBLEMS = SETS[document.body.dataset.set].map(balancing);
