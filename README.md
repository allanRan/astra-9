# Astra-9 Pythoni Missioon

Veebipõhine ühe lehega Python-õppemäng algajale. Rakendus töötab brauseris ja kasutab lokaalselt kaasas olevat Skulpti interpreterit, seega ei vaja käivitamisel serverit ega internetti.

Mängus on 8 teema-levelit. Igas teemas on 10 progresseeruvalt raskemaks muutuvat ülesannet:

- `print()`
- `input()`
- muutujad ja tüübid
- hargnemine
- tsüklid
- loendid
- funktsioonid
- sõnastikud ja veahaldus

## Käivitamine

1. Ava fail `index.html` brauseris.
2. Kirjuta või muuda Pythonit koodiredaktoris.
3. Vajuta `Run`, vajadusel `Hint`, ning pärast edukat lahendust `Next`.

Kõik vajalikud failid on projektis kaasas. Kui kaust kopeerida teise arvutisse, peaks mäng töötama sama moodi ka offline.

## Failistruktuur

- `index.html` - ühe lehe rakenduse HTML.
- `css/styles.css` - kogu visuaalne kujundus ja responsive paigutus.
- `js/levels.js` - levelite andmed, algkood, vihjed ja kontrollid.
- `js/pythonRunner.js` - Skulpti seadistus ja Pythoni koodi käivitamine brauseris.
- `js/app.js` - mängu olek, XP, saavutused, nupud ja visuaalse maailma uuendamine.
- `assets/vendor/skulpt/` - lokaalsed Skulpti failid offline-kasutuseks.

## Uute levelite lisamine

Lisa uus teemaobjekt faili `js/levels.js` massiivi `window.ASTRA_LEVELS` või lisa olemasoleva teema `tasks` massiivi uus ülesanne. Kõige olulisemad väljad on:

- `title`, `topic`, `story` - teema-leveli kasutajale nähtav tekst.
- `tasks` - vähemalt 10 ülesandest koosnev massiiv.
- `goal`, `check` - konkreetse ülesande nähtav tekst.
- `starterCode` - algne kood redaktoris.
- `inputs` - valikuline test-sisend `input()` ülesannetele.
- `hints` - samm-sammulised vihjed.
- `validate` - Pythoni kontrollkood, mis peab määrama muutujad `passed` ja `feedback`.
- `sourceChecks` - valikuline JavaScripti-poolne kontroll, kui level peab sisaldama kindlat konstruktsiooni nagu `for`, `while`, `def`, `try` või `except`.

Kui lisad uue teema-leveli, lisa ka uus kaardipunkt faili `js/app.js` muutujasse `nodes`.
