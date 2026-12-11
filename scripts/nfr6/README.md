# NFR-6: automatisk analyse av Performance-spor

Hjelpeverktøy for testplan §3.2 (NFR-6, under 1 s). De vedtatte målekravene er uendret: 5 navigasjonstyper × 3 målinger × Edge og Chrome = 30 målinger, alle under 1 s, høyeste verdi per type rapporteres, ingen forkastes. Verktøyet erstatter bare den tidkrevende avlesningen av rammer. **Status for metoden:** kalibrert mot manuelle opptak 2026-12-10 (metodekalibrering) og tørrkjørt 15/15 i Edge og Chrome (teknisk verifikasjon); godkjent i prinsippet av testplaneier (Lars) 2026-12-10 og som vedtatt metode for de 30 formelle målingene 2026-12-11. Formell NFR-6-verifikasjon er ikke gjennomført.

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

- **Sluttbetingelser (`sluttbetingelser.mjs`, forsterket 2026-12-10):** forventet innhold regnes ut fra planfilen, ikke fra appen, og målingen avsluttes først når hele målvisningen stemmer. N1 og N3: alle 12 månedsknapper har riktig år, antall og kategorifordeling (en valgt måned har prefikset «Valgt: »). N2 og N4: overskrift, tabelltittel, riktig antall ukerader og dagceller, og hver aktivitet som berører måneden vises som blokk eller i «+N flere» på en dag den dekker. N5: modalen har de seks feltene i rekkefølge uten tomme verdier, med tittel og ansvarsområde som i planen. Oppfylles ikke betingelsen innen 10 s, stopper skriptet med feil; det gir aldri et måleresultat. Betingelsene er testet i `tests/client/nfr6-sluttbetingelser.test.ts`, inkludert avvisning av feil år, antall, kategori, manglende knapper, manglende aktivitet, feil overskrift og tomt felt.
- **Grense:** betingelsene kontrollerer innholdet i DOM, ikke at pikslene faktisk er tegnet; tidspunktet for siste presenterte ramme tas fra sporet (se over). Det er ikke et bevis på at hele brukergrensesnittet er ferdig tegnet.
- **Tørrkjøring 2026-12-10 (teknisk verifikasjon av verktøyet, ikke formell NFR-6-måling):** 15 av 15 spor i Edge 158 og 15 av 15 i Chrome 159 ble avsluttet med de forsterkede betingelsene mot bygget `1425485` og `FIKTIV-nfr6-300-aktiviteter.json` (300 fiktive aktiviteter). Før en justering (prefikset «Valgt: ») stoppet skriptet i N3 i begge nettlesere, som viser at en uoppfylt betingelse gir feil og ikke et resultat.

- **Startpunkt og input delay (presisert 2026-12-10):** tiden starter ved klikkets tidsstempel (Event Timing `click`, rett før `click`-dispatchen), ikke ved dispatchen. Målt i sporene fra 2026-12-10 ligger dispatchen 2,3–12,1 ms etter dette tidsstempelet; start ved dispatch ville utelatt denne input delay. Holdetiden mellom `pointerdown` og `click` regnes fortsatt ikke med. Uten Event Timing brukes `click`-dispatch. Etter endringen avviker verktøyet ca. 0,3 ms fra Event Timing i tørrkjøringen (Chrome N5, manuelt opptak: 94,5 mot 94,537 ms).
- **«+N flere» (N2 og N4):** en aktivitet uten blokk godtas hvis en «+N flere»-knapp finnes på en dag den dekker. Betingelsen viser at overflyt finnes, ikke at akkurat den aktiviteten ligger bak knappen.
- **N4 (besluttet av Lars 2026-12-10):** neste måned over årsskiftet (des 2026 → jan 2027), forrige måned over årsskiftet (jan 2027 → des 2026) og ett ordinært månedsskifte (des → nov 2026).

## Kjøreinstruks for de 30 formelle målingene

Først når samlet produkt og dette verktøyet er på `main` og Lars har gitt ordre:

1. `git switch main && git pull`, `npm ci`, `npm run build`; noter commit, Node-versjon, PC, skjerm (1920 × 1080) og at PC-en går på nettstrøm.
2. Lukk andre programmer og andre kjørende instanser av appen (skriptet bruker port 3101). Ikke bruk struping. Ikke start andre målinger samtidig.
3. Planfil: `docs/testplan/planfiler/FIKTIV-nfr6-300-aktiviteter.json` (300 fiktive aktiviteter; den kopieres, originalen endres ikke).
4. Edge: `node --import tsx scripts/nfr6/maal-spor.mjs . msedge docs/testplan/planfiler/FIKTIV-nfr6-300-aktiviteter.json nfr6-spor-edge` (sett `PLAYWRIGHT_CORE=<sti til playwright-core>` hvis modulen ikke finnes). Chrome: samme med `chrome` og `nfr6-spor-chrome`. Hver kjøring gir 15 spor (N1 × 3, N2 × 3, N3 × 3, N4 × 3, N5 × 3); til sammen 30.
5. Alle 30 føres, også første måling etter sidelasting; ingen forkastes og ingen kjøres om for å få bedre tall. Stopper skriptet (uoppfylt sluttbetingelse), føres feilen som funn og årsaken undersøkes av et menneske.
6. Rapporter høyeste verdi per type og nettleser fra `oppsummering-<nettleser>.json`, bestått hvis alle er under 1 000 ms. Bevar sporfilene. Et menneske vurderer funnene og fører resultatet i `docs/tilgjengelighet/sjekkliste-kjerneflyt.md`.
7. Resultatvurderingen skal nevne begrensningene: «+N flere» verifiserer bare at overflyt finnes (fullt aktivitetsinnhold dekkes av funksjonstestene), DOM-innhold er ikke bevis på ferdig tegnede piksler, én maskin.
