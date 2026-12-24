/*
  Chapters 3 & 4 problems. Each page picks its set with data-set.

  Isotopes: symbol, neutrons, and what students see (give). The rest is worked out. The isotopes are made up.
    give can have: name, symbol, atomic, protons, neutrons, electrons, mass, or isotope (the symbol with both numbers).
  Ionic compounds: the 2 elements, metal first. give is always "elements". The charges are in compounds.js.
*/
const isotope = (level, symbol, neutrons, ...give) => ({ level, symbol, neutrons, give });
const ionic = (level, ...what) => ({ level, give: "elements", what });

const SETS = {
  "isotopes-guided": [
    isotope("Warm up", "N", 16, "name", "neutrons"),
    isotope("Warm up", "Mg", 29, "symbol", "mass"),
    isotope("Keep going", "Cl", 25, "atomic", "neutrons"),
    isotope("Keep going", "Ca", 32, "electrons", "mass"),
    isotope("Keep going", "F", 18, "isotope"),
    isotope("Challenge", "Zn", 49, "neutrons", "mass"),
    isotope("Challenge", "Kr", 63, "isotope"),
  ],
  "isotopes-independent": [
    isotope("Warm up", "C", 15, "name", "neutrons"),
    isotope("Warm up", "Na", 19, "symbol", "mass"),
    isotope("Keep going", "S", 27, "electrons", "neutrons"),
    isotope("Keep going", "K", 34, "atomic", "mass"),
    isotope("Keep going", "Al", 23, "isotope"),
    isotope("Keep going", "Fe", 41, "protons", "mass"),
    isotope("Keep going", "Cu", 47, "neutrons", "mass"),
    isotope("Challenge", "Ag", 72, "name", "mass"),
    isotope("Challenge", "Ba", 94, "isotope"),
    isotope("Challenge", "Sn", 81, "neutrons", "mass"),
  ],
  "ionic-guided": [
    ionic("Warm up", "Mg", "Cl"),
    ionic("Warm up", "Na", "O"),
    ionic("Keep going", "K", "N"),
    ionic("Keep going", "Al", "S"),
    ionic("Keep going", "Ca", "S"),
    ionic("Challenge", "Sr", "C"),
    ionic("Challenge", "C", "Cl"),
  ],
  "ionic-independent": [
    ionic("Warm up", "Li", "F"),
    ionic("Warm up", "Be", "Br"),
    ionic("Keep going", "K", "S"),
    ionic("Keep going", "Na", "P"),
    ionic("Keep going", "Ba", "N"),
    ionic("Keep going", "Al", "O"),
    ionic("Keep going", "Al", "N"),
    ionic("Challenge", "Mg", "C"),
    ionic("Challenge", "C", "F"),
    ionic("Challenge", "C", "O"),
  ],
};
