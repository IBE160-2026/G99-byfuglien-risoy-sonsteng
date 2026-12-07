---
title: 'Story 3.1: Demo-modus med fiktive testdokumenter og demo-svar'
type: 'feature'
created: '2026-12-01'
status: 'done'
route: 'dispatch'
review_loop_iteration: 0
baseline_commit: 'ac36d2d08ab236d7291dd18b3d817bc72e88f383'
context:
  - '{project-root}/_bmad-output/planning-artifacts/epics.md'
  - '{project-root}/_bmad-output/planning-artifacts/architecture/architecture-G99-byfuglien-risoy-sonsteng-2026-11-22/ARCHITECTURE-SPINE.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Sensor må kunne kjøre kjerneflyten deterministisk uten API-nøkkel (FR-18, FR-30, C-5). I dag finnes verken tekstuttrekk, demo-adapter, råskjema eller demo-merke i klienten.

**Approach:** Bygg `sammenligningsnokkel`, `RaattForslag`, portene `AnalysisProvider` og `TextExtractor`, tekstuttrekk med mammoth/unpdf, demo-adapter med SHA-256-oppslag i `testdata/demo/manifest.json`, kobling i `server/main.ts` og demo-merket i toppfeltet. Alt med test først (G4).

**Beslutning (Elias Wahlquist Sønsteng, 2026-12-01):** Lars' fiktive testdokumenter er ikke merget inn (`testdata/demo/` har bare `.gitkeep`). Da bygges adapter, hash-oppslag, demo-svarmekanisme og automatiske tester mot midlertidige kontrolltekster i testene. Manifestet leveres tomt, men manifesttesten kjører på hver oppføring, slik at det kan låses så snart dokumentene kommer. `product-brief.md` i rotmappen røres ikke.

## Boundaries & Constraints

**Always:** Ports and adapters (bare `server/main.ts` kobler adaptere). `shared/` eier normalisering, skjemaer og feilkoder. Demo-adapter og demo-kontroller leser bare `testdata/demo/`, aldri `testdata/eval/`. Ingen nettverk, ingen nøkkel i demo. Merket vises bare ut fra `demoMode: true` fra serveren. Tokener fra `global.css`. Ren tekst, aldri `dangerouslySetInnerHTML`.

**Never:** `POST /api/analyze`, pipeline, FR-17/FR-28-behandling og `Aktivitetsforslag` (Story 3.2/3.3a). Ingen Anthropic-adapter. Ingen nye feilkoder utover `DOCUMENT_UNREADABLE` og `DEMO_UNKNOWN_DOCUMENT`, som spinen allerede har. Ingen ekte eller oppdiktede testdokumenter i `testdata/` (Lars eier dem). Ingen lastetilstand for status.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Kjent tekst | Renset tekst med hash i manifestet | Demo-svaret (rå JSON), likt hver gang | N/A |
| Samme tekst, annet mellomrom | Tekst som bare avviker i hvitt rom/NFD | Samme svar | N/A |
| Ukjent tekst | Hash ikke i manifestet | Ingen forslag | `DemoUnknownDocumentError` → `DEMO_UNKNOWN_DOCUMENT` |
| Avbrutt | `signal.aborted` | Ingen forslag | Kaster `signal.reason` |
| Skannet PDF | PDF uten tekstlag | Tom tekst / bare hvitt rom | Ingen feil |
| Skadet dokument | Tilfeldige bytes som docx/pdf | Ingen tekst | `DocumentUnreadableError` → `DOCUMENT_UNREADABLE` |
| Status ikke svart | F1 før `/api/status` | F1 uten merke og uten lastetekst | N/A |
| Status feiler / false | Nettfeil, 500, ugyldig JSON, `false` | Ikke merke | Klienten gjetter aldri |

</frozen-after-approval>

## Code Map

- `shared/tekst.ts` -- har `rensTekst`/`tellTegn`; legg `sammenligningsnokkel` her (eksisterende normaliseringsmodul).
- `shared/raaskjema.ts` (ny) -- `KiStatus`, `RaattFelt`, `RaattForslag`, `RaattSvar`.
- `shared/feilkoder.ts` -- legg til `DOCUMENT_UNREADABLE`, `DEMO_UNKNOWN_DOCUMENT` (navn fra spinen).
- `server/core/plan-store.ts` -- mønster for port + feilklasser; ikke endre.
- `server/core/ports.ts` (ny) -- `AnalysisProvider`, `TextExtractor`, `Dokumentformat`, `DocumentUnreadableError`, `DemoUnknownDocumentError`.
- `server/adapters/tekstuttrekk/index.ts` (ny) -- mammoth 1.13.0 (`extractRawText({ buffer })`), unpdf 2.2.1 (`extractText(..., { mergePages: true })`).
- `server/adapters/demo/index.ts` (ny) -- `demoHash(tekst)`, `lesManifest(demoDir)`, `createDemoAnalysisProvider({ demoDir })`.
- `server/main.ts` -- kobler demo-adapter (bare i demo-modus) og tekstuttrekk; `server/http/app.ts` får valgfritt `analyse` i `AppOptions`, brukt fra Story 3.3a.
- `client/src/App.tsx`, `client/src/App.css` -- toppfelt; nytt `client/src/DemoMerke.tsx` + `useDemoModus`.
- `tests/server/startup.test.ts` -- dekker allerede terminalutskrift for `--demo`; ikke endre.
- `testdata/demo/manifest.json` (ny, tom liste), `testdata/demo/.gitkeep` (fjernes).

## Tasks & Acceptance

**Execution (hver rad: test først, se rød, så grønn):**
- [x] `tests/shared/tekst.test.ts` + `shared/tekst.ts` -- `sammenligningsnokkel` med eksemplene fra storyen og NFD/NFC.
- [x] `tests/shared/raaskjema.test.ts` + `shared/raaskjema.ts` -- gyldig forslag, tom liste, ukjent KI-status, manglende felt, feil type.
- [x] `tests/server/tekstuttrekk.test.ts` + adapter -- docx og tekst-PDF bygget i minnet av `tests/server/kontrolldokumenter.ts`; PDF uten tekstlag gir tom tekst; skadet fil gir `DocumentUnreadableError`.
- [x] `tests/server/demo-adapter.test.ts` + adapter -- kjent/ukjent/determinisme/filnavn uavhengig/avbrudd/ingen `fetch` og ingen nøkkel; bruker midlertidig demo-mappe med kontrolltekst.
- [x] `tests/server/demo-manifest.test.ts` -- for hver oppføring i ekte manifest: dokument finnes i `testdata/` og er merket `FIKTIV`, hash stemmer (melding nevner dokumentet og ny hash), svaret består `RaattSvar`, alle kildeutdrag finnes i teksten (sammenligningsnøkkel), stier peker ikke inn i `eval/`.
- [x] `tests/server/demo-skript.test.ts` -- `package.json`-skriptet `demo` har ingen `--env-file`.
- [x] `tests/client/DemoMerke.test.tsx` + klient -- merke ved `true`, ikke ved `false`/feil/ugyldig svar, F1 uten merke og lastetekst før svar, ingen lukkeknapp.
- [x] `server/main.ts`, `server/http/app.ts` -- kobling.
- [x] `tests/server/demo-manifest.test.ts` + `tests/server/manifest-kontroll.ts` (review av PR #8, 2026-12-02) -- hvert `*_FIKTIV`-dokument i `testdata/` (utenom `eval/`) står i manifestet eller i `UNNTAK` med begrunnelse; ingen demo-svar uten oppføring; kontrollene kjøres også mot et kontrolldokument i midlertidig mappe; `eval/`-vakten skiller ikke mellom store og små bokstaver.
- [x] Manifest og demo-svar for Lars' fiktive testdokumenter -- oppføringer og hasher, demo-svar for de 15 kanttilfellene, minst ett tomt svar (FR-19), minst én .docx og én PDF, den skannede PDF-en i `UNNTAK` og kontroll mot dekningsmatrisen (AC1, AC2, AC4/AC5 mot ekte dokumenter). Utført 2026-12-05 (se Spec Change Log).
- [x] `tests/server/tekstuttrekk.test.ts` + adapter -- manuelle linje-, side- og spalteskift i .docx gir linjeskift; ingenting annet endres.
- [x] `tests/server/merkekontroll.ts` -- fiktiv-merking i hver topptekst (.docx) og på hver PDF-side, adskilt fra appens uttrekk.
- [x] `tests/server/manifest-kontroll.ts` (re-review 2026-12-02, N8-2 til N8-4) -- feilnavngitte dokumenter avvises, etterlatte filer ignoreres, negative tester for avvisningsgrenene.
- [x] `tests/server/demo-kanttilfeller.test.ts` -- én test per demo-kanttilfelle mot de ekte demo-svarene.

**Acceptance Criteria:** som i Story 3.1 i `epics.md`. Dokumentene, dekningsmatrisen og demo-kanttilfellene er verifisert 2026-12-05, med avvikene i Spec Change Log.

## Implementation Notes

- mammoth 1.13.0 og unpdf 2.2.1 installert med eksakte versjoner (spinens Stack).
- `TextExtractor.trekkUt(bytes, format)`; `AnalysisProvider.analyser(tekst, signal): Promise<unknown>`.
- `RaattFelt = { verdi: string, status }`, tom `verdi` tillatt; `merknader` er valgfri streng uten KI-status.
- Kontrolldokumentene (.docx, tekst-PDF, PDF uten tekstlag, skadede filer) bygges i minnet i `tests/server/kontrolldokumenter.ts`; ingenting skrives til `testdata/`.
- Manifesttesten ble kontrollert med et midlertidig kontrolldokument (riktig hash grønn, feil hash og ukjent kildeutdrag røde med forståelig melding) og fjernet igjen.
- `tests/client/App.test.tsx` erstatter `fetch` med et kall som aldri svarer, så komponenttesten ikke gjør nettverkskall (AD-18).
- `sammenligningsnokkel` bruker JavaScripts `\s`, som også dekker annet Unicode-mellomrom enn det storyen lister.

## Spec Change Log

- **2026-12-02, etter code review av PR #8 (Lars Tellef Risøy), godkjent av Elias Wahlquist Sønsteng:**
  - Status endret fra `done` til `in-progress`. Storyen er ikke ferdig før manifestet og demo-svarene er låst mot Lars' testdokumenter (AC1, AC2, AC4/AC5). Uferdige delleveranser merges ikke (`sprint-plan.md`, Arbeidsregler).
  - Ny oppgave for dekningstestene i manifesttesten (utført) og ny åpen oppgave for manifest og demo-svar.
  - «Geiten» (brukernavnet til Elias) erstattet med fullt navn i beslutningen i Intent.
  - Prosessmerknad: Storyen ble startet før det story-spesifikke oppstartsminimumet i `epics.md` var oppfylt (én .docx, én tekst-PDF, den skannede PDF-en og dekningsmatrisen). Sprintplanen tillater oppstart mot avtalte grensesnitt, men Story 3.1 har et eget minimum.
  - Sjekkpunkt: Specen ble skrevet og implementert i samme økt 2026-12-01 uten stopp ved CHECKPOINT 1 i `bmad-build`. Den ble ikke godkjent eksplisitt av et menneske før implementeringen. Se KI-loggen `docs/ki-logg/2026-12-01-story-3-1-demo-modus.md`.

- **2026-12-05, ferdigstilling mot testdokumentene på `main` (cbae060):**
  - **Avvik fra AC (årsskiftet):** akseptansekriteriet oppgir 30.12.2026–02.01.2027. TEST-02 har 28.12.2026–08.01.2027, som beholdes (Lars 2026-12-03 og 2026-12-04). Demo-svaret følger dokumentet. Teksten i `epics.md` er ikke endret; det skjer eventuelt via `bmad-correct-course`.
  - **Presisering av C-1/AC (merking):** gjennomgående topptekst teller som merking i teksten når den kontrolleres særskilt (godkjent av Elias Wahlquist Sønsteng 2026-12-03).
  - **Tekstuttrekk:** `mammoth.extractRawText` droppet manuelle linjeskift. Adapteren går nå gjennom dokumenttreet med samme regler pluss linjeskift for brudd (besluttet av Lars: rettes i uttrekket, ikke i dokumentene). TEST-01 og TEST-03 har ny teksthash.
  - **Demo-svar:** 48 forslag i fire dokumenter og ett tomt svar, skrevet av KI-agenten fra dokumentteksten. De er ikke eval-fasit og er ikke kontrollert av et menneske ennå.
  - **Test først:** linjeskifttestene og dekningstesten i manifestet var røde før endringen. Merkekontrollen, de nye negative testene og kanttilfelletestene ble skrevet i samme steg som koden og svarene.
- **2026-12-05, CHECKPOINT 1, gitt etter implementeringen:** Elias Wahlquist Sønsteng godkjente specen slik den står 2026-12-05 («Godkjenn begge og push»). Den ble lagt fram i økten som et kort sammendrag med lenke til filen, med disse forbeholdene: godkjenningen gjør ikke implementeringen 1.12 forhåndsgodkjent; årsskiftet avviker fra akseptansekriteriet; den låste delen beskriver fortsatt tomt manifest (utgangspunktet 1.12) og er ikke endret; test først er ikke vist for merkekontrollen, de nye negative testene og kanttilfelletestene; demo-svarene er ikke kontrollert mot dokumentene av et menneske; nettleserkontrollen av demo-merket er fra 1.12.
- **2026-12-05, `bmad-correct-course` (godkjent av Lars Tellef Risøy):** Årsskiftekriteriet i `epics.md` er samordnet med TEST-02 (28.12.2026–08.01.2027), og relevante feil i kildedokumentene inngår i eval-fasiten. Avviket «årsskiftet» over er dermed lukket. Se `sprint-change-proposal-2026-12-05.md`.
- **2026-12-05, menneskelig stikkprøve (A1):** Lars Tellef Risøy har med KI-støtte i ChatGPT godkjent 18 kontrollpunkter: K1–K17 (alle 13 forslag med forventet feltstatus ulik `ok` og ett vanlig forslag fra hvert av de fire dokumentene) og det tomme svaret for TEKNISK-02. Ingen mergeblokkerende avvik. Mindre merknader gjelder bevaring av tidsinformasjon i K7 og K17. K12 og K13 er tilsiktede kanttilfeller. K9 støtter presiseringen av årsskiftekriteriet. Begrensning: Kontrollen bygger på et arbeidsark med kildeutdrag; de fullstendige originaldokumentene er ikke kontrollert selvstendig, og enkelte felt kunne derfor ikke verifiseres fullt ut. Stikkprøven er ikke en evaluering av SM-3, og øvrige forslag er ikke kontrollert.
- **2026-12-05, CHECKPOINT 1 før implementeringen:** Lars Tellef Risøy har besluttet at den manglende gjennomføringen føres som prosessavvik. Ingen ny implementering kreves. Se tillegget i KI-loggen.
- **2026-12-05, status (manuell redigering):** `sprint-status.yaml` er redigert manuelt til `in-progress`, etter regelen i statussteget i `bmad-code-review` (`step-04-present.md`) om uløste punkter. Workflowen er ikke kjørt, verken på nytt eller for dette steget. Det avviker fra regelen i AGENTS.md om at statusene settes av workflowene. `done` settes gjennom workflowen når kvalitetsportene er oppfylt.
- **2026-12-05, avslutning i `bmad-code-review` (`done`):** Etter instruks fra Lars Tellef Risøy ble workflowen utført fra `step-04-present.md`, punkt 6, med de eksisterende reviewfunnene; stegene 1–3 og selve reviewen er ikke kjørt på nytt. Ingen `decision-needed`- eller `patch`-funn står uløst. Utsatte funn (`defer`, ikke verifisert, blant dem normaliseringen i `sammenligningsnokkel`) står i `deferred-work.md` og regnes ikke som uløste. Manuelle kontroller: demo-merket i nettleser (Elias, 2026-12-01, se KI-loggen) og stikkprøven av demo-svarene (A1, 2026-12-05). Kvalitetsporter: PR #8–10 er godkjent av Lars Tellef Risøy (annet gruppemedlem enn forfatteren) og merget til `main` (`090fc21`); CI på `main` er grønn på Node 24 og 26 med typesjekk, 428 tester og bygg (run 47563205389); KI-loggene er kontrollert. Dette erstatter den manuelle statusredigeringen over. Lars har 2026-12-05 akseptert den avgrensede gjennomføringen som prosessavvik og restrisikoen i de utsatte funnene, forutsatt at de beholdes i `deferred-work.md` og følges opp i relevante stories. Workflowen ble avsluttet med valget «Done» (alternativ 3).

## Review Triage Log

| # | Kilde | Funn | Verdikt | Begrunnelse | Rute |
|---|-------|------|---------|-------------|------|
| 1 | verification-gap | Backslash-vakten i `RelativSti` har ingen test | medium | Pre-verifisert: fjernes vakten, er alle tester grønne; vakten beskytter AD-11 på Windows. | patch |
| 2 | verification-gap, edge-case | Avbrudd under lesing av manifestet gir `DemoUnknownDocumentError` i stedet for `signal.reason`, og er ikke testet | low | Bekreftet: `find`/throw kommer før andre `throwIfAborted()`. Direkte korrigering. | patch |
| 3 | edge-case, blind | `.`-segmenter slipper gjennom `RelativSti`, så `./eval/...` består manifesttesten | medium | Bekreftet: `split('/')` stopper bare `..` og tomme segmenter. | patch |
| 4 | blind | Skjemaet sier at kildeutdrag «kan være tomme», manifesttesten avviser tomme | low | Kommentaren er tvetydig; regelen (kjernen forkaster tomme, AD-16) er riktig. Bare ordlyd. | patch |
| 5 | edge-case, blind | Manglende/ugyldig manifest eller svarfil gir rå ENOENT/SyntaxError/ZodError | maybe-false | Filene ligger i repoet og testes av manifesttesten; ukjente feil blir `INTERNAL_ERROR`. Avgjøres når pipelinen i 3.3a mapper feil. | defer |
| 6 | blind | Ingen avbrudd eller grenser i `TextExtractor` | maybe-false | AD-8 legger filstørrelse og frist i pipelinen (3.3a); om uttrekket også trenger `AbortSignal`, avgjøres der. | defer |
| 7 | blind | `sammenligningsnokkel` fjerner ikke nullbredde-tegn, myk bindestrek eller ligaturer | maybe-false | Følger spinens definisjon; endring krever `bmad-correct-course`. Avgjøres når Lars' PDF-er er hashet. | defer |
| 8 | edge-case | `createApp` destrukturerer ikke `analyse` | false | Med vilje: valgfri port som brukes fra Story 3.3a, dokumentert i `AppOptions`. | avvist |
| 9 | blind | Feilkodene mappes ikke til HTTP-svar | false | Intensjonen utelukker analyseruten (`Never`); mappingen hører til 3.3a. | avvist |
| 10 | blind | Formatdeteksjon (`PK`/`%PDF`) finnes bare i testen | false | Pipelinen er utelukket i intensjonen; 3.3a eier AD-8-rekkefølgen. | avvist |
| 11 | blind | Demo har ikke innhold ennå | false | Beslutning i intensjonen: venter på Lars' dokumenter. | avvist |
| 12 | blind | Én feilet statusforespørsel skjuler merket hele økten | low | AD-10: klienten gjetter aldri; analysesvaret har også `demoMode` (3.3b). Retry øker kompleksiteten. | avvist |
| 13 | blind | Strikt `StatusSvar` skjuler merket hvis status får nytt felt | low | Eksisterende kontrakt fra Story 1.1; nye felt krever endring i `shared/api.ts` uansett. | avvist |
| 14 | blind | Merket har ingen regler for smale skjermer | low | Desktop/projektor (NFR-8); dekkes av manuell kontroll. | avvist |
| 15 | blind | Testen «endrer ikke bytene» dekker bare PDF | low | `Buffer.from` kopierer; liten nytte. | avvist |
| 16 | blind | Koblingen i `main.ts` er ikke testet | low | Ingen rute bruker den før 3.3a; oppstartstesten dekker demo-modus. | avvist |
| 17 | blind | Demo-skripttesten tester kanskje et skript som ikke finnes | false | `demo`-skriptet finnes fra Story 1.1. | avvist |
| 18 | edge-case | Duplikat-hash: første oppføring vinner | low | Manifesttesten avviser duplikater. | avvist |
| 19 | edge-case | Avbrutt lesing av manifest under skriving | false | Manifestet skrives aldri mens appen kjører. | avvist |
| 20 | edge-case | Ukjent format tolkes som PDF | false | `Dokumentformat` er en lukket union; typesjekken stopper andre verdier. | avvist |
| 21 | edge-case | `PK` men ikke docx, eller under 4 bytes, gir uklar melding i manifesttesten | low | Testen feiler uansett, med dokumentnavnet i meldingen. | avvist |
| 22 | edge-case | `/api/status` som aldri svarer har ingen tidsgrense | low | Intet merke er det trygge utfallet etter AD-10. | avvist |

## Design Notes

- `AnalysisProvider.analyser` returnerer `Promise<unknown>`: svaret er ubetrodd til kjernen har kjørt `RaattSvar` (Story 3.2, AD-16). Presisering innenfor AD-16, meldes i review.
- Manifest: `{ "dokumenter": [{ "dokument": "<fil i testdata/>", "sha256": "<hex>", "svar": "<fil i testdata/demo/>" }] }`. Adapteren bruker bare `sha256` → `svar`; `dokument` er for testen. Manifestet leses ved hvert kall (lite, deterministisk, ingen oppstartsfeil når det er tomt).
- `RaattForslag` er `strictObject`, så skrivefeil i demo-svar oppdages.

## Verification

**Commands:**
- `npm test` -- alle grønne
- `npm run typecheck` -- ingen feil
- `npm run build` -- ok

**Manual checks:**
- `npm run demo` i nettleser: merket i toppfeltet, stiplet 2 px ramme. Utført av Elias 2026-12-01, som forventet.
- Innholdet i demo-svarene mot dokumentene: menneskelig stikkprøve gjennomført 2026-12-05 med begrensningene i Spec Change Log (A1).
- Ingen midlertidige filer: kontrollert ved kodeinspeksjon (bare buffer-API).
