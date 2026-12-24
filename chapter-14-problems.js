/*
  Chapter 14 heating curve problems, easiest first. Each page picks its set with data-set.

  mass     Mass of the water in g.
  temps    The beginning and end temperatures in °C.
  segment  Only for a warm up with one line segment. A flat one does not need temps.
  heating.js finds the line segments and the answers.
*/
const SETS = {
  guided: [
    {
      level: "Warm up", segment: 5, mass: 8.45, temps: [112.5, 248.5],
      question: "How much energy is needed to warm up 8.45 g of water vapor from 112.5°C to 248.5°C?",
    },
    {
      level: "Warm up", segment: 4, mass: 6.75,
      question: "How much energy is needed for 6.75 g of water to go from a liquid to a gas at 100°C?",
    },
    {
      level: "Keep going", mass: 115.5, temps: [-38.5, 142.5],
      question: "How much energy is needed to heat 115.5 g of water from −38.5°C to 142.5°C?",
    },
    {
      level: "Keep going", mass: 62.4, temps: [-25.5, 78.5],
      question: "How much energy is needed to heat 62.4 g of water from −25.5°C to 78.5°C?",
    },
    {
      level: "Challenge", mass: 35.8, temps: [-45.5, 165.5],
      question: "A 35.8 g sample of water is heated from −45.5°C to 165.5°C. How much energy is required to do this in J?",
    },
    {
      level: "Challenge", mass: 84.5, temps: [22.5, 145.5],
      question: "An 84.5 g sample of water is heated from 22.5°C to 145.5°C. How much energy is required to do this in J?",
    },
  ],
  independent: [
    {
      level: "Warm up", segment: 3, mass: 42.5, temps: [18.5, 76.5],
      question: "How much energy is needed to warm up 42.5 g of liquid water from 18.5°C to 76.5°C?",
    },
    {
      level: "Warm up", segment: 2, mass: 12.5,
      question: "How much energy is needed for 12.5 g of water to go from a solid to a liquid at 0°C?",
    },
    {
      level: "Keep going", mass: 52.5, temps: [-36.5, 148.5],
      question: "How much energy is needed to heat 52.5 g of water from −36.5°C to 148.5°C?",
    },
    {
      level: "Keep going", mass: 155.5, temps: [-14.5, 88.5],
      question: "How much energy is needed to heat 155.5 g of water from −14.5°C to 88.5°C?",
    },
    {
      level: "Challenge", mass: 27.6, temps: [-52.5, 182.5],
      question: "A 27.6 g sample of water is heated from −52.5°C to 182.5°C. How much energy is required to do this in J?",
    },
    {
      level: "Challenge", mass: 73.2, temps: [34.5, 156.5],
      question: "A 73.2 g sample of water is heated from 34.5°C to 156.5°C. How much energy is required to do this in J?",
    },
  ],
};
