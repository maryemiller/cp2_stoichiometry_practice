/* Chapter 15: mass percent, molarity, molality, dilution, and boiling and freezing points. */
const CONCENTRATIONS = {
  "Mass Percent": "{mass solute/mass solution} * 100",
  Molarity: "{mol solute/L solution}",
  Molality: "{mol solute/kg solvent}",
};

function makeProblem(given) {
  if (given.kind === "Dilution") return dilution(given);
  if (given.kind === "Boiling" || given.kind === "Freezing") return newPoint(given);
  return concentration(given);
}

/* Change g to mol with a fraction bar, the same way as Chapter 8. */
function gramsToMol(grams, chemical) {
  const mass = molarMass(chemical);
  const right = tidy(grams / mass);
  const good = `{1 mol ${chemical}/${show(mass)} g ${chemical}}`;
  const hint = (typed) => {
    if (close(typed, grams * mass)) return `${show(mass)} is on the bottom. Divide by it.`;
    if (close(typed, mass / grams)) return `That is upside down. Start with ${show(grams)}.`;
    if (close(typed, grams)) return "That is in g. Change it to mol first.";
    return `Do ${show(grams)} ÷ ${show(mass)}.`;
  };
  return {
    value: right, option: `${show(grams)} g ${chemical}`, typedHint: hint,
    work: `{${show(grams)} g/1} × {1 mol/${show(mass)} g}`,
    steps: [
      {
        key: "bar", ask: `We have g, but we need mol. Which fraction bar changes g ${chemical} to mol ${chemical}?`,
        tip: `The molar mass of ${chemical} is ${show(mass)}.`, wide: true,
        options: shuffle([good, `{${show(mass)} g ${chemical}/1 mol ${chemical}}`, `{1 g ${chemical}/${show(mass)} mol ${chemical}}`]), right: good,
        hint: (choice) => (choice.startsWith("{1 g") ? "Molar mass goes with g. 1 goes with mol." : "The units zigzag. We start with g on the top, so g goes on the bottom next."),
        strongHint: `g ${chemical} goes on the bottom so the units zigzag. Molar mass goes with g.`,
        because: "g zigzags from the top to the bottom. Now we have mol.",
      },
      {
        type: "number", ask: `What is ${show(grams)} ÷ ${show(mass)}?`, tip: "Use your calculator. You can round to 3 decimal places.",
        right, text: `${show(right)} mol`, hint, strongHint: hint, because: `${show(grams)} g ${chemical} is ${show(right)} mol ${chemical}.`,
      },
    ],
  };
}

function concentration(given) {
  const { kind, solute, grams, mol, solvent, liters, kilograms } = given;
  const isPercent = kind === "Mass Percent";
  const numbers = [
    grams ? `${show(grams)} g ${solute}` : `${show(mol)} mol ${solute}`,
    ...(solvent ? [`${show(solvent)} g water`] : []),
    ...(liters ? [`${show(liters)} L solution`] : []),
    ...(kilograms ? [`${show(kilograms)} kg water`] : []),
  ];
  const unit = { "Mass Percent": "%", Molarity: "M", Molality: "m" }[kind];
  const answer = {
    symbol: kind, name: kind.toLowerCase(), unit, isWords: true,
    tip: "Is this number in the problem?",
    unitHint: { "%": "Percent uses %.", M: "Molarity uses a big M.", m: "Molality uses a small m." }[unit],
  };
  const soluteHint = `The solute is what gets dissolved. Here, that is ${solute}.`;
  let parts;
  if (isPercent) {
    const total = tidy(grams + solvent);
    const right = `${show(grams)} g + ${show(solvent)} g`;
    const hint = (typed) => {
      if (near(typed, solvent)) return "That is only the water. Solution = solute + solvent.";
      if (near(typed, grams)) return `That is only the ${solute}. Solution = solute + solvent.`;
      return `Solution = solute + solvent. Do ${show(grams)} + ${show(solvent)}.`;
    };
    parts = [
      { symbol: "mass solute", isWords: true, name: "mass of the solute", unit: "g", value: grams, option: numbers[0], tip: "The solute is what gets dissolved.", hint: soluteHint, strongHint: soluteHint, because: `${solute} gets dissolved, so it is the solute.` },
      {
        symbol: "mass solution", isWords: true, name: "mass of the solution", unit: "g", value: total, work: `${show(grams)} + ${show(solvent)}`, typedHint: hint,
        first: {
          ask: "How do you find the mass of the solution?", tip: "Solution = solute + solvent. Think of salt water.",
          options: shuffle([right, `${show(solvent)} g`, `${show(grams)} g`]), right,
          hint: () => "The solution is everything mixed together.", strongHint: `Add the ${solute} and the water.`,
          because: "The solution is the solute and the solvent together.",
        },
        steps: [{ type: "number", ask: `What is ${show(grams)} + ${show(solvent)}?`, tip: "Solution = solute + solvent.", room: 0.06, right: total, text: withUnit(total, "g"), hint, strongHint: hint, because: `The solution is ${withUnit(total, "g")}.` }],
      },
    ];
  } else {
    const bottom = kind === "Molarity"
      ? { symbol: "L solution", isWords: true, name: "volume of the solution", unit: "L", value: liters, option: numbers[1], tip: "Look for L.", hint: "Look at the units. Look for L.", because: "L goes on the bottom for molarity." }
      : { symbol: "kg solvent", isWords: true, name: "mass of the solvent", unit: "kg", value: kilograms, option: numbers[1], tip: "The solvent is the water. Look for kg.", hint: "Look at the units. Look for kg.", because: "Water is the solvent." };
    parts = [
      {
        symbol: "mol solute", isWords: true, name: "moles of the solute", unit: "mol", value: mol, option: numbers[0],
        tip: "The solute is what gets dissolved.", hint: soluteHint, strongHint: soluteHint, because: `${solute} gets dissolved, so it is the solute.`,
        ...(grams ? gramsToMol(grams, solute) : {}),
      },
      bottom,
    ];
  }
  const [top, bottom] = parts;
  const percent = isPercent ? " * 100" : "";
  const [a, b] = [show(top.value), show(bottom.value)];
  return {
    ...given, variables: [answer, ...parts], numbers, solve: "fraction", equationName: kind, hiddenLetters: [kind],
    template: [{ v: kind }, "=", { top: top.symbol, bottom: bottom.symbol }, ...(isPercent ? ["*", "100"] : [])],
    wrong: [`x = {${b}/${a}}${percent}`, `x = ${a} * ${b}${percent}`, isPercent ? `x = {${a}/${show(solvent)}} * 100` : grams ? `x = {${show(grams)}/${b}}` : `${a} = {x/${b}}`],
    units: ["%", "M", "m", "g"],
    laws: given.level === "Warm up" ? undefined : CONCENTRATIONS,
    note: !isPercent && grams ? `Molar mass of ${solute}: ${show(molarMass(solute))}` : "",
  };
}

/* M₁ * V₁ = M₂ * V₂. The volume unit that goes in is the one that comes out. */
function dilution(given) {
  const { M, V, volume } = given;
  const small = ["₁", "₂"];
  const variables = small.flatMap((number, i) => ["M", "V"].map((letter) => {
    const isM = letter === "M";
    const [values, unit] = isM ? [M, "M"] : [V, volume];
    const place = i ? "The 2 means the end, after adding water." : "The 1 means the beginning, before adding water.";
    const word = isM ? "molarity" : "volume";
    const twin = values[1 - i];
    return {
      symbol: letter + number, name: `${i ? "new" : "beginning"} ${word}`, unit, value: values[i],
      tip: `${letter} is ${word}. ${place}`,
      hint: (choice) => (twin !== undefined && choice === withUnit(twin, unit) ? `That is ${letter}${small[1 - i]}. ${place}` : `Look at the units. ${letter} is ${word}. Look for ${unit}.`),
      strongHint: `Look for ${unit}. ${place}`, because: `It is the ${i ? "new" : "beginning"} ${word}.`,
      unitHint: isM ? "Molarity uses a big M." : `${volume} went in, so ${volume} comes out.`,
    };
  }));
  const known = variables.filter((v) => v.value !== undefined).map((v) => show(v.value));
  return {
    ...given, variables, solve: "multiply",
    numbers: small.flatMap((_, i) => [...(M[i] ? [withUnit(M[i], "M")] : []), ...(V[i] ? [withUnit(V[i], volume)] : [])]),
    template: [{ v: "M₁" }, "*", { v: "V₁" }, "=", { v: "M₂" }, "*", { v: "V₂" }],
    wrong: [["M₁", "M₂"], ["V₁", "V₂"], `x = ${known.join(" * ")}`],
    units: ["M", "mL", "L", "g"],
  };
}

/* ΔT = i * K * C, then add to 100 (boiling) or subtract from 0 (freezing). */
function newPoint(given) {
  const { kind, solute, molality, pieces, isNonmetals } = given;
  const isBoiling = kind === "Boiling";
  const letter = isBoiling ? "b" : "f";
  const word = kind.toLowerCase();
  const [K, otherK] = isBoiling ? [0.512, 1.858] : [1.858, 0.512];
  const symbols = { change: `ΔT_${letter}`, K: `K_${letter}` };
  const numbers = [withUnit(molality, "m"), "0.512", "1.858"];
  const change = tidy(pieces * K * molality);
  const rule = isNonmetals ? "2+ nonmetals stay together, so i = 1." : `${solute} breaks into ${pieces} particles, so i = ${pieces}.`;
  const countHint = (typed) => {
    if (isNonmetals) return `${solute} is all nonmetals. It stays together as 1.`;
    if (typed === countAtoms(solute) && typed !== pieces) return "The polyatomic ion stays together. Count it as 1 particle.";
    if (atoms(solute).length > 2) return "Count the metal particles. Then add the polyatomic ions. Each polyatomic ion stays together.";
    return "Count the metal particles. Then add the nonmetal particles. Look at the small numbers.";
  };
  const variables = [
    { symbol: symbols.change, name: `change in ${word} point`, unit: "°C", tip: `${symbols.change} is the change in ${word} point. Is it in the problem?`, unitHint: "Temperature is in °C." },
    {
      symbol: "i", name: "van't Hoff factor", unit: "", value: pieces, isWorkedOut: true, typedHint: countHint,
      steps: [
        {
          key: "type", ask: `What is ${solute} made of?`, tip: "Look for a metal.", options: ["Metal + nonmetal", "2+ nonmetals"],
          right: isNonmetals ? "2+ nonmetals" : "Metal + nonmetal",
          hint: "Look at the first element. Is it a metal?", strongHint: isNonmetals ? "C, H and O are all nonmetals." : `${solute.match(/^[A-Z][a-z]?/)[0]} is a metal.`, because: isNonmetals ? "2+ nonmetals stay together." : "Metal + nonmetal breaks into particles.",
        },
        {
          type: "number", ask: `How many would ${solute} break into?`, tip: isNonmetals ? "2+ nonmetals: i = 1" : "Metal + nonmetal: count particles.",
          room: 0.001, right: pieces, text: String(pieces), hint: countHint, strongHint: countHint, because: `${rule}`,
        },
      ],
    },
    {
      symbol: symbols.K, name: `${word} constant for water`, unit: "", value: K, option: String(K),
      tip: "For water, boiling is 0.512 and freezing is 1.858.",
      hint: (choice) => (choice === String(otherK) ? `That is for ${isBoiling ? "freezing" : "boiling"}. The ${letter} means ${word}.` : `The ${letter} means ${word}.`),
      strongHint: `The ${letter} means ${word}. For water, that is ${K}.`, because: `${K} is for ${word}.`,
    },
    { symbol: "C_m", name: "concentration", unit: "m", value: molality, tip: "C_m is concentration (molality). Look for m." },
  ];
  const line = (...parts) => `x = ${parts.map(show).join(" * ")}`;
  return {
    ...given, variables, numbers, solve: "multiply",
    template: [{ v: symbols.change }, "=", { v: "i" }, "*", { v: symbols.K }, "*", { v: "C_m" }],
    wrong: [line(pieces, otherK, molality), [symbols.change, "C_m"], line(K, molality)],
    units: ["°C", "m", "M", "g"],
    after: {
      name: `New ${word} point`, start: isBoiling ? 100 : 0, sign: isBoiling ? "+" : "−", value: tidy(isBoiling ? 100 + change : -change),
      tip: `Water's ${word} point is ${isBoiling ? 100 : 0}°C.`,
      hint: isBoiling ? "The boiling point goes up. Start at 100 and add x." : "The freezing point goes down. Start at 0 and subtract x.",
      because: isBoiling ? "The boiling point goes up." : "The freezing point goes down.",
    },
  };
}
