/*
  The title bar and search on every page, and the left pane on chapter pages.
  Names, links and search words come from chapters.js.
*/
{
  const file = location.pathname.split("/").pop() || "index.html";
  const isHome = document.body.classList.contains("home");

  /* make("a", { href: "ch2.html" }, "Chapter 2") */
  const make = (tag, attributes = {}, ...children) => {
    const node = document.createElement(tag);
    Object.entries(attributes).forEach(([name, value]) => node.setAttribute(name, value));
    node.append(...children);
    return node;
  };

  /* A button that opens and closes a box. It closes on Escape and on a click outside. */
  const opener = (button, box, area) => {
    const open = (isOpen) => {
      box.hidden = !isOpen;
      button.setAttribute("aria-expanded", isOpen);
    };
    open(false);
    button.setAttribute("aria-controls", box.id);
    button.addEventListener("click", () => open(box.hidden));
    document.addEventListener("click", (event) => { if (!area.contains(event.target)) open(false); });
    area.addEventListener("focusout", (event) => { if (event.relatedTarget && !area.contains(event.relatedTarget)) open(false); });
    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape" || box.hidden) return;
      open(false);
      button.focus();
    });
    window.addEventListener("pageshow", () => open(false)); // closed again after the browser's back button
    return open;
  };

  /* ---------- Title bar ---------- */

  const dropdown = (label, id, hash) => {
    const button = make("button", { type: "button", class: "bar-link bar-open" }, label);
    const list = make("ul", { id, class: "bar-list" });
    SITE_CHAPTERS.forEach(({ page, number, name }) => {
      const link = make("a", { href: page + hash }, make("strong", {}, number), " ", make("span", {}, name));
      if (!hash && page === file) link.setAttribute("aria-current", "page");
      list.append(make("li", {}, link));
    });
    const area = make("div", { class: "bar-drop" }, button, list);
    const open = opener(button, list, area);
    list.addEventListener("click", () => open(false));
    return area;
  };

  const logo = make("a", { class: "bar-logo", href: "index.html", "aria-label": "Mrs. Miller's CP2 Chemistry, home page" },
    make("img", { src: "images/icon.svg", alt: "", width: 64, height: 64 }),
    make("img", { src: isHome ? "images/title-tall.svg" : "images/title-wide.svg", alt: "", class: "bar-title" }));
  const links = make("nav", { class: "bar-links", "aria-label": "Site" },
    dropdown("Chapters", "bar-chapters", ""), dropdown("Games", "bar-games", "#games"));
  const bar = make("header", { class: "site-bar" });
  if (!isHome) bar.append(make("a", { class: "bar-home", href: "index.html" }, "Home"));
  bar.append(logo, links);

  /* ---------- Search ---------- */

  // "Ch9" and "chapter 9" both become ["ch", "9"] or ["chapter", "9"]
  const split = (text) => text.toLowerCase().replace(/['’]/g, "").replace(/([a-z])(\d)|(\d)([a-z])/g, "$1$3 $2$4").match(/[a-z]+|\d+/g) || [];
  const SKIP = new Set(["a", "an", "the", "of", "to", "and", "or", "for", "in", "is", "it", "how", "do", "i", "what", "find", "with"]);

  /* True when the two words are at most `most` letters apart, so small spelling mistakes still work. */
  const isClose = (one, two, most) => {
    let row = Array.from({ length: two.length + 1 }, (_, i) => i);
    for (let i = 1; i <= one.length; i += 1) {
      const next = [i];
      for (let j = 1; j <= two.length; j += 1) {
        next.push(Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (one[i - 1] === two[j - 1] ? 0 : 1)));
      }
      row = next;
    }
    return row[two.length] <= most;
  };

  /* 0 for no match. A whole word beats the start of a word, which beats a spelling mistake. */
  const scoreWord = (typed, words) => {
    if (words.includes(typed)) return 4;
    if (/\d/.test(typed)) return 0; // "1" is not Chapter 10
    if (words.some((word) => word.startsWith(typed))) return 3;
    const singular = typed.replace(/s$/, "");
    if (singular.length > 2 && words.some((word) => word.startsWith(singular))) return 3;
    const most = typed.length > 7 ? 2 : typed.length > 4 ? 1 : 0;
    return most && words.some((word) => !/\d/.test(word) && isClose(typed, word, most)) ? 1 : 0;
  };

  const ENTRIES = SITE_CHAPTERS.flatMap((chapter) => {
    const about = split(`${chapter.number} ch`);
    const entry = (kind, name, words, links) => ({
      kind, name, links, chapter: chapter.number, title: split(name), more: [...about, ...split(`${kind} ${words}`)],
    });
    return [
      entry("chapter", chapter.name, chapter.words, [["Open", chapter.page]]),
      ...(chapter.vocab ? [entry("vocab", "Vocab", `${chapter.vocabWords} flashcards quiz practice test vocabulary words definitions study cards`, [["Study", chapter.vocab], ["Quiz", `${chapter.vocab}#matching`], ["Test", `${chapter.vocab}#test`]])] : []),
      ...chapter.topics.map(({ name, words, guided, independent }) => entry("practice", name, `${words} guided independent problems`,
        [...(guided ? [["Guided", guided]] : []), ["Independent", independent]])),
      ...chapter.games.map(({ name, words, page }) => entry("game", name, `${words} games play`, [["Play", page]])),
    ];
  });

  const search = (text) => {
    let words = split(text).join(" ");
    // "ch 9" or "chapter 9" keeps only that chapter
    const [asked, number] = words.match(/\bch(?:ap|apters?)? (\d+)\b/) || [];
    if (asked) words = words.replace(asked, " ");
    const typed = words.split(" ").filter((word) => word && !SKIP.has(word));
    if (!typed.length && !asked) return [];
    const phrase = typed.join(" ");
    return ENTRIES
      .filter(({ chapter }) => !asked || split(chapter).includes(number))
      .map((entry) => {
        let total = entry.kind === "chapter" ? 1 : 0;
        for (const word of typed) {
          const score = Math.max(scoreWord(word, entry.title) * 3, scoreWord(word, entry.more));
          if (!score) return null;
          total += score;
        }
        // Words found side by side, like "molar mass", go first
        if (typed.length > 1 && [entry.title, entry.more].some((list) => ` ${list.join(" ")}`.includes(` ${phrase}`))) total += 20;
        return { entry, total };
      })
      .filter(Boolean)
      .sort((a, b) => b.total - a.total)
      .map(({ entry }) => entry);
  };

  const KINDS = { chapter: "Chapter", vocab: "Study", practice: "Practice", game: "Game" };

  /* Fills in a search box: <input type="search"> and the results under it. */
  const searchBox = (id, label) => {
    const input = make("input", { type: "search", id, "aria-label": label, placeholder: "A topic, game or chapter", autocomplete: "off", spellcheck: "false" });
    const count = make("p", { class: "visually-hidden", role: "status" });
    const results = make("ul", { class: "results", hidden: "" });
    const box = make("form", { class: "search", role: "search" }, make("div", { class: "search-line" }, input), count, results);

    const show = () => {
      const found = search(input.value);
      const isEmpty = !input.value.trim();
      results.replaceChildren(...found.slice(0, 12).map(({ kind, name, chapter, links }) => make("li", {},
        make("span", { class: "result-name" }, make("strong", {}, name), make("span", {}, `${chapter} · ${KINDS[kind]}`)),
        make("span", { class: "result-links" }, ...links.map(([word, href]) => make("a", { href, "aria-label": `${word}: ${name}, ${chapter}` }, word))))));
      if (!isEmpty && !found.length) results.append(make("li", { class: "no-results" }, "Nothing found. Check the spelling, or try a chapter number."));
      results.hidden = isEmpty;
      count.textContent = isEmpty ? "" : `${Math.min(found.length, 12)} results`;
    };
    input.addEventListener("input", show);
    input.addEventListener("focus", show);
    box.addEventListener("submit", (event) => {
      event.preventDefault();
      show();
      results.querySelector("a")?.click();
    });
    box.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
      const stops = [input, ...results.querySelectorAll("a")];
      const next = stops[stops.indexOf(document.activeElement) + (event.key === "ArrowDown" ? 1 : -1)];
      event.preventDefault();
      next?.focus();
    });
    return { box, input, results, show };
  };

  let focusSearch;
  if (isHome) {
    const { box, input, results, show } = searchBox("home-search", "Search for a topic, a game or a chapter");
    document.getElementById("search-spot").append(box);
    document.addEventListener("click", (event) => { if (!event.target.closest("#find")) results.hidden = true; });
    box.addEventListener("keydown", (event) => { if (event.key === "Escape") { input.focus(); results.hidden = true; } });
    box.addEventListener("focusout", (event) => { if (event.relatedTarget && !box.contains(event.relatedTarget)) results.hidden = true; });
    document.getElementById("try").addEventListener("click", ({ target }) => {
      if (!target.matches("button")) return;
      input.value = target.textContent;
      input.focus();
      show();
    });
    focusSearch = () => input.focus();
  } else {
    const { box, input } = searchBox("bar-search", "Search for a topic, a game or a chapter");
    const close = make("button", { type: "button", class: "search-close" }, "Close");
    box.firstElementChild.append(close);
    const dialog = make("dialog", { class: "search-dialog", "aria-label": "Search" }, box);
    const button = make("button", { type: "button", class: "bar-search" }, make("span", {}, "Search"));
    button.setAttribute("aria-label", "Search");
    focusSearch = () => { if (!dialog.open) dialog.showModal(); input.focus(); input.select(); };
    button.addEventListener("click", focusSearch);
    close.addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
    window.addEventListener("pageshow", () => dialog.close());
    links.append(button);
    document.body.append(dialog);
  }
  // The / key opens search, unless the student is typing an answer
  document.addEventListener("keydown", (event) => {
    if (event.key !== "/" || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.target.closest?.("input, textarea, select, [contenteditable]")) return;
    event.preventDefault();
    focusSearch();
  });

  document.body.prepend(bar);

  /* ---------- Left pane on chapter pages ---------- */

  const chapter = SITE_CHAPTERS.find(({ page }) => page === file);
  if (chapter) {
    const group = (title, href, items) => make("li", {},
      href ? make("a", { href, class: "side-head" }, title) : make("span", { class: "side-head" }, title),
      ...(items.length ? [make("ul", {}, ...items.map(([name, page]) => make("li", {}, make("a", { href: page }, name))))] : []));
    const list = make("ul", { id: "side-list", class: "side-list" },
      group("Reminders", "#reminders", []),
      ...(chapter.vocab ? [group("Vocab", "#vocab", [["Flashcards", chapter.vocab], ["Quiz Yourself", `${chapter.vocab}#matching`], ["Practice Test", `${chapter.vocab}#test`]])] : []),
      ...chapter.topics.map(({ name, guided, independent }) => group(name, null,
        [...(guided ? [["Guided Practice", guided]] : []), ["Independent Practice", independent]])),
      group("Games", "#games", chapter.games.map(({ name, page }) => [name, page])));
    const button = make("button", { type: "button", class: "side-open" }, `${chapter.number} Menu`);
    const side = make("nav", { class: "site-side", "aria-label": chapter.number },
      button, make("p", { class: "side-title" }, make("img", { src: `images/${file.replace(".html", "-title.svg")}`, alt: chapter.number }), make("span", {}, chapter.name)), list);
    // Phones start with the pane closed. Wide screens always show it (site.css).
    const open = opener(button, list, side);
    list.addEventListener("click", () => open(false));
    bar.after(side);
    document.body.classList.add("has-side");
  }
}
