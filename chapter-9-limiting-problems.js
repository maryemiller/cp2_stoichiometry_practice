/*
  Chapter 9 limiting reactant guided practice, easiest first.

  equation   The balanced equation. The coefficients are read from here.
  reactants  Each reactant with its grams, in the order they are worked.
  product    The product to find.
  everyStep  true asks every small question. Without it, students fill in the fraction bars.
  Givens are decimals with 3 or 4 significant figures, like the ones in class.
  limiting.js works out the pathways, molar masses and answers.
*/
const PROBLEMS = [
  {
    level: "Warm up",
    everyStep: true,
    equation: "2 Mg + O₂ → 2 MgO",
    reactants: [["Mg", 12.35], ["O₂", 10.42]],
    product: "MgO",
  },
  {
    level: "Keep going",
    equation: "N₂ + 3 H₂ → 2 NH₃",
    reactants: [["N₂", 25.4], ["H₂", 4.86]],
    product: "NH₃",
  },
  {
    level: "Keep going",
    equation: "2 Na + Cl₂ → 2 NaCl",
    reactants: [["Na", 18.64], ["Cl₂", 24.75]],
    product: "NaCl",
  },
];
