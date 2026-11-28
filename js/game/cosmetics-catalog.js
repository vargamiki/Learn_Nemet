// ===== A Német vonatút kinyitható tárgyai =====
// Egy tárgy: { id: "fajta:érték", kind, label, show, ... }. A ranglétra (game/ranks.js) mondja meg, melyik rangnál nyílik.
// Az ünnepi (különleges) tárgyak az u.owned listából jönnek (game/events.js).
export const KINDS = [
  { id: "av", label: "Avatar", icon: "🐕", slot: "avatar" },
  { id: "bg", label: "Táj", icon: "🏞️", slot: "bg" },
  { id: "confetti", label: "Konfetti", icon: "🎊", slot: "confetti" },
  { id: "frame", label: "Névkeret", icon: "🏷️", slot: "frame" },
];
export const DEFAULTS = { bg: "bg:night-train", confetti: "confetti:color", frame: "frame:none" };

const av = (e, label, special) => ({ id: "av:" + e, kind: "av", label, show: e, value: e, ...(special ? { special: true } : {}) });
// háttér (táj): a váz a --space1/--space2/--glow változókból rajzolja
const bg = (v, label, space1, space2, glow, special) => ({ id: "bg:" + v, kind: "bg", label, vars: { space1, space2, glow }, ...(special ? { special: true } : {}) });
export const ITEMS = [
  av("🐕", "Dackel, a tacskó"), av("🐱", "Cica"), av("🦊", "Róka"), av("🐻", "Berlini maci"), av("🐰", "Nyuszi"), av("🐼", "Panda"),
  av("🐸", "Béka"), av("🦉", "Bagoly"), av("🧒", "Utas gyerek"), av("👧", "Utas lány"), av("👦", "Utas fiú"),
  av("🐿️", "Mókus"), av("🦔", "Sün"), av("🐮", "Alpesi tehén"), av("🦌", "Szarvas"), av("🦁", "Oroszlán"), av("🐺", "Farkas"),
  av("🦄", "Egyszarvú"), av("🐲", "Sárkány"), av("🧳", "Bőrönd"), av("🗺️", "Térkép"), av("🚲", "Bicikli"), av("⚽", "Focilabda"),
  av("🤖", "Robot"), av("🦅", "Sas"), av("🏰", "Kastély"), av("🚄", "Gyorsvonat"), av("🚂", "Gőzmozdony"),
  bg("night-train", "Éjszakai vonat", "#0b1026", "#1e293b", "#3b82f6"),
  bg("rhine", "Rajna-völgy", "#052e2b", "#0f766e", "#5eead4"),
  bg("black-forest", "Fekete-erdő", "#03200f", "#14532d", "#22c55e"),
  bg("alps", "Alpok", "#0c1a33", "#1e40af", "#e0f2fe"),
  bg("north-sea", "Északi-tenger", "#04131f", "#075985", "#38bdf8"),
  bg("castle", "Mesekastély", "#1a0b2e", "#5b21b6", "#f0abfc"),
  bg("city-lights", "Városi fények", "#111827", "#7c2d12", "#fbbf24"),
  bg("legend", "Legendás aurora", "#020617", "#1e3a8a", "#22d3ee"),
  { id: "confetti:color", kind: "confetti", label: "Színes konfetti", show: "🎊", colors: ["#000000", "#dc2626", "#facc15", "#22c55e", "#3b82f6", "#ec4899"], shape: "rect" },
  { id: "confetti:pretzel", kind: "confetti", label: "Perec-eső", show: "🥨", colors: ["#b45309", "#d97706", "#f59e0b", "#fde68a"], shape: "dot" },
  { id: "confetti:stars", kind: "confetti", label: "Csillageső", show: "🌠", colors: ["#fde68a", "#facc15", "#ffffff", "#c4b5fd"], shape: "star" },
  { id: "frame:none", kind: "frame", label: "Nincs keret", show: "▫️", cls: "" },
  { id: "frame:silver", kind: "frame", label: "Ezüst keret", show: "🥈", cls: "fr-silver" },
  { id: "frame:gold", kind: "frame", label: "Arany keret", show: "🥇", cls: "fr-gold" },
  // ünnepi (különleges) tárgyak: eseményből (u.owned), csak megszerzés után látszanak
  av("🎅", "Nikolaus (Mikulás)", true), av("⛄", "Hóember", true), av("🎄", "Fenyő", true), av("🥳", "Szilveszter", true),
  bg("xmas-market", "Karácsonyi vásár", "#1c0a0a", "#7f1d1d", "#fbbf24", true),
  bg("snowy", "Havas peron", "#0f172a", "#334155", "#e0f2fe", true),
  { id: "confetti:snow", kind: "confetti", label: "Hópelyhek", show: "❄️", colors: ["#ffffff", "#e0f2fe", "#bae6fd", "#c7d2fe"], shape: "dot", special: true },
  { id: "confetti:fireworks", kind: "confetti", label: "Tűzijáték", show: "🎆", colors: ["#f43f5e", "#facc15", "#22d3ee", "#a3e635", "#f472b6", "#ffffff"], shape: "star", special: true },
];
export const itemById = id => ITEMS.find(i => i.id === id);
