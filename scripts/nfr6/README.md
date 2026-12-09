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
