/* Two reactants and how much product each one makes. Fix the Mistake and Sort It both use this. */
function pickLimiting() {
  const product = pickOne(Object.keys(pickLimiting.equations));
  const count = coefficients(pickLimiting.equations[product]);
  const names = Object.keys(count).filter((chemical) => chemical !== product);
  const wanted = pickNumber(20, 60); // about how much product to make
  const share = pickOne([0.55, 0.65, 0.75, 1.35, 1.5, 1.7]); // never close, so one clearly makes less
  const reactants = names.map((name, i) => {
    const mol = ((i ? wanted * share : wanted) / molarMass(product)) * (count[name] / count[product]);
    const grams = Number((mol * molarMass(name)).toPrecision(3));
    const makes = round((grams / molarMass(name)) * (count[product] / count[name]) * molarMass(product));
    return { name, grams, makes };
  });
  return { product, reactants };
}

pickLimiting.equations = {
  MgO: "2 Mg + O₂ → 2 MgO", "NH₃": "N₂ + 3 H₂ → 2 NH₃", NaCl: "2 Na + Cl₂ → 2 NaCl", "Al₂O₃": "4 Al + 3 O₂ → 2 Al₂O₃", "H₂O": "2 H₂ + O₂ → 2 H₂O",
};
