/*
  Pairs for Matching. Each page picks its set with data-set. deal() makes the pairs for one round.
  Each pair has left, right and hint. draw makes a picture to show in place of left (Chapter 12). Every right side in a round must be different.
*/
const makePair = ([left, right, hint]) => ({ left, right, hint });
const dealSix = (list) => shuffle(list).slice(0, 6).map(makePair);

/* How many each chemical breaks into, with how to count it. */
const PIECES = {
  1: [["CO₂", "C and O"], ["C₆H₁₂O₆", "C, H and O"], ["C₁₂H₂₂O₁₁", "C, H and O"], ["NH₃", "N and H"]],
  2: [["NaCl", "1 Na and 1 Cl"], ["KCl", "1 K and 1 Cl"], ["KNO₃", "1 K and 1 NO₃"], ["NaOH", "1 Na and 1 OH"]],
  3: [["MgCl₂", "1 Mg and 2 Cl"], ["CaCl₂", "1 Ca and 2 Cl"], ["Na₂SO₄", "2 Na and 1 SO₄"], ["Cu₂O", "2 Cu and 1 O"], ["Ca(NO₃)₂", "1 Ca and 2 NO₃"]],
  4: [["AlCl₃", "1 Al and 3 Cl"], ["Al(NO₃)₃", "1 Al and 3 NO₃"], ["Na₃PO₄", "3 Na and 1 PO₄"]],
  5: [["Ca₃(PO₄)₂", "3 Ca and 2 PO₄"], ["Al₂(SO₄)₃", "2 Al and 3 SO₄"]],
};

/* One pair for each count, so every right side is different. all: { left, count, hint } */
function dealCounts(all, howMany = 6) {
  const byCount = {};
  shuffle(all).forEach((one) => { byCount[one.count] ||= one; });
  return shuffle(Object.values(byCount)).slice(0, howMany).map(({ left, count, hint }) => ({ left, right: String(count), hint }));
}

/* [coefficient, chemical, what to count] */
const COUNTING = {
  together: [
    [1, "Na₂SO₄", "SO₄"], [1, "Ca(NO₃)₂", "NO₃"], [2, "K₂CO₃", "CO₃"], [1, "Al(NO₃)₃", "NO₃"], [3, "NaOH", "OH"], [2, "Mg(OH)₂", "OH"], [2, "(NH₄)₂SO₄", "NH₄"],
    [2, "Ca₃(PO₄)₂", "PO₄"], [5, "KNO₃", "NO₃"], [2, "Al(OH)₃", "OH"], [3, "Ca(NO₃)₂", "NO₃"], [2, "Al₂(SO₄)₃", "SO₄"], [2, "K₃PO₄", "K"], [4, "Mg(OH)₂", "OH"],
    [4, "(NH₄)₂CO₃", "NH₄"], [3, "Al(NO₃)₃", "NO₃"], [5, "Ca(OH)₂", "OH"], [4, "Al(NO₃)₃", "NO₃"],
  ],
  separate: [
    [1, "NaNO₃", "N"], [1, "Mg(OH)₂", "O"], [2, "H₂O", "O"], [1, "Al(NO₃)₃", "N"], [3, "CO₂", "C"], [1, "K₃PO₄", "O"], [2, "(NH₄)₂SO₄", "N"], [5, "KNO₃", "N"],
    [1, "Ca(NO₃)₂", "O"], [3, "Ca(OH)₂", "H"], [2, "Al(OH)₃", "H"], [3, "CO₂", "O"], [2, "H₂SO₄", "O"], [2, "CH₄", "H"], [1, "Al(NO₃)₃", "O"], [3, "KNO₃", "O"],
    [5, "Mg(OH)₂", "O"], [5, "O₂", "O"], [2, "Ca(NO₃)₂", "O"], [3, "H₂SO₄", "O"],
  ],
};

const MATCHES = {
  "2-english": {
    ask: "Match the ones that are equal.",
    deal: () => dealSix([
      ["1 ft", "12 in"], ["1 yd", "3 ft"], ["1 in", "2.54 cm"], ["1 mL", "1 cm³"],
      ["1 mile", pickOne(["5280 ft", "1.61 km"])], ["1 lb", pickOne(["16 oz", "454 g"])], ["1 qt", pickOne(["0.946 L", "946 mL"])],
    ].map(([left, right]) => [left, right, `Your map says ${right} = ${left}.`])),
  },
  "2-metric": {
    ask: "Match the ones that are equal.",
    deal: () => {
      const base = pickOne(["m", "g", "L"]);
      return dealSix([["m", -3], ["c", -2], ["d", -1], ["da", 1], ["h", 2], ["k", 3]].map(([prefix, power]) => (
        [`1 ${prefix}${base}`, `10${raise(power)} ${base}`, `Find ${prefix}${base} on your map: 1 ${prefix}${base} = 10${raise(power)} ${base}.`])));
    },
  },
  3: {
    ask: "Match each element to its symbol.",
    // Symbols that are easy to mix up are dealt together.
    deal: () => shuffle(SYMBOL_GROUPS).slice(0, 2).flat().map((symbol) => {
      const [name, number] = ELEMENT_LIST[symbol];
      return { left: name, right: symbol, hint: `${capital(name)} is number ${number} on your periodic table.`, because: `${symbol} is ${name}.` };
    }),
  },
  5: {
    ask: "Match each polyatomic ion to its name.",
    // Ions that are easy to mix up are dealt together.
    deal: () => shuffle(ION_SHEET).slice(0, 3).flatMap((list) => shuffle(list).slice(0, 2)).map(([ion, name, charge, sign = "⁻"]) => ({
      left: withCharge(ion, charge, sign), right: name,
      hint: `Find ${withCharge(ion, charge, sign)} on your polyatomic ion sheet. Check the small numbers.`,
      because: `${withCharge(ion, charge, sign)} is ${name}.`,
    })),
  },
  6: {
    ask: "Match each one to its count.",
    deal: () => dealCounts(COUNTING[keepsIonsTogether ? "together" : "separate"].map(([coefficient, chemical, unit]) => {
      const { small, outside } = unitParts(chemical).find((part) => part.unit === unit);
      const count = coefficient * small * outside;
      const work = [coefficient, outside, small].filter((n) => n > 1);
      const name = coefficient > 1 ? `${coefficient} ${chemical}` : chemical;
      return { left: `${unit}${POLYATOMIC.includes(unit) ? "" : " atoms"} in ${name}`, count, hint: `${unit} in ${name}: ${work.length > 1 ? `${work.join(" × ")} = ` : ""}${count}.` };
    })),
  },
  8: {
    ask: "How many atoms are in 1 molecule?",
    deal: () => dealCounts(["O₂", "NaCl", "H₂O", "CO₂", "NH₃", "CH₄", "CaCO₃", "Mg(OH)₂", "K₂CO₃", "H₂SO₄", "H₃PO₄", "Ca(NO₃)₂", "C₃H₈", "Al(NO₃)₃", "Al(OH)₃", "Ca₃(PO₄)₂"].map((chemical) => {
      const count = countAtoms(chemical);
      return { left: chemical, count, hint: `${chemical}: ${atoms(chemical).map(([e]) => countingWork(chemical, e)).join(", ")}. That is ${count} atoms.` };
    })),
  },
  10: {
    ask: "Match each number to its variable.",
    deal: () => {
      const start = pickNumber(18, 28);
      const change = pickNumber(45, 65);
      return dealSix([
        [`${show(pickNumber(20, 80))} g`, "m", "g is the unit for mass, m."],
        [`${show(pickOne([0.385, 0.897, 0.449, 0.235]))} J/g·°C`, "c", "The longest unit, J/g·°C, goes with c."],
        [`${show(pickNumber(400, 950))} J`, "Q", "J is the unit for energy, Q."],
        [`Starts at ${degrees(start)}`, "T_i", "T_i is the initial temperature. Initial means the beginning."],
        [`Ends at ${degrees(tidy(start + change))}`, "T_f", "T_f is the final temperature. Final means the end."],
        [`Changes by ${degrees(change)}`, "ΔT", "ΔT is the change in temperature."],
      ]);
    },
  },
  11: {
    ask: "Match each element to the end of its electron configuration.",
    // Elements in the same section or column are dealt together.
    deal: () => shuffle([
      ["F", "Cl"], ["Na", "K"], ["Mg", "Ca"], ["C", "Si"], ["N", "P"], ["O", "S"], ["Fe", "Mn"], ["Co", "Ni"],
      ["Al", "Ga"], ["Br", "Se"], ["Ti", "V"], ["Ge", "As"], ["Ne", "Ar"], ["Li", "Be"], ["Sc", "Zn"], ["Kr", "I"],
    ]).slice(0, 3).flat().map((symbol) => {
      const [name] = ELEMENT_LIST[symbol];
      const [section, n] = electronParts(symbol).at(-1);
      return {
        left: `${name} (${symbol})`, right: writePart([section, n]),
        hint: `Find ${symbol} on your periodic table. What section is it in? Then count over from the start of that section.`,
        because: `${symbol} is number ${n} in the ${section} section.`,
      };
    }),
  },
  13: {
    ask: "Match each number to its variable.",
    deal: () => dealSix([
      [`${show(pickNumber(0.8, 4, 2))} atm`, "P", "atm is a unit for pressure, P."],
      [`${show(pickNumber(1, 9, 2))} L`, "V", "L is a unit for volume, V."],
      [`${show(pickNumber(0.2, 0.9, 3))} mol`, "n", "mol is the unit for moles of gas, n."],
      [`${show(pickNumber(280, 390))} K`, "T", "K is the unit for temperature, T."],
      [constantText("atm"), "R", "R is the ideal gas constant. It has the longest unit."],
      ["1 mol of gas at STP", "22.4 L", "At STP, 1 mol = 22.4 L."],
      ["°C to K", "Add 273", "To change °C to K, add 273."],
    ]),
  },
  14: {
    ask: "Match each one to its number or equation.",
    deal: () => dealSix([
      ["Solid", "2.06 J/g·°C", "For a solid, c is 2.06 J/g·°C."],
      ["Liquid", "4.184 J/g·°C", "For a liquid, c is 4.184 J/g·°C."],
      ["Gas", "2.03 J/g·°C", "For a gas, c is 2.03 J/g·°C."],
      ["Fusion (fus)", "334 J/g", "For fusion, at 0°C, ΔH is 334 J/g."],
      ["Vaporization (vap)", "2260 J/g", "For vaporization, at 100°C, ΔH is 2260 J/g."],
      ["Slanted", "Q = m * c * ΔT", "Slanted line segments use Q = m * c * ΔT."],
      ["Flat", "Q = m * ΔH", "Flat line segments use Q = m * ΔH."],
    ]),
  },
  12: {
    ask: "Match each shape to its geometry and bond angle.",
    deal: () => shuffle(SHAPES).slice(0, 6).map((shape) => ({
      left: `B = ${shape.b}, LP = ${shape.lp}`, right: shapeText(shape), draw: () => drawShape(shape, 0.6),
      hint: `Count again. This one has B = ${shape.b} and LP = ${shape.lp}.`, because: `B = ${shape.b} and LP = ${shape.lp} is ${shapeText(shape)}.`,
    })),
  },
  15: {
    ask: "Match each number to what it is.",
    deal: () => dealSix([
      [`${show(pickNumber(1, 6, 2))} M`, "Molarity", "Molarity uses a big M."],
      [`${show(pickNumber(1, 3, 2))} m`, "Molality", "Molality uses a small m."],
      [`${show(pickNumber(5, 30))}%`, "Mass percent", "Mass percent uses %."],
      [`${show(pickNumber(0.3, 0.9, 3))} kg water`, "kg solvent", "The solvent is the water. Molality uses kg solvent."],
      [`${show(pickNumber(1, 4, 2))} L`, "L solution", "L is a unit for volume. Molarity uses L solution."],
      [`${show(pickNumber(0.2, 0.9, 3))} mol NaCl`, "mol solute", "NaCl gets dissolved, so it is the solute."],
      ["0.512", "K_b", "The b means boiling. For water, that is 0.512."],
      ["1.858", "K_f", "The f means freezing. For water, that is 1.858."],
    ]),
  },
  "15-pieces": {
    ask: "How many would this break into?",
    deal: () => Object.entries(PIECES).map(([count, chemicals]) => {
      const [chemical, how] = pickOne(chemicals);
      const hint = count === "1"
        ? `${chemical} is ${how}. Those are nonmetals. 2+ nonmetals stay together as 1.`
        : `${chemical} has ${how}. ${chemicalHasIon(how) ? "A polyatomic ion stays together. " : ""}Count them all.`;
      return { left: chemical, right: count, hint, because: `${chemical}: ${count === "1" ? "2+ nonmetals stay together" : how}, so i = ${count}.` };
    }),
  },
};

/* NO₃, SO₄, PO₄ and OH are polyatomic ions. */
function chemicalHasIon(text) {
  return /NO₃|SO₄|PO₄|OH/.test(text);
}
