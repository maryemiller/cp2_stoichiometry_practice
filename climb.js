/*
  Heating Curve Climb (Chapter 14). A water molecule climbs the heating curve.
  First students count the line segments. Then each line segment has three questions:
  slanted or flat, the equation, and the constant. Each right answer is one third of the line segment.
  The line segments, constants and wording come from heating.js.
*/
const CLIMBS = [ // [lowest start, highest start, lowest end, highest end]
  [28, 45, 125, 165], [-45, -15, 45, 72], [-45, -15, 125, 165],
];
const LOOKS = { 1: "solid", 2: "melting", 3: "liquid", 4: "boiling", 5: "gas" };
const ARRIVALS = { 2: "It melted! Now the water is a liquid.", 4: "It boiled! Now the water is a gas." };
const EQUATIONS = { slanted: "Q = m * c * ΔT", flat: "Q = m * ΔH" }; // these spaces do not break across lines
const isSlantedSegment = (n) => SLANTED.includes(n);

function startClimb() {
  const streak = makeStreak("climb");
  const isCalm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const climber = $("climber");
  const plot = $("plot");
  let climb, questions, asked, misses, firstTries, height, round = 0;

  /* Any temperature that ends in .5, so it never lands on 0 or 100. */
  const pickTemp = (low, high) => low + Math.floor(Math.random() * (high - low)) + 0.5;

  function newClimb() {
    const [a, b, c, d] = CLIMBS[round % CLIMBS.length];
    round += 1;
    const start = pickTemp(a, b);
    const end = pickTemp(c, d);
    const first = segmentAt(start);
    const last = segmentAt(end);
    climb = { start, end, first, last, segments: [1, 2, 3, 4, 5].filter((n) => n >= first && n <= last) };
    // Where the water starts and ends, as part of the first and last line segments.
    climb.from = first === 1 ? 0.2 : start / 100;
    climb.to = last === 5 ? 0.85 : end / 100;
    questions = buildQuestionsForClimb();
    asked = misses = firstTries = 0;
    height = { n: first, part: climb.from };
    $("trip").textContent = `Heat the water from ${degrees(start)} to ${degrees(end)}.`;
    $("task").hidden = false;
    $("finish").hidden = true;
    climber.classList.remove("cheer");
    showFeedback("");
    drawPlot();
    ask();
  }

  function buildQuestionsForClimb() {
    const { first, last, segments, start, end } = climb;
    const list = [{
      title: "Look at the graph", ask: "How many line segments do you need?",
      options: ["1", "2", "3", "4", "5"], look: "toggles", right: String(segments.length),
      hint: `Find ${degrees(start)} and ${degrees(end)} on the graph. Count the slanted ones and the flat ones.`,
      strongHint: `Start at line segment ${first} and end at line segment ${last}. Count them all.`,
      because: `Yes! You need line segments ${listed(segments)}.`,
    }];
    segments.forEach((n) => {
      const slanted = isSlantedSegment(n);
      const { state: matter, at, where, name } = SEGMENTS[n];
      const title = `Line segment ${n}`;
      list.push({
        n, step: 1, title, ask: `Is line segment ${n} slanted or flat?`,
        options: ["Slanted", "Flat"], right: slanted ? "Slanted" : "Flat",
        hint: `Find line segment ${n} on the graph. Does it go up, or stay flat?`,
        because: slanted ? "Yes! It is slanted. The temperature goes up." : "Yes! It is flat. The temperature stays the same.",
      }, {
        n, step: 2, title, ask: "Which equation do you use?",
        options: shuffle(Object.values(EQUATIONS)), right: EQUATIONS[slanted ? "slanted" : "flat"],
        hint: slanted ? "It is slanted, so the temperature changes. Which equation has ΔT?" : "It is flat, so the temperature does not change. Which equation does not have ΔT?",
        because: slanted ? `Yes! Slanted line segments use ${EQUATIONS.slanted}.` : `Yes! Flat line segments use ${EQUATIONS.flat}.`,
      }, {
        n, step: 3, title, ask: slanted ? "What is c?" : "What is ΔH?", look: "wide",
        tip: slanted ? "Pick it based on the state of matter." : "Pick it based on the temperature.",
        options: shuffle(slanted ? SLANTED.map(heatChoice) : [2, 4].map(enthalpyChoice)),
        right: slanted ? heatChoice(n) : enthalpyChoice(n),
        hint: slanted ? "Look at the temperatures. Is the water a solid, a liquid, or a gas?" : `Look at line segment ${n} on the graph. What temperature is it?`,
        strongHint: slanted ? `This line segment is ${where}. ${SEGMENTS[n].because}` : `Line segment ${n} is at ${at}°C. That is ${name}.`,
        because: ARRIVALS[n] || `Yes! The water is a ${matter.toLowerCase()}.`,
      });
    });
    return list;
  }

  /* ---------- The graph ---------- */

  const spot = ({ n, part }) => between(POINTS[n - 1], POINTS[n], part);
  const startOf = (n) => (n === climb.first ? climb.from : 0);
  const endOf = (n) => (n === climb.last ? climb.to : 1);
  const after = ({ n, step }) => ({ n, part: startOf(n) + (endOf(n) - startOf(n)) * (step / 3) });

  function put(className, [x, y], text) {
    const node = element("span", className, text);
    node.style.left = `${x}%`;
    node.style.top = `${y}%`;
    return node;
  }

  function drawPlot() {
    const { start, end, first, last, from, to } = climb;
    const svg = svgNode("svg", { viewBox: "0 0 100 100", preserveAspectRatio: "none", "aria-hidden": "true" });
    const line = (className, a, b) => svg.append(svgNode("line", { class: className, x1: a[0], y1: a[1], x2: b[0], y2: b[1] }));
    [74, 30].forEach((y) => line("dotted", [0, y], [100, y]));
    for (let n = 1; n <= 5; n++) line("curve", POINTS[n - 1], POINTS[n]);
    const nodes = [svg];
    for (let n = 1; n <= 5; n++) {
      line("climbed", [0, 0], [0, 0]);
      svg.lastChild.id = `climbed-${n}`;
      svg.lastChild.style.visibility = "hidden";
      nodes.push(put("circle", between(POINTS[n - 1], POINTS[n], 0.5), String(n)));
    }
    const beginning = spot({ n: first, part: from });
    const finish = spot({ n: last, part: to });
    nodes.push(
      put("tag temperature", [0, 74], "0°C"), put("tag temperature", [0, 30], "100°C"),
      put("tag temperature", [0, beginning[1]], degrees(start)), put("tag temperature", [0, finish[1]], degrees(end)),
      put("flag", finish, "🚩"), climber,
    );
    plot.replaceChildren(...nodes);
    place(height);
  }

  function place(at) {
    height = at;
    const [x, y] = spot(at);
    climber.style.left = `${x}%`;
    climber.style.top = `${y}%`;
    const isMelted = !isSlantedSegment(at.n) && at.part >= 1;
    climber.dataset.look = LOOKS[isMelted ? at.n + 1 : at.n];
    for (let n = climb.first; n <= climb.last; n++) {
      const top = n < at.n ? spot({ n, part: endOf(n) }) : n === at.n ? [x, y] : null;
      const node = $(`climbed-${n}`);
      node.style.visibility = top ? "visible" : "hidden";
      const [x1, y1] = spot({ n, part: startOf(n) });
      const [x2, y2] = top || [x1, y1];
      Object.entries({ x1, y1, x2, y2 }).forEach(([name, value]) => node.setAttribute(name, value));
    }
    $("temperature").textContent = `Temperature now: ${degrees(temperatureAt(at))}`;
  }

  function temperatureAt({ n, part }) {
    if (!isSlantedSegment(n)) return SEGMENTS[n].at;
    const low = n === climb.first ? climb.start : SEGMENTS[n].start;
    const high = n === climb.last ? climb.end : SEGMENTS[n].end;
    return Math.round((low + (high - low) * ((part - startOf(n)) / (endOf(n) - startOf(n)))) * 10) / 10;
  }

  /* Moves along one line segment, then calls done. */
  function glide(to, done) {
    if (isCalm) { place(to); done(); return; }
    const from = to.n === height.n ? height : { n: to.n, part: startOf(to.n) };
    const began = performance.now();
    const time = 700;
    const frame = (now) => {
      const passed = Math.min(1, Math.max(0, (now - began) / time));
      const eased = passed * (2 - passed);
      place({ n: to.n, part: from.part + (to.part - from.part) * eased });
      if (passed < 1) requestAnimationFrame(frame);
      else done();
    };
    requestAnimationFrame(frame);
  }

  /* ---------- The questions ---------- */

  function ask() {
    const question = questions[asked];
    misses = 0;
    $("step").textContent = question.title;
    $("progress").max = questions.length;
    $("progress").value = asked;
    $("ask").textContent = question.ask;
    $("tip").textContent = question.tip || "";
    $("tip").hidden = !question.tip;
    $("answers").className = question.look || "";
    $("answers").replaceChildren(...question.options.map((option) => {
      const button = element("button", "choice", option);
      button.type = "button";
      button.addEventListener("click", () => answer(button, option));
      return button;
    }));
  }

  /* On a phone, bring the whole graph back so students can watch the climb. */
  function showGraph() {
    if ($("graph").getBoundingClientRect().top < 0) $("graph").scrollIntoView({ behavior: isCalm ? "auto" : "smooth" });
  }

  function answer(button, option) {
    const question = questions[asked];
    showGraph();
    if (option !== question.right) {
      misses += 1;
      button.disabled = true;
      streak.reset();
      showFeedback("hint", misses > 1 ? question.strongHint || question.hint : question.hint);
      climber.classList.remove("slip");
      void climber.offsetWidth; // so the wobble plays again
      climber.classList.add("slip");
      if (question.n) {
        // Slide back a little, but never below the start of this line segment.
        const part = startOf(question.n) + (endOf(question.n) - startOf(question.n)) * Math.max(0, (question.step - 2) / 3);
        lock(true);
        glide({ n: question.n, part }, () => { lock(false); $("ask").focus({ preventScroll: true }); });
      } else {
        $("ask").focus({ preventScroll: true });
      }
      return;
    }
    if (!misses) { firstTries += 1; streak.add(); }
    showFeedback("yes", question.because);
    const next = () => {
      asked += 1;
      $("task").classList.remove("moving");
      if (asked === questions.length) { finish(); return; }
      ask();
      $("ask").focus({ preventScroll: true });
    };
    if (!question.n) { next(); return; }
    $("task").classList.add("moving");
    glide(after(question), next);
  }

  /* Buttons do nothing while the water is sliding. */
  function lock(isLocked) {
    $("answers").inert = isLocked;
  }

  function finish() {
    const total = questions.length;
    $("task").hidden = true;
    $("finish").hidden = false;
    climber.classList.add("cheer");
    drawStars(firstTries, total);
    $("result").textContent = `You got ${firstTries} out of ${total} right on the first try.`;
    showFeedback("yes", `You went through line segments ${listed(climb.segments)}. For the total energy, add up all ${climb.segments.length} Q values.`);
    $("finish-title").focus({ preventScroll: true });
  }

  $("again").addEventListener("click", () => {
    newClimb();
    $("trip").focus();
  });
  $("app").hidden = false;
  newClimb();
}
