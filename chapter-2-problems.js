/*
  Chapter 2 practice problems, easiest first. Each page picks its set with data-set.

  given  The number to convert: a decimal with 3 or 4 significant figures, like the ones in class.
  path   The units in order, following the lines on the Chapter 2 map.
  base   Metric only: the base unit (m, L or g).
  conversions.js looks up the conversion factors and works out the answers.
*/
const SETS = {
  englishGuided: [
    { level: "Warm up", given: 5.73, path: ["ft", "in"] },
    { level: "Keep going", given: 38.4, path: ["oz", "lb", "g"] },
    { level: "Keep going", given: 45.8, path: ["cm", "in", "ft"] },
    { level: "Challenge", given: 8.25, path: ["km", "mile", "ft", "yd"] },
  ],
  englishIndependent: [
    { level: "Warm up", given: 7.64, path: ["lb", "oz"] },
    { level: "Warm up", given: 3.85, path: ["qt", "L"] },
    { level: "Keep going", given: 62.5, path: ["in", "ft", "yd"] },
    { level: "Keep going", given: 2.36, path: ["qt", "mL", "cm³"] },
    { level: "Keep going", given: 675.2, path: ["g", "lb", "oz"] },
    { level: "Challenge", given: 128.5, path: ["cm", "in", "ft", "yd"] },
  ],
  metricGuided: [
    { level: "Warm up", given: 45.2, path: ["cg", "g"], base: "g" },
    { level: "Warm up", given: 0.375, path: ["L", "mL"], base: "L" },
    { level: "Keep going", given: 62.5, path: ["mL", "L", "dL"], base: "L" },
    { level: "Challenge", given: 0.284, path: ["km", "m", "cm"], base: "m" },
  ],
  metricIndependent: [
    { level: "Warm up", given: 8.35, path: ["km", "m"], base: "m" },
    { level: "Warm up", given: 0.564, path: ["m", "mm"], base: "m" },
    { level: "Keep going", given: 45.6, path: ["cL", "L", "mL"], base: "L" },
    { level: "Keep going", given: 3.28, path: ["hm", "m", "dam"], base: "m" },
    { level: "Keep going", given: 246.8, path: ["mg", "g", "cg"], base: "g" },
    { level: "Challenge", given: 735.4, path: ["mg", "g", "dag"], base: "g" },
  ],
};
