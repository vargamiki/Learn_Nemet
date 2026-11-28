# Német vonatút 🚂

Német gyakorló kezdő gyerekeknek, magyar felülettel. A gyerek vonattal utazik végig Németországon, és minden állomáson más feladat várja. Útitársa Dackel, a tacskó 🐕, aki németül dicsér (magyar fordítással).

| Állomás | Feladat |
|---|---|
| 🥨 München | **Névelők**: der, die vagy das? |
| 🏰 Nürnberg | **Igeragozás**: 32 ige, mind a hat személyben |
| 🚗 Stuttgart | **Szótanulás**: német → magyar és magyar → német, témánként |
| 🏙️ Frankfurt | **Helyesírás**: nagy kezdőbetű, ä, ö, ü, ß |
| ⛪ Köln | **Betűkirakó** |
| ⚓ Hamburg | **Egyből több**: többes szám névelővel |
| 🐻 Berlin | **Szavak mondatban**: névmások, kérdőszavak, kötőszavak |

A program a Matek Űrkalanddal és a Helyesírás Kalanddal **közös vázon** fut (`js/core`, `js/shell`). Ebben a repóban csak a német tananyag, a játék paraméterei és a saját tesztek vannak.

## Felépítés

- `js/main.js`: indítás – `startShell({ game: GAME, pack: PACK })`.
- `js/core/`, `js/shell/`, `css/style.css`, `tests/keret.test.mjs`: a közös váz. Forrása a [Learn_keret](https://github.com/vargamiki/Learn_keret) repó; itt nem szerkesztjük. A keret-repóban futtatott `node tools/keret-masolas.mjs ../Learn_Nemet` másolja át. A `KERET_VERZIO` rögzíti a verziót (jelenleg 1.18.0), a `tests/keret.test.mjs` jelzi, ha valaki kézzel átírta a másolatot.
- `index.html`: saját (cím, ikon, kezdő szövegek); a keret mintájának változásait kézzel kell átvezetni.
- `js/game/`: a játék paraméterei – vonatos szövegek, Dackel, ⭐ pont (`config.js`), 12 vasutas rang Utastól Mozdonyvezető-legendáig (`ranks.js`), avatarok és német tájak (`cosmetics-catalog.js`), Adventskalender és ünnepek (`events.js`), ajándékdobozok (`gifts.js`), adatátállás (`migrate.js`), Firebase (`firebase-config.js`).
- `js/pack/`: a tananyag
  - `words.js`: 200 szócikk, köztük 132 főnév. Minden főnévnek pontosan egy névelője van, és vagy többes száma (`plural`), vagy indoka, hogy miért nincs (`noPlural`, például anyagnevek: `Obst`, `Wasser`).
  - `grammar.js`: névelőszabályok, többesszám-minták, 32 ige ragozása, és a magyarázatok.
  - `context.js`: 23 mondatkiegészítés szabállyal és mondatra szabott indokkal.
  - `index.js`: a csomag (feladatok, küldetésterv, ismétlő kör, ikerfeladat, súgó).

### Magyarázatok: három szint, ismétlés nélkül

| Hol jelenik meg? | Mi áll benne? | Példa (`Mädchen`) |
|---|---|---|
| 💡 tipp és „Lehet, hogy itt csúszott el” | rövid tipp, ha lehet, a rossz válaszhoz igazítva | „A die a többes szám névelője (die Mädchen). Itt egy darabról van szó: das Mädchen.” |
| a magyarázat 1. lépése | az általános szabály | „A -chen és -lein kicsinyítő képzős szavak névelője mindig das. Vigyázz: a der Kuchen csak hasonlít…” |
| „Miért?” és a 2. lépés | a szóra szabott indok | „das Mädchen, mert -chen végű: ez kicsinyítő képző.” |

### Felolvasás

Minden német szöveg `<span lang="de-DE">…</span>` jelölést kap (`de()` a keretből), így a felolvasó német hanggal mondja ki, a magyar részt pedig magyar hanggal. Ez a kérdésekre, a mondatokra, az igeragozásra, a magyarázatokra és Dackel dicséretére is vonatkozik. Felolvasáskor a hiány (`___`) rövid szünet.

## Tesztek

```bash
node tests/nemet-pack.test.mjs    # a saját tesztek
node tests/keret.test.mjs         # a keretmásolat érintetlen-e
```

A saját tesztek ellenőrzik többek között, hogy minden főnévnek pontosan egy névelője és többes száma (vagy indoka) van, hogy a `der Finger` csak `der`, hogy minden feladat minden német szövege nyelvjelölést kap (`unmarkedForeign`), hogy a tipp, a szabály és a „Miért?” sor nem ismétli egymást, és hogy nem maradt űrös szöveg.

A keret-repóból futtatva a teljes csomag (saját tesztek és tananyag-ellenőrző):

```bash
node tools/tesztek.mjs ../Learn_Nemet
```

## Futtatás helyben

```bash
python -m http.server 8000
```

Utána böngészőben: `http://localhost:8000/`. Dátum szimulálása (külön tesztadatokkal, felhő nélkül): `index.html?nap=2026-12-06#debug`.

## Felhő

A felhős mentés a közös `learn` Firebase-projekten fut (a játék saját ága: `apps/nemet`) (Google-belépés, Realtime Database). A beállítás és a biztonság leírása: [FIREBASE.md](FIREBASE.md).

---

Készítette: Varga Miki
