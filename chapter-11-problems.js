/*
  Chapter 11 orbital notation and electron configurations. Each page picks its set with data-set.

  symbol  The element. It has to be in elements.js. The answer is worked out in electrons.js.
  start   Orbital notation: a noble gas whose electrons are filled in already.
  isNoble Electron configurations: true for noble gas notation.
*/
const orbital = (level, symbol, start) => ({ level, symbol, start });
const full = (level, symbol) => ({ level, symbol });
const noble = (level, symbol) => ({ level, symbol, isNoble: true });

const SETS = {
  "orbital-guided": [
    orbital("Warm up", "N"),
    orbital("Warm up", "O"),
    orbital("Keep going", "S", "Ne"),
    orbital("Keep going", "Fe", "Ar"),
    orbital("Keep going", "Se", "Ar"),
    orbital("Challenge", "Cr", "Ar"),
    orbital("Challenge", "Cu", "Ar"),
  ],
  "orbital-independent": [
    orbital("Warm up", "C"),
    orbital("Warm up", "F"),
    orbital("Keep going", "P"),
    orbital("Keep going", "Ca"),
    orbital("Keep going", "V"),
    orbital("Keep going", "Ni"),
    orbital("Keep going", "As", "Ar"),
    orbital("Challenge", "Cr", "Ar"),
    orbital("Challenge", "Cu", "Ar"),
    orbital("Challenge", "Te", "Kr"),
  ],
  "configurations-guided": [
    full("Warm up", "F"),
    full("Warm up", "Si"),
    full("Keep going", "K"),
    full("Keep going", "Mn"),
    noble("Keep going", "P"),
    noble("Keep going", "Br"),
    noble("Challenge", "Cr"),
    noble("Challenge", "Nd"),
  ],
  "configurations-independent": [
    full("Warm up", "B"),
    full("Warm up", "Mg"),
    full("Keep going", "S"),
    full("Keep going", "Co"),
    noble("Keep going", "Ca"),
    noble("Keep going", "Ge"),
    noble("Keep going", "Ag"),
    noble("Challenge", "Cu"),
    noble("Challenge", "U"),
    full("Challenge", "Pb"),
  ],
};
