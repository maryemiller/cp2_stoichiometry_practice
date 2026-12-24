/*
  Picks the chapter for the "What We're Working On Now" box on the home page.

  To change a date, edit it below (year-month-day). Dates are the A day start.
  Each school year, change all of the dates.

  A chapter that is not on the site yet is skipped, and the box keeps the one before it. Once its
  link (like ch11.html) is in the home page list, it shows up by itself.
*/
const STARTS = [
  ["2026-08-20", "2"],
  ["2026-09-08", "3"], // Chapters 3 and 4
  ["2026-09-29", "5"],
  ["2026-10-13", "6"], // Chapters 6 and 7
  ["2026-11-04", "8"],
  ["2026-11-30", "9"],
  ["2027-01-11", "10"],
  ["2027-01-28", "11"],
  ["2027-02-24", "12"],
  ["2027-03-16", "14"], // before Chapter 13
  ["2027-04-07", "13"],
  ["2027-04-30", "15"],
];
const SUMMER = "2027-06-01"; // the box is hidden from this day on

const now = new Date();
const two = (n) => String(n).padStart(2, "0");
const today = `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;

const link = STARTS
  .filter(([start]) => start <= today)
  .map(([, chapter]) => document.querySelector(`.chapter-list a[href="ch${chapter}.html"]`))
  .filter(Boolean)
  .at(-1);

if (link && today < SUMMER) {
  const parts = [...link.querySelectorAll(".visually-hidden, .number, strong")].map((part) => part.cloneNode(true));
  document.getElementById("now-chapter").append(...parts);
  document.getElementById("now-link").href = link.getAttribute("href");
  document.getElementById("now").hidden = false;
}
