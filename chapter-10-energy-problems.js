/*
  Chapter 10 energy equation problems (Q = m * c * ΔT), easiest first. Each page picks its set with data-set.

  energy     The J in the question, without a sign. direction makes released energy negative.
  direction  "released" or "absorbed"
  mass       Mass in g.
  heat       Specific heat capacity in J/g·°C.
  temps      The beginning and end temperatures in °C.
  Leave out the one students solve for. energy.js finds the answer.
*/
const SETS = {
  guided: [
    {
      level: "Warm up", direction: "absorbed",
      question: "How much energy is needed to warm up 25.5 g of copper (specific heat capacity 0.385 J/g·°C) from 22.5°C to 98.5°C?",
      mass: 25.5, heat: 0.385, temps: [22.5, 98.5],
    },
    {
      level: "Warm up", direction: "released",
      question: "How much energy is released when 48.2 g of aluminum (specific heat capacity 0.897 J/g·°C) cools from 95.5°C to 24.5°C?",
      mass: 48.2, heat: 0.897, temps: [95.5, 24.5],
    },
    {
      level: "Keep going", direction: "absorbed",
      question: "What mass of iron (specific heat capacity 0.449 J/g·°C) absorbs 1255 J of energy when it warms up from 21.5°C to 84.5°C?",
      energy: 1255, heat: 0.449, temps: [21.5, 84.5],
    },
    {
      level: "Keep going", direction: "absorbed",
      question: "A 35.4 g piece of metal absorbs 625.5 J of energy. It warms up from 18.5°C to 93.5°C. What is the specific heat capacity of the metal?",
      energy: 625.5, mass: 35.4, temps: [18.5, 93.5],
    },
    {
      level: "Challenge", direction: "released",
      question: "What mass of gold (specific heat capacity 0.129 J/g·°C) releases 582.5 J of energy when it cools from 195.5°C to 41.5°C?",
      energy: 582.5, heat: 0.129, temps: [195.5, 41.5],
    },
    {
      level: "Challenge", direction: "released",
      question: "A 62.5 g sample of water (specific heat capacity 4.184 J/g·°C) releases 5255 J of energy. What is the change in temperature?",
      energy: 5255, mass: 62.5, heat: 4.184,
    },
  ],
  independent: [
    {
      level: "Warm up", direction: "absorbed",
      question: "How much energy is needed to warm up 31.6 g of silver (specific heat capacity 0.235 J/g·°C) from 19.5°C to 87.5°C?",
      mass: 31.6, heat: 0.235, temps: [19.5, 87.5],
    },
    {
      level: "Warm up", direction: "released",
      question: "How much energy is released when 75.4 g of water (specific heat capacity 4.184 J/g·°C) cools from 88.5°C to 23.5°C?",
      mass: 75.4, heat: 4.184, temps: [88.5, 23.5],
    },
    {
      level: "Keep going", direction: "absorbed",
      question: "What mass of zinc (specific heat capacity 0.388 J/g·°C) absorbs 845.5 J of energy when it warms up from 24.5°C to 96.5°C?",
      energy: 845.5, heat: 0.388, temps: [24.5, 96.5],
    },
    {
      level: "Keep going", direction: "absorbed",
      question: "A 28.6 g piece of copper (specific heat capacity 0.385 J/g·°C) absorbs 942.5 J of energy. What is the change in temperature?",
      energy: 942.5, mass: 28.6, heat: 0.385,
    },
    {
      level: "Challenge", direction: "released",
      question: "What mass of lead (specific heat capacity 0.128 J/g·°C) releases 415.5 J of energy when it cools from 145.5°C to 32.5°C?",
      energy: 415.5, heat: 0.128, temps: [145.5, 32.5],
    },
    {
      level: "Challenge", direction: "released",
      question: "A 41.5 g piece of metal releases 1861 J of energy. It cools from 78.5°C to 28.5°C. What is the specific heat capacity of the metal?",
      energy: 1861, mass: 41.5, temps: [78.5, 28.5],
    },
  ],
};
