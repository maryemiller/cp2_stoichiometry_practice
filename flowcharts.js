/*
  The 2 flowcharts from the Chapter 14 cheat sheet. The chapter page, the practice and the games use them.
  on marks the boxes a student has reached, and now marks the box for the question on the screen.
*/
const FLOWCHARTS = {
  forces: {
    name: "Which intermolecular force is present?", columns: 3,
    boxes: [
      { id: "polarity", text: "Is the molecule polar or nonpolar?", span: 3 },
      { id: "LDF", from: "nonpolar", text: "London Dispersion Force (LDF)", isEnd: true, rows: 2 },
      { id: "hydrogen", from: "polar", text: "Is there an H bonded to O, N, or F?", span: 2 },
      { id: "DDI", from: "no", text: "Dipole-Dipole Interaction (DDI)", isEnd: true },
      { id: "H-B", from: "yes", text: "Hydrogen Bonding (H\u2011B)", isEnd: true },
    ],
    scale: ["weak", "strong"],
  },
  solids: {
    name: "Which type of solid is present?", columns: 4,
    boxes: [
      { id: "count", text: "How many elements are there?", span: 4 },
      { id: "one", from: "1", text: "metal or nonmetal?", span: 2 },
      { id: "two", from: "2 or more", text: "metal + nonmetal or nonmetal + nonmetal?", span: 2 },
      { id: "Metallic", from: "metal", text: "Metallic Solid", isEnd: true },
      { id: "Covalent Network", from: "nonmetal", text: "Covalent Network Solid", isEnd: true },
      { id: "Ionic", from: "metal + nonmetal", text: "Ionic Solid", isEnd: true },
      { id: "Molecular", from: "nonmetal + nonmetal", text: "Molecular Solid", isEnd: true },
    ],
  },
};

function drawFlowchart(name, on = [], now = undefined) {
  const { name: title, columns, boxes, scale } = FLOWCHARTS[name];
  const make = (tag, className, text) => {
    const node = document.createElement(tag);
    node.className = className;
    if (text) node.textContent = text;
    return node;
  };
  const chart = make("div", `flow flow-${columns}`);
  chart.setAttribute("role", "group");
  chart.setAttribute("aria-label", `Flowchart: ${title}`);
  boxes.forEach(({ id, from, text, span = 1, rows = 1, isEnd }) => {
    const spot = make("div", `flow-spot${on.includes(id) ? " on" : ""}${now === id ? " now" : ""}`);
    spot.style.gridColumn = `span ${span}`;
    spot.style.gridRow = `span ${rows}`;
    if (from) spot.append(make("span", "flow-from", from));
    spot.append(make("span", `flow-box${isEnd ? " flow-end" : ""}`, text));
    chart.append(spot);
  });
  if (scale) {
    const line = make("div", "flow-scale");
    line.append(...scale.map((word) => make("span", "", word)));
    chart.append(line);
  }
  return chart;
}

/* On the chapter page, <div data-flowchart="forces"> becomes the chart. */
document.querySelectorAll("[data-flowchart]").forEach((spot) => spot.replaceChildren(drawFlowchart(spot.dataset.flowchart)));
