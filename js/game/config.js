// ===== Német kezdő – vonatút Németországon át: a játék paraméterei a közös vázhoz =====
// Kabala: Dackel, a tacskó 🐕. Végig elkíséri a gyereket, és németül dicsér (magyar fordítással, német hanggal).
import { PACK } from "../pack/index.js";
import { settingsDefs } from "../shell/settings-defs.js";
import { de } from "../core/lang.js";
import { FIREBASE_CONFIG } from "./firebase-config.js";
import * as ranks from "./ranks.js";
import * as catalog from "./cosmetics-catalog.js";
import * as events from "./events.js";
import * as gifts from "./gifts.js";
import { migrateFamily, migrateUser, newId } from "./migrate.js";

// Dackel dicsérete: [német, magyar]
export const DACKEL_PRAISE = [
  ["Super!", "Szuper!"], ["Sehr gut!", "Nagyon jó!"], ["Toll!", "Klassz!"], ["Prima!", "Remek!"],
  ["Wunderbar!", "Csodás!"], ["Klasse!", "Nagyszerű!"], ["Genau!", "Pontosan!"], ["Richtig!", "Helyes!"],
];

export const GAME = {
  id: "nemet-kezdo",
  title: "Német vonatút",
  settingsTitle: "⚙️ Szülői beállítások",
  storeKey: "nemet_kezdo_v1", simKey: "nemet_kezdo_sim",
  firebase: FIREBASE_CONFIG,      // közös learn-projekt (FIREBASE.md)
  cloudApp: "nemet",              // a játék saját ága a felhőben: families/{család}/apps/nemet – ne változtasd meg
  serviceWorker: "",
  bodyClass: "",
  logo: "🚂", mascot: "🐕",
  pointsIcon: "⭐", pointsName: "pont",
  topicWord: { one: "állomás", many: "állomások", acc: "állomásra", tab: "🚉 Állomások" },
  homeWord: "főmenü",
  praise: DACKEL_PRAISE.map(([g, h]) => `🐕 ${de(g)} <small>(${h})</small>`),
  texts: {
    welcome: "Üdv a Német vonatúton! 🚂", pickAvatar: "Hogy hívnak? Válassz egy avatart is! Dackel, a tacskó már vár a peronon. 🐕",
    unlockHint: "🎁 Gyakorlással újabb avatarokat, tájakat és konfettit nyithatsz ki!", go: "Beszállás! 🚂",
    helloTodo: "Indulhat a mai utazás? Dackel már a vonaton ül! 🐕", helloDone: "A mai utazás kész! Gyakorolhatsz tovább. 🌟",
    start: "🚂 Indulás", cont: "🚂 Tovább utazunk", again: "🚂 Még egy út", mission: "🚂 Napi utazás", plus: "🚂 Plusz kör",
    explainTitle: "Nézzük meg együtt! 🐕", sideIcon: "🐕", helpTitle: "❓ Milyen állomások vannak?",
    homeTip: "🐕 Dackel tippje: a főneveket mindig névelővel együtt mondd ki: der Tisch, die Tür, das Buch!", playTip: "",
  },
  legendLine: "Te vagy a Német vonatút Legendája! 🌟",
  defaults: { goalTasks: 10, goalMin: 15, bigGoal: 30, freeTasks: 10 },
  speechLang: "hu-HU",
  ranks, catalog, events, gifts,
  migrate: { family: migrateFamily, user: migrateUser, newId },
};

export const SETTINGS = settingsDefs(GAME, PACK);
