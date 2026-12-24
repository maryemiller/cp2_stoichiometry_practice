# cp2_stoichiometry_practice
CP2 Chemistry Stoichiometry Practice

Practice materials for CP2 Chemistry students.

- `schedule.js`: chapter start dates for the "What We're Working On Now" box on the home page. Change them each school year.
- `chapters.js`: every chapter, its practice, its games and its search words. The title bar, search, left pane and home page cards all use this list. When you add a page, add it here too.
- `site.js`, `site.css`: the look (title bar, search and left pane) on every page.
- `home.js`: the games and topics on the home page.
- `images/ch2.svg` and so on: the picture on each chapter card. `images/ch2-title.svg` and so on: the chapter number in the left pane. `images/game-*.svg`: the picture for each kind of game. `images/title-*.svg`: the site name in the title bar.
- `images/icon.svg`: the logo on the browser tab. `icon-32.png` and `icon-180.png` are the same picture for browsers and phones that need a PNG.
- `ch2.html`, `ch6.html` and so on: one page for each chapter, with reminders and links to its practice.
- `chapter-2-problems.js`: Chapter 2 conversions. To add one, give the number and the pathway.
- `chapter-3-problems.js`: Chapters 3 & 4 isotopes and ionic compounds. For an isotope, give the symbol, the neutrons and what students see. For an ionic compound, give the 2 elements.
- `isotopes.js`: runs the isotope practice. The ionic compounds use `naming.js`.
- `elements.js`: element names, atomic numbers and masses for Chapters 3, 4, 11 and 12.
- `chapter-5-problems.js`: Chapter 5 names and formulas. Give the 2 parts, and the charge (Type 2) or how many of each (Type 3).
- `compounds.js`: the Chapter 5 elements, polyatomic ions and naming rules. Names, formulas and types are worked out here.
- `naming.js`, `naming-independent.js`: the Chapter 5 guided and independent practice.
- `chapter-6-problems.js`: balancing equations. Give the unbalanced equation and the answer. Guided problems also list each coefficient in order.
- `chapter-8-problems.js`, `chapter-13-problems.js`, `chapter-15-problems.js`: moles, gases and solutions. Give the question, the number and the pathway. Molar masses and coefficients are looked up.
- `chapter-15-limiting-problems.js`: limiting reactants with solutions.
- `chapter-10-problems.js`: Chapter 10 enthalpy word problems. Released energy becomes negative by itself.
- `chapter-10-energy-problems.js`: Chapter 10 energy equation problems (Q = m * c * ΔT). Leave out the number students solve for.
- `chapter-11-problems.js`: orbital notation and electron configurations. Give the element. It has to be in `elements.js`.
- `chapter-11-wave-problems.js`: energy, wavelength and frequency problems. `waves.js` finds the answers.
- `electrons.js`: the order electrons fill in, and the two exceptions. `orbitals.js` runs the practice.
- `chapter-12-problems.js`: Lewis structures, molecular geometry and polarity. Give the formula. It has to be in `MOLECULES` in `lewis.js`.
- `lewis.js`: the Chapter 12 rules, the shape chart and the drawings. `lewis-practice.js` runs the practice.
- `chapter-13-equation-problems.js`: gas laws and the Ideal Gas Law. Leave out the number students solve for.
- `chapter-14-problems.js`: Chapter 14 heating curves. Give the mass and the two temperatures. The line segments and answers are worked out.
- `chapter-14-forces-problems.js`: intermolecular forces and types of solids. Give the formula. `forces.js` works out the answers, `flowcharts.js` draws the flowcharts and `forces-practice.js` runs the practice.
- `climb.js`: the Heating Curve Climb game for Chapter 14.
- `fix-problems.js`, `sort-cards.js`, `match-pairs.js`: what is in the Fix the Mistake, Sort It and Matching games, by chapter. `fix.js`, `sort.js` and `match.js` run them.
- `polyatomic.js`: lets students keep polyatomic ions together or separate them in the Chapter 6 games.
- `vocab.js`: the flashcard words and definitions, by chapter. `flashcards.js` runs the flashcards and the buttons at the top, and `vocab-quiz.js` runs Matching, Multiple Choice, Type the Word and the Practice Test. Each chapter has a page such as `chapter-11-flashcards.html`. Its words are also in `chapters.js` for search.
- `games.js`, `games.css`: shared by every game.
- `chapter-15-equation-problems.js`: mass percent, molarity, molality, dilution, and boiling and freezing points.
- `chapter-9-*problems.js`: Chapter 9 stoichiometry and limiting reactant problems.
