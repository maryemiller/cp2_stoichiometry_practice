/*
  Chapter 14: intermolecular forces and types of solids, by the 2 flowcharts on the class cheat sheet.
  This file has the rules. It needs lewis.js for the drawings. The practice is in forces-practice.js, and the games use this file too.
*/

/* ---------- Intermolecular forces ---------- */

/* Weak to strong. */
const FORCE_TYPES = [
  { short: "LDF", name: "London Dispersion Force (LDF)" },
  { short: "DDI", name: "Dipole-Dipole Interaction (DDI)" },
  { short: "H-B", name: "Hydrogen Bonding (H-B)" },
];
const forceNamed = (short) => FORCE_TYPES.find((each) => each.short === short);

/* More molecules like the ones in lewis.js: [center atom, the atoms around it]. */
VALENCE.I = 7;
Object.assign(MOLECULES, { "I₂": ["I", "I"], "NH₂F": ["N", "H H F"], "NH₂Cl": ["N", "H H Cl"], "CH₂F₂": ["C", "H F H F"], "CH₃Br": ["C", "H H H Br"] });

/* Molecules with more than 1 center atom. Give the center atoms in order. H fills in the rest, and every bond is single. */
const CHAINS = {
  "C₂H₆": "C C", "C₃H₈": "C C C", "C₄H₁₀": "C C C C", "CH₃OH": "C O", "C₂H₅OH": "C C O", "CH₃NH₂": "C N",
  "N₂H₄": "N N", "H₂O₂": "O O", "CH₃OCH₃": "C O C",
};
const LINKS = { C: 4, N: 3, O: 2 }; // how many bonds each center atom makes

/* Where the H atoms and lone pairs go around each center atom: right, left, down, up. */
function makeChain(formula) {
  const centers = CHAINS[formula].split(" ");
  return centers.map((symbol, i) => {
    const used = [...(i ? [180] : []), ...(i < centers.length - 1 ? [0] : [])];
    const open = [0, 180, 270, 90].filter((angle) => !used.includes(angle));
    const hydrogens = LINKS[symbol] - used.length;
    return { symbol, hydrogens: open.slice(0, hydrogens), pairs: open.slice(hydrogens) };
  });
}

/* Everything about 1 molecule: is it polar, does it have an H bonded to O, N or F, and which force is it? */
function makeForce(formula) {
  const chain = CHAINS[formula] && makeChain(formula);
  const one = chain ? undefined : makeMolecule(formula);
  const holders = chain ? chain.filter((each) => each.hydrogens.length).map((each) => each.symbol) // atoms with an H on them
    : one.isPair ? (one.atoms.includes("H") ? one.atoms.filter((symbol) => symbol !== "H") : [])
      : one.outers.includes("H") ? [one.center] : [];
  const isPolar = chain ? chain.some((each) => each.pairs.length) : one.isPolar;
  const strongHolder = holders.find((symbol) => ["O", "N", "F"].includes(symbol));
  const lonely = chain && [...new Set(chain.filter((each) => each.pairs.length).map((each) => each.symbol))];
  const lonePairs = chain && Math.max(...chain.map((each) => each.pairs.length * chain.filter((other) => other.symbol === each.symbol).length));
  return {
    formula, isPolar, isPair: Boolean(one?.isPair),
    hasStrongH: Boolean(strongHolder),
    force: forceNamed(!isPolar ? "LDF" : strongHolder ? "H-B" : "DDI"),
    whyPolar: one ? whyPolar(one) : isPolar ? `There ${lonePairs === 1 ? "is a lone pair" : "are lone pairs"} on ${lonely[0]}.` : "C–C and C–H are nonpolar bonds, and there are no lone pairs.",
    whyH: strongHolder ? `There is an H bonded to ${strongHolder}.` : holders.length ? `The H is bonded to ${[...new Set(holders)].join(" and ")}, not to O, N, or F.` : "There is no H in this molecule.",
    hasH: holders.length > 0,
    draw: (scale = 1) => (chain ? drawChain(chain, formula, scale) : drawLewis(one.drawing, { isShaped: true, scale })),
  };
}

function drawChain(chain, formula, scale) {
  const spots = chain.map((_, i) => [i * BOND, 0]);
  const room = 36;
  const all = [...spots, ...chain.flatMap((each, i) => each.hydrogens.map((angle) => at(spots[i], angle, BOND)))];
  const [xs, ys] = [0, 1].map((side) => all.map((spot) => spot[side]));
  const [x, y] = [Math.min(...xs) - room, Math.min(...ys) - room];
  const [width, height] = [Math.max(...xs) + room - x, Math.max(...ys) + room - y];
  const words = chain.map(({ symbol, hydrogens, pairs }) => `${symbol} with ${hydrogens.length} H and ${pairWords(pairs.length)}`);
  const svg = lewisNode("svg", { class: "lewis", viewBox: `${x} ${y} ${width} ${height}`, role: "img", "aria-label": `${formula}: ${words.join(", then ")}` });
  svg.style.width = `${(width * scale) / 16}rem`;
  const bond = (spot, angle) => {
    const [[x1, y1], [x2, y2]] = [at(spot, angle, 20), at(spot, angle, BOND - 20)];
    svg.append(lewisNode("line", { x1, y1, x2, y2 }));
  };
  const letter = (symbol, [cx, cy]) => svg.append(lewisNode("text", { x: cx, y: cy + 9 }, symbol));
  chain.forEach(({ symbol, hydrogens, pairs }, i) => {
    letter(symbol, spots[i]);
    if (i < chain.length - 1) bond(spots[i], 0);
    hydrogens.forEach((angle) => {
      bond(spots[i], angle);
      letter("H", at(spots[i], angle, BOND));
    });
    pairs.forEach((angle) => [-5, 5].forEach((shift) => {
      const [cx, cy] = at(at(spots[i], angle, 23), angle + 90, shift);
      svg.append(lewisNode("circle", { cx, cy, r: 3 }));
    }));
  });
  return svg;
}

/* ---------- Types of solids ---------- */

const SOLID_TYPES = ["Metallic", "Covalent Network", "Ionic", "Molecular"];
const ONE_KIND = ["Metal", "Nonmetal"];
const TWO_KINDS = ["Metal + nonmetal", "Nonmetal + nonmetal"];

/* Right of the staircase on the class periodic table, and H. Every other element is a metal. The class counts Si as a nonmetal. */
const NOT_METALS = ["H", "He", "B", "C", "N", "O", "F", "Ne", "Si", "P", "S", "Cl", "Ar", "As", "Se", "Br", "Kr", "I", "Xe"];
const isMetalSymbol = (symbol) => !NOT_METALS.includes(symbol);

function makeSolid(formula) {
  const elements = [...new Set(formula.match(/[A-Z][a-z]?/g))];
  const metal = elements.find(isMetalSymbol);
  const isOne = elements.length === 1;
  const kind = isOne ? ONE_KIND[metal ? 0 : 1] : TWO_KINDS[metal ? 0 : 1];
  const others = elements.filter((symbol) => symbol !== metal);
  const listed = (list) => (list.length < 3 ? list.join(" and ") : `${list.slice(0, -1).join(", ")}, and ${list.at(-1)}`);
  return {
    formula, elements, isOne, kind,
    solid: SOLID_TYPES[(isOne ? 0 : 2) + (metal ? 0 : 1)],
    count: isOne ? "1" : "2 or more",
    whyCount: isOne ? `The only element is ${elements[0]}.${/[₀-₉]/.test(formula) ? " The small number is how many atoms, not how many elements." : ""}` : `The elements are ${listed(elements)}.`,
    whyKind: isOne ? `${elements[0]} is a ${kind.toLowerCase()}.` : metal ? `${metal} is a metal. ${listed(others)} ${others.length === 1 ? "is a nonmetal" : "are nonmetals"}.` : `${listed(elements)} are ${elements.length === 2 ? "both" : "all"} nonmetals.`,
  };
}

/* For the games. */
const FORCE_EXAMPLES = [
  "CF₄", "CO₂", "I₂", "O₂", "F₂", "SO₃", "C₂H₆", "C₃H₈", "C₄H₁₀", "BCl₃",
  "HCl", "H₂S", "PCl₃", "PH₃", "CHCl₃", "CHF₃", "CH₂O", "CH₃OCH₃", "CH₃Cl", "OF₂", "SO₂", "CH₂F₂",
  "HF", "NH₂F", "NH₂Cl", "CH₃OH", "C₂H₅OH", "CH₃NH₂", "N₂H₄", "H₂O₂",
];
const SOLID_EXAMPLES = [
  "Al", "Zn", "Mg", "Au", "Ti", "Ni", "Pb", "Na", "O₂", "I₂", "S₈", "Si", "N₂", "Cl₂", "Ar", "He",
  "KBr", "MgO", "CaF₂", "Fe₂O₃", "LiCl", "CaCO₃", "KNO₃", "AlCl₃", "NH₃", "SO₂", "PCl₃", "HCl", "CCl₄", "N₂O₅", "C₆H₁₂O₆", "SF₆",
];
