/*
  Chapter 6 balancing problems. Each page picks its set with data-set.

  equation   Not balanced. balancing.js counts the atoms.
  together   Polyatomic ions that stay together on both sides.
  answer     The balanced coefficients, in order. All 1s when it is balanced already.
  steps      Guided only: [what to balance, where the coefficient goes, coefficient], in order.
             "double" means double everything, because O came out odd.
  products   Combustion, and problems where students predict the products.
             wrong: [products, hint] pairs.
  phases     Double displacement: s or aq for each formula, in order.
  rules      The solubility rule for each formula, in order.
  metals     Single displacement: [the metal that is alone, the one in the compound].
             The higher one on the activity series decides if there is a reaction.
  student    Guided only: another student's coefficients. They are balanced but not simplified.
             The page checks their work, so there are no steps.
  everyStep  Guided only: asks for every count one at a time.
*/
const BURN = { right: "CO₂ + H₂O" };

const SETS = {
  /* ---------- Basic balancing ---------- */
  "basic-guided": [
    {
      level: "Warm up", everyStep: true, equation: "N₂ + H₂ → NH₃", answer: [1, 3, 2],
      steps: [["N", "NH₃", 2], ["H", "H₂", 3]],
    },
    {
      level: "Warm up", equation: "Mg + HCl → MgCl₂ + H₂", answer: [1, 2, 1, 1],
      steps: [["Cl", "HCl", 2]],
    },
    {
      level: "Keep going", equation: "K + O₂ → K₂O", answer: [4, 1, 2],
      steps: [["K", "K", 2], ["O", "K₂O", 2], ["K", "K", 4]],
    },
    {
      level: "Keep going", equation: "Al + Cl₂ → AlCl₃", answer: [2, 3, 2],
      steps: [["Cl", "Cl₂", 3], ["Cl", "AlCl₃", 2], ["Al", "Al", 2]],
    },
    {
      level: "Challenge", equation: "Ca(OH)₂ + HNO₃ → Ca(NO₃)₂ + H₂O", together: ["NO₃"], answer: [1, 2, 1, 2],
      steps: [["NO₃", "HNO₃", 2], ["H", "H₂O", 2]],
    },
    {
      level: "Challenge", equation: "Al(OH)₃ + H₂SO₄ → Al₂(SO₄)₃ + H₂O", together: ["SO₄"], answer: [2, 3, 1, 6],
      steps: [["Al", "Al(OH)₃", 2], ["SO₄", "H₂SO₄", 3], ["H", "H₂O", 6]],
    },
    { level: "Check the work", equation: "SO₂ + O₂ → SO₃", student: [4, 2, 4], answer: [2, 1, 2] },
  ],
  "basic-independent": [
    { level: "Warm up", equation: "Na + Cl₂ → NaCl", answer: [2, 1, 2] },
    { level: "Warm up", equation: "Zn + AgNO₃ → Ag + Zn(NO₃)₂", together: ["NO₃"], answer: [1, 2, 2, 1] },
    { level: "Keep going", equation: "Fe + O₂ → Fe₂O₃", answer: [4, 3, 2] },
    { level: "Keep going", equation: "KClO₃ → KCl + O₂", answer: [2, 2, 3] },
    { level: "Challenge", equation: "Ca(OH)₂ + H₃PO₄ → Ca₃(PO₄)₂ + H₂O", together: ["PO₄"], answer: [3, 2, 1, 6] },
    { level: "Challenge", equation: "H₂S + O₂ → SO₂ + H₂O", answer: [2, 3, 2, 2] },
  ],

  /* ---------- Combustion ---------- */
  "combustion-guided": [
    {
      level: "Warm up", equation: "CH₄ + O₂ → CO₂ + H₂O", products: BURN, answer: [1, 2, 1, 2],
      steps: [["H", "H₂O", 2], ["O", "O₂", 2]],
    },
    {
      level: "Keep going", equation: "C₃H₈ + O₂ → CO₂ + H₂O", products: BURN, answer: [1, 5, 3, 4],
      steps: [["C", "CO₂", 3], ["H", "H₂O", 4], ["O", "O₂", 5]],
    },
    {
      level: "Challenge", equation: "C₄H₁₀ + O₂ → CO₂ + H₂O", products: BURN, answer: [2, 13, 8, 10],
      steps: [["C", "CO₂", 4], ["H", "H₂O", 5], "double", ["O", "O₂", 13]],
    },
    {
      level: "Challenge", equation: "CH₄O + O₂ → CO₂ + H₂O", products: BURN, answer: [2, 3, 2, 4],
      steps: [["H", "H₂O", 2], "double", ["O", "O₂", 3]],
    },
    { level: "Check the work", equation: "C₆H₁₂ + O₂ → CO₂ + H₂O", student: [2, 18, 12, 12], answer: [1, 9, 6, 6] },
  ],
  "combustion-independent": [
    { level: "Warm up", equation: "C₂H₄ + O₂ → CO₂ + H₂O", products: BURN, answer: [1, 3, 2, 2] },
    { level: "Warm up", equation: "C₄H₈ + O₂ → CO₂ + H₂O", products: BURN, answer: [1, 6, 4, 4] },
    { level: "Keep going", equation: "C₉H₂₀ + O₂ → CO₂ + H₂O", products: BURN, answer: [1, 14, 9, 10] },
    { level: "Keep going", equation: "C₂H₂ + O₂ → CO₂ + H₂O", products: BURN, answer: [2, 5, 4, 2] },
    { level: "Challenge", equation: "C₂H₄O + O₂ → CO₂ + H₂O", products: BURN, answer: [2, 5, 4, 4] },
    { level: "Challenge", equation: "C₁₀H₂₂ + O₂ → CO₂ + H₂O", products: BURN, answer: [2, 31, 20, 22] },
  ],

  /* ---------- Double displacement ---------- */
  "double-guided": [
    {
      level: "Warm up", equation: "K₂SO₄ + Ba(NO₃)₂ → BaSO₄ + KNO₃", together: ["SO₄", "NO₃"], answer: [1, 1, 1, 2],
      phases: ["aq", "aq", "s", "aq"], rules: ["alkali", "NO₃", "SO₄", "NO₃"],
      steps: [["K", "KNO₃", 2]],
    },
    {
      level: "Keep going", equation: "NaOH + MgCl₂ → NaCl + Mg(OH)₂", together: ["OH"], answer: [2, 1, 2, 1],
      phases: ["aq", "aq", "aq", "s"], rules: ["alkali", "Cl", "alkali", "OH"],
      steps: [["OH", "NaOH", 2], ["Na", "NaCl", 2]],
    },
    {
      level: "Keep going", equation: "Pb(NO₃)₂ + KCl → PbCl₂ + KNO₃", together: ["NO₃"], answer: [1, 2, 1, 2],
      phases: ["aq", "aq", "s", "aq"], rules: ["NO₃", "alkali", "Cl", "NO₃"],
      products: {
        right: "PbCl₂ + KNO₃",
        wrong: [
          ["PbK + ClNO₃", "Pb and K are both positive. They can't be together. A positive needs a negative."],
          ["PbCl + K(NO₃)₂", "The partners are right. Now check the small numbers. Use the charges."],
          ["Pb + Cl₂ + KNO₃", "Pb and Cl make a compound together."],
        ],
        why: "Pb and K switch places. Pb is 2+ and Cl is 1−, so we need 2 Cl.",
      },
      steps: [["NO₃", "KNO₃", 2], ["K", "KCl", 2]],
    },
    {
      level: "Challenge", equation: "AgNO₃ + K₃PO₄ → Ag₃PO₄ + KNO₃", together: ["NO₃", "PO₄"], answer: [3, 1, 1, 3],
      phases: ["aq", "aq", "s", "aq"], rules: ["NO₃", "alkali", "PO₄", "NO₃"],
      steps: [["Ag", "AgNO₃", 3], ["K", "KNO₃", 3]],
    },
  ],
  "double-independent": [
    {
      level: "Warm up", equation: "K₂CO₃ + Sr(NO₃)₂ → SrCO₃ + KNO₃", together: ["CO₃", "NO₃"], answer: [1, 1, 1, 2],
      phases: ["aq", "aq", "s", "aq"], rules: ["alkali", "NO₃", "CO₃", "NO₃"],
    },
    {
      level: "Warm up", equation: "Na₂S + CuCl₂ → CuS + NaCl", answer: [1, 1, 1, 2],
      phases: ["aq", "aq", "s", "aq"], rules: ["alkali", "Cl", "S", "alkali"],
    },
    {
      level: "Keep going", equation: "AgNO₃ + CaBr₂ → AgBr + Ca(NO₃)₂", together: ["NO₃"], answer: [2, 1, 2, 1],
      phases: ["aq", "aq", "s", "aq"], rules: ["NO₃", "Br", "Br", "NO₃"],
    },
    {
      level: "Keep going", equation: "CrCl₃ + NaOH → Cr(OH)₃ + NaCl", together: ["OH"], answer: [1, 3, 1, 3],
      phases: ["aq", "aq", "s", "aq"], rules: ["Cl", "alkali", "OH", "alkali"],
    },
    {
      level: "Challenge", equation: "(NH₄)₂SO₄ + BaCl₂ → BaSO₄ + NH₄Cl", together: ["NH₄", "SO₄"], answer: [1, 1, 1, 2],
      phases: ["aq", "aq", "s", "aq"], rules: ["NH₄", "Cl", "SO₄", "NH₄"],
      products: {
        right: "BaSO₄ + NH₄Cl",
        wrong: [
          ["BaNH₄ + ClSO₄", "Ba and NH₄ are both positive. They can't be together. A positive needs a negative."],
          ["Ba₂SO₄ + NH₄Cl₂", "The partners are right. Now check the small numbers. Use the charges."],
          ["(NH₄)₂SO₄ + BaCl₂", "Those are the reactants. The positives need to switch places."],
        ],
        why: "Ba and NH₄ switch places. Ba is 2+ and SO₄ is 2−, so we need 1 of each.",
      },
    },
    {
      level: "Challenge", equation: "Ca(NO₃)₂ + K₃PO₄ → Ca₃(PO₄)₂ + KNO₃", together: ["NO₃", "PO₄"], answer: [3, 2, 1, 6],
      phases: ["aq", "aq", "s", "aq"], rules: ["NO₃", "alkali", "PO₄", "NO₃"],
    },
  ],

  /* ---------- Single displacement ---------- */
  "single-guided": [
    {
      level: "Warm up", equation: "Zn + CuCl₂ → Cu + ZnCl₂", metals: ["Zn", "Cu"], answer: [1, 1, 1, 1],
      products: {
        right: "Cu + ZnCl₂",
        wrong: [
          ["Cu + ZnCl", "The partners are right. Now check the small numbers. Use the charges."],
          ["Cl₂ + CuZn", "Cu and Zn are both metals. The metals switch places."],
          ["Zn + CuCl₂", "Those are the reactants. The metals need to switch places."],
        ],
        why: "Zn takes the place of Cu. Zn is 2+ and Cl is 1−, so we need 2 Cl.",
      },
      steps: [],
    },
    { level: "Warm up", equation: "Cu + AlCl₃ → NR", metals: ["Cu", "Al"] },
    {
      level: "Keep going", equation: "Mg + AgNO₃ → Ag + Mg(NO₃)₂", metals: ["Mg", "Ag"], together: ["NO₃"], answer: [1, 2, 2, 1],
      products: {
        right: "Ag + Mg(NO₃)₂",
        wrong: [
          ["Ag + MgNO₃", "The partners are right. Now check the small numbers. Use the charges."],
          ["NO₃ + AgMg", "Ag and Mg are both metals. The metals switch places."],
          ["Mg + AgNO₃", "Those are the reactants. The metals need to switch places."],
        ],
        why: "Mg takes the place of Ag. Mg is 2+ and NO₃ is 1−, so we need 2 NO₃.",
      },
      steps: [["NO₃", "AgNO₃", 2], ["Ag", "Ag", 2]],
    },
    {
      level: "Keep going", equation: "Ca + HCl → H₂ + CaCl₂", metals: ["Ca", "H"], answer: [1, 2, 1, 1],
      products: {
        right: "H₂ + CaCl₂",
        wrong: [
          ["H + CaCl₂", "H is diatomic. When it is alone, it comes in a pair."],
          ["H₂ + CaCl", "H₂ is right. Now check the small numbers in the compound. Use the charges."],
          ["Cl₂ + CaH₂", "Ca takes the place of H. Cl stays in the compound."],
        ],
        why: "Ca takes the place of H. H is diatomic, so it is H₂. Ca is 2+ and Cl is 1−, so we need 2 Cl.",
      },
      steps: [["Cl", "HCl", 2]],
    },
    {
      level: "Challenge", equation: "Al + Pb(NO₃)₂ → Pb + Al(NO₃)₃", metals: ["Al", "Pb"], together: ["NO₃"], answer: [2, 3, 3, 2],
      products: {
        right: "Pb + Al(NO₃)₃",
        wrong: [
          ["Pb + Al(NO₃)₂", "The partners are right. Now check the small numbers. Use the charges."],
          ["NO₃ + AlPb", "Al and Pb are both metals. The metals switch places."],
          ["Al + Pb(NO₃)₂", "Those are the reactants. The metals need to switch places."],
        ],
        why: "Al takes the place of Pb. Al is 3+ and NO₃ is 1−, so we need 3 NO₃.",
      },
      steps: [["NO₃", "Pb(NO₃)₂", 3], ["NO₃", "Al(NO₃)₃", 2], ["Al", "Al", 2], ["Pb", "Pb", 3]],
    },
  ],
  "single-independent": [
    {
      level: "Warm up", equation: "Mg + NiCl₂ → Ni + MgCl₂", metals: ["Mg", "Ni"], answer: [1, 1, 1, 1],
      products: {
        right: "Ni + MgCl₂",
        wrong: [
          ["Ni + MgCl", "The partners are right. Now check the small numbers. Use the charges."],
          ["Cl₂ + MgNi", "Mg and Ni are both metals. The metals switch places."],
          ["Mg + NiCl₂", "Those are the reactants. The metals need to switch places."],
        ],
        why: "Mg takes the place of Ni. Mg is 2+ and Cl is 1−, so we need 2 Cl.",
      },
    },
    { level: "Warm up", equation: "Ag + Cu(NO₃)₂ → NR", metals: ["Ag", "Cu"], together: ["NO₃"] },
    {
      level: "Keep going", equation: "K + MgBr₂ → Mg + KBr", metals: ["K", "Mg"], answer: [2, 1, 1, 2],
      products: {
        right: "Mg + KBr",
        wrong: [
          ["Mg + KBr₂", "The partners are right. Now check the small numbers. Use the charges."],
          ["Br₂ + KMg", "K and Mg are both metals. The metals switch places."],
          ["K + MgBr₂", "Those are the reactants. The metals need to switch places."],
        ],
        why: "K takes the place of Mg. K is 1+ and Br is 1−, so we need 1 of each.",
      },
    },
    { level: "Keep going", equation: "Zn + CaCl₂ → NR", metals: ["Zn", "Ca"] },
    {
      level: "Challenge", equation: "Mg + Cr(NO₃)₃ → Cr + Mg(NO₃)₂", metals: ["Mg", "Cr"], together: ["NO₃"], answer: [3, 2, 2, 3],
      products: {
        right: "Cr + Mg(NO₃)₂",
        wrong: [
          ["Cr + Mg(NO₃)₃", "The partners are right. Now check the small numbers. Use the charges."],
          ["NO₃ + MgCr", "Mg and Cr are both metals. The metals switch places."],
          ["Mg + Cr(NO₃)₃", "Those are the reactants. The metals need to switch places."],
        ],
        why: "Mg takes the place of Cr. Mg is 2+ and NO₃ is 1−, so we need 2 NO₃.",
      },
    },
    {
      level: "Challenge", equation: "Al + H₂SO₄ → H₂ + Al₂(SO₄)₃", metals: ["Al", "H"], together: ["SO₄"], answer: [2, 3, 3, 1],
      products: {
        right: "H₂ + Al₂(SO₄)₃",
        wrong: [
          ["H + Al₂(SO₄)₃", "H is diatomic. When it is alone, it comes in a pair."],
          ["H₂ + AlSO₄", "H₂ is right. Now check the small numbers in the compound. Use the charges."],
          ["SO₄ + AlH₂", "Al takes the place of H. SO₄ stays in the compound."],
        ],
        why: "Al takes the place of H. H is diatomic, so it is H₂. Al is 3+ and SO₄ is 2−, so we need 2 Al and 3 SO₄.",
      },
    },
  ],
};
