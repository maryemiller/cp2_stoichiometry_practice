/*
  Chapter 14 intermolecular forces and types of solids. Each page picks its set with data-set.

  force  Give the formula. It has to be in MOLECULES in lewis.js, or in MOLECULES or CHAINS in forces.js.
  rank   Give 3 formulas: 1 with LDF, 1 with DDI and 1 with H-B, in any order.
  solid  Give the formula.
  table  Give 4 formulas for 1 table (independent solids).
  Every answer is worked out from the flowcharts.
*/
const force = (level, formula) => ({ level, formula });
const solid = force;
const rank = (level, ...formulas) => ({ level, rank: formulas });
const table = (level, ...formulas) => ({ level, formulas });

const SETS = {
  "forces-guided": [
    force("Warm up", "CF₄"),
    force("Warm up", "PCl₃"),
    force("Keep going", "HF"),
    force("Keep going", "C₂H₆"),
    force("Keep going", "CH₃OH"),
    force("Challenge", "CH₂O"),
    rank("Challenge", "HCl", "H₂O₂", "O₂"),
    rank("Challenge", "CH₃OH", "C₂H₆", "CH₃Cl"),
  ],
  "forces-independent": [
    force("Warm up", "I₂"),
    force("Warm up", "H₂S"),
    force("Warm up", "CH₃NH₂"),
    force("Keep going", "CO₂"),
    force("Keep going", "CHCl₃"),
    force("Keep going", "NH₂Cl"),
    force("Keep going", "C₃H₈"),
    force("Challenge", "CHF₃"),
    force("Challenge", "SO₃"),
    force("Challenge", "CH₃OCH₃"),
    rank("Challenge", "N₂H₄", "F₂", "PH₃"),
    rank("Challenge", "CH₂F₂", "C₂H₅OH", "CF₄"),
  ],
  "solids-guided": [
    solid("Warm up", "Al"),
    solid("Warm up", "KBr"),
    solid("Keep going", "Si"),
    solid("Keep going", "SO₂"),
    solid("Keep going", "O₂"),
    solid("Keep going", "MgCl₂"),
    solid("Challenge", "NH₃"),
    solid("Challenge", "CaCO₃"),
  ],
  "solids-independent": [
    table("Warm up", "Zn", "MgO", "PCl₃", "Si"),
    table("Keep going", "I₂", "CaF₂", "Au", "N₂O₅"),
    table("Keep going", "Fe₂O₃", "S₈", "NH₃", "Ti"),
    table("Challenge", "KNO₃", "O₂", "C₆H₁₂O₆", "Na"),
  ],
};
