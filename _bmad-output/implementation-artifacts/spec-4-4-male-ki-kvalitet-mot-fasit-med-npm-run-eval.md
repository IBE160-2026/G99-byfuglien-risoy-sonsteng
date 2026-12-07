---
title: 'Story 4.4: Måle KI-kvalitet mot fasit med `npm run eval`'
type: 'feature'
created: '2026-12-06'
status: 'in-progress'
route: 'dispatch'
review_loop_iteration: 0
baseline_commit: '8da8566fb7bd3bed247c4489fee5ac601681d2af'
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-4-context.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Gruppen kan ikke måle hvor godt en modell trekker aktiviteter ut av de fiktive testdokumentene, og kan dermed ikke velge modell (SM-3) på et etterprøvbart grunnlag.

**Approach:** `npm run eval` kjører `scripts/eval.ts`: hvert dokument med fasit i `testdata/eval/` analyseres `--runs` ganger gjennom samme pipeline som `POST /api/analyze`, sammenlignes med fasiten, og resultatet skrives som rapport (Markdown + JSON) i `eval-rapporter/`. All sammenligning er rene funksjoner i `scripts/eval/`, testet i `npm test` med konstruerte resultater. Akseptansekriteriene i Story 4.4 i `epics.md` gjelder, presisert av testplan v1.2 §3 og §7 (PR #18).

## Boundaries & Constraints

**Always:** Skriptet bruker `createAnalyse` med tekstuttrekket og Anthropic-adapteren, så uttrekk, `rensTekst`, frist, nytt forsøk, strukturkontroll, FR-17 og FR-28 er de samme som i API-et. Beslutning (Elias 2026-12-06): `scripts/eval.ts` bygger `createAnalyse` selv og er et dokumentert unntak fra «bare `server/main.ts` kobler porter til adaptere»; `server/main.ts` endres ikke, og en test viser at pipelinen er `createAnalyse`. Kjøringene går etter hverandre (AD-8). Rekkefølge: kontroller `ANTHROPIC_API_KEY` og `ANTHROPIC_MODEL` (mangler en: norsk melding, kode 1, ingen kall), deretter kontroll av alle fasitfiler, deretter «N analyser skal kjøres», deretter kjøringene. Ingen standardmodell. Skriptet bruker aldri demo-adapteren og leser aldri `testdata/demo/`. Bare eval leser `testdata/eval/`; skriptet skriver aldri dit.
Fasiten er Lars' godkjente JSON-format (formatversjon 1, beslutningsgrunnlag §4) med to påkrevde, adskilte hasher (beslutning Elias 2026-12-06, krever at Lars justerer utkastet): `dokument.filhash` (SHA-256 av filen) og `dokument.teksthash` (SHA-256 av `sammenligningsnokkel(rensTekst(tekst))`, som AD-11; erstatter `sha256` i Lars' utkast). Skriptet avviser med norsk melding som nevner fil og aktivitet: feil teksthash, anker som ikke finnes ordrett eller ikke er entydig, kategori utenfor listen, `manglende` med verdi, `ugyldig` i fasiten. Matching og feltvurdering følger Design Notes: deterministisk, uavhengig av forslagenes rekkefølge, aldri uskarp tekstsammenligning, tvetydige treff skjules ikke. Falsk sikkerhet vises først.
Feilede kjøringer (`ANALYSIS_TIMEOUT`, `ANALYSIS_FAILED`) får egen rad med kode og tid, telles som feilet og ikke som «0 funnet». Kvalitetstall regnes over vellykkede kjøringer og oppgis med «n av N». En gyldig tom liste er vellykket. Tid og tokens fra feilede kjøringer teller med der de er kjent.
Rapporten har modell, `effort`, `max_tokens`, KI-instruksjonsversjon, dato, `--runs`, dokumentliste og fasitens SHA-256 per dokument; laveste og høyeste verdi per tall; tid per analyse, tregeste og dens andel av 120 s; tokens per analyse og samlet; kostnad bare når `--pris-inn` og `--pris-ut` er oppgitt, ellers en merknad. Hver kjøring lagrer de behandlede forslagene i JSON-en. Rapporten lagres som egen fil med tidsstempel og modell, overskriver aldri, og inneholder aldri nøkkelen. `--runs` har standard 5 (testplan §3). Priser hardkodes ikke. `npm test` og CI kjører ikke eval og krever ikke nøkkel eller nett. Test først (G4).

**Never:** Velge modell eller gi poengsum eller rangering. Endre atferden fra 4.1 og 4.2: adapteren får bare en valgfri tellehook, API-svaret er uendret. Skåre gamle rapporter på nytt mot ny fasit, eller skrive delrapport ved avbrutt kjøring. Lage eller endre fasitfiler (Lars). Endre `.env.example`. Ekte modell eller nett i `npm test`.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Miljø mangler | Nøkkel eller modell mangler | Norsk melding om hva som mangler | Kode 1, ingen Anthropic-kall |
| Ugyldig fasit | Regel over brytes | Melding med fil og aktivitets-id | Kode 1, ingen kall |
| Ingen fasit | `testdata/eval/` uten fasitfiler | Melding om at ingen dokumenter har fasit | Kode 1, ingen kall |
| Entydig treff | Forslag har ett treff | Funnet, felt vurdert | N/A |
| Duplikat | Flere forslag treffer samme aktivitet | Ett hovedtreff, resten duplikater, hvert felt vurdert | N/A |
| Tvetydig | Forslag treffer flere aktiviteter | Verken funnet eller feilaktig; vises med kandidater; aktivitet uten entydig treff er *uavklart* | N/A |
| Ingen treff | Forslag uten treff, eller bare med ikke-verifiserte utdrag | Feilaktig forslag | N/A |
| Tom liste | Gyldig tom liste | Vellykket, alle aktiviteter ikke funnet | N/A |
| Feilet kjøring | Timeout eller ugyldig svar | Egen rad med kode og tid, utenfor kvalitetstall | Kode 0 når rapporten er skrevet |
| Annen rekkefølge | Samme forslag stokket om | Identisk resultat | N/A |

</frozen-after-approval>

## Code Map

- `server/core/analyse.ts` -- `createAnalyse({ textExtractor, analysisProvider, fristMs?, pauseMs? })` er pipelinen; bruk uendret. Kaster `AnalyseAvvistError`/`AnalysisFailedError`/`LeverandorFeil`.
- `server/http/error-handler.ts` -- `toErrorResponse(err).body.code` gir feilkoden for en feilet kjøring; gjenbruk.
- `server/adapters/anthropic/index.ts` -- `create()` leser i dag bare `content` og `stop_reason`. Her får `onBruk({ innTokens, utTokens, stoppArsak })` komme etter hvert mottatt svar, også ved ugyldig svar og ved andre forsøk; `usage` i klienttypen blir valgfri så eksisterende falske klienter består. Eksporterer allerede `EFFORT` og `MAX_TOKENS`.
- `server/adapters/anthropic/prompt.ts` -- `PROMPT_VERSION` til rapporten. `server/adapters/tekstuttrekk/index.ts` -- `createTextExtractor()`.
- `server/main.ts` -- eksisterende komposisjon og `promptDir`; mønster for skriptet.
- `server/adapters/demo/index.ts` -- `demoHash` er AD-11-hashen; eval importerer den ikke, men en test sikrer at teksthashen blir lik manifestets for TEST-01–04.
- `shared/tekst.ts`, `shared/kategorier.ts` (`KATEGORIKODER`), `shared/dato.ts` (`erGyldigDato`, `sammenlignDato`), `shared/grenser.ts` (`ANALYSIS_DEADLINE_MS`), `shared/api.ts` (`Aktivitetsforslag`) -- bruk; kopier aldri regler.
- `testdata/eval/` -- bare `.gitkeep`; ingen fasitfil er pushet 2026-12-06. `testdata/*.docx|pdf` TEST-01–04 er grunnlaget.
- `docs/testplan/testplan.md` -- på denne branchen v1; v1.2 (5 kjøringer, TEST-01–04, §7) ligger i PR #18 og beslutningsgrunnlaget `docs/testplan/beslutningsgrunnlag-2026-12-02.md` (§4–§5) bare der.
- `package.json` (ny `eval`: `node --env-file-if-exists=.env --import tsx scripts/eval.ts`), `vitest.config.ts` (tar ikke med `scripts/`), `tsconfig.json` (typesjekker `scripts/`), `README.md`, `eval-rapporter/.gitkeep`, `.github/workflows/ci.yml` (kaller ikke eval).

## Tasks & Acceptance

**Execution (hver rad: test først, se rød av riktig grunn, så grønn):**
- [x] `scripts/eval/fasit.ts` + `tests/server/eval-fasit.test.ts` -- skjema og `kontrollerFasit`: alle avvisninger i matrisen, filhash- og teksthashfeil med ulike meldinger
- [x] `scripts/eval/matching.ts` + `tests/server/eval-matching.test.ts` -- kandidater, duplikater, tvetydig, uavklart, reserveregel, stokket rekkefølge, ikke-verifiserte utdrag
- [x] `scripts/eval/feltvurdering.ts` + `tests/server/eval-feltvurdering.test.ts` -- kodene, datotreff for frister og ufullstendige datoer, kategori inkl. «Annet», andel manglende ansvarsområde, kontrollarbeid
- [x] `scripts/eval/statistikk.ts` + `tests/server/eval-statistikk.test.ts` -- variasjon, tid, tregeste og andel av 120 s, tokens, kostnad med og uten priser, feilede kjøringer
- [x] `scripts/eval/rapport.ts` + `tests/server/eval-rapport.test.ts` -- Markdown og JSON, filnavn uten overskriving, ingen nøkkel, FS først
- [x] `scripts/eval/args.ts`, `kjoring.ts` + tester -- `--runs`, `--pris-inn`, `--pris-ut`, miljøkontroll, kjøring med injisert `analyse` og falsk klokke
- [x] `scripts/eval/analyse.ts` + `tests/server/eval-analyse.test.ts` -- `lagEvalAnalyse(...)` bygger `createAnalyse` med uttrekket og Anthropic-adapteren (falsk klient i testen): et testdokument gir de samme behandlede forslagene som API-et
- [x] `scripts/eval.ts` + `tests/server/eval-skript.test.ts` -- starter skriptet uten nøkkel: kode 1, norsk melding, ingen nett; CI og `npm test` nevner ikke eval
- [x] `server/adapters/anthropic/index.ts` + `tests/server/anthropic-adapter.test.ts` -- `onBruk` per svar, også andre forsøk og ugyldig svar; uten hook uendret
- [x] `package.json`, `README.md` -- `eval`-skript; avsnitt om kjøring, flagg, rapporter, fasitkrav og at modellvalget er en åpen gruppebeslutning

**Acceptance Criteria:**
- Given fullførte kjøringer, when rapporten leses, then den viser for hver kjøring og samlet alle tallene i Story 4.4 i `epics.md`, med variasjon, tid, tokens og kostnad etter Boundaries.
- Given to kjøringer med ulik `ANTHROPIC_MODEL`, when rapportene sammenlignes, then de er to filer med modell, instruksjonsversjon, dato, kjøringer, dokumenter og fasitversjon, og ingen er overskrevet.
- Given `.env.example` og koden, when de søkes, then `ANTHROPIC_MODEL` har ingen standardverdi.

## Implementation Notes

**Hvem skrev hva:** To KI-økter skrev i samme arbeidstre 2026-12-06 uten å vite om hverandre fra start: den interaktive økten (testene og modulene) og en autonom nattøkt (skrev om `scripts/eval/fasit.ts`, la inn README-avsnittet og committet `4ae8d1d` og `29954c0`). Nattøkten stoppet på forbruksgrensen før review. Koden er derfor ikke gjennomgått uavhengig.

**Test først:** Testene ble kjørt røde før modulene fantes (manglende modul, og `onBruk` ikke kalt), deretter grønne. Rettelsen 2026-12-07 av rapporten (side om side, matchingbeskrivelse, feltkoder per kjøring, andel manglende ansvarsområde) var også rød først (6 tester). Testen som sammenligner `lagEvalAnalyse` med `POST /api/analyze` ble skrevet etter koden og var grønn med en gang.

**Valg innenfor specen:** Flyten ligger i `scripts/eval/skript.ts` (testbar med injisert analyse i en midlertidig mappe), `scripts/eval.ts` bare kobler den; innlasting av fasit i `scripts/eval/innlasting.ts`. «Samlet» i rapporten gjelder tid, tokens og kostnad; kvalitetstall summeres ikke på tvers av dokumenter.

**Matrix Test Audit (alle rader dekket av grønne tester):** Miljø mangler, Ugyldig fasit og Ingen fasit: `eval-skript.test.ts` (og `eval-fasit.test.ts`). Entydig treff, Duplikat, Tvetydig, Ingen treff og Annen rekkefølge: `eval-matching.test.ts`. Tom liste: `eval-kjoring.test.ts`. Feilet kjøring: `eval-kjoring.test.ts`, `eval-rapport.test.ts` og `eval-skript.test.ts`.

**Ikke verifisert:** Ingen kjøring mot ekte modell, og ingen kjøring mot ekte fasit (ingen fasitfil er pushet). Første AC i Story 4.4 i `epics.md` (fasitfil per SM-3-dokument, fra Lars) er derfor ikke oppfylt, og de manuelle kontrollene under Verification gjenstår.

## Spec Change Log

## Review Triage Log

## Design Notes

**Fasit (per dokument, `testdata/eval/FIKTIV-<navn>.fasit.json`):** `formatversjon`, `dokument { fil, filhash, teksthash, beskrivelse }`, `laget_av`, `dato`, `aktiviteter[]` med `id`, `tittel`, `ansvarsomrade`, `startdato`, `sluttdato`, `kategori` (hver `{ verdi, status: ok|usikker|manglende, akseptert[] }`; datoene har også `datotype: fullstendig|uten-aar|uke|ingen`), `frist`, `kildeankre[]`, `kommentar?`; `ikke_aktiviteter[]?`. Ankre må stå ordrett i teksten etter `sammenligningsnokkel`, ha minst ett per aktivitet og ikke inneholde eller være inneholdt i et annet aktivitets anker. En aktivitet teller som «ufullstendig dato» når en dato ikke er `fullstendig`.

**Matching (Elias' tekniske løsning innenfor testplan §7.1):** nøkkel = `sammenligningsnokkel`. Bare verifiserte utdrag med minst 10 tegn [FORELØPIG] brukes. Et forslag peker på en aktivitet når et utdrag og et anker overlapper (det ene inneholder det andre). Uten ankertreff: lik startdato (verdi eller `akseptert`) og minst ett felles ord på minst 4 tegn i tittelen. Kandidater: 0 = feilaktig, 1 = peker, 2+ = tvetydig. Per aktivitet: ingen peker og ingen tvetydig kandidat = ikke funnet; ingen peker, men tvetydig kandidat = uavklart; ellers funnet. Hovedtreff er det pekende forslaget som kommer først i fast rekkefølge (nøkkel av tittel, startdato, sluttdato, kategori, ansvarsområde, utdrag), uavhengig av riktighet og modellens rekkefølge. Resten er duplikater. Alle pekende forslag feltvurderes; hovedtreff, duplikater og feilaktige rapporteres hver for seg, og falsk sikkerhet telles i alle tre (i et feilaktig forslag teller hvert felt presentert som `ok`).

**Feltvurdering (verdi og presentert status etter `valider()`, hver for seg):** riktig verdi er lik `verdi` eller `akseptert`; datoer og kategori eksakt, `tittel` og `ansvarsomrade` etter nøkkel; for fasit `manglende` er riktig verdi tom. Presentert `ugyldig` = **FG**. Presentert `manglende`: fasit `manglende` = **R-m**, ellers **FM**. Fasit `manglende` og en verdi: `ok` = **FS**, `usikker` = **FU**. Fasit `ok|usikker`: tekstfelt med annen verdi = **Tekstavvik** (vises side om side, telles ikke som feil før manuell vurdering); riktig verdi: ok/ok = **R**, ok/usikker-fasit = **OS**, usikker/ok-fasit = **OU**, usikker/usikker = **R-m**; feil verdi: `ok` = **FS**, `usikker` = **FU**. Kontrollarbeid per funnet forslag: nødvendige feltendringer = obligatoriske felt med presentert `manglende` eller `ugyldig`, FS eller FU; særskilt kontrollbehov = R-m/OU med `usikker` og ikke-verifiserte utdrag.

**Måling:** tid per analyse er veggtid rundt `analyse.analyser`, så uttrekk, pause og nytt forsøk er med; tokens er summen av `onBruk`-kallene i kjøringen. Tellingen av stoppårsak ≠ `end_turn` viser om `max_tokens` kutter svar (jf. kommentaren i adapteren).

**Til epics.md:** teknisk notat sier `--runs` 3 [FORELØPIG] og viser til testplanen for endelig tall; testplan §3 fastsetter 5, og skriptet følger den.

## Verification

**Commands:**
- `npm test` -- alle grønne, uten nøkkel og nett
- `npm run typecheck` -- ingen feil
- `npm run build` -- ok
- `npm run eval` uten `.env` -- kode 1 og norsk melding

**Manual checks (ikke verifisert før gjort og notert):**
- Elias: `npm run eval -- --runs 1` mot ekte modell med egen `.env` og minst én fasitfil fra Lars; les rapporten og kontroller at tallene stemmer med et utvalg forslag for hånd. Krever Lars' fasit, som ikke finnes ennå.
- Lars: les side-ved-side-visningen av tvetydige treff og tekstavvik, og bekreft at fasitformatet og matchingen er brukbare for SM-3-vurderingen.
