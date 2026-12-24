/*
  Chapter 13 gas law problems, easiest first. Each page picks its set with data-set.

  law    "Boyle's Law", "Charles' Law", "Avogadro's Law" or "Ideal Gas Law". Students pick the law, except in warm ups.
  P, V, T, n
         [beginning, new] for the first three laws. Leave one empty for the unknown (undefined).
         The Ideal Gas Law has one of each, and leaves out the unknown.
  units  The units for P, V and n. Temperatures are always in °C.
  gases.js changes °C to K and picks the ideal gas constant.
*/
const SETS = {
  "laws-guided": [
    {
      level: "Warm up", law: "Boyle's Law", units: { P: "atm", V: "L" },
      question: "A gas has a pressure of 1.15 atm and a volume of 2.45 L. What is the new volume if the pressure increases to 3.25 atm?",
      P: [1.15, 3.25], V: [2.45, undefined],
    },
    {
      level: "Warm up", law: "Charles' Law", units: { V: "L" },
      question: "A 5.25 L sample of gas is at a temperature of 56.5°C. What is the new volume of gas if the temperature decreases to −78.5°C?",
      V: [5.25, undefined], T: [56.5, -78.5],
    },
    {
      level: "Warm up", law: "Avogadro's Law", units: { V: "L", n: "mol" },
      question: "A 12.6 L balloon has 0.525 mol of gas. What is the new volume when the balloon has 0.875 mol of gas?",
      V: [12.6, undefined], n: [0.525, 0.875],
    },
    {
      level: "Keep going", law: "Boyle's Law", units: { P: "kPa", V: "mL" },
      question: "A gas has a volume of 245.5 mL at a pressure of 98.5 kPa. What is the new pressure if the gas is squeezed to 125.5 mL?",
      P: [98.5, undefined], V: [245.5, 125.5],
    },
    {
      level: "Keep going", law: "Avogadro's Law", units: { V: "L", n: "mol" },
      question: "A 4.55 L balloon has 0.185 mol of gas. More gas is added until it has 0.325 mol. What is the new volume?",
      V: [4.55, undefined], n: [0.185, 0.325],
    },
    {
      level: "Keep going", law: "Charles' Law", units: { V: "L" },
      question: "A gas warms up from 22.5°C to 85.5°C. The new volume is 3.85 L. What was the volume at the beginning?",
      V: [undefined, 3.85], T: [22.5, 85.5],
    },
    {
      level: "Challenge", law: "Charles' Law", units: { V: "L" },
      question: "A 2.15 L sample of gas is at a temperature of 25.5°C. What is the new temperature in K if the volume increases to 3.45 L?",
      V: [2.15, 3.45], T: [25.5, undefined],
    },
    {
      level: "Challenge", law: "Avogadro's Law", units: { V: "L", n: "mol" },
      question: "A 6.35 L balloon has 0.265 mol of gas. How many mol of gas does it have when the new volume is 9.85 L?",
      V: [6.35, 9.85], n: [0.265, undefined],
    },
  ],
  "laws-independent": [
    {
      level: "Warm up", law: "Boyle's Law", units: { P: "mmHg", V: "L" },
      question: "A gas has a pressure of 755.5 mmHg and a volume of 1.85 L. What is the new volume if the pressure decreases to 425.5 mmHg?",
      P: [755.5, 425.5], V: [1.85, undefined],
    },
    {
      level: "Warm up", law: "Charles' Law", units: { V: "mL" },
      question: "A 325.5 mL sample of gas is at a temperature of 21.5°C. What is the new volume of gas if the temperature increases to 94.5°C?",
      V: [325.5, undefined], T: [21.5, 94.5],
    },
    {
      level: "Keep going", law: "Avogadro's Law", units: { V: "L", n: "mol" },
      question: "An 8.65 L balloon has 0.355 mol of gas. Some gas leaks out until it has 0.215 mol. What is the new volume?",
      V: [8.65, undefined], n: [0.355, 0.215],
    },
    {
      level: "Keep going", law: "Boyle's Law", units: { P: "atm", V: "L" },
      question: "A gas expands from 1.25 L to 4.75 L. The new pressure is 0.955 atm. What was the pressure at the beginning?",
      P: [undefined, 0.955], V: [1.25, 4.75],
    },
    {
      level: "Challenge", law: "Avogadro's Law", units: { V: "L", n: "mol" },
      question: "More gas is added to a 5.15 L balloon. The new volume is 7.45 L, and it has 0.315 mol of gas now. How many mol of gas did it have at the beginning?",
      V: [5.15, 7.45], n: [undefined, 0.315],
    },
    {
      level: "Challenge", law: "Charles' Law", units: { V: "L" },
      question: "A 6.25 L sample of gas is at a temperature of 88.5°C. What is the new temperature in K if the volume decreases to 4.85 L?",
      V: [6.25, 4.85], T: [88.5, undefined],
    },
  ],
  "ideal-guided": [
    {
      level: "Warm up", law: "Ideal Gas Law", pressure: "atm",
      question: "How many moles of gas are present if the sample has a pressure of 1.35 atm, a volume of 3.45 L, and is at a temperature of 88.5°C?",
      P: 1.35, V: 3.45, T: 88.5,
    },
    {
      level: "Warm up", law: "Ideal Gas Law", pressure: "atm",
      question: "What is the pressure in atm of 0.455 mol of gas with a volume of 8.25 L at a temperature of 24.5°C?",
      V: 8.25, n: 0.455, T: 24.5,
    },
    {
      level: "Keep going", law: "Ideal Gas Law", pressure: "kPa",
      question: "What is the volume in L of 0.625 mol of gas with a pressure of 101.3 kPa at a temperature of 22.5°C?",
      P: 101.3, n: 0.625, T: 22.5,
    },
    {
      level: "Keep going", law: "Ideal Gas Law", pressure: "mmHg",
      question: "How many moles of gas are present if the sample has a pressure of 745.5 mmHg, a volume of 2.65 L, and is at a temperature of 31.5°C?",
      P: 745.5, V: 2.65, T: 31.5,
    },
    {
      level: "Challenge", law: "Ideal Gas Law", pressure: "atm",
      question: "What is the temperature in K of 1.25 mol of gas with a pressure of 2.15 atm and a volume of 15.5 L?",
      P: 2.15, V: 15.5, n: 1.25,
    },
    {
      level: "Challenge", law: "Ideal Gas Law", pressure: "kPa",
      question: "What is the pressure in kPa of 0.345 mol of gas with a volume of 6.85 L at a temperature of −12.5°C?",
      V: 6.85, n: 0.345, T: -12.5,
    },
  ],
  "ideal-independent": [
    {
      level: "Warm up", law: "Ideal Gas Law", pressure: "kPa",
      question: "How many moles of gas are present if the sample has a pressure of 98.5 kPa, a volume of 5.65 L, and is at a temperature of 27.5°C?",
      P: 98.5, V: 5.65, T: 27.5,
    },
    {
      level: "Warm up", law: "Ideal Gas Law", pressure: "atm",
      question: "What is the volume in L of 0.785 mol of gas with a pressure of 1.45 atm at a temperature of 35.5°C?",
      P: 1.45, n: 0.785, T: 35.5,
    },
    {
      level: "Keep going", law: "Ideal Gas Law", pressure: "mmHg",
      question: "What is the pressure in mmHg of 0.165 mol of gas with a volume of 4.25 L at a temperature of 18.5°C?",
      V: 4.25, n: 0.165, T: 18.5,
    },
    {
      level: "Keep going", law: "Ideal Gas Law", pressure: "atm",
      question: "How many moles of gas are present if the sample has a pressure of 0.915 atm, a volume of 12.5 L, and is at a temperature of −25.5°C?",
      P: 0.915, V: 12.5, T: -25.5,
    },
    {
      level: "Challenge", law: "Ideal Gas Law", pressure: "kPa",
      question: "What is the temperature in K of 0.855 mol of gas with a pressure of 115.5 kPa and a volume of 18.5 L?",
      P: 115.5, V: 18.5, n: 0.855,
    },
    {
      level: "Challenge", law: "Ideal Gas Law", pressure: "mmHg",
      question: "What is the volume in L of 0.345 mol of gas with a pressure of 688.5 mmHg at a temperature of 41.5°C?",
      P: 688.5, n: 0.345, T: 41.5,
    },
  ],
};
