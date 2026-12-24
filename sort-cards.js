/*
  Cards for Sort It, by chapter. Each round deals 5 from each pile, so keep at least 5 in each.
  text is the card, why explains it, and short is its name in the hint (leave it out to use text).
*/
const SORTS = {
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
