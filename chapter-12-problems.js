/*
  Chapter 12 Lewis structures, molecular geometry and polarity. Each page picks its set with data-set.

  Give the formula. It has to be in MOLECULES in lewis.js, which has the center atom and the atoms around it.
  Every answer is worked out from the class rules.
*/
const molecule = (level, formula) => ({ level, formula });

const SETS = {
  "lewis-guided": [
    molecule("Warm up", "H₂O"),
    molecule("Warm up", "PCl₃"),
    molecule("Keep going", "BCl₃"),
    molecule("Keep going", "PH₄¹⁺"),
    molecule("Keep going", "N₂"),
    molecule("Keep going", "CO₂"),
    molecule("Challenge", "SO₂"),
    molecule("Challenge", "CO₃²⁻"),
  ],
  "lewis-independent": [
    molecule("Warm up", "CH₄"),
    molecule("Warm up", "OF₂"),
    molecule("Keep going", "CH₃Cl"),
    molecule("Keep going", "BH₃"),
    molecule("Keep going", "H₃O¹⁺"),
    molecule("Keep going", "O₂"),
    molecule("Keep going", "SF₆"),
    molecule("Challenge", "CH₂O"),
    molecule("Challenge", "SO₃"),
    molecule("Challenge", "NO₂¹⁻"),
  ],
  "geometry-guided": [
    molecule("Warm up", "SiH₄"),
    molecule("Warm up", "PBr₃"),
    molecule("Keep going", "H₂S"),
    molecule("Keep going", "CO₂"),
    molecule("Keep going", "SO₃"),
    molecule("Keep going", "HCl"),
    molecule("Challenge", "SO₂"),
    molecule("Challenge", "PCl₅"),
  ],
  "geometry-independent": [
    molecule("Warm up", "CCl₄"),
    molecule("Warm up", "NCl₃"),
    molecule("Keep going", "OCl₂"),
    molecule("Keep going", "BH₃"),
    molecule("Keep going", "HCN"),
    molecule("Keep going", "F₂"),
    molecule("Keep going", "SF₆"),
    molecule("Challenge", "ClO₃¹⁻"),
    molecule("Challenge", "O₃"),
    molecule("Challenge", "PF₅"),
  ],
  "polarity-guided": [
    molecule("Warm up", "CF₄"),
    molecule("Warm up", "NH₃"),
    molecule("Keep going", "CH₃F"),
    molecule("Keep going", "CO₂"),
    molecule("Keep going", "HF"),
    molecule("Challenge", "H₂O"),
    molecule("Challenge", "PO₄³⁻"),
  ],
  "polarity-independent": [
    molecule("Warm up", "CH₄"),
    molecule("Warm up", "PCl₃"),
    molecule("Keep going", "CHCl₃"),
    molecule("Keep going", "BCl₃"),
    molecule("Keep going", "O₂"),
    molecule("Keep going", "H₂S"),
    molecule("Keep going", "HBr"),
    molecule("Challenge", "SO₃"),
    molecule("Challenge", "SO₂"),
    molecule("Challenge", "NO₃¹⁻"),
  ],
  "mixed-guided": [
    molecule("Warm up", "PH₃"),
    molecule("Keep going", "CH₂Cl₂"),
    molecule("Keep going", "Cl₂"),
    molecule("Challenge", "NO₂¹⁻"),
  ],
  "mixed-independent": [
    molecule("Warm up", "SiCl₄"),
    molecule("Warm up", "H₂S"),
    molecule("Keep going", "NBr₃"),
    molecule("Keep going", "BBr₃"),
    molecule("Keep going", "CHF₃"),
    molecule("Keep going", "N₂"),
    molecule("Keep going", "SO₄²⁻"),
    molecule("Challenge", "HCN"),
    molecule("Challenge", "SO₃"),
    molecule("Challenge", "SeF₆"),
  ],
};
