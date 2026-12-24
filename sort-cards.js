/*
  Cards for Sort It, by chapter. Each round deals 5 from each pile, so keep at least 5 in each.
  inARound changes how many cards are dealt from all the piles together.
  goes changes "goes in" in the hint.
  draw makes a picture to go under the text (Chapters 12 and 14).
  text is the card, why explains it, and short is its name in the hint (leave it out to use text).
*/
const PREFIXED = { m: ["cm", "mm", "km", "dm", "hm", "dam"], g: ["cg", "mg", "kg", "dg", "dag"], L: ["mL", "cL", "dL", "hL"] };

/* [equation, balanced coefficients, coefficients that do not work] */
const BALANCING = [
  ["N₂ + H₂ → NH₃", [1, 3, 2], [1, 1, 2]], ["H₂ + O₂ → H₂O", [2, 1, 2], [1, 1, 1]], ["Al + Cl₂ → AlCl₃", [2, 3, 2], [1, 3, 1]],
  ["K + O₂ → K₂O", [4, 1, 2], [2, 1, 2]], ["CH₄ + O₂ → CO₂ + H₂O", [1, 2, 1, 2], [1, 1, 1, 2]], ["Mg + HCl → MgCl₂ + H₂", [1, 2, 1, 1], [1, 1, 1, 1]],
  ["Fe + O₂ → Fe₂O₃", [4, 3, 2], [2, 3, 2]], ["KClO₃ → KCl + O₂", [2, 2, 3], [1, 1, 3]], ["C₂H₄ + O₂ → CO₂ + H₂O", [1, 3, 2, 2], [1, 2, 2, 2]],
  ["Na + Cl₂ → NaCl", [2, 1, 2], [1, 1, 2]], ["H₂S + O₂ → SO₂ + H₂O", [2, 3, 2, 2], [2, 2, 2, 2]], ["SO₂ + O₂ → SO₃", [2, 1, 2], [1, 1, 1]],
];
const BALANCING_IONS = [
  ["Ca(OH)₂ + HNO₃ → Ca(NO₃)₂ + H₂O", [1, 2, 1, 2], [1, 1, 1, 2]], ["K₂SO₄ + Ba(NO₃)₂ → BaSO₄ + KNO₃", [1, 1, 1, 2], [1, 1, 1, 1]],
  ["NaOH + MgCl₂ → NaCl + Mg(OH)₂", [2, 1, 2, 1], [1, 1, 2, 1]], ["AgNO₃ + K₃PO₄ → Ag₃PO₄ + KNO₃", [3, 1, 1, 3], [1, 1, 1, 3]],
  ["Mg + AgNO₃ → Ag + Mg(NO₃)₂", [1, 2, 2, 1], [1, 2, 1, 1]], ["Al + Pb(NO₃)₂ → Pb + Al(NO₃)₃", [2, 3, 3, 2], [1, 3, 3, 1]],
  ["Al(OH)₃ + H₂SO₄ → Al₂(SO₄)₃ + H₂O", [2, 3, 1, 6], [2, 3, 1, 3]], ["(NH₄)₂SO₄ + BaCl₂ → BaSO₄ + NH₄Cl", [1, 1, 1, 2], [1, 1, 1, 1]],
];

/* Metals that can be alone, and what each metal (or H) is with when it is in a compound. */
const ALONE = ["Mg", "Al", "Zn", "Fe", "Ni", "Pb", "Cu", "Ag"];
const COMPOUNDS = { K: "KBr", Ca: "CaCl₂", Na: "NaCl", Mg: "MgCl₂", Al: "Al(NO₃)₃", Zn: "ZnCl₂", Ni: "NiCl₂", Pb: "Pb(NO₃)₂", H: "HCl", Cu: "CuCl₂", Ag: "AgNO₃" };

/* [formula, the rule in SOLUBILITY, the exception if there is one] */
const SOLIDS = [
  ["AgCl", "Cl", "Ag is silver."], ["PbCl₂", "Cl", "Pb is lead."], ["AgBr", "Br", "Ag is silver."],
  ["BaSO₄", "SO₄", "Ba is barium."], ["SrSO₄", "SO₄", "Sr is strontium."], ["PbSO₄", "SO₄", "Pb is lead."],
  ["CaCO₃", "CO₃"], ["MgCO₃", "CO₃"], ["Ag₃PO₄", "PO₄"], ["Ca₃(PO₄)₂", "PO₄"], ["Mg(OH)₂", "OH"], ["Al(OH)₃", "OH"], ["CuS", "S"], ["PbS", "S"],
];
const DISSOLVED = [
  ["NaCl", "alkali"], ["K₂CO₃", "alkali"], ["Na₃PO₄", "alkali"], ["NaOH", "alkali"], ["K₂S", "alkali"], ["NH₄Cl", "NH₄"], ["(NH₄)₂CO₃", "NH₄"],
  ["AgNO₃", "NO₃"], ["Pb(NO₃)₂", "NO₃"], ["Ca(NO₃)₂", "NO₃"], ["MgCl₂", "Cl"], ["CuCl₂", "Cl"], ["CaBr₂", "Br"], ["MgSO₄", "SO₄"], ["CuSO₄", "SO₄"],
  ["Ba(OH)₂", "OH", "Ba is barium."],
];

/* Chapter 5 compounds, the way compounds.js takes them. */
const SORT_COMPOUNDS = [
  ["Ca", "Cl"], ["Na", "OH"], ["K", "Br"], ["Mg", "SO₄"], ["Ag", "NO₃"], ["Zn", "S"], ["Al", "F"], ["Ba", "CO₃"], ["Li", "O"],
  ["NH₄", "Cl"], ["NH₄", "SO₄"], ["NH₄", "NO₃"],
  ["Fe", "Cl", 3], ["Cu", "SO₄", 2], ["Pb", "O", 4], ["Ni", "OH", 2], ["Sn", "F", 2], ["Co", "N", 3], ["Cr", "PO₄", 3], ["Mn", "O", 2],
  ["C", "O", [1, 2]], ["N", "O", [2, 4]], ["S", "F", [1, 6]], ["P", "Cl", [1, 3]], ["C", "Cl", [1, 4]], ["N", "F", [1, 3]], ["P", "O", [2, 5]],
  ["H", "F"], ["H", "Cl"], ["H", "Br"], ["H", "I"], ["H", "S"], ["H", "N"],
];

const SORTS = {
  2: {
    piles: ["1", "10ˣ"], ask: "Which number goes with this unit?",
    cards: () => Object.entries(PREFIXED).flatMap(([base, all]) => shuffle(all).slice(0, 3).flatMap((prefixed) => [
      { text: prefixed, ask: `The fraction bar has ${prefixed} and ${base}. Which number goes with ${prefixed}?`, pile: "1", short: prefixed, goes: "goes with", why: "1 goes with the prefix." },
      { text: base, ask: `The fraction bar has ${prefixed} and ${base}. Which number goes with ${base}?`, pile: "10ˣ", short: base, goes: "goes with", why: `${base} is the base. 10ˣ goes with the base.` },
    ])),
  },
  3: {
    piles: ["Metal", "Nonmetal"], ask: "Use your periodic table. Is it a metal or a nonmetal?",
    cards: () => SYMBOL_GROUPS.flat().filter((symbol) => symbol !== "H").map((symbol) => {
      const [name] = ELEMENT_LIST[symbol];
      const isNonmetal = NONMETAL_SYMBOLS.includes(symbol);
      return {
        text: pickOne([symbol, name]), pile: isNonmetal ? "Nonmetal" : "Metal",
        why: `${capital(name)}, ${symbol}, is on the ${isNonmetal ? "right" : "left"} side of the staircase.`,
      };
    }),
  },
  5: {
    piles: ["Type 1", "Type 2", "Type 3", "Acid"], inARound: 12, ask: "Look at the first element. Which type is it?",
    cards: () => SORT_COMPOUNDS.map((what) => {
      const { formula, name, typeName, firstWhy } = compound(...what);
      return { text: pickOne([formula, name]), pile: typeName, why: firstWhy };
    }),
  },
  6: {
    piles: ["Balanced", "Not balanced"], ask: "Count each side. Is this equation balanced?",
    cards: () => shuffle([...shuffle(BALANCING).slice(0, 4), ...shuffle(BALANCING_IONS).slice(0, 6)]).map(([equation, right, wrong], i) => {
      const isBalanced = i % 2 === 0;
      const coefs = isBalanced ? right : wrong;
      const [left, other] = countSides(equation, coefs);
      const off = lastHandO(Object.keys(left)).find((unit) => left[unit] !== other[unit]);
      const written = writeEquation(equation, coefs);
      return {
        text: written, pile: isBalanced ? "Balanced" : "Not balanced",
        why: isBalanced ? `${listCounts(left)} on both sides.` : `${off} = ${left[off]} on the left and ${other[off]} on the right.`,
      };
    }),
  },
  "6-react": {
    piles: ["Reaction", "No reaction"], ask: "Use your activity series. Will there be a reaction?",
    cards: () => ALONE.flatMap((alone) => Object.entries(COMPOUNDS)
      .filter(([inside]) => inside !== alone && !(alone === "Pb" && inside === "H"))
      .map(([inside, compound]) => {
        const isHigher = ACTIVITY.indexOf(alone) < ACTIVITY.indexOf(inside);
        return {
          text: `${alone} + ${compound} → ?`, pile: isHigher ? "Reaction" : "No reaction",
          why: isHigher
            ? `${alone} is higher than ${inside} on the activity series, so ${alone} takes the place of ${inside}.`
            : `${alone} is lower than ${inside} on the activity series, so ${alone} can't take its place.`,
        };
      })),
  },
  "6-solid": {
    piles: ["Solid (s)", "Dissolved (aq)"], ask: "Use your solubility rules. Is this a solid, or is it dissolved?",
    cards: () => [[SOLIDS, "Solid (s)"], [DISSOLVED, "Dissolved (aq)"]].flatMap(([list, pile]) => list.map(([text, rule, exception]) => ({
      text, pile, why: SOLUBILITY[rule] + (exception ? ` ${exception}` : ""),
    }))),
  },
  8: {
    piles: ["Molar mass", "Avogadro's number"], ask: "Which one do you use for this step?",
    cards: () => {
      const list = [
        { text: "It always goes with grams (g).", pile: "Molar mass", why: "Molar mass always goes with g." },
        { text: "It always goes with molecules (mc).", pile: "Avogadro's number", why: "Avogadro's number always goes with mc." },
        { text: "Add it up with the periodic table.", pile: "Molar mass", why: "Each element's mass is on the periodic table." },
        { text: "6.02 × 10²³", pile: "Avogadro's number", why: "It always goes with mc." },
      ];
      const steps = [["g", "mol"], ["mol", "g"], ["mc", "mol"], ["mol", "mc"]];
      shuffle(["CO₂", "H₂O", "NH₃", "NaCl", "CH₄", "Ca(OH)₂", "H₂SO₄", "MgCl₂"]).forEach((chemical, i) => {
        const [from, to] = steps[i % 4];
        const isMass = i % 4 < 2;
        list.push({
          text: `${from} ${chemical} → ${to} ${chemical}`, pile: isMass ? "Molar mass" : "Avogadro's number",
          why: isMass ? "This step has g. Molar mass goes with g." : "This step has mc. Avogadro's number goes with mc.",
        });
      });
      return list;
    },
  },
  9: {
    piles: ["LR", "EX"], ask: "Is this the LR or the EX?",
    cards: () => {
      const list = [
        { text: "The chemical that makes less", pile: "LR", why: "LR makes less." },
        { text: "The chemical that makes extra", pile: "EX", why: "EX makes extra." },
        { text: "The chemical that tells us the max amount of product", pile: "LR", why: "The max amount is the amount made by the LR." },
      ];
      for (let i = 0; i < 12; i++) {
        const { product, reactants } = pickLimiting();
        const [less, more] = [...reactants].sort((a, b) => a.makes - b.makes);
        const isLess = i % 2 === 0;
        const { name } = isLess ? less : more;
        list.push({
          text: reactants.map((one) => `${one.name} makes ${show(one.makes)} g of ${product}.`).join(" "),
          ask: `Is ${name} the LR or the EX?`, short: name, pile: isLess ? "LR" : "EX",
          why: isLess ? `${name} made less.` : `${name} made extra.`,
        });
      }
      return list;
    },
  },
  10: {
    piles: ["Negative", "Positive"], ask: "Is the energy negative or positive?",
    cards: () => {
      const out = "Released means negative.";
      const taken = "Absorbed means positive.";
      const cools = "It cools down, so ΔT is negative and energy is released.";
      const warms = "It warms up, so ΔT is positive and energy is absorbed.";
      const temps = () => { const low = pickNumber(18, 30); return [degrees(low), degrees(tidy(low + pickNumber(40, 65)))]; };
      const card = (pile, why) => (text) => ({ text, pile, why });
      const [a, b, c, d] = [temps(), temps(), temps(), temps()];
      return [
        ...[`When 1 mol of CH₄ burns, 890 kJ is released.`, "When 2 mol of Mg burns, 1204 kJ is released.", "When 1 mol of NaOH dissolves, 44500 J is released.",
          `A piece of metal releases ${show(pickNumber(400, 950))} J of energy.`].map(card("Negative", out)),
        ...["When 1 mol of CaCO₃ breaks down, 178 kJ is absorbed.", "When 1 mol of H₂O melts, 6010 J is absorbed.", "When 1 mol of NH₄NO₃ dissolves, 25700 J is absorbed.",
          `A piece of metal absorbs ${show(pickNumber(400, 950))} J of energy.`].map(card("Positive", taken)),
        ...[`Aluminum cools from ${a[1]} to ${a[0]}.`, `Water cools from ${b[1]} to ${b[0]}.`].map(card("Negative", cools)),
        ...[`Copper warms up from ${c[0]} to ${c[1]}.`, `Water warms up from ${d[0]} to ${d[1]}.`].map(card("Positive", warms)),
      ];
    },
  },
  12: {
    piles: ["Polar", "Nonpolar"], ask: "Is this molecule polar or nonpolar?",
    cards: () => Object.keys(MOLECULES).filter((formula) => formula !== "O₃").map((formula) => {
      const one = makeMolecule(formula);
      return { text: formula, short: formula, goes: "is", pile: one.isPolar ? "Polar" : "Nonpolar", why: whyPolar(one), draw: () => drawLewis(one.drawing, { isShaped: true }) };
    }),
  },
  "14-forces": {
    piles: ["LDF", "DDI", "H-B"], inARound: 9, ask: "Use your flowchart. Which force is it?",
    cards: () => FORCE_EXAMPLES.map(makeForce).map(({ formula, force, isPolar, whyPolar: why, whyH, draw }) => ({
      text: formula, short: formula, goes: "has", pile: force.short, why: `${why} It is ${isPolar ? "polar" : "nonpolar"}.${isPolar ? ` ${whyH}` : ""}`, draw,
    })),
  },
  "14-solids": {
    piles: ["Metallic", "Covalent Network", "Ionic", "Molecular"], inARound: 12, ask: "Use your flowchart. Which type of solid is it?",
    cards: () => SOLID_EXAMPLES.map(makeSolid).map(({ formula, solid, whyCount, whyKind }) => ({
      text: formula, short: formula, goes: "is", pile: solid, why: `${whyCount} ${whyKind}`,
    })),
  },
  14: {
    piles: ["Slanted", "Flat"], ask: "Is this line segment slanted or flat?",
    cards: () => {
      const up = "The temperature goes up, so it is slanted.";
      const same = "The temperature stays the same, so it is flat.";
      const card = (pile) => ([text, why]) => ({ text, pile, why });
      return [
        ...[
          [`Ice warms up from −${degrees(pickNumber(30, 45))} to −${degrees(pickNumber(5, 20))}.`, up],
          [`Liquid water warms up from ${degrees(pickNumber(15, 35))} to ${degrees(pickNumber(55, 85))}.`, up],
          [`Water vapor warms up from ${degrees(pickNumber(105, 120))} to ${degrees(pickNumber(135, 165))}.`, up],
          ["Q = m * c * ΔT", "It has ΔT, so the temperature changes."],
          ["The temperature goes up.", "On the graph, the line goes up."],
          ["Use 2.06 J/g·°C", "That is c for a solid."],
          ["Use 4.184 J/g·°C", "That is c for a liquid."],
          ["Use 2.03 J/g·°C", "That is c for a gas."],
        ].map(card("Slanted")),
        ...[
          ["Water goes from a solid to a liquid at 0°C.", same],
          ["Water goes from a liquid to a gas at 100°C.", same],
          ["Fusion (fus)", "Fusion happens at 0°C. The temperature stays the same."],
          ["Vaporization (vap)", "Vaporization happens at 100°C. The temperature stays the same."],
          ["Q = m * ΔH", "It does not have ΔT. The temperature does not change."],
          ["The temperature stays the same.", "On the graph, the line does not go up."],
          ["Use 334 J/g", "That is ΔH for fusion."],
          ["Use 2260 J/g", "That is ΔH for vaporization."],
        ].map(card("Flat")),
      ];
    },
  },
};
