/*
  Chapter 11: the order electrons fill in, read across the periodic table.
  Every element follows the class rules. The only two exceptions are copper and chromium.
*/
const SECTIONS = ["1s", "2s", "2p", "3s", "3p", "4s", "3d", "4p", "5s", "4d", "5p", "6s", "4f", "5d", "6p", "7s", "5f", "6d", "7p"];
const HOLDS = { s: 2, p: 6, d: 10, f: 14 };
const EXCEPTIONS = ["Cr", "Cu"];
const NOBLE_GASES = ["He", "Ne", "Ar", "Kr", "Xe", "Rn"];

const holds = (section) => HOLDS[section[1]];
const electronsIn = (parts) => parts.reduce((sum, [, n]) => sum + n, 0);

/* Build from bottom to up: [["1s", 2], ["2s", 2], ["2p", 4]] */
function buildUp(count) {
  const parts = [];
  let left = count;
  for (const section of SECTIONS) {
    if (!left) break;
    const n = Math.min(left, holds(section));
    parts.push([section, n]);
    left -= n;
  }
  return parts;
}

/* Copper and chromium: take 1 electron from 4s and move it to 3d. */
const moveOne = (parts) => parts.map(([section, n]) => [section, section === "4s" ? n - 1 : section === "3d" ? n + 1 : n]);

function electronParts(symbol) {
  const parts = buildUp(ELEMENT_LIST[symbol][1]);
  return EXCEPTIONS.includes(symbol) ? moveOne(parts) : parts;
}

/* The noble gas at the end of the row above. */
const nobleGasFor = (symbol) => NOBLE_GASES.filter((gas) => ELEMENT_LIST[gas][1] < ELEMENT_LIST[symbol][1]).at(-1);

const writePart = ([section, n]) => section + (n ? raise(n) : "");
const writeParts = (parts, gas) => [...(gas ? [`[${gas}]`] : []), ...parts.map(writePart)].join(" ");

/* The parts that come after a noble gas. */
const partsAfter = (symbol, gas) => electronParts(symbol).slice(gas ? buildUp(ELEMENT_LIST[gas][1]).length : 0);

/* Share before we pair: how many arrows go in each box, such as [2, 1, 1]. */
function shareBoxes(section, n) {
  const boxes = holds(section) / 2;
  return Array.from({ length: boxes }, (_, i) => (i < n - boxes ? 2 : i < n ? 1 : 0));
}

const ARROWS = ["–", "↑", "↑↓"];
const writeBoxes = (boxes) => boxes.map((box) => ARROWS[box] || box).join(" | ");
