(function () {
  "use strict";

  const py = (value) => JSON.stringify(value);

  const requires = {
    print: { pattern: "\\bprint\\s*\\(", message: "Kasuta selles ülesandes print() käsku." },
    input: { pattern: "\\binput\\s*\\(", message: "Kasuta selles ülesandes input() käsku." },
    if: { pattern: "\\bif\\b", message: "Kasuta hargnemiseks if tingimust." },
    else: { pattern: "\\belse\\b", message: "Lisa ka else haru." },
    elif: { pattern: "\\belif\\b", message: "Kasuta vähemalt ühte elif haru." },
    for: { pattern: "\\bfor\\b", message: "Kasuta selles ülesandes for tsüklit." },
    while: { pattern: "\\bwhile\\b", message: "Kasuta selles ülesandes while tsüklit." },
    list: { pattern: "\\[[\\s\\S]*\\]", message: "Kasuta loendi loomiseks nurksulge []." },
    def: { pattern: "\\bdef\\b", message: "Defineeri funktsioon def abil." },
    dict: { pattern: "\\{[\\s\\S]*:", message: "Kasuta sõnastikku kujul {\"võti\": väärtus}." },
    tryExcept: { pattern: "\\btry\\b[\\s\\S]*\\bexcept\\b", message: "Kasuta lihtsat try / except veahaldust." }
  };

  function outputExactly(expected, success, fail) {
    return [
      "expected = " + py(expected),
      "actual = __mission_output__.strip()",
      "passed = actual == expected",
      "feedback = " + py(success) + " if passed else " + py(fail)
    ].join("\n");
  }

  function outputLines(expectedLines, success, fail) {
    return [
      "expected = " + py(expectedLines),
      "actual = [line.strip() for line in __mission_output__.strip().splitlines()]",
      "passed = actual == expected",
      "feedback = " + py(success) + " if passed else " + py(fail)
    ].join("\n");
  }

  function customValidate(lines) {
    return lines.join("\n");
  }

  function task(number, id, title, goal, check, starterCode, hints, validate, options) {
    const settings = options || {};
    return {
      id,
      number,
      title,
      goal,
      check,
      starterCode,
      hints,
      validate,
      xp: 20 + number * 5,
      inputs: settings.inputs || [],
      sourceChecks: settings.sourceChecks || []
    };
  }

  window.ASTRA_LEVELS = [
    {
      id: "print",
      title: "Majakakanal",
      topic: "print()",
      nodeLabel: "Print",
      story:
        "Astra-9 sidejaam ärkab ainult siis, kui oskad Pythoni väljundit täpselt juhtida.",
      tasks: [
        task(
          1,
          "print-01",
          "Esimene kutsung",
          "Väljasta tekst Astra.",
          "Väljund peab olema täpselt: Astra",
          "# Väljasta laeva nimi\nprint(\"...\")\n",
          ["print() näitab sulgudes oleva väärtuse.", "Tekst käib jutumärkides.", "Kirjuta: print(\"Astra\")"],
          outputExactly("Astra", "Majakas kuulis esimest kutsungit.", "Majakas ootab täpset teksti Astra."),
          { sourceChecks: [requires.print] }
        ),
        task(
          2,
          "print-02",
          "Kaks signaalirida",
          "Väljasta kahel real Start ja Lend.",
          "Esimesel real peab olema Start, teisel Lend.",
          "# Saada kaks signaali\nprint(\"Start\")\nprint(\"...\")\n",
          ["Iga print() lisab vaikimisi uue rea.", "Kasuta kahte print() käsku.", "Teine rida on print(\"Lend\")."],
          outputLines(["Start", "Lend"], "Kaks signaali läksid õiges järjekorras.", "Kontrolli, et read oleksid Start ja Lend."),
          { sourceChecks: [requires.print] }
        ),
        task(
          3,
          "print-03",
          "Numbriline kood",
          "Väljasta arv 42 ilma jutumärkideta.",
          "Väljund peab olema täpselt: 42",
          "# Saada numbriline uksekood\nprint(\"42\")\n",
          ["Arve saab printida ilma jutumärkideta.", "print(42) väljastab 42.", "Eemalda jutumärgid arvu ümbert."],
          outputExactly("42", "Numbriline uksekood sobis.", "Väljund peab olema ainult arv 42."),
          { sourceChecks: [requires.print] }
        ),
        task(
          4,
          "print-04",
          "Sektori teade",
          "Väljasta ühe print() käsuga tekst Sektor 7.",
          "Väljund peab olema täpselt: Sektor 7",
          "# print() võib väljastada mitu väärtust\nprint(\"Sektor\", 0)\n",
          ["print(\"Sektor\", 7) paneb vahele tühiku.", "Esimene väärtus on tekst, teine arv.", "Kasuta: print(\"Sektor\", 7)."],
          outputExactly("Sektor 7", "Sektorimärgis jõudis kaardile.", "Väljund peab olema Sektor 7."),
          { sourceChecks: [requires.print] }
        ),
        task(
          5,
          "print-05",
          "Ilma tühikuta kood",
          "Kasuta print() sep parameetrit, et väljund oleks Astra-9.",
          "Väljund peab olema täpselt: Astra-9",
          "# Muuda eraldajat sep abil\nprint(\"Astra\", \"9\")\n",
          ["Mitme väärtuse vahele pannakse vaikimisi tühik.", "sep määrab eraldaja.", "Proovi: print(\"Astra\", \"9\", sep=\"-\")."],
          outputExactly("Astra-9", "Kood lukustus üheks märgiseks.", "Väljund peab olema Astra-9."),
          { sourceChecks: [requires.print, { pattern: "sep\\s*=", message: "Kasuta print() sees sep parameetrit." }] }
        ),
        task(
          6,
          "print-06",
          "Ühe rea kaheosaline signaal",
          "Kasuta end parameetrit, et kaks print() käsku annaksid ühe rea start...valmis.",
          "Väljund peab olema täpselt: start...valmis",
          "# Esimene print ei tohi uut rida teha\nprint(\"start\")\nprint(\"valmis\")\n",
          ["print() lõppu saab muuta end abil.", "Kui end=\"...\", jääb järgmine print samale reale.", "Esimene rida: print(\"start\", end=\"...\")."],
          outputExactly("start...valmis", "Kaheosaline signaal jäi ühele reale.", "Kasuta end parameetrit, et vältida reavahetust."),
          { sourceChecks: [requires.print, { pattern: "end\\s*=", message: "Kasuta print() sees end parameetrit." }] }
        ),
        task(
          7,
          "print-07",
          "Muutuja väljundis",
          "Loo muutuja message väärtusega Online ja väljasta see.",
          "Väljund peab olema täpselt: Online",
          "# Salvesta signaal muutujasse\nmessage = \"offline\"\nprint(message)\n",
          ["Muutuja hoiab väärtust nime all.", "Pane message väärtuseks \"Online\".", "Seejärel print(message)."],
          customValidate([
            "try:",
            "    passed = message == 'Online' and __mission_output__.strip() == 'Online'",
            "    feedback = 'Muutuja signaal kuvati õigesti.' if passed else 'message peab olema \"Online\" ja see tuleb väljastada.'",
            "except NameError:",
            "    passed = False",
            "    feedback = 'Muutuja message on veel puudu.'"
          ]),
          { sourceChecks: [requires.print] }
        ),
        task(
          8,
          "print-08",
          "Korduv piiks",
          "Kasuta stringi kordamist, et väljund oleks piiks piiks piiks kujul piikspiikspiiks.",
          "Väljund peab olema täpselt: piikspiikspiiks",
          "# Stringi saab korrutada arvuga\nprint(\"piiks\")\n",
          ["Teksti kordamine käib * abil.", "\"piiks\" * 3 teeb kolm kordust.", "Väljasta: print(\"piiks\" * 3)."],
          outputExactly("piikspiikspiiks", "Kolmekordne piiks aktiveeris antenni.", "Väljund peab olema piikspiikspiiks."),
          { sourceChecks: [requires.print, { pattern: "\\*", message: "Kasuta stringi kordamiseks korrutusmärki *." }] }
        ),
        task(
          9,
          "print-09",
          "Koordinaadid",
          "Väljasta koordinaadid kujul X: 3 Y: 4.",
          "Väljund peab olema täpselt: X: 3 Y: 4",
          "# Saada kaks koordinaati\nx = 0\ny = 0\nprint(\"X:\", x, \"Y:\", y)\n",
          ["Muuda x väärtuseks 3 ja y väärtuseks 4.", "print() võib segada teksti ja muutujaid.", "Väljundi järjekord peab olema X: 3 Y: 4."],
          customValidate([
            "try:",
            "    passed = x == 3 and y == 4 and __mission_output__.strip() == 'X: 3 Y: 4'",
            "    feedback = 'Koordinaadid jõudsid tähekaardile.' if passed else 'Sea x väärtuseks 3, y väärtuseks 4 ja väljasta õiges järjekorras.'",
            "except NameError:",
            "    passed = False",
            "    feedback = 'Muutujad x ja y peavad olemas olema.'"
          ]),
          { sourceChecks: [requires.print] }
        ),
        task(
          10,
          "print-10",
          "Stardiloendus",
          "Väljasta neli rida: 3, 2, 1 ja GO.",
          "Iga väärtus peab olema eraldi real.",
          "# Tee selge stardiloendus\nprint(3)\nprint(2)\nprint(1)\nprint(\"...\")\n",
          ["Kasuta nelja print() käsku.", "Kolm esimest rida on arvud 3, 2, 1.", "Viimane rida on print(\"GO\")."],
          outputLines(["3", "2", "1", "GO"], "Stardiloendus käivitas peamootorid.", "Loendus peab olema täpselt 3, 2, 1, GO."),
          { sourceChecks: [requires.print] }
        )
      ]
    },
    {
      id: "input",
      title: "Doki sisendpult",
      topic: "input()",
      nodeLabel: "Input",
      story:
        "Dokkijaam saadab mängule testandmed. Sinu kood peab need input() abil vastu võtma ja kasutama.",
      tasks: [
        task(
          1,
          "input-01",
          "Nime lugemine",
          "Loe nimi input() abil ja väljasta Tere, Mira.",
          "Test-sisend on Mira.",
          "name = input(\"Nimi: \")\nprint(\"Tere,\", name)\n",
          ["input() annab kasutaja sisestatud teksti.", "Salvesta sisend muutujasse name.", "Väljasta print(\"Tere,\", name)."],
          outputExactly("Tere, Mira", "Dokkijaam tervitas õiget pilooti.", "Kasuta input() väärtust, mitte käsitsi kirjutatud nime."),
          { inputs: ["Mira"], sourceChecks: [requires.input, requires.print] }
        ),
        task(
          2,
          "input-02",
          "Kutsungi silt",
          "Loe kutsung ja väljasta kujul Kutsung: Nova.",
          "Test-sisend on Nova.",
          "callsign = input(\"Kutsung: \")\nprint(\"Kutsung:\", callsign)\n",
          ["Sisend tuleb stringina.", "print(\"Kutsung:\", callsign) lisab tühiku.", "Ära muuda testandmeid käsitsi."],
          outputExactly("Kutsung: Nova", "Kutsung läks pardalogisse.", "Väljund peab kasutama sisendit Nova."),
          { inputs: ["Nova"], sourceChecks: [requires.input, requires.print] }
        ),
        task(
          3,
          "input-03",
          "Arv tekstina",
          "Loe sektori number ja väljasta Sektor 5.",
          "Test-sisend on 5; seda võib selles ülesandes käsitleda tekstina.",
          "sector = input(\"Sektor: \")\nprint(\"Sektor\", sector)\n",
          ["input() tagastab teksti.", "Tekstina loetud \"5\" sobib printimiseks.", "Väljund peab olema Sektor 5."],
          outputExactly("Sektor 5", "Sektori number jõudis puldile.", "Loe väärtus input() abil ja väljasta Sektor 5."),
          { inputs: ["5"], sourceChecks: [requires.input, requires.print] }
        ),
        task(
          4,
          "input-04",
          "Vanus arvuks",
          "Loe vanus, teisenda int() abil arvuks ja väljasta Vanus 12.",
          "Test-sisend on 12.",
          "age = input(\"Vanus: \")\nprint(\"Vanus\", age)\n",
          ["input() annab stringi, int() teeb sellest täisarvu.", "Kirjuta: age = int(input(\"Vanus: \")).", "Seejärel print(\"Vanus\", age)."],
          customValidate([
            "try:",
            "    passed = isinstance(age, int) and age == 12 and __mission_output__.strip() == 'Vanus 12'",
            "    feedback = 'Vanus teisendati arvuks.' if passed else 'Teisenda sisend int() abil ja väljasta Vanus 12.'",
            "except NameError:",
            "    passed = False",
            "    feedback = 'Muutuja age peab olemas olema.'"
          ]),
          { inputs: ["12"], sourceChecks: [requires.input, requires.print, { pattern: "\\bint\\s*\\(", message: "Teisenda sisend int() abil arvuks." }] }
        ),
        task(
          5,
          "input-05",
          "Kaks sisendit",
          "Loe piloot ja laev ning väljasta Mira juhib Astra.",
          "Test-sisendid on Mira ja Astra.",
          "pilot = input(\"Piloot: \")\nship = input(\"Laev: \")\nprint(pilot, \"juhib\", ship)\n",
          ["input() võib esineda mitu korda.", "Esimene sisend salvesta piloodiks, teine laevaks.", "print(pilot, \"juhib\", ship) annab õige lause."],
          outputExactly("Mira juhib Astra", "Piloot ja laev seoti dokis kokku.", "Väljund peab kasutama mõlemat sisendit õiges järjekorras."),
          { inputs: ["Mira", "Astra"], sourceChecks: [requires.input, requires.print] }
        ),
        task(
          6,
          "input-06",
          "Kütuse juurdearvutus",
          "Loe kütus arvuna, lisa 5 ja väljasta Kütus 12.",
          "Test-sisend on 7.",
          "fuel = int(input(\"Kütus: \"))\nfuel = fuel + 0\nprint(\"Kütus\", fuel)\n",
          ["Teisenda sisend int() abil.", "Lisa muutujale fuel 5.", "Kui sisend on 7, peab tulemus olema 12."],
          customValidate([
            "try:",
            "    passed = isinstance(fuel, int) and fuel == 12 and __mission_output__.strip() == 'Kütus 12'",
            "    feedback = 'Kütuse juurdearvutus õnnestus.' if passed else 'Lisa sisendile 5 ja väljasta Kütus 12.'",
            "except NameError:",
            "    passed = False",
            "    feedback = 'Muutuja fuel peab olemas olema.'"
          ]),
          { inputs: ["7"], sourceChecks: [requires.input, requires.print, { pattern: "\\bint\\s*\\(", message: "Kütuse arvutamiseks on vaja int() teisendust." }] }
        ),
        task(
          7,
          "input-07",
          "Koodi pikkus",
          "Loe turvakood ja väljasta selle pikkus kujul Pikkus 5.",
          "Test-sisend on AX-42.",
          "code = input(\"Kood: \")\nprint(\"Pikkus\", code)\n",
          ["len(code) annab teksti pikkuse.", "Salvesta input() muutujasse code.", "Väljasta print(\"Pikkus\", len(code))."],
          outputExactly("Pikkus 5", "Turvakoodi pikkus loeti õigesti.", "Kasuta len(), et saada sisendi pikkus."),
          { inputs: ["AX-42"], sourceChecks: [requires.input, requires.print, { pattern: "\\blen\\s*\\(", message: "Kasuta pikkuse leidmiseks len() funktsiooni." }] }
        ),
        task(
          8,
          "input-08",
          "Suur kutsung",
          "Loe kutsung ja väljasta see suurte tähtedega.",
          "Test-sisend on nova; väljund peab olema NOVA.",
          "callsign = input(\"Kutsung: \")\nprint(callsign)\n",
          ["Stringil on meetod upper().", "callsign.upper() teeb tähed suureks.", "Väljasta print(callsign.upper())."],
          outputExactly("NOVA", "Kutsung säras suurelt juhtpaneelil.", "Kasuta upper(), et nova muutuks NOVA-ks."),
          { inputs: ["nova"], sourceChecks: [requires.input, requires.print, { pattern: "\\.upper\\s*\\(", message: "Kasuta stringi upper() meetodit." }] }
        ),
        task(
          9,
          "input-09",
          "Kahe arvu summa",
          "Loe kaks arvu ja väljasta Summa 9.",
          "Test-sisendid on 4 ja 5.",
          "a = input(\"A: \")\nb = input(\"B: \")\nprint(\"Summa\", a + b)\n",
          ["Mõlemad sisendid tuleb teisendada int() abil.", "Stringide + liidab tekstid kokku, arvude + liidab numbrid.", "Kasuta a = int(input(...)) ja b = int(input(...))."],
          outputExactly("Summa 9", "Kaks sisendit liideti arvudena.", "Teisenda mõlemad sisendid int() abil ja liida need."),
          { inputs: ["4", "5"], sourceChecks: [requires.input, requires.print, { pattern: "\\bint\\s*\\(", message: "Kasuta int() teisendust mõlema arvu jaoks." }] }
        ),
        task(
          10,
          "input-10",
          "Täielik dokiteade",
          "Loe nimi, laev ja kütus. Lisa kütusele 3 ning väljasta: Mira/Astra/10.",
          "Test-sisendid on Mira, Astra ja 7.",
          "name = input(\"Nimi: \")\nship = input(\"Laev: \")\nfuel = int(input(\"Kütus: \"))\nprint(name, ship, fuel)\n",
          ["Vaja on kolme input() kutset.", "Kütus tuleb teisendada int() abil ja sellele lisada 3.", "Kasuta sep=\"/\", et väljund oleks Mira/Astra/10."],
          outputExactly("Mira/Astra/10", "Doki täisteade pandi lukku.", "Väljund peab olema Mira/Astra/10 ja kasutama kõiki sisendeid."),
          { inputs: ["Mira", "Astra", "7"], sourceChecks: [requires.input, requires.print, { pattern: "sep\\s*=", message: "Kasuta print() sees sep parameetrit kaldkriipsude jaoks." }] }
        )
      ]
    },
    {
      id: "variables",
      title: "Kütuselabor",
      topic: "muutujad ja tüübid",
      nodeLabel: "Muutujad",
      story:
        "Kütuselaboris õpid väärtusi nimetama, muutma ja eri tüüpe koos kasutama.",
      tasks: [
        task(1, "var-01", "Laeva nimi", "Loo muutuja ship väärtusega Astra ja väljasta see.", "Väljund peab olema Astra.", "ship = \"\"\nprint(ship)\n", ["Muutuja loomine käib nime ja = märgiga.", "Tekst Astra peab olema jutumärkides.", "ship = \"Astra\""], customValidate(["try:", "    passed = ship == 'Astra' and __mission_output__.strip() == 'Astra'", "    feedback = 'Laeva nimi salvestati muutujasse.' if passed else 'ship peab olema \"Astra\" ja see tuleb väljastada.'", "except NameError:", "    passed = False", "    feedback = 'Muutuja ship on puudu.'"]), { sourceChecks: [requires.print] }),
        task(2, "var-02", "Kütuse kogus", "Loo täisarvuline muutuja fuel väärtusega 10 ja väljasta Fuel 10.", "fuel peab olema int.", "fuel = \"10\"\nprint(\"Fuel\", fuel)\n", ["Täisarv ei vaja jutumärke.", "fuel = 10 loob int väärtuse.", "print(\"Fuel\", fuel) annab Fuel 10."], customValidate(["try:", "    passed = isinstance(fuel, int) and fuel == 10 and __mission_output__.strip() == 'Fuel 10'", "    feedback = 'Kütus on arvuna kirjas.' if passed else 'fuel peab olema täisarv 10.'", "except NameError:", "    passed = False", "    feedback = 'Muutuja fuel on puudu.'"]), { sourceChecks: [requires.print] }),
        task(3, "var-03", "Muutuja uuendamine", "Alusta fuel väärtusega 10, lisa 5 ja väljasta 15.", "fuel lõppväärtus peab olema 15.", "fuel = 10\nfuel = fuel\nprint(fuel)\n", ["Muutuja uut väärtust saab arvutada vana põhjal.", "fuel = fuel + 5 lisab viis.", "Väljasta fuel pärast uuendamist."], customValidate(["try:", "    passed = fuel == 15 and __mission_output__.strip() == '15'", "    feedback = 'Kütuse kogus uuenes.' if passed else 'fuel peab lõpuks olema 15.'", "except NameError:", "    passed = False", "    feedback = 'Muutuja fuel on puudu.'"]), { sourceChecks: [requires.print] }),
        task(4, "var-04", "Teepikkus", "Loo speed = 4 ja time = 3, arvuta distance ning väljasta Dist 12.", "distance peab olema speed * time.", "speed = 0\ntime = 0\ndistance = speed + time\nprint(\"Dist\", distance)\n", ["Korrutamine käib * märgiga.", "speed peaks olema 4 ja time 3.", "distance = speed * time."], customValidate(["try:", "    passed = speed == 4 and time == 3 and distance == 12 and __mission_output__.strip() == 'Dist 12'", "    feedback = 'Teepikkus arvutati õigesti.' if passed else 'Kasuta speed = 4, time = 3 ja distance = speed * time.'", "except NameError:", "    passed = False", "    feedback = 'speed, time või distance on puudu.'"]), { sourceChecks: [requires.print] }),
        task(5, "var-05", "Teksti liitmine", "Loo prefix ja suffix ning ühenda need muutujasse code väärtusega AST-9.", "code peab olema AST-9.", "prefix = \"AST\"\nsuffix = \"9\"\ncode = prefix + suffix\nprint(code)\n", ["Stringe saab + abil liita.", "Vahele on vaja ka sidekriipsu.", "code = prefix + \"-\" + suffix."], customValidate(["try:", "    passed = prefix == 'AST' and suffix == '9' and code == 'AST-9' and __mission_output__.strip() == 'AST-9'", "    feedback = 'Tekstikood ühendati.' if passed else 'code peab olema AST-9.'", "except NameError:", "    passed = False", "    feedback = 'prefix, suffix või code on puudu.'"]), { sourceChecks: [requires.print] }),
        task(6, "var-06", "Tõeväärtus", "Loo fuel = 8 ja ready = fuel >= 5, väljasta True.", "ready peab olema bool väärtus True.", "fuel = 0\nready = False\nprint(ready)\n", ["Võrdlus fuel >= 5 annab tõeväärtuse.", "True ja False on bool tüüpi.", "ready = fuel >= 5."], customValidate(["try:", "    passed = fuel == 8 and ready is True and __mission_output__.strip() == 'True'", "    feedback = 'Valmisoleku tõeväärtus on õige.' if passed else 'fuel peab olema 8 ja ready peab tulema võrdlusest fuel >= 5.'", "except NameError:", "    passed = False", "    feedback = 'fuel või ready on puudu.'"]), { sourceChecks: [requires.print] }),
        task(7, "var-07", "Tekst arvuks", "Teisenda tekst \"7\" arvuks ja lisa 3. Väljasta 10.", "count peab olema int väärtusega 10.", "text_count = \"7\"\ncount = text_count + \"3\"\nprint(count)\n", ["int(\"7\") teeb tekstist arvu.", "Arvule 7 saab lisada 3.", "count = int(text_count) + 3."], customValidate(["try:", "    passed = text_count == '7' and isinstance(count, int) and count == 10 and __mission_output__.strip() == '10'", "    feedback = 'Tekstist sai arv.' if passed else 'Kasuta int(text_count) + 3.'", "except NameError:", "    passed = False", "    feedback = 'text_count või count on puudu.'"]), { sourceChecks: [requires.print, { pattern: "\\bint\\s*\\(", message: "Kasuta int() teisendust." }] }),
        task(8, "var-08", "Väärtuste vahetus", "Loo a = \"vasak\" ja b = \"parem\", vaheta väärtused ning väljasta parem vasak.", "Pärast vahetust peab a olema parem ja b vasak.", "a = \"vasak\"\nb = \"parem\"\n# vaheta siin\nprint(a, b)\n", ["Pythonis saab vahetada nii: a, b = b, a.", "Vahetus toimub enne printimist.", "Väljund peab olema parem vasak."], customValidate(["try:", "    passed = a == 'parem' and b == 'vasak' and __mission_output__.strip() == 'parem vasak'", "    feedback = 'Väärtused vahetasid koha.' if passed else 'Vaheta a ja b väärtused enne printimist.'", "except NameError:", "    passed = False", "    feedback = 'a või b on puudu.'"]), { sourceChecks: [requires.print] }),
        task(9, "var-09", "Keskmine", "Loo kolm arvu 6, 8 ja 10 ning arvuta average. Väljasta Keskmine 8.0.", "average peab olema 8.0.", "a = 0\nb = 0\nc = 0\naverage = 0\nprint(\"Keskmine\", average)\n", ["Liida kolm arvu kokku.", "Jaga summa 3-ga.", "average = (a + b + c) / 3."], customValidate(["try:", "    passed = a == 6 and b == 8 and c == 10 and average == 8 and __mission_output__.strip() in ['Keskmine 8.0', 'Keskmine 8']", "    feedback = 'Keskmine arvutati.' if passed else 'Kasuta väärtusi 6, 8, 10 ja arvuta nende keskmine.'", "except NameError:", "    passed = False", "    feedback = 'a, b, c või average on puudu.'"]), { sourceChecks: [requires.print] }),
        task(10, "var-10", "Tüüpide raport", "Loo name stringina, fuel intina ja ready boolina. Väljasta Astra 9 True.", "Kõik kolm tüüpi peavad olema õiged.", "name = \"\"\nfuel = \"9\"\nready = \"True\"\nprint(name, fuel, ready)\n", ["Tekst käib jutumärkides.", "Täisarv 9 ei vaja jutumärke.", "Tõeväärtus on True, mitte \"True\"."], customValidate(["try:", "    passed = name == 'Astra' and isinstance(fuel, int) and fuel == 9 and ready is True and __mission_output__.strip() == 'Astra 9 True'", "    feedback = 'Tüüpide raport on korras.' if passed else 'Kasuta name=\"Astra\", fuel=9 ja ready=True.'", "except NameError:", "    passed = False", "    feedback = 'name, fuel või ready on puudu.'"]), { sourceChecks: [requires.print] })
      ]
    },
    {
      id: "branching",
      title: "Turvaväravad",
      topic: "hargnemine",
      nodeLabel: "If",
      story:
        "Turvaväravad otsustavad sinu koodi põhjal, kas laev pääseb järgmisesse tsooni.",
      tasks: [
        task(1, "if-01", "Hapnik korras", "Kui oxygen on vähemalt 20, väljasta OK.", "oxygen = 21 peab andma OK.", "oxygen = 21\nif oxygen > 0:\n    print(\"...\")\n", ["Võrdlus on oxygen >= 20.", "if ploki sees peab olema print(\"OK\").", "Kontrolli, et tekst oleks täpselt OK."], outputExactly("OK", "Hapnikuvärav avanes.", "Kui oxygen on 21, peab väljund olema OK."), { sourceChecks: [requires.if, requires.print] }),
        task(2, "if-02", "Madal kütus", "Kui fuel on alla 5, väljasta Tanki, muidu Mine.", "fuel = 2 peab andma Tanki.", "fuel = 2\nif fuel > 5:\n    print(\"Mine\")\nelse:\n    print(\"...\")\n", ["Võrdlus on fuel < 5.", "else katab teise olukorra.", "fuel = 2 tähendab, et väljund on Tanki."], outputExactly("Tanki", "Kütusehoiatus töötab.", "fuel = 2 peab valima haru Tanki."), { sourceChecks: [requires.if, requires.else, requires.print] }),
        task(3, "if-03", "Roheline skoor", "Kui score on vähemalt 70, väljasta Roheline, muidu Kollane.", "score = 75 peab andma Roheline.", "score = 75\nif score < 70:\n    print(\"Kollane\")\nelse:\n    print(\"Roheline\")\n", ["Võid kasutada score >= 70.", "Oluline on õige haru.", "Väljund peab olema Roheline."], outputExactly("Roheline", "Skoori värav näitas rohelist.", "score = 75 peab andma Roheline."), { sourceChecks: [requires.if, requires.else, requires.print] }),
        task(4, "if-04", "Kolm olekut", "Kasuta if / elif / else: battery 85 annab Täis, 40 annaks Pool, muidu Madal.", "battery = 85 peab andma Täis.", "battery = 85\nif battery > 90:\n    print(\"Täis\")\nelif battery > 30:\n    print(\"Pool\")\nelse:\n    print(\"Madal\")\n", ["Esimene piir võiks olla battery >= 80.", "elif katab keskmise tsooni.", "battery = 85 peab jõudma Täis harusse."], outputExactly("Täis", "Aku olek klassifitseeriti õigesti.", "battery = 85 peab andma Täis."), { sourceChecks: [requires.if, requires.elif, requires.else, requires.print] }),
        task(5, "if-05", "Parool", "Kui password on astra9, väljasta Ava, muidu Keela.", "password = astra9 peab andma Ava.", "password = \"astra9\"\nif password == \"\":\n    print(\"Ava\")\nelse:\n    print(\"Keela\")\n", ["Stringide võrdsust kontrollib ==.", "Õige väärtus on \"astra9\".", "Õige haru väljastab Ava."], outputExactly("Ava", "Parool sobis.", "Kontrolli password == \"astra9\"."), { sourceChecks: [requires.if, requires.else, requires.print] }),
        task(6, "if-06", "Kaks tingimust", "Kui fuel >= 5 ja signal on True, väljasta Start.", "fuel = 8 ja signal = True peavad andma Start.", "fuel = 8\nsignal = True\nif fuel >= 5:\n    print(\"Peaaegu\")\n", ["Kahe tingimuse jaoks kasuta and.", "Mõlemad peavad olema tõesed.", "if fuel >= 5 and signal:"], outputExactly("Start", "Kahe tingimuse värav avanes.", "Kasuta and tingimust ja väljasta Start."), { sourceChecks: [requires.if, requires.print, { pattern: "\\band\\b", message: "Kasuta kahe tingimuse ühendamiseks and operaatorit." }] }),
        task(7, "if-07", "Üks kahest loast", "Kui badge või override on True, väljasta Lubatud.", "badge = False ja override = True peavad andma Lubatud.", "badge = False\noverride = True\nif badge:\n    print(\"Lubatud\")\nelse:\n    print(\"Keelatud\")\n", ["Ühe kahest tingimusest jaoks kasuta or.", "override on True, seega ligipääs peab olema lubatud.", "if badge or override:"], outputExactly("Lubatud", "Varuluba töötas.", "Kasuta or operaatorit."), { sourceChecks: [requires.if, requires.else, requires.print, { pattern: "\\bor\\b", message: "Kasuta ühe kahest tingimusest jaoks or operaatorit." }] }),
        task(8, "if-08", "Negatiivne temperatuur", "Kui temp on alla 0, väljasta Jää, muidu Vesi.", "temp = -2 peab andma Jää.", "temp = -2\nif temp > 0:\n    print(\"Vesi\")\nelse:\n    print(\"Jää\")\n", ["Alla nulli tähendab temp < 0.", "Praegune temp on -2.", "Õige väljund on Jää."], outputExactly("Jää", "Temperatuurivärav tundis jää ära.", "temp = -2 peab andma Jää."), { sourceChecks: [requires.if, requires.else, requires.print] }),
        task(9, "if-09", "Paaris sektor", "Kui sector on paarisarv, väljasta Paaris, muidu Paaritu.", "sector = 6 peab andma Paaris.", "sector = 6\nif sector == 0:\n    print(\"Paaris\")\nelse:\n    print(\"Paaritu\")\n", ["Jääk jagamisel leitakse % abil.", "Paarisarvul sector % 2 == 0.", "Kasuta seda if tingimuses."], outputExactly("Paaris", "Sektori paarisus tuvastati.", "Kasuta sector % 2 == 0."), { sourceChecks: [requires.if, requires.else, requires.print, { pattern: "%", message: "Kasuta jäägi leidmiseks % operaatorit." }] }),
        task(10, "if-10", "Lõplik marsruut", "Kui altitude >= 100 ja fuel >= 10, väljasta Orbiit; kui fuel < 10, väljasta Tanki; muidu Tõuse.", "altitude = 120 ja fuel = 12 peavad andma Orbiit.", "altitude = 120\nfuel = 12\nif altitude > 0:\n    print(\"Tõuse\")\n", ["Vaja on mitut haru.", "Esimene haru kontrollib altitude >= 100 and fuel >= 10.", "Kasuta elif fuel < 10 enne else haru."], outputExactly("Orbiit", "Marsruudi hargnemine valis orbiidi.", "Kontrolli esimest haru: altitude >= 100 and fuel >= 10."), { sourceChecks: [requires.if, requires.elif, requires.else, requires.print, { pattern: "\\band\\b", message: "Orbiidi tingimuses on vaja and operaatorit." }] })
      ]
    },
    {
      id: "loops",
      title: "Roveri teekond",
      topic: "tsüklid",
      nodeLabel: "Tsüklid",
      story:
        "Rover liigub rütmis. Tsüklid aitavad tal korduvat tööd teha ilma samu ridu käsitsi kopeerimata.",
      tasks: [
        task(1, "loop-01", "Kolm piiksu", "Kasuta for tsüklit, et väljundis oleks kolm rida Piiks.", "Täpselt kolm Piiks rida.", "for i in range(1):\n    print(\"Piiks\")\n", ["range(3) kordab kolm korda.", "Tsükli sees on print(\"Piiks\").", "Ära kirjuta kolme printi käsitsi."], outputLines(["Piiks", "Piiks", "Piiks"], "Rover andis kolm piiksu.", "Kasuta for i in range(3)."), { sourceChecks: [requires.for, requires.print] }),
        task(2, "loop-02", "Numbrid 1 kuni 3", "Kasuta for ja range(), et väljastada 1, 2, 3 eraldi ridadel.", "Read peavad olema 1, 2 ja 3.", "for number in range(3):\n    print(number)\n", ["range(1, 4) annab 1, 2, 3.", "print(number) peab olema tsükli sees.", "Kontrolli algust ja lõppu."], outputLines(["1", "2", "3"], "Rover luges sammud õigesti.", "Kasuta range(1, 4)."), { sourceChecks: [requires.for, requires.print] }),
        task(3, "loop-03", "Summa 1 kuni 5", "Kasuta for tsüklit, et arvutada summa 1+2+3+4+5 ja väljasta Summa 15.", "total peab olema 15.", "total = 0\nfor number in range(1, 3):\n    total = total + number\nprint(\"Summa\", total)\n", ["Alusta total = 0.", "range(1, 6) annab 1 kuni 5.", "Lisa iga number total muutujale."], customValidate(["try:", "    passed = total == 15 and __mission_output__.strip() == 'Summa 15'", "    feedback = 'Tsükkel arvutas summa.' if passed else 'Summa peab olema 15.'", "except NameError:", "    passed = False", "    feedback = 'Muutuja total on puudu.'"]), { sourceChecks: [requires.for, requires.print] }),
        task(4, "loop-04", "Tähtede skanner", "Kasuta for tsüklit sõne \"ABC\" läbimiseks ja väljasta A, B, C eraldi ridadel.", "Iga täht peab olema oma real.", "for letter in \"A\":\n    print(letter)\n", ["Stringi saab for tsükliga läbida.", "for letter in \"ABC\":", "print(letter) käib tsükli sees."], outputLines(["A", "B", "C"], "Skanner luges kõik tähed.", "Läbi sõne ABC for tsükliga."), { sourceChecks: [requires.for, requires.print] }),
        task(5, "loop-05", "While laadimine", "Kasuta while tsüklit, et kasvatada energy väärtuseni 3 ja väljasta Energia 3.", "energy peab lõpuks olema 3.", "energy = 0\nwhile energy < 1:\n    energy = energy + 1\nprint(\"Energia\", energy)\n", ["while kordab kuni tingimus on tõene.", "Tingimus peaks olema energy < 3.", "Tsükli sees suurenda energy väärtust."], customValidate(["try:", "    passed = energy == 3 and __mission_output__.strip() == 'Energia 3'", "    feedback = 'Rover laadis end täis.' if passed else 'energy peab lõpuks olema 3.'", "except NameError:", "    passed = False", "    feedback = 'Muutuja energy on puudu.'"]), { sourceChecks: [requires.while, requires.print] }),
        task(6, "loop-06", "While loendus", "Kasuta while tsüklit, et väljundis oleks 3, 2, 1.", "Loendus peab liikuma allapoole.", "count = 3\nwhile count > 0:\n    print(count)\n    count = 0\n", ["Vähendamine käib count = count - 1.", "Tingimus count > 0 töötab.", "Ära sea count kohe nulliks."], outputLines(["3", "2", "1"], "While loendus jõudis nulli ette.", "Vähenda count igal ringil ühe võrra."), { sourceChecks: [requires.while, requires.print] }),
        task(7, "loop-07", "Paarisarvud", "Kasuta for tsüklit ja if tingimust, et väljastada 2 ja 4 vahemikust 1..5.", "Ainult paarisarvud 2 ja 4.", "for number in range(1, 6):\n    print(number)\n", ["Kontrolli paarisust number % 2 == 0.", "print käib ainult if ploki sees.", "Väljundis ei tohi olla 1, 3 ega 5."], outputLines(["2", "4"], "Rover filtreeris paarisarvud.", "Kasuta if number % 2 == 0 tsükli sees."), { sourceChecks: [requires.for, requires.if, requires.print, { pattern: "%", message: "Paarisarvude leidmiseks kasuta % operaatorit." }] }),
        task(8, "loop-08", "Katkesta häirel", "Läbi list signals ja lõpeta break abil, kui väärtus on STOP. Väljasta enne seda A ja B.", "Väljund peab olema A ja B.", "signals = [\"A\", \"B\", \"STOP\", \"C\"]\nfor signal in signals:\n    print(signal)\n", ["Kui signal == \"STOP\", kasuta break.", "STOP-i ennast ei pea printima.", "Pane if enne printi või kasuta printi ainult muidu."], outputLines(["A", "B"], "Rover peatus STOP signaali juures.", "Kasuta break, et C ei jõuaks väljundisse."), { sourceChecks: [requires.for, requires.if, requires.print, { pattern: "\\bbreak\\b", message: "Kasuta STOP-i juures break käsku." }] }),
        task(9, "loop-09", "Jäta müra vahele", "Läbi list signals ja kasuta continue, et SKIP välja jätta. Väljasta A ja B.", "SKIP ei tohi väljundisse jõuda.", "signals = [\"A\", \"SKIP\", \"B\"]\nfor signal in signals:\n    print(signal)\n", ["Kui signal == \"SKIP\", kasuta continue.", "continue liigub järgmisele ringile.", "print peab tulema pärast continue kontrolli."], outputLines(["A", "B"], "Mürasignaal jäi vahele.", "Kasuta continue, et SKIP vahele jätta."), { sourceChecks: [requires.for, requires.if, requires.print, { pattern: "\\bcontinue\\b", message: "Kasuta SKIP väärtuse vahelejätmiseks continue käsku." }] }),
        task(10, "loop-10", "Kahekordne ruudustik", "Kasuta kahte for tsüklit, et väljastada R1C1, R1C2, R2C1, R2C2.", "Neli ruudustiku koordinaati peavad olema eraldi ridadel.", "for row in range(1, 2):\n    for col in range(1, 2):\n        print(\"R\", row, \"C\", col)\n", ["Välimine tsükkel käib ridade üle.", "Sisemine tsükkel käib veergude üle.", "Kasuta range(1, 3) mõlemas tsüklis ja sep=\"\"."], outputLines(["R1C1", "R1C2", "R2C1", "R2C2"], "Rover kattis kogu ruudustiku.", "Kasuta kahte range(1, 3) tsüklit ja vormista ilma tühikuteta."), { sourceChecks: [requires.for, requires.print, { pattern: "sep\\s*=", message: "Kasuta sep=\"\", et koordinaadis ei oleks tühikuid." }] })
      ]
    },
    {
      id: "lists",
      title: "Varuosade ladu",
      topic: "loendid",
      nodeLabel: "Listid",
      story:
        "Varuosade ladu õpetab kogumeid looma, muutma, läbima ja kontrollima.",
      tasks: [
        task(1, "list-01", "Kolm osa", "Loo parts list väärtustega aku, antenn, mootor ja väljasta pikkus.", "Väljund peab olema 3.", "parts = []\nprint(len(parts))\n", ["List käib nurksulgudes.", "Pane listi kolm stringi.", "len(parts) annab pikkuse."], customValidate(["try:", "    passed = parts == ['aku', 'antenn', 'mootor'] and __mission_output__.strip() == '3'", "    feedback = 'Kolme osaga list on olemas.' if passed else 'parts peab sisaldama aku, antenn ja mootor ning pikkus peab olema 3.'", "except NameError:", "    passed = False", "    feedback = 'Muutuja parts on puudu.'"]), { sourceChecks: [requires.list, requires.print] }),
        task(2, "list-02", "Esimene osa", "Väljasta listi esimene element.", "Väljund peab olema aku.", "parts = [\"aku\", \"antenn\", \"mootor\"]\nprint(parts)\n", ["Indeksid algavad nullist.", "Esimene element on parts[0].", "Väljasta print(parts[0])."], outputExactly("aku", "Esimene osa leiti üles.", "Kasuta parts[0]."), { sourceChecks: [requires.list, requires.print, { pattern: "\\[0\\]", message: "Kasuta esimese elemendi jaoks indeksit [0]." }] }),
        task(3, "list-03", "Lisa kaabel", "Lisa listi append() abil kaabel ja väljasta listi pikkus 4.", "append() peab lisama neljanda osa.", "parts = [\"aku\", \"antenn\", \"mootor\"]\n# lisa kaabel\nprint(len(parts))\n", ["append() lisab elemendi listi lõppu.", "parts.append(\"kaabel\")", "Pärast lisamist on pikkus 4."], customValidate(["try:", "    passed = parts == ['aku', 'antenn', 'mootor', 'kaabel'] and __mission_output__.strip() == '4'", "    feedback = 'Kaabel lisati lattu.' if passed else 'Lisa kaabel append() abil ja väljasta pikkus 4.'", "except NameError:", "    passed = False", "    feedback = 'Muutuja parts on puudu.'"]), { sourceChecks: [requires.list, requires.print, { pattern: "\\.append\\s*\\(", message: "Kasuta listi append() meetodit." }] }),
        task(4, "list-04", "Eemalda katkine", "Eemalda listist katkine ja väljasta ['aku', 'mootor'].", "Listi ei tohi jääda väärtust katkine.", "parts = [\"aku\", \"katkine\", \"mootor\"]\nprint(parts)\n", ["remove() eemaldab väärtuse järgi.", "parts.remove(\"katkine\")", "Seejärel print(parts)."], customValidate(["try:", "    passed = parts == ['aku', 'mootor'] and __mission_output__.strip() == \"['aku', 'mootor']\"", "    feedback = 'Katkine osa eemaldati.' if passed else 'Eemalda katkine väärtus listist.'", "except NameError:", "    passed = False", "    feedback = 'Muutuja parts on puudu.'"]), { sourceChecks: [requires.list, requires.print, { pattern: "\\.remove\\s*\\(", message: "Kasuta remove() meetodit." }] }),
        task(5, "list-05", "Läbi kõik osad", "Kasuta for tsüklit, et väljastada listi osad eraldi ridadel.", "Read: aku, antenn, mootor.", "parts = [\"aku\", \"antenn\", \"mootor\"]\nprint(parts)\n", ["for part in parts: läbib listi.", "print(part) peab olema tsükli sees.", "Väljundis peab olema kolm rida."], outputLines(["aku", "antenn", "mootor"], "Kõik osad loeti läbi.", "Kasuta for tsüklit listi läbimiseks."), { sourceChecks: [requires.list, requires.for, requires.print] }),
        task(6, "list-06", "Kogusumma", "Arvuta listi [2, 4, 6] summa for tsükliga ja väljasta Summa 12.", "total peab olema 12.", "counts = [2, 4, 6]\ntotal = 0\nprint(\"Summa\", total)\n", ["Alusta total = 0.", "Läbi counts for tsükliga.", "Lisa iga arv total muutujale."], customValidate(["try:", "    passed = counts == [2, 4, 6] and total == 12 and __mission_output__.strip() == 'Summa 12'", "    feedback = 'Listi summa arvutati.' if passed else 'Kasuta for tsüklit, et total saaks 12.'", "except NameError:", "    passed = False", "    feedback = 'counts või total on puudu.'"]), { sourceChecks: [requires.list, requires.for, requires.print] }),
        task(7, "list-07", "Otsi antenni", "Kui antenn on parts listis, väljasta Leitud.", "Väljund peab olema Leitud.", "parts = [\"aku\", \"antenn\", \"mootor\"]\nif \"kaabel\" in parts:\n    print(\"Leitud\")\n", ["Kuulumist kontrollib in.", "Kontrolli \"antenn\" in parts.", "Õige haru väljastab Leitud."], outputExactly("Leitud", "Antenn leiti laost.", "Kontrolli, kas antenn on listis."), { sourceChecks: [requires.list, requires.if, requires.print, { pattern: "\\bin\\b", message: "Kasuta listis otsimiseks in operaatorit." }] }),
        task(8, "list-08", "Sorteeri prioriteedid", "Sorteeri values list ja väljasta [1, 2, 3].", "Kasuta sort() meetodit.", "values = [3, 1, 2]\nprint(values)\n", ["values.sort() muudab listi kohapeal.", "Pärast sortimist on järjekord 1, 2, 3.", "Seejärel print(values)."], customValidate(["try:", "    passed = values == [1, 2, 3] and __mission_output__.strip() == '[1, 2, 3]'", "    feedback = 'Prioriteedid sorteeriti.' if passed else 'Kasuta values.sort(), et list oleks [1, 2, 3].'", "except NameError:", "    passed = False", "    feedback = 'Muutuja values on puudu.'"]), { sourceChecks: [requires.list, requires.print, { pattern: "\\.sort\\s*\\(", message: "Kasuta sort() meetodit." }] }),
        task(9, "list-09", "Esimesed kolm", "Kasuta lõiget, et väljasta esimesed kolm elementi listist path.", "Väljund peab olema ['A', 'B', 'C'].", "path = [\"A\", \"B\", \"C\", \"D\"]\nprint(path)\n", ["Lõige path[:3] võtab esimesed kolm.", "Koolon on slice osa.", "Väljasta print(path[:3])."], outputExactly("['A', 'B', 'C']", "Marsruudi algus lõigati välja.", "Kasuta lõiget path[:3]."), { sourceChecks: [requires.list, requires.print, { pattern: ":", message: "Kasuta listi lõiget kooloniga." }] }),
        task(10, "list-10", "Kahekordsed näidud", "Loo list doubled, kus readings [1, 2, 3] väärtused on kahekordistatud. Väljasta [2, 4, 6].", "doubled peab olema [2, 4, 6].", "readings = [1, 2, 3]\ndoubled = []\nprint(doubled)\n", ["Võid kasutada for tsüklit ja append().", "Iga reading tuleb korrutada kahega.", "doubled.append(reading * 2)."], customValidate(["try:", "    passed = readings == [1, 2, 3] and doubled == [2, 4, 6] and __mission_output__.strip() == '[2, 4, 6]'", "    feedback = 'Näidud kahekordistati.' if passed else 'doubled peab olema [2, 4, 6].'", "except NameError:", "    passed = False", "    feedback = 'readings või doubled on puudu.'"]), { sourceChecks: [requires.list, requires.print] })
      ]
    },
    {
      id: "functions",
      title: "Kapteni tööriistad",
      topic: "funktsioonid",
      nodeLabel: "Def",
      story:
        "Kapten tahab korduvkasutatavaid tööriistu. Funktsioonid muudavad käsud selgeks ja kutsutavaks.",
      tasks: [
        task(1, "func-01", "Lihtne funktsioon", "Defineeri funktsioon ping(), mis väljastab pong, ja kutsu see välja.", "Väljund peab olema pong.", "def ping():\n    print(\"...\")\n\nping()\n", ["Funktsioon algab def nimega.", "Ploki sees saab printida.", "Kutsu funktsioon nime ja sulgudega."], outputExactly("pong", "Funktsioon vastas pingile.", "ping() peab väljastama pong."), { sourceChecks: [requires.def, requires.print] }),
        task(2, "func-02", "Tagastusväärtus", "Defineeri function get_ship(), mis tagastab Astra, ja väljasta selle tulemus.", "Väljund peab olema Astra.", "def get_ship():\n    return \"\"\n\nprint(get_ship())\n", ["return annab väärtuse funktsioonist tagasi.", "Tagasta string \"Astra\".", "print(get_ship()) kuvab tagastuse."], customValidate(["try:", "    passed = get_ship() == 'Astra' and __mission_output__.strip() == 'Astra'", "    feedback = 'Funktsioon tagastas laeva nime.' if passed else 'get_ship() peab tagastama Astra.'", "except NameError:", "    passed = False", "    feedback = 'Funktsioon get_ship on puudu.'"]), { sourceChecks: [requires.def, requires.print] }),
        task(3, "func-03", "Parameeter", "Defineeri greet(name), mis tagastab Tere, Mira, kui nimeks on Mira.", "Väljasta greet(\"Mira\").", "def greet(name):\n    return name\n\nprint(greet(\"Mira\"))\n", ["Parameeter on funktsiooni sisend.", "Tekste saab liita + abil.", "return \"Tere, \" + name."], customValidate(["try:", "    passed = greet('Mira') == 'Tere, Mira' and __mission_output__.strip() == 'Tere, Mira'", "    feedback = 'Parameetriga tervitus töötab.' if passed else 'greet(\"Mira\") peab tagastama Tere, Mira.'", "except NameError:", "    passed = False", "    feedback = 'Funktsioon greet on puudu.'"]), { sourceChecks: [requires.def, requires.print] }),
        task(4, "func-04", "Liitmisfunktsioon", "Defineeri add(a, b), mis tagastab summa, ja väljasta add(4, 5).", "Väljund peab olema 9.", "def add(a, b):\n    return a\n\nprint(add(4, 5))\n", ["Funktsioon võib võtta mitu parameetrit.", "Summa on a + b.", "return a + b."], customValidate(["try:", "    passed = add(4, 5) == 9 and __mission_output__.strip() == '9'", "    feedback = 'Liitmisfunktsioon töötab.' if passed else 'add(4, 5) peab tagastama 9.'", "except NameError:", "    passed = False", "    feedback = 'Funktsioon add on puudu.'"]), { sourceChecks: [requires.def, requires.print] }),
        task(5, "func-05", "Vaikimisi väärtus", "Defineeri boost(power=2), mis tagastab power * 3. Väljasta boost().", "boost() peab andma 6.", "def boost(power=1):\n    return power\n\nprint(boost())\n", ["Vaikimisi parameeter pannakse sulgudes.", "power vaikeväärtus peab olema 2.", "return power * 3."], customValidate(["try:", "    passed = boost() == 6 and boost(4) == 12 and __mission_output__.strip() == '6'", "    feedback = 'Vaikeväärtusega funktsioon töötab.' if passed else 'boost() peab olema 6 ja boost(4) peab olema 12.'", "except NameError:", "    passed = False", "    feedback = 'Funktsioon boost on puudu.'"]), { sourceChecks: [requires.def, requires.print] }),
        task(6, "func-06", "Funktsioon hargnemisega", "Defineeri status(fuel), mis tagastab Ready, kui fuel >= 5, muidu Low.", "Väljasta status(7).", "def status(fuel):\n    return \"Low\"\n\nprint(status(7))\n", ["Funktsiooni sees saab kasutada if/else.", "fuel >= 5 tähendab Ready.", "Muidu tagasta Low."], customValidate(["try:", "    passed = status(7) == 'Ready' and status(2) == 'Low' and __mission_output__.strip() == 'Ready'", "    feedback = 'Funktsioon otsustab kütuse järgi.' if passed else 'status(7) peab olema Ready ja status(2) Low.'", "except NameError:", "    passed = False", "    feedback = 'Funktsioon status on puudu.'"]), { sourceChecks: [requires.def, requires.if, requires.else, requires.print] }),
        task(7, "func-07", "Summa n-ni", "Defineeri sum_to(n), mis tagastab summa 1-st n-ni. Väljasta sum_to(4).", "sum_to(4) peab olema 10.", "def sum_to(n):\n    total = 0\n    return total\n\nprint(sum_to(4))\n", ["Kasuta funktsiooni sees for tsüklit.", "range(1, n + 1) annab 1 kuni n.", "Lisa iga number total muutujale."], customValidate(["try:", "    passed = sum_to(4) == 10 and sum_to(5) == 15 and __mission_output__.strip() == '10'", "    feedback = 'sum_to arvutab korduvkasutatavalt.' if passed else 'sum_to(4) peab olema 10 ja sum_to(5) 15.'", "except NameError:", "    passed = False", "    feedback = 'Funktsioon sum_to on puudu.'"]), { sourceChecks: [requires.def, requires.for, requires.print] }),
        task(8, "func-08", "Listi kahekordistaja", "Defineeri double_all(items), mis tagastab listi kahekordistatud arvudega. Väljasta double_all([1, 2, 3]).", "Väljund peab olema [2, 4, 6].", "def double_all(items):\n    result = []\n    return result\n\nprint(double_all([1, 2, 3]))\n", ["Loo result = [].", "Läbi items for tsükliga.", "Lisa result.append(item * 2)."], customValidate(["try:", "    passed = double_all([1, 2, 3]) == [2, 4, 6] and double_all([5]) == [10] and __mission_output__.strip() == '[2, 4, 6]'", "    feedback = 'Funktsioon töötleb listi.' if passed else 'double_all peab tagastama kahekordistatud listi.'", "except NameError:", "    passed = False", "    feedback = 'Funktsioon double_all on puudu.'"]), { sourceChecks: [requires.def, requires.for, requires.print] }),
        task(9, "func-09", "Kaks kutset", "Defineeri tag(name), mis tagastab [nimi]. Väljasta tag(\"A\") ja tag(\"B\") eraldi ridadel.", "Read peavad olema [A] ja [B].", "def tag(name):\n    return name\n\nprint(tag(\"A\"))\nprint(tag(\"B\"))\n", ["Tagastatav tekst algab [ ja lõpeb ].", "Kasuta stringide liitmist.", "return \"[\" + name + \"]\"."], customValidate(["try:", "    passed = tag('A') == '[A]' and tag('B') == '[B]' and __mission_output__.strip().splitlines() == ['[A]', '[B]']", "    feedback = 'Funktsiooni saab mitu korda kutsuda.' if passed else 'tag(\"A\") peab olema [A] ja tag(\"B\") [B].'", "except NameError:", "    passed = False", "    feedback = 'Funktsioon tag on puudu.'"]), { sourceChecks: [requires.def, requires.print] }),
        task(10, "func-10", "Kapteni tööriist", "Defineeri mission_score(tasks, bonus), mis tagastab tasks * 10 + bonus. Väljasta mission_score(6, 5).", "Tulemus peab olema 65.", "def mission_score(tasks, bonus):\n    return 0\n\nprint(mission_score(6, 5))\n", ["Korruta tasks kümnega.", "Lisa bonus.", "return tasks * 10 + bonus."], customValidate(["try:", "    passed = mission_score(6, 5) == 65 and mission_score(2, 1) == 21 and __mission_output__.strip() == '65'", "    feedback = 'Kapteni tööriist arvutab skoori.' if passed else 'mission_score peab arvutama tasks * 10 + bonus.'", "except NameError:", "    passed = False", "    feedback = 'Funktsioon mission_score on puudu.'"]), { sourceChecks: [requires.def, requires.print] })
      ]
    },
    {
      id: "dicts-errors",
      title: "Andmearhiiv",
      topic: "sõnastikud ja veahaldus",
      nodeLabel: "Dict",
      story:
        "Andmearhiivis on võtmed, väärtused ja mõnikord puuduvad andmed. Siin õpid neid rahulikult käsitlema.",
      tasks: [
        task(1, "dict-01", "Esimene sõnastik", "Loo readings sõnastik võtmega oxygen väärtusega 21 ja väljasta 21.", "readings peab olema dict.", "readings = {}\nprint(readings)\n", ["Sõnastik kasutab loogelisi sulge.", "Kirjuta {\"oxygen\": 21}.", "Väljasta readings[\"oxygen\"]."], customValidate(["try:", "    passed = isinstance(readings, dict) and readings.get('oxygen') == 21 and __mission_output__.strip() == '21'", "    feedback = 'Esimene andmenäit salvestati.' if passed else 'readings peab sisaldama oxygen: 21 ja väljund peab olema 21.'", "except NameError:", "    passed = False", "    feedback = 'Muutuja readings on puudu.'"]), { sourceChecks: [requires.dict, requires.print] }),
        task(2, "dict-02", "Rõhu näit", "Loe sõnastikust pressure ja väljasta Pressure 98.", "Kasuta võtmega ligipääsu.", "readings = {\"oxygen\": 21, \"pressure\": 98}\nprint(readings)\n", ["Väärtus leitakse readings[\"pressure\"].", "print(\"Pressure\", väärtus).", "Ära väljasta tervet sõnastikku."], outputExactly("Pressure 98", "Rõhunäit loeti välja.", "Väljasta readings[\"pressure\"] koos tekstiga Pressure."), { sourceChecks: [requires.dict, requires.print] }),
        task(3, "dict-03", "Lisa andur", "Lisa readings sõnastikku key signal väärtusega good ja väljasta good.", "Sõnastikus peab olema signal.", "readings = {\"oxygen\": 21}\nprint(readings)\n", ["Uue võtme lisamine: readings[\"signal\"] = \"good\".", "Seejärel väljasta readings[\"signal\"].", "Väljund peab olema good."], customValidate(["try:", "    passed = readings.get('signal') == 'good' and __mission_output__.strip() == 'good'", "    feedback = 'Uus andur lisati arhiivi.' if passed else 'Lisa readings[\"signal\"] = \"good\" ja väljasta see.'", "except NameError:", "    passed = False", "    feedback = 'Muutuja readings on puudu.'"]), { sourceChecks: [requires.dict, requires.print] }),
        task(4, "dict-04", "Ohutu get", "Kasuta get(), et puuduva võtme temperature korral väljund oleks puudub.", "Väljund peab olema puudub.", "readings = {\"oxygen\": 21}\nprint(readings[\"temperature\"])\n", ["dict.get(võti, vaikimisi) ei tee puudumisel viga.", "Kasuta readings.get(\"temperature\", \"puudub\").", "Väljasta selle tulemus."], outputExactly("puudub", "Puuduv näit käsitleti rahulikult.", "Kasuta get() vaikimisi väärtusega puudub."), { sourceChecks: [requires.dict, requires.print, { pattern: "\\.get\\s*\\(", message: "Kasuta sõnastiku get() meetodit." }] }),
        task(5, "dict-05", "Võtmete läbimine", "Kasuta for tsüklit, et väljasta sõnastiku võtmed oxygen ja pressure.", "Read peavad olema oxygen ja pressure.", "readings = {\"oxygen\": 21, \"pressure\": 98}\nprint(readings)\n", ["for key in readings: läbib võtmeid.", "print(key) peab olema tsükli sees.", "Järjekord on selle sõnastiku puhul oxygen, pressure."], outputLines(["oxygen", "pressure"], "Arhiivi võtmed loeti läbi.", "Kasuta for key in readings."), { sourceChecks: [requires.dict, requires.for, requires.print] }),
        task(6, "dict-06", "Väärtuste summa", "Arvuta readings väärtuste summa ja väljasta Summa 119.", "21 + 98 = 119.", "readings = {\"oxygen\": 21, \"pressure\": 98}\ntotal = 0\nprint(\"Summa\", total)\n", ["Läbi readings võtmed for tsükliga.", "Lisa totalile readings[key].", "Väljasta print(\"Summa\", total)."], customValidate(["try:", "    passed = total == 119 and __mission_output__.strip() == 'Summa 119'", "    feedback = 'Sõnastiku väärtused liideti.' if passed else 'total peab olema 119.'", "except NameError:", "    passed = False", "    feedback = 'readings või total on puudu.'"]), { sourceChecks: [requires.dict, requires.for, requires.print] }),
        task(7, "dict-07", "KeyError püüdja", "Kasuta try / except KeyError, et puuduva temperature võtme korral väljasta puudub.", "Kood ei tohi veaga peatuda.", "readings = {\"oxygen\": 21}\nprint(readings[\"temperature\"])\n", ["Pane ohtlik lugemine try plokki.", "except KeyError: käivitub puuduva võtme korral.", "except plokis print(\"puudub\")."], outputExactly("puudub", "KeyError püüti kinni.", "Kasuta try / except KeyError ja väljasta puudub."), { sourceChecks: [requires.dict, requires.tryExcept, requires.print] }),
        task(8, "dict-08", "ValueError püüdja", "Proovi int(\"x\") teisendust ja püüa ValueError, et väljund oleks vigane.", "Kood ei tohi veaga peatuda.", "value = \"x\"\nnumber = int(value)\nprint(number)\n", ["int(\"x\") tekitab ValueError.", "Pane teisendus try plokki.", "except ValueError plokis väljasta vigane."], outputExactly("vigane", "ValueError püüti kinni.", "Püüa ValueError ja väljasta vigane."), { sourceChecks: [requires.tryExcept, requires.print, { pattern: "ValueError", message: "Püüa just ValueError tüüpi viga." }] }),
        task(9, "dict-09", "Ohutu funktsioon", "Defineeri safe_reading(data, key), mis tagastab väärtuse või puudub.", "safe_reading(readings, \"temperature\") peab tagastama puudub.", "readings = {\"oxygen\": 21}\n\ndef safe_reading(data, key):\n    return data[key]\n\nprint(safe_reading(readings, \"temperature\"))\n", ["Funktsioonis saab kasutada try / except.", "try: return data[key]", "except KeyError: return \"puudub\"."], customValidate(["try:", "    passed = safe_reading(readings, 'oxygen') == 21 and safe_reading(readings, 'temperature') == 'puudub' and __mission_output__.strip() == 'puudub'", "    feedback = 'Ohutu lugemisfunktsioon töötab.' if passed else 'safe_reading peab tagastama väärtuse või puudub.'", "except NameError:", "    passed = False", "    feedback = 'readings või safe_reading on puudu.'", "except Exception:", "    passed = False", "    feedback = 'Puuduva võtme korral ei tohi viga välja lekkida.'"]), { sourceChecks: [requires.dict, requires.def, requires.tryExcept, requires.print] }),
        task(10, "dict-10", "Arhiivi raport", "Loo function report(data), mis tagastab OK, kui oxygen >= 20, muidu LOW; puuduva võtme korral puudub. Väljasta report({\"oxygen\": 21}).", "Lisatestid kontrollivad ka madalat ja puuduvat hapnikku.", "def report(data):\n    return \"\"\n\nprint(report({\"oxygen\": 21}))\n", ["Funktsioonis on vaja try / except.", "try plokis loe oxygen = data[\"oxygen\"].", "Seejärel if oxygen >= 20: return \"OK\", muidu return \"LOW\"; except KeyError: return \"puudub\"."], customValidate(["try:", "    passed = report({'oxygen': 21}) == 'OK' and report({'oxygen': 5}) == 'LOW' and report({}) == 'puudub' and __mission_output__.strip() == 'OK'", "    feedback = 'Arhiivi raport käsitleb kõiki olekuid.' if passed else 'report peab tagastama OK, LOW või puudub.'", "except NameError:", "    passed = False", "    feedback = 'Funktsioon report on puudu.'", "except Exception:", "    passed = False", "    feedback = 'Puuduva võtme korral peab report tagastama puudub, mitte vea.'"]), { sourceChecks: [requires.def, requires.if, requires.else, requires.tryExcept, requires.print] })
      ]
    }
  ];
})();
