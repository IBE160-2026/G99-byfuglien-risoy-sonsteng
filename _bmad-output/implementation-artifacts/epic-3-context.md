# Epic 3 Context: Fra ordre til plan i demo-modus

<!-- Compiled from planning artifacts. Edit freely. Regenerate with compile-epic-context if planning docs change. -->

## Goal

Troppssjefen laster opp et fiktivt testdokument, får aktivitetsforslag med feltstatus og verifiserte kildeutdrag, kontrollerer, redigerer, godkjenner eller avviser hvert forslag, og fullfører med atomisk lagring eller forkaster gjennomgangen. Hele kjerneflyten skal fungere uten API-nøkkel i demo-modus (sensors vei, C-5). Epicen bygger på Epic 1 og 2. Den ekte språkmodellen, fristene og eval hører til Epic 4.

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

- Ett dokument om gangen (.docx eller tekstbasert PDF, maks 10 485 760 byte). Dokument og tekst finnes bare i minnet under analysen, skrives aldri til disk og logges aldri. Analysen endrer aldri planen.
- Forslag har feltene tittel, startdato, sluttdato, kategori, ansvarsområde og merknader, hvert med status ok, usikker, manglende eller ugyldig. Manglende og ugyldig blokkerer godkjenning. Usikker, ikke verifisert kildeutdrag og manglende kildeutdrag blokkerer ikke.
- Kildeutdrag verifiseres bare ved strengsammenligning mot den samme rensede teksten som ble sendt til leverandøren. Utdrag som er tomme etter rensing, forkastes. Ordene «korrekt» og «bekreftet» brukes ikke.
- Merknader forkortes aldri. Grensen er 5 000 kodepunkter (`tellTegn`), og `maxlength` brukes ikke.
- Ingen «godkjenn alle». Godkjenning alene lagrer ingenting. Bare godkjente forslag lagres, og bare ved fullføring. Lagrede aktiviteter har nøyaktig sju felt, uten KI-status, KI-opprinnelse eller kildeutdrag.
- Fiktive data (C-1): testdokumentene er merket `FIKTIV` i filnavn og tekst. Demo-svar kan ha kunstig introduserte kanttilfeller som gir *ugyldig*. Feil som faktisk står i kildedokumentet (for eksempel omvendt periode i TEST-04), hører til eval-fasiten. Årsskifteaktiviteten i TEST-02 er 28.12.2026–08.01.2027.
- Brukermeldinger er på norsk bokmål, sier hva brukeren kan gjøre og er aldri bare en teknisk kode. Bare `ANALYSIS_TIMEOUT`, `ANALYSIS_FAILED` og `MODEL_NOT_CONFIGURED` har setningen om demo-modus.
- Vedtatt ordlyd (Sebastian 2026-12-06), låst i `shared/`: `DEMO_UNKNOWN_DOCUMENT`: «Dokumentet støttes ikke i demo-modus. Planen er uendret. Velg et av de fiktive testdokumentene i mappen «testdata».» (svaret har ingen forslag). `ANALYSIS_BUSY`: «En annen analyse pågår. Vent til den er ferdig, og velg «Prøv igjen». Planen er uendret.» Den samordnede `MODEL_NOT_CONFIGURED` står fortsatt som foreløpig i backloggen og brukes likt i 3.3a, 4.1 og 4.2. Øvrige [FORELØPIG]-tekster eies av Sebastian.
- Tilgjengelighet: full tastaturbruk, synlig fokus (oransje bare for tastaturfokus), status forståelig uten farge, deaktiverte kontroller har synlig årsak knyttet til kontrollen. Siste Edge og Chrome støttes.

## Technical Decisions

- Gjennomgangen (forslag, feltstatus, kildeutdrag, valg) lever bare i klientens tilstand på øverste nivå i `App`, uten router som nullstiller. Den lagres aldri på serveren eller i nettleserlagring og er borte ved omlasting.
- `POST /api/analyze`, fast rekkefølge: filstørrelse, format fra innhold (`PK` / `%PDF`, ikke filnavn), tekstuttrekk, `rensTekst`, tom tekst, tegngrense (100 000), `AnalysisProvider`, strukturkontroll mot `RaattForslag`, behandling med `valider()`, verifisering av kildeutdrag. Et steg som feiler, stopper pipelinen. Svar `{ demoMode, forslag }`. Rå opplasting med filnavnet `encodeURIComponent`-kodet i en header definert i `shared/api.ts`.
- Én analyse om gangen (`ANALYSIS_BUSY`). Sperren frigjøres i `finally`, men et tekstuttrekk som fortsatt arbeider, kan ikke avbrytes, så sperren holdes til uttrekket er ferdig.
- To skjemaer: `RaattForslag` (adaptersvar, bare struktur, KI-status `ok`/`usikker`/`manglende`) og `Aktivitetsforslag` (laget bare av kjernen). Strukturfeil gir `ANALYSIS_FAILED`; en tom liste er vellykket. Resultatet er deterministisk, også rekkefølge og midlertidige id-er.
- `valider()` i `shared/` er eneste kilde til manglende/ugyldig, i klient og server. KI-status gjelder bare til brukeren endrer feltet. Kategori utenfor listen blir *manglende*, aldri *ugyldig*. Klienten viser datoer som `dd.mm.åååå`; lagret format er `ÅÅÅÅ-MM-DD` via `shared/dato.ts`.
- Normalisering: `rensTekst` (NFC, CRLF/CR til `\n`) og `sammenligningsnokkel` (alt hvitt rom inkl. U+00A0 slått sammen, trimmet; ingen endring av store/små bokstaver eller tegnsetting).
- Demo-modus: slås på med `--demo` eller `DEMO_MODE`, er fast i prosessen og meldes av `GET /api/status` og hvert analysesvar; klienten gjetter aldri. Demo-adapteren slår opp SHA-256 av `sammenligningsnokkel` i `testdata/demo/manifest.json` (filnavn brukes ikke). `npm run demo` laster ikke `.env`. Demo-adapteren og `npm test` leser aldri `testdata/eval/`.
- I vanlig modus kobles en leverandør som alltid feiler med `MODEL_NOT_CONFIGURED`, uten nettverkskall og uten overgang til demo. Epic 4 bytter den ut.
- Host- og Origin-sjekkene svarer 403 med `{ code: 'VALIDATION_FAILED', message }`; forespørsler uten Origin godtas.
- Fullføring: ett `POST /api/review/commit` med strengt `{ aktiviteter: AktivitetInput[] }`. Ukjente felt eller ugyldige aktiviteter avviser hele kallet med `VALIDATION_FAILED` og `details` (indeks og felt). Lagring av alle eller ingen i én `PlanStore`-køoperasjon (midlertidig fil + rename), nye UUID-er fra serveren. Tom liste gir ingen skriving, og klienten sender aldri et slikt kall.
- Tapt svar ved lagring: ingen automatisk gjentakelse. Planen hentes på nytt og sammenlignes (lagret, ikke funnet, uavklart) med den felles klientmodulen for lagringsutfall. «Ingen aktiviteter er lagret» brukes bare ved bekreftede feilkoder.
- Feil har formen `{ code, message, details? }` med kode og melding fra `shared/`. Ubetrodd tekst (dokument, modell, filnavn) rendres bare som tekst, aldri som HTML.
- Porter `AnalysisProvider` og `TextExtractor` i `server/core/ports.ts`; adaptere kobles bare i `server/main.ts`. mammoth (.docx) og unpdf (PDF) kjører i minnet.
- Tester: Vitest uten nøkkel, nett eller ekte planfil. Komponenttester med Testing Library + jsdom og falske `/api`-svar er påkrevd for gjennomgangsflyten (3.3b–3.8). Manuelle kriterier noteres med resultat.

## UX & Interaction Patterns

- F6 (opplasting) er en modal med fast påminnelse om fiktive dokumenter og innledende fokus på «Velg fil»; ingen dra-og-slipp. For stor fil avvises ved filvalg uten kall. Under analyse vises ubestemt fremdrift i aria-live; modalen kan ikke lukkes, og Esc og avbryt finnes ikke. Ved feil blir dialogen stående til brukeren velger; «Prøv igjen» er primær ved `ANALYSIS_FAILED` og `MODEL_NOT_CONFIGURED`. Null forslag gir en melding i dialogen uten gjennomgang. Ved lukking går fokus til «Last opp dokument».
- F7 har tre soner: forslagsoversikt (skjul/vis husket, ett tabulatorstopp, piltaster, ingen sortering), aktivt forslag og kildeutdrag. Telleren Godkjent · Avvist · Ubehandlet er alltid synlig. Problemmerker: «! N må rettes», «? Usikker», «Kilde ikke verifisert», «Ingen kilde». Det aktive forslaget markeres med ordet «Aktiv», aldri oransje.
- Feltene gjenbruker F4-komponentene og feiloppsummeringen. Blokkerende feil vises som «! Må rettes:» med årsak, usikre felt som «? Kontroller:». «Godkjenn» er utilgjengelig med synlig årsak; «Avvis» er alltid mulig og uten bekreftelse. Valg kan omgjøres. Etter valg blir neste ubehandlede forslag aktivt, med aria-live og fokus på overskriften.
- Under aktiv gjennomgang viser F1 og F2 en indikator i full bredde («Gjennomgang pågår: N av M forslag gjenstår» + «Gå til gjennomgangen»), og «Last opp dokument» er utilgjengelig med forklaring. Hjulet viser bare lagrede aktiviteter.
- F8 viser antall som lagres og forkastes, berørte kalenderår og duplikatpåminnelsen. «Fullfør og lagre» er sperret mens kallet pågår. Etter fullføring velges kalenderår etter en fast regel, og meldingsstripen bekrefter antall og år.
- Forkastingsdialogen har «Fortsett gjennomgangen» som standardvalg med fokus; Esc er det trygge valget. Forkasting sender ingen kall.
- Demo-merket «DEMO-MODUS – forhåndsdefinerte forslag, ingen språkmodell» står fast i toppfeltet (også i F7) med stiplet ramme og uten fargebetydning. Før `/api/status` har svart vises F1 uten merke og uten lastetilstand.

## Cross-Story Dependencies

- Kjede: 3.1 → 3.2 → 3.3a → 3.3b → 3.4 → 3.5 → 3.6 → 3.7b → 3.9. 3.8 krever 3.6, og 3.10 krever 3.8.
- 3.7a krever bare Story 1.2 og må være merget før 3.7b ferdigstilles. 3.3b og 3.7b kan startes mot falske `/api`-svar.
- Fra Epic 1 og 2: modal, meldingsstripe og mekanismen for lagringsutfall (1.5), feltkomponenter med startverdier og feiloppsummering (1.6), toppfeltet i F2 (2.1), `PlanStore` og `shared/` (1.2).
- Story 3.3b har et manuelt kriterium: Sebastian godkjenner eller endrer ordlyden for de overførte meldingene (inkl. de to 403-meldingene), og vedtatt ordlyd arbeides inn i koden.
- Epic 4 erstatter leverandøren som alltid feiler, og eier klientens ventegrense (minst 130 s) og serverens frist. F6-delen av Story 4.2 leveres i egen PR etter 3.3b.
