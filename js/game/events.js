// ===== A Német vonatút ünnepei (2026/27 tél) =====
// Az eseménymotor közös (js/core/events.js). A tárgyak a game/cosmetics-catalog.js-ben vannak ("av:…", "bg:…"); a matricák "st:…".
const pts = n => ({ pts: n }), avatar = v => ({ item: "av:" + v }), theme = v => ({ item: "bg:" + v }), sticker = e => ({ item: "st:" + e });

// Adventskalender: 24 ablak – főleg pont és matricák; különleges: 6. Nikolaus, 13. havas peron, 20. hóember, 24. karácsonyi vásár
const ADVENT = [
  [pts(20)], [sticker("🥨")], [pts(30)], [sticker("⭐")], [pts(20)], [avatar("🎅")],
  [sticker("🍪")], [pts(30)], [sticker("🧦")], [pts(50)], [sticker("🔔")], [pts(20)],
  [theme("snowy")], [sticker("🕯️")], [pts(30)], [sticker("🍬")], [pts(50)], [sticker("🎁")],
  [pts(30)], [avatar("⛄")], [sticker("🐕")], [pts(50)], [sticker("🧸")], [theme("xmas-market"), avatar("🎄")],
].map((reward, i) => ({ day: i + 1, reward }));

export const EVENTS = [
  { id: "advent2026", kind: "advent", from: "2026-12-01", to: "2026-12-24", title: "🎄 Adventskalender (adventi naptár)", windows: ADVENT },
  { id: "nikolaus2026", kind: "once", from: "2026-12-06", to: "2026-12-06", when: "missionDone",
    reward: [avatar("🎅"), pts(100)], title: "🎅 Der Nikolaus ist da!", text: "Megjött a Mikulás! Németországban is ma tesznek a gyerekek csizmát az ajtó elé." },
  { id: "xmas2026", kind: "once", from: "2026-12-24", to: "2026-12-26", when: "missionDone",
    reward: [theme("xmas-market"), avatar("🎄"), pts(50)], title: "🎄 Frohe Weihnachten!", text: "Boldog karácsonyt! Ajándék a mai utazásért, nézd meg a Gyűjteményben!" },
  { id: "newyear2027", kind: "once", from: "2026-12-31", to: "2027-01-01", when: "missionDone",
    reward: [avatar("🥳"), { item: "confetti:fireworks" }], title: "🎆 Frohes neues Jahr!", text: "Boldog új évet! Szilveszteri avatar és tűzijáték." },
  { id: "winter", kind: "ambient", from: "12-01", to: "01-06", effect: "snow" },
];
// „Plusz kör”: a napi küldetés után még ennyi feladat – ezután nyitható ki egy korábbi, kihagyott ablak
export const PLUS_ROUND = 5;
