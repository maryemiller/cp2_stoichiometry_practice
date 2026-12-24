/* The home page: the games in the "What We're Working On Now" box, and the topics on each chapter card. */
{
  const HOW = {
    Fix: "Find the step that went wrong.",
    Sort: "Put each card in the right group.",
    Matching: "Find the pairs that go together.",
    Heating: "Climb the curve to reach the flag.",
  };

  document.querySelectorAll(".chapter-list a").forEach((card) => {
    const { topics } = SITE_CHAPTERS.find(({ page }) => page === card.getAttribute("href"));
    const list = document.createElement("span");
    list.className = "card-topics";
    list.textContent = topics.map(({ name }) => name.split(":")[0]).join("\u00a0· ");
    if (topics.length > 1) card.querySelector(".card-words").append(list);
  });

  const now = SITE_CHAPTERS.find(({ page }) => page === document.getElementById("now-link").getAttribute("href"));
  if (now) {
    document.getElementById("now-games").append(...now.games.map(({ name, page }) => {
      const link = document.createElement("a");
      link.href = page;
      const title = document.createElement("strong");
      title.textContent = name;
      const how = document.createElement("span");
      how.textContent = HOW[name.match(/^\w+/)[0]] || "";
      link.append(title, how);
      const item = document.createElement("li");
      item.append(link);
      return item;
    }));
  }
}
