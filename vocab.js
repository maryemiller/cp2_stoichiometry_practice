/*
  Vocab for the flashcards, by chapter. Each chapter has small groups, so students can learn a few words at a time.
  To add or change a card: ["word", "definition"]
  Type the Word also takes a shorter name if you add it: ["word", "definition", ["shorter name"]]
*/
const VOCAB = {
  10: {
    "Energy": [
      ["energy", "The ability to do work or make heat flow"],
      ["potential energy", "Energy an object has because of its position or what it is made of"],
      ["law of conservation of energy", "Energy can change form, but it cannot be created or destroyed", ["conservation of energy", "energy conservation"]],
      ["energy spread", "Energy that was concentrated in one place spreads out widely"],
    ],
    "Heat and Temperature": [
      ["heat", "Energy that flows because of a difference in temperature"],
      ["temperature", "A measure of the average kinetic energy of the particles in a substance"],
      ["calorie", "A unit for energy. One of these warms 1 g of water by 1°C"],
      ["joule", "A unit for energy. 4.184 of these equal 1 calorie"],
      ["specific heat capacity", "The energy needed to warm 1 g of a substance by 1°C", ["specific heat"]],
      ["calorimeter", "A tool that measures the heat in a chemical or physical change"],
      ["enthalpy", "E + PV. At constant pressure, the change in this equals the heat that flows"],
    ],
    "Systems and Laws": [
      ["thermodynamics", "The study of energy"],
      ["system", "The part of the universe we are focusing on"],
      ["surroundings", "Everything in the universe outside the system"],
      ["endothermic process", "Heat flows into the system from the surroundings", ["endothermic"]],
      ["exothermic process", "Heat flows out of the system into the surroundings", ["exothermic"]],
      ["first law of thermodynamics", "The total energy of the universe stays the same", ["first law"]],
      ["second law of thermodynamics", "The disorder (entropy) of the universe is always increasing", ["second law"]],
    ],
  },
};
