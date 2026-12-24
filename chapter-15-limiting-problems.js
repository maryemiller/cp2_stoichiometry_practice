/*
  Chapter 15 limiting reactant problems, like the one on the class cheat sheet.
  Each reactant is [chemical, liters, molarity]. limiting.js works out everything else.
  everyStep: true asks every small question.
*/
const PROBLEMS = {
  guided: [
    {
      level: "Warm up", everyStep: true, equation: "2 AgNO₃ + K₂CrO₄ → Ag₂CrO₄ + 2 KNO₃",
      reactants: [["AgNO₃", 0.245, 0.475], ["K₂CrO₄", 0.535, 0.165]], product: "Ag₂CrO₄",
    },
    {
      level: "Keep going", equation: "Pb(NO₃)₂ + 2 KI → PbI₂ + 2 KNO₃",
      reactants: [["Pb(NO₃)₂", 0.185, 0.425], ["KI", 0.415, 0.345]], product: "PbI₂",
    },
    {
      level: "Challenge", equation: "Ba(NO₃)₂ + Na₂SO₄ → BaSO₄ + 2 NaNO₃",
      reactants: [["Ba(NO₃)₂", 0.315, 0.285], ["Na₂SO₄", 0.225, 0.365]], product: "BaSO₄",
    },
  ],
  independent: [
    {
      level: "Warm up", equation: "2 AgNO₃ + CaCl₂ → 2 AgCl + Ca(NO₃)₂",
      reactants: [["AgNO₃", 0.355, 0.415], ["CaCl₂", 0.165, 0.525]], product: "AgCl",
    },
    {
      level: "Keep going", equation: "CuCl₂ + 2 NaOH → Cu(OH)₂ + 2 NaCl",
      reactants: [["CuCl₂", 0.285, 0.515], ["NaOH", 0.425, 0.635]], product: "Cu(OH)₂",
    },
    {
      level: "Challenge", equation: "3 CaCl₂ + 2 Na₃PO₄ → Ca₃(PO₄)₂ + 6 NaCl",
      reactants: [["CaCl₂", 0.365, 0.485], ["Na₃PO₄", 0.255, 0.435]], product: "Ca₃(PO₄)₂",
    },
  ],
}[document.body.dataset.set];
