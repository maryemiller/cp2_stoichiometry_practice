/*
  Chapter 6 games: students choose to keep polyatomic ions together or separate them before they start.
  A page asks when its <body> has data-ions.
*/
const POLYATOMIC = ["NO₃", "SO₄", "PO₄", "CO₃", "NH₄", "OH"];

let keepsIonsTogether = true;

/* The pieces of a formula. Ions in the list stay together: "Ca(NO₃)₂" becomes Ca (1) and NO₃ (1, outside 2). */
function unitParts(chemical, ions = keepsIonsTogether ? POLYATOMIC : []) {
  const split = (text) => formulaParts(text).map(({ element: unit, small, outside }) => ({ unit, small, outside }));
  if (!ions.length) return split(chemical);
  const names = ions.join("|");
  const found = [];
  let start = 0;
  for (const match of chemical.matchAll(new RegExp(`\\((${names})\\)([₀-₉]*)|(${names})(?![₀-₉])`, "g"))) {
    found.push(...split(chemical.slice(start, match.index)), { unit: match[1] || match[3], small: 1, outside: smallNumber(match[2] || "") });
    start = match.index + match[0].length;
  }
  return [...found, ...split(chemical.slice(start))];
}

/* "Ca(NO₃)₂" becomes [["Ca", 1], ["NO₃", 2]], or [["Ca", 1], ["N", 2], ["O", 6]] when the ions are separate. */
function countUnits(chemical, ions) {
  const count = new Map();
  unitParts(chemical, ions).forEach(({ unit, small, outside }) => count.set(unit, (count.get(unit) || 0) + small * outside));
  return [...count];
}

/* An ion only stays together when it is on both sides of the equation. */
function ionsInEquation(equation) {
  if (!keepsIonsTogether) return [];
  const sides = equation.split(" → ").map((side) => side.split(" + "));
  return POLYATOMIC.filter((ion) => sides.every((side) => side.some((chemical) => unitParts(chemical, [ion]).some(({ unit }) => unit === ion))));
}

/* H and O go last, the way students balance. */
const lastHandO = (units) => [...units].sort((a, b) => ["H", "O"].includes(a) - ["H", "O"].includes(b));

/* The question before the game. start() runs after students choose. */
function askAboutIons(start) {
  const choices = [
    [true, "Keep them together", "Mg(NO₃)₂ has Mg\u00A0=\u00A01 and NO₃\u00A0=\u00A02"],
    [false, "Separate them", "Mg(NO₃)₂ has Mg\u00A0=\u00A01, N\u00A0=\u00A02 and O\u00A0=\u00A06"],
  ];
  const section = element("section");
  section.id = "choose";
  const title = element("h2", "question", "How do you want to count polyatomic ions?");
  title.tabIndex = -1;
  const mode = element("p");
  mode.id = "mode";
  const options = element("div");
  options.id = "ion-choices";
  const showChoices = () => {
    section.hidden = false;
    $("play").hidden = $("finish").hidden = true;
  };
  options.append(...choices.map(([isTogether, name, example]) => {
    const button = element("button", "choice");
    button.type = "button";
    button.append(element("strong", "", name), element("span", "", example));
    button.addEventListener("click", () => {
      keepsIonsTogether = isTogether;
      mode.textContent = `Polyatomic ions: ${isTogether ? "together" : "separate"}`;
      section.hidden = true;
      start();
    });
    return button;
  }));
  section.append(title, options);
  $("play").before(section);
  $("progress").after(mode);

  const change = element("button", "button plain", "Change how I count ions");
  change.type = "button";
  change.addEventListener("click", () => { showChoices(); title.focus(); });
  $("again").after(change);
  showChoices();
}
