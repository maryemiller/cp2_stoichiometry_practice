/*
  Chapters 8, 13 and 15: turns a question, a given and a pathway into the same format as the
  other chapters. It looks up the molar masses, coefficients and atoms, so nothing is typed twice.
*/
const MOLAR_VOLUME = 22.4;

/* What each chapter's map has on it. */
const CHAPTERS = {
  8: { units: ["g", "mol", "mc", "atoms"], numberNames: ["Molar mass", "Avogadro's number", "Atoms in 1 molecule"] },
  13: { units: ["g", "mol", "L"], numberNames: ["Molar mass", "Molar volume", "Coefficients"] },
  15: { units: ["g", "mol", "L"], numberNames: ["Molar mass", "Molarity", "Coefficients"] },
};

const chapter = Number(document.body.dataset.chapter);

function moleProblem({ level, question, equation, given, path: words, molarity = {} }) {
  const { units, numberNames } = CHAPTERS[chapter];
  const path = words.map((unit) => { const [u, chemical] = unit.split(" "); return [u, chemical]; });
  const inPath = [...new Set(path.map(([, chemical]) => chemical))];
  const count = equation ? coefficients(equation) : {};
  const everyChemical = equation ? Object.keys(count) : inPath;
  const isChapter8 = chapter === 8;

  const bars = path.slice(1).map(([to, chemical], i) => {
    const [from, before] = path[i];
    if (before !== chemical) return { use: "ratio", top: count[chemical], bottom: count[before] };
    const bar = (use, unit, number, extra) => ({
      use, extra, big: to === unit ? "top" : "bottom",
      top: to === unit ? number : 1,
      bottom: to === unit ? 1 : number,
    });
    const pair = [from, to];
    if (pair.includes("g")) return bar("mass", "g", molarMass(chemical), isChapter8 ? massTableQuestions(chemical, i + 1) : []);
    if (pair.includes("atoms")) return bar("atoms", "atoms", countAtoms(chemical), [atomsQuestion(chemical, i + 1)]);
    if (pair.includes("mc")) return bar("avogadro", "mc", 6.02e23);
    return chapter === 13 ? bar("volume", "L", MOLAR_VOLUME) : bar("molarity", "mol", molarity[chemical]);
  });

  const hasMass = bars.some((bar) => bar.use === "mass");
  const hasAtoms = bars.some((bar) => bar.use === "atoms");
  const isScientificMath = [given, ...bars.flatMap((bar) => [bar.top, bar.bottom])].some(isScientific);
  const [[firstUnit, firstChemical]] = path;
  const molarityTraps = Object.values(molarity).map((m) => `${show(m)} ${firstUnit} ${firstChemical}`);
  // In Chapter 8, students choose between the molar mass and the common mistakes.
  const masses = isChapter8 && hasMass
    ? [molarMass(inPath[0]), ...massMistakes(inPath[0], 1).keys()]
    : everyChemical.map(molarMass);

  return {
    level, question, equation, given, path, bars,
    molarMasses: Object.fromEntries(everyChemical.map((chemical) => [chemical, molarMass(chemical)])),
    hasMassTable: isChapter8 && hasMass,
    useE: true,
    numberNames,
    unitBank: inPath.flatMap((chemical) => units.map((unit) => `${unit} ${chemical}`)),
    numberBank: [
      ...(isChapter8 ? [6.02e23] : [2, 3, 4]),
      ...masses,
      ...(hasAtoms ? [countAtoms(inPath[0]), countAtoms(inPath[0]) + 1, atoms(inPath[0]).length] : []),
      ...(chapter === 13 ? [MOLAR_VOLUME] : []),
      ...Object.values(molarity),
    ],
    tip: isScientificMath
      ? `Type 6.02 × 10²³ as 6.02E23. Use the EE or EXP button to get the E.${isScientific(solve({ given, bars })) ? " If you see 5E23, that means 5 × 10²³." : " You can round to 2 decimal places."}`
      : undefined,
    givenQuestion: chapter === 15 ? {
      options: choices(`${show(given)} ${label(path[0])}`, [
        ...molarityTraps, `${show(given)} ${label(path.at(-1))}`,
        ...units.map((unit) => `${show(given)} ${unit} ${firstChemical}`),
      ]),
      hint: (choice) => (molarityTraps.includes(choice)
        ? "The number with the M is the molarity. That is a conversion factor. Find the other number."
        : "The number is right. What unit comes right after it?"),
      because: "The given is the number that is not the molarity.",
    } : undefined,
  };
}

const PROBLEMS = SETS[document.body.dataset.set].map(moleProblem);
