/* Molar masses, counting atoms, and coefficients. Used by the chapters with chemical formulas. */

/* Atomic number and mass for each element in the problems, from the periodic table. */
const ELEMENTS = {
  H: [1, 1.01], C: [6, 12.01], N: [7, 14.01], O: [8, 16], Na: [11, 22.99],
  Mg: [12, 24.31], Al: [13, 26.98], P: [15, 30.97], S: [16, 32.07], Cl: [17, 35.45],
  K: [19, 39.1], Ca: [20, 40.08], Cr: [24, 52], Fe: [26, 55.85], Cu: [29, 63.55],
  Ag: [47, 107.87], I: [53, 126.9], Ba: [56, 137.33], Pb: [82, 207.2],
};

const round = (n) => Number(n.toFixed(2));
const smallNumber = (text) => Number([...text].map((d) => "₀₁₂₃₄₅₆₇₈₉".indexOf(d)).join("")) || 1;

/* The pieces of a formula. "Ca(NO₃)₂" becomes Ca (1), N (1, outside 2) and O (3, outside 2). */
function formulaParts(chemical) {
  return [...chemical.matchAll(/\(([^)]*)\)([₀-₉]*)|([A-Z][a-z]?)([₀-₉]*)/g)].flatMap(([, group, outside, element, small]) => (
    group
      ? formulaParts(group).map((part) => ({ ...part, outside: smallNumber(outside) }))
      : [{ element, small: smallNumber(small), outside: 1 }]
  ));
}

/* "Al₂O₃" becomes [["Al", 2], ["O", 3]], and "Ca(NO₃)₂" becomes [["Ca", 1], ["N", 2], ["O", 6]]. */
function atoms(chemical) {
  const count = new Map();
  formulaParts(chemical).forEach(({ element, small, outside }) => {
    count.set(element, (count.get(element) || 0) + small * outside);
  });
  return [...count];
}

const countAtoms = (chemical) => atoms(chemical).reduce((sum, [, count]) => sum + count, 0);
const molarMass = (chemical) => round(atoms(chemical).reduce((sum, [e, count]) => sum + count * ELEMENTS[e][1], 0));

/* "2 Mg + O₂ → 2 MgO" becomes { Mg: 2, "O₂": 1, MgO: 2 }. */
function coefficients(equation) {
  return Object.fromEntries(equation.split(/ [+→] /).map((part) => {
    const words = part.split(" ");
    return words.length === 2 ? [words[1], Number(words[0])] : [words[0], 1];
  }));
}

/* Common mistakes when adding up a molar mass, with a hint for each. */
function massMistakes(chemical, coefficient) {
  const add = (each) => round(atoms(chemical).reduce((sum, part) => sum + each(part), 0));
  const mass = molarMass(chemical);
  const found = new Map();
  const mistake = (number, hint) => { if (number !== mass && !found.has(number)) found.set(number, hint); };
  if (chemical.includes("(")) {
    mistake(
      round(formulaParts(chemical).reduce((sum, { element, small }) => sum + small * ELEMENTS[element][1], 0)),
      "Look at the small number outside the ( ). It multiplies everything inside.",
    );
  }
  mistake(add(([e]) => ELEMENTS[e][1]), `Look at the small numbers in ${chemical}. Did you count every atom?`);
  if (coefficient > 1) mistake(round(coefficient * mass), "The big number in front does not change the molar mass.");
  mistake(add(([e, count]) => count * ELEMENTS[e][0]), "Did you use the atomic number? Use the mass. It has decimals.");
  mistake(round(2 * mass), `That is too big. Count the atoms in ${chemical} again.`);
  return new Map([...found].slice(0, 3));
}

function massQuestion(chemical, coefficient) {
  const mass = molarMass(chemical);
  const mistakes = massMistakes(chemical, coefficient);
  const hints = Object.fromEntries([...mistakes].map(([number, hint]) => [show(number), hint]));
  const parts = atoms(chemical).map(([e, count]) => (count > 1 ? `${count} × ` : "") + ELEMENTS[e][1].toFixed(2));
  const isOneAtom = parts.length === 1 && !parts[0].includes("×");
  return {
    title: "Fill in the molar masses",
    ask: `What is the molar mass of ${chemical}?`,
    tip: "Use your periodic table. Round each mass to 2 decimal places.",
    slot: `mass-${chemical}`,
    right: show(mass),
    options: choices(show(mass), Object.keys(hints)),
    hint: (choice) => hints[choice],
    strongHint: isOneAtom ? `Find ${chemical} on the periodic table. The mass is ${parts[0]}.` : `Add it up: ${parts.join(" + ")}.`,
    because: `The molar mass of ${chemical} is ${show(mass)} g.`,
    done: () => { view.masses.add(chemical); },
  };
}

/* ---------- Counting atoms and the molar mass table (Chapter 8) ---------- */

/* "O = 2 × 4 = 8", the way it is counted on paper. */
function countingWork(chemical, element) {
  const found = formulaParts(chemical).filter((part) => part.element === element);
  const total = found.reduce((sum, { small, outside }) => sum + small * outside, 0);
  const work = found.map(({ small, outside }) => (outside > 1 ? `${outside} × ${small}` : String(small))).join(" + ");
  return work === String(total) ? `${element} = ${total}` : `${element} = ${work} = ${total}`;
}

/* One question for each element, then the total. n is the fraction bar. */
function massTableQuestions(chemical, n) {
  const all = atoms(chemical);
  const quantities = all.map(([element, count], i) => {
    const found = formulaParts(chemical).filter((part) => part.element === element);
    const isInside = found.some(({ outside }) => outside > 1);
    const forgot = found.reduce((sum, { small }) => sum + small, 0);
    return {
      ask: `How many ${element} atoms are in ${chemical}?`,
      tip: "Fill in the Quantity column of your molar mass table.",
      slot: `element-${element}`,
      right: String(count),
      options: choices(String(count), [forgot, ...found.map(({ outside }) => outside), count + 1, count + 2, count + 3].map(String)),
      hint: () => (isInside
        ? "Look at the small number outside the ( ). It multiplies everything inside."
        : `Look at the small number right after ${element}. No small number means 1.`),
      strongHint: `Count it like this: ${countingWork(chemical, element)}.`,
      because: `${countingWork(chemical, element)}. Then ${count} × ${ELEMENTS[element][1].toFixed(2)} = ${(count * ELEMENTS[element][1]).toFixed(2)}.`,
      done: (s) => { s.massTable = { chemical, filled: i + 1 }; },
    };
  });
  const total = massQuestion(chemical, 1);
  return [...quantities, {
    ...total,
    title: undefined,
    tip: all.length > 1 ? "Add up the Total Mass column." : "Look at the Total Mass column.",
    key: `${n}-mass`, slot: "mass-total",
    done: (s) => { s.massTable = { chemical, filled: all.length, isDone: true }; },
  }];
}

function atomsQuestion(chemical, n) {
  const total = countAtoms(chemical);
  const all = atoms(chemical);
  const forgot = formulaParts(chemical).reduce((sum, { small }) => sum + small, 0);
  return {
    ask: `How many atoms are in 1 molecule of ${chemical}?`,
    key: `${n}-count`, slot: `${n}-bar`,
    right: String(total),
    options: choices(String(total), [forgot, all.length, total + 1, total - 1, total + 2].filter((x) => x > 0).map(String)),
    hint: (choice) => {
      if (choice === String(forgot)) return "Look at the small number outside the ( ). It multiplies everything inside.";
      return choice === String(all.length)
        ? "That is how many different elements there are. Count every atom."
        : "Count the atoms of each element. Then add them up.";
    },
    strongHint: `${all.map(([element]) => countingWork(chemical, element)).join(", ")}. Now add them up.`,
    because: `1 molecule of ${chemical} has ${total} atoms.`,
    done: () => {},
  };
}

/* Element, Quantity, Mass and Total Mass, filled in as students count. */
function drawMassTable(active) {
  const box = $("table");
  if (!box) return;
  box.hidden = !state.massTable;
  if (!state.massTable) return;
  const { chemical, filled, isDone } = state.massTable;
  const table = element("table");
  const row = (cells, tag = "td") => {
    const line = element("tr");
    line.append(...cells.map(([text, isActive]) => element(tag, isActive ? "active" : "", text)));
    return line;
  };
  const head = element("thead");
  head.append(row([["Element"], ["Quantity"], ["Mass"], ["Total Mass"]], "th"));
  const body = element("tbody");
  atoms(chemical).forEach(([e, count], i) => {
    const mass = ELEMENTS[e][1];
    const isFilled = i < filled;
    body.append(row([
      [e], [isFilled ? String(count) : "?", active === `element-${e}`], [`× ${mass.toFixed(2)}`],
      [isFilled ? `= ${(count * mass).toFixed(2)}` : "?"],
    ]));
  });
  const total = element("tr");
  const name = element("th", "", `Molar mass of ${chemical}`);
  name.colSpan = 3;
  total.append(name, element("td", active === "mass-total" ? "active" : "", isDone ? `${molarMass(chemical).toFixed(2)} g/mol` : "?"));
  body.append(total);
  table.append(head, body);
  box.replaceChildren(table);
}

/* ---------- Solubility rules and the activity series (Chapter 6) ---------- */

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
