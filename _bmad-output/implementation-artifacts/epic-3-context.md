# Epic 3 Context: Fra ordre til plan i demo-modus

<!-- Compiled from planning artifacts. Edit freely. Regenerate with compile-epic-context if planning docs change. -->

## Goal

Troppssjefen skal kunne laste opp et fiktivt testdokument (.docx eller tekstbasert PDF), få aktivitetsforslag med feltstatus og verifiserte kildeutdrag, kontrollere, redigere, godkjenne eller avvise hvert forslag for seg, og så enten fullføre med atomisk lagring eller forkaste hele gjennomgangen. Hele kjerneflyten skal fungere i demo-modus uten API-nøkkel og uten språkmodell, slik at en sensor kan kjøre den fra en ren klone. Epicen bygger på Epic 1 (skjelett, `shared/`, `PlanStore`, F4-skjema, modal) og Epic 2 (F2, toppfelt). Epic 4 bytter senere bare ut leverandøren bak `AnalysisProvider`.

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

- Ett dokument om gangen. Skannet PDF, bilde og andre formater avvises med tydelig melding, uten forslag, og planen er uendret. Ny analyse er sperret mens en gjennomgang er aktiv.
- Dokument, dokumenttekst og kildeutdrag lagres aldri, verken på disk, i logg eller i nettleserlagring. Godkjente merknader lagres.
- Feltstatus er deterministisk: tomt felt eller bare mellomrom gir *manglende*. Kategori utenfor listen gir *manglende* (aldri *ugyldig*). Ugyldig kalenderdato eller brudd på datoregelen gir *ugyldig*. *Usikker* beholdes bare når `valider()` godtar verdien. Merknad over 5 000 kodepunkter er *ugyldig* og forkortes aldri.
- Kildeutdrag verifiseres hver for seg ved ren strengsammenligning (delstreng etter `sammenligningsnokkel`), uten KI eller semantikk. Resultatet er *verifisert* eller *ikke verifisert*. Manglende eller ikke verifiserte utdrag blokkerer ikke godkjenning.
- Godkjenning er individuell og blokkeres bare av *manglende*/*ugyldig*. Den kan omgjøres og endrer ikke planen alene. Det finnes ingen «godkjenn alle». Ingen KI-aktivitet kommer inn i planen uten godkjenning og fullføring.
- Fullføring krever at alle forslag er behandlet og at ingen godkjente forslag har blokkerende feil. Lagringen er atomisk: alt eller ingenting. Ved feil forblir gjennomgangen aktiv med valgene. Den går tapt ved omlasting.
- Demo-modus er tydelig merket, deterministisk, gjør ingen nettverkskall og leser ingen nøkkel. Ukjent dokument gir melding og ingen forslag. Finner analysen ingen aktiviteter, er det et vellykket resultat med melding.
- Feilmeldinger er på norsk og sier hva som er galt og hva brukeren kan gjøre, aldri bare en teknisk kode. Bare `ANALYSIS_TIMEOUT`, `ANALYSIS_FAILED` og `MODEL_NOT_CONFIGURED` har setningen om demo-modus.
- Bare fiktive testdokumenter, merket både i filnavnet (`…_FIKTIV.docx/.pdf`) og i teksten. Fra en ren klone skal en person utenfor gruppen kunne kjøre kjerneflyten i demo-modus bare ved å følge README.
- Grunnleggende tilgjengelighet: kjerneflyten kan brukes med bare tastatur, fokus er synlig, kontrast følger WCAG 2.1 1.4.3, og status og kategori er forståelige i gråtoner. Appen er laget for PC og projektor.
- Automatiske tester kjører uten nøkkel og nett. Kriterier som kan testes automatisk, får testen skrevet først. Manuelle kontroller noteres med hvem som gjorde dem og resultatet.

## Technical Decisions

- **Pipeline for `POST /api/analyze` (fast rekkefølge):** filstørrelse (`FILE_TOO_LARGE`, 10 MiB) → format ut fra magiske byte `PK`/`%PDF` (`UNSUPPORTED_FORMAT`, filnavnet ignoreres) → `TextExtractor` (`DOCUMENT_UNREADABLE`) → `rensTekst` → tom tekst (`NO_TEXT`) → `MAX_TEXT_CHARS` 100 000 (`TEXT_TOO_LONG`) → `AnalysisProvider` → strukturkontroll → FR-17-behandling → FR-28-verifisering mot *samme* rensede tekst → `{ demoMode, forslag }`. Et steg som feiler, stopper resten. Alt skjer i minnet. Én analyse om gangen (`ANALYSIS_BUSY`), og sperren frigjøres i `finally`.
- **To zod-skjemaer:** `RaattForslag` (adapterutdata: verdi + KI-status `ok`/`usikker`/`manglende`, kildeutdrag som strenger; bare struktur) og `Aktivitetsforslag` (API-utdata; bare kjernen lager det; felt med `verdi` + `status`, `kildeutdrag: { tekst, status }[]`, midlertidig løpenummer-id). Strukturfeil eller kuttet svar gir `ANALYSIS_FAILED`. Gyldig tom liste er et vellykket resultat.
- **Porter og adaptere:** `AnalysisProvider` (renset tekst + `AbortSignal` → `Promise<unknown>`, ubetrodd til kjernen har strukturkontrollert svaret mot `RaattSvar` (AD-8, AD-16); formen skal være `RaattForslag[]`) og `TextExtractor` (bytes + format → tekst; mammoth/unpdf, ingen midlertidige filer) ligger i `server/core/ports.ts`. Bare `server/main.ts` kobler adaptere. I vanlig modus kobles i Epic 3 en leverandør som alltid gir `MODEL_NOT_CONFIGURED`.
- **Demo-modus:** slås på med `--demo` eller `DEMO_MODE=true|1` og er fast for prosessen. Den skrives i terminalen og blir aldri slått på automatisk. `GET /api/status` og hvert analysesvar har `demoMode`, og klienten gjetter aldri modus. `npm run demo` laster ikke `.env`.
- **Gjenkjenning av testdokumenter:** SHA-256 av `sammenligningsnokkel(tekst)` slås opp i `testdata/demo/manifest.json`. Demo-svar (`testdata/demo/`, kan ha bevisste *ugyldig*-kanttilfeller) holdes adskilt fra eval-fasiten (`testdata/eval/`, som demo aldri leser). `npm test` sjekker hashene og at alle kildeutdrag i demo-svarene verifiseres.
- **Tekstnormalisering i `shared/`:** `rensTekst` gjør NFC og CRLF/CR → `\n`. `sammenligningsnokkel` er `rensTekst` pluss alt hvitt rom (også U+00A0) slått sammen til ett mellomrom og trimmet, uten endring av store/små bokstaver eller tegnsetting. `tellTegn` teller kodepunkter i `rensTekst(t)`.
- **Validering:** `valider()` i `shared/` er eneste kilde til *manglende*/*ugyldig* på klient og server. F7 har ingen egne regler og gjenbruker F4-feltkomponentene og feiloppsummeringen.
- **Gjennomgangstilstand:** lever bare i klientens tilstand på øverste nivå i `App`, uten router som nullstiller den og uten localStorage, sessionStorage eller IndexedDB. Per forslag holdes verdier, KI-status per felt med flagget «endret av bruker» og behandlingsstatus (`ubehandlet`/`godkjent`/`avvist`). Problemmerker og teller avledes fra tilstanden.
- **Fullføring:** `POST /api/review/commit` tar `{ aktiviteter: AktivitetInput[] }` som strengt objekt, så ukjente felt gir `VALIDATION_FAILED`. Ett ugyldig element avviser hele kallet med `details` (indeks + felt). Lagringen er én `PlanStore`-køoperasjon og én skriving (midlertidig fil + rename), med ny UUID per aktivitet. Lagret form har nøyaktig sju felt og ingen KI-opprinnelse. `STORE_WRITE_FAILED` brukes bare når planfilen er uendret. Klienten sender aldri et kall med null godkjente forslag, og knappen er sperret mens kallet pågår.
- **Ukjent lagringsutfall:** ved nettverksfeil eller `INTERNAL_ERROR` gjentas kallet ikke automatisk. Klienten henter planen på nytt og sammenligner den med planen fra før kallet (*lagret* / *ikke funnet* / *uavklart*, telt som multisett) via den felles modulen for lagringsutfall fra Story 1.5. Bare bekreftede feilkoder betyr at ingenting er lagret.
- **Sikkerhet:** alt innhold fra dokumenter og modellsvar rendres som tekst i React. Ingen `dangerouslySetInnerHTML`; en test i `client/` håndhever det. Filnavnet sendes `encodeURIComponent`-kodet i en egen header og brukes bare til visning.
- **Feilformat og meldinger:** feil har alltid formen `{ code, message, details? }`. Meldingstekstene ligger i feilkodemodulen i `shared/`, og klienten bruker samme tekst ved filvalg.
- **Tester:** `shared/` og `server/` testes i Vitest-miljøet `node` med falske adaptere og `DATA_FILE` i en midlertidig mappe. F6–F8 komponenttestes med Testing Library + jsdom mot falske `/api`-svar.

## UX & Interaction Patterns

- **F6 (modal):** fast påminnelse om fiktive dokumenter og om at dokumentet ikke lagres. «Velg fil» får fokus, og det finnes ingen dra-og-slipp. «Analyser dokumentet» er utilgjengelig med synlig årsak til en fil er valgt. For stor fil avvises straks ved filvalg. Under analysen vises en ubestemt fremdriftsindikator og «Analyserer «filnavn» …» i aria-live. Modalen kan da ikke lukkes, og Esc gjør ingenting. Ved feil blir dialogen stående med «Prøv igjen»/«Lukk», og «Lukk» gir fokus til «Last opp dokument».
- **F7:** tre soner, nemlig forslagsoversikt (ett tabulatorstopp med piltaster; kan skjules, og valget huskes), aktivt forslag («Aktivt forslag N av M») og kildeutdrag. Telleren «Godkjent · Avvist · Ubehandlet» er alltid synlig. Problemmerkene vises hver for seg: «! N må rettes», «? Usikker», «Kilde ikke verifisert» og «Ingen kilde». Det finnes ingen sortering eller filtrering.
- **Feltstatus** vises direkte under feltet: «! Må rettes:» med 4 px heltrukken ramme (blokkerer) og «? Kontroller:» med 1 px stiplet ramme (blokkerer ikke). Datoer vises som `dd.mm.åååå`, og kategori som «Ø – Øvelser og oppdrag».
- **Kildeutdragskort:** ett kort per utdrag, med fast ordlyd for «Verifisert …» og «Ikke verifisert …», og «Mangler» når forslaget ikke har utdrag. Ordene «korrekt» og «bekreftet» brukes aldri.
- **Godkjenn/Avvis:** «Godkjenn» er utilgjengelig med en årsak som lister felt. «Avvis» er alltid tilgjengelig og trenger ingen bekreftelse. Etter et valg kommer tilbakemelding i aria-live, appen går automatisk videre til neste ubehandlede forslag, og fokus går til overskriften.
- **Gjennomgangsindikator** i F1/F2: «Gjennomgang pågår: N av M forslag gjenstår» + «Gå til gjennomgangen». Den kan ikke lukkes. «Last opp dokument» er synlig, men utilgjengelig med forklaring. Tabulatorrekkefølgen er toppfelt → indikator → hovedinnhold.
- **F8 og fullføring:** viser antall som lagres/forkastes, berørte kalenderår og påminnelse om duplikater. Etter fullføring velges kalenderåret i F1 etter firedelt kalenderårregel, og meldingsstripen viser «N aktiviteter er lagret. De gjelder ‹år›.».
- **Forkasting:** dialog der «Fortsett gjennomgangen» er trygt standardvalg (først/venstre, har fokus, og Esc velger det). Deretter vises F1 i samme år med «Gjennomgangen er forkastet. Ingen aktiviteter ble lagret.».
- **Demo-merke** fast i toppfeltet på alle flater: «DEMO-MODUS – forhåndsdefinerte forslag, ingen språkmodell» som tekst med stiplet ramme.
- Oransje brukes bare til tastaturfokus. Deaktiverte kontroller har synlig årsak som er knyttet til kontrollen for skjermleser. Tekst merket [FORELØPIG] brukes som foreløpig ordlyd.

## Cross-Story Dependencies

- Rekkefølge: 3.1 → 3.2 → 3.3a → 3.3b → 3.4 → 3.5 → 3.6 → 3.7b / 3.8 → 3.9 / 3.10. Story 3.7a avhenger bare av 1.2 og kan bygges parallelt.
- Story 3.3b og 3.7b kan startes mot falske `/api`-svar i formen fra `shared/api.ts`, men ferdigstilles først når henholdsvis 3.3a og 3.7a er merget.
- Fra tidligere epics: `valider()`, `PlanStore` og `AktivitetInput` (1.2), modal og F4-feltkomponenter med startverdier (1.5, 1.6), modulen for lagringsutfall (1.5), årshjul og kalenderår (1.3) og toppfeltet i F2 (2.1).
- Story 3.10 sin sjekkliste kan skrives tidlig, men gjennomføringen krever 3.8. README for 3.9 kan skrives som utkast før 3.7b.
- Testdokumentene i 3.1 lages av Lars (eier av testplanen). For å starte trengs minst én .docx og én tekstbasert PDF med aktiviteter, en skannet PDF og en dekningsmatrise.
- Epic 4 bytter ut leverandøren bak `AnalysisProvider` og legger til frist og klientens ventegrense (120/130 s). Det hører ikke hjemme i Epic 3.
