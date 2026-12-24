/*
  Chapters 3 & 4 isotopes, guided and independent.
    APE: Atomic number = Protons = Electrons.
    M = A + N, M − A = N and M − N = A.
*/
const FIELDS = {
  name: "Name", symbol: "Symbol", atomic: "Atomic #", protons: "Protons", neutrons: "Neutrons", electrons: "Electrons", mass: "Mass #",
};
const APE = ["atomic", "protons", "electrons"];
const APE_WORDS = { atomic: "the atomic number", protons: "the number of protons", electrons: "the number of electrons" };
const EQUATIONS_MAN = { mass: "M = A + N", neutrons: "M − A = N", atomic: "M − N = A" };

function atom({ level, symbol, neutrons, give }) {
  const [name, atomic, atomicMass] = ELEMENT_LIST[symbol];
  const values = { name, symbol, atomic, protons: atomic, neutrons, electrons: atomic, mass: atomic + neutrons };
  return {
    level, values, atomicMass: Math.round(atomicMass), isSymbolGiven: give.includes("isotope"),
    known: give.filter((field) => field !== "isotope"),
    question: "Fill in the missing information for this atom.",
    finalText: `${capital(name)}: ${atomic} protons, ${neutrons} neutrons, ${atomic} electrons, mass number ${atomic + neutrons}`,
  };
}

/* ---------- Drawing ---------- */

/* The mass number on top, the atomic number on the bottom, then the symbol. */
function isotopeSymbol({ mass, atomic, symbol, name }, active) {
  const box = element("div", "isotope");
  box.setAttribute("role", "img");
  box.setAttribute("aria-label", `${symbol}, ${name}, with ${mass} on top and ${atomic} on the bottom`);
  const numbers = element("span", `isotope-numbers${active === "isotope" ? " active" : ""}`);
  numbers.append(element("span", "", String(mass)), element("span", "", String(atomic)));
  box.append(numbers, element("span", "", symbol));
  return box;
}

/* One row of the class table. inputs has a box to type in for each blank. */
function drawAtom(active, inputs = {}) {
  const row = element("div", "atom-row");
  row.append(...Object.entries(FIELDS).map(([field, title]) => {
    const isKnown = state.known.includes(field);
    const cell = element(inputs[field] ? "label" : "div", `atom-cell${problem.known.includes(field) ? " given" : ""}${field === active ? " active" : ""}`);
    cell.append(element("span", "atom-title", title), inputs[field] || element("strong", isKnown ? "" : "empty", isKnown ? String(problem.values[field]) : "?"));
    return cell;
  }));
  const parts = [row];
  if (problem.isSymbolGiven) parts.unshift(isotopeSymbol(problem.values, active));
  if (state.equation) parts.push(element("p", "atom-math", state.equation));
  $("atom").replaceChildren(...parts);
}

/* ---------- Guided practice ---------- */

const learn = (field, equation = "") => (s) => { s.known.push(field); s.equation = equation; };

function readSymbolQuestions() {
  const { mass, atomic } = problem.values;
  return [["mass", mass, "top", "M is for mass number. It is the bigger number."], ["atomic", atomic, "bottom", "The atomic number is the smaller number."]].map(([field, right, place, strongHint]) => ({
    title: "Read the symbol", slot: "isotope", ask: `Which number is the ${field === "mass" ? "mass number" : "atomic number"}?`,
    right: String(right), options: [String(mass), String(atomic)],
    hint: () => "One number is on the top. One is on the bottom. Look at your notes.", strongHint,
    because: `The ${field === "mass" ? "mass number" : "atomic number"} is on the ${place}.`, done: learn(field),
  }));
}

function atomicFromTable(from) {
  const { atomicMass, values: { atomic } } = problem;
  const right = String(atomic);
  return {
    title: "Find the atomic number", slot: "atomic", ask: `What is the atomic number of ${problem.values[from]}?`, tip: "Use your periodic table.",
    right, options: choices(right, [atomicMass, atomic + 1, atomic - 1, atomic + 2].filter((n) => n > 0).map(String)),
    hint: (choice) => (Number(choice) === atomicMass ? "That is close to the atomic mass. We don't use the atomic mass here." : `Find ${problem.values[from]}. The atomic number is a whole number.`),
    strongHint: "The atomic number counts up by 1: 1, 2, 3, 4...",
    because: `${capital(problem.values.name)} is always number ${atomic}.`, done: learn("atomic"),
  };
}

/* The other parts of APE are the same number. */
function apeQuestion(field, from) {
  const { atomic, mass, neutrons } = problem.values;
  const right = String(atomic);
  return {
    title: "Use APE", slot: field, ask: `What is ${APE_WORDS[field]}?`, tip: "APE: Atomic number = Protons = Electrons",
    right, options: choices(right, [...(problem.known.includes("neutrons") ? [neutrons, mass] : [mass, neutrons]), atomic + 1].map(String)),
    hint: () => `${capital(APE_WORDS[from])} is ${atomic}. Use APE.`,
    strongHint: "A = P = E. They are all the same number.",
    because: `${capital(APE_WORDS[field])} is the same as ${APE_WORDS[from]}.`, done: learn(field),
  };
}

/* Pick the equation, then do the math. */
function equationQuestions(field) {
  const { atomic, neutrons, mass } = problem.values;
  const words = { mass: "the mass number", neutrons: "the number of neutrons", atomic: "the atomic number" };
  const letters = { mass: "M", neutrons: "N", atomic: "A" };
  const [a, sign, b, answer] = { mass: [atomic, "+", neutrons, mass], neutrons: [mass, "−", atomic, neutrons], atomic: [mass, "−", neutrons, atomic] }[field];
  const others = Object.keys(letters).filter((key) => key !== field);
  const [first, second] = others.map((key) => `${letters[key]} = ${problem.values[key]}`);
  const work = `${a} ${sign} ${b}`;
  const right = String(answer);
  const flipped = sign === "+" ? Math.abs(a - b) : a + b;
  return [{
    title: "Pick the equation", slot: field, ask: `We need ${words[field]}. Which equation do we use?`, tip: `We know ${first} and ${second}.`,
    right: EQUATIONS_MAN[field], options: Object.values(EQUATIONS_MAN),
    hint: () => `We need ${letters[field]}. Find the equation that has ${letters[field]} by itself.`,
    strongHint: `${letters[field]} has to be by itself on one side of the =.`,
    because: `It has ${letters[field]} by itself.`, done: (s) => { s.equation = EQUATIONS_MAN[field]; },
  }, {
    title: "Do the math", slot: field, ask: `Put in the numbers. What is ${words[field]}?`, tip: `${EQUATIONS_MAN[field]}. We know ${first} and ${second}.`,
    right, options: choices(right, [flipped, answer + 1, answer + 10, Math.max(answer - 1, 0)].map(String)),
    hint: (choice) => (Number(choice) === flipped ? `Look at the sign in the equation. Do we add or subtract?` : `Do the math again: ${work}.`),
    strongHint: `Type ${work} in your calculator.`,
    because: `${work} = ${answer}.`, done: learn(field, `${EQUATIONS_MAN[field]}:  ${work} = ${answer}`),
  }];
}

const wrongSymbols = ({ symbol, name }) => [
  ...(symbol.length > 1 ? [symbol.toUpperCase()] : []), name[0].toUpperCase() + name[1],
  ...shuffle(Object.keys(ELEMENT_LIST).filter((each) => each !== symbol && each[0] === symbol[0])), "X",
];

function nameQuestion(field) {
  const { name, symbol, atomic } = problem.values;
  const isName = field === "name";
  const others = isName
    ? shuffle(Object.values(ELEMENT_LIST)).sort((a, b) => (b[0][0] === name[0]) - (a[0][0] === name[0])).map(([each]) => each)
    : wrongSymbols(problem.values);
  return {
    title: isName ? "Name the element" : "Write the symbol", slot: field,
    ask: isName ? `Which element has ${atomic} protons?` : `What is the symbol for ${name}?`,
    tip: isName ? "Protons are the atomic number. Use your periodic table." : "First letter = capital. Second letter = lowercase.",
    right: problem.values[field], options: choices(problem.values[field], others),
    hint: (choice) => (!isName && choice.toUpperCase() === symbol.toUpperCase() ? "The second letter is lowercase." : `Find number ${atomic} on your periodic table.`),
    strongHint: isName ? `The symbol for number ${atomic} is ${symbol}.` : `It starts with ${symbol[0]}. Look at number ${atomic}.`,
    because: isName ? `Number ${atomic} is always ${name}.` : `${symbol} is ${name}.`, done: learn(field),
  };
}

function isotopeQuestions() {
  const list = [];
  const known = new Set(problem.known);
  const add = (field, ...questions) => { list.push(...questions); known.add(field); };
  if (problem.isSymbolGiven) {
    list.push(...readSymbolQuestions(), { ...nameQuestion("name"), ask: `What is the name of ${problem.values.symbol}?`, tip: "Use your periodic table." });
    list.push({
      title: "Write the symbol", slot: "symbol", ask: "What is just the symbol, with no numbers?",
      right: problem.values.symbol, options: choices(problem.values.symbol, wrongSymbols(problem.values)),
      hint: () => "Copy the letters from the isotope symbol.", strongHint: "Check your capital and lowercase letters.",
      because: "The symbol is only the letters.", done: learn("symbol"),
    });
    ["mass", "atomic", "name", "symbol"].forEach((field) => known.add(field));
  }
  // Start with APE, or the periodic table. If neither works, M − N = A.
  let from = APE.find((field) => known.has(field));
  if (!from) {
    const seen = ["name", "symbol"].find((field) => known.has(field));
    add("atomic", ...(seen ? [atomicFromTable(seen)] : equationQuestions("atomic")));
    from = "atomic";
  }
  APE.filter((field) => !known.has(field)).forEach((field) => add(field, apeQuestion(field, from)));
  ["name", "symbol"].filter((field) => !known.has(field)).forEach((field) => add(field, nameQuestion(field)));
  ["neutrons", "mass"].filter((field) => !known.has(field)).forEach((field) => add(field, ...equationQuestions(field)));
  return list.map((question, i) => ({ ...question, title: `Question ${i + 1} of ${list.length}: ${question.title}` }));
}

const newAtom = () => ({ known: [...problem.known], equation: "" });

function startIsotopesGuided(index) {
  beginProblem(index);
  replay = (answered) => {
    state = newAtom();
    answered.forEach((question) => question.done(state));
  };
  drawPage = (units, more, active) => drawAtom(active);
  state = newAtom();
  askQuestions(isotopeQuestions());
}

/* ---------- Independent practice: fill in the whole row ---------- */

/* What to look at when a box is wrong. The second one says more. */
function boxHints(field, typed) {
  const { values, atomicMass, isSymbolGiven, known } = problem;
  const { name, symbol, atomic, neutrons, mass } = values;
  const n = Number(typed);
  const apeGiven = APE.find((each) => known.includes(each));
  if (field === "name") {
    return [typed.toLowerCase().slice(0, 2) === name.slice(0, 2) ? "Check the spelling of the name." : "Check the name. The atomic number tells you the element.", `Find ${isSymbolGiven || known.includes("symbol") ? symbol : `number ${atomic}`} on your periodic table.`];
  }
  if (field === "symbol") {
    return typed.toUpperCase() === symbol.toUpperCase()
      ? ["Check the symbol. First letter = capital. Second letter = lowercase.", "Only the first letter is a capital."]
      : ["Check the symbol. Use your periodic table.", `Find ${name} on your periodic table.`];
  }
  if (APE.includes(field)) {
    const title = capital(APE_WORDS[field]);
    if (isSymbolGiven) return [n === mass ? "You used the mass number. The atomic number is on the bottom." : `Check ${APE_WORDS[field]}. Look at the bottom number in the symbol.`, "The bottom number is the atomic number. Then use APE: A = P = E."];
    if (apeGiven) return [`Check ${APE_WORDS[field]}. Use APE.`, `${title} is the same as ${APE_WORDS[apeGiven]}.`];
    if (known.includes("name") || known.includes("symbol")) {
      return [n === atomicMass && n !== atomic ? "That is close to the atomic mass. Use the atomic number." : `Check ${APE_WORDS[field]}. Use your periodic table and APE.`, `Find ${name} on your periodic table. Use its atomic number. Then A = P = E.`];
    }
    return [n === mass + neutrons ? "You added. We need A, so use M − N = A." : `Check ${APE_WORDS[field]}. Which equation has A by itself?`, `Use M − N = A. That is ${mass} − ${neutrons}. Then use APE.`];
  }
  if (field === "neutrons") return [n === mass + atomic ? "You added. We need N, so use M − A = N." : "Check the neutrons. Which equation has N by itself?", `Use M − A = N. That is ${mass} − ${atomic}.`];
  if (isSymbolGiven) return ["Check the mass number. Look at the symbol.", "The mass number is on the top."];
  if (n === Math.abs(atomic - neutrons)) return ["You subtracted. We need M, so use M = A + N.", `That is ${atomic} + ${neutrons}.`];
  return [n === atomicMass ? "That is from the periodic table. This isotope is different. Use M = A + N." : "Check the mass number. Which equation has M by itself?", `Use M = A + N. That is ${atomic} + ${neutrons}.`];
}

function startIsotopesIndependent(index) {
  beginProblem(index);
  misses = 0;
  setFeedback("");
  drawPicker();
  state = newAtom();
  $("task").hidden = false;
  $("finish").hidden = true;
  $("step").textContent = "";
  $("ask").textContent = "Fill in every blank box.";
  $("tip").textContent = "Use APE and your M, A and N equations.";
  const inputs = Object.fromEntries(Object.keys(FIELDS).filter((field) => !state.known.includes(field)).map((field) => {
    const box = element("input");
    box.type = "text";
    box.autocomplete = "off";
    box.autocapitalize = "none";
    box.spellcheck = false;
    box.setAttribute("autocorrect", "off");
    if (field !== "name" && field !== "symbol") box.inputMode = "numeric";
    box.setAttribute("form", "atom-form");
    return [field, box];
  }));
  drawAtom("", inputs);
  const form = element("form");
  form.id = "atom-form";
  const check = element("button", "button", "Check my work");
  check.type = "submit";
  form.append(check);
  $("work-area").replaceChildren(form);

  const finish = (message, kind) => {
    finishedProblems.add(current);
    const { atomic, neutrons, mass } = problem.values;
    state = { known: Object.keys(FIELDS), equation: `${atomic} + ${neutrons} = ${mass}` };
    setFeedback(message, kind);
    drawPicker();
    drawAtom();
    $("task").hidden = true;
    drawFinish();
    $("finish-title").focus({ preventScroll: true });
    $("feedback").scrollIntoView({ block: "nearest" });
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const typed = (field) => inputs[field].value.trim();
    if (Object.keys(inputs).some((field) => !typed(field))) {
      setFeedback("Fill in every blank box first.", "hint");
      return;
    }
    const isRight = (field) => {
      if (field === "symbol") return typed(field) === problem.values.symbol;
      if (field === "name") return typed(field).toLowerCase() === problem.values.name;
      return readNumber(inputs[field]) === problem.values[field];
    };
    Object.entries(inputs).forEach(([field, box]) => {
      box.classList.toggle("wrong", !isRight(field));
      box.setAttribute("aria-invalid", String(!isRight(field)));
    });
    // The numbers come first, because the name and the rest depend on the atomic number.
    const wrong = [...APE, "name", "symbol", "neutrons", "mass"].find((field) => inputs[field] && !isRight(field));
    if (!wrong) {
      finish("Yes! Every box is right.", "yes");
      return;
    }
    misses += 1;
    const [hint, strongHint] = boxHints(wrong, typed(wrong));
    setFeedback(`Not yet. ${misses === 1 ? hint : `${hint} ${strongHint}`}`, "hint", misses >= 3 ? () => finish("Here is the whole row.", "shown") : undefined);
  });
}

const PROBLEMS = SETS[document.body.dataset.set].map(atom);
