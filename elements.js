/* Chapters 3, 4, 11 and 12: name, atomic number and atomic mass, from the periodic table. Students memorize 1 to 36. */
const ELEMENT_LIST = {
  H: ["hydrogen", 1, 1.01], He: ["helium", 2, 4], Li: ["lithium", 3, 6.94], Be: ["beryllium", 4, 9.01], B: ["boron", 5, 10.81],
  C: ["carbon", 6, 12.01], N: ["nitrogen", 7, 14.01], O: ["oxygen", 8, 16], F: ["fluorine", 9, 19], Ne: ["neon", 10, 20.18],
  Na: ["sodium", 11, 22.99], Mg: ["magnesium", 12, 24.31], Al: ["aluminum", 13, 26.98], Si: ["silicon", 14, 28.09], P: ["phosphorus", 15, 30.97],
  S: ["sulfur", 16, 32.07], Cl: ["chlorine", 17, 35.45], Ar: ["argon", 18, 39.95], K: ["potassium", 19, 39.1], Ca: ["calcium", 20, 40.08],
  Sc: ["scandium", 21, 44.96], Ti: ["titanium", 22, 47.87], V: ["vanadium", 23, 50.94], Cr: ["chromium", 24, 52], Mn: ["manganese", 25, 54.94],
  Fe: ["iron", 26, 55.85], Co: ["cobalt", 27, 58.93], Ni: ["nickel", 28, 58.69], Cu: ["copper", 29, 63.55], Zn: ["zinc", 30, 65.38],
  Ga: ["gallium", 31, 69.72], Ge: ["germanium", 32, 72.63], As: ["arsenic", 33, 74.92], Se: ["selenium", 34, 78.97], Br: ["bromine", 35, 79.9],
  Kr: ["krypton", 36, 83.8],
  Rb: ["rubidium", 37, 85.47], Sr: ["strontium", 38, 87.62], Zr: ["zirconium", 40, 91.22], Ag: ["silver", 47, 107.87], Cd: ["cadmium", 48, 112.41],
  Sn: ["tin", 50, 118.71], Te: ["tellurium", 52, 127.6], I: ["iodine", 53, 126.9], Xe: ["xenon", 54, 131.29], Ba: ["barium", 56, 137.33],
  Nd: ["neodymium", 60, 144.24], Au: ["gold", 79, 196.97], Pb: ["lead", 82, 207.2], Rn: ["radon", 86, 222], U: ["uranium", 92, 238.03],
};

/* Right of the staircase on the class periodic table. Hydrogen is in its own group, so the game leaves it out. */
const NONMETAL_SYMBOLS = ["He", "B", "C", "N", "O", "F", "Ne", "Si", "P", "S", "Cl", "Ar", "As", "Se", "Br", "Kr"];

/* 1 to 36, with symbols that are easy to mix up together. */
const SYMBOL_GROUPS = [
  ["H", "He", "Li"], ["Be", "B", "Br"], ["C", "Ca", "Cl"], ["Co", "Cr", "Cu"], ["Mg", "Mn", "Na"], ["S", "Si", "Sc"],
  ["N", "Ne", "Ni"], ["K", "P", "Kr"], ["Ar", "As", "Al"], ["F", "Fe", "V"], ["Ti", "Zn", "O"], ["Ga", "Ge", "Se"],
];
