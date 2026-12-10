# Story 3.3b – prosedyre for manuell verifikasjon

> Faktisk testprotokoll for Story 3.3b (branch `feat/3-3b-opplasting-og-f6`), ført 2026-12-08. Manuelle resultater er rapportert av Sebastian Byfuglien og ført av KI-agenten (Claude Code). Ingen kontroll er registrert som bestått uten Sebastians bekreftelse. Sammendrag i specens Verification › Resultat.

Branch `feat/3-3b-opplasting-og-f6`. Steg 0–8 ble kjørt på commit `fc30d68`; da var det automatiske dekket med typecheck, 1476 tester, build og mutasjonskontroll. Regresjonskontrollen R1–R7 ble kjørt på `614b44a` med 2275 tester, se nederst. Resultat noteres per steg (OK / avvik + beskrivelse) og føres i specens Implementation Notes. Her kontrolleres bare det som krever nettleser, skjermleser og ekte server.

## 0. Forberedelse

1. PowerShell i repoet: `npm run demo` (leser aldri `.env`). Åpne http://127.0.0.1:3000 i Edge.
2. Ta kontrollsum av planfila før start: `Get-FileHash data\plan.json` (finnes den ikke, noter det; den skal da heller ikke oppstå under analysen).
3. Noter antall aktiviteter per måned i årshjulet (eller ta skjermbilde).
4. Lag et ukjent, fiktivt dokument: ny Word-fil `UKJENT_FIKTIV.docx` med teksten «FIKTIV. Dette er ikke et testdokument.» Lagres utenfor repoet.
5. Narrator av (slås på i steg 6).

## 1. F6 åpnes (F1 og F2)

1. Tab til «Last opp dokument» i toppfeltet, trykk Enter. **Forvent:** F6 åpnes med påminnelsen om fiktive dokumenter og «Dokumentet brukes bare til analysen og lagres ikke.»; fokus på «Velg fil» med synlig (oransje) fokusring.
2. «Analyser dokumentet» er utilgjengelig, med «Velg en fil først.» synlig.
3. Esc. **Forvent:** F6 lukkes, fokus tilbake på «Last opp dokument».
4. Åpne en måned (F2) og gjenta 1–3 derfra.

## 2. TEST-01 til TEST-04 – forslag og F7 (de fire fiktive testdokumentene)

For hvert av `testdata/TEST-01_EXREG_FROSTLYS_FIKTIV.docx`, `TEST-02_OPORD_VINTERBRO_27_FIKTIV.pdf`, `TEST-03_OPO_Vinterutdanning_U49_2027_FIKTIV.docx`, `TEST-04_ADM_Materiellkontroll_mai_2027_FIKTIV.pdf` (last siden på nytt mellom hvert, siden F7 ikke har vei ut før 3.6):

1. Velg fil, kontroller «Valgt fil: ‹navn›», trykk «Analyser dokumentet».
2. **Under analysen:** «Analyserer «‹navn›» …» og fremdriftslinje vises; Esc gjør ingenting; «Lukk» finnes ikke; «Velg fil» og analyseknappen er utilgjengelige; et ekstra klikk på knappen gir ikke nytt kall (kan ses i DevTools › Network: ett `POST /api/analyze`).
3. **Etterpå:** F6 lukkes, F7 viser «Gjennomgang av forslag» med fokus på overskriften, nummererte titler i rekkefølge, og demo-merket.

   > **Ved regresjonstesting etter Story 3.4** (tillegg 2026-12-08; teksten over og resultatene under er bevart som det som ble testet og godkjent i 3.3b): F7 har nå h1 «Gjennomgang – ‹filnavn›» med fokus etter F6, og linjen «M forslag fra …» finnes ikke lenger. Rekkefølgen kontrolleres i forslagsoversikten «Forslag (M)», der hver listeknapp starter med «N. ‹tittel›». Forslag 1 er aktivt, og telleren «Godkjent 0 · Avvist 0 · Ubehandlet M» står i toppfeltet sammen med demo-merket. Se `_bmad-output/implementation-artifacts/spec-3-4-gjennomga-forslag-med-kildeutdrag.md` og `docs/testplan/3-4/`.
4. Ingen `POST /api/activities` i Network.

## 3. Ingen aktiviteter – TEKNISK-02

1. Analyser `TEKNISK-02_Orientering_uten_aktiviteter_FIKTIV.docx`. **Forvent:** «Fant ingen aktiviteter i «TEKNISK-02_…docx». Planen er uendret.»; ingen gjennomgang; brukeren blir i F6; «Lukk» finnes.

## 4. Feilmeldinger

1. `TEKNISK-01_Skannet_oppslag_FIKTIV.pdf`. **Forvent:** «Dokumentet kan ikke leses. Skannede PDF-er og bilder støttes ikke. Bruk .docx eller tekstbasert PDF.»; ingen «Prøv igjen»; analyseknappen utilgjengelig til ny fil velges.
2. `UKJENT_FIKTIV.docx`. **Forvent ordrett:** «Dokumentet støttes ikke i demo-modus. Planen er uendret. Velg et av de fiktive testdokumentene i mappen «testdata».»; ingen forslag, ingen «Prøv igjen».
3. Ingen forbindelse: velg TEST-01, stopp serveren (Ctrl+C), trykk «Analyser dokumentet». **Forvent:** «Analysen kunne ikke fullføres fordi appen ikke fikk kontakt med serveren. …»; «Prøv igjen» primær, «Lukk» sekundær. Start `npm run demo` igjen, trykk «Prøv igjen» → F7.
4. Ingen teknisk kode (`DEMO_UNKNOWN_DOCUMENT` o.l.) vises i noen melding.
5. `ANALYSIS_BUSY` og `ANALYSIS_TIMEOUT` kan ikke fremkalles pålitelig i demo-modus; de er dekket av automatiske tester og kontrolleres ikke manuelt her.

## 5. Fokus og Esc etter resultat

1. Etter feil eller «ingen aktiviteter»: Esc lukker F6 og fokus går til «Last opp dokument». Det samme med «Lukk».
2. Tab-rekkefølgen i F6 holder seg inne i dialogen (fokusfelle).

## 6. Narrator (Edge)

1. Slå på Narrator (Ctrl+Win+Enter). Gjenta steg 1.1, 2 (med TEST-01), 3 og 4.2.
2. **Forvent:** dialogtittel og fokusert knapp leses ved åpning; «Velg en fil først.» leses som beskrivelse av utilgjengelig knapp; fremdriften («Analyserer …») og resultatmeldingen annonseres uten at fokus flyttes; F7-overskriften leses når F7 vises.
3. Noter nøyaktig hva som ble lest og hva som ikke ble lest (jf. tidligere Narrator-avvik i 1.5, D2).

## 7. Nettlesere

1. Chrome (oppdatert; v83 starter ikke): steg 1, 2 (TEST-01), 4.1, 4.2, 5.
2. Firefox, stikkprøve: steg 2 (TEST-02) og 4.2.
3. 1920 × 1080 og 125 % skalering: F6 får plass uten at knappene havner utenfor.

## 8. Planen er uendret

1. Last siden på nytt. Årshjulet viser samme antall som i steg 0.3.
2. `Get-FileHash data\plan.json` gir samme verdi som i steg 0.2 (eller fila finnes fortsatt ikke).

## Resultat

**Logg (bare bekreftet av Sebastian):**
- 2026-12-08, steg 0: `npm run demo` startet (Sebastian). Referansetilstand: `data\plan.json` finnes ikke før testingen. Den skal heller ikke finnes etter testingen (steg 8.2). Antall i årshjulet, nettleserversjon og demo-merket er ikke rapportert ennå.
- 2026-12-08, steg 1 (Edge, F1): 1.1 OK, 1.2 OK, 1.3 OK. Demo-merket vises: OK. Årshjulet viser 0 i alle måneder: OK. Ingen avvik observert. Edge-versjonen er ikke oppgitt (malen inneholdt en plassholder). 1.4 (det samme fra F2) er ikke rapportert.
- 2026-12-08, steg 2a (Edge, TEST-01 .docx, fra F2): F6 åpnes fra F2 (1.4) OK. Filnavnet vises: OK. Fremdriftstekst og -linje: OK. Esc-sperren under analysen: OK. Ett `POST /api/analyze`, status 200, 654 ms. F6 lukkes og F7 vises med fokus på overskriften: OK. 12 nummererte forslag. Demo-merket vises: OK. Ingen `POST /api/activities` (bare GET, som er planhentingen). Ingen avvik. At «Lukk» er skjult under analysen er ikke rapportert særskilt.
- 2026-12-08, steg 2b (Edge, TEST-02 .pdf, fra F1): opplasting OK, status 200, 759 ms, 12 forslag, ett analysekall, F6 til F7 OK, nummererte forslag OK, demo-merket OK, ingen `POST /api/activities`, «Lukk» borte under analysen OK. **Mulig avvik:** ingen synlig fokusring på F7-overskriften etter overgangen. Årsaken er ikke avklart, og ingen kode er endret.
- 2026-12-08, steg 2c (Edge, TEST-02, fokuskontroll): Med mus gir `document.activeElement.id` verdien `gjennomgang-overskrift`. Med tastatur vises den oransje fokusringen på F7-overskriften. Fokusflyttingen er bekreftet ved både mus og tastatur, og det mulige avviket fra 2b er **lukket** av Sebastian: ringen vises bare ved `:focus-visible` (UX-DR3). Tab fra overskriften går til nettleserens grensesnitt (fanesøk i Edge), fordi F7 ikke har flere fokuserbare elementer. Vurdering: ACene for 3.3b krever bare overskrift med fokus, forslagene og demo-merket; navigasjon ut av F7 hører til 3.6 og står i `deferred-work.md`. Ingen kodeendring.
- 2026-12-08, steg 2d (Edge, TEST-03 .docx): analysen OK, status 200, 517 ms, 12 forslag, ett analysekall, F6 til F7 OK, nummererte forslag OK, demo-merket OK, ingen `POST /api/activities`. Fokus på overskriften er ikke kontrollert særskilt. **Observasjon, uavklart:** Tab etter overgangen ga fokusring på «2025». I 2c gikk Tab fra overskriften til nettleseren. Hvis «2025» ligger i toppfeltet før `main`, tyder det på at fokus ikke sto på overskriften da Tab ble trykket, for eksempel etter et klikk på siden eller i DevTools. Kontrolleres igjen i 2e. Ikke registrert som avvik.
- 2026-12-08, steg 2e (Edge, TEST-04 .pdf, bare tastatur): analysen OK, 12 forslag, status 200, 354 ms, ett analysekall, F7 OK, nummererte forslag og demo-merket OK. Oransje fokusring på F7-overskriften: ja. Tab går til fanesøk i Edge. To Shift+Tab går via «Ny aktivitet» til høyre pil i årsvelgeren; overskriften har `tabindex="-1"` og er derfor ikke med i tabulatorrekkefølgen. «2025» i 2d var årsvelgeren i toppfeltet. `/api/activities` i 2e: bare GET, ingen POST (bekreftet av Sebastian i etterkant). **Fokusavklaringen er lukket:** fokus på overskriften er bekreftet tre ganger (2c med mus via `activeElement`, 2c og 2e med tastatur). Resultatet i 2d samsvarer med at fokus ikke sto på overskriften da Tab ble trykket, men årsaken er ikke fastslått.
- 2026-12-08, steg 3 (Edge, TEKNISK-02 .docx): alle åtte kontrollpunkter OK. F6 forblir åpen, riktig melding om ingen aktiviteter og uendret plan vises, F7 åpnes ikke, «Lukk» er tilgjengelig, «Analyser dokumentet» er utilgjengelig, ett analysekall med status 200, ingen `POST /api/activities`, og Esc lukker F6 med fokus tilbake på «Last opp dokument». Ingen avvik.
- 2026-12-08, steg 4a (Edge, TEKNISK-01 .pdf): alle ti kontrollpunkter OK. Riktig avvisningsmelding, status 422, 101 ms, ingen teknisk kode, ingen «Prøv igjen», analyseknappen utilgjengelig, «Lukk» tilgjengelig, ingen F7, ingen `POST /api/activities`. Ved valg av ny fil forsvinner meldingen og knappen blir tilgjengelig. Ingen avvik.
- 2026-12-08, steg 4b (Edge, `UKJENT_FIKTIV.docx`): alle åtte kontrollpunkter OK. Den godkjente meldingen for `DEMO_UNKNOWN_DOCUMENT` stemmer ordrett, status 422, 181 ms, ingen «Prøv igjen», analyseknappen utilgjengelig, «Lukk» tilgjengelig, ingen F7, ingen teknisk kode, ingen `POST /api/activities`. Skjermbilde av meldingen er tatt (Sebastian). Ingen avvik.
- 2026-12-08, steg 4c (Edge, TEST-01, serveren stoppet og startet igjen): alle sju kontrollpunkter OK. Melding 6a stemmer ordrett, «Prøv igjen» er hovedknapp og «Lukk» sekundærknapp, ingen F7 og ingen teknisk kode. I Network er analysekallet mislykket uten HTTP-status (0 B, 10 ms). Valgt fil beholdes. Etter omstart fungerer «Prøv igjen» uten nytt filvalg: status 200 og F7 med 12 forslag. Skjermbilde av feiltilstanden er tatt (Sebastian). Ingen avvik.
- 2026-12-08, steg 5 (Edge, etter feil fra TEKNISK-01): Enter på «Lukk» lukker F6 og fokus går tilbake til «Last opp dokument»: OK. Tab og Shift+Tab holder fokus inne i dialogen: OK. De fokuserbare elementene er «Velg fil», «Analyser dokumentet» og «Lukk», og fokus havner aldri utenfor dialogen. Ingen avvik.
- 2026-12-08, steg 6 (Edge med Narrator): dialogtittel og «Velg fil» leses ved åpning: OK. Utilgjengelig analyseknapp med beskrivelse: OK. Pågående analyse annonseres: OK. F7-overskriften leses: OK. Feilmeldingen for ukjent dokument leses automatisk: OK. Ingen avvik. Ordrett opplesning er ikke transkribert.
- 2026-12-08, steg 7a (Chrome 158.0.8127.108): F6 åpnes med fokus, utilgjengelig knapp og Esc: OK. TEST-01 gir 12 forslag, fokusring på F7-overskriften og demo-merket: OK. TEKNISK-01 gir riktig avvisning: OK. `UKJENT_FIKTIV.docx` gir den godkjente meldingen ordrett: OK. Lukking etter feil med fokus tilbake: OK. Ingen avvik.
- 2026-12-08, steg 7b (Firefox 162.0, stikkprøve): TEST-02 gir 12 forslag, fokus på F7-overskriften og demo-merket: OK. `UKJENT_FIKTIV.docx` gir den godkjente meldingen ordrett, uten «Prøv igjen»: OK. Ingen avvik.
- 2026-12-08, steg 7.3 (Edge, 1920 × 1080, Windows-skalering 125 %, zoom 100 %): hele F6 er synlig, ingen avkortet tekst eller overlappende elementer, alle knapper er synlige, den oransje fokusringen fungerer, og Esc lukker. Alle seks punkter OK. Skjermbilde er tatt (Sebastian).
- 2026-12-08, steg 8: årshjulet viser fortsatt 0 i alle måneder, og `Test-Path data\plan.json` gir `False`. Referansetilstanden fra steg 0 er uendret; planfilen ble ikke opprettet under testingen. OK.

**Samlet (bekreftet av Sebastian 2026-12-08):** den manuelle verifikasjonen er gjennomført uten bekreftede avvik.

### Sammenstilling

| Område | Manuelt verifisert (steg) | Bare automatisk dekket |
|---|---|---|
| F6 åpnes fra F1 og F2, påminnelser, utilgjengelig knapp med årsak | 1, 2a, 7a | – |
| Fremdrift, Esc-sperre og ett kall under analyse | 2a, 2b, 6 | Dobbel aktivering gir ett kall |
| F7: overskrift med fokus, nummererte forslag, demo-merket (TEST-01–04) | 2a–2e, 7a, 7b | Rekkefølge og HTML som ren tekst |
| Ingen aktiviteter (TEKNISK-02) | 3 | – |
| Avvisning (TEKNISK-01), `DEMO_UNKNOWN_DOCUMENT`, ingen forbindelse (6a) med «Prøv igjen» | 4a, 4b, 4c, 7a, 7b | 413/415, `FILE_TOO_LARGE` ved filvalg, ugyldig svar (6b) |
| `ANALYSIS_BUSY` (409), `ANALYSIS_TIMEOUT` (504), `ANALYSIS_FAILED`, `MODEL_NOT_CONFIGURED` | – | Ja (kan ikke fremkalles pålitelig i demo-modus) |
| Fokusretur, fokusfelle, Tab-rekkefølge fra F7 | 2c, 2e, 3, 5 | Fokus ved åpning og lukking |
| Narrator | 6 (Edge) | – |
| Nettlesere og skjerm | Edge, Chrome 158, Firefox 162 (stikkprøve), 7.3 | – |
| Planen uendret | 8 (+ ingen `POST /api/activities` i 2–4) | «skriver aldri til /api/activities» |

### Begrensninger i testbevisene

- Edge-versjonen er ikke oppgitt (steg 1).
- Narrator-opplesningen er ikke transkribert ordrett; bare Edge er kontrollert med skjermleser.
- Fokusobservasjonen i 2d (Tab gikk til årsvelgeren) er ikke fastslått, men fokus på overskriften er bekreftet i 2c og 2e.
- I 2a er det ikke notert særskilt at «Lukk» er skjult under analysen; det er bekreftet i 2b.
- Steg 8 bekrefter at planfilen ikke ble opprettet. Endring av en eksisterende plan er ikke prøvd manuelt; det dekkes av den automatiske testen «skriver aldri til /api/activities».
- Skjermbildene (4b, 4c, 7.3) ligger hos Sebastian og ikke i repoet.

Resultatene per steg og nettleser står i loggen over. Den tomme tabellen per nettleser er fjernet etter code review 2026-12-09 (P5).

## Regresjonskontroll etter integrasjon av fellesbasen (`614b44a`)

Fellesbasen `origin/integrasjon/base-3-3b` (`0d313b7`) er flettet inn. Kontrollene R1–R7 er godkjent av Sebastian. Bare det som påvirkes av endret `App.tsx`, `Modal.tsx`, `Meldingsstripe` og toppfelt gjentas; øvrige resultater fra steg 0–8 gjelder fortsatt.

- R1 (KI-agenten, PowerShell): `npm run typecheck` grønt, `npm test` 82 filer / 2275 tester grønt, `npm run build` grønt.
- R2 (Sebastian, Edge, 2026-12-08): F6 åpnes fra F1 og F2 med fokus på «Velg fil», fokusfellen holder med Tab og Shift+Tab, og Esc lukker med fokus tilbake: OK. Toppfeltet uten synlig overlapp: OK. Narrator leser dialogtittelen og «Velg fil»: OK. `Test-Path data\plan.json` gir `False`. Ingen avvik.
- R3 (Sebastian, Edge, TEST-01 fra F2): F7 åpnes med oransje fokusring på overskriften, 12 nummererte forslag og demo-merket. «Last opp dokument» er skjult, mens «Ny aktivitet» og månedsnavigasjonen er synlige. Ingen meldingsstripe, ingen `POST /api/activities`, status 200, 210 ms. Skjermbilde er tatt (Sebastian). Ingen avvik.
- R4 (KI-agenten, automatisk: headless Edge via DevTools-protokollen, CSS-piksler, DPR 1, `npm run demo`; skript og skjermbilder i [`3-3b-r4/`](3-3b-r4/)): ved 1366 × 768, 1440 × 900 og 1536 × 864 (= 1920 × 1080 ved 125 %) er det i F1 og i F2 (august, september, oktober) ingen overlapp, ingen horisontal rulling og ingen elementer utenfor vinduet. Månedsnavigasjonen står likt (x 269–929) for alle tre månedene ved alle bredder, så Lars' stabile navigasjon er bevart. F6 ved 1366: hele dialogen og alle tre knappene er innenfor vinduet. **UX-funn (ikke feil):** toppfeltet går over to linjer. I F1 i demo-modus flyttes demo-merket ned ved 1440 og 1536 (128 px mot 77 px uten knappen; ved 1366 brytes linjen også uten knappen). I F2 flyttes «Last opp dokument» ned på andre linje ved alle tre bredder. Avgjøres av Sebastian (UX).
- R5 (automatisk dekket, ikke kjørt manuelt): `Modal.tsx` gjør bakgrunnen inert mens en dialog er åpen (`Modal.test.tsx:135–145`), så F6 og F3–F5 kan ikke være åpne samtidig. F7 erstatter månedsrutenettet, så F3–F5 kan ikke åpnes fra F7. Meldingsstripens venting (D2) er uendret fra Lars. Full testsuite grønn.
- R6: `Test-Path data\plan.json` gir `False` (R2), og testen «skriver aldri til /api/activities» er grønn.
- R7 (automatisk): ny supplerende regresjonstest «viser titlene fra TEKNISK-03 som ren tekst i F7» (`AnalyseF6.test.tsx`) bruker titlene fra demo-svaret for TEKNISK-03. Ingen `script`, `img`, `b`, `i` eller `iframe` i DOM. Ikke TDD (grønn første gang). Sammen med `klient-uten-html.test.ts` og `ubetrodd-innhold.test.ts`. Etterpå: typecheck grønt, 82 filer / 2276 tester grønt.

### R4: målemetode og reproduksjon

- Commit: `614b44a` (fellesbasen flettet inn); demo-server `npm run demo` med tom plan (`data/plan.json` fantes ikke).
- Nettleser: Microsoft Edge 158.0.4370.61, `--headless=new`, styrt med DevTools-protokollen (`Emulation.setDeviceMetricsOverride`, `deviceScaleFactor` 1, så alle mål er CSS-piksler). 1536 × 864 CSS-px tilsvarer en skjerm på 1920 × 1080 ved 125 % Windows-skalering.
- Målt i toppfeltet (`.app-header`): synlige knapper, `nav` og demo-merket. Overlapp mellom bokser (uten foreldre og barn), elementer utenfor `innerWidth`, horisontal rulling (`scrollWidth > innerWidth`), toppfeltets høyde, og x-posisjonen til `.manedsnavigasjon` for august, september og oktober. F6 ved 1366: dialogen og knappene innenfor vinduet.
- Reproduksjon: start `npm run demo`, og kjør `node docs/testplan/3-3b-r4/topbar.mjs <utmappe>`. Skriptet forutsetter Edge på standardstien og port 9333 ledig. Det er et engangsverktøy og ikke en del av `npm test`.
- Skjermbilder: `3-3b-r4/F1-*.png`, `F2-*-september.png` (toppfeltet, 140 px) og `F6-1366.png`.

| Bredde (CSS-px) | F1 høyde (uten knappen) | F2 høyde | Overlapp | Rulling | Utenfor | Månedsnav. x |
|---|---|---|---|---|---|---|
| 1366 × 768 | 128 (128) | 137 | 0 | nei | 0 | 269–929, lik for aug/sep/okt |
| 1440 × 900 | 128 (77) | 137 | 0 | nei | 0 | 269–929, lik |
| 1536 × 864 | 128 (77) | 137 | 0 | nei | 0 | 269–929, lik |

### UX-beslutning om toppfeltet (Sebastian Byfuglien, UX-ansvarlig, 2026-12-08)

Toppfeltet går over to linjer for v1 ved disse breddene: i F2 havner «Last opp dokument» på andre linje, og i F1 i demo-modus havner demo-merket der. Beslutningen er at dette godtas uten endring av plasseringen og uten correct course. Begrunnelse: alle funksjoner er tilgjengelige, ingenting overlapper, månedsnavigasjonen står stabilt, og det er ingen horisontal rulling.

### Testtyper

- TDD (RED før GREEN): ordlyden for `DEMO_UNKNOWN_DOCUMENT` og `ANALYSIS_BUSY` (`tests/shared/feilkoder.test.ts`).
- Supplerende regresjonstester, ikke TDD (grønne første gang): 504 `ANALYSIS_TIMEOUT` i F6, og TEKNISK-03-titler som ren tekst i F7 (`tests/client/AnalyseF6.test.tsx`).
- Oppfølging av TDD-avviket fra 2026-12-06 (koden skrevet før `AnalyseF6.test.tsx`): målrettet mutasjonskontroll, beskrevet i specens Implementation Notes.
