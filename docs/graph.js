const chart = document.querySelector("#graph");
const filter = document.querySelector("#month");
const form = document.querySelector("#dates");
const from = document.querySelector("#from");
const to = document.querySelector("#to");
const resolution = document.querySelector("#resolution");
const tickFormat = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", timeZone: "UTC" });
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
  const point = points.find(point => point.period === period);
  if (point) drawTooltip(point);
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
  if (mode === "daily") {
    return days.map(day => ({ start: day.date, end: day.date, count: day.count }));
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

function drawTooltip({ x, y, period }) {
  chart.querySelector("#tooltip")?.remove();
  const width = Number(chart.getAttribute("width"));
  const cardWidth = 246;
  const cardX = Math.max(5, Math.min(x + 12, width - cardWidth - 5));
  const cardY = y < 65 ? y + 12 : y - 59;
  const group = element("g", { id: "tooltip", "pointer-events": "none", "aria-hidden": "true" });
  group.append(element("line", { x1: x, x2: x, y1: 34, y2: 190, stroke: "#8c8c8c", "stroke-dasharray": "4 4" }));
  group.append(element("rect", { x: cardX, y: cardY, width: cardWidth, height: 47, rx: 7, class: "tooltip-bg" }));
  const start = tickFormat.format(new Date(period.start));
  const end = tickFormat.format(new Date(period.end));
  const label = element("text", { x: cardX + 11, y: cardY + 18, class: "tooltip-text" });
  const sameYear = period.start.slice(0, 4) === period.end.slice(0, 4);
  label.textContent = period.start === period.end
    ? dayFormat.format(new Date(period.start))
    : sameYear ? `${start} – ${end}, ${period.end.slice(0, 4)}`
      : `${dayFormat.format(new Date(period.start))} – ${dayFormat.format(new Date(period.end))}`;
  const total = element("text", { x: cardX + 11, y: cardY + 36, class: "tooltip-text", "font-weight": "700" });
  total.textContent = `${period.count} ${period.count === 1 ? "contribution" : "contributions"}`;
  group.append(label, total);
  chart.append(group);
}

function render(periods) {
  points = [];
  chart.replaceChildren();
  const left = 54;
  const top = 34;
  const baseline = 190;
  const step = Math.max(18, Math.min(64, 244 / Math.max(1, periods.length - 1)));
  const width = Math.max(330, left + (periods.length - 1) * step + 39);
  const maximum = Math.max(4, Math.ceil(Math.max(...periods.map(period => period.count)) / 4) * 4);
  chart.setAttribute("width", width);
  chart.setAttribute("height", 246);
  chart.setAttribute("viewBox", `0 0 ${width} 246`);
  for (let index = 0; index <= 4; index++) {
    const y = baseline - (baseline - top) * index / 4;
    const label = element("text", { x: left - 9, y: y + 4, "text-anchor": "end", class: "axis" });
    label.textContent = maximum * index / 4;
    chart.append(element("line", { x1: left, x2: width - 15, y1: y, y2: y, class: "gridline" }), label);
  }
  const yTitle = element("text", { x: left, y: 17, class: "axis", "font-weight": "700" });
  yTitle.textContent = "Contributions";
  const xTitle = element("text", { x: (left + width - 15) / 2, y: 238, class: "axis", "text-anchor": "middle", "font-weight": "700" });
  xTitle.textContent = resolution.value === "weekly" ? "Week starting" : "Date";
  chart.append(yTitle, xTitle);
  const coords = periods.map((period, index) => [left + index * step, baseline - (baseline - top) * period.count / maximum]);
  const labelEvery = Math.max(1, Math.ceil(68 / step));
  for (let index = 0; index < periods.length; index += labelEvery) {
    const [x] = coords[index];
    const tick = element("text", { x, y: 214, "text-anchor": "middle", class: "axis" });
    tick.textContent = tickFormat.format(new Date(periods[index].start));
    chart.append(tick);
  }
  chart.append(element("polyline", { points: coords.map(coord => coord.join(",")).join(" "), class: "trend" }));
  for (const [index, period] of periods.entries()) {
    const [x, y] = coords[index];
    const control = element("g", { role: "button", class: "point", "aria-label": describe(period) });
    control.append(element("rect", { x: x - step / 2, y: top - 5, width: step, height: baseline - top + 15, fill: "transparent" }));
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
    points.push({ period, control, x, y });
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
  const first = days[0].date;
  const last = days.at(-1).date;
  for (const field of [from, to]) {
    field.min = first;
    field.max = last;
  }
  from.value = first;
  to.value = last;
  let start = first;
  let end = last;
  const update = () => render(periodsFor(days.filter(day => day.date >= start && day.date <= end), resolution.value));
  resolution.addEventListener("change", update);
  filter.addEventListener("change", () => {
    const preset = filter.value === "all" ? days : days.filter(day => day.date.startsWith(filter.value));
    start = from.value = preset[0].date;
    end = to.value = preset.at(-1).date;
    resolution.value = filter.value === "all" ? "weekly" : "daily";
    update();
  });
  form.addEventListener("submit", event => {
    event.preventDefault();
    if (from.value > to.value) {
      to.setCustomValidity("Choose an end date on or after the start date.");
      to.reportValidity();
      return;
    }
    start = from.value;
    end = to.value;
    filter.value = "custom";
    update();
  });
  filter.add(new Option("Custom dates", "custom"));
  filter.options[filter.options.length - 1].disabled = true;
  for (const field of [from, to]) field.addEventListener("input", () => to.setCustomValidity(""));
  update();
}

init().catch(() => { selected.textContent = "Could not load this snapshot. Open GitHub to view the current calendar."; });
