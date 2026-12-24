/*
  Chapters 3, 4 and 5: the elements, the polyatomic ions, and the rules for names and formulas.
  Used by the practice pages (naming.js) and the Chapter 5 games.
*/

/* Type 1 metals: name, charge and where to find it. */
const TYPE_1_METALS = {
  Li: ["lithium", 1, "column 1"], Na: ["sodium", 1, "column 1"], K: ["potassium", 1, "column 1"],
  Be: ["beryllium", 2, "column 2"], Mg: ["magnesium", 2, "column 2"], Ca: ["calcium", 2, "column 2"],
  Sr: ["strontium", 2, "column 2"], Ba: ["barium", 2, "column 2"],
  Ag: ["silver", 1], Zn: ["zinc", 2], Al: ["aluminum", 3],
};

/* Type 2 metals. The Roman numeral tells the charge. Class puts lead and tin with the transition metals. */
const TYPE_2_METALS = {
  Ti: "titanium", V: "vanadium", Cr: "chromium", Mn: "manganese", Fe: "iron", Co: "cobalt", Ni: "nickel",
  Cu: "copper", Sn: "tin", W: "tungsten", Au: "gold", Pb: "lead",
};

/* Nonmetals: name, the name with -ide, charge, and the name in an acid. */
const NONMETALS = {
  C: ["carbon", "carbide", 4], N: ["nitrogen", "nitride", 3, "nitric"], O: ["oxygen", "oxide", 2],
  F: ["fluorine", "fluoride", 1, "fluoric"], P: ["phosphorus", "phosphide", 3, "phosphoric"], S: ["sulfur", "sulfide", 2, "sulfuric"],
  Cl: ["chlorine", "chloride", 1, "chloric"], Se: ["selenium", "selenide", 2, "selenic"],
  Br: ["bromine", "bromide", 1, "bromic"], I: ["iodine", "iodide", 1, "iodic"],
};

/* The polyatomic ion sheet. Ions in the same list are easy to mix up. */
const ION_SHEET = [
  [["NO₃", "nitrate", 1], ["NO₂", "nitrite", 1]],
  [["SO₄", "sulfate", 2], ["SO₃", "sulfite", 2]],
  [["PO₄", "phosphate", 3], ["CO₃", "carbonate", 2]],
  [["CrO₄", "chromate", 2], ["Cr₂O₇", "dichromate", 2]],
  [["OH", "hydroxide", 1], ["C₂H₃O₂", "acetate", 1], ["NH₄", "ammonium", 1, "⁺"]],
  [["ClO₄", "perchlorate", 1], ["ClO₃", "chlorate", 1]],
  [["ClO₂", "chlorite", 1], ["ClO", "hypochlorite", 1]],
];
const IONS = Object.fromEntries(ION_SHEET.flat().map(([ion, ...rest]) => [ion, rest]));

const PREFIX_LIST = ["", "mono", "di", "tri", "tetra", "penta", "hexa", "hepta", "octa", "nona", "deca"];
const ROMAN = ["", "I", "II", "III", "IV", "V", "VI"];
const COMPOUND_TYPES = ["Type 1", "Type 2", "Type 3", "Acid"];

const smallText = (n) => (n > 1 ? [...String(n)].map((d) => "₀₁₂₃₄₅₆₇₈₉"[d]).join("") : "");
const chargeText = (n, sign) => `${"⁰¹²³⁴⁵⁶"[n]}${sign}`;
const commonFactor = (a, b) => (b ? commonFactor(b, a % b) : a);

/* "tetra" and "oxide" become "tetroxide". Only oxide drops the a or o. */
const withPrefix = (n, word) => (word === "oxide" ? PREFIX_LIST[n].replace(/[ao]$/, "") : PREFIX_LIST[n]) + word;

/* A symbol or ion with its small number. An ion needs parentheses when there is more than 1. */
const withCount = (symbol, n) => (IONS[symbol] && n > 1 ? `(${symbol})${smallText(n)}` : symbol + smallText(n));

/* The charge on an ion or element, such as Na¹⁺ or (NO₃)¹⁻. */
const withCharge = (symbol, n, sign) => `${IONS[symbol] ? `(${symbol})` : symbol}${chargeText(n, sign)}`;

/*
  Works out everything about a compound.
    Type 1     compound("Ca", "Cl")
    Ammonium   compound("NH₄", "Cl")          acts like Type 1
    Carbon     compound("C", "Cl")            Chapter 4 only: carbon is 4+ and criss crosses
    Type 2     compound("Fe", "Br", 3)        3 is the charge of the metal
    Type 3     compound("P", "Br", [2, 6])    how many of each
    Acid       compound("H", "Cl")
*/
function compound(first, second, extra) {
  const isIon = second in IONS;
  const charge = isIon ? IONS[second][1] : NONMETALS[second][2];
  const nonmetalIde = isIon ? IONS[second][0] : NONMETALS[second][1];
  const each = { first, second, isIon, charge, ide: nonmetalIde };
  if (Array.isArray(extra)) {
    const [name] = NONMETALS[first];
    Object.assign(each, {
      type: 3, firstName: name, counts: extra, raw: extra,
      words: [(extra[0] > 1 ? PREFIX_LIST[extra[0]] : "") + name, withPrefix(extra[1], nonmetalIde)],
      firstWhy: `${first} is a nonmetal, and so is ${second}.`,
    });
  } else if (first === "H") {
    Object.assign(each, {
      type: 4, firstName: "hydrogen", firstCharge: 1, words: ["hydro", `${NONMETALS[second][3]} acid`],
      firstWhy: "It starts with hydrogen.",
    });
  } else if (first === "NH₄") {
    Object.assign(each, {
      type: 1, firstName: "ammonium", firstCharge: 1, words: ["ammonium", nonmetalIde],
      firstWhy: "NH₄ is ammonium. Ammonium acts like Type 1.",
    });
  } else if (first === "C") {
    Object.assign(each, { type: 1, firstName: "carbon", firstCharge: 4, words: ["carbon", nonmetalIde], firstWhy: "" });
  } else if (first in TYPE_1_METALS) {
    const [name, own, column] = TYPE_1_METALS[first];
    Object.assign(each, {
      type: 1, firstName: name, firstCharge: own, words: [name, nonmetalIde],
      firstWhy: column ? `${first} is in ${column}.` : `${first} is one of the 3 extras: Ag, Zn and Al.`,
    });
  } else {
    const name = TYPE_2_METALS[first];
    Object.assign(each, {
      type: 2, firstName: name, firstCharge: extra, words: [`${name} (${ROMAN[extra]})`, nonmetalIde],
      firstWhy: ["Pb", "Sn"].includes(first) ? `${first} goes with the transition metals.` : `${first} is a transition metal.`,
    });
  }
  if (each.type !== 3) {
    each.raw = [charge, each.firstCharge]; // criss cross
    const by = commonFactor(...each.raw);
    each.counts = each.raw.map((n) => n / by);
  }
  each.typeName = COMPOUND_TYPES[each.type - 1];
  each.name = each.type === 4 ? each.words.join("") : each.words.join(" ");
  each.pieces = [withCount(first, each.counts[0]), withCount(second, each.counts[1])];
  each.formula = each.pieces.join("");
  each.rawFormula = withCount(first, each.raw[0]) + withCount(second, each.raw[1]);
  each.simplifies = each.rawFormula !== each.formula;
  return each;
}
