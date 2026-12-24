/*
  Chapter 10: the energy equation, Q = m * c * ΔT.
  Released energy is negative and absorbed energy is positive.
*/
function makeProblem(given) {
  const { direction, energy, mass, heat, temps } = given;
  const isReleased = direction === "released";
  const signRule = isReleased ? "Released means negative." : "Absorbed means positive.";
  const value = energy && (isReleased ? -energy : energy);
  const change = temps && tidy(temps[1] - temps[0]);
  const others = [
    ...(mass ? [withUnit(mass, "g")] : []),
    ...(heat ? [withUnit(heat, "J/g·°C")] : []),
    ...(temps || []).map((t) => withUnit(t, "°C")),
  ];
  const [plus, minus] = [`+${show(energy || 0)} J`, `−${show(energy || 0)} J`];

  const Q = {
    symbol: "Q", name: "energy", unit: "J", value, unitHint: "Energy is in joules.",
    option: isReleased ? minus : plus,
    options: energy ? [plus, minus, ...others] : others,
    hint: (choice) => (choice.endsWith(" J") ? `Check the sign. ${signRule}` : ""),
    strongHint: `Look for J in the problem. ${signRule}`,
  };
  const deltaT = {
    symbol: "ΔT", name: "change in temperature", unit: "°C", value: change, unitHint: "Temperature is in degrees Celsius.",
  };
  if (temps) {
    const [start, end] = temps;
    const work = `${show(end)} − ${show(start)}`;
    const hint = (typed) => {
      if (near(typed, start - end)) return "Check the order. Do the end minus the beginning.";
      if (near(typed, start + end)) return "Subtract the temperatures. Do the end minus the beginning.";
      return `Do the end minus the beginning: ${work}.`;
    };
    Object.assign(deltaT, {
      work, typedHint: hint, blank: "T_f − T_i",
      first: {
        ask: "What is the final temperature?", tip: "Final means the end.",
        options: shuffle(temps.map((t) => withUnit(t, "°C"))), right: withUnit(end, "°C"),
        hint: () => "That is the beginning. Where does the temperature end?",
        strongHint: "Look for the temperature after the word \"to.\"",
        because: `It starts at ${withUnit(start, "°C")} and ends at ${withUnit(end, "°C")}.`,
      },
      steps: [{
        type: "number", ask: `What is ${work}?`, room: 0.06,
        tip: "Change in temperature = final − initial. That means the end minus the beginning.",
        right: change, text: withUnit(change, "°C"), hint, strongHint: hint,
        because: `ΔT = ${withUnit(change, "°C")}. ${change < 0 ? "It cooled down, so the change is negative." : "It warmed up, so the change is positive."}`,
      }],
    });
  }
  const variables = [
    Q,
    { symbol: "m", name: "mass", unit: "g", value: mass, unitHint: "Mass is in grams." },
    { symbol: "c", name: "specific heat capacity", unit: "J/g·°C", value: heat, unitHint: "It has the longest unit." },
    deltaT,
  ];

  /* The common mistakes: x always by itself, numbers in the wrong places, and a lost negative. */
  const known = [value, mass, heat, change].filter((n) => n !== undefined);
  const write = (q, d = change) => `${q === undefined ? "x" : show(q)} = ${[mass, heat, d].map((n) => (n === undefined ? "x" : show(n))).join(" * ")}`;
  const wrong = energy
    ? [`x = ${known.map(show).join(" * ")}`, temps ? ["Q", "ΔT"] : ["Q", "m"]]
    : [["Q", "m"], ["Q", "ΔT"]];
  if (isReleased) wrong.push(energy ? write(energy) : write(undefined, -change));

  return {
    ...given, variables, wrong, solve: "multiply",
    numbers: [...(energy ? [`${show(energy)} J`] : []), ...others],
    units: ["J", "g", "J/g·°C", "°C"],
    template: [{ v: "Q" }, "=", { v: "m" }, "*", { v: "c" }, "*", { v: "ΔT" }],
    before: energy && {
      variable: "Q", ask: "Is energy released or absorbed?", options: ["Released", "Absorbed"],
      right: isReleased ? "Released" : "Absorbed", hint: "Look for the word in the problem.",
      strongHint: `The problem says "${isReleased ? "releases" : "absorbs"}."`, because: signRule,
    },
  };
}
