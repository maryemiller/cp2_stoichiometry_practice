/* Chapter 11 orbital notation and electron configurations, guided and independent. The rules are in electrons.js. */
const kindOfPage = document.body.dataset.set.split("-")[0]; // "orbital" or "configurations"

function electronProblem({ level, symbol, start, isNoble }) {
  const [name, count] = ELEMENT_LIST[symbol];
  const gas = isNoble ? nobleGasFor(symbol) : undefined;
  const isOrbital = kindOfPage === "orbital";
  const parts = partsAfter(symbol, gas);
  const config = writeParts(parts, gas);
  const startCount = start || gas ? ELEMENT_LIST[start || gas][1] : 0;
  return {
    level, symbol, name, count, start, gas, parts, startCount,
    before: start ? buildUp(startCount) : [],
    isException: EXCEPTIONS.includes(symbol),
    question: isOrbital ? `Fill in the orbital notation for ${name} (${symbol}).`
      : `Write the ${isNoble ? "noble gas notation" : "full electron configuration"} for ${name} (${symbol}).`,
    equation: start ? `The first ${startCount} electrons are filled in for you.` : "",
    config, finalText: `${symbol}: ${isOrbital ? writeParts(electronParts(symbol)) : config}`,
  };
}

/* ---------- Drawing ---------- */

/* The class periodic table, with a color for s, p, d and f. Finished sections are bright. */
function drawTable(done) {
  const table = element("div", "blocks");
  table.setAttribute("role", "img");
  const last = done.at(-1);
  table.setAttribute("aria-label", `Periodic table with a label on each section.${last ? ` Filled up to ${last}.` : ""}`);
  const add = (text, className, row, column, span) => {
    const box = element("span", className, text);
    box.style.gridArea = `${row} / ${column} / auto / span ${span}`;
    table.append(box);
  };
  const look = (section) => `block block-${section[1]}${done.includes(section) ? " done" : ""}${section === last ? " last" : ""}`;
  SECTIONS.forEach((section) => {
    const [level, letter] = [Number(section[0]), section[1]];
    if (section === "1s") {
      add("1s", look(section), 1, 1, 1);
      add("1s", look(section), 1, 18, 1);
    } else if (letter === "s") add(section, look(section), level, 1, 2);
    else if (letter === "p") add(section, look(section), level, 13, 6);
    else if (letter === "d") add(section, look(section), level + 1, 3, 10);
    else add(section, look(section), level + 5, 3, 14);
  });
  NOBLE_GASES.forEach((gas, i) => add(gas, `gas${gas === state.gas ? " done" : ""}`, i + 1, 19, 1));
  return table;
}

/* One section of boxes, with its name under it. onTap makes the boxes into buttons. */
function drawBoxes(section, boxes, onTap) {
  const group = element("div", "orbital");
  const row = element("div", "orbital-boxes");
  row.append(...boxes.map((box, i) => {
    const node = element(onTap ? "button" : "span", "orbital-box", box ? ARROWS[box] || box : "");
    if (onTap) {
      node.type = "button";
      node.addEventListener("click", () => onTap(i));
      node.setAttribute("aria-label", `${section} box ${i + 1}: ${["empty", "1 arrow", "2 arrows"][box]}`);
    }
    return node;
  }));
  group.append(row, element("span", "orbital-name", section));
  return group;
}

/* state.boxes is a list of [section, boxes]. state.parts is the configuration so far. */
function drawElectrons(active) {
  const nodes = [];
  if (state.showsTable) nodes.push(drawTable(state.gas ? SECTIONS.slice(0, buildUp(problem.startCount).length + state.parts.length) : [...state.boxes, ...state.parts].map(([section]) => section)));
  if (kindOfPage === "orbital") {
    const area = element("div", "orbitals");
    area.append(...state.boxes.map(([section, boxes]) => drawBoxes(section, boxes)));
    if (active === "boxes") {
      const next = drawBoxes(state.next || "?", state.next ? shareBoxes(state.next, 0) : [0]);
      next.classList.add("active");
      area.append(next);
    }
    if (area.childNodes.length) nodes.push(area);
  } else {
    const line = element("p", "configuration");
    const text = writeParts(state.parts, state.gas);
    line.append(...text.split(" ").filter(Boolean).map((part) => element("span", "", part)));
    if (active === "parts") line.append(element("span", "active", "?"));
    if (line.childNodes.length) nodes.push(line);
  }
  $("electrons").replaceChildren(...nodes);
}

/* ---------- Guided practice ---------- */

const letterRule = (section) => `${section[1]} holds up to ${holds(section)}.`;
const electronWord = (n) => `${n} electron${n === 1 ? "" : "s"}`;
const whereNext = (section) => (section[1] === "f" ? "The 2 rows at the bottom fit in right after 6s and 7s." : "Move to the right. At the end of a row, go down to the next row.");

function countQuestion() {
  const { name, count, startCount } = problem;
  const mass = Math.round(ELEMENT_LIST[problem.symbol][2]);
  return {
    title: "Count the electrons", slot: "", ask: `How many electrons does ${name} have?`, tip: "APE: Atomic number = Protons = Electrons",
    right: String(count), options: choices(String(count), [mass, count + 1, count - 1].map(String)),
    hint: (choice) => (Number(choice) === mass ? "That is close to the atomic mass. Use the atomic number." : `Find ${name} on your periodic table. Look at the atomic number.`),
    strongHint: "The atomic number is a whole number. Electrons are the same as the atomic number.",
    because: `${capital(name)} is number ${count}, so it has ${electronWord(count)}.${problem.start ? ` ${startCount} are filled in already.` : ""}`,
    done: () => {},
  };
}

/* Other sections a student might pick: the one after, the wrong level, or one that was skipped. */
function wrongSections(section) {
  const at = SECTIONS.indexOf(section);
  const [level, letter] = [Number(section[0]), section[1]];
  return [
    ...(letter === "d" || letter === "f" ? [`${level + 1}${letter}`, `${level + 1}p`] : []),
    ...(letter === "s" && level > 3 ? [`${level - 1}d`] : []),
    ...(letter === "s" ? [`${level}p`, `${level + 1}s`] : []),
    SECTIONS[at + 1], `${level + 1}p`, `${level}s`, SECTIONS[at + 2],
  ].filter((each) => SECTIONS.includes(each) && each !== section);
}

/* What the shell parts look like before chromium and copper move 1 electron. */
const ruleParts = () => buildUp(problem.count).slice(buildUp(problem.startCount).length);

function orbitalQuestions() {
  const { startCount, before, count } = problem;
  const list = [];
  let left = count - startCount;
  let last = before.at(-1)?.[0];
  ruleParts().forEach(([section, n]) => {
    const [from, room, boxes] = [last, left, shareBoxes(section, n)];
    list.push({
      title: "Build from bottom → up", slot: "boxes", ask: from ? `What comes after ${from}?` : "Where do we start?", tip: "Read across the periodic table, like a book.",
      right: section, options: choices(section, wrongSections(section)),
      hint: () => (from ? `Find ${from} on the periodic table. Then go to the next section.` : "Start at the top left corner of the periodic table."),
      strongHint: from ? whereNext(section) : "Hydrogen is first. What section is it in?",
      because: from ? `${section} comes after ${from}.` : "We always start with 1s.", done: (s) => { s.next = section; },
    });
    list.push(boxQuestion(section, n, room, boxes));
    left -= n;
    last = section;
  });
  return list;
}

/* Which boxes are filled in the right way? The choices are drawn as boxes. */
function boxQuestion(section, n, room, right) {
  const size = right.length;
  const isFull = n === holds(section);
  const pairFirst = Array.from({ length: size }, (_, i) => Math.min(2, Math.max(0, n - i * 2)));
  const sameWay = right.map((box) => (box === 2 ? "↑↑" : box));
  const oneEach = right.map(() => 1);
  const other = n === 1 ? shareBoxes(section, 2) : shareBoxes(section, n - 1);
  const more = shareBoxes(section, Math.min(n + 1, holds(section)));
  const options = new Map();
  [right, pairFirst, sameWay, oneEach, other, more].forEach((boxes) => {
    if (options.size < 4) options.set(writeBoxes(boxes), boxes);
  });
  const answer = writeBoxes(right);
  const total = (boxes) => boxes.reduce((sum, box) => sum + (box === "↑↑" ? 2 : box), 0);
  const hint = (choice) => {
    const boxes = options.get(choice);
    if (total(boxes) !== n) return `Count the arrows. ${isFull ? `${section} is full with ${n}.` : `We have ${electronWord(room)} left.`}`;
    if (boxes.includes("↑↑")) return "Two arrows in one box spin in opposite directions.";
    return "Share before we pair. Each box gets 1 arrow first.";
  };
  return {
    title: isFull ? "Spin in opposite directions" : "Share before we pair", slot: "boxes", ask: `Which one shows ${section} filled in the right way?`,
    tip: `We have ${electronWord(room)} left. ${letterRule(section)}`, right: answer, text: answer, hint,
    strongHint: (choice) => `${hint(choice)} ${section} needs ${electronWord(n)}.`,
    because: isFull ? `${section} is full with ${electronWord(n)}. Each pair spins in opposite directions.` : `The last ${electronWord(n)} go${n === 1 ? "es" : ""} in ${section}.${n > 1 ? " Share before we pair." : ""}`,
    done: (s) => { s.boxes.push([section, right]); s.next = undefined; },
    draw: (area, onRight, onMiss) => {
      const question = { right: answer, options: shuffle([...options.keys()]) };
      drawChoices(area, question, onRight, onMiss);
      [...area.children].forEach((button, i) => {
        const boxes = options.get(question.options[i]);
        button.setAttribute("aria-label", boxes.map((box) => (box === "↑↑" ? "2 arrows up" : ["empty", "1 up", "1 up and 1 down"][box])).join(", "));
        button.replaceChildren(drawBoxes("", boxes).firstChild);
      });
    },
  };
}

function gasQuestion() {
  const { name, gas, count, startCount } = problem;
  const at = NOBLE_GASES.indexOf(gas);
  return {
    title: "Start with a noble gas", slot: "parts", ask: "Which noble gas do we start with?", tip: "Noble gases are in the last column. Use the one that comes before your element.",
    right: `[${gas}]`, options: choices(`[${gas}]`, [NOBLE_GASES[at + 1], NOBLE_GASES[at - 1], NOBLE_GASES[at + 2], NOBLE_GASES[at - 2]].filter(Boolean).map((each) => `[${each}]`)),
    hint: (choice) => (ELEMENT_LIST[choice.slice(1, -1)][1] > count ? `That has more electrons than ${name}. Go up one row.` : `There is a noble gas closer to ${name}.`),
    strongHint: `Find ${name}. Go to the end of the row above it.`,
    because: `${capital(ELEMENT_LIST[gas][0])} has ${startCount} electrons. ${count} − ${startCount} = ${count - startCount} left.`,
    done: (s) => { s.gas = gas; },
  };
}

/* One question for each part, such as 3p⁴. */
function configurationQuestions() {
  const { gas, startCount, count } = problem;
  const list = gas ? [gasQuestion()] : [];
  let left = count - startCount;
  let last = gas ? buildUp(startCount).at(-1)[0] : undefined;
  ruleParts().forEach(([section, n]) => {
    const [from, room, isAfterGas] = [last, left, gas && list.length === 1];
    const right = writePart([section, n]);
    const sections = wrongSections(section);
    const put = (each) => writePart([each, Math.min(room, holds(each))]);
    const wrongCount = room > holds(section) ? room : n < holds(section) ? holds(section) : n - 1;
    const others = [put(sections[0]), writePart([section, wrongCount]), sections[1] && put(sections[1]), writePart([section, n > 1 ? n - 1 : 2])].filter(Boolean);
    list.push({
      title: "Read across the periodic table", slot: "parts",
      ask: isAfterGas ? `What comes after [${gas}]?` : from ? `What comes after ${from}?` : "Where do we start?",
      tip: `We have ${electronWord(room)} left. s\u00a0=\u00a02, p\u00a0=\u00a06, d\u00a0=\u00a010, f\u00a0=\u00a014`,
      right, options: choices(right, others),
      hint: (choice) => {
        if (choice.slice(0, 2) !== section) return from ? `Find ${isAfterGas ? gas : from} on the periodic table. What section comes next?` : "Start at the top left corner of the periodic table.";
        if (room > holds(section)) return `The section is right. Check the small number. ${letterRule(section)}`;
        return `The section is right. Check the small number. We have ${electronWord(room)} left.`;
      },
      strongHint: from ? `${whereNext(section)} The next section is ${section}.` : "The first section is 1s. It holds 2 electrons.",
      because: `${section} ${from ? `comes after ${isAfterGas ? gas : from}` : "is first"}. ${n === holds(section) ? `It holds ${n}.` : `We have ${electronWord(n)} left for it.`}`,
      done: (s) => { s.parts.push([section, n]); },
    });
    left -= n;
    last = section;
  });
  return list;
}

/* Copper and chromium: 2 more questions. */
function exceptionQuestions() {
  if (!problem.isException) return [];
  const { name, parts } = problem;
  const isOrbital = kindOfPage === "orbital";
  const move = "Take 1 electron from 4s and move it to 3d";
  const swapped = parts.slice(-2);
  const regular = ruleParts().slice(-2);
  const right = isOrbital ? "" : writeParts(swapped);
  const others = isOrbital ? [] : [writeParts(regular), writeParts([["4s", 2], ["3d", swapped[1][1]]]), writeParts([["4s", 1], ["3d", regular[1][1]]])];
  const change = (s) => {
    if (isOrbital) s.boxes = [...s.boxes.slice(0, -2), ...swapped.map(([section, n]) => [section, shareBoxes(section, n)])];
    else s.parts = [...s.parts.slice(0, -2), ...swapped];
  };
  return [{
    title: "Check for an exception", slot: "", ask: `${capital(name)} is an exception. What happens instead?`, tip: "The two exceptions are copper and chromium.", wide: true,
    right: move, options: shuffle([move, "Take 1 electron from 3d and move it to 4s", "Take 1 electron from 4s and throw it away"]),
    hint: () => "The number of electrons stays the same. 3d gets 1 more.", strongHint: "3d needs 1 more electron. Take it from 4s.",
    because: isOrbital ? `Now 4s has 1 electron and 3d has ${swapped[1][1]}.` : "4s loses 1 electron, and 3d gets 1 more.", done: isOrbital ? change : () => {},
  }, ...(isOrbital ? [] : [{
    title: "Check for an exception", slot: "", ask: "What do 4s and 3d look like now?", tip: "Move 1 electron from 4s to 3d.",
    right, options: choices(right, others),
    hint: () => "4s goes down by 1. 3d goes up by 1.", strongHint: `4s goes from 2 to 1. 3d goes from ${regular[1][1]} to ${swapped[1][1]}.`,
    because: `The end is ${right}.`, done: change,
  }])];
}

const newElectrons = () => ({ boxes: problem.before.map(([section, n]) => [section, shareBoxes(section, n)]), parts: [], gas: undefined, next: undefined, showsTable: true });

function startElectronsGuided(index) {
  beginProblem(index);
  replay = (answered) => {
    state = newElectrons();
    answered.forEach((question) => question.done(state));
  };
  drawPage = (units, more, active) => drawElectrons(active);
  state = newElectrons();
  const list = [countQuestion(), ...(kindOfPage === "orbital" ? orbitalQuestions() : configurationQuestions()), ...exceptionQuestions()];
  askQuestions(list.map((question, i) => ({ ...question, title: `Question ${i + 1} of ${list.length}: ${question.title}` })));
}

/* ---------- Independent practice ---------- */

const same2 = (a, b) => a[0] === b[0] && a[1] === b[1];
const exceptionHint = () => [`${capital(problem.name)} is one of the two exceptions. What happens instead?`, "Take 1 electron from 4s and move it to 3d."];
const wrongTotal = (total, word) => [
  `Count your ${word}. You have ${total}. How many electrons does ${problem.name} have?`,
  `${capital(problem.name)} has ${problem.count} electrons.${problem.gas ? ` [${problem.gas}] has ${problem.startCount} of them.` : ""}`,
];

/* What to look at when the boxes are wrong. The second one says more. */
function orbitalHint(boxes) {
  const filled = boxes.map(([section, list]) => [section, list.reduce((a, b) => a + b, 0)]);
  const right = electronParts(problem.symbol);
  const isRule = buildUp(problem.count).every((part, i) => same2(part, filled[i])) && electronsIn(filled) === problem.count;
  if (problem.isException && isRule) return exceptionHint();
  if (electronsIn(filled) !== problem.count) return wrongTotal(electronsIn(filled), "arrows");
  const wrong = filled.findIndex(([, n], i) => n !== (right[i]?.[1] || 0));
  if (wrong >= 0) {
    if (problem.isException) return exceptionHint();
    return [`Build from bottom → up. Look at ${filled[wrong][0]}.`, `Fill ${filled[wrong][0]} all the way before you go on.`];
  }
  const pairedEarly = boxes.find(([, list]) => list.includes(2) && list.includes(0));
  return [`Share before we pair. Look at ${pairedEarly[0]}.`, "Each box gets 1 arrow first. Then go back and pair them."];
}

const isShared = ([, list]) => !(list.includes(2) && list.includes(0));

function configurationHint(typed, gas) {
  const { parts, name, count, startCount } = problem;
  if (problem.gas && !gas) return ["Start with a noble gas in brackets.", `Find ${name}. Go to the end of the row above it.`];
  if (gas !== problem.gas) {
    return ELEMENT_LIST[gas][1] >= count
      ? [`[${gas}] has too many electrons. Go up one row.`, `Find ${name}. Go to the end of the row above it.`]
      : [`There is a noble gas closer to ${name}.`, `Find ${name}. Go to the end of the row above it.`];
  }
  const noNumber = typed.find(([, n]) => !n);
  if (noNumber) return [`${noNumber[0]} needs a small number after it.`, "The small number is how many electrons are in that section."];
  if (problem.isException && writeParts(typed) === writeParts(ruleParts())) return exceptionHint();
  const at = typed.findIndex((part, i) => !parts[i] || !same2(part, parts[i]));
  const total = startCount + electronsIn(typed);
  if (at < 0) return [`Keep going. You have ${total} electrons so far.`, `${capital(name)} has ${count} electrons.`];
  const [section, n] = typed[at];
  if (!parts[at]) return wrongTotal(total, "electrons");
  if (section !== parts[at][0]) {
    const from = at ? typed[at - 1][0] : gas;
    return [from ? `Read across the periodic table. What comes after ${gas && !at ? `[${gas}]` : from}?` : "Start at the top left corner of the periodic table.", `${from ? "Next" : "First"} is ${parts[at][0]}.`];
  }
  if (n > holds(section)) return [`Check ${section}. How many electrons can ${section[1]} hold?`, letterRule(section)];
  if (problem.isException && at >= parts.length - 2) return exceptionHint();
  if (at < parts.length - 1) return [`Check ${section}. Fill it all the way before you go on.`, letterRule(section)];
  return wrongTotal(total, "electrons");
}

function finishElectrons(message, kind) {
  finishedProblems.add(current);
  state = { ...newElectrons(), boxes: electronParts(problem.symbol).map(([section, n]) => [section, shareBoxes(section, n)]), parts: problem.parts, gas: problem.gas, showsTable: false };
  setFeedback(message, kind);
  drawPicker();
  drawElectrons();
  $("task").hidden = true;
  drawFinish();
  $("finish-title").focus({ preventScroll: true });
  $("feedback").scrollIntoView({ block: "nearest" });
}

function missElectrons([hint, strongHint]) {
  misses += 1;
  setFeedback(`Not yet. ${misses === 1 ? hint : `${hint} ${strongHint}`}`, "hint", misses >= 3 ? () => finishElectrons(`The answer is ${problem.finalText}.`, "shown") : undefined);
  $("feedback").scrollIntoView({ block: "nearest" });
}

function startElectronsIndependent(index) {
  beginProblem(index);
  misses = 0;
  setFeedback("");
  drawPicker();
  drawPage = () => {};
  state = { ...newElectrons(), boxes: [], showsTable: false };
  $("electrons").replaceChildren();
  $("task").hidden = false;
  $("finish").hidden = true;
  $("step").textContent = "";
  $("work-area").replaceChildren(kindOfPage === "orbital" ? boxForm() : configurationForm());
}

const checkButton = (onCheck) => {
  const check = element("button", "button", "Check my work");
  check.type = "button";
  check.addEventListener("click", onCheck);
  return check;
};

/* Tap a box to add arrows: empty, 1 arrow, 2 arrows. One extra section is there too. */
function boxForm() {
  $("ask").textContent = "Tap the boxes to add arrows.";
  $("tip").textContent = "Tap once for 1 arrow. Tap again for 2. Tap again to start over.";
  const sections = SECTIONS.slice(0, buildUp(problem.count).length + 1);
  const boxes = sections.map((section, i) => [section, shareBoxes(section, problem.before[i]?.[1] || 0)]);
  const area = element("div", "builder");
  const orbitals = element("div", "orbitals");
  orbitals.append(...boxes.map(([section, list], i) => {
    if (problem.before[i]) return drawBoxes(section, list);
    const group = drawBoxes(section, list, (at) => {
      list[at] = (list[at] + 1) % 3;
      const button = group.querySelectorAll("button")[at];
      button.textContent = list[at] ? ARROWS[list[at]] : "";
      button.setAttribute("aria-label", `${section} box ${at + 1}: ${["empty", "1 arrow", "2 arrows"][list[at]]}`);
    });
    return group;
  }));
  area.append(orbitals, checkButton(() => {
    const right = electronParts(problem.symbol);
    const isRight = boxes.every(([, list], i) => list.reduce((a, b) => a + b, 0) === (right[i]?.[1] || 0)) && boxes.every(isShared);
    if (!boxes.some(([, list], i) => !problem.before[i] && list.some(Boolean))) setFeedback("Tap the boxes to add arrows.", "hint");
    else if (isRight) finishElectrons("Yes! Every arrow is in the right place.", "yes");
    else missElectrons(orbitalHint(boxes));
  }));
  return area;
}

/* Buttons for each section and small number. */
function configurationForm() {
  $("ask").textContent = "Build the configuration.";
  $("tip").textContent = `Tap the buttons in order. ${problem.gas ? "Start with a noble gas. " : ""}Each section needs a small number.`;
  let picked = []; // "[Ar]", "4s" or 2
  const line = element("p", "built");
  line.setAttribute("aria-live", "polite");
  const draw = () => {
    const words = [];
    picked.forEach((each) => {
      if (typeof each === "number" && words.length) words[words.length - 1] += raise(each);
      else words.push(String(each));
    });
    line.replaceChildren(...(words.length ? words.flatMap((word) => [element("span", "built-part", word), " "]) : ["?"]));
    line.classList.toggle("empty", !words.length);
  };
  const button = (text, className, onTap, name) => {
    const node = element("button", `choice ${className}`, text);
    node.type = "button";
    if (name) node.setAttribute("aria-label", name);
    node.addEventListener("click", () => { onTap(); draw(); });
    return node;
  };
  const group = (name, className, buttons) => {
    const box = element("div", `keys ${className}`);
    box.setAttribute("role", "group");
    box.setAttribute("aria-label", name);
    box.append(...buttons);
    return box;
  };
  const pick = (each) => () => {
    // A new small number takes the place of the old one. It can't go first or after a noble gas.
    if (typeof each === "number") {
      const last = picked.at(-1);
      if (last === undefined || String(last).startsWith("[")) return setFeedback("Pick a section first, such as 6p.", "hint");
      if (typeof last === "number") picked.pop();
    }
    picked.push(each);
    return undefined;
  };
  const sections = [..."spdf"].map((letter) => group(`${letter} sections`, `sections section-${letter}`, SECTIONS.filter((each) => each[1] === letter).sort().map((each) => button(each, `block-${letter}`, pick(each)))));
  const area = element("div", "builder");
  area.append(
    line,
    ...(problem.gas ? [group("Noble gases", "gases", NOBLE_GASES.map((gas) => button(`[${gas}]`, "", pick(`[${gas}]`))))] : []),
    ...sections,
    group("Small numbers", "raised", Array.from({ length: 14 }, (_, i) => button(raise(i + 1), "", pick(i + 1), `small ${i + 1}`))),
    group("Undo and clear", "tools", [button("Undo", "", () => { picked.pop(); }), button("Clear", "", () => { picked = []; })]),
    checkButton(() => {
      if (!picked.length) return setFeedback("Tap the buttons to build the configuration.", "hint");
      const gases = picked.filter((each) => String(each).startsWith("["));
      const gas = gases[0]?.slice(1, -1);
      const parts = [];
      picked.forEach((each) => {
        if (typeof each === "number") parts.at(-1)[1] = each;
        else if (!each.startsWith("[")) parts.push([each, 0]);
      });
      if (gases.length > 1 || (gas && picked[0] !== gases[0])) return missElectrons(["Use only 1 noble gas. It goes first.", `Find ${problem.name}. Go to the end of the row above it.`]);
      if (gas === problem.gas && writeParts(parts) === writeParts(problem.parts)) return finishElectrons(`Yes! ${problem.finalText}`, "yes");
      return missElectrons(configurationHint(parts, gas));
    }),
  );
  draw();
  return area;
}

const PROBLEMS = SETS[document.body.dataset.set].map(electronProblem);
