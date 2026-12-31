const chart = document.querySelector("#graph");
const filter = document.querySelector("#month");
const selected = document.querySelector("#selected");
const palette = ["#24354e", "#1c5555", "#28786e", "#36a88d", "#8af2ce"];
const svg = "http://www.w3.org/2000/svg";
const monthFormat = new Intl.DateTimeFormat("en", { month: "long", year: "numeric", timeZone: "UTC" });
const dayFormat = new Intl.DateTimeFormat("en", { dateStyle: "full", timeZone: "UTC" });
const github = "https://github.com/MAYANKSHARMA01010";
let tiles = [];

function describe(day) {
  const label = dayFormat.format(new Date(day.date));
  return `${label} · ${day.count} ${day.count === 1 ? "contribution" : "contributions"}`;
}

function activate(index, focus = false) {
  const entry = tiles[index];
  if (!entry) return;
  for (const { tile } of tiles) {
    tile.classList.remove("active");
    tile.setAttribute("tabindex", "-1");
    tile.setAttribute("aria-pressed", "false");
  }
  entry.tile.classList.add("active");
  entry.tile.setAttribute("tabindex", "0");
  entry.tile.setAttribute("aria-pressed", "true");
  if (focus) entry.tile.focus();
  const link = document.createElement("a");
  link.href = `${github}?from=${entry.day.date}&to=${entry.day.date}#js-contribution-activity`;
  link.textContent = "Open date on GitHub";
  selected.replaceChildren(describe(entry.day), " · ", link);
}

function render(days) {
  tiles = [];
  chart.replaceChildren();
  const start = days[0].week;
  const width = (days.at(-1).week - start + 1) * 16 + 3;
  chart.setAttribute("width", width);
  chart.setAttribute("height", 114);
  chart.setAttribute("viewBox", `0 0 ${width} 114`);
  for (const [index, day] of days.entries()) {
    const tile = document.createElementNS(svg, "rect");
    const attributes = {
      x: 2 + (day.week - start) * 16, y: 2 + day.day * 16, width: 13, height: 13,
      rx: 3, fill: palette[day.level], class: "tile", role: "button", "aria-label": describe(day),
    };
    for (const [key, value] of Object.entries(attributes)) tile.setAttribute(key, value);
    const tooltip = document.createElementNS(svg, "title");
    tooltip.textContent = describe(day);
    tile.append(tooltip);
    tile.addEventListener("click", () => activate(index, true));
    tile.addEventListener("keydown", event => {
      const moves = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1 };
      if (event.key in moves) {
        event.preventDefault();
        activate(Math.max(0, Math.min(index + moves[event.key], tiles.length - 1)), true);
      } else if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        activate(index);
      }
    });
    tiles.push({ day, tile });
    chart.append(tile);
  }
  activate(0);
}

async function init() {
  const response = await fetch("contributions.json");
  if (!response.ok) throw Error("Contribution snapshot unavailable");
  const days = await response.json();
  for (const month of new Set(days.map(day => day.date.slice(0, 7)))) {
    filter.add(new Option(monthFormat.format(new Date(month + "-01")), month));
  }
  filter.addEventListener("change", () => render(filter.value === "all" ? days : days.filter(day => day.date.startsWith(filter.value))));
  for (const color of palette) {
    const swatch = document.createElement("span");
    swatch.className = "swatch";
    swatch.style.backgroundColor = color;
    swatch.setAttribute("aria-hidden", "true");
    document.querySelector("#legend").append(swatch);
  }
  document.querySelector("#legend").append("More");
  render(days);
}
init().catch(() => { selected.textContent = "Could not load this snapshot. Open GitHub to view the current calendar."; });
