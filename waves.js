/* Chapter 11: E = h * v and c = λ * v. h and c are constants, so they are always on the list. */
const WAVE_EQUATIONS = { Energy: "E = h * v", Wavelength: "c = λ * v" };

function makeProblem(given) {
  const { energy, wavelength, frequency, find, isPerSecond, level } = given;
  const isEnergy = energy !== undefined || find === "E";
  const constant = (symbol, name, value, unit) => ({
    symbol, name, value, unit, tip: `${symbol} is a constant. It is always the same number.`,
    hint: () => `${symbol} is measured in ${unit}. It never changes.`,
    strongHint: `${symbol} is always ${withUnit(value, unit)}.`, because: `${symbol} is always ${withUnit(value, unit)}.`,
  });
  const h = constant("h", "Planck's constant", 6.63e-34, "J·s");
  const c = constant("c", "the speed of light", 3e8, "m/s");
  const v = {
    symbol: "v", name: "frequency", unit: "Hz", value: frequency, unitHint: "Frequency is in Hz.",
    tip: "v is frequency. Look for Hz or s⁻¹.",
    ...(isPerSecond ? { option: withUnit(frequency, "s⁻¹"), because: "v is frequency. s⁻¹ is the same as Hz." } : {}),
  };
  const E = { symbol: "E", name: "energy", unit: "J", value: energy, unitHint: "Energy is in joules." };
  const wavelengthPart = { symbol: "λ", name: "wavelength", unit: "m", value: wavelength, unitHint: "Wavelength is in meters." };
  const [first, second] = isEnergy ? [E, h] : [c, wavelengthPart];
  const known = [first, second, v].filter((one) => one.value !== undefined);
  // The common mistakes: 2 numbers in the wrong places, or the other constant. (h * v and v * h are both right, so don't use that.)
  const write = (one) => (one === h ? show(c.value) : one === c ? show(h.value) : one.value === undefined ? "x" : show(one.value));
  return {
    ...given, variables: [first, second, v], solve: "multiply",
    numbers: [...new Set([...known.filter((one) => one !== h && one !== c).map(matchAnswer), withUnit(h.value, h.unit), withUnit(c.value, c.unit)])],
    units: ["J", "Hz", "m", "m/s"],
    template: [{ v: first.symbol }, "=", { v: second.symbol }, "*", { v: "v" }],
    wrong: [[first.symbol, second.symbol], [first.symbol, "v"], `${write(first)} = ${write(second)} * ${write(v)}`],
    laws: level === "Warm up" ? undefined : WAVE_EQUATIONS,
    equationName: isEnergy ? "Energy" : "Wavelength",
  };
}
