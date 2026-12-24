/*
  Chapter 10 practice problems, easiest first. Each page picks its set with data-set.

  story   The first sentence. It holds the conversion factor.
  ask     The question.
  energy  [moles, amount of energy, "kJ" or "J", "released" or "absorbed"] from the story.
          enthalpy.js makes released energy negative.
  given   The number in the question, a decimal with 3 or 4 significant figures.
  path    The units in order, following the Chapter 10 map: cal, J or kJ, mol, g.
  mass    The molar mass, from the periodic table rounded to two decimals.
*/
const SETS = {
  guided: [
    {
      level: "Warm up", chemical: "CH₄", mass: 16.05,
      story: "When 1 mol of CH₄ burns, 890 kJ is released.",
      ask: "How many kJ are released when 2.45 mol of CH₄ burns?",
      energy: [1, 890, "kJ", "released"], given: 2.45, path: ["mol", "kJ"],
    },
    {
      level: "Warm up", chemical: "CaCO₃", mass: 100.09,
      story: "When 1 mol of CaCO₃ breaks down, 178 kJ is absorbed.",
      ask: "How many kJ are absorbed when 3.26 mol of CaCO₃ breaks down?",
      energy: [1, 178, "kJ", "absorbed"], given: 3.26, path: ["mol", "kJ"],
    },
    {
      level: "Keep going", chemical: "Mg", mass: 24.31,
      story: "When 2 mol of Mg burns, 1204 kJ is released.",
      ask: "How many kJ are released when 36.5 g of Mg burns?",
      energy: [2, 1204, "kJ", "released"], given: 36.5, path: ["g", "mol", "kJ"],
    },
    {
      level: "Keep going", chemical: "H₂O", mass: 18.02,
      story: "When 1 mol of H₂O melts, 6010 J is absorbed.",
      ask: "How many J are absorbed when 28.4 g of H₂O melts?",
      energy: [1, 6010, "J", "absorbed"], given: 28.4, path: ["g", "mol", "J"],
    },
    {
      level: "Challenge", chemical: "C₃H₈", mass: 44.11,
      story: "When 1 mol of C₃H₈ burns, 2220 kJ is released.",
      ask: "How many g of C₃H₈ burn when 675.5 kJ is released?",
      energy: [1, 2220, "kJ", "released"], given: 675.5, path: ["kJ", "mol", "g"],
    },
    {
      level: "Challenge", chemical: "NaOH", mass: 40,
      story: "When 1 mol of NaOH dissolves, 44500 J is released.",
      ask: "How many cal are released when 6.75 g of NaOH dissolves?",
      energy: [1, 44500, "J", "released"], given: 6.75, path: ["g", "mol", "J", "cal"],
    },
  ],
  independent: [
    {
      level: "Warm up", chemical: "H₂", mass: 2.02,
      story: "When 2 mol of H₂ burns, 572 kJ is released.",
      ask: "How many kJ are released when 4.15 mol of H₂ burns?",
      energy: [2, 572, "kJ", "released"], given: 4.15, path: ["mol", "kJ"],
    },
    {
      level: "Warm up", chemical: "H₂O", mass: 18.02,
      story: "When 1 mol of H₂O boils, 40.7 kJ is absorbed.",
      ask: "How many kJ are absorbed when 2.38 mol of H₂O boils?",
      energy: [1, 40.7, "kJ", "absorbed"], given: 2.38, path: ["mol", "kJ"],
    },
    {
      level: "Keep going", chemical: "C₂H₅OH", mass: 46.08,
      story: "When 1 mol of C₂H₅OH burns, 1367 kJ is released.",
      ask: "How many kJ are released when 15.8 g of C₂H₅OH burns?",
      energy: [1, 1367, "kJ", "released"], given: 15.8, path: ["g", "mol", "kJ"],
    },
    {
      level: "Keep going", chemical: "NH₄NO₃", mass: 80.06,
      story: "When 1 mol of NH₄NO₃ dissolves, 25700 J is absorbed.",
      ask: "How many J are absorbed when 12.35 g of NH₄NO₃ dissolves?",
      energy: [1, 25700, "J", "absorbed"], given: 12.35, path: ["g", "mol", "J"],
    },
    {
      level: "Challenge", chemical: "Al", mass: 26.98,
      story: "When 2 mol of Al reacts with Fe₂O₃, 852 kJ is released.",
      ask: "How many g of Al react when 318.5 kJ is released?",
      energy: [2, 852, "kJ", "released"], given: 318.5, path: ["kJ", "mol", "g"],
    },
    {
      level: "Challenge", chemical: "NaCl", mass: 58.44,
      story: "When 1 mol of NaCl dissolves, 3880 J is absorbed.",
      ask: "How many g of NaCl dissolve when 142.5 cal is absorbed?",
      energy: [1, 3880, "J", "absorbed"], given: 142.5, path: ["cal", "J", "mol", "g"],
    },
  ],
};
