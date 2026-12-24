/*
  Chapter 8 practice problems, easiest first. Each page picks its set with data-set.

  given  A decimal with 3 or 4 significant figures.
  path   The units in order, following the Chapter 8 map: atoms, mc, mol, g.
  moles.js finds the molar mass and counts the atoms.
*/
const SETS = {
  guided: [
    { level: "Warm up", question: "How many g are in 2.35 mol of CO₂?", given: 2.35, path: ["mol CO₂", "g CO₂"] },
    { level: "Warm up", question: "How many mc are in 1.84 mol of NH₃?", given: 1.84, path: ["mol NH₃", "mc NH₃"] },
    { level: "Keep going", question: "How many mol are in 45.6 g of Ca(NO₃)₂?", given: 45.6, path: ["g Ca(NO₃)₂", "mol Ca(NO₃)₂"] },
    { level: "Keep going", question: "How many mc are in 56.2 g of Mg(OH)₂?", given: 56.2, path: ["g Mg(OH)₂", "mol Mg(OH)₂", "mc Mg(OH)₂"] },
    { level: "Challenge", question: "How many g are in 7.35 × 10²³ mc of H₂SO₄?", given: 7.35e23, path: ["mc H₂SO₄", "mol H₂SO₄", "g H₂SO₄"] },
    { level: "Challenge", question: "How many atoms are in 12.4 g of Al₂(SO₄)₃?", given: 12.4, path: ["g Al₂(SO₄)₃", "mol Al₂(SO₄)₃", "mc Al₂(SO₄)₃", "atoms Al₂(SO₄)₃"] },
  ],
  independent: [
    { level: "Warm up", question: "How many g are in 3.48 mol of C₆H₁₂O₆?", given: 3.48, path: ["mol C₆H₁₂O₆", "g C₆H₁₂O₆"] },
    { level: "Warm up", question: "How many mol are in 5.26 × 10²³ mc of O₂?", given: 5.26e23, path: ["mc O₂", "mol O₂"] },
    { level: "Keep going", question: "How many mol are in 38.7 g of K₂CO₃?", given: 38.7, path: ["g K₂CO₃", "mol K₂CO₃"] },
    { level: "Keep going", question: "How many mc are in 24.8 g of Cu(NO₃)₂?", given: 24.8, path: ["g Cu(NO₃)₂", "mol Cu(NO₃)₂", "mc Cu(NO₃)₂"] },
    { level: "Challenge", question: "How many g are in 1.92 × 10²⁴ mc of C₃H₈?", given: 1.92e24, path: ["mc C₃H₈", "mol C₃H₈", "g C₃H₈"] },
    { level: "Challenge", question: "How many g are in 8.25 × 10²³ atoms of (NH₄)₂CO₃?", given: 8.25e23, path: ["atoms (NH₄)₂CO₃", "mc (NH₄)₂CO₃", "mol (NH₄)₂CO₃", "g (NH₄)₂CO₃"] },
  ],
};
