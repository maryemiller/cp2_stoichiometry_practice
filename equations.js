/*
  Plug-in-and-solve practice for Chapters 10, 13 and 15, following the class steps:
    1. Match numbers to variables (look at units)
    2. Fill numbers into the equation
    3. Solve for x (don't forget units)
  The unknown is always x.

  energy.js, gases.js and solutions.js turn each word problem into:
    variables     The list on the left. Each has symbol, name, unit and value (leave out the unknown). Also:
                    option     how its number looks in the word problem, when that is different
                    tip, hint  help for finding its number. hint(choice) can be a function
                    steps      extra questions before the number is ready, such as adding 273
                    isWords    true when its symbol is words, such as "mol solute"
                    work       that math, drawn on the list, such as "56.5 + 273"
    numbers       Every number in the word problem, with its unit.
    template      The equation: { v: symbol } for a variable, { top, bottom } for a fraction, or text.
    solve         "multiply", "fish" or "fraction"
    wrong         Wrong ways to fill in the equation: pairs of variables to swap, or whole equations.
    laws          For problems where students pick the equation: every choice. equationName is the right one.
    before        A question to ask before matching one variable, such as "Is energy released or absorbed?"
    after         For problems with one more step after x, such as the new boiling point.

  Text here can use K_b for a small letter, {a/b} for a fraction and [n] to mark the number attached to x.
*/
const STEP_TITLES = ["", "Match numbers to variables", "Fill numbers into the equation", "Solve for x"];

/* Some math, such as 0.449 * 63, is a hair off on a computer. */
const tidy = (n) => Number(n.toPrecision(12));
const multiply = (list) => tidy(list.reduce((a, b) => a * b, 1));
const withUnit = (n, unit) => `${show(n)}${unit && unit !== "°C" && unit !== "%" ? " " : ""}${unit}`;
const near = (typed, value, room = 0.06) => Math.abs(typed - value) <= room;

/* The equation with each variable written by write(symbol). */
function fillTemplate(template, write) {
  return template.map((part) => {
    if (typeof part === "string") return part;
    if (part.v) return write(part.v);
    return `{${write(part.top)}/${write(part.bottom)}}`;
  }).join(" ");
}

function prepare(made) {
  const { variables, template, solve: how } = made;
  const values = Object.fromEntries(variables.map((v) => [v.symbol, v.value]));
  const unknown = variables.find((v) => v.value === undefined);
  const equation = (numbers) => fillTemplate(template, (symbol) => (numbers[symbol] === undefined ? "x" : show(numbers[symbol])));
  const plan = { multiply: planMultiply, fish: planFish, fraction: planFraction }[how]({ ...made, values, unknown });
  const line = equation(values);
  const answerText = signed(unknown, plan.answer);
  const labeledAnswer = unknown.unit === "J" ? `${answerText} J` : withUnit(plan.answer, unknown.unit);
  const wrong = made.wrong.map((item) => {
    if (typeof item === "string") return item;
    const [a, b] = item;
    return equation({ ...values, [a]: values[b], [b]: values[a] });
  });
  return {
    ...made, ...plan, values, unknown, answerText, labeledAnswer, wrong,
    formula: fillTemplate(template, (symbol) => symbol),
    filled: line,
    lines: [line, ...plan.algebra], // the filled-in equation, then each line of algebra
    hasSign: true, // lets phones type a negative number
    finalText: made.after ? `${made.after.name}: ${withUnit(made.after.value, "°C")}` : `x = ${labeledAnswer}`,
  };
}

/* Class notes write the sign on energy, even when it is positive. */
const signed = (variable, n) => (variable.unit === "J" && n > 0 && !problem.isWave ? `+${show(n)}` : show(n));

/* The right choice when a student matches this variable. */
function matchAnswer(variable) {
  if (variable.value === undefined) return "Unknown";
  return variable.option || withUnit(variable.value, variable.unit);
}

/* ---------- The three kinds of algebra. Each one gives the answer, the lines of work and what to divide by. ---------- */

/* Numbers multiplied on both sides, such as −582.5 = x * 0.129 * −154. */
function planMultiply({ template, values, unknown }) {
  const equals = template.indexOf("=");
  const symbols = (parts) => parts.filter((part) => part.v).map((part) => part.v);
  const sides = [symbols(template.slice(0, equals)), symbols(template.slice(equals + 1))];
  const xSide = sides[0].includes(unknown.symbol) ? 0 : 1;
  const known = sides[1 - xSide].map((symbol) => values[symbol]);
  const partners = sides[xSide].filter((symbol) => symbol !== unknown.symbol).map((symbol) => values[symbol]);
  const total = multiply(known);
  if (!partners.length) return { isAlone: true, partners: known, total, answer: total, algebra: [] };

  const attached = multiply(partners);
  // One number stays where it is, before or after the x. Two numbers go after the x.
  const isBefore = partners.length === 1 && sides[xSide].indexOf(unknown.symbol) > 0;
  const withX = (number) => (isBefore ? `${number} * x` : `x * ${number}`);
  const both = (left, right) => (xSide ? `${left} = ${right}` : `${right} = ${left}`);
  const n = show(attached);
  return {
    isAlone: false, known, partners, total, attached, answer: tidy(total / attached),
    halfLine: both(show(total), "?"),
    plainLine: both(show(total), withX(n)),
    algebra: [both(show(total), withX(`[${n}]`)), both(`{${show(total)}/${n}}`, `{${withX(n)}/${n}}`)],
  };
}

/* Two equal fractions. Multiply the diagonal, then divide by the number that is left. */
function planFish({ template, values, unknown }) {
  const [first, , second] = template;
  const isLeft = [first.top, first.bottom].includes(unknown.symbol);
  const [withX, other] = isLeft ? [first, second] : [second, first];
  const isTop = withX.top === unknown.symbol;
  const start = values[isTop ? withX.bottom : withX.top];
  const across = values[isTop ? other.top : other.bottom];
  const left = values[isTop ? other.bottom : other.top];
  return {
    answer: tidy((start * across) / left), start, across, left, fish: { isLeft, isTop },
    algebra: [`x = ${show(start)} * ${show(across)} ÷ ${show(left)}`],
  };
}

/* x is already alone, such as x = 0.645 / 2.55. */
function planFraction({ template, values }) {
  const { top, bottom } = template.find((part) => part.top);
  const times = template.includes("100") ? 100 : 1;
  return { isAlone: true, top: values[top], bottom: values[bottom], times, answer: tidy((values[top] / values[bottom]) * times), algebra: [] };
}

/* ---------- Turning a problem into small questions ---------- */

const roundingTip = () => (problem.isWave ? "Type × 10 with the EE or EXP button, such as 6.63 EE −34. Use the (−) key for the negative. Round to 3 significant figures." : `You can round to ${Math.abs(problem.answer) < 1 ? 3 : 2} decimal places.`);
const negativeTip = (...numbers) => (numbers.some((n) => n < 0) ? "Use the (−) key for a negative number." : "");
const calculator = (...tips) => ["Use your calculator.", ...tips].filter(Boolean).join(" ");
const matchOptions = (variable) => [...(variable.options || problem.numbers), "Unknown"];

function matchHint(variable, choice) {
  const { symbol, unit, name, value, hint } = variable;
  const custom = typeof hint === "function" ? hint(choice) : hint;
  if (value === undefined) return `Does the problem give you the ${name}? Look at what the question asks for.`;
  if (custom) return custom;
  if (choice === "Unknown") return `Look for the number with ${unit}. It is in the problem.`;
  return `Look at the units. ${symbol} is measured in ${unit}.`;
}

function equationHint(choice) {
  const plain = (text) => text.replace(/−/g, "");
  if (plain(choice) === plain(problem.filled)) return "Check for a missing negative sign.";
  return `Start with ${problem.formula}. Go one ${problem.unknown.isWords ? "part" : "letter"} at a time. ${problem.unknown.symbol} is the unknown, so x goes there.`;
}

function answerHint(typed) {
  const { solve: how, answer, isAlone } = problem;
  const isClose = (n) => close(Math.abs(typed), Math.abs(n));
  if (close(-typed, answer)) return "The number is right. Check the sign.";
  if (problem.isWave && typed > 0) {
    const tens = Math.log10(typed / answer);
    if (Math.abs(tens - Math.round(tens)) < 0.004) return "The first number is right. Check the small number on the 10.";
  }
  if (how === "fish") {
    const { start, across, left } = problem;
    if (isClose((start * left) / across) || isClose((across * left) / start)) return "Check the diagonal. Multiply the two numbers on the diagonal without x.";
    if (isClose(left / (start * across))) return "That is upside down. Multiply the diagonal first. Then divide by the number left.";
    return `Multiply ${show(start)} and ${show(across)}. Then divide by ${show(left)}.`;
  }
  if (how === "fraction") {
    const { top, bottom, times } = problem;
    if (isClose((bottom / top) * times)) return "That is upside down. Start with the top number.";
    if (times === 100 && isClose(top / bottom)) return "Almost! Don't forget to multiply by 100.";
    return `Divide the top by the bottom${times === 100 ? ". Then multiply by 100" : ""}.`;
  }
  if (isAlone) return "Multiply all the numbers. Check each one.";
  const { total, attached, partners, known } = problem;
  if (isClose(attached / total)) return `That is upside down. Divide by the number attached to the x. Start with ${show(total)}.`;
  if (isClose(attached * total)) return "Divide by the number attached to the x. Do not multiply.";
  if (partners.length > 1 && partners.some((n) => isClose(total / n))) return "You divided by only one number. Multiply the two numbers next to x first. Then divide.";
  if (partners.length > 1 && partners.some((n) => isClose((total / n) * (attached / n)))) return "Multiply the two numbers next to x first. Write that number down. Then divide.";
  if (known.length > 1 && known.some((n) => isClose(n / attached))) return "Multiply the numbers on the side without x first. Then divide.";
  return "Check each number. Then divide by the number attached to the x.";
}

/* Each question looks like the ones described in shared.js. */
function buildEquationQuestions() {
  const { variables, unknown, laws, after, solve: how, filled, formula } = problem;
  const list = [];
  const add = (step, { hint, ...question }) => list.push({
    step, title: STEP_TITLES[step], done: () => {}, ...question,
    hint: typeof hint === "function" ? hint : () => hint,
  });

  variables.forEach((variable) => {
    const { symbol, name, unit, value, tip, steps = [] } = variable;
    const isUnknown = value === undefined;
    const isLetter = !variable.isWords; // "What is m?" but "What is the mass of the solute?"
    const matched = (s) => { s.matched[symbol] = true; };
    if (problem.before && problem.before.variable === symbol) add(1, { ...problem.before, key: "before", slot: symbol });
    if (!variable.isWorkedOut) {
      add(1, {
        ask: isLetter ? `What is ${symbol}?` : `What ${name.startsWith("moles") ? "are" : "is"} the ${name}?`,
        tip: tip || `${symbol} is ${name}. Look for ${unit}.`,
        options: matchOptions(variable), right: matchAnswer(variable),
        hint: (choice) => matchHint(variable, choice),
        strongHint: isUnknown ? `The question is asking for the ${name}. We do not have that number yet.` : variable.strongHint || `Look for ${unit} in the problem.`,
        because: isUnknown ? `The question asks for the ${name}, so ${isLetter ? symbol : "it"} is unknown.` : variable.because || `${symbol} is ${name}, and ${unit} is the unit for ${name}.`,
        done: steps.length ? (s) => { s.started[symbol] = true; } : matched,
        ...variable.first, key: symbol, slot: symbol,
      });
    }
    steps.forEach((question, i) => add(1, {
      ...question, slot: symbol,
      key: i === steps.length - 1 ? `${symbol} work` : question.key,
      done: i === steps.length - 1 ? matched : question.done || (() => {}),
    }));
  });

  if (laws) {
    const right = laws[problem.equationName];
    const word = variables.some((v) => v.isWords) ? "words" : "letters";
    const letters = variables.map((v) => v.symbol).filter((symbol) => !problem.hiddenLetters?.includes(symbol)).join(", ");
    add(2, {
      key: "law", slot: "formula", ask: "Which equation do you need?", tip: `Look at your list: ${letters}.`, wide: true,
      options: shuffle(Object.entries(laws).map(([name, text]) => `${name}: ${text}`)), right: `${problem.equationName}: ${right}`,
      hint: `Look at the ${word} on your list. Which equation has the same ${word}?`,
      strongHint: `Find the equation with ${letters}.`,
      because: `${problem.equationName} has the same ${word} as your list.`, done: (s) => { s.formula = true; },
    });
  }
  add(2, {
    key: "equation", slot: "line-0", ask: "Which equation is filled in the right way?",
    tip: `${formula}. Write x for the unknown.`, wide: true,
    options: choices(filled, problem.wrong), right: filled,
    hint: equationHint, strongHint: equationHint,
    because: `${unknown.symbol} is unknown, so x goes there.`, done: (s) => { s.lines = [filled]; },
  });

  ({ multiply: askMultiply, fish: askFish, fraction: askFraction })[how](add);

  add(3, {
    key: "unit", slot: "answer", ask: `What unit goes on ${after ? "x" : "your answer"}?`, tip: `x is ${unknown.isWords ? "" : `${unknown.symbol}, `}the ${unknown.name}.`,
    options: problem.units, right: unknown.unit,
    hint: "Look back at your list. What do the units tell you?",
    strongHint: unknown.unitHint || `${unknown.symbol} is ${unknown.name}. Look at the units in the question.`,
    because: `The unit for ${unknown.name.replace(/^(new|beginning) /, "")} is ${unknown.unit}. Don't forget units!`, done: (s) => { s.finished = true; },
  });

  if (after) {
    const { start, sign, value, name } = after;
    const x = show(problem.answer);
    const right = `${start} ${sign} ${x}`;
    add(3, {
      key: "after", slot: "after", ask: `How do you find the ${name.toLowerCase()}?`, tip: after.tip,
      options: shuffle([right, `${start} ${sign === "+" ? "−" : "+"} ${x}`, `${100 - start} ${sign} ${x}`]), right,
      hint: after.hint, strongHint: after.hint, because: after.because, done: (s) => { s.after = "set up"; },
    });
    add(3, {
      key: "after answer", slot: "after", type: "number", ask: `What is ${right}?`, tip: calculator(),
      right: value, text: withUnit(value, "°C"), room: afterRoom(),
      hint: afterHint, strongHint: afterHint, because: `The ${name.toLowerCase()} is ${withUnit(value, "°C")}.`,
      done: (s) => { s.after = "done"; },
    });
  }
  return list;
}

const afterRoom = () => Math.max(0.06, problem.answer * TOLERANCE);

function afterHint(typed) {
  const { start, sign, value, hint } = problem.after;
  if (near(-typed, value, afterRoom())) return "The number is right. Check the sign.";
  if (near(typed, problem.answer, afterRoom())) return `That is x. Now do ${start} ${sign} ${show(problem.answer)}.`;
  return hint;
}

function askAnswer(add, typeThis, slot, ...numbers) {
  add(3, {
    key: "answer", slot, type: "number", ask: `What is ${typeThis}?`, tip: calculator(roundingTip(), negativeTip(...numbers)),
    right: problem.answer, text: problem.answerText, hint: answerHint, strongHint: answerHint,
    because: `x = ${problem.answerText}`, done: (s) => { s.answered = true; },
  });
}

function askAlone(add) {
  const { isAlone, solve: how } = problem;
  add(3, {
    key: "alone", slot: "line-0", ask: "Is x alone?", tip: "Alone means nothing is multiplied by x.",
    options: ["Yes", "No"], right: isAlone ? "Yes" : "No",
    hint: "Look at the side with x. Is there a number with it?",
    strongHint: isAlone ? "x is on one side all by itself." : "x is being multiplied by a number.",
    because: isAlone ? `x is by itself, so just ${how === "fraction" ? "do the math" : "multiply"}.` : "There is a number with x. We need to move it.",
  });
}

function askMultiply(add) {
  const { isAlone, partners, known, total, attached, algebra, plainLine, halfLine, filled } = problem;
  askAlone(add);
  const partnerText = partners.map(show).join(" * ");
  if (isAlone) {
    askAnswer(add, partnerText, "line-0", ...partners);
    return;
  }

  const askProduct = (key, numbers, right, ask, tip, because, shown) => {
    const text = numbers.map(show).join(" * ");
    const hint = (otherwise) => (typed) => (close(-typed, right) ? "The number is right. Check the sign." : otherwise);
    add(3, {
      key, slot: shown.length > 2 || key === "known" ? "line-0" : "line-1", type: "number", ask: ask || `What is ${text}?`,
      tip: calculator(tip, negativeTip(...numbers)), right, text: show(right),
      hint: hint(`Type ${text} into your calculator.`), strongHint: hint("Multiply the two numbers. Check each decimal."),
      because: because || `${text} = ${show(right)}`, done: (s) => { s.lines = shown; },
    });
  };
  const hasKnown = known.length > 1;
  const hasPair = partners.length > 1;
  if (hasKnown) {
    askProduct("known", known, total, "", "Start with the side that does not have x.", "", [filled, hasPair ? halfLine : plainLine]);
  }
  if (hasPair) {
    const pair = (a, b) => `${show(a)} and ${show(b)}`;
    add(3, {
      key: "pair", slot: "line-0", ask: `Which two numbers can you multiply ${hasKnown ? "next" : "first"}?`, tip: "Pick the two numbers on the same side as x.",
      options: shuffle([pair(...partners), pair(known[0], partners[0]), pair(known[0], partners[1])]), right: pair(...partners),
      hint: `${show(known[0])} is on the other side of the equals sign.`,
      strongHint: "Find x. Which two numbers are on that side?",
      because: "They are both on the same side as x.",
    });
    askProduct("product", partners, attached, "", "", "", [filled, plainLine]);
  }
  add(3, {
    key: "attached", slot: "line-1", ask: "What number is attached to the x?",
    options: shuffle([show(attached), show(total)]), right: show(attached),
    hint: "That number is on the other side of the equals sign.",
    strongHint: "Find x. What number is it multiplied by?",
    because: `x is multiplied by ${show(attached)}.`, done: (s) => { s.lines = [filled, algebra[0]]; },
  });
  const divide = `Divide by ${show(attached)}`;
  add(3, {
    key: "divide", slot: "line-1", ask: "How do you get x alone?", tip: "Do the same thing to both sides.",
    options: shuffle([divide, `Multiply by ${show(attached)}`, `Subtract ${show(attached)}`, `Divide by ${show(total)}`]), right: divide,
    hint: (choice) => (choice.startsWith("Divide") ? "That number is not attached to the x." : "x is being multiplied. What is the opposite of multiplying?"),
    strongHint: "Divide by the number attached to the x.",
    because: "Divide by the number attached to the x. Do it on both sides.", done: (s) => { s.lines = [filled, ...algebra]; },
  });
  askAnswer(add, `${show(total)} ÷ ${show(attached)}`, "line-2", total, attached);
}

function askFish(add) {
  const { start, across, left, filled, algebra } = problem;
  const pair = (a, b) => `${show(a)} and ${show(b)}`;
  add(3, {
    key: "diagonal", slot: "line-0", ask: "Follow the fish. Which two numbers do you multiply?", tip: "Pick the two numbers on the diagonal without x.",
    options: shuffle([pair(start, across), pair(start, left), pair(across, left)]), right: pair(start, across),
    hint: "Find x. Look at the other diagonal line of the fish.",
    strongHint: `Start at ${show(start)}. It is on the tail with x. Follow the line across.`,
    because: `${show(start)} and ${show(across)} are on the diagonal without x.`,
    done: (s) => { s.lines = [filled, `x = ${show(start)} * ${show(across)} ÷ ?`]; },
  });
  add(3, {
    key: "left", slot: "line-1", ask: "What number do you divide by?", tip: "Divide by the number that is left.",
    options: shuffle([start, across, left].map(show)), right: show(left),
    hint: "You already multiplied by that number. Which number is left?",
    strongHint: `You used ${show(start)} and ${show(across)}. Which number is left?`,
    because: `${show(left)} is the number that is left.`, done: (s) => { s.lines = [filled, ...algebra]; },
  });
  askAnswer(add, `${show(start)} * ${show(across)} ÷ ${show(left)}`, "line-1");
}

function askFraction(add) {
  const { top, bottom, times } = problem;
  askAlone(add);
  askAnswer(add, `${show(top)} ÷ ${show(bottom)}${times === 100 ? " * 100" : ""}`, "line-0");
}

/* ---------- Drawing the work, like the class notes ---------- */

const newWork = () => ({ started: {}, matched: {}, lines: [], formula: !problem.laws });

/* Text with every x in its own color. */
function mathText(text) {
  const span = element("span", "math-text", text);
  const words = document.createTreeWalker(span, NodeFilter.SHOW_TEXT);
  const found = [];
  while (words.nextNode()) if (/\bx\b/.test(words.currentNode.data)) found.push(words.currentNode);
  found.forEach((node) => {
    node.replaceWith(...node.data.split(/\b(x)\b/).filter(Boolean).map((part) => (part === "x" ? element("span", "x", "x") : part)));
  });
  return span;
}

function drawList(active) {
  $("variables").replaceChildren(...problem.variables.map((variable) => {
    const { symbol, unit, value, work, blank = "?" } = variable;
    const row = element("div", symbol === active ? "active" : "");
    const isKnown = state.matched[symbol];
    let text = blank;
    if (isKnown && value === undefined) text = "unknown";
    else if (isKnown) {
      const shown = variable.display || (variable.unit === "J" ? `${signed(variable, value)} J` : withUnit(value, unit));
      text = `${work ? `${work} = ` : ""}${shown}`;
    } else if (state.started[symbol]) text = work ? `${work} = ?` : "?";
    row.append(element("dt", "", `${symbol} =`), element("dd", "", text));
    return row;
  }));
}

function drawLines(active) {
  const { formula, fish, after } = problem;
  const makeLine = (name, className, ...content) => {
    const line = element("p", `${className}${active === name ? " active" : ""}`);
    line.append(...content);
    return line;
  };
  const lines = [makeLine("formula", "formula-line", element("span", "math-text", state.formula ? formula : "?"))];
  state.lines.forEach((text, i) => lines.push(makeLine(`line-${i}`, fish && !i ? "fish-line" : text.length > 26 && !text.includes("{") ? "long" : "", mathText(text))));
  if (!state.lines.length && active === "line-0") lines.push(makeLine("line-0", "", "?"));
  if (state.answered) {
    lines.push(makeLine("answer", "", mathText("x = "), element("span", after ? "" : "boxed", state.finished ? problem.labeledAnswer : problem.answerText)));
  }
  if (state.after || active === "after") {
    const { start, sign, value } = after;
    const setUp = `${start} ${sign} ${show(problem.answer)} = `;
    lines.push(makeLine("after", "", state.after ? setUp : "?", ...(state.after === "done" ? [element("span", "boxed", withUnit(value, "°C"))] : state.after ? ["?"] : [])));
  }
  $("lines").replaceChildren(...lines);
  if (fish && state.lines.length) drawFish(fish);
}

/* The fish: its tail is on the side with x, and its body wraps around the other fraction. */
function drawFish({ isLeft, isTop }) {
  const line = $("lines").querySelector(".fish-line");
  const frame = line.getBoundingClientRect();
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "fish");
  svg.setAttribute("aria-hidden", "true");
  const [leftBox, rightBox] = [...line.querySelectorAll(".divided")].map((box) => box.getBoundingClientRect());
  // Draw it with the tail on the right. Flip it when x is on the left.
  const flip = (x) => (isLeft ? frame.width - x : x);
  const body = isLeft ? { from: frame.right - rightBox.right, to: frame.right - rightBox.left } : { from: leftBox.left - frame.left, to: leftBox.right - frame.left };
  const tail = isLeft ? frame.right - leftBox.right : rightBox.left - frame.left;
  const top = leftBox.top - frame.top;
  const height = leftBox.height;
  const middle = top + height / 2;
  const at = (x, y) => `${flip(x).toFixed(1)} ${y.toFixed(1)}`;
  const nose = body.from - 34;
  const path = document.createElementNS(svg.namespaceURI, "path");
  const [high, low] = [top - 6, top + height + 6];
  path.setAttribute("d", `M${at(tail - 3, top + height - 12)} L${at(body.to + 6, top + 6)} C${at(body.to - 6, high - 4)} ${at(nose, high - 6)} ${at(nose, middle)} C${at(nose, low + 6)} ${at(body.to - 6, low + 4)} ${at(body.to + 6, top + height - 6)} L${at(tail - 3, top + 12)}`);
  const eye = document.createElementNS(svg.namespaceURI, "circle");
  eye.setAttribute("cx", flip(nose + 15));
  eye.setAttribute("cy", middle - 9);
  eye.setAttribute("r", 3);
  const smile = document.createElementNS(svg.namespaceURI, "path");
  smile.setAttribute("d", `M${at(nose + 6, middle + 7)} Q${at(nose + 13, middle + 16)} ${at(nose + 20, middle + 7)}`);
  svg.append(path, eye, smile);
  svg.dataset.tail = `${isLeft ? "left" : "right"} ${isTop ? "top" : "bottom"}`;
  line.prepend(svg);
}

function drawEquation(units, more, active) {
  drawList(active);
  drawLines(active);
}

const PROBLEMS = typeof SETS === "undefined" ? [] : SETS[document.body.dataset.set]; // games have no problem sets

function useEquationProblem(index) {
  beginProblem(index);
  problem = prepare(makeProblem(problem));
}

function startGuidedEquation(index) {
  useEquationProblem(index);
  drawPage = drawEquation;
  replay = (answered) => {
    state = newWork();
    answered.forEach((question) => question.done(state));
  };
  askQuestions(buildEquationQuestions());
}
