// ===== Német nyelvtan: névelő, többes szám, igeragozás =====
// Minden magyarázat három szintű (a keret 1.17-es ismétlésszűrőjével együtt így nem ismétlődik):
//   tip    – rövid tipp (hint és a „Lehet, hogy itt csúszott el” sor),
//   rule   – az általános szabály (a magyarázat 1. lépése),
//   reason – a szóra szabott indok (a „Miért?” sor és a magyarázat 2. lépése).
// A német részek <span lang="de-DE">…</span> jelölést kapnak (de()), így német hang olvassa fel őket.
import { escHtml as E } from '../core/dom.js';
import { de } from '../core/lang.js';

// Kiemelés a német részben: {st} = toldalék (félkövér, kék), [+ä] = megváltozott hang (zöld), [-a] = eredeti hang (piros).
// A felolvasó ezeket a jelöléseket nem hallja (PACK.speechText szóköz nélkül veszi ki a <b> címkét).
const FMT = s => E(s).replace(/\{([^}]*)\}/g, '<b class="sfx">$1</b>').replace(/\[\+([^\]]*)\]/g, '<b class="v-new">$1</b>').replace(/\[-([^\]]*)\]/g, '<b class="v-old">$1</b>');
const LONE_SUFFIX = /^-[\p{L}]+(?:\/-[\p{L}]+)*$/u;
export const D = s => de(LONE_SUFFIX.test(String(s)) ? `<b class="sfx">${E(s)}</b>` : FMT(s));
// Szövegben `…` közé írt német részek jelölése: G('A `der Kuchen` nem ilyen.')
// A magyar részben álló német végződések (-chen, -ung, -st …) is jelölést kapnak, ha szóköz vagy zárójel előzi meg őket.
const SUFFIX = /(^|[\s(])(-[a-zäöüß]+(?:\/-[a-zäöüß]+)*)/gu;
const markSuffixes = s => E(s).replace(SUFFIX, (_, pre, suf) => pre + D(suf));
export const G = s => String(s).split('`').map((p, i) => (i % 2 ? D(p) : markSuffixes(p))).join('');
export const plain = s => String(s).replace(/`/g, '').replace(/\{([^}]*)\}/g, '$1').replace(/\[[+-]([^\]]*)\]/g, '$1');

// --- A súgó (F1, témaleírás) teljes kezdő szabálytára: [fajta, szabály, példa, megjegyzés]; sima szöveg
export const GENUS_RULES = {
  diminutive: ['Szabály', 'A -chen és -lein kicsinyítő képző után das áll.', 'das Brötchen, das Büchlein', 'A der Kuchen betűsora hasonló, de nem kicsinyítő képző.'],
  feminine: ['Szabály', 'Az -ung, -heit, -keit, -schaft, -ei, -ität és -ion képző nőnemet ad.', 'die Zeitung, die Freiheit, die Freundschaft', 'A puszta betűsor nem elég: der Sprung, das Ei.'],
  personF: ['Szabály', 'A női személyt jelölő -in képzős főnév névelője die.', 'der Lehrer → die Lehrerin', 'A das Mädchen nem -in képzős, hanem kicsinyítő alak.'],
  masculine: ['Szabály', 'A személyt vagy eszközt jelölő -er képző hímnemet ad.', 'der Fahrer, der Spitzer', 'Az -er betűsor önmagában nem elég: das Fenster.'],
  compound: ['Szabály', 'Összetett szóban az utolsó tag adja a névelőt.', 'die Schule + die Tasche → die Schultasche', 'Nem az első tag számít.'],
  natural: ['Szabály', 'Személyeknél gyakran a valódi nem dönt.', 'die Mama, der Vati', 'Kivétel: das Mädchen (kicsinyítő képző).'],
  plural: ['Szabály', 'Többes számban alanyesetben a névelő mindig die.', 'das Kind → die Kinder; der Zahn → die Zähne', 'Ettől az egyes számú szó még nem lesz nőnemű.'],
  finalE: ['Gyakori minta', 'A legtöbb -e végű főnév nőnemű, de ez nem biztos szabály.', 'die Lampe, die Banane', 'Kivételek: der Name, das Auge, das Gemüse.'],
  loans: ['Gyakori minta', 'Sok -ment és -um végű jövevényszó semlegesnemű.', 'das Dokument, das Museum', 'Kivétel: der Moment.'],
  calendar: ['Jelentés szerinti minta', 'A napok, hónapok és évszakok neve hímnemű.', 'der Montag, der Mai, der Sommer', 'De: die Woche, das Jahr.'],
  mixed: ['Nincs szabály', 'Sok szónál a névelőt a szóval együtt kell megtanulni.', 'der Tisch, die Tür, das Buch', 'Mondd ki mindig névelővel!'],
};

// --- Névelő
// Szóra szabott indokok. A kulcs a szóalak; a nem felsorolt szavaknál nincs megbízható kezdő szabály.
const DIMINUTIVE = new Set(['Mädchen', 'Mäppchen']);
const FEMININE_SUFFIX = { Einrichtung: '-ung' };
const PERSON_F = new Set(['Lehrerin', 'Schülerin']);
const PERSON_M = { Lehrer: 'személyt jelöl', Schüler: 'személyt jelöl', Computer: 'eszközt jelöl', Füller: 'eszközt jelöl', Spitzer: 'eszközt jelöl' };
const NATURAL = { Mama: 'nőt jelöl', Vati: 'férfit jelöl' };
export const COMPOUNDS = {
  Klassenzimmer: 'das Zimmer', Bleistift: 'der Stift', Buntstift: 'der Stift', Farbstift: 'der Stift', Filzstift: 'der Stift',
  Papierkorb: 'der Korb', Radiergummi: 'der Gummi', Rucksack: 'der Sack', Fahrrad: 'das Rad', Klebstoff: 'der Stoff',
  Malkasten: 'der Kasten', Malzeug: 'das Zeug', Musikbuch: 'das Buch', Schultasche: 'die Tasche',
  Schwimmzeug: 'das Zeug', Turnzeug: 'das Zeug', Fußball: 'der Ball', Wortschatz: 'der Schatz',
  Arbeitsblatt: 'das Blatt', Vorname: 'der Name', Fußsohle: 'die Sohle', Erdbeere: 'die Beere', Himbeere: 'die Beere',
  Ellbogen: 'der Bogen',
};
const FINAL_E = new Set('Aufgabe Blume Klasse Lampe Schere Schule Stunde Kreide Mappe Aprikose Banane Birne Bohne Erbse Gurke Karotte Kirsche Melone Orange Pflaume Tomate Traube Zitrone Nase Zunge'.split(' '));
const FINAL_E_EXCEPTIONS = { Name: 'der', Auge: 'das', Gemüse: 'das' };

// Visszaad: { tip, rule, reason, help } (HTML). name: a kérdezett alak; art: a helyes névelő.
export function articleGuide(w, name = w.de, art = w.articles[0], plural = w.number === 'plural') {
  const full = `${art} ${name}`;
  if (plural) return {
    tip: G('Ez többes számú szó. Többes számban a névelő mindig `die`.'),
    rule: G('Többes számban alanyesetben a névelő mindig `die`, bármi is az egyes számú szó neme. Példa: `das Kind` → `die Kinder`.'),
    reason: `${D(full)}: ez a szó többes számú, ezért ${D('die')}.`,
    help: G('Gondold végig: egy dologról vagy többről szól a szó? Példa: `das Kind` → `die Kinder`.'),
  };
  if (name !== w.de) return {   // névelőváltozat (pl. die Zehe a der Zeh mellett)
    tip: E('Ennek a szónak két alakja van, és mindkettőnek saját névelője.'),
    rule: E('Néhány szónak két helyes alakja is van, eltérő névelővel. Mindkettőt a saját névelőjével tanuld meg.'),
    reason: `${D(full)}: a ${D(w.articles[0] + ' ' + w.de)} mellett ez a másik helyes alak.`,
    help: E('Figyeld meg a szó végét: ez a másik alakja egy ismert szónak.'),
  };
  if (DIMINUTIVE.has(name)) return {
    tip: E('Nézd meg a szó végét: kicsinyítő képző?'),
    rule: G('A -chen és -lein kicsinyítő képzős szavak névelője mindig `das`. Vigyázz: a `der Kuchen` csak hasonlít, abban nincs képző.'),
    reason: `${D(full)}, mert ${D('-chen')} végű: ez kicsinyítő képző.`,
    help: G('Kicsinyítő képzők: -chen, -lein. Példa: `das Hündchen`, `das Büchlein`.'),
  };
  if (FEMININE_SUFFIX[name]) return {
    tip: E('Nézd meg a szó végét: ez a képző mindig ugyanazt a névelőt kapja.'),
    rule: G('Az -ung, -heit, -keit és -schaft végű főnevek nőneműek: `die`. Példa: `die Zeitung`, `die Freiheit`.'),
    reason: `${D(full)}, mert ${D(FEMININE_SUFFIX[name])} végű.`,
    help: G('Képzők, amelyek után mindig `die` áll: -ung, -heit, -keit, -schaft.'),
  };
  if (PERSON_F.has(name)) return {
    tip: E('Nőről vagy férfiről szól ez a szó? Nézd meg a végét is!'),
    rule: G('A női személyt jelölő -in végű főnév névelője `die`. Példa: `der Fahrer` → `die Fahrerin`.'),
    reason: `${D(full)}, mert ${D('-in')} végű női személy (${D('der ' + name.replace(/in$/, ''))} → ${D(full)}).`,
    help: G('Férfi → nő: `der Fahrer` → `die Fahrerin`.'),
  };
  if (PERSON_M[name]) return {
    tip: E('Ki vagy mi ez? Személy vagy eszköz -er végződéssel?'),
    rule: G('A személyt vagy eszközt jelölő -er végű főnevek hímneműek: `der`. Példa: `der Fahrer`, `der Drucker`. Vigyázz: `das Fenster` nem ilyen.'),
    reason: `${D(full)}, mert ${D('-er')} végű, és ${PERSON_M[name]}.`,
    help: G('Személy vagy eszköz -er végződéssel: `der Fahrer`, `der Drucker`.'),
  };
  if (NATURAL[name]) return {
    tip: E('Nőről vagy férfiről szól ez a szó?'),
    rule: G('Személyeknél gyakran a valódi nem dönt: nő → `die`, férfi → `der`. Kivétel: `das Mädchen`.'),
    reason: `${D(full)}, mert ${NATURAL[name]}.`,
    help: G('Nő → `die Frau`, férfi → `der Mann`.'),
  };
  if (COMPOUNDS[name]) return {
    tip: E('Összetett szó: az utolsó tagja dönt.'),
    rule: G('Összetett szóban mindig az utolsó tag adja a névelőt. Példa: `das Haus` + `die Tür` → `die Haustür`.'),
    reason: `${D(full)}, mert az utolsó tagja ${D(COMPOUNDS[name])}.`,
    help: G('Bontsd szét a szót! Példa: `das Haus` + `die Tür` → `die Haustür`.'),
  };
  if (FINAL_E.has(name)) return {
    tip: E('Nézd meg az utolsó betűt!'),
    rule: G('A legtöbb -e végű főnév nőnemű: `die`. Ez nem biztos szabály; kivétel például `der Name` és `das Auge`.'),
    reason: `${D(full)}: ${D('-e')} végű, és mint a legtöbb ilyen szó, nőnemű.`,
    help: G('Sok -e végű szó nőnemű: `die Flasche`, `die Katze`.'),
  };
  if (FINAL_E_EXCEPTIONS[name]) return {
    tip: E('Vigyázz, ez a szó kivétel!'),
    rule: G('A legtöbb -e végű főnév nőnemű, de vannak kivételek: `der Name`, `das Auge`, `das Gemüse`. Ezeket külön jegyezd meg.'),
    reason: `${D(full)}: ${D('-e')} végű, mégsem nőnemű. Ez kivétel.`,
    help: G('Sok -e végű szó nőnemű, de nem mind: `die Lampe`, de `das Auge`.'),
  };
  return {
    tip: E('Idézd fel a szót a névelőjével együtt!'),
    rule: G('Sok szónál nincs biztos szabály: a névelőt a szóval együtt kell megtanulni. Mondd ki mindig névelővel: `der Tisch`, `die Tür`, `das Buch`.'),
    reason: `Ennél a szónál nincs biztos szabály. Így jegyezd meg: ${D(full)}.`,
    help: E('Mondd ki magadban a szót névelővel együtt. Melyik hangzik ismerősen?'),
  };
}

// --- Többes szám
const UML = { a: 'ä', o: 'ö', u: 'ü', A: 'Ä', O: 'Ö', U: 'Ü' };
const stripUml = s => s.replace(/äu/g, 'au').replace(/[äöüÄÖÜ]/g, c => ({ ä: 'a', ö: 'o', ü: 'u', Ä: 'A', Ö: 'O', Ü: 'U' }[c]));
// Hogyan lesz az egyes számból többes? { umlaut: 'a → ä' | '', ending: '-e' | '' }
export function pluralShape(sing, plur) {
  let umlaut = '';
  const stem = stripUml(plur);
  if (stem !== plur && stem.startsWith(sing.slice(0, 1))) {
    for (let i = 0; i < plur.length; i++) if (plur[i] !== stem[i]) { umlaut = `${stem[i]} → ${plur[i]}`; break; }
  }
  const base = umlaut ? stem : plur;
  const ending = base.startsWith(sing) ? base.slice(sing.length) : '';
  return { umlaut, ending: ending ? '-' + ending : '' };
}
// Gyakori minták (az 1. magyarázatlépés): a szó végződése és neme alapján
function pluralPattern(w, ending) {
  const s = w.de, art = w.articles[0];
  if (/(chen|lein)$/.test(s)) return G('A -chen és -lein végű szavak többes számban nem változnak: `das Mädchen` → `die Mädchen`.');
  if (/in$/.test(s) && art === 'die') return G('A női személyt jelölő -in végű szavak többes száma -innen: `die Lehrerin` → `die Lehrerin{nen}`.');
  if (ending === '-s') return G('Sok magánhangzóra végződő vagy idegen eredetű szó többes száma -s: `der Kuli` → `die Kuli{s}`, `die Mama` → `die Mama{s}`.');
  if (/(er|el|en)$/.test(s) && art !== 'die') return G('Az -er, -el, -en végű hímnemű és semlegesnemű szavak többes számban nem kapnak végződést, legfeljebb umlautot: `der Lehrer` → `die Lehrer`, `der Apfel` → `die [+Ä]pfel`.');
  if (art === 'die' && (ending === '-n' || ending === '-en')) return G('A nőnemű szavak többes száma többnyire -n vagy -en: `die Lampe` → `die Lampe{n}`, `die Tür` → `die Tür{en}`.');
  if (ending === '-er') return G('Sok egytagú semlegesnemű szó többes száma -er, gyakran umlauttal: `das Buch` → `die B[+ü]ch{er}`, `das Bild` → `die Bild{er}`.');
  if (ending === '-e') return G('Sok hímnemű és egytagú szó többes száma -e, gyakran umlauttal: `der Tisch` → `die Tisch{e}`, `der Stuhl` → `die St[+ü]hl{e}`.');
  return G('A többes számot sokszor a szóval együtt kell megtanulni. A névelő mindig `die`.');
}
// A többes alak kiemeléssel: a megváltozott hang [+…], a végződés {…}
function markPlural(sing, noun, umlaut, ending) {
  let body = ending ? noun.slice(0, noun.length - (ending.length - 1)) : noun;
  if (umlaut) { const n = umlaut.split(' → ')[1], k = body.indexOf(n); if (k >= 0) body = body.slice(0, k) + `[+${n}]` + body.slice(k + n.length); }
  return body + (ending ? `{${ending.slice(1)}}` : '');
}
export function pluralGuide(w) {
  const sing = `${w.articles[0]} ${w.de}`, plur = w.plural, noun = plur.slice(4);
  const { umlaut, ending } = pluralShape(w.de, noun);
  const parts = [];
  if (umlaut) { const [o, n] = umlaut.split(' → '); parts.push(`a tő magánhangzója umlautot kap (${D('[-' + o + ']')} → ${D('[+' + n + ']')})`); }
  if (ending) parts.push(`${D(ending)} végződést kap`);
  const change = parts.length ? parts.join(', és ') : 'a szó nem változik, csak a névelő lesz ' + D('die');
  return {
    tip: G('Többes számban a névelő mindig `die`. Figyeld a szó végét is!'),
    rule: pluralPattern(w, ending),
    reason: `${D(sing)} → ${D('die ' + markPlural(w.de, noun, umlaut, ending))}: ${change}.`,
    help: G('Először a névelő: többes számban mindig `die`. Aztán gondold végig, kap-e a szó végződést (-e, -er, -n, -en, -s) vagy umlautot.'),
    umlaut, ending,
  };
}

// --- Igeragozás
export const PERSONS = ['ich', 'du', 'er/sie/es', 'wir', 'ihr', 'sie/Sie'];
export const SUBJECTS = ['Ich', 'Du', 'Er / Sie / Es', 'Wir', 'Ihr', 'Sie'];
export const ENDINGS = ['-e', '-st', '-t', '-en', '-t', '-en'];
const VERBS = {
  'am Computer sitzen': ['sitze sitzt sitzt sitzen sitzt sitzen', 'sibilant', 'am Computer'],
  antworten: ['antworte antwortest antwortet antworten antwortet antworten', 'extraE'],
  basteln: ['bastle bastelst bastelt basteln bastelt basteln', 'eln'],
  computern: ['computere computerst computert computern computert computern', 'ern'],
  haben: ['habe hast hat haben habt haben', 'haben'],
  kleben: ['klebe klebst klebt kleben klebt kleben'],
  klettern: ['klettere kletterst klettert klettern klettert klettern', 'ern'],
  laufen: ['laufe läufst läuft laufen lauft laufen', 'vowel'],
  lernen: ['lerne lernst lernt lernen lernt lernen'],
  lesen: ['lese liest liest lesen lest lesen', 'vowelSibilant'],
  machen: ['mache machst macht machen macht machen'],
  malen: ['male malst malt malen malt malen'],
  möchten: ['möchte möchtest möchte möchten möchtet möchten', 'wish'],
  rechnen: ['rechne rechnest rechnet rechnen rechnet rechnen', 'extraE'],
  schlafen: ['schlafe schläfst schläft schlafen schlaft schlafen', 'vowel'],
  schmecken: ['schmecke schmeckst schmeckt schmecken schmeckt schmecken'],
  schreiben: ['schreibe schreibst schreibt schreiben schreibt schreiben'],
  sein: ['bin bist ist sind seid sind', 'sein'],
  singen: ['singe singst singt singen singt singen'],
  spielen: ['spiele spielst spielt spielen spielt spielen'],
  springen: ['springe springst springt springen springt springen'],
  tanzen: ['tanze tanzt tanzt tanzen tanzt tanzen', 'sibilant'],
  turnen: ['turne turnst turnt turnen turnt turnen'],
  üben: ['übe übst übt üben übt üben'],
  werden: ['werde wirst wird werden werdet werden', 'werden'],
  zeichnen: ['zeichne zeichnest zeichnet zeichnen zeichnet zeichnen', 'extraE'],
  brauchen: ['brauche brauchst braucht brauchen braucht brauchen'],
  fahren: ['fahre fährst fährt fahren fahrt fahren', 'vowel'],
  geben: ['gebe gibst gibt geben gebt geben', 'vowel'],
  rennen: ['renne rennst rennt rennen rennt rennen'],
  schwimmen: ['schwimme schwimmst schwimmt schwimmen schwimmt schwimmen'],
  zuordnen: ['ordne ordnest ordnet ordnen ordnet ordnen', 'separable', 'zu'],
};
export const CONJ = Object.fromEntries(Object.entries(VERBS).map(([v, [s, kind = 'regular', tail = '']]) => [v, { forms: s.split(' '), kind, tail }]));
// A mondatvégi kiegészítés (a kérdésben a hiány után)
export const TAILS = { zuordnen: 'die Wörter zu', möchten: 'ein Buch', 'am Computer sitzen': 'am Computer' };

const ENDINGS_LINE = 'ich {-e}, du {-st}, er/sie/es {-t}, wir {-en}, ihr {-t}, sie/Sie {-en}';
// Rövid tippek és szabályok igetípusonként (a ` közötti rész német)
const KIND = {
  regular: ['Melyik személyrag illik ehhez a személyhez?', 'A szabályos igéknél a tőhöz a személyrag kerül: `' + ENDINGS_LINE + '`. Példa: `du lern{st}`.'],
  extraE: ['Figyeld a tő végét: -t, -d vagy -n után könnyebb kimondani egy kötőhanggal.', 'Ha a tő -t, -d vagy -chn/-gn/-dn végű, a `du`, `er/sie/es` és `ihr` alak elé kötő-e kerül: `du arbeit{est}`, `er arbeit{et}`, `ihr arbeit{et}`.'],
  sibilant: ['Figyeld a tő végét: sziszegő hang (s, ß, z, tz)?', 'Ha a tő s, ß, z vagy tz hangra végződik, a `du` alak ragja csak -t: `du heiß{t}`, `du tanz{t}`.'],
  vowel: ['Ennél az igénél a tő magánhangzója megváltozhat.', 'Néhány erős igénél a `du` és `er/sie/es` alakban megváltozik a tő magánhangzója (`[-a]` → `[+ä]`, `[-au]` → `[+äu]`, `[-e]` → `[+i]`): `du f[+ä]hr{st}`, `er g[+i]b{t}`. A többi alak szabályos.'],
  vowelSibilant: ['Itt két dologra figyelj: a magánhangzóra és a sziszegő tővégre.', 'A `lesen` igénél a `du` és `er/sie/es` alakban `[-e]` → `[+ie]`, és a sziszegő tővég miatt a `du` alak ragja csak -t: `du l[+ie]s{t}`, `er l[+ie]s{t}`.'],
  eln: ['Az -eln végű igéknél egy e kieshet.', 'Az -eln végű igéknél az `ich` alakban a tő e-je kieshet (`ich bastl{e}`), a `wir` és `sie/Sie` alak ragja pedig csak -n: `wir bastel{n}`.'],
  ern: ['Az -ern végű igéknél a többes szám ragja rövidebb.', 'Az -ern végű igéknél: `ich kletter{e}`, `du kletter{st}`; a `wir` és `sie/Sie` alak ragja csak -n: `wir kletter{n}`.'],
  sein: ['A `sein` rendhagyó: minden alakját külön kell tudni.', 'A `sein` (lenni) rendhagyó: `ich bin, du bist, er ist, wir sind, ihr seid, sie sind`.'],
  haben: ['A `haben` majdnem szabályos, de két alakja rövidebb.', 'A `haben` a `du` és `er/sie/es` alakban elveszti a b-t: `du ha{st}`, `er ha{t}`. A többi alak szabályos: `ich hab{e}, wir hab{en}, ihr hab{t}`.'],
  werden: ['A `werden` rendhagyó: két alakjában e → i.', 'A `werden` rendhagyó: `du w[+i]r{st}`, `er w[+i]rd` (`[-e]` → `[+i]`, és az `er` alak végén nincs -t); `ihr werd{et}`.'],
  wish: ['A `möchten` végződései: -e, -est, -e, -en, -et, -en.', 'A `möchten` (szeretne) a `möch-` tő után így ragozódik: `ich möcht{e}, du möcht{est}, er möcht{e}, wir möcht{en}, ihr möcht{et}, sie möcht{en}`. Az `er` alak ugyanaz, mint az `ich`.'],
  separable: ['Elváló igekötős ige: az igekötő a mondat végére kerül.', 'Az elváló igekötős igéknél az igekötő a mondat végére kerül: `zuordnen` → `ich ordne … zu`. Az `ordn-` tő után kötő-e kell: `du ordn{est}`, `er ordn{et}`.'],
};
export const CONJ_PATTERNS = Object.values(KIND).map(([, r]) => plain(r));
export const PRESENT_SUMMARY = ['Jelen idejű személyragok: ' + plain(ENDINGS_LINE) + '.'];
const stemOf = verb => verb.replace(/(en|n)$/, '');
// Személyragok igetípusonként (a kiemeléshez); null: rendhagyó, nincs kiemelés
const END = {
  regular: ['e', 'st', 't', 'en', 't', 'en'], extraE: ['e', 'est', 'et', 'en', 'et', 'en'], separable: ['e', 'est', 'et', 'en', 'et', 'en'],
  sibilant: ['e', 't', 't', 'en', 't', 'en'], vowel: ['e', 'st', 't', 'en', 't', 'en'], vowelSibilant: ['e', 't', 't', 'en', 't', 'en'],
  eln: ['e', 'st', 't', 'n', 't', 'n'], ern: ['e', 'st', 't', 'n', 't', 'n'], wish: ['e', 'est', 'e', 'en', 'et', 'en'],
  haben: ['e', 'st', 't', 'en', 't', 'en'], werden: ['e', 'st', '', 'en', 'et', 'en'], sein: null,
};
// A ragozott alak kiemelő jelöléssel: tő + {rag}; tőhangváltásnál a megváltozott hang [+…], az ich alakban az eredeti [-…]
export function markForm(verb, j, old = false) {
  const { forms, kind } = CONJ[verb], ends = END[kind];
  if (!ends) return forms[j];
  const cut = k => forms[k].endsWith(ends[k]) ? forms[k].slice(0, forms[k].length - ends[k].length) : null;
  let st = cut(j);
  if (st == null) return forms[j];
  if (['vowel', 'vowelSibilant'].includes(kind) && ([1, 2].includes(j) || old)) {
    const a = cut(0), b = cut(old ? 1 : j);
    let p = 0; while (p < a.length && p < b.length && a[p] === b[p]) p++;
    let q = 0; while (q < a.length - p && q < b.length - p && a[a.length - 1 - q] === b[b.length - 1 - q]) q++;
    const src = old ? a : b, mid = src.slice(p, src.length - q);
    if (mid) st = src.slice(0, p) + (old ? '[-' : '[+') + mid + ']' + src.slice(src.length - q);
  }
  return st + (ends[j] ? `{${ends[j]}}` : '');
}

// Visszaad: { tip, rule, reason, table, help } (HTML)
export function verbGuide(verb, i) {
  const { forms, kind, tail } = CONJ[verb];
  const base = verb === 'am Computer sitzen' ? 'sitzen' : verb === 'zuordnen' ? 'ordnen' : verb;
  const p = PERSONS[i], form = forms[i], say = `${p.split('/')[0]} ${markForm(verb, i)}${tail ? ' … ' + tail : ''}`;
  const stem = stemOf(base);
  let why;
  if (['sein', 'werden'].includes(kind) || (kind === 'haben' && [1, 2].includes(i))) why = `rendhagyó alak, ezt külön kell megtanulni.`;
  else if (kind === 'wish') why = `a ${D('möch-')} tő után ${D(['-te', '-test', '-te', '-ten', '-tet', '-ten'][i])} áll.`;
  else if ((kind === 'extraE' || kind === 'separable') && [1, 2, 4].includes(i)) why = `a ${D(stem + '-')} tő után kötő-e kell, ezért ${D(['', '-est', '-et', '', '-et'][i])}.`;
  else if (kind === 'sibilant' && i === 1) why = `a ${D(stem + '-')} tő sziszegő hangra végződik, ezért a rag csak ${D('-t')}.`;
  else if (kind === 'vowel' && [1, 2].includes(i)) why = `a tő magánhangzója megváltozik (${D('ich ' + markForm(verb, 0, true))} → ${D(p.split('/')[0] + ' ' + markForm(verb, i))}), utána ${D(ENDINGS[i])}.`;
  else if (kind === 'vowelSibilant' && i === 1) why = `${D('[-e]')} → ${D('[+ie]')}, és a sziszegő tővég miatt a rag csak ${D('-t')}.`;
  else if (kind === 'vowelSibilant' && i === 2) why = `${D('[-e]')} → ${D('[+ie]')}, utána ${D('-t')}.`;
  else if (kind === 'eln' && i === 0) why = `az ${D('-eln')} végű igénél a tő e-je kieshet (${D('ich bastle')} vagy ${D('ich bastele')}).`;
  else if ((kind === 'eln' || kind === 'ern') && [3, 5].includes(i)) why = `${D('-eln')}/${D('-ern')} végű igénél itt csak ${D('-n')} a rag.`;
  else if (kind === 'ern' && i === 0) why = `az ${D('-ern')} végű igénél a ${D('-e')} rag a teljes tőhöz kerül.`;
  else why = `a ${D(stem + '-')} tőhöz a ${D(p.split('/')[0])} személyrag kerül: ${D(ENDINGS[i])}.`;
  const sep = kind === 'separable' ? ` Az igekötő (${D('zu')}) a mondat végére kerül.` : '';
  const table = '<b>Az ige hat alakja:</b><br>' + PERSONS.map((pp, j) => D(`${pp} ${markForm(verb, j)}${verb === 'basteln' && j === 0 ? ' / bastele' : ''}${tail ? ' … ' + tail : ''}`)).join('<br>');
  return {
    tip: G(KIND[kind][0]),
    rule: G(KIND[kind][1]),
    reason: `${D(say)}: ${why}${sep}`,
    table,
    help: `<b>Jelen idejű személyragok</b><br>${D(ENDINGS_LINE)}<br><br>${G(KIND[kind][0])}`,
  };
}
