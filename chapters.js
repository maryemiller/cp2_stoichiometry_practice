/*
  Every chapter, its practice and its games. This list runs the title bar, the search, the left
  pane on chapter pages and the cards on the home page (site.js, home.js).

  topics: [name, page, words students might search for]. The independent practice page has the same
          name with "-independent" at the end. Use null when there is no guided page.
  games:  [name, page, words students might search for]
  vocab:  the flashcards page, if the chapter has one. vocabWords is for search. The cards are in vocab.js.
*/
const SITE_CHAPTERS = [
  {
    page: "ch2.html", number: "Chapter 2", name: "Dimensional Analysis",
    words: "fraction bars 9 steps units zigzag conversion factor",
    topics: [
      ["English Conversions", "chapter-2-english", "inches feet yards miles pounds ounces quarts grams length volume mass"],
      ["Metric Conversions", "chapter-2-metric", "prefix base kilo centi milli meters liters grams"],
    ],
    games: [
      ["Fix the Mistake", "chapter-2-fix.html", ""],
      ["Sort It: 1 or 10ˣ", "chapter-2-sort.html", "metric prefix"],
      ["Matching: English", "chapter-2-match-english.html", "conversions"],
      ["Matching: Metric", "chapter-2-match-metric.html", "prefix conversions"],
    ],
  },
  {
    page: "ch3.html", number: "Chapters 3 & 4", name: "Isotopes and Ionic Compounds",
    words: "atoms ions",
    topics: [
      ["Isotopes", "chapter-3-isotopes", "protons neutrons electrons mass number atomic number"],
      ["Ionic Compounds", "chapter-3-ionic", "ions charge metal nonmetal cation anion formula"],
    ],
    games: [
      ["Sort It: Metal or Nonmetal", "chapter-3-sort.html", "elements periodic table"],
      ["Matching: Element Names and Symbols", "chapter-3-match.html", "periodic table"],
    ],
  },
  {
    page: "ch5.html", number: "Chapter 5", name: "Chemical Nomenclature",
    words: "naming names formulas compounds",
    topics: [
      ["Type 1: Metals from Columns 1 and 2", "chapter-5-type-1", "naming ionic compounds"],
      ["Type 2: Transition Metals", "chapter-5-type-2", "naming ionic compounds roman numerals charge"],
      ["Type 3: Nonmetals", "chapter-5-type-3", "naming covalent compounds prefixes mono di tri"],
      ["Acids", "chapter-5-acids", "naming hydrogen hydro ic acid"],
      ["Mixed: Which Type Is It?", null, "naming compounds", "chapter-5-mixed-independent.html"],
    ],
    games: [
      ["Sort It: Which Type Is It?", "chapter-5-sort.html", "naming"],
      ["Matching: Polyatomic Ions", "chapter-5-match.html", "sulfate nitrate carbonate phosphate hydroxide ammonium"],
    ],
  },
  {
    page: "ch6.html", number: "Chapters 6 & 7", name: "Balancing Equations",
    words: "chemical reactions coefficients",
    topics: [
      ["Basic Balancing", "chapter-6-basic", "balance equations coefficients counting atoms"],
      ["Combustion Reactions", "chapter-6-combustion", "burning oxygen carbon dioxide water co2 h2o"],
      ["Double Displacement", "chapter-6-double", "replacement solubility rules solid precipitate"],
      ["Single Displacement", "chapter-6-single", "replacement activity series metals"],
    ],
    games: [
      ["Fix the Mistake", "chapter-6-fix.html", ""],
      ["Sort It: Balanced or Not", "chapter-6-sort.html", ""],
      ["Sort It: Will It React?", "chapter-6-sort-react.html", "activity series single displacement"],
      ["Sort It: Solid or Dissolved?", "chapter-6-sort-solid.html", "solubility rules double displacement"],
      ["Matching: Counting Atoms", "chapter-6-match.html", ""],
    ],
  },
  {
    page: "ch8.html", number: "Chapter 8", name: "Mole Conversions",
    words: "molar mass avogadro",
    topics: [["Mole Conversions", "chapter-8", "moles molar mass molecules atoms grams avogadro's number 6.02"]],
    games: [
      ["Fix the Mistake", "chapter-8-fix.html", ""],
      ["Sort It: Which Number?", "chapter-8-sort.html", "molar mass avogadro"],
      ["Matching: Atoms in 1 Molecule", "chapter-8-match.html", "counting atoms"],
    ],
  },
  {
    page: "ch9.html", number: "Chapter 9", name: "Stoichiometry",
    words: "stoich",
    topics: [
      ["Stoichiometry", "chapter-9", "stoich mole ratio mol/mol grams to grams coefficients switch chemicals"],
      ["Limiting Reactants", "chapter-9-limiting", "lr ex excess limiting reagent max amount theoretical yield"],
    ],
    games: [
      ["Fix the Mistake", "chapter-9-fix.html", ""],
      ["Sort It: LR or EX", "chapter-9-sort.html", "limiting reactant excess"],
    ],
  },
  {
    page: "ch10.html", number: "Chapter 10", name: "Energy",
    words: "heat thermochemistry",
    vocab: "chapter-10-flashcards.html",
    vocabWords: "energy, potential energy, law of conservation of energy, energy spread, heat, temperature, calorie, joule, specific heat capacity, calorimeter, enthalpy, thermodynamics, system, surroundings, endothermic process, exothermic process, first law of thermodynamics, second law of thermodynamics",
    topics: [
      ["Energy Equation", "chapter-10-energy", "q = mct heat specific heat temperature change joules calories"],
      ["Enthalpy", "chapter-10", "delta h heat released absorbed exothermic endothermic kj"],
    ],
    games: [
      ["Fix the Mistake", "chapter-10-fix.html", ""],
      ["Sort It: Negative or Positive", "chapter-10-sort.html", "released absorbed exothermic endothermic"],
      ["Matching: Variables", "chapter-10-match.html", "energy equation"],
    ],
  },
  {
    page: "ch11.html", number: "Chapter 11", name: "Electrons",
    words: "light",
    vocab: "chapter-11-flashcards.html",
    vocabWords: "electromagnetic radiation, wavelength, frequency, photon, wave mechanical model, quantized energy levels, principal energy levels, sublevels, orbital, electron configuration, orbital (box) diagram, Pauli exclusion principle, valence electrons, core electrons, metals, nonmetals, metalloids, main-group (representative) elements, lanthanide series, actinide series, atomic size, ionization energy",
    topics: [
      ["Orbital Notation", "chapter-11-orbital", "orbitals arrows boxes electrons"],
      ["Electron Configurations", "chapter-11-configurations", "1s2 2s2 2p6 orbitals"],
      ["Electromagnetic Radiation", "chapter-11-waves", "waves wavelength frequency energy light spectrum"],
    ],
    games: [
      ["Fix the Mistake", "chapter-11-fix.html", ""],
      ["Matching: Elements and Configurations", "chapter-11-match.html", "electron"],
    ],
  },
  {
    page: "ch12.html", number: "Chapter 12", name: "Lewis Structures and Molecular Geometries",
    words: "bonding vsepr covalent",
    vocab: "chapter-12-flashcards.html",
    vocabWords: "bond, ionic bonding, ionic compound, covalent bonding, polar covalent bond, single bond, double bond, triple bond, Lewis structure, octet rule, bonding pair, lone (unshared) pair, resonance, resonance structure, molecular (geometric) structure, valence shell electron pair repulsion (VSEPR) model, bond angle, linear structure, electronegativity, dipole moment, bond energy",
    topics: [
      ["Lewis Structures", "chapter-12-lewis", "dots valence electrons bonds lone pairs"],
      ["Molecular Geometry", "chapter-12-geometry", "shapes angles vsepr linear bent tetrahedral trigonal"],
      ["Polarity", "chapter-12-polarity", "polar nonpolar"],
      ["Mixed: Fill in the Whole Table", "chapter-12-mixed", "lewis structures geometry polarity"],
    ],
    games: [
      ["Fix the Mistake", "chapter-12-fix.html", ""],
      ["Sort It: Polar or Nonpolar", "chapter-12-sort.html", "polarity"],
      ["Matching: Shapes and Angles", "chapter-12-match.html", "geometry"],
    ],
  },
  {
    page: "ch13.html", number: "Chapter 13", name: "Gases",
    words: "pressure volume temperature",
    vocab: "chapter-13-flashcards.html",
    vocabWords: "Boyle's law, Charles's law, Avogadro's law, combined gas law, ideal gas law, universal gas constant, barometer, standard atmosphere, mm Hg, torr, pascal, partial pressure, ideal gas, kinetic molecular theory, standard temperature and pressure (STP), molar volume, absolute zero in Celsius, absolute zero in Kelvin",
    topics: [
      ["Gas Laws: Boyle's, Charles', and Avogadro's", "chapter-13-gas-laws", "pressure volume temperature moles"],
      ["Ideal Gas Law", "chapter-13-ideal-gas", "pv = nrt pressure volume temperature moles"],
      ["Gas Stoichiometry", "chapter-13", "stp 22.4 liters"],
    ],
    games: [["Matching: Variables", "chapter-13-match.html", "gas laws"]],
  },
  {
    page: "ch14.html", number: "Chapter 14", name: "Intermolecular Forces, Solids, and Heating Curves",
    words: "imf phase changes",
    vocab: "chapter-14-flashcards.html",
    vocabWords: "intermolecular forces, London dispersion forces, dipole-dipole attraction, hydrogen bonding, crystalline solid, ionic solid, molecular solid, atomic solid, metallic solid, covalent network solid, electron sea model, alloy, interstitial alloy, substitutional alloy, condensation, vaporization (evaporation), heating/cooling curve, molar heat of fusion, molar heat of vaporization, vapor pressure, normal boiling point, normal freezing point",
    topics: [
      ["Intermolecular Forces", "chapter-14-forces", "imf hydrogen bonding dipole london dispersion"],
      ["Types of Solids", "chapter-14-solids", "ionic molecular metallic network"],
      ["Heating Curves", "chapter-14", "melting boiling phase change slanted flat"],
    ],
    games: [
      ["Heating Curve Climb", "chapter-14-climb.html", "melting boiling"],
      ["Fix the Mistake: Forces and Solids", "chapter-14-forces-fix.html", "intermolecular"],
      ["Fix the Mistake: Heating Curves", "chapter-14-fix.html", ""],
      ["Sort It: Which Force", "chapter-14-forces-sort.html", "intermolecular forces"],
      ["Sort It: Type of Solid", "chapter-14-solids-sort.html", ""],
      ["Sort It: Slanted or Flat", "chapter-14-sort.html", "heating curves"],
      ["Matching: Constants", "chapter-14-match.html", "heating curves"],
    ],
  },
  {
    page: "ch15.html", number: "Chapter 15", name: "Solutions",
    words: "solute solvent dissolve",
    vocab: "chapter-15-flashcards.html",
    vocabWords: "solution, solute, solvent, aqueous solution, concentrated solution, dilute, saturated, unsaturated solution, molarity (M), molality (m), normality (N), mass percent, dilution, neutralization reaction",
    topics: [
      ["Concentration: Mass Percent, Molarity, and Molality", "chapter-15-concentration", "solute solvent moles liters"],
      ["Dilution", "chapter-15-dilution", "m1v1 = m2v2 molarity volume"],
      ["Boiling and Freezing Points", "chapter-15-boiling-freezing", "elevation depression colligative properties"],
      ["Solution Stoichiometry", "chapter-15", "molarity"],
      ["Limiting Reactants", "chapter-15-limiting", "lr ex excess solutions molarity"],
    ],
    games: [
      ["Matching: Numbers", "chapter-15-match.html", "solutions"],
      ["Matching: Break Into", "chapter-15-match-pieces.html", "ions pieces"],
    ],
  },
].map((chapter) => ({
  ...chapter,
  topics: chapter.topics.map(([name, page, words, only]) => ({
    name, words, guided: page && `${page}.html`, independent: only || `${page}-independent.html`,
  })),
  games: chapter.games.map(([name, page, words]) => ({ name, page, words })),
}));
