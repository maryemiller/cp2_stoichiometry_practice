/*
  Chapter 13: Boyle's, Charles' and Avogadro's Laws, and the Ideal Gas Law.
  Temperatures in °C become K. The ideal gas constant comes from the pressure units.
*/
const GAS_LAWS = {
  "Boyle's Law": "P₁ * V₁ = P₂ * V₂",
  "Charles' Law": "{V₁/T₁} = {V₂/T₂}",
  "Avogadro's Law": "{V₁/n₁} = {V₂/n₂}",
  "Ideal Gas Law": "P * V = n * R * T",
};
const GAS_CONSTANTS = { atm: 0.08206, kPa: 8.31, mmHg: 62.4 };
const constantText = (unit) => `${GAS_CONSTANTS[unit]} {${unit}·L/K·mol}`;
const GAS_NAMES = { P: "pressure", V: "volume", T: "temperature", n: "moles of gas" };

/* Celsius becomes Kelvin: add 273. */
function kelvin(celsius) {
  const right = tidy(celsius + 273);
  const work = `${show(celsius)} + 273`;
  const hint = (typed) => {
    if (near(typed, celsius)) return "That is in °C. Add 273 to get K.";
    if (near(typed, celsius - 273) || near(typed, 273 - celsius)) {
      return celsius < 0 && near(typed, 273 - celsius) ? "The temperature is negative. Use the (−) key." : "Add 273. Do not subtract.";
    }
    return `Add 273 to the temperature: ${work}.`;
  };
  return {
    value: right, work, option: withUnit(celsius, "°C"), typedHint: hint,
    steps: [{
      type: "number", ask: `What is ${work}?`, room: 0.4, tip: "Gas laws use K, not °C. Add 273 to change °C to K.",
      right, text: withUnit(right, "K"), hint, strongHint: hint, because: `${withUnit(celsius, "°C")} is ${withUnit(right, "K")}.`,
    }],
  };
}

function makeProblem(given) {
  return given.law === "Ideal Gas Law" ? idealGas(given) : twoStates(given);
}

/* Boyle's, Charles' and Avogadro's: a beginning (1) and an end (2). */
function twoStates(given) {
  const { law, units } = given;
  const letters = { "Boyle's Law": ["P", "V"], "Charles' Law": ["V", "T"], "Avogadro's Law": ["V", "n"] }[law];
  const small = ["₁", "₂"];
  const seen = (letter) => (letter === "T" ? "°C" : units[letter]);
  const numbers = small.flatMap((_, i) => letters.filter((l) => given[l][i] !== undefined).map((l) => withUnit(given[l][i], seen(l))));

  const variables = small.flatMap((number, i) => letters.map((letter) => {
    const symbol = letter + number;
    const name = `${i ? "new" : "beginning"} ${GAS_NAMES[letter]}`;
    const raw = given[letter][i];
    const twin = given[letter][1 - i];
    const place = i ? "The 2 means the end." : "The 1 means the beginning.";
    const unit = letter === "T" ? "K" : units[letter];
    const isTwin = (choice) => twin !== undefined && choice === withUnit(twin, seen(letter));
    return {
      symbol, name, unit, value: raw,
      tip: `${letter} is ${GAS_NAMES[letter]}. ${place} Look for ${seen(letter)}.`,
      hint: (choice) => (isTwin(choice) ? `That is ${letter}${small[1 - i]}. ${place}` : choice === "Unknown" ? `It is in the problem. Look for ${seen(letter)}.` : `Look at the units. ${letter} is ${GAS_NAMES[letter]}. Look for ${seen(letter)}.`),
      strongHint: `Look for ${seen(letter)}. ${place}`,
      because: `It is the ${name}.`,
      unitHint: letter === "T" ? "Gas laws use K for temperature." : `The other ${letter} is in ${unit}.`,
      ...(letter === "T" && raw !== undefined ? kelvin(raw) : {}),
      ...(letter === "T" && raw !== undefined && twin !== undefined ? { twinValue: tidy(twin + 273), twinHint: `That is T${small[1 - i]}. ${place}` } : {}),
    };
  }));

  const [a, b] = letters;
  const isBoyle = law === "Boyle's Law";
  const known = variables.filter((v) => v.value !== undefined).map((v) => show(v.value));
  return {
    ...given, variables, numbers, equationName: law,
    solve: isBoyle ? "multiply" : "fish",
    template: isBoyle
      ? [{ v: "P₁" }, "*", { v: "V₁" }, "=", { v: "P₂" }, "*", { v: "V₂" }]
      : [{ top: `${a}₁`, bottom: `${b}₁` }, "=", { top: `${a}₂`, bottom: `${b}₂` }],
    wrong: isBoyle
      ? [["P₁", "P₂"], ["V₁", "V₂"], `x = ${known.join(" * ")}`]
      : [[`${b}₁`, `${b}₂`], [`${a}₂`, `${b}₂`], [`${a}₁`, `${b}₁`]],
    units: [...new Set([units.P || "atm", units.V, "mol", "K"])],
    laws: given.level === "Warm up" ? undefined : Object.fromEntries(Object.entries(GAS_LAWS).slice(0, 3)),
  };
}

/* P * V = n * R * T */
function idealGas(given) {
  const { P, V, n, T, pressure } = given;
  const R = GAS_CONSTANTS[pressure];
  const all = Object.keys(GAS_CONSTANTS);
  const choicesFor = Object.fromEntries(all.map((unit) => [constantText(unit), unit]));
  const variables = [
    { symbol: "P", name: "pressure", unit: pressure, value: P, unitHint: `The question asks for ${pressure}.` },
    { symbol: "V", name: "volume", unit: "L", value: V, unitHint: "Volume is in liters." },
    { symbol: "n", name: "moles of gas", unit: "mol", value: n, unitHint: "The unit for moles is mol." },
    {
      symbol: "R", name: "ideal gas constant", unit: "", value: R, display: constantText(pressure), option: constantText(pressure),
      options: all.map(constantText), first: { wide: true },
      tip: "R is the ideal gas constant. Pick it based on the pressure units.",
      hint: (choice) => (choicesFor[choice] ? `That one has ${choicesFor[choice]}. Look at the pressure units in the problem.` : "R is not in the problem, but we always know it. Pick it based on the pressure units."),
      strongHint: `The pressure is in ${pressure}. Find the R with ${pressure}.`,
      because: `The pressure is in ${pressure}, so R has ${pressure} too.`,
    },
    {
      symbol: "T", name: "temperature", unit: "K", unitHint: "Gas laws use K for temperature.",
      tip: `T is temperature. Look for ${T === undefined ? "°C or K" : "°C"}.`,
      hint: "Look for the number with °C.", strongHint: "Look for °C in the problem.", because: "T is temperature.",
      ...(T === undefined ? {} : kelvin(T)),
    },
  ];
  const known = variables.filter((v) => v.value !== undefined).map((v) => show(v.value));
  const unknown = variables.find((v) => v.value === undefined).symbol;
  return {
    ...given, variables, solve: "multiply",
    numbers: [...(P ? [withUnit(P, pressure)] : []), ...(V ? [withUnit(V, "L")] : []), ...(n ? [withUnit(n, "mol")] : []), ...(T === undefined ? [] : [withUnit(T, "°C")])],
    template: [{ v: "P" }, "*", { v: "V" }, "=", { v: "n" }, "*", { v: "R" }, "*", { v: "T" }],
    wrong: [`x = ${known.join(" * ")}`, unknown === "P" || unknown === "V" ? ["V", "n"] : ["P", unknown], unknown === "T" ? ["V", "n"] : ["V", "T"]],
    units: [pressure, "L", "mol", "K"],
  };
}
