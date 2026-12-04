// A Német vonatút saját tesztjei: szóanyag, névelők, többes szám, igeragozás, magyarázatok, nyelvjelölés, arculat.
// Futtatás: node tests/nemet-pack.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PACK, PLURAL_NOUNS } from '../js/pack/index.js';
import { WORDS } from '../js/pack/words.js';
import { CONJ, PERSONS, TAILS, markForm } from '../js/pack/grammar.js';
import { CONTEXT } from '../js/pack/context.js';
import { normalizePack } from '../js/core/pack-contract.js';
import { makeRng } from '../js/core/rng.js';
import { unmarkedForeign, speechParts } from '../js/core/lang.js';
import { sameText, textKey } from '../js/core/dedupe.js';
import { GAME, SETTINGS } from '../js/game/config.js';
import { RANKS } from '../js/game/ranks.js';
import { ITEMS, KINDS } from '../js/game/cosmetics-catalog.js';

const p = normalizePack(PACK), rng = makeRng(7), u = () => ({ ...p.newUser(), prefs: {} });
const t = (topic, sub, level = 3, player = u()) => p.makeTask({ topic, sub, level }, rng, player);
const nouns = WORDS.filter(w => w.pos === 'noun');
const plain = h => textKey(h);

// Minden feladat minden szinten (a téma összes elemével)
function allTasks() {
  const out = [];
  for (const T of PACK.topics) for (const level of [1, 2, 3]) {
    const seen = new Set();
    for (const item of p.plan(u(), 2000, rng, [T.id])) {
      if (seen.has(item.sub)) continue; seen.add(item.sub);
      out.push(t(item.topic, item.sub, level));
    }
  }
  return out;
}
const ALL = allTasks();
const GRAMMAR = ALL.filter(x => ['nevelo', 'ragozas', 'tobbes', 'mondat'].includes(x.topic));

// Minden német szöveg, amelyet a feladatokban jelölni kell
const GERMAN = [
  ...nouns.flatMap(w => [w.de, ...w.articles.map(a => `${a} ${w.de}`), ...(w.variants || []), ...(w.plural ? [w.plural] : [])]),
  ...WORDS.filter(w => w.pos !== 'noun' && w.de.length > 3).map(w => w.de),
  ...Object.entries(CONJ).flatMap(([v, { forms }]) => [v, ...forms.map((f, i) => `${PERSONS[i].split('/')[0]} ${f}`)]),
  ...Object.values(TAILS),
  ...Object.values(CONTEXT).flatMap(([s, , word]) => [s, s.replace('___', word)]),
  'der Kuchen', 'das Hündchen', 'die Haustür', 'die Kinder',
];

test('Szóanyag: 200 egyedi szócikk, 132 főnév, 32 ige hat személyben', () => {
  assert.equal(WORDS.length, 200);
  assert.equal(new Set(WORDS.map(w => w.id)).size, 200);
  assert.equal(nouns.length, 132);
  const verbs = WORDS.filter(w => w.pos === 'verb');
  assert.equal(verbs.length, 32);
  for (const w of verbs) for (let i = 0; i < 6; i++) {
    const task = t('ragozas', `${w.id}|${i}`);
    assert(task.check(CONJ[w.de].forms[i]).ok, `${w.de} ${i}`);
  }
});

test('Minden főnévnek pontosan egy névelője van', () => {
  for (const w of nouns) {
    assert.equal(w.articles.length, 1, `${w.de}: ${w.articles}`);
    assert(['der', 'die', 'das'].includes(w.articles[0]), w.de);
  }
});

test('Minden főnévnek van többes száma, vagy indoka, hogy miért nincs', () => {
  for (const w of nouns) {
    assert.notEqual(!!w.plural, !!w.noPlural, `${w.de}: vagy plural, vagy noPlural kell (pontosan az egyik)`);
    if (w.plural) assert.match(w.plural, /^die \p{Lu}/u, w.de);
    if (w.number === 'plural') assert.equal(w.plural, `die ${w.de}`, w.de);
  }
  assert(PLURAL_NOUNS.length >= 110, `az „Egyből több” ${PLURAL_NOUNS.length} szóval megy`);
  assert(t('tobbes', 'noun:Zahn').check('die Zähne').ok);
  assert(!t('tobbes', 'noun:Zahn').check('die Zahne').ok);
  assert(t('tobbes', 'noun:Fuß').check('die Füße').ok);
});

test('Finger: csak der Finger, a die Finger a többes szám', () => {
  const finger = nouns.find(w => w.de === 'Finger');
  assert.deepEqual(finger.articles, ['der']);
  assert.equal(finger.plural, 'die Finger');
  const art = t('nevelo', 'noun:Finger');
  assert(art.check('der').ok);
  assert(!art.check('die').ok);
  assert.match(art.why('die'), /többes szám/);
  const vocab = t('szotanulas', 'noun:Finger|hude');
  assert(vocab.check('der Finger').ok);
  assert(!vocab.check('die Finger').ok);
});

test('Magyarázat: rövid tipp, szabály az 1. lépésben, a szóra szabott indok a „Miért?” sorban', () => {
  const girl = t('nevelo', 'noun:Mädchen');
  assert(girl.check('das').ok && !girl.check('die').ok);
  assert.match(girl.steps[0], /-chen/);
  assert.match(girl.steps[0], /der Kuchen/);
  assert.match(plain(girl.rule), /das mädchen mert chen végű/);
  assert.match(plain(t('nevelo', 'noun:Klassenzimmer').rule), /das zimmer/);
  for (const x of GRAMMAR) {
    const where = `${x.topic} ${x.sub}`;
    assert(x.steps.length >= 2, where);
    assert(!sameText(x.hint, x.steps[0]), `${where}: a tipp ne legyen azonos a szabállyal`);
    assert(!sameText(x.rule, x.steps[0]), `${where}: a „Miért?” ne legyen azonos a szabállyal`);
    assert(!sameText(x.hint, x.rule), `${where}: a tipp ne legyen azonos a „Miért?” sorral`);
    const slip = x.why('\u0000rossz');
    assert(slip && !sameText(slip, x.steps[0]), `${where}: a „Lehet, hogy itt csúszott el” ne a szabály legyen`);
    assert(plain(slip).length <= Math.max(60, plain(x.steps[0]).length), `${where}: a „Lehet, hogy itt csúszott el” rövid tipp`);
  }
  // a „Miért?” a szóról szól
  for (const x of ALL.filter(x => x.topic === 'nevelo' || x.topic === 'tobbes')) {
    const w = WORDS.find(w => w.id === x.sub.split('|')[0]);
    assert(plain(x.rule).includes(plain(w.de)), `${x.sub}: a „Miért?” említse a szót`);
  }
});

test('Minden német szöveg nyelvjelölést kap (német hang olvassa fel)', () => {
  for (const x of ALL) assert.deepEqual(unmarkedForeign(x, GERMAN, 'de-DE'), [], `${x.topic} ${x.sub}`);
  // a felolvasás: a mondatos feladat német része német hanggal, a hiány nélkül
  const s = t('mondat', 'other:den|context');
  const parts = speechParts(s.q, 'hu-HU', PACK.speechText);
  assert(parts.some(x => x.lang === 'de-DE' && /Ich habe/.test(x.text) && !/_/.test(x.text)));
  assert(speechParts(t('ragozas', 'verb:lesen|1').q, 'hu-HU').some(x => x.lang === 'de-DE' && /Du/.test(x.text)));
});

test('Igeragozás: választásnál az ige mind a hat alakja ott van (az egyformák egyszer)', () => {
  for (const [v, { forms }] of Object.entries(CONJ)) for (const level of [1, 2]) for (let i = 0; i < 6; i++) {
    const task = t('ragozas', `verb:${v}|${i}`, level);
    assert.equal(task.answer.kind, 'choice');
    assert.deepEqual([...task.answer.options].sort(), [...new Set(forms)].sort(), `${v} ${i}`);
  }
  assert.equal(t('ragozas', 'verb:lernen|1', 3).answer.kind, 'text');
});

test('Kiemelés: a toldalék félkövér, a tőhangváltás színes, a felolvasás egyben mondja a szót', () => {
  assert.equal(markForm('schlafen', 1), 'schl[+ä]f{st}');
  assert.equal(markForm('schlafen', 0, true), 'schl[-a]f{e}');
  assert.equal(markForm('geben', 2), 'g[+i]b{t}');
  assert.equal(markForm('rechnen', 1), 'rechn{est}');
  assert.equal(markForm('sein', 1), 'bist');
  for (const [v, { forms }] of Object.entries(CONJ)) for (let i = 0; i < 6; i++)
    assert.equal(markForm(v, i).replace(/[{}]|\[[+-]|\]/g, ''), forms[i], `${v} ${i}: a kiemelés nem változtat a szón`);
  const verb = t('ragozas', 'verb:schlafen|1');
  assert.match(verb.rule, /schl<b class="v-new">ä<\/b>f<b class="sfx">st<\/b>/);
  assert.match(verb.rule, /schl<b class="v-old">a<\/b>f/);
  assert.match(verb.steps[0], /f<b class="v-new">ä<\/b>hr<b class="sfx">st<\/b>/, 'a szabály példáiban is');
  assert.match(t('ragozas', 'verb:lernen|1').steps[0], /du <b class="sfx">-st<\/b>/, 'a végződéstáblában is');
  assert.match(t('tobbes', 'noun:Zahn').rule, /Z<b class="v-new">ä<\/b>hn<b class="sfx">e<\/b>/);
  const parts = speechParts(verb.rule, 'hu-HU', PACK.speechText);
  assert(parts.some(x => x.lang === 'de-DE' && /du schläfst/.test(x.text)), JSON.stringify(parts));
  for (const T of PACK.topics) assert.doesNotMatch(Object.values(PACK.help(T.id)).flat().join(' '), /[{}]|\[[+-]/, `${T.id}: a súgóban nincs jelölés`);
});

test('Rendhagyó és elváló alakok, német helyesírás', () => {
  assert(t('ragozas', 'verb:basteln|0').check('bastele').ok);
  assert(t('ragozas', 'verb:lesen|1').check('liest').ok);
  assert(!t('ragozas', 'verb:lesen|1').check('liesst').ok);
  assert(t('ragozas', 'verb:werden|2').check('wird').ok);
  assert(t('ragozas', 'verb:zuordnen|1').check('ordnest').ok);
  assert.match(t('ragozas', 'verb:zuordnen|1').q, /Wörter zu/);
  const word = t('iras', 'noun:Mäppchen');
  assert(word.check('Mäppchen').ok);
  assert(!word.check('mäppchen').ok);
  assert.match(word.why('mäppchen'), /nagy kezdőbetű/);
  assert.match(word.why('Mappchen'), /umlaut/);
  assert(!t('iras', 'noun:Fuß').check('Fuss').ok);
  assert.match(t('iras', 'noun:Fuß').why('Fuss'), /ß/);
});

test('Témaszűrés, fordítás és mondatkezdő nagybetű', () => {
  const player = u(); player.prefs = { deTheme: 'test', deDir: 'hude' };
  for (const i of p.plan(player, 30, rng, ['szotanulas'])) {
    const task = t(i.topic, i.sub, 1, player), id = task.sub.split('|')[0];
    assert(WORDS.find(w => w.id === id).topics.includes('test'));
    assert(task.sub.endsWith('|hude'));
  }
  assert(t('szotanulas', 'noun:Buntstift|hude').check('der Farbstift').ok);
  assert(t('szotanulas', 'noun:Laptop|hude').check('der Laptop').ok);
  assert.match(plain(t('mondat', 'other:er|context').rule), /er schreibt/);
  assert.equal(p.plan(player, 5, rng, []).length, 0);
});

test('Hibajavító kör, ikerfeladat, önálló mentéskulcs', () => {
  const player = u(), item = t('nevelo', 'noun:Mädchen');
  p.record(player, item, 0);
  assert.equal(p.review.count(player, ['nevelo']), 1);
  assert.equal(p.review.count(player, ['ragozas']), 0);
  assert.equal(p.review.plan(player, 1, rng, ['nevelo'])[0].sub, item.sub);
  assert.notEqual(p.twin(item, item, rng, player).sub, item.sub);
  p.record(player, item, 1);
  assert.equal(p.review.count(player, ['nevelo']), 0);
  assert.equal(GAME.id, PACK.id);
  assert.equal(GAME.storeKey, 'nemet_kezdo_v1');
  assert.notEqual(GAME.storeKey, GAME.simKey);
  assert(SETTINGS.some(s => s.key === 'deTheme'));
  assert(SETTINGS.some(s => s.key === 'stepHelp'));
});

test('A súgó (❓ / F1) egyik feladatnál sem mondja ki a választ', () => {
  const bare = h => String(h).replace(/<br\s*\/?>/g, ' ').replace(/<[^>]+>/g, ''); // a kiemelés ne vágja ketté a szót
  const bad = [];
  for (const task of ALL.filter(x => ['nevelo', 'ragozas'].includes(x.topic))) {
    const [id, variant] = task.sub.split('|'), w = WORDS.find(x => x.id === id);
    const answers = task.topic === 'nevelo' ? [variant || `${w.articles[0]} ${w.de}`] : [].concat(task.solution).filter(a => a !== w.de); // a főnévi igenév a kérdésben is látszik
    for (const a of answers) {
      if (task.helpSteps.some(h => new RegExp(`(?<!\\p{L})${a}(?!\\p{L})`, 'u').test(bare(h)))) bad.push(`${task.sub}: ${a}`);
    }
    assert(task.helpSteps.length, task.sub);
  }
  assert.deepEqual([...new Set(bad)], []);
});

test('Arculat: vonatút Németországon át, Dackel németül dicsér, nincs űrös örökség', () => {
  const SPACE = /🚀|🧑‍🚀|👩‍🚀|👨‍🚀|👽|Űr|űr(?!lap)|rakét|bolygó|galaxis|⛽/iu;
  const texts = JSON.stringify({ ...GAME, ranks: undefined, catalog: undefined, events: undefined, gifts: undefined, migrate: undefined });
  assert.doesNotMatch(texts, SPACE);
  assert.doesNotMatch(JSON.stringify(RANKS) + JSON.stringify(ITEMS) + JSON.stringify(KINDS), SPACE);
  assert.doesNotMatch(readFileSync(new URL('../index.html', import.meta.url), 'utf8'), SPACE);
  assert.equal(GAME.texts.start, '🚂 Indulás');
  assert.equal(GAME.mascot, '🐕');
  assert(GAME.praise.every(x => /lang="de-DE"/.test(x)), 'Dackel németül dicsér, német hanggal');
  const cities = ['München', 'Nürnberg', 'Stuttgart', 'Frankfurt', 'Köln', 'Hamburg', 'Berlin'];
  assert.deepEqual(PACK.topics.map(x => x.place), cities);
  assert(PACK.topics.every(x => x.icon && x.tagline));
  // minden rangból kinyíló tárgy létezik
  for (const r of RANKS) for (const id of r.unlocks) assert(ITEMS.some(i => i.id === id), id);
});
