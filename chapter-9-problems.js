/*
  Chapter 9 practice problems, easiest first.

  path    The units in order, from the given to the answer.
  given   The number that goes with the first unit.
  bars    One entry for each fraction bar after the given:
            use     "mass" (molar mass), "ratio" (equation) or "avogadro"
            top     the number that goes with the next unit in the path
            bottom  the number that goes with the unit that zigzags down
  Givens are decimals with 3 or 4 significant figures, like the ones in class.
  Molar masses use the periodic table rounded to two decimals.
*/
const PROBLEMS = [
  {
    level: "Warm up",
    question: "How many g are in 2.45 mol of H₂O?",
    given: 2.45,
    path: [["mol", "H₂O"], ["g", "H₂O"]],
    bars: [{ use: "mass", top: 18.02, bottom: 1 }],
  },
  {
    level: "Warm up",
    question: "How many mol of H₂O can you make from 3.28 mol of O₂?",
    equation: "2 H₂ + O₂ → 2 H₂O",
    given: 3.28,
    path: [["mol", "O₂"], ["mol", "H₂O"]],
    bars: [{ use: "ratio", top: 2, bottom: 1 }],
  },
  {
    level: "Keep going",
    question: "How many mol of MgO can you make from 48.62 g of Mg?",
    equation: "2 Mg + O₂ → 2 MgO",
    given: 48.62,
    path: [["g", "Mg"], ["mol", "Mg"], ["mol", "MgO"]],
    bars: [
      { use: "mass", top: 1, bottom: 24.31 },
      { use: "ratio", top: 2, bottom: 2 },
    ],
  },
  {
    level: "Keep going",
    question: "How many g of NH₃ can you make from 5.64 mol of H₂?",
    equation: "N₂ + 3 H₂ → 2 NH₃",
    given: 5.64,
    path: [["mol", "H₂"], ["mol", "NH₃"], ["g", "NH₃"]],
    bars: [
      { use: "ratio", top: 2, bottom: 3 },
      { use: "mass", top: 17.04, bottom: 1 },
    ],
  },
  {
    level: "Challenge",
    question: "How many mc of Cl₂ do you need to react with 4.38 mol of Na?",
    equation: "2 Na + Cl₂ → 2 NaCl",
    given: 4.38,
    path: [["mol", "Na"], ["mol", "Cl₂"], ["mc", "Cl₂"]],
    bars: [
      { use: "ratio", top: 1, bottom: 2 },
      { use: "avogadro", top: 6.02e23, bottom: 1 },
    ],
  },
  {
    level: "Challenge",
    question: "How many g of H₂O can you make from 32.1 g of CH₄?",
    equation: "CH₄ + 2 O₂ → CO₂ + 2 H₂O",
    given: 32.1,
    path: [["g", "CH₄"], ["mol", "CH₄"], ["mol", "H₂O"], ["g", "H₂O"]],
    bars: [
      { use: "mass", top: 1, bottom: 16.05 },
      { use: "ratio", top: 2, bottom: 1 },
      { use: "mass", top: 18.02, bottom: 1 },
    ],
  },
];
