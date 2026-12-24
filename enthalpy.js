/*
  Chapter 10 practice: turns a word problem about energy into the same format as the other chapters.
  Released energy is negative and absorbed energy is positive.
*/
const JOULES_IN_A_CALORIE = 4.184;

function enthalpy({ level, chemical, mass, story, ask, energy, given, path }) {
  const [moles, size, energyUnit, direction] = energy;
  const isReleased = direction === "released";
  const signed = (n) => (isReleased ? -n : n);
  const isEnergy = (unit) => ["cal", "J", "kJ"].includes(unit);
  const withChemical = (unit) => [unit, isEnergy(unit) ? "" : chemical];
  const units = path.map(withChemical);
  const [first, last] = [units[0], units.at(-1)];
  const givenNumber = isEnergy(first[0]) ? signed(given) : given;
  const amount = signed(size);
  const mol = `mol ${chemical}`;
  const energyFact = `${moles} ${mol} = ${show(amount)} ${energyUnit}`;
  const calorieFact = "1 cal = 4.184 J";
  const signRule = isReleased ? "Released means negative." : "Absorbed means positive.";

  /* The conversion factor from the word problem. */
  const energyBar = (to) => {
    const wrongSign = `${moles} ${mol} = ${show(-amount)} ${energyUnit}`;
    const swapped = `${show(amount)} ${mol} = ${moles} ${energyUnit}`;
    return {
      use: "factor", fact: energyFact, note: energyFact,
      top: isEnergy(to) ? amount : moles,
      bottom: isEnergy(to) ? moles : amount,
      commonMistake: -amount,
      others: [wrongSign, swapped, `${show(mass)} ${mol} = ${show(amount)} ${energyUnit}`],
      hint: (choice) => {
        if (choice === wrongSign) return `Check the sign. Is energy released or absorbed?`;
        if (choice === swapped) return `The numbers are on the wrong units. What does the problem say about ${mol}?`;
        return `${show(mass)} is the molar mass. How many mol are in the first sentence of the problem?`;
      },
      strongHint: `The problem says ${moles} mol and ${show(size)} ${energyUnit} ${direction}. ${signRule}`,
      numberHint: (unit) => (isEnergy(unit)
        ? `Look at ${energyFact}. What number is next to ${unit}? Check the sign too.`
        : `Look at ${energyFact}. What number is next to ${unit}?`),
    };
  };

  const calorieBar = (to) => ({
    use: "factor", fact: calorieFact,
    top: to === "J" ? JOULES_IN_A_CALORIE : 1,
    bottom: to === "J" ? 1 : JOULES_IN_A_CALORIE,
    others: ["4.184 cal = 1 J", energyFact, "1 cal = 4184 J"],
    hint: (choice) => (choice === energyFact
      ? "That one has mol in it. We need cal and J."
      : "Find cal and J on your map. What is in the box between them?"),
    strongHint: `Your map says ${calorieFact}.`,
    numberHint: (unit) => `Look at ${calorieFact}. What number is next to ${unit}?`,
  });

  const bars = path.slice(1).map((to, i) => {
    const pair = [path[i], to];
    if (pair.includes("g")) return { use: "mass", top: to === "g" ? mass : 1, bottom: to === "g" ? 1 : mass };
    return pair.includes("cal") ? calorieBar(to) : energyBar(to);
  });

  const givenText = `${show(givenNumber)} ${label(first)}`;
  const forgotSign = `${show(-givenNumber)} ${label(first)}`;
  const factorParts = [`${moles} ${mol}`, `${show(amount)} ${energyUnit}`];

  return {
    level, given: givenNumber, bars, path: units,
    question: `${story} ${ask}`,
    molarMasses: { [chemical]: mass },
    hasSign: true,
    unitBank: ["cal", "J", "kJ", mol, `g ${chemical}`],
    numberBank: [2, JOULES_IN_A_CALORIE, mass, size, -size, ...(isEnergy(first[0]) ? [-givenNumber] : [])],
    numberNames: ["Molar mass", "1 cal = 4.184 J", "The energy in the problem"],
    numbersTip: `What conversion factor do I need for each fraction bar?`,
    tip: `${isReleased ? "Use the (−) key to type a negative number. " : ""}You can round to 2 decimal places.`,
    openingQuestions: [{
      step: 1, title: "Read the problem",
      ask: "Is energy released or absorbed?",
      right: isReleased ? "Released" : "Absorbed",
      options: ["Released", "Absorbed"],
      hint: () => "Look for the word “released” or “absorbed” in the problem.",
      strongHint: `The problem says energy is ${direction}.`,
      because: `The problem says ${show(size)} ${energyUnit} is ${direction}.`,
      done: () => {},
    }, {
      step: 1, title: "Read the problem",
      ask: `Energy is ${direction}. Is the ${show(size)} ${energyUnit} positive or negative?`,
      right: isReleased ? "Negative" : "Positive",
      options: ["Positive", "Negative"],
      hint: () => (isReleased ? "Released means energy goes out. Do we lose it or gain it?" : "Absorbed means energy goes in. Do we lose it or gain it?"),
      strongHint: signRule,
      because: `${signRule} We write ${show(amount)} ${energyUnit}.`,
      done: () => {},
    }],
    givenQuestion: {
      options: choices(givenText, isEnergy(first[0])
        ? [forgotSign, ...factorParts]
        : [...factorParts, `${show(given)} ${label(last)}`]),
      hint: (choice) => {
        if (choice === forgotSign) return "The number is right. Check the sign. Is energy released or absorbed?";
        return factorParts.includes(choice)
          ? "That is part of the conversion factor. Look at the last sentence. What number is there?"
          : "The number is right. What unit comes right after it?";
      },
      strongHint: `The last sentence says ${show(given)} ${first[0]}${isEnergy(first[0]) ? ` is ${direction}. ${signRule}` : ` of ${chemical}.`}`,
      because: "The given is the number in the last sentence.",
    },
    unknownQuestion: {
      strongHint: `The question asks: How many ${last[0]}${last[1] ? ` of ${last[1]}` : ""}?`,
    },
    pathHints: (here, next) => [
      `Find ${here} on your map. What is it next to?`,
      `Move from ${here} to ${next}. They are next to each other on the map.`,
    ],
    pathMistake: (choice, next) => (["J", "kJ"].includes(choice) && ["J", "kJ"].includes(next)
      ? `Those share a box on your map. Which one is in the problem, ${choice} or ${next}?` : ""),
    signHint: isEnergy(last[0]) ? "Is energy released or absorbed?" : "Did you type both negative signs?",
    answerBecause: isEnergy(last[0])
      ? `It is the last unit in the pathway. ${isReleased ? "Negative means energy is released." : "Positive means energy is absorbed."}`
      : undefined,
  };
}

const PROBLEMS = SETS[document.body.dataset.set].map(enthalpy);
