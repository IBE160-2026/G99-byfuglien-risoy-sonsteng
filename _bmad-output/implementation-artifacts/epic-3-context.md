# Epic 3 Context: Fra ordre til plan i demo-modus

<!-- Compiled from planning artifacts. Edit freely. Regenerate with compile-epic-context if planning docs change. -->

## Goal

Troppssjefen laster opp et fiktivt testdokument, får aktivitetsforslag med feltstatus og verifiserte kildeutdrag, kontrollerer, redigerer, godkjenner eller avviser hvert forslag, og fullfører med atomisk lagring eller forkaster gjennomgangen. Hele kjerneflyten skal fungere uten API-nøkkel i demo-modus (sensors vei, C-5). Epicen bygger på Epic 1 og 2. Vanlig modus uten språkmodell hører til Epic 4.

## Stories

- Story 3.1: Demo-modus med fiktive testdokumenter og demo-svar
- Story 3.2: Aktivitetsforslag med feltstatus og verifiserte kildeutdrag
- Story 3.3a: Analyse-API med tydelige avvisninger
- Story 3.3b: Laste opp dokument og se analysen i F6
- Story 3.4: Gjennomgå forslag med kildeutdrag
- Story 3.5: Redigere, godkjenne og avvise forslag
- Story 3.6: Gjennomgangen holdes aktiv på tvers av visninger
- Story 3.7a: Atomisk fullføring på serveren
- Story 3.7b: Oppsummering og fullføring i klienten
- Story 3.8: Forkaste gjennomgangen
- Story 3.9: Sensorens vei: README og demo fra ren klone
- Story 3.10: Tastatur- og tilgjengelighetskontroll av kjerneflyten

## Requirements & Constraints

- Ett dokument om gangen (.docx eller tekstbasert PDF, maks 10 × 1024 × 1024 byte). Dokument og uttrukket tekst finnes bare i minnet under analysen og logges aldri. Analysen endrer aldri planen.
- Forslag har feltene tittel, startdato, sluttdato, kategori, ansvarsområde og merknader. Hvert felt har status ok, usikker, manglende eller ugyldig. Manglende og ugyldig blokkerer godkjenning. Usikker, uverifisert kildeutdrag og manglende kildeutdrag blokkerer ikke.
- Kildeutdrag verifiseres bare ved strengsammenligning mot samme rensede tekst som ble sendt til leverandøren. Tomme utdrag forkastes.
- Merknader forkortes aldri. Grensen er 5 000 kodepunkter, og `maxlength` brukes ikke.
- Ingen «godkjenn alle». Godkjenning alene lagrer ingenting. Bare godkjente forslag lagres, og bare ved fullføring. Lagrede aktiviteter har nøyaktig sju felt, uten KI-status, KI-opprinnelse eller kildeutdrag.
- Fiktive data (C-1): alle testdokumenter er merket fiktive, og F6 minner om at ekte dokumenter fra Forsvaret ikke skal lastes opp.
- Alle brukermeldinger er på norsk bokmål og sier hva brukeren kan gjøre. Ingen melding er bare en teknisk kode. Bare `ANALYSIS_TIMEOUT`, `ANALYSIS_FAILED` og `MODEL_NOT_CONFIGURED` har setningen om demo-modus.
- Ordlydskriterium i Story 3.3b: de foreløpige meldingstekstene overført fra 3.3a (utsatt 2026-12-05, godkjent av Elias og Sebastian) skal være godkjent eller endret av Sebastian før 3.3b ferdigstilles. Det gjelder `DEMO_UNKNOWN_DOCUMENT`, `ANALYSIS_BUSY`, `MODEL_NOT_CONFIGURED` og de to 403-meldingene (`server/http/host-check.ts`, `server/http/origin-check.ts`). Resultatet noteres i storyen, og vedtatt ordlyd arbeides inn i koden.
- Tilgjengelighet (NFR-7): full tastaturbruk, synlig fokus (oransje bare for tastaturfokus), status forståelig uten farge, deaktiverte kontroller har synlig årsak knyttet til knappen. Siste Edge og Chrome støttes.

## Technical Decisions

- Gjennomgangen (forslag, feltstatus, kildeutdrag, valg) lever bare i klientens tilstand på øverste nivå i `App`, uten router som nullstiller. Den lagres aldri på serveren eller i nettleserlagring og er borte ved omlasting.
- Fullføring er ett `POST /api/review/commit` med `{ aktiviteter: AktivitetInput[] }`. Serveren lagrer alle eller ingen via `PlanStore`-køen (midlertidig fil + rename). Ukjente felt og ugyldige forslag gir `VALIDATION_FAILED` med `details` (indeks og felt). Knappen er sperret mens kallet pågår. Tom liste gir intet kall.
- Pipeline i `POST /api/analyze`, fast rekkefølge: filstørrelse, format fra innhold (`PK` / `%PDF`, ikke filnavn), tekstuttrekk, `rensTekst`, tom tekst, tegngrense (100 000), `AnalysisProvider`, strukturkontroll mot `RaattForslag`, FR-17-behandling med `valider()`, FR-28-verifisering. Svar `{ demoMode, forslag }`. Én analyse om gangen (`ANALYSIS_BUSY`). Rå opplasting med filnavn `encodeURIComponent`-kodet i egen header.
- To skjemaer: `RaattForslag` (adaptersvar, bare struktur) og `Aktivitetsforslag` (laget av kjernen). Strukturfeil eller kuttet svar gir `ANALYSIS_FAILED`. En tom liste er vellykket.
- `valider()` i `shared/` er eneste kilde til manglende/ugyldig, i klient og server. KI-status gjelder bare til brukeren endrer feltet. Klienten bruker datoformatet `dd.mm.åååå`, serveren `ÅÅÅÅ-MM-DD`. Kategori får aldri status ugyldig.
- Normalisering: `rensTekst` (NFC, CRLF/CR til `\n`) og `sammenligningsnokkel` (hvitt rom slått sammen, trimmet). Hashen i demo-manifestet bruker `sammenligningsnokkel`.
- Demo-modus: slås på med `--demo` eller `DEMO_MODE`, er fast i prosessen og meldes av `GET /api/status` og hvert analysesvar. Klienten gjetter aldri modus. Demo-adapteren slår opp SHA-256 av teksten i `testdata/demo/manifest.json` (filnavn brukes ikke). Ukjent dokument gir `DEMO_UNKNOWN_DOCUMENT`. `npm run demo` laster ikke `.env`. Demo-adapteren og `npm test` leser aldri `testdata/eval/`. Demo-svar kan inneholde bevisste kanttilfeller. `testdata/demo/` kan også ha `forventet-feltstatus.json`, som bare `npm test` leser (format venter på Lars).
- I vanlig modus feiler analysen med `MODEL_NOT_CONFIGURED`, uten nettverkskall og uten automatisk overgang til demo.
- Host- og Origin-sjekkene (AD-1) svarer 403 med `{ code: 'VALIDATION_FAILED', message }` i stedet for ren tekst, slik at AD-17 gjelder uten ny feilkode (Elias 2026-12-05). Origin-sjekken avviser Origin som ikke er `http://127.0.0.1:PORT` eller `http://localhost:PORT`. Forespørsler uten Origin godtas.
- Alle API-kropper er zod-skjemaer i `shared/api.ts`. Feil har formen `{ code, message, details? }`, og meldingene ligger i `shared/` og brukes av både klient og server.
- Ubetrodd tekst (dokument, modell, filnavn) rendres bare som tekst i React, aldri som HTML.
- Porter i `server/core/ports.ts` (`AnalysisProvider`, `TextExtractor`). Adaptere kobles bare i `server/main.ts`. mammoth (.docx) og unpdf (PDF) kjører i minnet.
- Utfall ved tapt svar under lagring: kallet gjentas ikke automatisk. Planen hentes på nytt og sammenlignes (lagret, ikke funnet, uavklart) med felles klientmodul fra Story 1.5. «Ingen aktiviteter er lagret» brukes bare ved bekreftede feilkoder.
- Tester: Vitest uten nøkkel, nett eller ekte planfil. Komponenttester med Testing Library + jsdom og falske `/api`-svar (AD-18).

## UX & Interaction Patterns

- F6 (opplasting) er en modal: fast påminnelse om fiktive dokumenter, innledende fokus på «Velg fil», ingen dra-og-slipp. Under analyse vises ubestemt fremdrift med aria-live. Modalen kan da ikke lukkes, og Esc og avbryt finnes ikke. Ved feil blir dialogen stående til brukeren velger. «Prøv igjen» er primær ved `ANALYSIS_FAILED` og `MODEL_NOT_CONFIGURED`. Null forslag gir en melding i dialogen uten gjennomgang.
- F7 har tre soner: forslagsoversikt (skjul/vis, ett tabulatorstopp, piltaster), aktivt forslag og kildeutdrag. Telleren Godkjent · Avvist · Ubehandlet er alltid synlig. Problemmerker: «! N må rettes», «? Usikker», «Kilde ikke verifisert», «Ingen kilde». Det aktive forslaget markeres med ordet «Aktiv», aldri oransje.
- Feltene gjenbruker F4-komponentene. Blokkerende feil vises som «! Må rettes:» med årsak, og usikre felt som «? Kontroller:» (ikke-blokkerende). Godkjenn er utilgjengelig med synlig årsak. Feiloppsummeringen har lenker til feltene. Avvis er alltid mulig og uten bekreftelse. Valg kan omgjøres. Etter valg går fokus til neste ubehandlede forslag, med aria-live.
- Under aktiv gjennomgang viser F1 og F2 en indikator i full bredde («Gjennomgang pågår: N av M forslag gjenstår» + «Gå til gjennomgangen»). «Last opp dokument» er da utilgjengelig med forklaring. Hjulet viser bare lagrede aktiviteter.
- F8 viser antall som lagres og forkastes, berørte kalenderår og duplikatpåminnelsen. Etter fullføring velges kalenderår etter en fast regel, og meldingsstripen bekrefter antall og år.
- Forkastingsdialogen har «Fortsett gjennomgangen» som standardvalg og fokus. Esc er det trygge valget. Å forkaste sender ingen kall.
- Demo-merket «DEMO-MODUS – forhåndsdefinerte forslag, ingen språkmodell» vises i toppfeltet (stiplet ramme, ingen fargebetydning), er fast og kan ikke lukkes. Før `/api/status` har svart vises F1 uten merke og uten lastetilstand.

## Cross-Story Dependencies

- Kjede: 3.1 (demo-adapter, uttrekk, `RaattForslag`) → 3.2 (behandling og verifisering) → 3.3a (API) → 3.3b (F6) → 3.4 → 3.5 → 3.6 → 3.7b → 3.9. 3.8 krever 3.6, og 3.10 krever 3.8.
- 3.7a (server) er forutsetning for å ferdigstille 3.7b. 3.3b og 3.7b kan startes mot falske `/api`-svar, men ferdigstilles først når 3.3a og 3.7a er merget.
- Fra Epic 1 og 2: modal og meldingsstripe (1.5), feltkomponenter med startverdier (1.6), toppfelt i F2 (2.1), `PlanStore`, `shared/` og mekanismen for lagringsutfall (1.5).
- Testdokumentene i 3.1 lages av Lars (testplaneier). Meldingsordlyden i 3.3b godkjennes av Sebastian.
- Epic 4 erstatter leverandøren som alltid feiler, og eier klientens ventegrense (minst 130 s) og serverens frist.
