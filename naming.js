/*
  Chapter 5 guided practice, and the ionic compounds in Chapters 3 & 4 (give is "elements"), following the class notes.
    Formula to name: name each part. Type 2 uses the bubble method to find the Roman numeral.
    Name to formula: write each symbol with its charge, drop the charge and criss cross, then simplify.
    Type 3 uses prefixes and never criss crosses.
*/
const KINDS = ["Column 1 or 2, or Ag, Zn, Al", "Transition metal", "Nonmetal", "Hydrogen"];
const EXTRAS = ["Ag", "Zn", "Al"];
const NUMBER_WORDS = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
const SIGNS = ["⁺", "⁻"];

function naming(source) {
  const each = { ...source, ...compound(...source.what) };
  each.level = source.level;
  const isFormula = source.give === "formula";
  each.question = isFormula ? `What is the name of ${each.formula}?` : `What is the formula for ${each.name}?`;
  each.finalText = `${each.formula} = ${each.name}`;
  each.given = isFormula ? each.pieces : each.words;
  if (source.give === "elements") {
    each.given = [each.firstName, NONMETALS[each.second][0]];
    each.question = `What ionic formula do ${each.given.join(" and ")} make?`;
  }
  return each;
}

/* ---------- Drawing the work ---------- */

const blankWork = () => ({ answers: [], charges: [], bubbles: false, anion: false, cation: false, crossed: false, simple: false });

function workBox(text, slot, active, className = "") {
  return element("div", `part ${className}${text ? "" : " empty"}${slot === active || (active === "answers" && slot.startsWith("answer-")) ? " active" : ""}`, text || "?");
}

/* The two parts, what each one turns into, and the bubbles or the criss cross. */
function drawNaming(active) {
  const { given, give, type, first, second, raw, counts, pieces } = problem;
  const grid = element("div", "parts");
  const arrows = () => [0, 1].map(() => element("div", "down", "↓"));
  grid.append(...given.map((text, i) => workBox((i && state.anionName) || text, `given-${i}`, active, "given")), ...arrows());
  const rows = [grid];
  if (give === "formula" || type === 3) {
    grid.append(...[0, 1].map((i) => workBox(state.answers[i], `answer-${i}`, active)));
    if (type === 2) rows.unshift(...(state.bubbles || active === "bubbles" ? [bubbleTable(active)] : []));
  } else {
    grid.append(...[0, 1].map((i) => workBox(state.charges[i], `charge-${i}`, active)));
    if (state.crossed || active === "cross") {
      grid.append(crossLines(), ...(state.crossed ? [withCount(first, raw[0]), withCount(second, raw[1])] : [0, 0])
        .map((text) => workBox(text, "cross", active)));
    }
    if (state.simple && problem.simplifies) grid.append(...arrows(), ...pieces.map((text) => workBox(text, "simple", active, "done")));
  }
  $("naming").replaceChildren(...rows);
}

function crossLines() {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "cross");
  svg.setAttribute("viewBox", "0 0 100 40");
  svg.setAttribute("aria-hidden", "true");
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", "M30 3 L72 36 m-7 -1 l7 1 l-2 -7 M70 3 L28 36 m7 -1 l-7 1 l2 -7");
  svg.append(path);
  return svg;
}

/* One bubble for each atom or ion. Every bubble gets its charge. */
function bubbleTable(active) {
  const { first, second, counts, charge, firstCharge } = problem;
  const box = element("div", "bubbles");
  const columns = [[first, state.cation && `+${firstCharge}`], [second, state.anion && `−${charge}`]];
  box.append(...columns.map(([symbol, text], i) => {
    const column = element("div", `bubble-column${active === `bubbles-${i}` || active === "bubbles" ? " active" : ""}`);
    column.append(element("strong", "", symbol));
    const list = element("div", "bubble-list");
    if (state.bubbles) list.append(...Array.from({ length: counts[i] }, () => element("span", "bubble", text || "?")));
    column.append(list);
    return column;
  }));
  return box;
}

/* ---------- Questions for both directions ---------- */

/* Symbols students might guess from the name, such as So for sodium. */
const guessSymbol = (name) => name[0].toUpperCase() + name[1];
const lookalikes = (symbol) => ION_SHEET.find((list) => list.some(([ion]) => ion === symbol)).map(([ion]) => ion).filter((ion) => ion !== symbol);
const nonmetalIn = (ion) => ({ NO: "N", SO: "S", PO: "P", CO: "C", Cr: "O", OH: "O", "C₂": "C", Cl: "Cl" })[ion.slice(0, 2)];

const TYPE_HINTS = [
  "Look for it in column 1 or 2 of your periodic table. Ag, Zn and Al count too.",
  "Look at the middle block of your periodic table. Pb and Sn count too.",
  "Look on the right side of your periodic table.",
  "It is the very first element on your periodic table.",
];

/* Why it is this type. A name problem says the name, so it does not give away the symbol. */
const isAmmonium = () => problem.first === "NH₄";
const whyThisType = () => (isAmmonium() ? "Ammonium acts like Type 1." : problem.give === "name" && problem.type < 4 ? problem.firstWhy.replace(problem.first, capital(problem.firstName)) : problem.firstWhy);

function ammoniumQuestion() {
  const see = problem.give === "formula" ? "NH₄" : "ammonium";
  const right = "A polyatomic ion";
  return {
    title: "First part", ask: `Look at ${see}. What is it?`, slot: "given-0",
    right, options: ["1 element", right],
    hint: () => (problem.give === "formula" ? "How many elements are in NH₄?" : "Is ammonium on your periodic table, or on your polyatomic ion sheet?"),
    strongHint: `${capital(see)} is on your polyatomic ion sheet.`,
    because: "Ammonium is a polyatomic ion, and it acts like Type 1.",
    done: () => {},
  };
}

function firstQuestion() {
  if (isAmmonium()) return ammoniumQuestion();
  const { type, first, firstName, give, typeName, words } = problem;
  const see = give === "formula" ? first : type === 4 ? "“hydro”" : words[0];
  const right = KINDS[type - 1];
  return {
    title: "First element", ask: `Look at ${see}. What kind of element is it?`, tip: "Use your periodic table.",
    slot: "given-0", right, options: KINDS,
    hint: (choice) => {
      if (choice === KINDS[1] && EXTRAS.includes(first)) return "It is in the middle block, but it is one of the 3 extras: Ag, Zn and Al.";
      return give === "formula" || type === 4 ? `${see} is ${firstName}. Find it on your periodic table.` : `Find ${firstName} on your periodic table.`;
    },
    strongHint: TYPE_HINTS[type - 1],
    because: `${type === 3 ? `${give === "formula" ? first : capital(firstName)} is a nonmetal.` : whyThisType()} This is ${type === 4 ? "an acid" : typeName}.`,
    done: () => {},
  };
}

function secondQuestion() {
  const { second, ide, isIon, give } = problem;
  const see = give === "formula" ? second : ide;
  const [plain, ion] = ["1 nonmetal", "A polyatomic ion"];
  return {
    title: "Second part", ask: `Look at ${see}. What is it?`, slot: "given-1",
    right: isIon ? ion : plain, options: [plain, ion],
    hint: () => (give === "formula" ? `How many elements are in ${second}?` : "Is it on your polyatomic ion sheet?"),
    strongHint: isIon ? `${see} is on your polyatomic ion sheet.` : `${see} is only 1 element.`,
    because: isIon ? "It is on your polyatomic ion sheet." : `${second} is ${NONMETALS[second][0]}, a nonmetal.`,
    done: () => {},
  };
}

/* ---------- Formula to name ---------- */

function firstNameQuestion() {
  const { first, firstName, type } = problem;
  const list = type === 3 ? Object.values(NONMETALS).map(([name]) => name)
    : [...Object.values(TYPE_1_METALS).map(([name]) => name), ...Object.values(TYPE_2_METALS)];
  // Names with the same first letter are the best wrong answers.
  const others = shuffle(list).sort((a, b) => (b[0] === firstName[0]) - (a[0] === firstName[0]));
  return {
    title: isAmmonium() ? "Name the first part" : "Name the first element", ask: `What is the name of ${first}?`, slot: "answer-0",
    right: firstName, options: choices(firstName, isAmmonium() ? ["nitrate", "nitride", "hydroxide"] : others),
    hint: () => `Find ${first} on your ${isAmmonium() ? "polyatomic ion sheet" : "periodic table"}.`,
    strongHint: isAmmonium() ? "It is the only one on your sheet with a + charge." : `${first} is number ${ATOMIC_NUMBERS[first]} on your periodic table.`,
    because: `${first} is ${firstName}.${type === 2 ? " It still needs a Roman numeral." : ""}`,
    done: (s) => { s.answers[0] = type === 2 ? `${firstName} (?)` : firstName; },
  };
}

function secondNameQuestion() {
  const { second, isIon, ide } = problem;
  if (isIon) {
    const near = lookalikes(second).filter((ion) => ion !== "NH₄").map((ion) => IONS[ion][0]);
    const others = [...near, NONMETALS[nonmetalIn(second)][1], ...shuffle(Object.values(IONS).filter(([name]) => name !== "ammonium").map(([name]) => name))];
    return {
      title: "Name the polyatomic ion", ask: `What is the name of ${second}?`, tip: "Use your polyatomic ion sheet. Do NOT change the ending!", slot: "answer-1",
      right: ide, options: choices(ide, others),
      hint: (choice) => {
        const other = Object.keys(IONS).find((ion) => IONS[ion][0] === choice);
        return other ? `${capital(choice)} is ${other}. Look at ${second} again.` : "The -ide ending is for 1 nonmetal. This is a polyatomic ion.";
      },
      strongHint: `Find (${second}) on your sheet. Check the small numbers. It starts with “${ide.slice(0, 3)}”.`,
      because: `${second} is ${ide}. The ending does not change.`,
      done: (s) => { s.answers[1] = ide; },
    };
  }
  const [name] = NONMETALS[second];
  const root = ide.replace(/ide$/, "");
  return {
    title: "Change the ending", ask: `${second} is ${name}. What does it change to?`, slot: "answer-1",
    right: ide, options: choices(ide, [name, `${root}ate`, `${root}ite`]),
    hint: (choice) => (choice === name ? "The second element needs a new ending." : "That ending is for a polyatomic ion. This is 1 nonmetal."),
    strongHint: "A nonmetal at the end gets the ending -ide.",
    because: `${capital(name)} changes to ${ide}.`,
    done: (s) => { s.answers[1] = ide; },
  };
}

function bubbleQuestions() {
  const { first, second, counts: [metals, others], charge, firstCharge, isIon, firstName } = problem;
  const total = others * charge;
  const say = (a, b) => `${a} ${first} and ${b} ${second}`;
  const right = say(metals, others);
  const plus = `+${firstCharge}`;
  const listOf = Array(others).fill(`−${charge}`).join(" and ");
  return [{
    title: "Draw the bubbles", ask: "How many bubbles do we need?", tip: `Draw 1 bubble for each ${isIon ? "atom or polyatomic ion" : "atom"}.`,
    slot: "bubbles", right, options: choices(right, [say(others, metals), say(1, 1), say(metals + 1, others), say(metals, others + 1), say(metals + 1, others + 1)]),
    hint: () => `Look at the small numbers.${isIon ? ` Count (${second}) as 1 group.` : ""} No small number means 1.`,
    strongHint: `${first} has ${metals}. Now find the small number for ${second}${isIon && others > 1 ? ", outside the parentheses" : ""}.`,
    because: `There ${metals === 1 ? "is" : "are"} ${right}.`,
    done: (s) => { s.bubbles = true; },
  }, {
    title: "Fill in the charge", ask: `What is the charge of each ${second}?`,
    tip: isIon ? "Use your polyatomic ion sheet." : "Use your periodic table.", slot: "bubbles-1",
    right: `−${charge}`, options: ["−1", "−2", "−3"],
    hint: () => (isIon ? `Find (${second}) on your sheet. Look at the small number at the top.` : `Find ${second} on your periodic table. Look at the charge for its column.`),
    strongHint: `It is written ${withCharge(second, charge, "⁻")}.`,
    because: `Every ${second} bubble is −${charge}.`,
    done: (s) => { s.anion = true; },
  }, {
    title: "Add up the charges", ask: `What do the ${second} bubbles add up to?`, slot: "bubbles-1",
    right: `−${total}`, options: choices(`−${total}`, [charge, total + charge, total + 1, others, total + 2].map((n) => `−${n}`)),
    hint: () => `Add every ${second} bubble. There ${others === 1 ? "is only 1" : `are ${others}`}.`,
    strongHint: others === 1 ? `There is 1 bubble, and it is −${charge}.` : `Add ${listOf}.`,
    because: `The ${second} side is −${total}.`,
    done: () => {},
  }, {
    title: "Make the total 0", ask: `The total has to be 0. What is the charge of each ${first} bubble?`,
    tip: `The ${second} side is −${total}. So the ${first} side has to be +${total}.`, slot: "bubbles-0",
    right: plus, options: choices(plus, [total, metals, others, firstCharge + 1, firstCharge + 2].filter((n) => n > 0).map((n) => `+${n}`)),
    hint: (choice) => (choice === `+${total}` && metals > 1
      ? `+${total} is for all of the ${first} bubbles together. What is just 1 bubble?`
      : metals === 1 ? `There is only 1 ${first} bubble. It has to make all of the +${total}.` : `Share +${total} between ${metals} ${first} bubbles.`),
    strongHint: metals === 1 ? `What do you add to −${total} to get 0?` : `${total} ÷ ${metals} = ?`,
    because: metals === 1 ? `There is 1 ${first}, so it is ${plus}.` : `${total} ÷ ${metals} = ${firstCharge}. Each ${first} is ${plus}.`,
    done: (s) => { s.cation = true; },
  }, {
    title: "Write the Roman numeral", ask: `Each ${first} is ${plus}. What Roman numeral do we write?`, slot: "answer-0",
    right: ROMAN[firstCharge], options: choices(ROMAN[firstCharge], [metals, others, firstCharge + 1, firstCharge - 1, firstCharge + 2].filter((n) => n > 0).map((n) => ROMAN[n])),
    hint: () => "The Roman numeral is the charge of 1 metal atom.",
    strongHint: `Find ${firstCharge} on your Roman numeral list.`,
    because: `${firstName} (${ROMAN[firstCharge]}) means ${withCharge(first, firstCharge, "⁺")}.`,
    done: (s) => { s.answers[0] = problem.words[0]; },
  }];
}

function prefixQuestion(i) {
  const { counts, first, second, firstName, ide, words } = problem;
  const n = counts[i];
  const symbol = i ? second : first;
  const word = i ? ide : firstName;
  const right = words[i];
  const close = [n + 1, n - 1, n + 2, 2, 3].filter((m) => m > 0 && m !== n);
  const others = i
    ? [NONMETALS[second][0], ide, ...close.map((m) => withPrefix(m, ide))]
    : [`${withPrefix(n, firstName)}`, ...(n > 1 ? [firstName] : []), ...close.map((m) => withPrefix(m, firstName))];
  return {
    title: i ? "Name the second element" : "Name the first element",
    ask: `There ${n === 1 ? "is" : "are"} ${n} ${symbol}. ${i ? "How do we write it?" : "How do we start the name?"}`,
    tip: i ? "Use a prefix, and change the ending to -ide." : "Use your prefix list. Mono can't go on the first element.",
    slot: `answer-${i}`, right, options: choices(right, others),
    hint: (choice) => {
      if (!i && n === 1 && choice.startsWith("mono")) return "Mono can't go on the first element.";
      if (choice === word || choice === NONMETALS[symbol][0]) return i && choice !== ide ? "The second element needs a prefix and the ending -ide." : "It needs a prefix. How many are there?";
      return `Look at the small number after ${symbol}. No small number means 1.`;
    },
    strongHint: !i && n === 1 ? "There is only 1, and it is first. It gets no prefix." : `The prefix for ${n} is ${PREFIX_LIST[n]}-.`,
    because: !i && n === 1 ? "Mono can't go on the first element, so there is no prefix." : `${capital(NUMBER_WORDS[n])} is ${PREFIX_LIST[n]}-.${right.startsWith(PREFIX_LIST[n]) ? "" : ` We drop the “${PREFIX_LIST[n].at(-1)}” before oxide.`}`,
    done: (s) => { s.answers[i] = right; },
  };
}

function acidNameQuestion() {
  const { second, words, ide } = problem;
  const [name, , , acid] = NONMETALS[second];
  return {
    title: "Change the ending", ask: `Acids are hydro-nonmetal-ic acid. What does ${name} change to?`, slot: "answer-1",
    right: acid, options: choices(acid, [ide, name, ide.replace(/ide$/, "ate")]),
    hint: () => "An acid name does not end in -ide or -ate. Look at the naming rule.",
    strongHint: `Put -ic on the end of ${name.slice(0, 4)}...`,
    because: `${capital(name)} changes to ${acid}.`,
    done: (s) => { s.answers = [...words]; },
  };
}

/* The last question for formula to name. The wrong answers use rules from the other types. */
function wholeNameQuestion() {
  const { type, name, firstName, ide, counts, second, charge, firstCharge, isIon } = problem;
  const [wrong, hint, strongHint] = {
    1: [
      [`${firstName} (${ROMAN[firstCharge]}) ${ide}`, `${firstName} ${withPrefix(Math.max(counts[1], 2), ide)}`, `${firstName} ${isIon ? NONMETALS[nonmetalIn(second)][1] : NONMETALS[second][0]}`],
      (choice) => {
        if (choice.includes("(")) return "Type 1 does not need a Roman numeral.";
        return choice.endsWith(withPrefix(Math.max(counts[1], 2), ide)) ? "Type 1 does not use prefixes." : `The second part is ${ide}. Check the ending.`;
      },
      "Write the name of the first part. Then write the second part, just like we named it.",
    ],
    2: [
      [`${firstName} ${ide}`, ...[counts[0], counts[1], charge, firstCharge + 1].filter((n) => n !== firstCharge).map((n) => `${firstName} (${ROMAN[n]}) ${ide}`), `${firstName} ${withPrefix(Math.max(counts[1], 2), ide)}`],
      (choice) => (choice.includes("(") ? "The Roman numeral is the charge of the metal. It is not the small number." : "Type 2 needs a Roman numeral."),
      `Each metal bubble is +${firstCharge}. That is the Roman numeral.`,
    ],
    4: [
      [`hydrogen ${ide}`, name.replace("hydro", ""), `hydro${ide} acid`],
      () => "The rule is hydro-nonmetal-ic acid.",
      "It starts with hydro-, ends with -ic, and then says acid.",
    ],
  }[type];
  return {
    title: "Write the whole name", ask: `What is the whole name of ${problem.formula}?`, slot: "answers",
    right: name, options: choices(name, wrong), hint, strongHint,
    because: `${problem.formula} is ${name}.`, done: () => {},
  };
}

function toNameQuestions() {
  switch (problem.type) {
    case 1: return [firstQuestion(), secondQuestion(), firstNameQuestion(), secondNameQuestion(), wholeNameQuestion()];
    case 2: return [firstQuestion(), secondQuestion(), firstNameQuestion(), secondNameQuestion(), ...bubbleQuestions(), wholeNameQuestion()];
    case 3: return [firstQuestion(), secondQuestion(), prefixQuestion(0), prefixQuestion(1)];
    default: return [firstQuestion(), acidNameQuestion(), wholeNameQuestion()];
  }
}

/* ---------- Name to formula ---------- */

function chargeQuestion(i) {
  const { type, first, second, firstName, firstCharge, charge, isIon, words, ide } = problem;
  const symbol = i ? second : first;
  const n = i ? charge : firstCharge;
  const right = withCharge(symbol, n, SIGNS[i]);
  const other = n === 1 ? 2 : n - 1;
  const word = i ? (type === 4 ? words[1].replace(" acid", "") : ide) : (type === 4 ? "hydro" : words[0]);
  const fullName = i ? (isIon ? ide : NONMETALS[second][0]) : firstName;
  const others = i && isIon
    ? [...lookalikes(symbol).map((ion) => withCharge(ion, IONS[ion][1], IONS[ion][2] || "⁻")), withCharge(nonmetalIn(symbol), NONMETALS[nonmetalIn(symbol)][2], "⁻"), withCharge(symbol, other, "⁻"), withCharge(symbol, n, "⁺")]
    : [withCharge(symbol, other, SIGNS[i]), withCharge(symbol, n, SIGNS[1 - i]), withCharge(guessSymbol(fullName), n, SIGNS[i]), withCharge(symbol, n + 1, SIGNS[i])];
  const place = (i && isIon) || (!i && isAmmonium()) ? "Use your polyatomic ion sheet." : !i && type === 2 ? "The Roman numeral tells the charge of the metal." : "Use the charges on your periodic table.";
  return {
    title: i ? "Second symbol and charge" : "First symbol and charge",
    ask: `What is the symbol and charge for ${word === "hydro" ? "“hydro”" : word}?`, tip: place, slot: `charge-${i}`,
    right, options: choices(right, others),
    hint: (choice) => {
      const isSymbol = choice.replace(/[()]/g, "").replace(/[⁰-⁹¹²³⁺⁻]/g, "") === symbol;
      if (!isSymbol && !i && isAmmonium()) return "Find ammonium on your sheet.";
      if (!isSymbol) return i && isIon ? `Find ${ide} on your sheet. Read the whole name.` : `Check the symbol for ${fullName}.`;
      if (!choice.endsWith(SIGNS[i])) return i ? "The second part is always negative." : "The first part is always positive.";
      return !i && type === 2 ? "The symbol is right. Look at the Roman numeral for the charge." : "The symbol is right. Check the charge.";
    },
    strongHint: `The symbol is ${symbol}. The charge is ${n}${i ? "−" : "+"}.`,
    because: !i && type === 2 ? `(${ROMAN[n]}) means ${n}+.` : `${capital(word === "hydro" ? "hydrogen" : word)} is ${right}.`,
    done: (s) => { s.charges[i] = right; },
  };
}

function crissCrossQuestion() {
  const { first, second, raw, rawFormula, firstCharge, charge, isIon, simplifies } = problem;
  const flipped = withCount(first, raw[1]) + withCount(second, raw[0]);
  const bare = first + smallText(raw[0]) + second + smallText(raw[1]);
  const plain = first + second;
  const ones = [first, second].map((symbol, i) => symbol + (raw[i] === 1 ? "₁" : smallText(raw[i]))).join("");
  const others = [...(problem.give === "elements" && ones !== rawFormula ? [ones] : []), ...(bare !== rawFormula ? [bare] : []), flipped, plain,
    withCount(first, raw[0] + 1) + withCount(second, raw[1]), withCount(first, raw[0]) + withCount(second, raw[1] + 1)];
  return {
    title: "Criss cross", ask: "Drop the charges and criss cross. What do you get?", tip: `No small number means 1.${simplifies ? " Don't simplify yet." : ""}`, slot: "cross",
    right: rawFormula, options: choices(rawFormula, others),
    hint: (choice) => {
      if (choice === ones && ones !== rawFormula) return "Don't write 1s in chemical formulas.";
      if (choice === bare) return `More than 1 ${isAmmonium() && raw[0] > 1 ? first : second} needs parentheses.`;
      if (choice === flipped) return "Each number goes down to the OTHER one.";
      return "Move each charge number down to the other one. Leave off the + and −.";
    },
    strongHint: `The ${firstCharge} from ${first} goes to ${second}. The ${charge} from ${second} goes to ${first}.`,
    because: `The ${firstCharge} goes to ${second}, and the ${charge} goes to ${first}.`,
    done: (s) => { s.crossed = true; },
  };
}

function simplifyQuestions() {
  const { rawFormula, formula, raw, counts, simplifies, first, second } = problem;
  const by = commonFactor(...raw);
  const [yes, no] = ["Yes, simplify", "No, it is done"];
  const list = [{
    title: "Check if you can simplify", ask: `Can you simplify ${rawFormula}?`,
    tip: "Look at the 2 numbers you criss crossed.", slot: "cross",
    right: simplifies ? yes : no, options: [yes, no],
    hint: () => `The numbers are ${raw[0]} and ${raw[1]}. Is there a number bigger than 1 that goes into both?`,
    strongHint: simplifies ? `${by} goes into ${raw[0]} and ${raw[1]}.` : `Only 1 goes into ${raw[0]} and ${raw[1]}.`,
    because: simplifies ? `${by} goes into both.` : `Only 1 goes into ${raw[0]} and ${raw[1]}.`,
    done: () => {},
  }];
  if (simplifies) {
    const write = (a, b) => withCount(first, a) + withCount(second, b);
    list.push({
      title: "Simplify", ask: `Divide each number by ${by}. What is the formula?`, tip: `The numbers are ${raw[0]} and ${raw[1]}.`, slot: "simple",
      right: formula, options: choices(formula, [write(counts[1], counts[0]), write(raw[0], counts[1]), write(counts[0], raw[1]), write(counts[0], counts[1] + 1), write(counts[0] + 1, counts[1])]),
      hint: () => "Divide both numbers. A 1 is not written.",
      strongHint: `${raw[0]} ÷ ${by} = ${counts[0]}, and ${raw[1]} ÷ ${by} = ${counts[1]}.`,
      because: `The numbers are now ${counts[0]} and ${counts[1]}.`,
      done: (s) => { s.simple = true; },
    });
  }
  return list;
}

function countQuestion(i) {
  const { counts, first, second, words } = problem;
  const [symbol, n] = [i ? second : first, counts[i]];
  const right = withCount(symbol, n);
  const [name] = NONMETALS[symbol];
  return {
    title: i ? "Second symbol" : "First symbol", ask: `What do we write for ${words[i]}?`,
    tip: "The prefix tells how many. No prefix means 1.", slot: `answer-${i}`,
    right, options: choices(right, [withCount(symbol, n + 1), withCount(symbol, n > 1 ? n - 1 : 3), withCount(guessSymbol(name), n), withCount(symbol, n + 2)]),
    hint: (choice) => (choice.replace(/[₀-₉]/g, "") === symbol ? "The symbol is right. Look at the prefix." : `Check the symbol for ${name}.`),
    strongHint: n === 1 && !i ? `There is no prefix, so there is 1 ${symbol}.` : `The prefix ${PREFIX_LIST[n]}- means ${n}.`,
    because: n === 1 && !i ? "No prefix means 1. A 1 is not written." : `${capital(PREFIX_LIST[n])}- means ${n}.`,
    done: (s) => { s.answers[i] = right; },
  };
}

function putTogetherQuestion() {
  const { first, second, counts: [a, b], formula } = problem;
  const by = commonFactor(a, b);
  const write = (x, y) => withCount(first, x) + withCount(second, y);
  const flipped = write(b, a);
  return {
    title: "Write the formula", ask: "What is the formula?", tip: "This is Type 3. Don't criss cross!", slot: "answers",
    right: formula, options: choices(formula, [flipped, ...(by > 1 ? [write(a / by, b / by)] : []), write(a, b + 1), write(a + 1, b)]),
    hint: (choice) => {
      if (choice === flipped) return "That is criss crossed. Type 3 does not criss cross.";
      return by > 1 && choice === write(a / by, b / by) ? "Don't simplify Type 3. The prefixes tell exactly how many." : "Look at the prefixes again.";
    },
    strongHint: "Write the 2 parts next to each other. Don't change the numbers.",
    because: "The prefixes tell us the small numbers. We don't criss cross.",
    done: () => {},
  };
}

const toFormulaQuestions = () => (problem.type === 3
  ? [firstQuestion(), countQuestion(0), countQuestion(1), putTogetherQuestion()]
  : [firstQuestion(), chargeQuestion(0), chargeQuestion(1), crissCrossQuestion(), ...simplifyQuestions()]);

/* ---------- Ionic compounds (Chapters 3 & 4) ---------- */

function anionQuestion() {
  const { second, ide } = problem;
  const [name] = NONMETALS[second];
  const root = ide.replace(/ide$/, "");
  return {
    title: "Name the anion", ask: `The anion is ${name}. What does its name change to?`, tip: "The anion is the negative ion.", slot: "given-1",
    right: ide, options: choices(ide, [name, `${root}ate`, `${root}ine`, `${root}ium`]),
    hint: (choice) => (choice === name ? "The anion gets a new ending." : "Check the ending."),
    strongHint: "The name of the anion ends in -ide.",
    because: `${capital(name)} changes to ${ide}.`,
    done: (s) => { s.anionName = ide; },
  };
}

/* The 3 class steps go in the titles. */
const ionicQuestions = () => [
  anionQuestion(),
  ...[chargeQuestion(0), chargeQuestion(1)].map((question) => ({ ...question, title: "Write ions with their charge" })),
  { ...crissCrossQuestion(), title: "Drop +/− and criss cross", ask: "Drop the + and − and criss cross the numbers down. What do you get?" },
  ...simplifyQuestions().map((question) => ({ ...question, title: "If needed, simplify" })),
];

const ATOMIC_NUMBERS = {
  Li: 3, Be: 4, C: 6, N: 7, O: 8, F: 9, Na: 11, Mg: 12, Al: 13, P: 15, S: 16, Cl: 17, K: 19, Ca: 20, Ti: 22, V: 23, Cr: 24, Mn: 25, Fe: 26,
  Co: 27, Ni: 28, Cu: 29, Zn: 30, Se: 34, Br: 35, Sr: 38, Ag: 47, Sn: 50, I: 53, Ba: 56, W: 74, Au: 79, Pb: 82,
};

function namingQuestions() {
  const list = { formula: toNameQuestions, name: toFormulaQuestions, elements: ionicQuestions }[problem.give]();
  return list.map((question, i) => ({ ...question, title: `Question ${i + 1} of ${list.length}: ${question.title}` }));
}

function startNamingGuided(index) {
  beginProblem(index);
  replay = (answered) => {
    state = blankWork();
    answered.forEach((question) => question.done(state));
  };
  drawPage = (units, more, active) => drawNaming(active);
  state = blankWork();
  askQuestions(namingQuestions());
}

const PROBLEMS = SETS[document.body.dataset.set].map(naming);
