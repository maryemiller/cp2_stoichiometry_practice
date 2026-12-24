/*
  Chapter 15 practice problems, easiest first. Each page picks its set with data-set.

  given     A decimal with 3 or 4 significant figures.
  molarity  The molarity (M) of each solution in the question. It is a conversion factor: mol in 1 L.
  path      The units in order, following the Chapter 15 map: L, mol, g.
  moles.js finds the molar masses and coefficients.
*/
const SETS = {
  guided: [
    {
      level: "Warm up", question: "How many mol of NaCl are in 0.325 L of 1.45 M NaCl?",
      molarity: { NaCl: 1.45 }, given: 0.325, path: ["L NaCl", "mol NaCl"],
    },
    {
      level: "Warm up", question: "How many L of 2.25 M HCl have 0.864 mol of HCl?",
      molarity: { HCl: 2.25 }, given: 0.864, path: ["mol HCl", "L HCl"],
    },
    {
      level: "Keep going", question: "How many g of NaOH are in 0.485 L of 0.755 M NaOH?",
      molarity: { NaOH: 0.755 }, given: 0.485, path: ["L NaOH", "mol NaOH", "g NaOH"],
    },
    {
      level: "Keep going", question: "How many mol of Ag₂CrO₄ can you make from 0.345 L of 0.625 M AgNO₃?",
      equation: "2 AgNO₃ + K₂CrO₄ → Ag₂CrO₄ + 2 KNO₃",
      molarity: { "AgNO₃": 0.625 }, given: 0.345, path: ["L AgNO₃", "mol AgNO₃", "mol Ag₂CrO₄"],
    },
    {
      level: "Challenge", question: "How many g of PbI₂ can you make from 0.275 L of 0.845 M KI?",
      equation: "Pb(NO₃)₂ + 2 KI → PbI₂ + 2 KNO₃",
      molarity: { KI: 0.845 }, given: 0.275, path: ["L KI", "mol KI", "mol PbI₂", "g PbI₂"],
    },
    {
      level: "Challenge", question: "How many L of 1.65 M HCl do you need to react with 8.45 g of Mg?",
      equation: "Mg + 2 HCl → MgCl₂ + H₂",
      molarity: { HCl: 1.65 }, given: 8.45, path: ["g Mg", "mol Mg", "mol HCl", "L HCl"],
    },
  ],
  independent: [
    {
      level: "Warm up", question: "How many mol of KNO₃ are in 0.475 L of 1.28 M KNO₃?",
      molarity: { "KNO₃": 1.28 }, given: 0.475, path: ["L KNO₃", "mol KNO₃"],
    },
    {
      level: "Warm up", question: "How many L of 0.865 M NaCl have 1.34 mol of NaCl?",
      molarity: { NaCl: 0.865 }, given: 1.34, path: ["mol NaCl", "L NaCl"],
    },
    {
      level: "Keep going", question: "How many L of 1.15 M NaOH can you make from 24.6 g of NaOH?",
      molarity: { NaOH: 1.15 }, given: 24.6, path: ["g NaOH", "mol NaOH", "L NaOH"],
    },
    {
      level: "Keep going", question: "How many mol of NaNO₃ can you make from 0.265 L of 0.745 M Na₂SO₄?",
      equation: "Ba(NO₃)₂ + Na₂SO₄ → BaSO₄ + 2 NaNO₃",
      molarity: { "Na₂SO₄": 0.745 }, given: 0.265, path: ["L Na₂SO₄", "mol Na₂SO₄", "mol NaNO₃"],
    },
    {
      level: "Challenge", question: "How many g of AgCl can you make from 0.385 L of 0.525 M AgNO₃?",
      equation: "2 AgNO₃ + CaCl₂ → 2 AgCl + Ca(NO₃)₂",
      molarity: { "AgNO₃": 0.525 }, given: 0.385, path: ["L AgNO₃", "mol AgNO₃", "mol AgCl", "g AgCl"],
    },
    {
      level: "Challenge", question: "How many L of 1.35 M NaOH do you need to react with 0.245 L of 0.915 M H₂SO₄?",
      equation: "H₂SO₄ + 2 NaOH → Na₂SO₄ + 2 H₂O",
      molarity: { "H₂SO₄": 0.915, NaOH: 1.35 }, given: 0.245, path: ["L H₂SO₄", "mol H₂SO₄", "mol NaOH", "L NaOH"],
    },
  ],
};
