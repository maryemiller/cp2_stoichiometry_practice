/*
  Chapter 9 independent practice problems, easiest first.
  These use the same format as chapter-9-problems.js, plus molarMasses: every chemical
  in the problem, so the list does not give away which ones are needed.
*/
const PROBLEMS = [
  {
    level: "Warm up",
    question: "How many g are in 3.27 mol of CO₂?",
    given: 3.27,
    path: [["mol", "CO₂"], ["g", "CO₂"]],
    bars: [{ use: "mass", top: 44.01, bottom: 1 }],
    molarMasses: { "CO₂": 44.01 },
  },
  {
    level: "Warm up",
    question: "How many mol of NH₃ can you make from 4.16 mol of N₂?",
    equation: "N₂ + 3 H₂ → 2 NH₃",
    given: 4.16,
    path: [["mol", "N₂"], ["mol", "NH₃"]],
    bars: [{ use: "ratio", top: 2, bottom: 1 }],
    molarMasses: { "N₂": 28.02, "H₂": 2.02, "NH₃": 17.04 },
  },
  {
    level: "Keep going",
    question: "How many mol of Al₂O₃ can you make from 53.96 g of Al?",
    equation: "4 Al + 3 O₂ → 2 Al₂O₃",
    given: 53.96,
    path: [["g", "Al"], ["mol", "Al"], ["mol", "Al₂O₃"]],
    bars: [
      { use: "mass", top: 1, bottom: 26.98 },
      { use: "ratio", top: 2, bottom: 4 },
    ],
    molarMasses: { "Al": 26.98, "O₂": 32, "Al₂O₃": 101.96 },
  },
  {
    level: "Keep going",
    question: "How many g of O₂ can you make from 3.82 mol of KClO₃?",
    equation: "2 KClO₃ → 2 KCl + 3 O₂",
    given: 3.82,
    path: [["mol", "KClO₃"], ["mol", "O₂"], ["g", "O₂"]],
    bars: [
      { use: "ratio", top: 3, bottom: 2 },
      { use: "mass", top: 32, bottom: 1 },
    ],
    molarMasses: { "KClO₃": 122.55, "KCl": 74.55, "O₂": 32 },
  },
  {
    level: "Challenge",
    question: "How many mc of O₂ do you need to react with 2.64 mol of CH₄?",
    equation: "CH₄ + 2 O₂ → CO₂ + 2 H₂O",
    given: 2.64,
    path: [["mol", "CH₄"], ["mol", "O₂"], ["mc", "O₂"]],
    bars: [
      { use: "ratio", top: 2, bottom: 1 },
      { use: "avogadro", top: 6.02e23, bottom: 1 },
    ],
    molarMasses: { "CH₄": 16.05, "O₂": 32, "CO₂": 44.01, "H₂O": 18.02 },
  },
  {
    level: "Challenge",
    question: "How many g of MgO can you make from 58.46 g of O₂?",
    equation: "2 Mg + O₂ → 2 MgO",
    given: 58.46,
    path: [["g", "O₂"], ["mol", "O₂"], ["mol", "MgO"], ["g", "MgO"]],
    bars: [
      { use: "mass", top: 1, bottom: 32 },
      { use: "ratio", top: 2, bottom: 1 },
      { use: "mass", top: 40.31, bottom: 1 },
    ],
    molarMasses: { "Mg": 24.31, "O₂": 32, "MgO": 40.31 },
  },
];
