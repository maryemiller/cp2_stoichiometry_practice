/*
  Chapter 5 naming problems. Each page picks its set with data-set.

  give       What students see: "formula" (they find the name) or "name" (they find the formula).
  what       The compound, the way compounds.js takes it:
               Type 1 and acids   ["Ca", "Br"]
               Ammonium           ["NH₄", "Cl"]          acts like Type 1
               Type 2             ["Fe", "Cl", 2]        the charge of the metal
               Type 3             ["N", "O", [2, 4]]     how many of each
             The name, the formula and the hints are worked out.
*/
const SETS = {
  "type-1-guided": [
    { level: "Warm up", give: "formula", what: ["Ca", "Br"] },
    { level: "Warm up", give: "name", what: ["Li", "N"] },
    { level: "Keep going", give: "formula", what: ["Sr", "ClO₃"] },
    { level: "Keep going", give: "name", what: ["Ca", "O"] },
    { level: "Keep going", give: "name", what: ["Zn", "C₂H₃O₂"] },
    { level: "Challenge", give: "formula", what: ["K", "SO₃"] },
    { level: "Challenge", give: "name", what: ["Al", "SO₄"] },
    { level: "Ammonium", give: "formula", what: ["NH₄", "Cl"] },
    { level: "Ammonium", give: "name", what: ["NH₄", "S"] },
  ],
  "type-1-independent": [
    { level: "Warm up", give: "formula", what: ["Mg", "F"] },
    { level: "Warm up", give: "name", what: ["K", "S"] },
    { level: "Keep going", give: "formula", what: ["Ag", "I"] },
    { level: "Keep going", give: "name", what: ["Ba", "P"] },
    { level: "Keep going", give: "formula", what: ["Na", "PO₄"] },
    { level: "Keep going", give: "name", what: ["Mg", "OH"] },
    { level: "Challenge", give: "formula", what: ["Al", "NO₂"] },
    { level: "Challenge", give: "name", what: ["Ca", "PO₄"] },
    { level: "Ammonium", give: "formula", what: ["NH₄", "NO₃"] },
    { level: "Ammonium", give: "name", what: ["NH₄", "PO₄"] },
  ],
  "type-2-guided": [
    { level: "Warm up", give: "formula", what: ["Fe", "Cl", 2] },
    { level: "Warm up", give: "name", what: ["Cu", "O", 1] },
    { level: "Keep going", give: "formula", what: ["Cr", "O", 3] },
    { level: "Keep going", give: "name", what: ["Sn", "O", 4] },
    { level: "Keep going", give: "formula", what: ["Pb", "NO₃", 2] },
    { level: "Challenge", give: "name", what: ["Co", "PO₄", 2] },
    { level: "Challenge", give: "formula", what: ["Fe", "SO₄", 3] },
  ],
  "type-2-independent": [
    { level: "Warm up", give: "formula", what: ["Cu", "Br", 2] },
    { level: "Warm up", give: "name", what: ["Fe", "F", 3] },
    { level: "Keep going", give: "formula", what: ["Ni", "N", 2] },
    { level: "Keep going", give: "name", what: ["Ti", "O", 4] },
    { level: "Keep going", give: "formula", what: ["Cu", "SO₄", 2] },
    { level: "Keep going", give: "name", what: ["Pb", "OH", 2] },
    { level: "Challenge", give: "formula", what: ["Sn", "CrO₄", 4] },
    { level: "Challenge", give: "name", what: ["Cr", "CO₃", 3] },
  ],
  "type-3-guided": [
    { level: "Warm up", give: "formula", what: ["C", "O", [1, 2]] },
    { level: "Warm up", give: "name", what: ["P", "Cl", [1, 5]] },
    { level: "Keep going", give: "formula", what: ["C", "O", [1, 1]] },
    { level: "Keep going", give: "name", what: ["N", "O", [2, 3]] },
    { level: "Challenge", give: "formula", what: ["N", "O", [2, 4]] },
    { level: "Challenge", give: "name", what: ["N", "F", [2, 4]] },
  ],
  "type-3-independent": [
    { level: "Warm up", give: "formula", what: ["S", "F", [1, 6]] },
    { level: "Warm up", give: "name", what: ["C", "Cl", [1, 4]] },
    { level: "Keep going", give: "formula", what: ["P", "Br", [1, 3]] },
    { level: "Keep going", give: "name", what: ["S", "O", [1, 3]] },
    { level: "Keep going", give: "formula", what: ["N", "O", [2, 1]] },
    { level: "Keep going", give: "name", what: ["P", "O", [2, 5]] },
    { level: "Challenge", give: "formula", what: ["Cl", "O", [2, 7]] },
    { level: "Challenge", give: "name", what: ["S", "Cl", [2, 2]] },
  ],
  "acids-guided": [
    { level: "Warm up", give: "formula", what: ["H", "F"] },
    { level: "Warm up", give: "name", what: ["H", "Br"] },
    { level: "Keep going", give: "formula", what: ["H", "S"] },
    { level: "Keep going", give: "name", what: ["H", "N"] },
    { level: "Challenge", give: "formula", what: ["H", "P"] },
  ],
  "acids-independent": [
    { level: "Warm up", give: "formula", what: ["H", "I"] },
    { level: "Warm up", give: "name", what: ["H", "Cl"] },
    { level: "Keep going", give: "formula", what: ["H", "N"] },
    { level: "Keep going", give: "name", what: ["H", "S"] },
    { level: "Challenge", give: "formula", what: ["H", "Se"] },
    { level: "Challenge", give: "name", what: ["H", "P"] },
  ],
  "mixed-independent": [
    { level: "Warm up", give: "formula", what: ["Na", "S"] },
    { level: "Warm up", give: "formula", what: ["S", "O", [1, 2]] },
    { level: "Warm up", give: "name", what: ["H", "F"] },
    { level: "Keep going", give: "formula", what: ["Fe", "O", 3] },
    { level: "Keep going", give: "name", what: ["Mg", "N"] },
    { level: "Keep going", give: "name", what: ["N", "Cl", [1, 3]] },
    { level: "Keep going", give: "name", what: ["Cu", "NO₃", 2] },
    { level: "Keep going", give: "formula", what: ["H", "Br"] },
    { level: "Challenge", give: "formula", what: ["Ca", "OH"] },
    { level: "Challenge", give: "name", what: ["Pb", "S", 4] },
    { level: "Challenge", give: "formula", what: ["P", "S", [4, 3]] },
    { level: "Challenge", give: "name", what: ["Al", "CO₃"] },
    { level: "Challenge", give: "formula", what: ["NH₄", "CO₃"] },
    { level: "Challenge", give: "name", what: ["NH₄", "Br"] },
  ],
};
