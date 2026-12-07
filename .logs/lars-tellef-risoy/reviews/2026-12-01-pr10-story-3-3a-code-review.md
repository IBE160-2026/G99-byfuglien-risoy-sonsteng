# Code review – PR #10, Story 3.3a (feat/3-3a-analyse-api → feat/3-2-aktivitetsforslag-og-kildeutdrag)

- **Reviewer:** Lars Tellef Risøy med Claude Code (Opus 5.5). Brukt `bmad-code-review` med fire lag (Blind Hunter, Edge Case Hunter, Verification Gap og Acceptance Auditor), og triagen er gjort i hovedøkten.
- **Dato:** 2026-12-01
- **Gjennomgått:** `origin/feat/3-2-aktivitetsforslag-og-kildeutdrag` (d934035, lik PR #9s head og uendret siden reviewen av PR #9)...`origin/feat/3-3a-analyse-api` (21ab018).
  - Merge-basen er d934035, så diffen viser bare Story 3.3a: 23 filer, +1440/−15.
  - Sju commits: c1f7ee2, faf79d9, bb2f1ff, fd53dcb, 822455b, ea04440 og 21ab018.
  - Basebranchen i PR-en er `feat/3-2-aktivitetsforslag-og-kildeutdrag`, som forventet.
- **Spec og kontrollgrunnlag:**
  - Spec: `_bmad-output/implementation-artifacts/spec-3-3a-analyse-api-med-tydelige-avvisninger.md`
  - Story 3.3a i `epics.md` (l. 1374–1430)
  - `ARCHITECTURE-SPINE.md`: AD-1, AD-8, AD-9, AD-10, AD-12, Feilkoder, Tekstnormalisering og Opplasting
  - Gruppens arbeidsregler i AGENTS.md og CLAUDE.md
  - Reviewene av PR #8 og PR #9 (`reviews/2026-12-01-pr8-…`, `reviews/2026-12-01-pr9-…`), for nedarvede punkter
- **Avvik fra workflowen:**
  - Funnene er ikke skrevet til specen, `deferred-work.md` eller `sprint-status.yaml`, fordi Elias' branch og story-statusen ikke skal endres. Ingen review er registrert i GitHub.
  - Sjekkpunktet i steg 1 (bekreftelse av mål og diff) ble regnet som gitt av oppdraget, som angav PR, base og spec.
  - Valgene i steg 4 legges fram for Lars i stedet for å bli utført.

## Testresultater (isolert worktree `C:\pr10` av 21ab018, Windows 11, Node 24.19.0)

| Kontroll | Resultat |
|---|---|
| `npm ci` | OK, 0 sårbarheter. Advarselen om esbuild-postinstall fantes fra før. |
| `npm test` | 25/25 filer, 337 grønne og 1 todo (338). Todo-en er FR-30 fra 3.2, som venter på testdokumentene. |
| `npm run typecheck` | Ingen feil |
| `npm run build` | OK |
| CI på GitHub | Grønn på Node 24 og 26 |
| Nye avhengigheter | Ingen (`package.json` og lockfila er uendret i diffen) |
| Røyktest av sikkerhetsfunnet D1 | `node --import tsx server/main.ts --demo` på port 3199, kjørt med `curl`. Ingen planfil ble opprettet, og worktreen var ren etterpå. Se D1. |

### Målrettet mutasjonstesting

Testene i `tests/server` og `tests/shared` (328 tester) ble kjørt én gang per mutasjon. Hver fil ble tilbakestilt med `git checkout` etter mutasjonen, og worktreen var ren etterpå.

| # | Mutasjon | Resultat |
|---|---|---|
| M1 | `tellTegn(tekst)` → `tekst.length` i `server/core/analyse.ts:72` | **Overlever** (se P1) |
| M2 | Bytte rekkefølgen på `NO_TEXT` og `TEXT_TOO_LONG` (`analyse.ts:71-72`) | **Overlever** (se P2) |
| M3 | `{ demoMode, forslag }` → `{ demoMode: true, forslag }` (`server/http/analyze.ts:47`) | **Overlever** (se P3) |
| M4 | Fjerne sperresjekken før kroppen leses (`analyze.ts:38`) | Fanget (1 rød) |
| M5 | Fjerne koblingen `AnalysisFailedError` → `ANALYSIS_FAILED` (`error-handler.ts:45`) | Fanget (2 røde) |
| M6 | Fjerne 4xx fra parseren → `UNSUPPORTED_FORMAT` (`analyze.ts:27`) | Fanget (1 rød) |
| M7 | Fjerne størrelsessjekken i kjernen (`analyse.ts:65`) | Fanget (3 røde) |
| M8 | Fjerne `rensTekst` før grensen og leverandøren (`analyse.ts:70`) | Fanget (1 rød) |
| M9 | `'PK'` → `'P'` i formatgjenkjenningen (`analyse.ts:39`) | Fanget (1 rød) |
| M10 | Logge `err.message` i stedet for navn og kode (`error-handler.ts:125`) | Fanget (3 røde) |
| M11 | Melding for `ANALYSIS_FAILED` fra `err.message` i stedet for `shared/` | Fanget (1 rød) |
| M12 | `inflate: false` i `express.raw` (`analyze.ts:14`) | Overlever. Gyldig gzip er ikke testet; se avvist #4. |

8 av 12 mutanter ble fanget. De tre som overlever og har betydning (M1–M3), er testhull, ikke feil i koden. Koden er riktig når man leser den.

## Akseptansekriterier

**Verifisert automatisk nå:**

| AC (epics.md, Story 3.3a) | Status | Bevis |
|---|---|---|
| Fast rekkefølge, og første feil stopper resten (leverandøren kalles ikke) | Verifisert, med ett hull | `tests/server/analyse.test.ts:74-191` med spioner. Hullet er at rekkefølgen `NO_TEXT` før `TEXT_TOO_LONG` ikke er låst (P2). |
| Format ut fra innholdet; PNG kalt `.docx` gir `UNSUPPORTED_FORMAT`; `Content-Type` ignoreres | Verifisert | `analyse.test.ts:61-70, 126-135`, `analyze-http.test.ts:185-208` |
| 10 485 761 byte gir `FILE_TOO_LARGE` uansett innhold, også direkte og med chunked overføring | Verifisert | `analyse.test.ts:108-124`, `analyze-http.test.ts:210-219`. Unntak: mens en analyse pågår, gir kallet `ANALYSIS_BUSY` (presisering 2 i specen, se avvist #1). |
| 100 000 kodepunkter går videre, og 100 001 gir `TEXT_TOO_LONG` | Verifisert for ASCII, med hull | `analyse.test.ts:156-174`, `analyze-http.test.ts:231-238` (eksakt gjennom mammoth). Hullet er at telling i kodepunkter (ikke UTF-16) ikke er låst på godta-siden (P1). |
| `ANALYSIS_BUSY` til kall 2, og kall 1 fullføres uendret; sperren frigjøres også ved feil | Verifisert | `analyse.test.ts:193-260`, `analyze-http.test.ts:255-289` (M4 fanget) |
| Ingenting skrives til disk; planfilen er uendret; ingen dokumenttekst, kildeutdrag eller merknader i loggen | Verifisert, med små hull | `analyse-ingen-skriving.test.ts` (spion på `node:fs` og `node:fs/promises`), `dataTilstand()` i demo-blokken, `HEMMELIGE_BITER` (M10 fanget). Hullene er P4–P6. |
| Demo: `demoMode: true` og forhåndsdefinerte forslag, likt hver gang; tomt svar gir `forslag: []` | Verifisert mot kontrolldokumenter | `analyze-http.test.ts:149-179`, med manifest i en midlertidig mappe |
| Feil som `{ code, message }` med teksten fra `shared/`; faste tekster ordrett; setningen om demo-modus bare for `ANALYSIS_FAILED`/`MODEL_NOT_CONFIGURED` | Verifisert | `tests/shared/feilkoder.test.ts`, `feil()`-hjelperen i `analyze-http.test.ts:45-52` (M11 fanget) |
| Vanlig modus: `MODEL_NOT_CONFIGURED`, ingen nettverkskall, ingen overgang til demo-modus | Verifisert | `analyze-http.test.ts:327-338` (`fetch`-spion), `startup.test.ts` (koblingen i `main.ts` i begge moduser) |
| Skadet .docx gir `DOCUMENT_UNREADABLE`, og serveren tar imot en ny analyse etterpå | Verifisert | `analyze-http.test.ts:221-225` |
| Svært stort dokument gir `FILE_TOO_LARGE`, og serveren tar imot en ny analyse etterpå | Verifisert bare indirekte | Den nye analysen skjer bare fordi neste test bruker samme server (P6) |
| `AnalysisFailedError` → `ANALYSIS_FAILED` med meldingen fra `shared/`, aldri `err.message` (merknad fra PR #9) | Verifisert | `error-handler.ts:45`. Både M5 og M11 fanges. |

**Avhenger fortsatt av Lars' fiktive testdokumenter:**
- *«Gitt demo-modus, når et støttet testdokument analyseres …»* og *«et dokument uten aktiviteter gir `forslag: []`»*: mekanismen er verifisert med kontrolldokumenter i et midlertidig manifest, men det ekte manifestet er tomt. Dette må kjøres på nytt med testdokumentene, sammen med FR-30 og feltstatusen fra 3.2 (PR #9, D1/P2).
- Tekstuttrekket for ekte PDF-er (nullbredde-tegn og myk bindestrek fra pdf.js) påvirker også `NO_TEXT` og tegngrensen (nedarvet, N7).
- Manuelt, ikke en del av denne storyen: Sebastian godkjenner ordlyden merket [FORELØPIG] for `DEMO_UNKNOWN_DOCUMENT`, `ANALYSIS_BUSY` og `MODEL_NOT_CONFIGURED`.

## Funn

Ingen funn er høye. Pipelinen er liten og lesbar, og den følger AD-8 og spinens Feilkoder. Rettingene fra de forrige reviewene er delvis gjort: koblingen til `ANALYSIS_FAILED` og den automatiske testen av at ingenting skrives. Feilkodene og meldingene samsvarer ordrett med AC-en.

### Beslutning (D)

**D1 – Andre nettsider kan sende analysekall til den lokale serveren (middels, nytt i PR #10; arkitekturansvarlig Elias, eventuelt gruppen)**
- **Hvor:**
  - `server/http/analyze.ts:14`: `express.raw({ type: () => true, … })`
  - `server/http/app.ts:43`
  - `server/http/host-check.ts:9-17`: sjekker bare `Host`
- **Hva:** Ruten tar imot alle innholdstyper. En nettside som brukeren har åpen, kan derfor sende en «enkel» CORS-forespørsel til `http://127.0.0.1:3000/api/analyze` (POST med `Content-Type: text/plain`), uten preflight. Nettleseren setter `Host: 127.0.0.1:3000`, så vertssjekken i AD-1 slipper den gjennom. Nettsiden kan ikke lese svaret, men selve kallet blir behandlet.
- **Verifisert i røyktest:**
  - Med `Origin: https://evil.example` og `Content-Type: text/plain` kom kallet til `/api/analyze` helt fram til tekstuttrekket (svaret var 422 `DOCUMENT_UNREADABLE` for en avkortet `PK`-kropp).
  - Det samme kallet mot `/api/activities` ble avvist med 400 `VALIDATION_FAILED`, fordi `express.json` bare leser `application/json`, som utløser preflight.
  - PR #10 er altså det første endepunktet som behandler slike kall.
- **Konsekvens:**
  - I dag er den liten: demo-modus og vanlig modus gjør ingen nettverkskall, og sperren holdes bare kort.
  - Fra Epic 4 kan en fremmed nettside få serveren til å sende tekst til Anthropic med brukerens API-nøkkel (kostnad), og holde sperren slik at brukerens egne analyser får `ANALYSIS_BUSY`.
  - Dette strider mot hensikten i AD-1 («stops other web sites from reaching the local server»).
  - Nyere Chromium-versjoner kan be brukeren om tillatelse før en offentlig side når localhost (Local Network Access). Det er ikke verifisert her, og arkitekturen bør ikke avhenge av det.
- **Alternativer:**
  - **(a) Anbefalt:** Utvid vertssjekken: avvis (403) alle `/api`-kall der en `Origin`-header finnes og ikke er `http://127.0.0.1:PORT` eller `http://localhost:PORT`. Det er én liten middleware som også beskytter senere endepunkter, og den er lett å teste. Den bør føres som en presisering av AD-1 i spinens `.memlog.md` (Elias er arkitekturansvarlig). Mener gruppen at det endrer AD-1, går den via `bmad-correct-course`.
  - **(b)** Krev `Content-Type: application/octet-stream` eller den egne filnavn-headeren på analyseruten. Det tvinger fram preflight, og formatet kan fortsatt avgjøres av innholdet. Det beskytter bare denne ruten, og det må avklares mot presisering 3 i specen («Content-Type ignoreres»).
  - **(c)** Godta risikoen nå og utsett til Story 4.1. Det må da føres eksplisitt i `deferred-work.md`, med krav om at det løses før Anthropic-adapteren kobles inn.
- **Kilde:** hovedøkten (ikke funnet av noen av de fire lagene). Verifisert i røyktest.

### Kan rettes uten beslutning (P), av Elias på hans branch

**P1 – At tegngrensen teller kodepunkter, er ikke låst (lav; AC-grense)**
- **Hvor:** `server/core/analyse.ts:72`; testen `tests/server/analyse.test.ts:156-174`
- **Hva:** M1 overlever. Med `tekst.length` i stedet for `tellTegn(tekst)` er alle tester grønne. Emoji-testen sjekker bare avvisningssiden (100 001 × 👍), som også avvises når man teller UTF-16-enheter. `é`-testen gir like mange UTF-16-enheter som kodepunkter etter NFC.
- **Konsekvens av en regresjon:** gyldig tekst med tegn utenfor BMP (emoji, enkelte symboler) avvises for tidlig, og grensen fra AD-12 og AC-en brytes.
- **Retting:** legg til `'👍'.repeat(MAX_TEXT_CHARS)` → godtas.
- **Kilde:** hovedøkten, verifisert med mutasjon.

**P2 – Rekkefølgen `NO_TEXT` før `TEXT_TOO_LONG` er ikke låst (lav)**
- **Hvor:** `analyse.ts:71-72`; testen `analyse.test.ts:147-154`
- **Hva:** M2 overlever. Tekst med bare hvitt rom over grensen skal gi `NO_TEXT` etter AD-8, men vil gi `TEXT_TOO_LONG` («for stort») hvis linjene byttes om.
- **Retting:** legg til `' '.repeat(MAX_TEXT_CHARS + 1)` i NO_TEXT-testen.
- **Kilde:** Verification Gap, bekreftet med mutasjon.

**P3 – `demoMode: false` i et vellykket svar er aldri testet (lav)**
- **Hvor:** `server/http/analyze.ts:47`
- **Hva:** M3 overlever. Alle 200-svar i testene kommer fra en server i demo-modus. I dag kan det ikke gå galt i produksjon (vanlig modus gir alltid 503), men fra Epic 4 kan et vellykket svar i vanlig modus bli merket som demo uten at noen test fanger det (AD-10: klienten viser demo-merket bare ut fra `demoMode`).
- **Retting:** `start({ analyser: async () => kontrollsvar }, false)` → 200 med `demoMode: false`.
- **Kilde:** Verification Gap, bekreftet med mutasjon.

**P4 – Loggtesten fanger ikke et kodet filnavn (lav)**
- **Hvor:** `tests/server/analyze-http.test.ts:26-29, 151`
- **Hva:** Headeren sendes som `encodeURIComponent('Hemmelig ordre – FIKTIV.docx')`, men `HEMMELIGE_BITER` sjekker bare den dekodede teksten. `Hemmelig%20ordre…FIKTIV.docx` inneholder verken `Hemmelig ordre` eller `FIKTIVT`, så en logget header ville ikke blitt oppdaget.
- **Retting:** legg `encodeURIComponent(FILNAVN)` til i listen.
- **Kilder:** Blind Hunter og Edge Case Hunter.

**P5 – Skrivespionen mangler noen skrivefunksjoner (lav)**
- **Hvor:** `tests/server/analyse-ingen-skriving.test.ts:23-37`
- **Hva:** Disse er ikke pakket inn:
  - `renameSync`, `copyFileSync`, `writeSync`, `truncate`, `cp` og `symlink`
  - `fs.promises.*` når det brukes via `node:fs`
- **Retting:** legg dem til i listen. Dette er en direkte utvidelse av en test som allerede finnes.
- **Kilde:** Edge Case Hunter.

**P6 – NFR-2-delen for `FILE_TOO_LARGE` og planfilen etter enkelte feil er bare testet indirekte (lav)**
- **Hvor:** `analyze-http.test.ts:210-219, 291-307, 340-343`
- **Hva:**
  - AC-en «… `FILE_TOO_LARGE`, kjører videre og kan ta imot en ny analyse» oppfylles bare fordi neste test bruker samme server, så den avhenger av rekkefølgen testene kjører i.
  - Testene for `ANALYSIS_FAILED`, `INTERNAL_ERROR` og vanlig modus sjekker ikke `dataTilstand()`. Skrivespionen dekker `ANALYSIS_FAILED`, men ikke `INTERNAL_ERROR`.
- **Retting:**
  - Send en ny analyse rett etter 413 i samme test.
  - Kall `dataTilstand()` før og etter i de tre testene.
- **Kilde:** Acceptance Auditor.

**P7 – Formatgjenkjenningen er fortsatt duplisert i testene (lav; oppfølging fra PR #9 ikke gjort)**
- **Hvor:** `tests/server/demo-manifest.test.ts:24` og `tests/server/forslag-kjede.test.ts:136`
- **Hva:** `formatFraInnhold` er nå eksportert fra `server/core/analyse.ts:38`, men de to testfilene fra PR #8 og PR #9 har fortsatt hver sin kopi. Det var merknaden til 3.3a i reviewen av PR #9 (avvist #3 der). Endres regelen, kan testene og produksjonskoden gi forskjellig format.
- **Retting:** importer funksjonen fra `server/core/analyse`.
- **Kilde:** hovedøkten.

**P8 – Kommentaren om at kroppen ikke leses er unøyaktig (lav, kosmetisk)**
- **Hvor:** `server/http/analyze.ts:4-5`
- **Hva:** Når serveren svarer 409 før kroppen er lest, leser og forkaster Node resten av kroppen (`req._dump()`). Det som spares, er buffring i minnet, ikke lesing.
- **Retting:** juster kommentaren. Specens Design Notes sier det samme, men specen endres ikke under review.
- **Kilde:** Edge Case Hunter.

**P9 – KI-loggen viser ikke om et menneske godkjente specen, og prompten bak PR-en mangler (middels, prosess; samme mønster som P4 i PR #8 og PR #9)**
- **Hvor:**
  - `docs/ki-logg/2026-12-01-story-3-3a-analyse-api.md:26, 38, 47, 51`
  - Specens Design Notes («Geitens rekkefølge»)
  - PR-teksten («Presiseringer (godkjent av Elias 2026-12-01)»)
- **Hva:**
  - **Godkjenningen er uklar.** KI-loggen sier at sjekkpunktet for godkjenning av specen i `bmad-build` «ble tolket som gitt gjennom promptens beskjed om å implementere (godkjent av Geiten)». PR-teksten sier at presiseringene 1–7 er godkjent av Elias. Det står ikke om og når et menneske godkjente specen før implementeringen, og heller ikke om det gjelder HTTP-statusene (409/413/415/422/502/503). De binder Story 3.3b og Epic 4.
  - **Prompten bak PR-en mangler.** Den gjengitte prompten sier «Stopp før du pusher eller oppretter PR». PR #10 ble likevel opprettet («Requested by Geiten»), og prompten bak det er ikke gjengitt.
  - **Kallenavn.** «Geiten» brukes i stedet for navnet til et gruppemedlem.
  - **Ufullstendig [FORELØPIG]-liste.** Listen i linje 38 nevner ikke `MODEL_NOT_CONFIGURED`.
- **Retting (Elias, i KI-loggen og ikke i specen):** dokumenter det faktiske hendelsesforløpet, i tråd med Lars' beslutning om P4 i PR #9. Godkjenninger skal ikke konstrueres i ettertid.
- **Kilder:** Blind Hunter, Acceptance Auditor og hovedøkten.

### Utsatt (W): reelt, men ikke noe PR #10 skal rette

**W1 – Sperren kan holdes ubegrenset av et uttrekk som henger (middels, ikke verifisert)**
- **Hvor:**
  - `server/core/analyse.ts:70, 81-88`
  - `server/core/ports.ts:16`: `TextExtractor.trekkUt` tar ikke noe `AbortSignal`
- **Hva:** Et PDF- eller .docx-dokument som får pdf.js eller mammoth til å henge eller bruke svært lang tid, holder `opptatt = true`. Alle senere kall får `ANALYSIS_BUSY` til serveren startes på nytt.
  - Det eksisterende punktet i `deferred-work.md` (zip-bombe) gjelder minne og tid, men sier ikke at fristen på 120 s i Epic 4 bare er planlagt sendt til leverandøren.
  - Uttrekket stoppes derfor ikke av fristen med dagens port.
- **Hva som avgjør det:** konstruer et dokument med svært lang uttrekkstid, og mål. Story 4.3 må sørge for at fristen også dekker uttrekket, eller at sperren ikke avhenger av at uttrekket blir ferdig.
- **Kilde:** Blind Hunter.

**W2 – Meldingen for `DEMO_UNKNOWN_DOCUMENT` viser til en README som ikke beskriver testdokumentene (lav–middels)**
- **Hvor:** `shared/feilkoder.ts:72` og `README.md:73`
- **Hva:** Meldingen sier «Velg et av testdokumentene som er beskrevet i README.» README har bare én mappelinje om `testdata/`. Ordlyden er [FORELØPIG].
- **Hvem:** tas med når Sebastian godkjenner ordlyden. README-teksten hører til Story 3.9 og Lars' testdokumenter. Triage #11 i specen avviste punktet som «false». Det stemmer ikke for dagens README.
- **Kilder:** Blind Hunter og Acceptance Auditor.

### Nedarvet (N), ikke nye funn i PR #10

- **N1 – Stablet på PR #9 og PR #8:**
  - Begge har `CHANGES_REQUESTED`.
  - PR #9s head er uendret (d934035), så rettingene P1–P4 der er ikke gjort ennå.
  - PR #10 kan ikke merges før PR #8 og PR #9 er merget og branchen er synkronisert mot `main`.
- **N2 – `status: 'done'` i specen mens AC-er venter på testdokumentene:** samme forhold som D1 i PR #8 og N2 i PR #9. Storyen er ikke ferdig før AC-ene for ekte demo-dokumenter er verifisert.
- **N3 – Meldingene for `STORE_*` (og `VALIDATION_FAILED`, `NOT_FOUND` og `INTERNAL_ERROR`) ligger fortsatt i `server/http/error-handler.ts`, ikke i `shared/`:**
  - Dette avviker fra spinens Feilkoder («Hver kode har én melding i `shared/`»). Merknaden var sendt til eieren av 3.3a, men PR #10 flyttet bare analysekodene. Feilen er ikke ny i PR #10.
  - **Nytt i PR #10:** ruten kan nå gi `INTERNAL_ERROR`, for eksempel når demo-manifestet mangler. Den meldingen sier ikke «Planen er uendret», og Story 3.3b må vise den.
  - Bør løses samlet før 3.3b, eventuelt via `bmad-correct-course` hvis det endrer meldingen.
- **N4 – Nettverk i tekstuttrekket (oppfølging fra PR #8):**
  - **Delvis fulgt opp:** `fetch`-spionen i vanlig modus (`analyze-http.test.ts:327-338`) dekker uttrekk av .docx.
  - **Gjenstår:**
    - PDF-stien er ikke kjørt med `fetch`-spion.
    - Spionen fanger heller ikke `http`/`net`.
  - **Vurdering:** lav. Kodelesingen i reviewen av PR #8 fant ingen nettverksbruk i unpdf når dokumentet gis som bytes.
- **N5 – Midlertidige filer (oppfølging fra PR #8):**
  - **Fulgt opp:** serverkoden testes nå automatisk med skrivespionen (`analyse-ingen-skriving.test.ts`).
  - **Gjenstår:** mammoth og unpdf sin egen filbruk dekkes ikke. Det står i testens toppkommentar, og begge får bare buffere.
  - **Vurdering:** godtatt ved kodelesing i PR #8.
- **N6 – `AnalysisFailedError` → `ANALYSIS_FAILED` (N5 fra PR #9):** **lukket.** Den er koblet med meldingen fra `shared/`, og mutasjonene M5 og M11 fanges.
- **N7 – Nullbredde-tegn og myk bindestrek fra pdf.js (N3 i PR #9, `deferred-work.md` fra 3.1):** påvirker nå også `NO_TEXT`. En tekst med bare nullbredde-tegn passerer, slik triage #16 i specen sier. Endring krever `bmad-correct-course`.

### Avviste funn (14) med begrunnelse

1. **Sperren før størrelsen er et avvik som ikke er ført** (Blind Hunter): **usant.**
   - Det står i specens Design Notes og som presisering 2 i PR-en.
   - Det er gjort av story-eieren, som også er arkitekturansvarlig, og er dermed en presisering etter gruppens regler.
   - De to AC-ene («`FILE_TOO_LARGE` uavhengig av innhold» og «`ANALYSIS_BUSY` mens analysen pågår») kolliderer når begge gjelder, og specen løser det eksplisitt.
   - At godkjenningen er uklar, er tatt i P9. At specen tilskriver rekkefølgen AD-8, kan bare rettes ved å endre specen.
2. **Express sin «for stor kropp» gjøres om i ruten, ikke i den globale feilhåndtereren** (Blind Hunter og Acceptance Auditor): **lav, ingen skade.**
   - Svaret lages fortsatt av den globale feilhåndtereren, og resultatet er det epics-notatet ber om.
   - Rettingen ville endret `epics.md`.
3. **Alle andre 4xx-feil fra parseren blir `UNSUPPORTED_FORMAT`** (`request.aborted`, `request.size.invalid`; alle fire lag): **lav.**
   - En klient som har avbrutt, ser aldri svaret.
   - Feil `Content-Length` lages ikke av nettlesere eller av `fetch` i 3.3b.
   - Rettingen ville lagt til flere grener.
4. **Gyldig gzip pakkes ut og analyseres** (`inflate: true`; Blind Hunter, Acceptance Auditor og M12): **ingen skade vist.**
   - I body-parser (`read.js`) gjelder grensen kroppen etter utpakking (`getBody(stream, { limit })` på den utpakkede strømmen), så gzip gir ingen vei forbi 10 MiB.
   - Formatet avgjøres fortsatt av de utpakkede bytene.
   - `inflate: false` er én linje og kan vurderes, men ingen skade er vist.
5. **ZIP-filer som ikke er .docx, kan gi `INTERNAL_ERROR`** (Blind Hunter): **usant.** `server/adapters/tekstuttrekk/index.ts:26-31` gjør alle feil fra mammoth og unpdf om til `DocumentUnreadableError`, som gir `DOCUMENT_UNREADABLE`.
6. **Hullet i skrivetesten for mammoth og unpdf er ikke ført** (Blind Hunter): **lav.** Det står i testens toppkommentar, og begge bibliotekene får bare buffere (verifisert i PR #8, N5). Ordlyden «alt verifiseres automatisk» i KI-loggen kan strammes inn sammen med P9.
7. **KI-loggen er committet med «Kontrollert av: åpen»** (Blind Hunter): **usant som regelbrudd.** AGENTS.md sier at KI-loggen kontrolleres som del av PR-reviewen, og PR #8 og PR #9 har fulgt samme praksis. De andre delene av funnet står i P9.
8. **Metadata i specen** (`status: 'done'`, `review_loop_iteration: 0`, Code Map nevner `kontrolldokumenter.ts` og `rawRequest`; Blind Hunter): rettingen ville endret specen under review. Statusdelen er N2.
9. **Kall 2 kan ta sperren før kall 1 hvis kall 1 laster opp en stor fil** (Acceptance Auditor): **lav.**
   - Det krever to opplastinger samtidig, altså to faner. Modalen i 3.3b tillater én.
   - Rettingen ville krevd at ruten også holder en reservasjon.
   - Merknad: triage #7 i specen sier at «utfallet er fortsatt riktig». Det stemmer ikke når kallene kommer i denne rekkefølgen.
10. **`rawRequest` kan henge hvis forbindelsen brytes** (Edge Case Hunter): **lav.** Vitest-timeouten feiler testen.
11. **En blokkert leverandør kan få testserien til å henge hvis en assert feiler før `slipp()`** (Edge Case Hunter): **lav.** Det gjelder bare en test som allerede feiler, og hook-timeouten avslutter den.
12. **`vi.restoreAllMocks()` kjører ikke hvis `expect` feiler i `afterEach`** (Edge Case Hunter): **lav,** bare testhygiene.
13. **Porten i `startup.test.ts` blir `NaN` hvis utskriften endres** (Edge Case Hunter): **lav,** gjelder bare feilmeldingen ved en testfeil.
14. **En uendelig chunked opplasting utsetter 413** (Edge Case Hunter): **lav.**
    - Dette er standardoppførselen i Express og body-parser (`dump(req)` før `next`) på en lokal server.
    - Rettingen ville krevd egen håndtering av socketen.

## Anbefaling for PR #10

**Endringer kreves før godkjenning (Request changes), ikke avvisning.**
- Koden i `server/core/analyse.ts`, `server/http/analyze.ts` og `shared/feilkoder.ts` er korrekt og følger AD-8, AD-10, AD-12 og spinens Feilkoder.
- Alle AC-er som kan testes uten dokumentene, er verifisert. 8 av 12 mutanter fanges, og det finnes ingen høye funn.
- Før Approve:
  - D1 avgjøres. Anbefalt er en `Origin`-sjekk som presisering av AD-1, og den bør gjøres før Epic 4 og helst i 3.3a.
  - Elias retter P1–P9.
  - PR #8 og PR #9 er merget, og branchen er synkronisert (N1).
  - AC-ene for ekte demo-dokumenter er kjørt mot Lars' testdokumenter (N2).
  - Sebastian har godkjent ordlyden [FORELØPIG], og W2 er tatt med i den godkjenningen.
- **Før Story 3.3b:** avklar N3 (meldinger i `shared/` for `INTERNAL_ERROR` og `STORE_*`).

## Forslag til GitHub-review (Request changes), registreres av Lars etter godkjenning

```markdown
**Request changes – Story 3.3a**

Takk, Elias. Pipelinen i `server/core/analyse.ts` er liten og lesbar og følger AD-8: grensene stemmer på byten og på tegnet, sperren frigjøres i `finally`, og feilene har formen `{ code, message }` med teksten fra `shared/` (også `ANALYSIS_FAILED`, som vi ba om i PR #9). I en isolert kopi (Windows, Node 24) har jeg kjørt `npm ci`, `npm test` (337 grønne, 1 todo), `npm run typecheck` og `npm run build`. Alt er grønt, og CI er grønn. Jeg kjørte også 12 målrettede mutasjoner, og 8 ble fanget av testene.

**Verifisert nå:** rekkefølgen og at første feil stopper resten, formatet ut fra innholdet, 10 485 760/10 485 761 byte, 100 000/100 001 tegn, `ANALYSIS_BUSY` og frigjort sperre, ingen skriving til disk og ingen dokumenttekst i loggen, meldingstekstene, `MODEL_NOT_CONFIGURED` uten nettverk, og skadet .docx etterfulgt av en ny analyse.

**Venter på mine testdokumenter:** demo-AC-ene med ekte dokumenter (kjent dokument og dokument uten aktiviteter), sammen med FR-30 og feltstatusen fra 3.2.

### Må avklares
1. **Analysekall fra andre nettsider.** `/api/analyze` tar imot alle innholdstyper, så en fremmed nettside kan sende en enkel POST (`text/plain`) uten preflight. Vertssjekken slipper den gjennom fordi `Host` er `127.0.0.1:3000`. Jeg har prøvd det med `Origin: https://evil.example`, og kallet nådde tekstuttrekket. `/api/activities` avviser det samme kallet. I dag er konsekvensen liten, men fra Epic 4 kan det bruke API-nøkkelen og holde sperren. Mitt forslag er å avvise `/api`-kall med en `Origin` som ikke er `http://127.0.0.1:PORT` eller `http://localhost:PORT`, som en presisering av AD-1 i memloggen. Du er arkitekturansvarlig, så hva mener du?

### Før merge
2. **Testhull som mutasjonene viste** (koden er riktig):
   - `'👍'.repeat(MAX_TEXT_CHARS)` skal godtas. Med `tekst.length` i stedet for `tellTegn` er alle testene grønne i dag.
   - `' '.repeat(MAX_TEXT_CHARS + 1)` skal gi `NO_TEXT`. Bytter man om linjene 71 og 72 i `analyse.ts`, er alt fortsatt grønt.
   - Et 200-svar i vanlig modus med falsk leverandør skal ha `demoMode: false`. En hardkodet `true` er grønn i dag.
3. **Logg og disk:**
   - Ta med `encodeURIComponent(FILNAVN)` i `HEMMELIGE_BITER`.
   - Legg `renameSync`, `copyFileSync`, `writeSync`, `truncate`, `cp`, `symlink` og `fs.promises` til i skrivespionen.
   - Send en ny analyse rett etter 413 i samme test, og sjekk planfilen også etter `ANALYSIS_FAILED`, `INTERNAL_ERROR` og i vanlig modus.
4. `demo-manifest.test.ts` og `forslag-kjede.test.ts` bør importere `formatFraInnhold` fra `server/core/analyse` i stedet for å ha egne kopier (merknad fra PR #9).
5. Kommentaren i `analyze.ts:4-5`: Node leser og forkaster fortsatt kroppen etter 409. Det som spares, er buffringen.
6. **KI-logg (samme som i PR #8 og PR #9):**
   - Beskriv om og når du godkjente specen og presiseringene, særlig HTTP-statusene, som binder 3.3b og Epic 4. Loggen sier «tolket som gitt», mens PR-teksten sier «godkjent av Elias».
   - Gjengi prompten bak push og PR.
   - Bruk navnet ditt i stedet for «Geiten».
   - Ta med `MODEL_NOT_CONFIGURED` i listen over [FORELØPIG].
7. **Status:** storyen er ikke ferdig før demo-AC-ene er kjørt med testdokumentene. PR-en merges etter PR #8 og PR #9.

### Til senere stories
- 4.3: `TextExtractor` har ikke noe `AbortSignal`, så et uttrekk som henger, holder sperren. Fristen på 120 s må også dekke uttrekket.
- 3.3b/3.9: meldingen for `DEMO_UNKNOWN_DOCUMENT` viser til README, men README beskriver ikke testdokumentene ennå (ta det med når Sebastian godkjenner ordlyden). Meldingene for `INTERNAL_ERROR` og `STORE_*` ligger fortsatt ikke i `shared/`.
```

---

## Avslutning – ChatGPT-kontroll og registrert review (skrevet 2026-12-02)

Rapporten over er versjon 1 fra 2026-12-01 og er bevart uendret. Dette tillegget er skrevet 2026-12-02, fordi arbeidsøkten 2026-12-01 ble stoppet av en bruksgrense før den var avsluttet. Kontrollen 2026-12-02 (Git-status, PR-status og registrert reviewtekst) støtter bare avslutningen av arbeidet. Den er ikke en ny uavhengig code review.

**ChatGPT-kontroll:** Lars bekrefter at ChatGPT kvalitetssikret reviewen 2026-12-01. Vurderingen er ikke gjengitt her.

**Registrert i GitHub av Lars (PR #10, `reviewDecision: CHANGES_REQUESTED`, 2026-12-01T20:13:44Z, commit 21ab018):**
- **1 Sikkerhet og AD-1** (D1): anbefaler en Origin-sjekk for API-et før PR #10 merges, med presisering mot AD-1. Konkret løsning avklares med Elias, så D1 er fortsatt åpen.
- **2 Testdekning** (P1–P6).
- **3 Kodekvalitet** (P7 og P8).
- **4 Dokumentasjon og prosess** (P9).
- **5 Oppfølging i senere stories** (W1, W2 og N3).
- PR #10 holdes åpen til PR #8 og #9 er merget, rettingene er gjort og de resterende AC-ene er verifisert mot testdokumentene. Lars har ansvaret for testdokumentene.

**Avvik mellom utkastet over og den registrerte teksten** (den registrerte er omskrevet):
- Origin-sjekken er formulert som en anbefaling før merge. Utkastet stilte den som spørsmål under «Må avklares».
- Fristen for tekstuttrekk som henger (W1), er lagt til Story 4.2. Utkastet og W1 sier Story 4.3. Story 4.2 er storyen om tidsgrensen (`epics.md`: «Story 4.2: Tidsgrense, nytt forsøk og feilmeldinger ved analyse»).
- Et punkt om å oppdatere story-status, slik at den gjenspeiler faktisk fremdrift, er lagt til. Etter gruppens regler settes statusen av workflowene, ikke for hånd.

**Kontrollert 2026-12-02:** PR #10 har fortsatt head 21ab018 og `CHANGES_REQUESTED`. Ingen rettinger er gjort, og storyen er ikke ferdig.
