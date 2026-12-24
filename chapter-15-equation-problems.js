/*
  Chapter 15 equation problems, easiest first. Each page picks its set with data-set.

  kind   "Mass Percent", "Molarity", "Molality", "Dilution", "Boiling" or "Freezing".
  Concentration: solute, then grams or mol of solute, then solvent (g), liters of solution or kilograms of solvent.
                 Grams become mol for molarity and molality. Students pick the equation, except in warm ups.
  Dilution:      M and V are [beginning, new], with undefined for the unknown. volume is the unit for V.
  Boiling and freezing: pieces is i, the number of particles. isNonmetals is for 2+ nonmetals, where i = 1.
*/
const SETS = {
  "concentration-guided": [
    {
      level: "Warm up", kind: "Mass Percent", solute: "NaCl", grams: 25.5, solvent: 174.5,
      question: "A chemist creates a salt solution by dissolving 25.5 g of NaCl into 174.5 g of water. What is the mass percent of the solution?",
    },
    {
      level: "Warm up", kind: "Molarity", solute: "KOH", mol: 0.645, liters: 2.55,
      question: "A student dissolves 0.645 mol of KOH into enough water to create 2.55 L of solution. What is the molarity of the solution?",
    },
    {
      level: "Warm up", kind: "Molality", solute: "C₆H₁₂O₆", mol: 0.475, kilograms: 0.855,
      question: "A solution is prepared by dissolving 0.475 mol of C₆H₁₂O₆ into 0.855 kg of water. What is the molality of the solution?",
    },
    {
      level: "Keep going", kind: "Mass Percent", solute: "C₁₂H₂₂O₁₁", grams: 18.5, solvent: 236.5,
      question: "A cook dissolves 18.5 g of sugar (C₁₂H₂₂O₁₁) into 236.5 g of water. What is the mass percent of the solution?",
    },
    {
      level: "Keep going", kind: "Molarity", solute: "KOH", grams: 36.5, liters: 2.45,
      question: "A student dissolves 36.5 g of KOH into enough water to create 2.45 L of solution. What is the molarity of the solution?",
    },
    {
      level: "Keep going", kind: "Molality", solute: "C₆H₁₂O₆", grams: 40.5, kilograms: 0.525,
      question: "A solution is prepared by dissolving 40.5 g of C₆H₁₂O₆ into 0.525 kg of water. What is the molality of the solution?",
    },
    {
      level: "Challenge", kind: "Molality", solute: "NaNO₃", grams: 62.5, kilograms: 0.755,
      question: "A solution is prepared by dissolving 62.5 g of NaNO₃ into 0.755 kg of water. What is the molality of the solution?",
    },
    {
      level: "Challenge", kind: "Molarity", solute: "CaCl₂", grams: 85.5, liters: 1.65,
      question: "A student dissolves 85.5 g of CaCl₂ into enough water to create 1.65 L of solution. What is the molarity of the solution?",
    },
  ],
  "concentration-independent": [
    {
      level: "Warm up", kind: "Mass Percent", solute: "KCl", grams: 32.5, solvent: 187.5,
      question: "A chemist creates a solution by dissolving 32.5 g of KCl into 187.5 g of water. What is the mass percent of the solution?",
    },
    {
      level: "Warm up", kind: "Molarity", solute: "HCl", mol: 1.35, liters: 0.755,
      question: "A solution has 1.35 mol of HCl in 0.755 L of solution. What is the molarity of the solution?",
    },
    {
      level: "Keep going", kind: "Molality", solute: "NaCl", grams: 45.5, kilograms: 0.625,
      question: "A solution is prepared by dissolving 45.5 g of NaCl into 0.625 kg of water. What is the molality of the solution?",
    },
    {
      level: "Keep going", kind: "Molarity", solute: "NaOH", grams: 28.5, liters: 1.25,
      question: "A student dissolves 28.5 g of NaOH into enough water to create 1.25 L of solution. What is the molarity of the solution?",
    },
    {
      level: "Challenge", kind: "Molality", solute: "C₁₂H₂₂O₁₁", grams: 125.5, kilograms: 0.455,
      question: "A solution is prepared by dissolving 125.5 g of C₁₂H₂₂O₁₁ into 0.455 kg of water. What is the molality of the solution?",
    },
    {
      level: "Challenge", kind: "Molarity", solute: "Ca(NO₃)₂", grams: 75.5, liters: 0.855,
      question: "A student dissolves 75.5 g of Ca(NO₃)₂ into enough water to create 0.855 L of solution. What is the molarity of the solution?",
    },
  ],
  "dilution-guided": [
    {
      level: "Warm up", kind: "Dilution", volume: "mL", M: [3.15, 1.25], V: [225.5, undefined],
      question: "A laboratory has 225.5 mL of a 3.15 M HCl solution. What will be the final volume of the solution to make a 1.25 M solution?",
    },
    {
      level: "Warm up", kind: "Dilution", volume: "mL", M: [6.15, undefined], V: [75.5, 255.5],
      question: "A student has 75.5 mL of a 6.15 M HNO₃ solution. Water is added until the volume is 255.5 mL. What is the new molarity?",
    },
    {
      level: "Keep going", kind: "Dilution", volume: "L", M: [4.25, 1.15], V: [0.355, undefined],
      question: "A laboratory has 0.355 L of a 4.25 M NaOH solution. What will be the final volume of the solution to make a 1.15 M solution?",
    },
    {
      level: "Keep going", kind: "Dilution", volume: "mL", M: [2.75, undefined], V: [85.5, 195.5],
      question: "Water is added to 85.5 mL of a 2.75 M KNO₃ solution until the volume is 195.5 mL. What is the new molarity?",
    },
    {
      level: "Challenge", kind: "Dilution", volume: "mL", M: [12.1, 1.55], V: [undefined, 500.5],
      question: "How many mL of a 12.1 M HCl solution do you need to make 500.5 mL of a 1.55 M solution?",
    },
    {
      level: "Challenge", kind: "Dilution", volume: "mL", M: [undefined, 0.855], V: [45.5, 325.5],
      question: "Water is added to 45.5 mL of a NaOH solution until the volume is 325.5 mL. The new molarity is 0.855 M. What was the molarity at the beginning?",
    },
  ],
  "dilution-independent": [
    {
      level: "Warm up", kind: "Dilution", volume: "mL", M: [2.85, 0.755], V: [125.5, undefined],
      question: "A laboratory has 125.5 mL of a 2.85 M NaCl solution. What will be the final volume of the solution to make a 0.755 M solution?",
    },
    {
      level: "Warm up", kind: "Dilution", volume: "L", M: [5.55, undefined], V: [0.215, 0.945],
      question: "A student has 0.215 L of a 5.55 M HCl solution. Water is added until the volume is 0.945 L. What is the new molarity?",
    },
    {
      level: "Keep going", kind: "Dilution", volume: "mL", M: [8.45, 2.35], V: [64.5, undefined],
      question: "A laboratory has 64.5 mL of an 8.45 M HNO₃ solution. What will be the final volume of the solution to make a 2.35 M solution?",
    },
    {
      level: "Keep going", kind: "Dilution", volume: "mL", M: [1.95, undefined], V: [155.5, 415.5],
      question: "Water is added to 155.5 mL of a 1.95 M KCl solution until the volume is 415.5 mL. What is the new molarity?",
    },
    {
      level: "Challenge", kind: "Dilution", volume: "L", M: [6.25, 1.35], V: [undefined, 2.55],
      question: "How many L of a 6.25 M NaOH solution do you need to make 2.55 L of a 1.35 M solution?",
    },
    {
      level: "Challenge", kind: "Dilution", volume: "mL", M: [undefined, 1.45], V: [95.5, 285.5],
      question: "Water is added to 95.5 mL of an HCl solution until the volume is 285.5 mL. The new molarity is 1.45 M. What was the molarity at the beginning?",
    },
  ],
  "points-guided": [
    {
      level: "Warm up", kind: "Boiling", solute: "NaCl", pieces: 2, molality: 1.25,
      question: "A solution of NaCl in water has a concentration of 1.25 m. What is the new boiling point for this solution?",
    },
    {
      level: "Warm up", kind: "Freezing", solute: "C₆H₁₂O₆", pieces: 1, isNonmetals: true, molality: 1.45,
      question: "A solution of C₆H₁₂O₆ in water has a concentration of 1.45 m. What is the new freezing point for this solution?",
    },
    {
      level: "Keep going", kind: "Boiling", solute: "AlCl₃", pieces: 4, molality: 2.85,
      question: "A solution of AlCl₃ in water has a concentration of 2.85 m. What is the new boiling point for this solution?",
    },
    {
      level: "Keep going", kind: "Freezing", solute: "CaCl₂", pieces: 3, molality: 2.65,
      question: "A solution of CaCl₂ in water has a concentration of 2.65 m. What is the new freezing point for this solution?",
    },
    {
      level: "Challenge", kind: "Freezing", solute: "Na₂SO₄", pieces: 3, molality: 1.15,
      question: "A solution of Na₂SO₄ in water has a concentration of 1.15 m. What is the new freezing point for this solution?",
    },
    {
      level: "Challenge", kind: "Boiling", solute: "Al(NO₃)₃", pieces: 4, molality: 1.85,
      question: "A solution of Al(NO₃)₃ in water has a concentration of 1.85 m. What is the new boiling point for this solution?",
    },
  ],
  "points-independent": [
    {
      level: "Warm up", kind: "Freezing", solute: "KCl", pieces: 2, molality: 1.75,
      question: "A solution of KCl in water has a concentration of 1.75 m. What is the new freezing point for this solution?",
    },
    {
      level: "Warm up", kind: "Boiling", solute: "MgCl₂", pieces: 3, molality: 2.35,
      question: "A solution of MgCl₂ in water has a concentration of 2.35 m. What is the new boiling point for this solution?",
    },
    {
      level: "Keep going", kind: "Boiling", solute: "C₁₂H₂₂O₁₁", pieces: 1, isNonmetals: true, molality: 2.55,
      question: "A solution of C₁₂H₂₂O₁₁ in water has a concentration of 2.55 m. What is the new boiling point for this solution?",
    },
    {
      level: "Keep going", kind: "Freezing", solute: "AlCl₃", pieces: 4, molality: 1.35,
      question: "A solution of AlCl₃ in water has a concentration of 1.35 m. What is the new freezing point for this solution?",
    },
    {
      level: "Challenge", kind: "Boiling", solute: "K₂CO₃", pieces: 3, molality: 2.15,
      question: "A solution of K₂CO₃ in water has a concentration of 2.15 m. What is the new boiling point for this solution?",
    },
    {
      level: "Challenge", kind: "Freezing", solute: "Ca(NO₃)₂", pieces: 3, molality: 2.25,
      question: "A solution of Ca(NO₃)₂ in water has a concentration of 2.25 m. What is the new freezing point for this solution?",
    },
  ],
};
