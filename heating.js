/*
  Chapter 14: heating curves for water, following the class steps:
    1. Label the graph
    2. How many line segments do you need?
    3. Calculate Q for each line segment
    4. Add up all Q values
  Slanted line segments use Q = m * c * ΔT. Flat ones use Q = m * ΔH.
  Uses the small helpers in equations.js, such as withUnit and mathText.
*/
const HEATING_STEPS = ["", "Label the graph", "How many line segments do you need?", "Calculate Q", "Add up all Q values"];

const SEGMENTS = {
  1: { state: "Solid", constant: 2.06, start: -Infinity, end: 0, where: "below 0°C", because: "Below 0°C, water is a solid." },
  2: { name: "fus", constant: 334, at: 0, change: "from a solid to a liquid" },
  3: { state: "Liquid", constant: 4.184, start: 0, end: 100, where: "between 0°C and 100°C", because: "Between 0°C and 100°C, water is a liquid." },
  4: { name: "vap", constant: 2260, at: 100, change: "from a liquid to a gas" },
  5: { state: "Gas", constant: 2.03, start: 100, end: Infinity, where: "above 100°C", because: "Above 100°C, water is a gas." },
};
const SLANTED = [1, 3, 5];
const TYPES = { slanted: "Slanted: Q = m * c * ΔT", flat: "Flat: Q = m * ΔH" };
const TRANSITIONS = { fus: "Fusion (fus)", vap: "Vaporization (vap)" };

const heatChoice = (n) => `${SEGMENTS[n].state}: ${withUnit(SEGMENTS[n].constant, "J/g·°C")}`;
const enthalpyChoice = (n) => `${SEGMENTS[n].at}°C (${SEGMENTS[n].name}): ${withUnit(SEGMENTS[n].constant, "J/g")}`;
const degrees = (n) => withUnit(n, "°C");
const cents = (n) => Number(n.toFixed(2));
const segmentAt = (temp) => (temp < 0 ? 1 : temp <= 100 ? 3 : 5);
const listed = (list) => (list.length > 2 ? `${list.slice(0, -1).join(", ")}, and ${list.at(-1)}` : list.join(" and "));

function prepareHeating(given) {
  const { mass, segment, temps = [] } = given;
  const [start, end] = temps;
  const first = segment || segmentAt(start);
  const last = segment || segmentAt(end);
  const segments = [];
  for (let n = first; n <= last; n++) {
    const { constant } = SEGMENTS[n];
    const isSlanted = SLANTED.includes(n);
    const from = isSlanted ? Math.max(start, SEGMENTS[n].start) : undefined;
    const to = isSlanted ? Math.min(end, SEGMENTS[n].end) : undefined;
    const change = isSlanted ? tidy(to - from) : undefined;
    const numbers = isSlanted ? [mass, constant, change] : [mass, constant];
    segments.push({
      n, isSlanted, constant, from, to, change, numbers, q: cents(multiply(numbers)),
      name: segment ? "Q" : `Q${n}`,
      work: isSlanted ? `${show(to)} − ${from < 0 ? `(${show(from)})` : show(from)}` : "",
      math: numbers.map(show).join(" * "),
    });
  }
  const total = cents(segments.reduce((sum, one) => sum + one.q, 0));
  return {
    ...given, isWarmUp: Boolean(segment), start, end, first, last, segments, total,
    labels: segment ? [] : graphLabels(start, end),
    finalText: segment ? `x = ${show(total)} J` : `Total energy: ${show(total)} J`,
  };
}

/* The blanks on the graph, in the order students fill them in. */
function graphLabels(start, end) {
  const temps = [start, 0, 100, end].map(degrees);
  const temperature = (key, text, question) => ({ key, text, options: temps, ...question });
  return [
    temperature("freeze", "0°C", {
      ask: "What temperature is the lower dotted line?", tip: "It is the freezing point of water.",
      hint: "This is where water freezes.", strongHint: "Water freezes at 0°C.", because: "Water freezes at 0°C.",
    }),
    temperature("boil", "100°C", {
      ask: "What temperature is the upper dotted line?", tip: "It is the boiling point of water.",
      hint: "This is where water boils.", strongHint: "Water boils at 100°C.", because: "Water boils at 100°C.",
    }),
    temperature("start", degrees(start), {
      ask: "What temperature does the water start at?", tip: "Look at the problem.",
      hint: "Look for the temperature after the word \"from.\"", strongHint: `The problem says "from ${degrees(start)}."`,
      because: `The water starts at ${degrees(start)}.`,
    }),
    temperature("end", degrees(end), {
      ask: "What temperature does the water end at?", tip: "Look at the problem.",
      hint: "Look for the temperature after the word \"to.\"", strongHint: `The problem says "to ${degrees(end)}."`,
      because: `The water ends at ${degrees(end)}.`,
    }),
    ...SLANTED.map((n) => ({
      key: `segment-${n}`, text: SEGMENTS[n].state, options: ["Solid", "Liquid", "Gas"],
      ask: `Line segment ${n} is ${SEGMENTS[n].where}. What state of matter is the water?`,
      hint: "Ice is a solid. Water vapor is a gas.", strongHint: SEGMENTS[n].because, because: SEGMENTS[n].because,
    })),
    ...[2, 4].map((n) => {
      const { name, change } = SEGMENTS[n];
      const because = `Going ${change} is ${name === "fus" ? "fusion" : "vaporization"}.`;
      return {
        key: `segment-${n}`, text: name, options: Object.values(TRANSITIONS), right: TRANSITIONS[name],
        ask: `At line segment ${n}, water goes ${change}. What do we call this?`,
        hint: "Vaporization makes water vapor.", strongHint: because, because,
      };
    }),
  ];
}

/* ---------- Hints for typed numbers. Guided and independent practice both use these. ---------- */

function changeHint({ from, to, work, change }, typed) {
  if (near(typed, -change)) return "Check the order. Do the final minus the initial.";
  if (from < 0 && near(typed, to + from)) return `Subtracting a negative number means add: ${show(to)} + ${show(-from)}.`;
  if (from > 0 && near(typed, to + from)) return "Subtract the temperatures. Do the final minus the initial.";
  if (near(typed, to)) return "That is the final temperature. Now subtract the initial temperature.";
  return `Do the final minus the initial: ${work}.`;
}

function heatHint({ numbers, isSlanted, math, to }, typed) {
  const [mass, constant] = numbers;
  if (isSlanted && close(typed, mass * constant)) return "Don't forget to multiply by ΔT.";
  if (isSlanted && to && close(typed, mass * constant * to)) return "Use the change in temperature, not the final temperature.";
  return `Multiply all the numbers: ${math}.`;
}

function totalHint(typed) {
  const missing = problem.segments.find(({ q }) => close(typed, problem.total - q));
  if (missing) return `It looks like you left out ${missing.name}. Add all ${problem.segments.length} Q values.`;
  return `Add all ${problem.segments.length} Q values. Check each number.`;
}

/* ---------- Turning a problem into small questions ---------- */

/* Each question looks like the ones described in shared.js. */
function buildHeatingQuestions() {
  const { isWarmUp, labels, segments, start, end, first, last, mass, temps = [], total } = problem;
  const list = [];
  const add = (step, { hint, ...question }) => list.push({
    step: isWarmUp ? 0 : step, title: HEATING_STEPS[step], done: () => {}, strongHint: hint, ...question,
    hint: typeof hint === "function" ? hint : () => hint,
  });

  labels.forEach(({ key, text, options, right = text, ...question }) => add(1, {
    ...question, key, slot: key, right, options: shuffle(options), done: (s) => { s.labels[key] = true; },
  }));

  const segmentOptions = ["1", "2", "3", "4", "5"];
  if (isWarmUp) {
    const { isSlanted } = segments[0];
    const { state: matter, change, because, name } = SEGMENTS[first];
    add(2, {
      key: "segment", title: "Look at the graph", ask: "Which line segment is this?",
      tip: isSlanted ? "Look at the state of matter and the temperatures." : "Look at how the water changes.",
      options: segmentOptions, right: String(first),
      hint: isSlanted ? `Is the water a solid, a liquid, or a gas? Find that on the graph.` : "The water is changing states. Is that line slanted or flat?",
      strongHint: isSlanted ? because : `Going ${change} is ${name}. Find ${name} on the graph.`,
      because: isSlanted ? `The water is a ${matter.toLowerCase()} the whole time.` : `The water goes ${change}. That is ${name}.`,
      done: (s) => { s.isPicked = true; },
    });
  } else {
    const place = (which, temp, n) => add(2, {
      key: `${which} segment`, ask: `Which line segment does the water ${which} on?`,
      tip: `The water ${which}s at ${degrees(temp)}. Look at the graph.`, options: segmentOptions, right: String(n),
      hint: `Is ${degrees(temp)} below 0°C, between 0°C and 100°C, or above 100°C?`,
      strongHint: `${degrees(temp)} is ${SEGMENTS[n].where}. Find that line segment.`,
      because: `${degrees(temp)} is ${SEGMENTS[n].where}. That is line segment ${n}.`,
    });
    place("start", start, first);
    place("end", end, last);
    const count = String(segments.length);
    add(2, {
      key: "count", ask: "How many line segments do you need?", tip: `Start at line segment ${first} and end at line segment ${last}. Count them all.`,
      options: segmentOptions, right: count,
      hint: "Count the slanted ones and the flat ones.", strongHint: `Count each one: ${listed(segments.map(({ n }) => n))}.`,
      because: `You need line segments ${listed(segments.map(({ n }) => n))}.`, done: (s) => { s.isPicked = true; },
    });
  }

  segments.forEach((segment, i) => askSegment(segment, i, (question) => add(3, {
    ...question, segment: segment.n, key: `${segment.n} ${question.key}`, slot: question.slot || question.key,
    title: isWarmUp ? HEATING_STEPS[3] : `Calculate Q for line segment ${segment.n}`,
    done: (s) => {
      s.work[segment.n] ||= {};
      s.work[segment.n][question.key] = true;
    },
  }), { mass, temps, isWarmUp, first }));

  if (!isWarmUp) {
    add(4, {
      key: "total", slot: "total", type: "number", ask: `What is ${segments.map(({ name }) => name).join(" + ")}?`,
      tip: "Add up all the Q values on your calculator.", right: total, text: `${show(total)} J`,
      hint: totalHint, because: `The total energy is ${show(total)} J. Don't forget units!`, done: (s) => { s.isTotaled = true; },
    });
  }
  return list;
}

/* Step 3 for one line segment. */
function askSegment(segment, i, add, { mass, temps, isWarmUp, first }) {
  const { n, isSlanted, constant, from, to, change, work, math, q, name } = segment;
  const { state: matter, name: transition, at } = SEGMENTS[n];
  const lineSegment = `line segment ${n}`;

  add({
    key: "type", slot: "formula", ask: `Is ${lineSegment} slanted or flat?`, tip: "Look at the graph.", wide: true,
    options: Object.values(TYPES), right: isSlanted ? TYPES.slanted : TYPES.flat,
    hint: `Find ${lineSegment} on the graph. Does it go up, or stay flat?`,
    because: isSlanted ? "It is slanted, so use Q = m * c * ΔT." : "It is flat, so use Q = m * ΔH. The temperature does not change.",
  });
  if (!i) {
    const numbers = [withUnit(mass, "g"), ...temps.map(degrees), ...(temps.length ? [] : [degrees(at)])];
    add({
      key: "m", ask: "What is m?", tip: "m is mass. Look for g.", options: shuffle(numbers), right: withUnit(mass, "g"),
      hint: "Look at the units. m is measured in g.",
      because: isWarmUp ? "m is mass, and g is the unit for mass." : "m is the same for every line segment.",
    });
  }
  if (!isSlanted) {
    add({
      key: "ΔH", ask: "What is ΔH?", tip: "Pick it based on the temperature.", options: shuffle([2, 4].map(enthalpyChoice)), right: enthalpyChoice(n),
      hint: `Look at ${lineSegment} on the graph. What temperature is it?`,
      because: `${lineSegment[0].toUpperCase()}${lineSegment.slice(1)} is at ${at}°C, so use ΔH for ${transition}.`,
    });
  } else {
    add({
      key: "c", ask: "What is c?", tip: "c is specific heat capacity. Pick it based on the state of matter.",
      options: shuffle(SLANTED.map(heatChoice)), right: heatChoice(n),
      hint: `Look at ${lineSegment} on the graph. Is the water a solid, a liquid, or a gas?`,
      because: `The water is a ${matter.toLowerCase()}, so c is ${show(constant)}.`,
    });
    const options = isWarmUp ? temps : [...new Set([problem.start, 0, 100, problem.end])];
    const ends = (key, word, temp, other) => add({
      key, slot: "ΔT", ask: `What is the ${word} temperature${isWarmUp ? "" : ` for ${lineSegment}`}?`,
      tip: word === "final" ? "Final means the end." : "Initial means the beginning.",
      options: shuffle(options.map(degrees)), right: degrees(temp),
      hint: (choice) => (choice === degrees(other)
        ? `That is where it ${word === "final" ? "starts" : "ends"}. Look at the other end.`
        : `Find ${lineSegment} on the graph. Look at where it ${word === "final" ? "ends" : "starts"}.`),
      strongHint: `Follow ${lineSegment} ${word === "final" ? "up to its top" : "down to its bottom"}. What temperature is there?`,
      because: `${isWarmUp ? "The water" : `Line segment ${n}`} ${word === "final" ? "ends" : "starts"} at ${degrees(temp)}.`,
    });
    ends("final", "final", to, from);
    ends("initial", "initial", from, to);
    add({
      key: "ΔT", type: "number", room: 0.06, ask: `What is ${work}?`,
      tip: from < 0 ? "Subtracting a negative number means add." : "ΔT = T_f − T_i. That means final minus initial.",
      right: change, text: degrees(change), hint: (typed) => changeHint(segment, typed), strongHint: (typed) => changeHint(segment, typed),
      because: `ΔT = ${degrees(change)}`,
    });
  }

  // After the first full problem, the equation fills itself in.
  if (problem.asksEquation) {
    const x = `x = ${math}`;
    const wrong = isSlanted
      ? [`${show(mass)} = x * ${show(constant)} * ${show(change)}`, `${show(change)} = ${show(mass)} * ${show(constant)} * x`]
      : [`${show(mass)} = x * ${show(constant)}`, `${show(constant)} = ${show(mass)} * x`];
    add({
      key: "filled", slot: "filled", ask: "Which equation is filled in the right way?", wide: true,
      tip: `${isSlanted ? "Q = m * c * ΔT" : "Q = m * ΔH"}. Write x for the unknown.`,
      options: shuffle([x, ...wrong]), right: x, hint: "Q is the unknown, so x goes there. Go one letter at a time.", because: "Q is unknown, so x goes there.",
    });
  }
  add({
    key: "q", slot: "answer", type: "number", ask: `What is ${math}?`, tip: calculator("You can round to 2 decimal places."),
    right: q, text: `${show(q)} J`, hint: (typed) => heatHint(segment, typed), strongHint: (typed) => heatHint(segment, typed),
    because: `${name} = ${show(q)} J`,
  });
}

/* ---------- Drawing the graph, the work and the Q values ---------- */

const POINTS = [[0, 100], [14, 74], [32, 74], [55, 30], [73, 30], [81, 3]]; // corners of the curve, in % of the graph
const between = ([x1, y1], [x2, y2], part) => [x1 + (x2 - x1) * part, y1 + (y2 - y1) * part];

function newHeatingWork() {
  const { isWarmUp, segments } = problem;
  const labels = isWarmUp ? { freeze: true, boil: true } : {};
  if (isWarmUp) for (let n = 1; n <= 5; n++) labels[`segment-${n}`] = true;
  return { labels, work: {}, isPicked: false, isTotaled: false, now: isWarmUp ? segments[0].n : undefined };
}

function svgNode(tag, attributes) {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  Object.entries(attributes).forEach(([name, value]) => node.setAttribute(name, value));
  return node;
}

function drawGraph(active) {
  const { isWarmUp, start, end, first, last, segments, labels } = problem;
  const { isPicked, now } = state;
  const plot = $("plot");
  const svg = svgNode("svg", { viewBox: "0 0 100 100", preserveAspectRatio: "none", "aria-hidden": "true" });
  [74, 30].forEach((y) => svg.append(svgNode("line", { class: "dotted", x1: 0, x2: 100, y1: y, y2: y })));

  // Where the water starts and ends. In line segment 3, that is part of the way along.
  const from = isWarmUp ? POINTS[first - 1] : first === 3 ? between(POINTS[2], POINTS[3], 0.25) : POINTS[first - 1];
  const to = isWarmUp ? POINTS[last] : last === 3 ? between(POINTS[2], POINTS[3], 0.75) : POINTS[last];
  const isNeeded = (n) => isPicked && segments.some((one) => one.n === n);
  const isNow = (n) => isPicked && now === n && !state.isTotaled;
  const line = (className, a, b) => svg.append(svgNode("line", { class: className, x1: a[0], y1: a[1], x2: b[0], y2: b[1] }));
  for (let n = 1; n <= 5; n++) line("curve", POINTS[n - 1], POINTS[n]);
  for (let n = 1; n <= 5; n++) {
    if (isNeeded(n)) line(isNow(n) ? "curve now" : "curve needed", n === first ? from : POINTS[n - 1], n === last ? to : POINTS[n]);
  }

  const put = (className, [x, y], text) => {
    const node = element("span", className, text);
    node.style.left = `${x}%`;
    node.style.top = `${y}%`;
    return node;
  };
  const nodes = [svg];
  for (let n = 1; n <= 5; n++) {
    nodes.push(put(`circle${isNow(n) ? " now" : isNeeded(n) ? " needed" : ""}`, between(POINTS[n - 1], POINTS[n], 0.5), String(n)));
  }
  const spots = {
    start: ["temperature", [0, first === 1 ? 97 : from[1]]], freeze: ["temperature", [0, 74]], boil: ["temperature", [0, 30]], end: ["temperature", [0, last === 5 ? 3 : to[1]]],
    "segment-1": ["matter", [13, 93]], "segment-3": ["matter", [50, 60]], "segment-5": ["matter", [84, 17]],
    "segment-2": ["transition", [23, 84]], "segment-4": ["transition", [64, 40]],
  };
  const texts = { freeze: "0°C", boil: "100°C", "segment-1": "Solid", "segment-2": "fus", "segment-3": "Liquid", "segment-4": "vap", "segment-5": "Gas", ...(isWarmUp ? {} : { start: degrees(start), end: degrees(end) }) };
  Object.entries(spots).forEach(([key, [className, at]]) => {
    if (isWarmUp && (key === "start" || key === "end")) return;
    const isDone = state.labels[key];
    const blank = state.letters ? letterFor(labels.findIndex((one) => one.key === key)) : "?";
    nodes.push(put(`tag ${className}${isDone ? "" : " blank"}${active === key ? " active" : ""}`, at, isDone ? texts[key] : blank));
  });
  if (!isWarmUp) {
    if (state.labels.start) nodes.push(put("dot", from, ""));
    if (state.labels.end) nodes.push(put("dot", to, ""));
  }
  plot.replaceChildren(...nodes);
}

const letterFor = (i) => "ABCDEFGHI"[i];

/* The list and the equation for the line segment students are working on. */
function drawSegment(active) {
  const segment = problem.segments.find(({ n }) => n === state.now);
  $("sheet").hidden = !segment || !state.isPicked || state.isTotaled;
  if ($("sheet").hidden) return;
  const { n, isSlanted, constant, from, to, change, work: subtraction, math, q, name } = segment;
  const work = state.work[n] || {};
  const row = (symbol, text) => {
    const box = element("div", symbol === active ? "active" : "");
    box.append(element("dt", "", `${symbol} =`), element("dd", "", text));
    return box;
  };
  const rows = [];
  if (work.type) {
    rows.push(row("Q", "unknown"), row("m", work.m || n !== problem.first ? withUnit(problem.mass, "g") : "?"));
    if (isSlanted) {
      let text = "T_f − T_i";
      if (work.final) text = `${show(to)} − ${work.initial ? `${from < 0 ? `(${show(from)})` : show(from)} = ?` : "?"}`;
      if (work.ΔT) text = `${subtraction} = ${degrees(change)}`;
      rows.push(row("c", work.c ? withUnit(constant, "J/g·°C") : "?"), row("ΔT", text));
    } else rows.push(row("ΔH", work.ΔH ? withUnit(constant, "J/g") : "?"));
  }
  $("variables").replaceChildren(...rows);

  const makeLine = (slot, className, ...content) => {
    const line = element("p", `${className}${active === slot ? " active" : ""}`);
    line.append(...content);
    return line;
  };
  const formula = isSlanted ? "Q = m * c * ΔT" : "Q = m * ΔH";
  const lines = [
    element("p", "segment-name", `Line segment ${n}`),
    makeLine("formula", "formula-line", element("span", "math-text", work.type ? formula : "?")),
  ];
  const isReady = work[isSlanted ? "ΔT" : "ΔH"];
  if (work.filled || (isReady && !problem.asksEquation)) lines.push(makeLine("filled", "", mathText(`x = ${math}`)));
  else if (active === "filled") lines.push(makeLine("filled", "", "?"));
  if (work.q) lines.push(makeLine("answer", "", mathText("x = "), element("span", "boxed", `${show(q)} J`)));
  else if (active === "answer") lines.push(makeLine("answer", "", mathText("x = "), "?"));
  $("lines").replaceChildren(...lines);
  $("lines").setAttribute("aria-label", `Your work for ${name}`);
}

/* Every Q value so far, like the tabs in the class booklet. */
function drawTabs(active) {
  const { isWarmUp, segments, total } = problem;
  $("tabs").hidden = isWarmUp || !state.isPicked;
  if ($("tabs").hidden) return;
  const tab = (name, text, className) => {
    const box = element("div", className);
    box.append(element("dt", "", `${name} =`), element("dd", "", text));
    return box;
  };
  $("tabs").replaceChildren(
    ...segments.map(({ n, name, q }) => tab(name, state.work[n]?.q ? `${show(q)} J` : "?", n === state.now && !state.work[n]?.q ? "now" : "")),
    tab("Total", state.isTotaled ? `${show(total)} J` : "?", `total${active === "total" ? " active" : ""}`),
  );
}

function drawHeating(units, more, active) {
  drawGraph(active);
  drawSegment(active);
  drawTabs(active);
}

function useHeatingProblem(index) {
  beginProblem(index);
  problem = prepareHeating(problem);
  drawPage = drawHeating;
}

function startGuidedHeating(index) {
  useHeatingProblem(index);
  problem.asksEquation = index <= PROBLEMS.findIndex((one) => !one.segment);
  replay = (answered) => {
    state = newHeatingWork();
    answered.forEach((question) => question.done(state));
    state.now = questions[answered.length]?.segment || state.now;
  };
  askQuestions(buildHeatingQuestions());
}
