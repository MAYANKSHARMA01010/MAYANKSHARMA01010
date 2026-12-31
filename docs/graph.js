const chart = document.querySelector("#graph");
const filter = document.querySelector("#month");
const selected = document.querySelector("#selected");
const svg = "http://www.w3.org/2000/svg";
const monthFormat = new Intl.DateTimeFormat("en", { month: "long", year: "numeric", timeZone: "UTC" });
const dayFormat = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
const github = "https://github.com/MAYANKSHARMA01010";
let points = [];

function element(name, attributes) {
  const node = document.createElementNS(svg, name);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  return node;
}

function describe(period) {
  const first = dayFormat.format(new Date(period.start));
  const dates = period.start === period.end ? first : `${first} – ${dayFormat.format(new Date(period.end))}`;
  return `${dates} · ${period.count} ${period.count === 1 ? "contribution" : "contributions"}`;
}

function show(period) {
  const link = document.createElement("a");
  link.href = `${github}?from=${period.start}&to=${period.end}#js-contribution-activity`;
  link.textContent = "Open period on GitHub";
  selected.replaceChildren(describe(period), " · ", link);
}

function activate(index, focus = false) {
  const entry = points[index];
  if (!entry) return;
  for (const { control } of points) {
    control.classList.remove("active");
    control.setAttribute("tabindex", "-1");
    control.setAttribute("aria-pressed", "false");
  }
  entry.control.classList.add("active");
  entry.control.setAttribute("tabindex", "0");
  entry.control.setAttribute("aria-pressed", "true");
  if (focus) entry.control.focus();
  show(entry.period);
}

function periodsFor(days, mode) {
  if (mode !== "all") {
    return days.filter(day => day.date.startsWith(mode)).map(day => ({ start: day.date, end: day.date, count: day.count }));
  }
  const weeks = new Map();
  for (const day of days) {
    const week = weeks.get(day.week) ?? { start: day.date, end: day.date, count: 0 };
    week.end = day.date;
    week.count += day.count;
    weeks.set(day.week, week);
  }
  return [...weeks.values()];
}

function render(periods) {
  points = [];
  chart.replaceChildren();
  const left = 42;
  const top = 14;
  const baseline = 170;
  const step = 17;
  const width = left + (periods.length - 1) * step + 20;
  const maximum = Math.max(4, Math.ceil(Math.max(...periods.map(period => period.count)) / 4) * 4);
  chart.setAttribute("width", width);
  chart.setAttribute("height", 193);
  chart.setAttribute("viewBox", `0 0 ${width} 193`);
  for (let index = 0; index <= 4; index++) {
    const y = baseline - (baseline - top) * index / 4;
    const label = element("text", { x: left - 9, y: y + 4, "text-anchor": "end", class: "axis" });
    label.textContent = maximum * index / 4;
    chart.append(element("line", { x1: left, x2: width - 15, y1: y, y2: y, class: "gridline" }), label);
  }
  const coords = periods.map((period, index) => [left + index * step, baseline - (baseline - top) * period.count / maximum]);
  chart.append(element("polyline", { points: coords.map(coord => coord.join(",")).join(" "), class: "trend" }));
  for (const [index, period] of periods.entries()) {
    const [x, y] = coords[index];
    const control = element("g", { role: "button", class: "point", "aria-label": describe(period) });
    control.append(element("rect", { x: x - 8, y: top - 5, width: 16, height: baseline - top + 15, fill: "transparent" }));
    control.append(element("circle", { cx: x, cy: y, r: 3 }));
    control.addEventListener("pointerenter", () => show(period));
    control.addEventListener("pointerleave", () => {
      const active = points.find(point => point.control.classList.contains("active"));
      if (active) show(active.period);
    });
    control.addEventListener("click", () => activate(index, true));
    control.addEventListener("keydown", event => {
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        activate(Math.max(0, Math.min(index + (event.key === "ArrowRight" ? 1 : -1), points.length - 1)), true);
      } else if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        activate(index);
      }
    });
    points.push({ period, control });
    chart.append(control);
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
  filter.addEventListener("change", () => render(periodsFor(days, filter.value)));
  render(periodsFor(days, "all"));
}

init().catch(() => { selected.textContent = "Could not load this snapshot. Open GitHub to view the current calendar."; });
