// ===== Német kezdő: a feladatcsomag (PACK) a közös vázhoz =====
// Vonatút Németországon át: minden téma egy állomás. A német szövegek nyelvjelölést kapnak (de()),
// a magyarázat pedig három szintű: rövid tipp → szabály (1. lépés) → a szóra szabott indok („Miért?”).
import { el, escHtml as E } from '../core/dom.js';
import { GERMAN_KEYS } from '../core/answer-spec.js';
import { newItem, srsStep, isDue } from '../core/srs.js';
import { dayNum } from '../core/dates.js';
import { WORDS } from './words.js';
import { D, G, GENUS_RULES, articleGuide, pluralGuide, CONJ, PERSONS, SUBJECTS, TAILS, PRESENT_SUMMARY, CONJ_PATTERNS, verbGuide } from './grammar.js';
import { CONTEXT } from './context.js';

// [id, név, állomás, ikon, alcím, szín] – az állomások sorrendje egy München → Berlin vonatút
const TOPICS = [
  ['nevelo', 'Névelők', 'München', '🥨', 'Melyik névelő illik a főnévhez?', '#a21caf'],
  ['ragozas', 'Igeragozás', 'Nürnberg', '🏰', 'Találd meg a személyhez illő igealakot!', '#1d4ed8'],
  ['szotanulas', 'Szótanulás', 'Stuttgart', '🚗', 'Fordíts a beállított irányban!', '#047857'],
  ['iras', 'Helyesírás', 'Frankfurt', '🏙️', 'Írd le pontosan a német szót!', '#0e7490'],
  ['tiles', 'Betűkirakó', 'Köln', '⛪', 'Rakd ki a német szót!', '#6d28d9'],
  ['tobbes', 'Egyből több', 'Hamburg', '⚓', 'Gyakorold a többes számot a névelővel!', '#92400e'],
  ['mondat', 'Szavak mondatban', 'Berlin', '🐻', 'Válaszd ki a mondatba illő szót!', '#be123c'],
].map(([id, name, place, icon, sub, color]) => ({ id, name, place, icon, tagline: name, sub, color }));
const THEMES = [
  ['mix', 'Vegyes témák'], ['iskola', 'Iskola és tanszerek'], ['gyumolcs-zoldseg', 'Gyümölcs és zöldség'],
  ['test', 'Testrészek'], ['igek', 'Tevékenységek'], ['feladatlap', 'Feladatlapok'], ['egyeb', 'Egyéb főnevek'],
  ['melleknev-hatarozoszo', 'Melléknevek és határozószók'], ['egyeb-kifejezes', 'Udvarias kifejezések'],
  ['nyelvtani-szavak', 'Nyelvtani szavak (mondatban)'],
];
const SET = (key, label, values, help) => ({ key, label, help, group: 'play', scope: 'child', type: 'radio', default: values[0][0], options: values.map(([value, label]) => ({ value, label })) });
const lookup = id => TOPICS.find(t => t.id === id);
const unique = xs => [...new Set(xs)];
const norm = v => String(v ?? '').normalize('NFC').trim().replace(/\s+/gu, ' ');
const huNorm = v => norm(v).toLocaleLowerCase('hu');
const deLower = v => norm(v).toLocaleLowerCase('de');
const stripUml = s => s.replace(/[äöüÄÖÜ]/g, c => ({ ä: 'a', ö: 'o', ü: 'u', Ä: 'A', Ö: 'O', Ü: 'U' }[c]));
// A kérdés: címke, a kérdezett szó (német: deWord=true), és egy magyar részlet
const question = (label, word, detail = '', deWord = true) => `<b>${E(label)}</b><div class="word-display">${deWord ? D(word) : E(word)}</div>${detail ? `<p>${detail}</p>` : ''}`;
const deForms = w => w.articles ? [...w.articles.map(a => a + ' ' + w.de), ...(w.variants || [])] : [w.de];
const nakedForms = w => w.articles ? unique(deForms(w).map(f => f.slice(f.indexOf(' ') + 1))) : [w.de];
const wordPool = WORDS.filter(w => !Object.hasOwn(CONTEXT, w.de));
const noun = WORDS.filter(w => w.pos === 'noun');
const context = WORDS.filter(w => Object.hasOwn(CONTEXT, w.de));
// Az „Egyből több” csak egyes számú, megszámlálható főnevekkel (a csak többes számúak és az anyagnevek kimaradnak)
export const PLURAL_NOUNS = noun.filter(w => w.number === 'singular' && w.plural);
const items = {
  nevelo: noun.flatMap(w => [[w, ''], ...(w.variants || []).map(v => [w, v])]),
  ragozas: WORDS.filter(w => Object.hasOwn(CONJ, w.de)).flatMap(w => PERSONS.map((_, i) => [w, String(i)])),
  szotanulas: [...wordPool.flatMap(w => [[w, 'dehu'], [w, 'hude']]), ...context.map(w => [w, 'context'])],
  iras: wordPool.map(w => [w, '']),
  tiles: wordPool.filter(w => !w.de.includes(' ')).map(w => [w, '']),
  tobbes: PLURAL_NOUNS.map(w => [w, '']),
  mondat: context.map(w => [w, 'context']),
};
const subId = ([w, v]) => v ? `${w.id}|${v}` : w.id;
const allKeys = Object.fromEntries(Object.entries(items).map(([k, a]) => [k, new Map(a.map(x => [subId(x), x]))]));
const pref = u => u?.prefs || {};
function pool(topic, u) {
  let a = items[topic] || [];
  if (topic === 'szotanulas') {
    const { deTheme = 'mix', deDir = 'mix' } = pref(u);
    a = a.filter(([w, v]) => (deTheme === 'mix' || w.topics.includes(deTheme)) && (deDir === 'mix' || v === 'context' || v === deDir));
    if (!a.length) a = items.szotanulas;
  }
  return a;
}
const sameHu = (w, label) => w.hu.some(h => huNorm(h) === huNorm(label));
function related(w) { return unique([w, ...wordPool.filter(o => o !== w && o.pos === w.pos && sameHu(o, w.hu[0]))]); }
function makeChoice(correct, alternatives, n, rng) {
  const a = Array.isArray(correct) ? correct : [correct];
  return { kind: 'choice', options: rng.shuffle([...a, ...rng.shuffle(unique(alternatives).filter(o => !a.includes(o))).slice(0, Math.max(1, n - a.length))]), correct };
}
const text = value => ({ kind: 'text', extraKeys: GERMAN_KEYS, correct: value });
// A feladat összeállítása.
//   tip    – rövid tipp (hint); slip(v) – a „Lehet, hogy itt csúszott el” sor a rossz válaszhoz (alapból a tipp)
//   rule   – szabály (1. magyarázatlépés); reason – a szóra szabott indok („Miért?”, 2. lépés)
//   extra  – további magyarázatlépések; help – a lépésenkénti súgó (F1) lépései, a választ nem árulják el
function finish(base, { q, answer, solution = answer.correct, correct, tip, slip, rule, reason, extra = [], help, speech, normalize = norm }) {
  const accepted = [].concat(solution), final = correct || accepted[0];
  const ok = v => accepted.some(x => normalize(x) === normalize(v));
  const steps = [rule, reason, ...extra].filter(Boolean);
  return {
    ...base, q, answer, solution: final, correctText: final, normalize,
    check: value => ({ ok: ok(value) }),
    hint: tip, rule: reason || rule, helpSteps: help || [tip], steps,
    why: v => (v == null || ok(v) ? reason || rule : (slip && slip(v)) || tip),
    speech, speechLang: 'hu-HU',
  };
}
// A súgóban nem maradhat olyan lépés, amely szó szerint kimondja a választ (például a szabály egyik példája).
function safeHelp(steps, answers) {
  const bare = h => String(h).replace(/<br\s*\/?>/g, ' ').replace(/<[^>]+>/g, ''); // a kiemelés ne vágja ketté a szót
  return steps.filter(h => ![].concat(answers).some(a => new RegExp(`(?<!\\p{L})${a}(?!\\p{L})`, 'u').test(bare(h))));
}
const progressKey = task => `${task.topic}::${task.sub}`;
function reviewList(u, allowed) {
  const topics = new Set(allowed || TOPICS.map(t => t.id)), today = dayNum();
  return Object.entries(u?.words || {}).flatMap(([k, s]) => {
    const [topic, sub] = k.split('::');
    const needs = s?.last?.length && Number(s.last.at(-1)) === 0;
    return topics.has(topic) && allKeys[topic]?.has(sub) && (needs || isDue(s, today)) ? [{ topic, sub }] : [];
  });
}
const status = (u, id) => {
  const seen = Object.entries(u?.words || {}).filter(([k]) => k.startsWith(id + '::')).map(([, s]) => s);
  const n = seen.reduce((a, s) => a + s.n, 0), ok = seen.reduce((a, s) => a + s.ok, 0), p = n ? Math.round(ok * 100 / n) : 0;
  return { level: PACK.levelOf(u), stars: n < 5 ? 0 : p >= 90 ? 3 : p >= 75 ? 2 : p >= 50 ? 1 : 0, label: n ? `${p}% elsőre jó · ${n} feladat` : lookup(id)?.sub || '' };
};

// --- Feladattípusok
function articleTask(base, w, v) {
  const art = v ? v.split(' ')[0] : w.articles[0], name = v ? v.slice(v.indexOf(' ') + 1) : w.de;
  const g = articleGuide(w, name, art);
  const slip = x => {
    if (x === 'die' && w.number === 'singular' && w.plural && art !== 'die')
      return `A ${D('die')} a többes szám névelője (${D(w.plural)}). Itt egy darabról van szó: ${D(art + ' ' + name)}.`;
    return g.tip;
  };
  const label = w.number === 'plural' ? 'Többes számú szó: melyik a névelő?' : 'Melyik a határozott névelő?';
  return finish(base, { q: question(label, name, E(w.hu[0])), answer: { kind: 'choice', options: ['der', 'die', 'das'], correct: art },
    solution: art, tip: g.tip, slip, rule: g.rule, reason: g.reason, help: safeHelp([g.tip, g.help], `${art} ${name}`), speech: D(name) });
}
function verbTask(base, w, v, L, n, rng) {
  const i = +v, { forms } = CONJ[w.de], g = verbGuide(w.de, i), answer = forms[i], tail = TAILS[w.de] ? ' ' + TAILS[w.de] : '';
  const label = w.de === 'möchten' ? 'Udvarias kívánság: melyik az alak?' : 'Mi az ige helyes alakja?';
  const solution = w.de === 'basteln' && i === 0 ? [answer, 'bastele'] : answer;
  const slip = x => {
    const y = norm(x), j = forms.indexOf(y);
    if (j >= 0 && j !== i) return `A ${D(y)} a ${D(PERSONS[j])} alakja. Itt a ${D(PERSONS[i])} kell.`;
    return g.tip;
  };
  return finish(base, { q: question(label, `${SUBJECTS[i]} ___${tail}`, `(${D(w.de)}${i === 5 ? ': ők vagy Ön, Önök' : ''})`),
    // választásnál az ige összes (különböző) alakja ott van, keverve; a Kihívás szinten beírás
    answer: L === 3 ? text(answer) : { kind: 'choice', options: rng.shuffle(unique(forms)), correct: answer }, solution,
    tip: g.tip, slip, rule: g.rule, reason: g.reason, extra: [g.table], help: safeHelp([g.help, g.rule], [].concat(solution).filter(a => a !== w.de)) }); // a főnévi igenév a kérdésben is ott áll
}
function pluralTask(base, w, L, n, rng) {
  const a = w.plural, sing = deForms(w)[0], noun = a.slice(4), g = pluralGuide(w);
  // elterelők: hihető, de rossz végződések (e-végű szóhoz nem „-ee”, „-eer”), az umlaut hiánya vagy fölöslegessége, rossz névelő
  const s = w.de, endsE = /e$/.test(s);
  const umlautSwap = noun !== stripUml(noun) ? stripUml(noun) : noun.replace(/[aou](?=[^aou]*$)/, c => ({ a: 'ä', o: 'ö', u: 'ü' }[c]));
  const bad = unique([`die ${s}`, endsE ? `die ${s}s` : `die ${s}e`, endsE ? `die ${s}n` : `die ${s}en`, endsE ? `die ${s}r` : `die ${s}er`, `die ${s}s`, `die ${umlautSwap}`, `${w.articles[0]} ${noun}`]);
  const slip = x => {
    const y = norm(x);
    if (!/^die\s/u.test(y)) return G('Többes számban a névelő mindig `die`.');
    if (stripUml(y) === stripUml(a) && y !== a) return `Figyelj az umlautra: ${D(a)}.`;
    if (y === `die ${w.de}`) return `Ez a szó többes számban megváltozik: ${D(sing)} → ${D(a)}.`;
    return g.tip;
  };
  return finish(base, { q: question('Hogy van többes számban? A névelőt is add meg!', sing, E(w.hu[0])),
    answer: L === 3 ? text(a) : makeChoice(a, bad, n, rng), solution: a, tip: g.tip, slip, rule: g.rule, reason: g.reason, help: [g.help], speech: D(sing) });
}
function contextTask(base, w, n, rng) {
  const [sentence, hu, word, bad, rule, reason] = CONTEXT[w.de];
  const cap = /(?:^|[.!?]\s+)___/u.test(sentence) ? s => s[0].toLocaleUpperCase('de') + s.slice(1) : s => s;
  const answer = cap(word), full = sentence.replace('___', answer);
  const tip = E('Figyeld a magyar mondatot és a hiány környékét!');
  return finish(base, { q: question('Melyik szó illik a mondatba?', sentence, `„${E(hu)}”`), answer: makeChoice(answer, bad.split(' ').map(cap), n, rng),
    solution: answer, tip, rule: G(rule), reason: `${D(full)} ${G(reason)}` });
}
function spellSlip(target) {
  return x => {
    const y = norm(x), t = [].concat(target);
    if (t.some(s => deLower(s) === deLower(y) && s !== y)) return /^\p{Lu}/u.test(t[0]) ? E('A német főnevek nagy kezdőbetűvel írandók.') : E('Figyelj a kis- és nagybetűre!');
    if (t.some(s => stripUml(s) === stripUml(y) && s !== y)) return E('Figyelj az umlautra: ä, ö, ü.');
    if (t.some(s => s.includes('ß') && s.replace(/ß/g, 'ss') === y)) return `Itt ${D('ß')} kell, nem ${D('ss')}.`;
    return '';
  };
}

export const PACK = {
  id: 'nemet-kezdo', contractVersion: 1, version: '1.1.0', stepHelp: true,
  topics: TOPICS, levels: { count: 3, mode: 'manual' },
  settings: [
    SET('level', 'Nehézség', [[1, 'Kezdő'], [2, 'Gyakorló'], [3, 'Kihívás']], 'Kihíváson az igeragozásnál, a többes számnál és a magyar → német szótanulásnál beírás.'),
    SET('deTheme', 'Szótanulás: téma', THEMES, 'A Szótanulás kártya témáját állítja. A többi kártyára nem hat.'),
    SET('deDir', 'Szótanulás: irány', [['mix', 'Vegyes irány'], ['dehu', 'Német → magyar'], ['hude', 'Magyar → német']], 'A nyelvtani szavak mindig mondatban jelennek meg.'),
  ],
  newUser: () => ({ words: {} }),
  normUser(u) { u.words ||= {}; for (const s of Object.values(u.words)) if (s) s.last = Array.isArray(s.last) ? s.last : Object.values(s.last || {}); return u; },
  levelOf: u => [1, 2, 3].includes(+pref(u).level) ? +pref(u).level : 1,
  status, progressKey,
  plan(u, n, rng, allowed) {
    const list = TOPICS.filter(t => !allowed || allowed.includes(t.id));
    if (!list.length) return [];
    const asOf = dayNum();
    const queues = rng.shuffle(list).map(t => {
      const a = rng.shuffle(pool(t.id, u).map(subId).map(sub => ({ topic: t.id, sub })));
      return { topic: t.id, rows: a.sort((x, y) => Number(isDue(u?.words?.[progressKey(y)], asOf)) - Number(isDue(u?.words?.[progressKey(x)], asOf))) };
    });
    const out = [];
    while (out.length < n) {
      for (const q of queues) {
        if (out.length >= n) break;
        if (!q.rows.length) q.rows = rng.shuffle(pool(q.topic, u).map(x => ({ topic: q.topic, sub: subId(x) })));
        out.push(q.rows.shift());
      }
    }
    return out;
  },
  review: { count: (u, allowed) => reviewList(u, allowed).length, plan: (u, n, rng, allowed) => rng.shuffle(reviewList(u, allowed)).slice(0, n) },
  record(u, t, r) { u.words ||= {}; const k = progressKey(t); srsStep(u.words[k] ||= newItem(), r === 1, dayNum()); return null; },
  twin(t, item, rng, u) {
    const from = allKeys[t.topic].get(t.sub);
    let choices = pool(t.topic, u).filter(x => x[0] !== from?.[0] && (t.topic !== 'szotanulas' || x[1] === from?.[1]));
    if (t.topic === 'ragozas') { const same = choices.filter(x => x[1] === from?.[1] && CONJ[x[0].de].kind === CONJ[from[0].de].kind); if (same.length) choices = same; }
    if (t.topic === 'nevelo') { const same = choices.filter(x => x[0].articles[0] === from?.[0].articles[0] && x[0].number === from?.[0].number); if (same.length) choices = same; }
    if (!choices.length) choices = items[t.topic].filter(x => x[0] !== from?.[0] && x[1] === from?.[1]);
    if (!choices.length) choices = items[t.topic].filter(x => x[0] !== from?.[0]);
    return { topic: t.topic, sub: subId(rng.pick(choices)), level: t.level };
  },
  makeTask(item, rng, u) {
    const { topic } = item, L = [1, 2, 3].includes(+item.level) ? +item.level : this.levelOf(u), n = L + 1;
    const entry = allKeys[topic].get(item.sub) || rng.pick(pool(topic, u));
    const [w, v] = entry, base = { topic, sub: subId(entry), level: L, meta: lookup(topic).name };
    if (topic === 'nevelo') return articleTask(base, w, v);
    if (topic === 'ragozas') return verbTask(base, w, v, L, n, rng);
    if (topic === 'tobbes') return pluralTask(base, w, L, n, rng);
    if (v === 'context') return contextTask(base, w, n, rng);
    const match = related(w), hu = w.hu[0], forms = deForms(w);
    if (topic === 'szotanulas' && v === 'dehu') {
      const all = `${forms.map(D).join(' / ')} = ${E(w.hu.join(' / '))}`;
      return finish(base, { q: `<b>Mit jelent magyarul?</b><div class="word-display">${forms.map(D).join(' / ')}</div>`,
        answer: makeChoice(hu, wordPool.filter(x => x !== w && !w.hu.some(h => sameHu(x, h))).map(x => x.hu[0]), n, rng), solution: w.hu,
        tip: E('Gondolj arra, melyik témában találkoztál ezzel a szóval!'), reason: all, speech: D(forms[0]), normalize: huNorm });
    }
    if (topic === 'szotanulas') {
      const all = unique(match.flatMap(deForms));
      const bad = wordPool.filter(o => o.pos === w.pos && !match.includes(o)).map(o => deForms(o)[0]);
      return finish(base, { q: question('Mi a német megfelelője?', hu, w.pos === 'noun' ? E('Névelővel együtt.') : '', false),
        answer: L === 3 ? text(forms[0]) : makeChoice(forms[0], bad, n, rng), solution: all,
        tip: E(w.pos === 'noun' ? 'Idézd fel a teljes német alakot, a névelővel együtt!' : 'Idézd fel a német szót!'),
        slip: w.pos === 'noun' ? x => (!/^(der|die|das)\s/u.test(norm(x)) ? E('Főnévnél a névelőt is írd elé: der, die vagy das.') : '') : null,
        reason: `${E(hu)} = ${all.map(D).join(' / ')}`, speech: E(hu) });
    }
    const spell = unique(match.flatMap(nakedForms)), tiles = topic === 'tiles';
    return finish(base, { q: question(tiles ? 'Rakd ki németül, névelő nélkül!' : 'Írd be németül, névelő nélkül!', hu, E(tiles ? 'Az itt megadott betűkből rakd ki.' : 'Főnévnél figyelj a nagy kezdőbetűre!'), false),
      answer: tiles ? { kind: 'tiles', word: w.de } : text(w.de), solution: tiles ? w.de : spell,
      tip: E('Figyelj a nagy kezdőbetűre, és az ä, ö, ü, ß betűkre!'), slip: spellSlip(tiles ? w.de : spell),
      reason: `${E(hu)} = ${(tiles ? [w.de] : spell).map(D).join(' / ')}`, speech: E(hu) });
  },
  help(id) {
    const t = lookup(id);
    const guide = id === 'nevelo' ? { about: 'A névelőt sokszor a szóval együtt kell megtanulni, de néhány szabály segít.', items: Object.values(GENUS_RULES).map(([kind, rule, ex, note]) => `${kind}: ${rule} Példa: ${ex}. ${note}`), example: 'das Mädchen, de der Kuchen' }
      : id === 'ragozas' ? { about: 'A jelen idejű személyragok és a gyakori eltérések.', items: [...PRESENT_SUMMARY, ...CONJ_PATTERNS], example: 'du lernst, du rechnest, du liest, du hast' }
      : id === 'szotanulas' ? { about: 'A Beállításokban külön választható a szótéma és a fordítás iránya. A nyelvtani szavak mondatban szerepelnek.', example: 'die Birne = körte' }
      : id === 'tobbes' ? { about: 'Többes számban a névelő mindig die. A szó kaphat végződést (-e, -er, -n, -en, -s) és umlautot.', example: 'der Zahn → die Zähne' }
      : id === 'mondat' ? { about: 'A rövid magyar mondat segít kiválasztani a megfelelő német szót.', example: 'Ich bin in der Schule.' }
      : { about: 'A főnevek nagybetűsek. Az umlaut és a ß nem cserélhető le más betűre.', example: 'Mäppchen, Fuß, süß' };
    return { title: `${t.icon} ${t.place}: ${t.name}`, subtitle: t.sub, tip: 'Feladat közben az F1 a jobb oldali súgót nyitja meg.', ...guide };
  },
  // felolvasáskor a hiány (___) rövid szünet legyen, ne „aláhúzás”; a kiemelés (<b>) nem bontja szét a szót
  speechText: html => String(html ?? '').replace(/<\/?b\b[^>]*>/g, '').replace(/<[^>]+>/g, ' ').replace(/_{2,}/g, ' … '),
  topicLabel: id => lookup(id)?.name || id,
  subLabel: (id, sub) => allKeys[id]?.get(sub)?.[0].de || '',
  parentTopics(box, u) { for (const t of TOPICS) box.append(el('p', null, `<b>${E(t.place)} · ${E(t.name)}</b>: ${E(status(u, t.id).label)}`)); },
};
