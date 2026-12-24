/*
  Chapter 11 wave problems, easiest first. Each page picks its set with data-set.

  find        "E", "λ" or "v": what students solve for.
  energy (J), wavelength (m) or frequency (Hz): the number in the question.
  isPerSecond true when the question writes Hz as s⁻¹.
  waves.js picks the equation and finds the answer. Warm ups show the equation.
*/
const wave = (level, find, given, question) => ({ level, find, ...given, question, isWave: true });

const SETS = {
  "waves-guided": [
    wave("Warm up", "E", { frequency: 5.45e14 }, "The frequency of green light is 5.45 × 10¹⁴ Hz. What is the energy of the wave?"),
    wave("Warm up", "λ", { frequency: 9.55e7 }, "The frequency of a radio wave is 9.55 × 10⁷ Hz. What is the wavelength of the wave?"),
    wave("Keep going", "v", { energy: 3.45e-19 }, "The energy of a wave is measured to be 3.45 × 10⁻¹⁹ J. What is the frequency of the wave?"),
    wave("Keep going", "v", { wavelength: 4.52e-7 }, "The wavelength of blue light is 4.52 × 10⁻⁷ m. What is the frequency of the wave?"),
    wave("Challenge", "λ", { frequency: 2.45e9 }, "A microwave oven makes waves with a frequency of 2.45 × 10⁹ Hz. What is the wavelength of the waves?"),
    wave("Challenge", "E", { frequency: 3.15e18, isPerSecond: true }, "The frequency of an X-ray is 3.15 × 10¹⁸ s⁻¹. What is the energy of the wave?"),
  ],
  "waves-independent": [
    wave("Warm up", "E", { frequency: 6.35e14 }, "The frequency of blue light is 6.35 × 10¹⁴ Hz. What is the energy of the wave?"),
    wave("Warm up", "λ", { frequency: 1.02e8 }, "The frequency of a radio wave is 1.02 × 10⁸ Hz. What is the wavelength of the wave?"),
    wave("Keep going", "v", { wavelength: 6.54e-7 }, "The wavelength of red light is 6.54 × 10⁻⁷ m. What is the frequency of the wave?"),
    wave("Keep going", "v", { energy: 4.65e-19 }, "The energy of a wave is measured to be 4.65 × 10⁻¹⁹ J. What is the frequency of the wave?"),
    wave("Keep going", "λ", { frequency: 5.25e14, isPerSecond: true }, "The frequency of a wave is measured to be 5.25 × 10¹⁴ s⁻¹. What is the wavelength of the wave?"),
    wave("Keep going", "E", { frequency: 2.45e9 }, "The frequency of a microwave is 2.45 × 10⁹ Hz. What is the energy of the wave?"),
    wave("Challenge", "v", { wavelength: 0.0325 }, "The wavelength of a radar wave is 0.0325 m. What is the frequency of the wave?"),
    wave("Challenge", "v", { energy: 1.25e-15 }, "The energy of an X-ray is measured to be 1.25 × 10⁻¹⁵ J. What is the frequency of the wave?"),
  ],
};
