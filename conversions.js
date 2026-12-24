/*
  Chapter 2 practice: turns "5.73 ft to in" and a pathway into the same format as the other chapters.
  Conversion factors match the Chapter 2 cheat sheet.
*/
const ENGLISH = {
  length: ["12 in = 1 ft", "3 ft = 1 yd", "5280 ft = 1 mile", "1 in = 2.54 cm", "1.61 km = 1 mile"],
  volume: ["0.946 L = 1 qt", "946 mL = 1 qt", "1 mL = 1 cm³"],
  mass: ["16 oz = 1 lb", "454 g = 1 lb"],
};

/* The 10ˣ always goes with the base unit: 1 cg = 10⁻² g. */
const PREFIXES = { m: -3, c: -2, d: -1, da: 1, h: 2, k: 3 };

/* "12 in = 1 ft" becomes { in: 12, ft: 1 }. */
const numbersIn = (factor) => Object.fromEntries(
  factor.split(" = ").map((side) => side.split(" ")).map(([number, unit]) => [unit, Number(number)]),
);

const swap = (factor) => {
  const [[a, x], [b, y]] = Object.entries(numbersIn(factor));
  return `${y} ${a} = ${x} ${b}`;
};

/* One fraction bar of an English conversion. */
function englishBar(from, to, factors) {
  const fact = factors.find((factor) => from in numbersIn(factor) && to in numbersIn(factor));
  const numbers = numbersIn(fact);
  const isSwap = (choice) => choice === swap(fact);
  return {
    use: "factor", top: numbers[to], bottom: numbers[from], fact,
    others: [...new Set([swap(fact), ...shuffle(factors), ...shuffle(Object.values(ENGLISH).flat())])],
    hint: (choice) => (isSwap(choice)
      ? "You have the right numbers, but they are on the wrong units. Check your map."
      : `Find the line between ${from} and ${to} on your map.`),
    strongHint: `Look for the one with both units, ${from} and ${to}: ${fact}.`,
    numberHint: (unit) => `Look at ${fact}. What number is next to ${unit}?`,
  };
}

/* One fraction bar of a metric conversion, between a prefix and the base unit. */
function metricBar(from, to, base) {
  const prefixed = from === base ? to : from;
  const power = PREFIXES[prefixed.slice(0, -base.length)];
  const ten = (n) => `10${raise(n)}`;
  const fact = `1 ${prefixed} = ${ten(power)} ${base}`;
  const swapped = `1 ${base} = ${ten(power)} ${prefixed}`;
  const wrongSign = `1 ${prefixed} = ${ten(-power)} ${base}`;
  const another = Object.values(PREFIXES).filter((n) => Math.abs(n) !== Math.abs(power));
  const isPrefix = (unit) => unit === prefixed;
  return {
    use: "factor", fact,
    top: isPrefix(to) ? 1 : 10 ** power,
    bottom: isPrefix(from) ? 1 : 10 ** power,
    commonMistake: 10 ** -power, // the small number with the wrong sign
    others: [swapped, wrongSign, `1 ${prefixed} = ${ten(shuffle(another)[0])} ${base}`],
    hint: (choice) => {
      if (choice === swapped) return "1 goes with the prefix. 10ˣ goes with the base.";
      if (choice === wrongSign) return `Check the small number on the 10 for ${prefixed}. Is it negative on your map?`;
      return `Find ${prefixed} on your map. What 10ˣ is on its line?`;
    },
    strongHint: `${prefixed} has the prefix, so it gets the 1. ${base} is the base, so it gets ${ten(power)}.`,
    numberHint: (unit) => (isPrefix(unit)
      ? `${unit} has a prefix. What number goes with the prefix?`
      : `${unit} is the base. What goes with the base?`),
    numberBecause: (unit) => (isPrefix(unit) ? "1 goes with the prefix." : "10ˣ goes with the base."),
  };
}

/* Which conversion factor, then where each number goes. */
function factorQuestions(bar, n, path) {
  const [from, to] = [path[n - 1][0], path[n][0]];
  const place = (where, unit) => {
    const right = show(bar[where]);
    const other = show(bar[where === "top" ? "bottom" : "top"]);
    return {
      ask: `What number goes with ${unit}?`,
      tip: bar.fact,
      key: `${n}-${where}-number`, slot: `${n}-${where}`,
      right,
      options: choices(right, [other, ...[bar.commonMistake, ...shuffle(problem.numberBank)].filter(Boolean).map(show)]),
      hint: () => bar.numberHint(unit),
      strongHint: `${bar.fact}. The number next to ${unit} is ${right}.`,
      because: bar.numberBecause ? bar.numberBecause(unit) : `${right} goes with ${unit}.`,
      done: (s) => { s.numbers[`${n}-${where}`] = true; },
    };
  };
  return [{
    ask: "What conversion factor do I need for this fraction bar?",
    tip: `The units are ${to} and ${from}.`,
    key: `${n}-which`, slot: `${n}-bar`,
    right: bar.fact,
    options: choices(bar.fact, bar.others),
    hint: bar.hint,
    strongHint: bar.strongHint,
    because: `${bar.fact} has both units.`,
    done: () => {},
  }, place("top", to), place("bottom", from)];
}

function conversion({ level, given, path, base }) {
  const isMetric = Boolean(base);
  const [first, last] = [path[0], path.at(-1)];
  const powers = path.map((unit) => PREFIXES[unit.slice(0, -1)]).filter(Boolean);
  const typing = [...new Set(powers)].map((n) => `10${raise(n)} as 1E${n}`).join(" and ");
  const factors = isMetric ? [] : Object.values(ENGLISH).find((list) => list.some((f) => first in numbersIn(f)));
  return {
    level, given, isMetric,
    question: `Convert ${given} ${first} to ${last}.`,
    path: path.map((unit) => [unit, ""]),
    bars: path.slice(1).map((to, i) => (isMetric ? metricBar(path[i], to, base) : englishBar(path[i], to, factors))),
    sigFigs: 3,
    unitBank: isMetric
      ? [...Object.keys(PREFIXES).map((prefix) => prefix + base), base]
      : [...new Set(factors.flatMap((factor) => Object.keys(numbersIn(factor))))],
    numberBank: isMetric
      ? Object.values(PREFIXES).map((power) => 10 ** power)
      : [...new Set(factors.flatMap((factor) => Object.values(numbersIn(factor))))],
    numbersTip: isMetric
      ? "1 goes with the prefix. 10ˣ goes with the base."
      : "What conversion factor do I need for each fraction bar?",
    tip: `${isMetric ? `Type ${typing}. Use the EE or EXP button to get the E. ` : ""}Round to 3 significant figures.`,
    givenQuestion: { strongHint: `The question says ${given} ${first}.` },
    unknownQuestion: {
      hint: (choice) => (choice === first
        ? "That is the given. What are we changing it to?"
        : "Look at the end of the question. What comes after the word “to”?"),
      strongHint: `The question says: convert to ${last}.`,
      because: "The unknown is what we are changing to.",
    },
    pathHints: (here, next) => {
      if (!isMetric) return [`Find ${here} on your map. What is it next to?`, `Move from ${here} to ${next}. They are next to each other on the map.`];
      return next === base
        ? ["Go to the base unit first. It is in the middle of your map.", `The base unit is ${base}.`]
        : ["We are at the base unit. What unit is in the unknown?", `The unknown is ${next}.`];
    },
  };
}

const PROBLEMS = SETS[document.body.dataset.set].map(conversion);
