/*
  Chapter 10: the energy equation, Q = m * c * ΔT, following the class steps.
    1. Match numbers to variables (look at units)
    2. Fill numbers into the equation
    3. Solve for x (don't forget units)
  The unknown is always x.
*/
const VARIABLES = [
  { symbol: "Q", name: "energy", unit: "J" },
  { symbol: "m", name: "mass", unit: "g" },
  { symbol: "c", name: "specific heat capacity", unit: "J/g·°C" },
  { symbol: "ΔT", name: "change in temperature", unit: "°C" },
];
const ALL_UNITS = VARIABLES.map((v) => v.unit);
const STEP_TITLES = ["", "Match numbers to variables", "Fill numbers into the equation", "Solve for x"];

/* Some products, such as 0.449 * 63, are a hair off on a computer. */
const tidy = (n) => Number(n.toPrecision(12));

function energyProblem(given) {
  const { direction, energy, mass, heat, temps } = given;
  const isReleased = direction === "released";
  const change = temps && tidy(temps[1] - temps[0]);
  const values = {
    Q: energy && (isReleased ? -energy : energy),
    m: mass, c: heat, "ΔT": change,
  };
  const unknown = VARIABLES.find((v) => values[v.symbol] === undefined);
  const right = ["m", "c", "ΔT"];
  const partners = right.filter((symbol) => symbol !== unknown.symbol).map((symbol) => values[symbol]);
  const isAlone = unknown.symbol === "Q";
  const product = tidy(partners.reduce((a, b) => a * b)); // the number attached to the x, unless x is alone
  const answer = isAlone ? product : tidy(values.Q / product);
  return {
    ...given, values, unknown, partners, product, isAlone, isReleased, answer,
    hasSign: true, // lets phones type a negative number
    answerText: withSign(unknown.symbol, answer),
    finalText: `x = ${labeled(unknown, answer)}`,
  };
}

/* Class notes write the sign on energy, even when it is positive. */
function withSign(symbol, n) {
  return symbol === "Q" && n > 0 ? `+${show(n)}` : show(n);
}

const withUnit = (n, unit) => `${show(n)}${unit === "°C" ? "" : " "}${unit}`;
const labeled = ({ symbol, unit }, n) => `${withSign(symbol, n)}${unit === "°C" ? "" : " "}${unit}`;

/* "−582 = x * 0.13 * −479" */
function equationLine(values) {
  const text = (symbol) => (values[symbol] === undefined ? "x" : show(values[symbol]));
  return `${text("Q")} = ${["m", "c", "ΔT"].map(text).join(" * ")}`;
}

/* ---------- Turning a problem into small questions ---------- */

const signRule = () => (problem.isReleased ? "Released means negative." : "Absorbed means positive.");
const roundingTip = () => `You can round to ${problem.unknown.symbol === "c" ? 3 : 2} decimal places.`;
const negativeTip = (...numbers) => (numbers.some((n) => n < 0) ? "Use the (−) key for a negative number." : "");

/* What a student can match to a variable: every number in the problem, with its unit. */
function matchOptions(variable) {
  const { energy, mass, heat, temps } = problem;
  const all = [
    ...(energy ? (variable.symbol === "Q" ? [`+${show(energy)} J`, `−${show(energy)} J`] : [`${show(energy)} J`]) : []),
    ...(mass ? [withUnit(mass, "g")] : []),
    ...(heat ? [withUnit(heat, "J/g·°C")] : []),
    ...(temps ? temps.map((t) => withUnit(t, "°C")) : []),
  ];
  return [...all, "Unknown"];
}

function matchHint(variable, choice) {
  const { symbol, unit } = variable;
  const value = problem.values[symbol];
  if (choice === "Unknown") return `Look for the number with ${unit}. It is in the problem.`;
  if (value === undefined) return `${symbol} is measured in ${unit}. Look at the unit on ${choice}.`;
  if (symbol === "Q" && choice.endsWith(" J")) return `Check the sign. ${signRule()}`;
  return `Look at the units. ${symbol} is measured in ${unit}.`;
}

function changeHint(typed) {
  const [start, end] = problem.temps;
  if (close(typed, start - end)) return "Check the order. Do the end minus the beginning.";
  if (close(typed, start + end)) return "Subtract the temperatures. Do the end minus the beginning.";
  return `Do the end minus the beginning: ${show(end)} − ${show(start)}.`;
}

/* The equation with the numbers in the wrong places. */
function wrongEquations() {
  const { values, unknown, partners, isReleased, isAlone } = problem;
  const wrong = [];
  if (!isAlone) wrong.push(`x = ${[values.Q, ...partners].map(show).join(" * ")}`);
  const swap = (a, b) => ({ ...values, [a]: values[b], [b]: values[a] });
  if (unknown.symbol !== "ΔT" && !isAlone) wrong.push(equationLine(swap("Q", "ΔT")));
  if (unknown.symbol === "ΔT") wrong.push(equationLine(swap("Q", "m")));
  if (isAlone) wrong.push(equationLine(swap("Q", "m")), equationLine(swap("Q", "ΔT")));
  if (isReleased) wrong.push(equationLine({ ...values, ...(isAlone ? { "ΔT": -values["ΔT"] } : { Q: -values.Q }) }));
  return wrong;
}

function equationHint(choice) {
  if (choice.replace(/−/g, "") === equationLine(problem.values).replace(/−/g, "")) return "Check for a missing negative sign.";
  return `Start with Q = m * c * ΔT. Go one letter at a time. ${problem.unknown.symbol} is the unknown, so x goes there.`;
}

function answerHint(typed) {
  const { values, partners, product, isAlone, answer, unknown } = problem;
  if (close(-typed, answer)) return "The number is right. Check the sign.";
  if (isAlone) return "Multiply all three numbers. Check each one.";
  if (close(Math.abs(typed), Math.abs(product / values.Q))) return `That is upside down. Divide by the number attached to the x. Start with ${show(values.Q)}.`;
  if (close(Math.abs(typed), Math.abs(product * values.Q))) return "Divide by the number attached to the x. Do not multiply.";
  if (partners.some((n) => close(Math.abs(typed), Math.abs(values.Q / n)))) return "You divided by only one number. Multiply the two numbers next to x first. Then divide.";
  if (close(Math.abs(typed), Math.abs((values.Q / partners[0]) * partners[1])) || close(Math.abs(typed), Math.abs((values.Q / partners[1]) * partners[0]))) {
    return "Multiply the two numbers next to x first. Write that number down. Then divide.";
  }
  return `Check each number. Then divide by the number attached to the x${unknown.symbol === "c" ? ". A small decimal is okay" : ""}.`;
}

/* Each question looks like the ones described in shared.js. */
function buildEnergyQuestions() {
  const { values, unknown, partners, product, isAlone, temps, energy, answer, answerText } = problem;
  const list = [];
  const add = (step, { hint, ...question }) => list.push({
    step, title: STEP_TITLES[step], ...question,
    hint: typeof hint === "function" ? hint : () => hint,
  });

  VARIABLES.forEach((variable) => {
    const { symbol, name, unit } = variable;
    const value = values[symbol];
    if (symbol === "Q" && energy) {
      const right = problem.isReleased ? "Released" : "Absorbed";
      add(1, {
        key: "direction", slot: "Q", ask: "Is energy released or absorbed?",
        options: ["Released", "Absorbed"], right,
        hint: "Look for the word in the problem.",
        strongHint: `The problem says "${problem.isReleased ? "releases" : "absorbs"}."`,
        because: signRule(), done: () => {},
      });
    }
    if (symbol === "ΔT" && temps) {
      const [start, end] = temps;
      add(1, {
        key: "end", slot: "ΔT", ask: "What is the final temperature?", tip: "Final means the end.",
        options: shuffle(temps.map((t) => withUnit(t, "°C"))), right: withUnit(end, "°C"),
        hint: "That is the beginning. Where does the temperature end?",
        strongHint: "Look for the temperature after the word \"to.\"",
        because: `It starts at ${withUnit(start, "°C")} and ends at ${withUnit(end, "°C")}.`,
        done: (s) => { s.temps = true; },
      });
      add(1, {
        key: "ΔT", slot: "ΔT", type: "number", ask: `What is ${show(end)} − ${show(start)}?`,
        tip: "Change in temperature = final − initial. That means the end minus the beginning.",
        right: value, text: withUnit(value, "°C"), hint: changeHint, strongHint: changeHint,
        because: `ΔT = ${withUnit(value, "°C")}. ${value < 0 ? "It cooled down, so the change is negative." : "It warmed up, so the change is positive."}`,
        done: (s) => { s.matched["ΔT"] = true; },
      });
      return;
    }
    const right = value === undefined ? "Unknown" : labeled(variable, value);
    add(1, {
      key: symbol, slot: symbol, ask: `What is ${symbol}?`,
      tip: `${symbol} is ${name}. Look for ${unit}.`,
      options: matchOptions(variable), right,
      hint: (choice) => matchHint(variable, choice),
      strongHint: value === undefined ? `The question is asking for the ${name}. We do not have that number yet.` : `Look for ${unit} in the problem. ${symbol === "Q" ? signRule() : ""}`,
      because: value === undefined ? `The question asks for the ${name}, so ${symbol} is unknown.` : `${symbol} is ${name}, and ${unit} is the unit for ${name}.`,
      done: (s) => { s.matched[symbol] = true; },
    });
  });

  const equation = equationLine(values);
  add(2, {
    key: "equation", slot: "line-0", ask: "Which equation is filled in the right way?",
    tip: "Q = m * c * ΔT. Write x for the unknown.", wide: true,
    options: choices(equation, wrongEquations()), right: equation,
    hint: equationHint, strongHint: equationHint,
    because: `${unknown.symbol} is unknown, so x goes there.`, done: (s) => { s.lines = 1; },
  });

  add(3, {
    key: "alone", slot: "line-0", ask: "Is x alone?", tip: "Alone means nothing is multiplied by x.",
    options: ["Yes", "No"], right: isAlone ? "Yes" : "No",
    hint: "Look at the side with x. Is there a number with it?",
    strongHint: isAlone ? "x is on one side all by itself." : "x is being multiplied by numbers.",
    because: isAlone ? "x is by itself, so just multiply." : "There are numbers with x. We need to move them.",
    done: () => {},
  });

  const partnerText = partners.map(show).join(" * ");
  if (!isAlone) {
    const pair = (a, b) => `${show(a)} and ${show(b)}`;
    add(3, {
      key: "pair", slot: "line-0", ask: "Which two numbers can you multiply first?", tip: "Pick the two numbers on the same side as x.",
      options: shuffle([pair(...partners), pair(values.Q, partners[0]), pair(values.Q, partners[1])]), right: pair(...partners),
      hint: `${show(values.Q)} is on the other side of the equals sign.`,
      strongHint: "Find x. Which two numbers are on that side?",
      because: "They are both on the same side as x.", done: () => {},
    });
    add(3, {
      key: "product", slot: "line-0", type: "number", ask: `What is ${partnerText}?`,
      tip: ["Use your calculator.", negativeTip(...partners)].join(" "),
      right: product, text: show(product),
      hint: (typed) => (close(-typed, product) ? "The number is right. Check the sign." : `Type ${partnerText} into your calculator.`),
      strongHint: (typed) => (close(-typed, product) ? "The number is right. Check the sign." : "Multiply the two numbers. Check each decimal."),
      because: `${partnerText} = ${show(product)}`, done: (s) => { s.lines = 2; },
    });
    add(3, {
      key: "attached", slot: "line-1", ask: "What number is attached to the x?",
      options: shuffle([show(product), show(values.Q)]), right: show(product),
      hint: "That number is on the other side of the equals sign.",
      strongHint: "Find x. What number is it multiplied by?",
      because: `x is multiplied by ${show(product)}.`, done: (s) => { s.attached = true; },
    });
    const divide = `Divide by ${show(product)}`;
    add(3, {
      key: "divide", slot: "line-1", ask: "How do you get x alone?", tip: "Do the same thing to both sides.",
      options: shuffle([divide, `Multiply by ${show(product)}`, `Subtract ${show(product)}`, `Divide by ${show(values.Q)}`]), right: divide,
      hint: (choice) => (choice.startsWith("Divide") ? "That number is not attached to the x." : "x is being multiplied. What is the opposite of multiplying?"),
      strongHint: "Divide by the number attached to the x.",
      because: "Divide by the number attached to the x. Do it on both sides.", done: (s) => { s.lines = 3; },
    });
  }

  const typeThis = isAlone ? partnerText : `${show(values.Q)} ÷ ${show(product)}`;
  add(3, {
    key: "answer", slot: isAlone ? "line-0" : "line-2", type: "number", ask: `What is ${typeThis}?`,
    tip: ["Use your calculator.", roundingTip(), negativeTip(...(isAlone ? partners : [values.Q, product]))].join(" "),
    right: answer, text: answerText, hint: answerHint, strongHint: answerHint,
    because: `x = ${answerText}`, done: (s) => { s.answered = true; },
  });
  add(3, {
    key: "unit", slot: "answer", ask: "What unit goes on your answer?", tip: `x is ${unknown.symbol}, the ${unknown.name}.`,
    options: ALL_UNITS, right: unknown.unit,
    hint: `Look back at your list. What unit does ${unknown.symbol} have?`,
    strongHint: `${unknown.symbol} is ${unknown.name}. ${{ Q: "Energy is in joules.", m: "Mass is in grams.", c: "It has the longest unit.", "ΔT": "Temperature is in degrees Celsius." }[unknown.symbol]}`,
    because: `The unit for ${unknown.name} is ${unknown.unit}. Don't forget units!`, done: (s) => { s.finished = true; },
  });
  return list;
}

/* ---------- Drawing the work, like the class notes ---------- */

const newWork = () => ({ matched: {}, lines: 0 });

/* Text with every x in its own color. */
function mathText(text) {
  const span = element("span");
  span.append(...text.split(/(x)/).filter(Boolean).map((part) => (part === "x" ? element("span", "x", "x") : part)));
  return span;
}

function sub(letter, small) {
  const node = element("span", "", letter);
  node.append(element("sub", "", small));
  return node;
}

function drawList(active) {
  const { values, unknown, temps } = problem;
  $("variables").replaceChildren(...VARIABLES.map((variable) => {
    const { symbol, unit } = variable;
    const row = element("div", symbol === active ? "active" : "");
    const name = element("dt", "", `${symbol} =`);
    const value = element("dd");
    const isKnown = state.matched[symbol];
    if (symbol === "ΔT" && temps) {
      if (state.temps) value.append(`${show(temps[1])} − ${show(temps[0])} = ${isKnown ? withUnit(values[symbol], unit) : "?"}`);
      else value.append(sub("T", "f"), " − ", sub("T", "i"));
    } else {
      value.textContent = !isKnown ? "?" : unknown === variable ? "unknown" : labeled(variable, values[symbol]);
    }
    row.append(name, value);
    return row;
  }));
}

function fraction(top, bottom) {
  const node = element("span", "divided");
  const topLine = element("span");
  topLine.append(mathText(top));
  node.append(topLine, element("span", "divide-by", bottom));
  return node;
}

function drawLines(active) {
  const { values, product, unknown, answerText } = problem;
  const makeLine = (index, ...content) => {
    const line = element("p", active === `line-${index}` ? "active" : "");
    line.append(...content);
    return line;
  };
  const left = show(values.Q ?? 0);
  const lines = [element("p", "formula-line", "Q = m * c * ΔT")];
  if (state.lines >= 1) lines.push(makeLine(0, mathText(equationLine(values))));
  else if (active === "line-0") lines.push(makeLine(0, "?"));
  if (state.lines >= 2) {
    const line = makeLine(1, mathText(`${left} = x * `));
    line.append(element("span", state.attached ? "attached" : "", show(product)));
    lines.push(line);
  }
  if (state.lines >= 3) {
    const line = makeLine(2);
    line.classList.add("fraction-line");
    line.append(fraction(left, show(product)), "=", fraction(`x * ${show(product)}`, show(product)));
    lines.push(line);
  }
  if (state.answered) {
    const line = element("p", active === "answer" ? "active" : "");
    const box = element("span", "boxed", answerText + (state.finished ? `${unknown.unit === "°C" ? "" : " "}${unknown.unit}` : ""));
    line.append(mathText("x = "), box);
    lines.push(line);
  }
  $("lines").replaceChildren(...lines);
}

function drawEnergy(units, more, active) {
  drawList(active);
  drawLines(active);
}

const PROBLEMS = SETS[document.body.dataset.set];

function useEnergyProblem(index) {
  beginProblem(index);
  problem = energyProblem(problem);
}

function startGuidedEnergy(index) {
  useEnergyProblem(index);
  drawPage = drawEnergy;
  replay = (answered) => {
    state = newWork();
    answered.forEach((question) => question.done(state));
  };
  askQuestions(buildEnergyQuestions());
}
