/*
  Chapter 13 practice problems, easiest first. Each page picks its set with data-set.

  given  A decimal with 3 or 4 significant figures.
  path   The units in order, following the Chapter 13 map: L, mol, g. All gases are at STP.
  moles.js finds the molar masses and coefficients, and uses 22.4 L = 1 mol.
*/
const SETS = {
  guided: [
    { level: "Warm up", question: "How many L are in 2.65 mol of O₂ at STP?", given: 2.65, path: ["mol O₂", "L O₂"] },
    { level: "Warm up", question: "How many mol are in 38.5 L of CO₂ at STP?", given: 38.5, path: ["L CO₂", "mol CO₂"] },
    {
      level: "Keep going", question: "How many mol of NH₃ can you make from 15.7 L of H₂ at STP?",
      equation: "N₂ + 3 H₂ → 2 NH₃", given: 15.7, path: ["L H₂", "mol H₂", "mol NH₃"],
    },
    {
      level: "Keep going", question: "How many L of O₂ can you make from 3.42 mol of KClO₃ at STP?",
      equation: "2 KClO₃ → 2 KCl + 3 O₂", given: 3.42, path: ["mol KClO₃", "mol O₂", "L O₂"],
    },
    {
      level: "Challenge", question: "How many g of MgO can you make from 18.6 L of O₂ at STP?",
      equation: "2 Mg + O₂ → 2 MgO", given: 18.6, path: ["L O₂", "mol O₂", "mol MgO", "g MgO"],
    },
    {
      level: "Challenge", question: "How many L of H₂ can you make from 14.3 g of Al at STP?",
      equation: "2 Al + 6 HCl → 2 AlCl₃ + 3 H₂", given: 14.3, path: ["g Al", "mol Al", "mol H₂", "L H₂"],
    },
  ],
  independent: [
    { level: "Warm up", question: "How many L are in 4.28 mol of N₂ at STP?", given: 4.28, path: ["mol N₂", "L N₂"] },
    { level: "Warm up", question: "How many mol are in 52.4 L of NH₃ at STP?", given: 52.4, path: ["L NH₃", "mol NH₃"] },
    { level: "Keep going", question: "How many L are in 36.8 g of CO₂ at STP?", given: 36.8, path: ["g CO₂", "mol CO₂", "L CO₂"] },
    {
      level: "Keep going", question: "How many mol of H₂O can you make from 47.5 L of O₂ at STP?",
      equation: "2 H₂ + O₂ → 2 H₂O", given: 47.5, path: ["L O₂", "mol O₂", "mol H₂O"],
    },
    {
      level: "Challenge", question: "How many g of H₂O can you make from 28.3 L of CH₄ at STP?",
      equation: "CH₄ + 2 O₂ → CO₂ + 2 H₂O", given: 28.3, path: ["L CH₄", "mol CH₄", "mol H₂O", "g H₂O"],
    },
    {
      level: "Challenge", question: "How many L of O₂ can you make from 45.8 g of H₂O₂ at STP?",
      equation: "2 H₂O₂ → 2 H₂O + O₂", given: 45.8, path: ["g H₂O₂", "mol H₂O₂", "mol O₂", "L O₂"],
    },
  ],
};
