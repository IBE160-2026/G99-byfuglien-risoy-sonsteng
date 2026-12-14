---
status: draft
version: v1.2
owner: Lars Tellef Risøy
created: '2026-11-30'
updated: '2026-12-10'
binds: [OQ-9, OQ-10, SM-1, SM-2, SM-3, SM-4, C-5, NFR-6]
---

# Testplan – Sambandet v1

> **Eier:** Lars Tellef Risøy (eierskap avklart 2026-11-28, bekreftet i revisjonen 2026-11-30). Punkter merket **[FORSLAG]** er utkast som eieren fastsetter. Testplanen fastsetter metoder, testdata, prosedyrer og mengder (PRD §9, OQ-9, OQ-10). Den kan **ikke** redusere MVP-kravene eller nødvendig verifikasjon av FR, NFR og C.

## 1. Testnivåer

| Nivå | Hva | Når | Verktøy |
|---|---|---|---|
| Automatiske tester | Deterministiske regler i `shared/` og `server/` (miljø `node`), komponenttester av F4 og gjennomgangsflyten (miljø `jsdom`, AD-18). Test først for kriterier som kan automatiseres (G4). | Hver story; CI på Node 24 og 26 | `npm test` |
| Manuell kontroll | Kriterier som ikke kan bevises automatisk: synlig fokus, kontrast (WCAG 2.1 1.4.3), tastaturflyt, storskjerm og projektor, nettlesere | Per story der kriteriet krever det; samlet i Story 3.10 | Sjekkliste `docs/tilgjengelighet/sjekkliste-kjerneflyt.md` |
| KI-kvalitet | SM-3 mot eval-fasit, modellvalg | Etter Story 4.4, senest 11.12 | `npm run eval` |
| Eksterne tester | C-5, SM-1, SM-4 | 12.–14.12 | Avsnitt 4–6 |

## 2. Testdokumenter (OQ-9)

Alle dokumenter er fiktive og merket `FIKTIV` i filnavn og tekst (C-1).

| Sett | Innhold | Brukes av | Leveres |
|---|---|---|---|
| SM-3-dokumenter | 3–4 dokumenter med aktiviteter, minst én .docx og én tekstbasert PDF | Demo-svar (3.1), eval-fasit (4.4), SM-1 | **Minimum for oppstart av 3.1:** én .docx og én PDF tir 1.12; resten tor 3.12 |
| Avvisning og kanttilfeller | Én skannet PDF uten uttrekkbar tekst, ett dokument uten aktiviteter | 3.1, 3.3a | Skannet PDF tir 1.12; tomt dokument tor 3.12 |
| Sikkerhet (NFR-9) | Ett dokument med HTML/skript og instruksjoner til språkmodellen, ingen eval-fasit | 4.3 | Story 4.3 |
| Skadet og for stort dokument | Lages i testene (avkortet .docx, generert fil over 10 MiB), committes ikke | 3.3a | Story 3.3a |

- **Dekningsmatrise:** `testdata/README.md` viser hvilket av de 15 demo-kanttilfellene i Story 3.1 som ligger i hvilket dokument. Leveres sammen med minimumet tir 1.12.
- **Demo-svar og eval-fasit er adskilt** (AD-11): demo-svarene (`testdata/demo/`) skrives av Elias i Story 3.1 og kan ha bevisste *ugyldig*-kanttilfeller. Eval-fasiten (`testdata/eval/`) er det dokumentet faktisk sier, med frister og ufullstendige datoer markert.
- **Feil i kildedokumentene** (presisert 2026-12-05): feil som faktisk står i et testdokument, som den ugyldige datoperioden i TEST-04, inngår i eval-fasiten der de er relevante for evalueringen. Kanttilfeller som bare er introdusert i demo-svarene, gjør ikke det. Fasiten skrives fra dokumentene alene; demo-svarene brukes aldri som fasit.
- **Eval-fasit:** lages av Lars innen 6.12 i formatet Story 4.4 definerer. JSON-forslaget i beslutningsgrunnlaget avsnitt 4 er godkjent som utgangspunkt (7.1).

## 3. Parametere (OQ-10)

| Parameter | Verdi | Brukes i |
|---|---|---|
| Testmengde for NFR-6 (under 1 s) | **Besluttet 2026-12-02, bekreftet 2026-12-04:** 300 aktiviteter fordelt på 2025–2027, ca. 150 av dem i 2026, med belastningstilfellene i 3.1 | 1.3, 2.1, 2.4 |
| Måling av NFR-6 | **Besluttet 2026-12-02:** fem navigasjonstyper × tre målinger × Edge og Chrome = 30 målinger; alle under 1 s (3.2). **Endret metode 2026-12-10 (Lars):** måling tas automatisk med `scripts/nfr6/maal-spor.mjs` (forutsatt kalibrering, se 3.2); krav, testmengde, nettlesere, scenarioer og antall er uendret | 3.10 |
| Eval-kjøringer per dokument (`--runs`) | **Besluttet 2026-12-04:** 5 per dokument per modell; 3 er dokumentert minimum ved tidsnød | 4.4 |
| Kandidatmodeller | **Besluttet 2026-12-04:** minst 2; samme analyseinstruksjoner og sammenlignbare innstillinger; `effort` medium der det støttes og samsvarer med planlagt bruk | 4.4 |
| Nettlesere | Siste Edge og Chrome testes; Firefox og Safari stikkprøves (AD-12) | 3.10 |
| Skjerm | PC og ekstern skjerm eller storskjerm i 1920 × 1080; ekte projektor hvis tilgjengelig (ellers ført som ikke gjennomført med begrunnelse) | 3.10 |

### 3.1 Testmengde for NFR-6

Besluttet av Lars Tellef Risøy (eier av testplanen) 2026-12-02.

**Begrunnelse:** testmengden er et bevisst valgt belastningsscenario som vurderes å dekke de fleste praktiske brukstilfeller. En tropp kan ha flere enn 150 aktiviteter i året, så scenariet er ikke en øvre grense.

- 300 aktiviteter fordelt på 2025–2027, med ca. 150 i 2026.
- Mars 2026 med 20 aktiviteter fordelt som i Story 1.4 (akseptansescenarioet i FR-13).
- Minst én dag med minst 8 aktiviteter (dagsoversikten i Story 2.3).
- Flerdagsaktiviteter over månedsskifte og over årsskiftet 2026/2027.
- Alle ni kategoriene, og noen merknader nær 5 000 tegn.

Dataene er syntetiske og fiktive (C-1). Målingen gjøres mot en *kopi* av testplanfilen, angitt med `DATA_FILE`, så originalen ikke endres. I PowerShell: `npm run build`, deretter `$env:DATA_FILE='<sti til kopien>'; npm start`. Testdataene lages av generatoren `docs/testplan/planfiler/generate-nfr6-plan.ts` og ligger i `docs/testplan/planfiler/FIKTIV-nfr6-300-aktiviteter.json` (godkjent av Lars 2026-12-05; filene kommer med PR #23).

### 3.2 Måling av NFR-6

Besluttet av Lars Tellef Risøy 2026-12-02.

**Hva som måles:** tiden fra brukerhandlingen (klikk eller tastetrykk) til målvisningen er ferdig oppdatert, det vil si siste malte ramme med det nye innholdet. At hendelsen er behandlet, eller at en første ramme vises, er ikke nok.

| ID | Navigasjonstype | Målingen er ferdig når |
|---|---|---|
| N1 | Bytte kalenderår i årsvisningen | årshjulet viser det nye året med antall og kategorier |
| N2 | Zoome fra årsvisning til månedsvisning | månedsrutenettet med aktivitetene er tegnet |
| N3 | Zoome fra månedsvisning tilbake til årsvisning | hele årshjulet er tegnet |
| N4 | Neste måned over årsskiftet (des 2026 → jan 2027), forrige måned over årsskiftet (jan 2027 → des 2026) og ett ordinært månedsskifte (des → nov 2026) | den nye måneden med aktivitetene er tegnet |
| N5 | Åpne en aktivitet | aktivitetsdetaljene vises med alt innhold |

**Omfang:** tre målinger per navigasjonstype i både Edge og Chrome, totalt 5 × 3 × 2 = 30 målinger.

**Ytelseskrav i testen:** samtlige 30 målinger skal være under 1 s (PRD NFR-6). Høyeste verdi per navigasjonstype rapporteres, ikke gjennomsnittet. Alle målinger føres, også den første etter sidelasting; ingen forkastes.

**Fremgangsmåte:** ytelsesfanen i utviklerverktøyene. Start opptak, utfør handlingen, stopp, og les tiden fra inndatahendelsen til siste ramme med det nye innholdet. Valgfritt: en ekstra kjøring med CPU-struping ×4 som robusthetssjekk; den er ikke et krav.

**Automatisert måling (besluttet av Lars Tellef Risøy 2026-12-10, forutsatt kalibrering; presisert 2026-12-11):** automatisert måling er vedtatt metode for de 30 formelle NFR-6-målingene. De tas automatisk med `scripts/nfr6/maal-spor.mjs` og analyseres med `scripts/nfr6/analyser-spor.ts` (PR #52). **Uendret:** kravet på 1 s, testmengden (5 navigasjonstyper × 3 målinger × Edge og Chrome = 30), scenarioene N1–N5 med «Målingen er ferdig når», at alle målinger føres (også den første etter sidelasting) og at høyeste verdi per type rapporteres. **Testmengde:** 300 fiktive aktiviteter beholdes eksplisitt. **Metode:** tiden går fra brukerens klikk (`click`, ikke `pointerdown`; startpunktet er klikkets tidsstempel fra Event Timing, slik at klikkets egen input delay regnes med, men ikke tiden museknappen holdes inne) til slutten av første presenterte ramme etter siste DOM-endring; målingen tas først når målvisningens sluttbetingelse er oppfylt (for eksempel at detaljmodalen har alle feltene). Den formelle kjøringen gjøres først på samlet kode på `main`, og et menneske vurderer at funnene er reelle. **Manuell måling** i ytelsesfanen brukes til kalibrering og kontroll ved avvik; den erstatter ikke de formelle automatiserte målingene. **Skille:** det overordnede ytelseskravet (under 1 s, PRD NFR-6) er skilt fra hvordan det operasjonaliseres; sluttbetingelsene (DOM) avgjør når målvisningen regnes som ferdig, og rammetidsmålingen gir tiden.

**Kalibreringsgrunnlag (2026-12-10, metodekalibrering, ikke formell verifikasjon):** manuelle opptak i ytelsesfanen (Edge N3; Chrome N2 og N5) ble sammenlignet med analysatoren. Rammen som presenterer oppdateringen ble funnet riktig i alle tre: slutten av rammen samsvarer med klikkstart + Event Timing innen 0,1 ms (Edge N3) og ca. 2 ms (Chrome N5; Chrome N2 samsvarer i ramme, men fallbacken uten DOM-merker ga feil; at DevTools-skjermbilder («Screenshots») forårsaket det senere PrePaint er en hypotese som ikke er verifisert).

**Begrensninger:** (1) Samsvar i rammetid er ikke bevis på at hele brukergrensesnittet er ferdig tegnet; det avgjøres av sluttbetingelsen i scenarioet. (2) Manuelle eksporterte opptak uten DOM-merker bruker en fallback som kan gi for høy tid eller feil, særlig med «Screenshots» på; slå den av. (3) Manuelle første handlinger etter sidelasting viste høy input delay (Edge N1 248 ms, Chrome N2 224 ms samlet interaksjonstid, ikke input delay), som de automatiske kjøringene ikke gjenskaper; derfor skal første måling etter sidelasting føres og ikke forkastes. (4) Én maskin, Edge 158 og Chrome 159. (5) N4 måles med én navigasjon til neste måned over årsskiftet (desember 2026 → januar 2027), én til forrige måned over årsskiftet (januar 2027 → desember 2026) og ett ordinært månedsskifte (desember → november 2026); antallet formelle målinger er uendret 30. «+N flere» i N2 og N4 godtas for en aktivitet som ikke vises som blokk bare når en «+N flere»-knapp finnes på en dag aktiviteten dekker; betingelsen verifiserer at overflyten finnes, ikke at akkurat den aktiviteten ligger i dagsoversikten. Lars har akseptert begrensningen (2026-12-10); fullstendig aktivitetsinnhold dekkes av funksjonstestene, og begrensningen skal nevnes i resultatvurderingen. (6) Sluttbetingelsene i `maal-spor.mjs` er forsterket (2026-12-10) og regner forventet innhold ut fra planfilen: N1 og N3 alle 12 månedsknapper med år, antall og kategorifordeling; N2 og N4 overskrift, rutenett og alle månedens aktiviteter (blokk eller «+N flere»); N5 alle seks felt med riktig tittel og ansvarsområde. De kontrollerer innholdet i DOM og er ikke bevis på at pikslene er tegnet. En uoppfylt betingelse gir feil, ikke et resultat. Verktøyet er tørrkjørt 15 av 15 i både Edge og Chrome; tørrkjøringen er teknisk verifikasjon, ikke formell måling. (7) Testmengden er 300 fiktive aktiviteter (`FIKTIV-nfr6-300-aktiviteter.json`) og beholdes. Alle verdier fra kalibreringen er avlest eller regnet fra opptak; ingen anslåtte verdier føres som målinger.


**Dokumentasjon av testmiljøet** (føres i sjekklisten `docs/tilgjengelighet/sjekkliste-kjerneflyt.md` sammen med resultatene):

- dato og hvem som målte
- PC-modell, prosessor, minne og operativsystem
- skjermoppløsning, og om PC-en gikk på nettstrøm
- nettlesernavn og versjon for både Edge og Chrome
- Node-versjon, commit og startmåte for appen
- testdatafilen som ble brukt, og antall aktiviteter
- for hver måling: navigasjonstype (N1–N5), hva som konkret ble gjort (for eksempel fra og til hvilket år eller hvilken måned, og hvilken aktivitet) og målt tid
- eventuell CPU-struping

## 4. C-5: kjørbarhet fra ren klone

- **Formål:** kan en person utenfor gruppen få appen i gang fra README uten gruppens nøkler og gjennomføre kjerneflyten i demo-modus (opplasting, gjennomgang, godkjenning, fullføring, visning i årshjulet)?
- **Intern prøve:** Lars kjører ren klone på Windows med Edge etter Sprint 1 (6.12) og etter at 3.7b er merget.
- **Ekstern test:** lør 12.12 eller søn 13.12, når 3.7b er merget og README-utkastet (3.9) finnes. Rettinger 14.12.
- **Resultat:** bestått/ikke bestått per steg, med dato, Node-versjon, operativsystem, nettleser, avvik og hva som ble rettet (`docs/etterproving/c5-demo-fra-ren-klone.md`, Story 3.9).
- **Status 14.12:** forsøk 1 (13.12) ikke oppfylt; retest 14.12 med samme deltaker 9/9 steg, oppfylt med forbehold (læringseffekt, ukjent SHA, ettertidsbekreftelse av demo-modus, nøkkelfri maskin og bare README). Kravvurderingen er godkjent av Lars 14.12.2026. Se `c5-retest-resultat-2026-12-14.md`.

## 5. SM-1: hele arbeidsflyten uten veiledning (MVP-kriterium)

- **Formål:** kan deltakeren gjennomføre UJ-1, UJ-2 og UJ-3 fra start til slutt uten veiledning? Minst én deltaker har ikke vært med på utviklingen (PRD §9.1).
- **Gjennomføring:** demo-modus med SM-3-dokumentene. Deltakeren får skriftlige oppgaver for hver brukerreise, ingen hjelp underveis. Observatøren noterer steder der deltakeren stopper opp, feil og avvik.
- **Tidspunkt:** helst 14.12 med en annen person enn i C-5, etter rettingene fra C-5.
- **Hvis bare én ekstern person er tilgjengelig:** SM-1 gjennomføres først på en maskin der appen allerede kjører, og C-5 etterpå på deltakerens maskin. C-5 og SM-1 dokumenteres hver for seg, og læringseffekten føres som begrensning.

## 6. SM-4: sammenligning med Excel

- **Oppgave:** samme planleggingsoppgave (et SM-3-dokument) føres inn i en plan i Excel og i appen. Tid fra start til ferdig plan og antall feil mot fasit registreres for hver metode.
- **Materiell:** oppgavetekst, Excel-mal og fasit lages av Lars 7.–12.12.
- **Læringseffekt** (besluttet av Lars 2026-12-05): rekkefølgen varieres mellom deltakere (Excel først / appen først). Ved én deltaker brukes mest mulig likeverdige dokumenter, og de metodiske begrensningene dokumenteres.
- **Hypotese (ikke terskel):** vi forventer at oppgaven tar kortere tid i appen enn i Excel, uten flere feil mot fasit. Er det motsatt, rapporteres og analyseres det (counter-metric Riktighet).
- **Tidspunkt:** 14.12.

## 7. SM-3: KI-uttrekk mot fasit

- Evalueringsgrunnlaget er TEST-01–TEST-04 (besluttet 2026-12-04), `--runs` ganger hver, med hver kandidatmodell (`npm run eval`, Story 4.4).
- Rapporten viser det PRD §9.2 krever, og i tillegg andelen forslag med *manglende* ansvarsområde (oppfølging av faglærerens tilbakemelding 4.3).
- **Hypotese (ikke terskel):** vi forventer at brukeren må rette høyst ett felt per forslag i et flertall av forslagene. Resultatet vurderes manuelt med feil, variasjon, begrensninger og konsekvenser for kontrollarbeidet.
- Vurderingen skrives av Lars 13.–14.12 på grunnlag av rapportene i `eval-rapporter/`.

### 7.1 Metode

Besluttet av Lars Tellef Risøy (eier av testplanen) 2026-12-04, med ChatGPT som beslutningsstøtte; testplanmetodikken godkjent 2026-12-05. Lars eier faglig fasit; Elias eier evalueringsverktøyet og kan gjøre nødvendige tekniske tilpasninger. Forslaget til JSON-format i [beslutningsgrunnlag-2026-12-02.md](beslutningsgrunnlag-2026-12-02.md) avsnitt 4 er godkjent som utgangspunkt.

**Sammenlignbarhet**

- Alle kandidatmodeller får samme analyseinstruksjoner og sammenlignbare innstillinger, og skåres mot samme låste fasit.
- Feilede kjøringer rapporteres separat.

**Hva fasiten inneholder**

- Planrelevante aktiviteter tas med uavhengig av hvilken tropp de gjelder.
- Gjentatte omtaler av samme aktivitet samles; selvstendige oppgaver holdes atskilt.
- Konkrete frister er med.
- Manglende eller motstridende opplysninger beholdes slik de står.
- Generell orientering og scenariohendelser uten en faktisk planoppgave utelates.

**Hva som måles:** gjenfunne og manglende aktiviteter, falske positive, duplikater, feltkorrekthet og feltstatus, falsk sikkerhet, kildeutdrag, behov for korrigering, responstid og kostnad.

**Matching**

- Bygger på meningsinnholdet, med høyst ett hovedtreff per fasitaktivitet.
- Duplikater registreres separat. Det beste duplikatet velges ikke automatisk.
- Tvetydige treff vurderes manuelt.
- Falsk sikkerhet vurderes også i duplikater og falske positive.

Dette erstatter regelen i beslutningsgrunnlaget avsnitt 5.2 punkt 4 om å vurdere duplikatet med flest riktige felt. Verktøyets tekniske løsning for matching avgjør Elias innenfor Story 4.4.

### 7.2 Dokumenter, hasher og atskillelse

- De realistiske testdokumentene beholdes med faktiske datoer og motsetninger.
- Dokumentets hash (filen) og hashen av normalisert uttrukket tekst holdes atskilt. Teksthasher og kildeankre låses først når tekstuttrekket er stabilt; linjeskiftproblemet i .docx-uttrekket følges opp av Elias (`testdata/README.md` avsnitt 2).
- Testdokumenter, demo-svar og faglig fasit holdes adskilt.
- Eval-fasiten skal være ferdig innen 6.12. Status 2026-12-07: versjon 0.3 er godkjent av Lars; den ligger i `testdata/eval/` (publisert med #59) og leses av `npm run eval`.
- Besluttet av Lars 2026-12-07: KI-instruksjonen for analysen (`prompts/analyse/`) fryses før den faglige fasiten publiseres i repoet og brukes i evalueringen.

## 8. SM-2: verifikasjon av MVP-kravene

- En kryssliste FR/NFR/C → story → automatisk test eller manuell kontroll → resultat lages fra `epics.md` og fylles ut fortløpende; den sluttføres 13.–15.12.
- Krav som ikke kan verifiseres automatisk, kontrolleres manuelt med notert resultat. Ingenting markeres verifisert uten at kontrollen er gjort.

## 9. Supplerende testdybde

Kan reduseres ved tidsnød (sprintplanen, nivå 2), og reduksjonen dokumenteres: flere eval-kjøringer eller modeller enn minimum, test på ekte projektor, manuell kjøring av NFR-9-dokumentet mot ekte modell (4.3), SM-4 med flere deltakere, og klassifiseringstesten fra UX (25–30 fiktive aktiviteter kategorisert hver for seg av gruppens medlemmer).
