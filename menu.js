/*
  The menu in the upper left of every page. To add a chapter or change a name, change this list and the list on the home page.
  [the page, the chapter, the name]
*/
const MENU = [
  ["ch2.html", "Chapter 2", "Dimensional Analysis"],
  ["ch3.html", "Chapters 3 & 4", "Isotopes and Ionic Compounds"],
  ["ch5.html", "Chapter 5", "Chemical Nomenclature"],
  ["ch6.html", "Chapters 6 & 7", "Balancing Equations"],
  ["ch8.html", "Chapter 8", "Mole Conversions"],
  ["ch9.html", "Chapter 9", "Stoichiometry"],
  ["ch10.html", "Chapter 10", "Energy"],
  ["ch11.html", "Chapter 11", "Electrons"],
  ["ch12.html", "Chapter 12", "Lewis Structures and Molecular Geometries"],
  ["ch13.html", "Chapter 13", "Gases"],
  ["ch14.html", "Chapter 14", "Intermolecular Forces, Solids, and Heating Curves"],
  ["ch15.html", "Chapter 15", "Solutions"],
];

{
  const make = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  };
  const file = location.pathname.split("/").pop() || "index.html";
  const [, number] = file.match(/^ch(?:apter-)?(\d+)/) || [];

  const bar = make("nav", "menu");
  bar.setAttribute("aria-label", "Chapters");
  const button = make("button", "menu-button", "Menu");
  button.type = "button";
  button.setAttribute("aria-controls", "menu-list");
  const icon = make("span", "menu-icon");
  icon.setAttribute("aria-hidden", "true");
  button.prepend(icon);

  const list = make("ul", "menu-list");
  list.id = "menu-list";
  [["index.html", "Home"], ...MENU].forEach(([href, chapter, name]) => {
    const link = make("a");
    link.href = href;
    link.append(make("strong", "", chapter), ...(name ? [" ", make("span", "", name)] : []));
    if (href === file) link.setAttribute("aria-current", "page");
    else if (href === `ch${number}.html`) link.setAttribute("aria-current", "true");
    const item = make("li");
    item.append(link);
    list.append(item);
  });

  const open = (isOpen) => {
    list.hidden = !isOpen;
    button.setAttribute("aria-expanded", isOpen);
  };
  open(false);
  button.addEventListener("click", () => open(list.hidden));
  document.addEventListener("click", (event) => { if (!bar.contains(event.target)) open(false); });
  bar.addEventListener("focusout", (event) => { if (event.relatedTarget && !bar.contains(event.relatedTarget)) open(false); });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || list.hidden) return;
    open(false);
    button.focus();
  });
  window.addEventListener("pageshow", () => open(false)); // closed again after the browser's back button

  bar.append(button, list);
  document.body.prepend(bar);
}
