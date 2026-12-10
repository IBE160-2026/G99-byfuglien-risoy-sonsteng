# NFR-6: automatisk analyse av Performance-spor

Hjelpeverktøy for testplan §3.2 (NFR-6, under 1 s). De vedtatte målekravene er uendret: 5 navigasjonstyper × 3 målinger × Edge og Chrome = 30 målinger, alle under 1 s, høyeste verdi per type rapporteres, ingen forkastes. Verktøyet erstatter bare den tidkrevende avlesningen av rammer. **Metoden er foreløpig og ikke godkjent av testplaneier før kalibreringen er gjort.**

## Hva måles

Fra inndatahendelsen (`pointerdown`/`mousedown`/`keydown`/`click`) til slutten av den første *presenterte* rammen (`PipelineReporter` med `STATE_PRESENTED_ALL`) som inneholder den siste visuelle oppdateringen etter inndata. Det er det samme som «siste ramme med det nye innholdet» i ytelsesfanen. Event Timing for samme inndata rapporteres som kontrollmål.

## Bruk 1: analyser opptak du har tatt selv (DevTools)

1. Ta opptak i ytelsesfanen som i testplan §3.2 (Record, utfør én handling, vent ett sekund, Stop).
2. Lagre sporet: høyreklikk i sporet eller bruk nedlastingsikonet («Save profile»), én fil per handling.
3. Kjør `node --import tsx scripts/nfr6/analyser-spor.ts spor1.json spor2.json …`.

Uten merker i sporet bruker analysatoren siste `PrePaint` i den sammenhengende oppdateringen (opphold over 400 ms avslutter den). Opptaket bør derfor kun inneholde én handling.

## Bruk 2: la skriptet ta opptakene

`node --import tsx scripts/nfr6/maal-spor.mjs <app-mappe> <msedge|chrome> <planfil.json> [<ut-mappe>]`

Skriptet starter appen (må være bygget) med en kopi av planfilen, åpner synlig Edge eller Chrome (1920 × 1080), tar ett CDP-spor per handling (N1–N5 × 3 = 15 per nettleser) og skriver sporene (kan åpnes i DevTools) og `oppsummering-<nettleser>.json`. Krever `playwright-core` (ikke avhengighet i prosjektet): sett `PLAYWRIGHT_CORE=<sti til playwright-core>`.

## Automatisk og menneskelig

| Kontroll | Hvem |
|---|---|
| Uttrekk av tider fra spor, 15 handlinger per nettleser, sammenligning mot 1 s | Automatisk (dette verktøyet) |
| Enhetstester av analysatoren (`tests/server/nfr6-sporanalyse.test.ts`) | Automatisk |
| Kalibrering: sammenligne verktøyets tid med manuell avlesning for noen få spor, og godkjenne metoden | **Menneske** (Lars, testplaneier) |
| Kjøring på samlet kode på `main` etter #22, i Edge og Chrome på en ellers rolig maskin | Menneske starter; verktøyet måler |
| Vurdering av at funn er reelle (for eksempel kald første handling) | Menneske |

Spor tatt med tracing er litt tregere enn uten (overhead i CDP-sporingen); det gjelder også manuelle opptak i ytelsesfanen, så tallene er sammenlignbare med testplanens metode.

## Startpunkt, merker og kalibrering (besluttet av Lars 2026-12-10)

- **Startpunkt:** tellingen starter ved `click` (som utløser oppdateringen), ikke ved `pointerdown`. Holdetiden mellom nedtrykk og slipp (ca. 84 ms i et manuelt opptak) er ikke systemets ventetid. Kommer det ikke noe `click` innen 1 s etter `pointerdown`, brukes `pointerdown`. Tastetrykk måles fra `keydown`.
- **Automatiske opptak (`maal-spor.mjs`)** har DOM-merker (`nfr6-start`, `nfr6-endring`): sluttpunktet er den første presenterte rammen etter siste DOM-endring. **Manuelle eksporterte opptak** har ingen merker; verktøyet bruker da siste `PrePaint` i en sammenhengende oppdatering (opphold over 400 ms avslutter). Den fallbacken kan fange senere, urelaterte oppdateringer (for eksempel DevTools-skjermbilder) og gir da for høy tid. Slå av «Screenshots» i ytelsesfanen før manuelle opptak.
- **Kalibreringsgrunnlag (Edge, N3, 2026-12-10):** i Lars' manuelle opptak slutter rammen som presenterer oppdateringen 164,8 ms etter `pointerdown`, og `click` startet ved 84,1 ms. 84,1 + Event Timing 80,678 ms = 164,78 ms: rammedeteksjonen stemmer med nettleserens egen måling innen 0,1 ms. Verktøyets fallback ga likevel 357,1 ms for dette sporet (ved start ved `click`; 448,4 ms ved start ved `pointerdown`) fordi et senere PrePaint ble regnet med.
- **Begrensning:** samsvar i rammetid mellom verktøyet og Event Timing viser at *rammen som presenterer oppdateringen* er funnet riktig. Det er ikke bevis for at hele brukergrensesnittet er ferdig tegnet; det avgjøres av DOM-merket (automatisk) eller av en manuell vurdering av at målvisningen er komplett (testplan §3.2, kolonnen «Målingen er ferdig når»).
- Etter at startpunktet ble endret ga de 30 eksisterende automatiske sporene (09.12) 2–7 ms lavere tider; høyeste per type er fortsatt langt under 1 s.

- **Sluttbetingelser i `maal-spor.mjs` er ikke fullt på linje med testplan §3.2 (kjent mangel, 2026-12-10):** N1 sjekker bare at kalenderåret byttet (ikke at hjulets antall og kategorier er tegnet), N3 sjekker bare at minst 12 knapper finnes, N4 sjekker bare måneds-overskriften (ikke at rutenettet med aktivitetene er tegnet), og N5 krever minst 5 `dd` mens detaljene har 6. Betingelsene må forsterkes og prøves i en tørrkjøring før den formelle målingen; en tørrkjøring er ikke en måling. Inntil da gir `maal-spor.mjs` bare foreløpige tider.
