/*
  Chapter 12: Lewis structures, molecular geometry and polarity, by the rules on the class cheat sheet.
  The only exceptions are H = 2 and B = 6. Everything else gets an octet.
  This file has the rules and the drawings. The practice is in lewis-practice.js, and the games use this file too.
*/
const VALENCE = { H: 1, B: 3, C: 4, Si: 4, N: 5, P: 5, O: 6, S: 6, Se: 6, F: 7, Cl: 7, Br: 7 };

/* How many boxes away from fluorine on the periodic table. Farther away means less electronegative. */
const STEPS_FROM_F = { B: 4, C: 3, Si: 4, N: 2, P: 3, O: 1, S: 2, Se: 3, F: 0, Cl: 1, Br: 2 };

/* formula: [center atom, the atoms around it]. A charge at the end of the formula is read by itself. */
const MOLECULES = {
  "H₂O": ["O", "H H"], "H₂S": ["S", "H H"], "OF₂": ["O", "F F"], "OCl₂": ["O", "Cl Cl"], "H₃O¹⁺": ["O", "H H H"],
  "NH₃": ["N", "H H H"], "PH₃": ["P", "H H H"], "PCl₃": ["P", "Cl Cl Cl"], "PBr₃": ["P", "Br Br Br"], "NCl₃": ["N", "Cl Cl Cl"], "NBr₃": ["N", "Br Br Br"],
  "CH₄": ["C", "H H H H"], "CF₄": ["C", "F F F F"], "CCl₄": ["C", "Cl Cl Cl Cl"], "SiH₄": ["Si", "H H H H"], "SiCl₄": ["Si", "Cl Cl Cl Cl"],
  "PH₄¹⁺": ["P", "H H H H"], "PO₄³⁻": ["P", "O O O O"], "SO₄²⁻": ["S", "O O O O"], "ClO₃¹⁻": ["Cl", "O O O"],
  "CH₃F": ["C", "H H H F"], "CH₃Cl": ["C", "H H H Cl"], "CH₂Cl₂": ["C", "H Cl H Cl"], "CHCl₃": ["C", "H Cl Cl Cl"], "CHF₃": ["C", "H F F F"],
  "BH₃": ["B", "H H H"], "BCl₃": ["B", "Cl Cl Cl"], "BBr₃": ["B", "Br Br Br"],
  "CO₂": ["C", "O O"], "HCN": ["C", "H N"], "CH₂O": ["C", "H H O"],
  "SO₂": ["S", "O O"], "O₃": ["O", "O O"], "NO₂¹⁻": ["N", "O O"], "SO₃": ["S", "O O O"], "NO₃¹⁻": ["N", "O O O"], "CO₃²⁻": ["C", "O O O"],
  "PCl₅": ["P", "Cl Cl Cl Cl Cl"], "PF₅": ["P", "F F F F F"], "SF₆": ["S", "F F F F F F"], "SeF₆": ["Se", "F F F F F F"],
  "N₂": ["N", "N"], "O₂": ["O", "O"], "F₂": ["F", "F"], "Cl₂": ["Cl", "Cl"], "HCl": ["H", "Cl"], "HBr": ["H", "Br"], "HF": ["H", "F"],
};

/* The class chart. b = bonding sites, lp = lone pairs on the center atom. */
const SHAPES = [
  { b: 2, lp: 0, name: "Linear", angle: "180°" },
  { b: 3, lp: 0, name: "Trigonal Planar", angle: "120°" },
  { b: 3, lp: 1, name: "Bent", angle: "<120°" },
  { b: 4, lp: 0, name: "Tetrahedral", angle: "109°" },
  { b: 4, lp: 1, name: "Trigonal Pyramid", angle: "<109°" },
  { b: 4, lp: 2, name: "Bent", angle: "<<109°" },
  { b: 5, lp: 0, name: "Trigonal Bipyramidal", angle: "120° & 90°" },
  { b: 6, lp: 0, name: "Octahedral", angle: "90°" },
];
const shapeText = ({ name, angle }) => `${name}, ${angle}`;
const findShape = (b, lp) => SHAPES.find((shape) => shape.b === b && shape.lp === lp);

/* ---------- The 5 steps ---------- */

const sumOf = (list) => list.reduce((a, b) => a + b, 0);
/* How many electrons an atom needs around it. With 5 or 6 atoms around it, the center holds 2 for each bond. */
const electronsNeeded = (symbol, bonds = 0) => Math.max({ H: 2, B: 6 }[symbol] || 8, bonds * 2);
const countDrawn = ({ orders, centerPairs, pairs }) => 2 * (sumOf(orders) + centerPairs + sumOf(pairs));

/* Steps 3 and 4: connect the atoms with 1 bond each, then complete the octets with lone pairs. */
function connectAndFill(center, outers) {
  const orders = outers.map(() => 1);
  return {
    center, outers, orders,
    centerPairs: (electronsNeeded(center, outers.length) - 2 * outers.length) / 2,
    pairs: outers.map((symbol) => (electronsNeeded(symbol) - 2) / 2),
  };
}

/* Step 5: take 1 lone pair off the center and 1 off atom i, then add a bond between them. */
const reduceOnce = (drawing, i) => ({
  ...drawing, centerPairs: drawing.centerPairs - 1,
  orders: drawing.orders.map((n, at) => n + (at === i ? 1 : 0)), pairs: drawing.pairs.map((n, at) => n - (at === i ? 1 : 0)),
});

function makeMolecule(formula) {
  const [center, around] = MOLECULES[formula];
  const outers = around.split(" ");
  const [, size, sign] = formula.match(/([¹²³])([⁺⁻])$/) || [];
  const charge = sign ? "¹²³".indexOf(size) + 1 : 0;
  const isNegative = sign === "⁻";
  const isPair = outers.length === 1; // 2 atoms, so there is no center atom
  const each = [center, ...outers].map((symbol) => VALENCE[symbol]);
  const valence = sumOf(each) + (isNegative ? charge : -charge);

  // drawings[0] is before step 5. Each one after that has 1 more bond. The bonds spread out evenly.
  const drawings = [connectAndFill(center, outers)];
  const canShare = outers.map((_, i) => i).filter((i) => drawings[0].pairs[i] > 0);
  while (countDrawn(drawings.at(-1)) > valence) drawings.push(reduceOnce(drawings.at(-1), canShare[(drawings.length - 1) % canShare.length]));
  const drawing = drawings.at(-1);
  const extra = drawings.length - 1;

  // Resonance: 1 double bond that could go to more than 1 atom.
  const structures = extra === 1 && !isPair ? canShare.map((i) => reduceOnce(drawings[0], i)) : [drawing];
  const lp = isPair ? 0 : drawing.centerPairs;
  const b = outers.length + lp;
  const isSame = new Set(outers).size === 1;
  return {
    formula, center, outers, charge, isNegative, isPair, valence, drawings, drawing, extra, structures, b, lp, isSame,
    atoms: [center, ...outers], elements: [...new Set([center, ...outers])],
    sum: each.join(" + ") + (charge ? ` ${isNegative ? "+" : "−"} ${charge}` : ""),
    shape: isPair ? SHAPES[0] : findShape(b, lp), // 2 atoms are in a line, so class calls them linear
    isPolar: isPair ? center !== outers[0] : lp > 0 || !isSame,
  };
}

/* Why it is polar or nonpolar, the way it looks on the cheat sheet. */
function whyPolar({ isPair, center, outers, lp, isPolar, isSame }) {
  if (isPair) return isPolar ? `${center} and ${outers[0]} are different, so the pull is unequal.` : `Both atoms are ${center}, so the pull is equal.`;
  if (lp) return `There ${lp === 1 ? "is a lone pair" : `are ${lp} lone pairs`} on ${center}.`;
  if (!isSame) return `There are different atoms around ${center}: ${[...new Set(outers)].join(" and ")}.`;
  return `There are no lone pairs on ${center}, and ${outers.length === 2 ? "both" : "all"} the atoms around it are ${outers[0]}.`;
}

/* ---------- Drawing ---------- */

/* Where the atoms go, in degrees. Students draw on the first kind. The second kind looks like the class chart. */
const FLAT = { 1: [0], 2: [180, 0], 3: [180, 0, 270], 4: [180, 90, 270, 0], 5: [180, 90, 270, 30, -30], 6: [90, 30, -30, 270, 210, 150] };
const LIKE_CHART = { "3-1": [215, 325], "4-2": [180, 270], "3-0": [210, 330, 90], "4-1": [205, 335, 270], "4-0": [200, 90, 270, 340] };
const BOND = 74; // how far apart the atoms are
const at = ([x, y], degrees, distance) => [x + distance * Math.cos((degrees * Math.PI) / 180), y - distance * Math.sin((degrees * Math.PI) / 180)];
const turn = (a, b) => Math.abs(((a - b + 540) % 360) - 180);

function layOut({ outers, centerPairs }, isShaped) {
  const angles = (isShaped && LIKE_CHART[`${outers.length + centerPairs}-${centerPairs}`]) || FLAT[outers.length];
  const middle = [0, 0];
  const spots = angles.map((angle) => at(middle, angle, BOND));
  const [xs, ys] = [0, 1].map((side) => [middle, ...spots].map((spot) => spot[side]));
  const room = 36;
  const box = { x: Math.min(...xs) - room, y: Math.min(...ys) - room };
  box.width = Math.max(...xs) + room - box.x;
  box.height = Math.max(...ys) + room - box.y;
  return { angles, middle, spots, box };
}

/* Lone pairs on the center go where there is no bond, the top first. */
function centerPairAngles(angles, count, isPair) {
  if (isPair) return outerPairAngles(180, count);
  const every = [90, 0, 270, 180, 135, 45, 225, 315];
  const gap = (angle) => Math.min(...angles.map((bond) => turn(angle, bond)));
  return [...every.filter((angle) => gap(angle) >= 44), ...every.filter((angle) => gap(angle) < 44 && gap(angle) >= 20)].slice(0, count);
}
const outerPairAngles = (angle, count) => ({ 0: [], 1: [0], 2: [60, -60], 3: [90, 0, -90] })[count].map((more) => angle + more);

const lewisNode = (tag, attributes, text) => {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  Object.entries(attributes).forEach(([name, value]) => node.setAttribute(name, value));
  if (text) node.textContent = text;
  return node;
};

const BOND_NAMES = ["no", "a single", "a double", "a triple"];
const pairWords = (n) => `${n} lone pair${n === 1 ? "" : "s"}`;
function describeDrawing({ center, outers, orders, pairs, centerPairs }) {
  if (center === "●") return `A center atom with ${outers.length} atoms around it and ${pairWords(centerPairs)}`;
  return `${center} has ${pairWords(centerPairs)}. ${outers.map((symbol, i) => `${symbol} has ${BOND_NAMES[orders[i]]} bond to ${center} and ${pairWords(pairs[i])}.`).join(" ")}`;
}

/* A Lewis structure. A dotted line shows where there is no bond yet. */
function drawLewis(drawing, { isShaped = false, scale = 1 } = {}) {
  const { center, outers, orders, pairs, centerPairs } = drawing;
  const { angles, middle, spots, box } = layOut(drawing, isShaped);
  const svg = lewisNode("svg", { class: "lewis", viewBox: `${box.x} ${box.y} ${box.width} ${box.height}`, role: "img", "aria-label": describeDrawing(drawing) });
  svg.style.width = `${(box.width * scale) / 16}rem`;
  angles.forEach((angle, i) => {
    const start = center === "●" ? 12 : 20;
    if (!orders[i]) {
      const [[x1, y1], [x2, y2]] = [at(middle, angle, 22), at(middle, angle, BOND - 22)];
      svg.append(lewisNode("line", { class: "no-bond", x1, y1, x2, y2 }));
      return;
    }
    for (let line = 0; line < orders[i]; line++) {
      const shift = (line - (orders[i] - 1) / 2) * 7;
      const [[x1, y1], [x2, y2]] = [start, BOND - 20].map((far) => at(at(middle, angle, far), angle + 90, shift));
      svg.append(lewisNode("line", { x1, y1, x2, y2 }));
    }
  });
  const letter = (symbol, [x, y]) => {
    if (symbol === "●") svg.append(lewisNode("circle", { cx: x, cy: y, r: 9 }));
    else svg.append(lewisNode("text", { x, y: y + 9 }, symbol));
  };
  const dots = (spot, list) => list.forEach((angle) => {
    [-5, 5].forEach((shift) => {
      const [cx, cy] = at(at(spot, angle, 23), angle + 90, shift);
      svg.append(lewisNode("circle", { cx, cy, r: 3 }));
    });
  });
  letter(center, middle);
  dots(middle, centerPairAngles(angles, centerPairs, outers.length === 1));
  outers.forEach((symbol, i) => {
    letter(symbol, spots[i]);
    dots(spots[i], outerPairAngles(angles[i], pairs[i]));
  });
  return svg;
}

/* A shape from the class chart, with X for each atom. */
function drawShape({ b, lp }, scale = 0.5) {
  const outers = Array(b - lp).fill("X");
  return drawLewis({ center: "●", outers, orders: outers.map(() => 1), pairs: outers.map(() => 0), centerPairs: lp }, { isShaped: true, scale });
}
