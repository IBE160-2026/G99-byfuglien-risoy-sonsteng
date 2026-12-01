# Code review – PR #8, Story 3.1 (feat/3-1-demo-modus → main)

- **Reviewer:** Lars Tellef Risøy med Claude Code (Opus 5.5), `bmad-code-review` (fire lag: Blind Hunter, Edge Case Hunter, Verification Gap, Acceptance Auditor) og triage i hovedøkten
- **Dato:** 2026-12-01
- **Gjennomgått:** `origin/main` (fe0ebba)...`origin/feat/3-1-demo-modus` (42e2dc0). 33 filer, +1564/−7. `package-lock.json` er kontrollert separat og holdt utenfor reviewer-diffen.
- **Spec:** `_bmad-output/implementation-artifacts/spec-3-1-demo-modus-med-fiktive-testdokumenter-og-demo-svar.md`, mot `epics.md` Story 3.1 (l. 1222–1301) og `ARCHITECTURE-SPINE.md`
- **Avvik fra workflowen:** Funnene er ikke skrevet til spec, `deferred-work.md` eller `sprint-status.yaml`, fordi Lars ba om at Elias' branch ikke endres. Statusen er ikke oppdatert, og ingen review er registrert i GitHub.

## Testresultater (isolert worktree, Windows 11, Node 24.19.0)

| Kontroll | Resultat |
|---|---|
| `npm ci` | OK (222 pakker; advarselen om esbuild-postinstall fantes fra før) |
| `npm test` | 19/19 filer, 225/225 tester grønne |
| `npm run typecheck` | Ingen feil |
| `npm run build` | OK |
| `npm audit --omit=dev` | 0 sårbarheter |
| Nye avhengigheter | mammoth 1.13.0 og unpdf 2.2.1, eksakt som i spinens Stack. Lockfilen har bare tillegg (mammoth-treet med jszip, xmldom, underscore og andre). |
| CI på GitHub | Grønn på Node 24 og 26 |

## Hva som kan verifiseres nå, og hva som venter på testdokumentene

**Verifisert nå (automatisk):**
- `sammenligningsnokkel` med eksemplene fra AC og NFD/NFC (AC3)
- `RaattForslag`/`RaattSvar` som rene struktur- og typeskjemaer (AD-16)
- Tekstuttrekk i minnet mot syntetiske kontrolldokumenter: .docx, tekst-PDF, PDF uten tekstlag som gir tom tekst, og skadet fil som gir `DocumentUnreadableError` (AC4, mekanismen)
- Demo-adapter: kjent og ukjent tekst, determinisme, uavhengighet av filnavn, avbrudd, ingen `fetch` og ingen nøkkel (AC6–AC8)
- Demo-skriptet uten `.env` (AC9) og terminalutskriften i `--demo` (eksisterende oppstartstest)
- Demo-merket: vises ved `true`, ikke ved `false`, feil eller ugyldig svar; F1 uten merke og lastetilstand før svar; ingen lukkeknapp (AC10–AC12 for F1)
- Arkitektur: porter i `server/core/`, adaptere i `server/adapters/`, kobling bare i `server/main.ts`, `client/` importerer bare `shared/`, tokener fra `global.css`, ingen `dangerouslySetInnerHTML`, ingen nye feilkoder utover spinens

**Kan ikke verifiseres før Lars' fiktive testdokumenter finnes (kjent avhengighet):**
- AC1: 3–4 SM-3-dokumenter, minst én .docx og én tekst-PDF, skannet PDF, dokument uten aktiviteter, merking med `FIKTIV` i filnavn og tekst, og dekningsmatrisen i `testdata/README.md`
- AC2: demo-svar som dekker de 15 kanttilfellene, og et tomt svar for FR-19
- AC4 og AC5 mot ekte dokumenter: hash per dokument, at den ekte skannede PDF-en gir tom tekst, og at kildeutdragene står ordrett i teksten
- Den utsatte risikoen for nullbredde-tegn og ligaturer fra pdf.js (`deferred-work.md` punkt 3)
- AC10 for F2 og modalene F3–F5, som ikke er bygget ennå (merket ligger i `<header>`, så det burde følge med)

## Funn

### Beslutning (D)

**D1 – Delleveranse: PR-en lukker ikke Story 3.1, men statusen tilsier det (middels)**
- Specen har `status: 'done'` og alle oppgaver krysset av. `sprint-status.yaml` setter storyen til `review`. Både Elias' sesjonslogg og KI-loggen sier at «Story 3.1 er ikke ferdig».
- Åpne AC-er (AC1, AC2, og AC4/AC5 mot ekte dokumenter) er bare ført i specen, KI-loggen og `.logs/elias-wahlquist-sonsteng/issues.md`. De står ikke i «Åpne punkter» i `epics.md`.
- Ifølge `epics.md` er minimum for å *starte* storyen én .docx, én tekst-PDF, den skannede PDF-en og dekningsmatrisen. Storyen ble startet uten dem. Beslutningen er i specen kreditert «Geiten», som ikke er navnet på et gruppemedlem (ut fra loggene ser det ut til å være Elias' brukernavn).
- Godkjennes PR-en, setter BMAD-reviewen storyen til `done` uten at AC1 og AC2 er oppfylt.
- PR #9 (Story 3.2) og PR #10 (Story 3.3a) bygger på denne branchen.
- Alternativer:
  - **(a) Anbefalt:** merge PR #8 som første del når P1–P4 er rettet. Story 3.1 forblir `in-progress` til en oppfølgings-PR låser manifestet og demo-svarene. Det åpne punktet føres i «Åpne punkter» i `epics.md`, og beslutningen føres med navn.
  - **(b)** Hold PR #8 åpen til dokumentene finnes, og fullfør alt i samme PR. Det blokkerer PR #9 og PR #10.
  - **(c)** Del storyen formelt (3.1a mekanisme, 3.1b testdata) med `bmad-correct-course`. Det gir mer prosess enn gevinst.

**D2 – KI-loggen for tellTegn (PR #7) føres som kontrollert av Lars i en PR for en annen story (lav, men bare Lars kan avgjøre)**
- `docs/ki-logg/2026-12-01-telltegn-nfc.md:5` sier: «Kontrollert av: Lars (muntlig, 2026-12-01; PR #7 merget av Lars)» (commit ac36d2d).
- `docs/ki-logg/README.md` sier at godkjenninger ikke skal etterkonstrueres. Lars' egen logg i PR #11 sier at han godkjente *rettingen* før merge, men at det ikke er dokumentert hva gjennomgangen omfattet, og at vi «ikke skal påstå mer kontroll enn vi kan dokumentere».
- Alternativer:
  - **(a) Anbefalt:** Elias endrer linjen slik at den stemmer med det Lars kan stå inne for, for eksempel: «Lars godkjente rettingen muntlig før merge 2026-12-01; KI-loggen ble ikke formelt kontrollert (se prosessavvik i 2026-12-01-oppstart-og-konsistensretting.md)».
  - **(b)** Lars bekrefter at han har kontrollert loggen, og linjen beholdes.
  - **(c)** Elias tar commiten ut og legger den i en egen PR.

### Kan rettes uten beslutning (P), av Elias på hans branch

**P1 – Manifesttesten kontrollerer ingenting så lenge manifestet er tomt, og fanger ikke dokumenter som mangler (middels)**
- Hvor: `tests/server/demo-manifest.test.ts:31-79`
- Testene per dokument lages ut fra oppføringene i manifestet (`for … of manifest.dokumenter`). Med `[]` blir det ingen slike tester, så kontrollene av hash, `FIKTIV` og kildeutdrag er bare kontrollert manuelt.
- AC5 sier «hvert testdokument», men ingenting sjekker at hver `*_FIKTIV.(docx|pdf)` i `testdata/` faktisk står i manifestet. Ingenting sjekker heller at minst ett demo-svar er en tom liste (FR-19), eller at det ikke ligger demo-svar uten oppføring.
- Forslag:
  - En test som lister `testdata/*_FIKTIV.*` (unntatt `eval/`) og krever at hvert dokument står i manifestet eller i en eksplisitt unntaksliste (for eksempel den skannede PDF-en, som gir `NO_TEXT`).
  - En test som krever minst én oppføring med tomt svar når manifestet ikke er tomt.
  - En test som avviser demo-svar uten oppføring.
  - Gjerne også en fast kjøring av kontrollene per dokument mot et kontrolldokument i en midlertidig mappe (bygget med `kontrolldokumenter.ts`), så de aldri kan bli tomme. Det var dette Elias gjorde manuelt og så fjernet.

**P2 – Vakten mot `eval/` skiller mellom store og små bokstaver (lav)**
- Hvor: `tests/server/demo-manifest.test.ts:34`
- Den bryter AD-11 på filsystemer som ikke skiller store og små bokstaver: på Windows og macOS slipper `Eval/x_FIKTIV.docx` gjennom og leser fra `testdata/eval/`.
- Retting: `dokument.split('/')[0].toLowerCase()`.

**P3 – `epic-3-context.md` motsier porten i samme PR (lav)**
- Hvor: `_bmad-output/implementation-artifacts/epic-3-context.md:42` sier `AnalysisProvider` → `RaattForslag[]`, mens `server/core/ports.ts:26` returnerer `Promise<unknown>`.
- Presiseringen (svaret er ubetrodd til kjernen har kjørt `RaattSvar`) er faglig riktig etter AD-16 og står i specens Design Notes. Den bør likevel føres i konteksten og helst i arkitekturens `.memlog.md`, fordi Story 3.2 og 3.3a leser konteksten (jf. reglene for beslutningsnivåer: «føres i storyen eller i berørt `.memlog.md`»).

**P4 – KI-loggen for Story 3.1 gjengir bare den første prompten (lav)**
- Hvor: `docs/ki-logg/2026-12-01-story-3-1-demo-modus.md:11-25`
- README krever at prompter gjengis ordrett og i rekkefølge. Promptene etter den første mangler, blant annet manuell kontroll, push og PR (commit 42e2dc0).
- Testseksjonen gjentar sesjonsloggen, og README ber om å unngå dobbeltlogging.
- Loggen kontrolleres i denne reviewen (Lars), men må ikke føres som kontrollert før den er rettet.

### Avvist (12)

- **BOM i `manifest.json` eller svarfil gir `SyntaxError`:** usant i praksis. Manifesttesten parser filene på samme måte, så CI blir rød før en slik fil kan merges.
- **Avbrudd mens en lesing som feiler pågår, gir feil feiltype:** lav. Det er en svært smal tidsluke, og rettingen ville gi mer kompleksitet.
- **`merknader: null` avvises:** usant som feil. Strengt skjema er valgt med vilje (AD-16), og Anthropic-adapteren kommer i en senere story.
- **De negative testene for DemoMerke er tomme:** usant. Verification Gap kontrollerte at `Response.json()` blir ferdig før `setTimeout(0)`.
- **Feilklassene mangler kobling til kode og melding:** usant for 3.1. Specen utelukker analyseruten, og Story 3.3a har akseptansekriterier for melding per kode. Ingen kode har noen meldingstabell ennå.
- **«Ingen midlertidige filer» er bare kontrollert ved kodeinspeksjon:** lav. API-et tar bare buffere, og en spion på `fs` ville gitt mer kompleksitet for liten gevinst.
- **Nettverkstesten dekker ikke tekstuttrekket:** lav og uavklart. AC-en gjelder demo-adapteren, og unpdf trekker ut fra buffer uten I/O.
- **`\s` er bredere enn spinens liste over hvitt rom:** dokumentert i specen og konsekvent for både hash og FR-28.
- **Utsatte punkter mangler eier:** lav. `deferred-work.md` er BMAD-mekanismen, og punktene peker på 3.3a.
- **Specen har `status: done`:** rettingen ville endre specen under review. Saken er tatt med i D1.
- **Merket er ikke testet på F2/F3–F5:** flatene finnes ikke ennå. Merket ligger i `<header>`, og det verifiseres i storyene som bygger flatene.
- **KI-loggen ble committet før kontroll:** usant. README sier at kontrollen inngår i PR-reviewen.

## Anbefaling for PR #8

**Endringer kreves før godkjenning (Request changes), ikke avvisning.**
- Koden er ryddig, følger arkitekturen og er godt testet for alt som kan testes uten dokumentene. Ingen funn er alvorlige.
- Før Approve: P1–P4 rettes av Elias, D2 avklares av Lars, og D1 avgjøres. Anbefalingen er (a): merge som første del, med storyen fortsatt `in-progress`.
- Etter merge: oppfølgings-PR med manifest og demo-svar når Lars' dokumenter er merget. Først da kan Story 3.1 gå til `done`.


---

## Tillegg 2026-12-01 kl. 19:44 – etter ChatGPT-kontroll

Rapporten over er versjon 1 og er bevart uendret. Dette tillegget erstatter anbefalingen i D1 og presiserer P1, P3 og P4 samt de avviste funnene. Ingen ny full code review er gjort.

### D1 – revidert anbefaling
- `_bmad-output/implementation-artifacts/sprint-plan.md:31` (Arbeidsregler › Avtalte grensesnitt): «Uferdige delleveranser merges ikke; deling skjer bare som formell oppdeling i selvstendig testbare stories (`bmad-correct-course`).» Anbefalingen i versjon 1 om å merge som første del var i strid med denne regelen. Den ble oversett i versjon 1.
- **Revidert anbefaling:** Story 3.1 beholdes uendret. PR #8 merges ikke før akseptansekriteriene er oppfylt. PR #9 og PR #10 er stablet på PR #8 og kan heller ikke merges før det, men de kan reviewes.
- **Oppstart før oppstartsminimumet:**
  - Føres som prosessavvik, fordi `epics.md` Story 3.1 krever én .docx, én tekst-PDF, den skannede PDF-en og dekningsmatrisen for å starte.
  - Nyanse: samme linje i sprintplanen tillater at en story «startes mot avtalte signaturer eller falske `/api`-svar … og ferdigstilles når avhengighetene er merget». Avviket gjelder derfor det story-spesifikke minimumet, ikke at det ble bygget mot kontrolltekster.
  - Ifølge testplanen skulle minimumsdokumentene foreligge samme dag (tir 1.12).

### Avviste funn (12) med begrunnelse
1. **BOM i manifest eller svarfil gir `SyntaxError`:** usant i praksis. Manifesttesten leser manifestet og hvert svar med samme `JSON.parse`, så CI blir rød før en slik fil kan merges.
2. **Avbrudd mens en lesing samtidig feiler, gir feil feiltype:** lav. Det krever at avbrudd og lesefeil skjer samtidig, og utfallet er uansett en feil uten forslag. Rettingen gir en ekstra try/catch-gren.
3. **`merknader: null` avvises:** valgt med vilje. Skjemaet er strengt (AD-16, bare struktur), og en strukturfeil skal gi `ANALYSIS_FAILED`. Anthropic-adapteren (Epic 4) definerer sitt eget utdataskjema.
4. **De negative testene for DemoMerke er tomme:** usant. Verification Gap kontrollerte på Node 24 at `Response.json()` (også ved ugyldig JSON) blir ferdig før `setTimeout(0)`.
5. **Feilkodene mangler kobling og melding (utdypet):**
   - Påstanden er at `DocumentUnreadableError` og `DemoUnknownDocumentError` ikke kobles til kode i `server/http/error-handler.ts` (de ville blitt `INTERNAL_ERROR`), og at kodene ikke har en melding i `shared/`, slik spinens Feilkoder krever.
   - Fakta:
     - (i) Ingen rute i Story 3.1 kan kaste dem. `POST /api/analyze` er utelukket i specen (Never) og hører til Story 3.3a.
     - (ii) Story 3.3a fastsetter meldingene per kode (`epics.md` Story 3.3a: `DOCUMENT_UNREADABLE` med samme tekst som `UNSUPPORTED_FORMAT`/`NO_TEXT`, og `DEMO_UNKNOWN_DOCUMENT` [FORELØPIG]). Den sier at meldingstekstene skal ligge i feilkodemodulen i `shared/`, og krever en Vitest-test av «meldingstekst per kode».
     - (iii) Kodene er lagt til i `shared/feilkoder.ts` og testet i `tests/shared/api.test.ts`.
   - Konklusjon: ingen feil i 3.1.
   - Merknad utenfor PR #8: dagens meldinger for `STORE_CORRUPT` og `STORE_WRITE_FAILED` ligger i `server/http/error-handler.ts`, ikke i `shared/`. Det er et eksisterende avvik fra spinens Feilkoder som eieren av Story 3.3a bør kjenne til.
6. **«Ingen midlertidige filer» er bare kontrollert ved kodeinspeksjon:** lav. `mammoth.extractRawText({ buffer })` og `extractText(Uint8Array)` er rene buffer-API-er. Story 3.3a krever en automatisk test av at ingen filer skrives.
7. **Nettverkstesten dekker ikke tekstuttrekket (utdypet):**
   - AC8 (C-3) gjelder demo-adapteren («når demo-adapteren brukes»). Den er testet med en falsk `fetch` og uten nøkkel.
   - mammoth pakker ut .docx i minnet (jszip).
   - unpdf, kontrollert i `node_modules/unpdf/dist/index.mjs`: `standardFontDataUrl` og `cMapUrl` peker bare på lokale mapper i `pdfjs-dist`, og settes bare hvis `pdfjs-dist` er installert (det er det ikke). pdf.js bruker `fetch` bare når dokumentet er gitt som URL, og her sendes bytes.
   - Det er altså ikke nettverk i uttrekket ut fra kodelesing, men dette er ikke testet automatisk. Lav. Kan eventuelt dekkes med en falsk `fetch` i `tekstuttrekk.test.ts` eller i pipeline-testene i 3.3a.
8. **`\s` er bredere enn spinens liste over hvitt rom:** dokumentert i specen (Implementation Notes) og konsekvent for både hash og FR-28. Risikoen for nullbredde-tegn fra pdf.js er et eget utsatt punkt.
9. **Utsatte punkter mangler eier:** lav. `deferred-work.md` er BMAD-mekanismen, og hvert punkt peker på 3.3a eller på hashingen av Lars' PDF-er.
10. **Specen har `status: 'done'`:** BMAD avviser funn som bare kan rettes ved å endre specen under review. Saken er tatt med i D1 og i forslaget til GitHub-review.
11. **Merket er ikke testet på F2/F3–F5:** flatene finnes ikke ennå. Merket ligger i `<header>` for hele appen og kontrolleres i storyene som bygger F2 og modalene.
12. **KI-loggen ble committet før kontroll:** usant. KI-loggens README sier at kontrollen inngår i PR-reviewen.

### P1 – hva som kan gjøres nå, og hva som venter på dokumentene
Roller for dokumentene (testplanen, linje 29–31, og AD-11):
- **Med demo-svar (oppføring i manifestet):**
  - 3–4 SM-3-dokumenter med aktiviteter, minst én .docx og én tekst-PDF, med svar som har forslag.
  - Dokumentet uten aktiviteter, med svaret `[]` (FR-19).
  - Senere NFR-9-dokumentet (Story 4.3), som etter AD-11 bare brukes i demo.
- **Avvises og skal ikke stå i manifestet:** den skannede PDF-en. Pipelinen stopper den med `NO_TEXT` før adapteren (Story 3.3a). I 3.1 skal den bare vise at uttrekket gir tom tekst og ingen feil (AC4).
- **Ukjent dokument (`DEMO_UNKNOWN_DOCUMENT`)** trenger ingen fil. Det testes allerede med vilkårlig tekst i `demo-adapter.test.ts`.

Kan rettes nå, uten dokumentene:
- (a) En dekningstest som lister alle `*_FIKTIV.(docx|pdf)` i `testdata/` (utenom `eval/`) og krever at hvert dokument står i manifestet eller i en eksplisitt unntaksliste med begrunnelse. Den er grønn så lenge mappen er tom, og slår til når dokumentene kommer.
- (b) En test som avviser demo-svar i `testdata/demo/` uten oppføring.
- (c) En fast kjøring av kontrollene per oppføring mot et kontrolldokument i en midlertidig mappe, bygget med `kontrolldokumenter.ts` (riktig hash grønn, feil hash og ukjent kildeutdrag røde), så kontrollene aldri er tomme.
- (d) P2: `eval/`-vakten uten hensyn til store og små bokstaver.

Venter på dokumentene:
- (e) Oppføringer, hasher og demo-svar.
- (f) Krav om minst én oppføring med tomt svar og minst én .docx og én PDF i manifestet.
- (g) Test av at den ekte skannede PDF-en gir tom tekst, og innføring i unntakslisten.
- (h) Kontroll av at demo-svarene dekker de 15 kanttilfellene i dekningsmatrisen i `testdata/README.md`.

### P3 – vurdert på nytt mot Story 3.1 og AD-16: `Promise<unknown>` er ikke feil
- AD-16: «`RaattForslag` er det adapterne returnerer». AD-8 setter «strukturkontroll mot råskjemaet (AD-16)» som et eget steg i kjernen *etter* `AnalysisProvider`, og strukturfeil skal gi `ANALYSIS_FAILED`.
- Svaret fra adapteren er altså ubetrodd til kjernen har kontrollert det. Med `Promise<unknown>` håndhever TypeScript den kontrollen. Med `Promise<RaattForslag[]>` måtte Anthropic-adapteren enten lyve om typen eller parse selv, og da ville strukturkontrollen flyttes ut av kjernen.
- Den tekniske noten i `epics.md` («→ `RaattForslag[]`») beskriver hvilken form svaret skal ha, ikke nødvendigvis TypeScript-typen.
- Presiseringen er gjort av fagansvarlig for arkitektur (Elias) og ført i specen (Design Notes) og i PR-beskrivelsen. Det oppfyller regelen om presiseringer i AGENTS.md («føres i storyen eller i berørt `.memlog.md`»). Det er ikke nødvendig å føre den i `.memlog.md` i tillegg.
- **Det som står igjen**, nedgradert til valgfritt: `epic-3-context.md:42`, laget i samme PR, sier fortsatt `RaattForslag[]` og leses av senere `bmad-build`-kjøringer for 3.2 og 3.3a.

### P4 – manglende prompter i KI-loggen for 3.1
- Bekreftet av det som ligger i repoet:
  - Den første prompten, som er gjengitt, sier «Stopp før du pusher eller oppretter PR».
  - Etter det finnes minst (1) commit 42e2dc0, fem minutter etter KI-logg-commiten, med manuell sjekk av demo-merket og oppdatering av loggene, og (2) push og opprettelse av PR #8, der PR-teksten er generert og merket «Requested by Geiten». Promptene bak disse står ikke i loggen.
  - Vurdering: begge er prosedyresteg med lite faglig innhold.
- Kan ikke bekreftes fra repoet: om Elias svarte ved sjekkpunktene i `bmad-build` (godkjenning av den frosne intensjonen i specen, og triagen der fire funn ble rettet og tre utsatt). Slike svar er faglig vesentlige hvis de finnes. Bare Elias kan avgjøre det.
- Rettelse av versjon 1: beslutningen om å bygge mot midlertidige kontrolltekster *står* i den gjengitte første prompten (punkt 4, tredje kulepunkt). Den mangler ikke.
- Alvorlighet: lav.

### Forslag til GitHub-review (Request changes), registreres av Lars etter godkjenning
Se teksten i chatten 2026-12-01 kl. 19:44. Den er gjengitt ordrett nedenfor.

```markdown
**Request changes – Story 3.1**

Takk, Elias. Mekanismen er ryddig og følger arkitekturen: porter og adaptere, kobling bare i `server/main.ts`, `shared/` som eneste kilde, tokener fra `global.css` og ren tekst. I en isolert kopi (Windows, Node 24) har jeg kjørt `npm ci`, `npm test` (225/225), `npm run typecheck`, `npm run build` og `npm audit --omit=dev` (0 funn). Alt er grønt.

**Verifisert nå:**
- AC3 (`sammenligningsnokkel`), AC6–AC9 (demo-adapter, ingen nettverk eller nøkkel, demo-skriptet uten `.env`) og AC10–AC12 for F1.
- Mekanismen for tekstuttrekk og manifest, testet mot kontrolldokumenter som bygges i minnet.

**Venter på mine fiktive testdokumenter:**
- AC1, AC2, og AC4/AC5 mot ekte dokumenter.

### Før merge
1. **Storyen merges ikke som delleveranse.**
   - Sprintplanen (Arbeidsregler › Avtalte grensesnitt) sier at uferdige delleveranser ikke merges, og at deling bare skjer via `bmad-correct-course`. PR-en blir derfor stående åpen til manifestet og demo-svarene er låst mot testdokumentene. PR #9 og PR #10, som bygger på denne branchen, venter også.
   - Specen har `status: 'done'` og alle oppgaver avkrysset. Den bør vise at storyen ikke er ferdig.
   - Skriv navnet ditt i stedet for «Geiten» i beslutningen i specen.
   - Oppstarten før minimumet for Story 3.1 i `epics.md` føres som prosessavvik. Det er ikke ment som kritikk: sprintplanen tillater oppstart mot avtalte grensesnitt, men Story 3.1 har et eget minimum.
2. **`tests/server/demo-manifest.test.ts`. Dette kan gjøres nå:**
   - En test som lister alle `*_FIKTIV.docx|pdf` i `testdata/` (utenom `eval/`) og krever at hvert dokument står i manifestet eller i en eksplisitt unntaksliste med begrunnelse. Det gjelder den skannede PDF-en, som pipelinen stopper med `NO_TEXT` før adapteren.
   - En test som avviser demo-svar i `testdata/demo/` uten oppføring i manifestet.
   - Kjør kontrollene per oppføring også mot et kontrolldokument i en midlertidig mappe (fra `kontrolldokumenter.ts`), så de aldri blir tomme.
   - Linje 34: sammenlign med `eval` uten hensyn til store og små bokstaver. På Windows og macOS slipper `Eval/…` ellers gjennom.

   **Når dokumentene kommer:** oppføringer og demo-svar, krav om minst ett tomt svar (FR-19) og minst én .docx og én PDF, en test av at den ekte skannede PDF-en gir tom tekst, og kontroll mot dekningsmatrisen.
3. **KI-logger**
   - `docs/ki-logg/2026-12-01-telltegn-nfc.md`: Jeg godkjente rettingen før merge av PR #7, men kontrollerte ikke KI-loggen. Endre linjen til det som kan dokumenteres, for eksempel: «Kontrollert av: Ikke formelt kontrollert. Lars godkjente rettingen muntlig før merge 2026-12-01 (se prosessavvik i `2026-12-01-oppstart-og-konsistensretting.md`).»
   - `docs/ki-logg/2026-12-01-story-3-1-demo-modus.md`: Gjengi de senere promptene ordrett. Det gjelder minst den manuelle sjekken og oppdateringen av loggene (42e2dc0) og push/PR, og eventuelle svar du ga ved sjekkpunktene i `bmad-build`. Henvis til sesjonsloggen i stedet for å gjenta testresultatene.

### Valgfritt
- `_bmad-output/implementation-artifacts/epic-3-context.md:42`: oppdater til `Promise<unknown>`, så byggene for 3.2 og 3.3a leser samme kontrakt som `server/core/ports.ts`. Selve presiseringen er i tråd med AD-16 og AD-8 og er ført i specen.

PR #9 og PR #10 reviewes for seg.
```

---

## Avslutning 2026-12-01 kl. 20:30 – beslutninger og registrert review

**Beslutninger (Lars Tellef Risøy, etter uavhengig kontroll med ChatGPT):**
- **D1:** Story 3.1 beholdes uendret, og PR #8 merges ikke før akseptansekriteriene er oppfylt. Lars produserer testdokumentene. Elias oppdaterer specen slik at status og avkryssede oppgaver viser faktisk fremdrift, og dokumenterer at storyen ble startet før det story-spesifikke oppstartsminimumet var oppfylt.
- **D2:** KI-loggen for tellTegn (`docs/ki-logg/2026-12-01-telltegn-nfc.md`) korrigeres slik at den bare beskriver det som faktisk er dokumentert.
- P1, P2 og P4 tas med i reviewen. P3 (`epic-3-context.md`) er løftet fra valgfritt til å skulle rettes før merge.

**Registrert i GitHub av Lars (PR #8, `reviewDecision: CHANGES_REQUESTED`):**
- 2026-12-01T19:27:47Z, COMMENTED: den fullstendige reviewteksten («Code Review gjennomført med BMAD Code Review, Claude Code og ChatGPT som uavhengig kontrollagent …»), med punktene 1 Ferdigstilling av Story 3.1, 2 Manifesttester og robusthet og 3 Dokumentasjon og KI-logger.
- 2026-12-01T19:29:23Z, CHANGES_REQUESTED: «Request changes – se gjennomgangen i forrige kommentar.»

**Status etter reviewen:**
- Ingen av rettingene er gjort, og Story 3.1 er ikke ferdig.
- `sprint-status.yaml` på Elias' branch står fortsatt som `review`. Statusen settes av workflowen, ikke av denne reviewen.
- Den midlertidige worktreen av `feat/3-1-demo-modus` er fjernet etter kontroll av at den var ren.
- PR #9 og PR #10 er ikke gjennomgått.
