---
title: 'Story 3.2: Aktivitetsforslag med feltstatus og verifiserte kildeutdrag'
type: 'feature'
created: '2026-12-01'
status: 'done'
route: 'dispatch'
review_loop_iteration: 0
baseline_commit: '42e2dc0d69ac1461b7d2e7ce351fa09604c6ca2e'
context:
  - '{project-root}/_bmad-output/planning-artifacts/epics.md'
  - '{project-root}/_bmad-output/planning-artifacts/architecture/architecture-G99-byfuglien-risoy-sonsteng-2026-11-22/ARCHITECTURE-SPINE.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Råsvaret fra `AnalysisProvider` er ubetrodd `unknown`. Kjernen kan ennå ikke kontrollere strukturen, gi feltstatus etter de samme reglene som manuelle aktiviteter (FR-17) eller verifisere kildeutdrag mot dokumentteksten (FR-28).

**Approach:** Ny ren kjernemodul `server/core/forslag.ts` med `strukturkontroll` → `behandleForslag` (med `valider()`) → `verifiserKildeutdrag`, samlet i én funksjon som tar den rensede teksten én gang. Delt zod-skjema `Aktivitetsforslag` i `shared/api.ts` og feilkoden `ANALYSIS_FAILED` (navn fra spinen). Test først (G4).

## Boundaries & Constraints

**Always:** Feltstatus *manglende*/*ugyldig* kommer bare fra `valider()` i `shared/`. Kildeutdrag verifiseres bare med `sammenligningsnokkel` og delstreng. Samme tekst går til leverandøren og verifiseringen. Tekst bevares som streng (ingen HTML-rensing). Merknader forkortes aldri.

**Never:** HTTP-rute, sperre eller meldingstekster (Story 3.3a). Import fra adaptere eller Express i `server/core/`. Kopier av regler fra `shared/`. Språkmodell eller semantikk i verifiseringen. Endring av demo-adapteren eller råskjemaet.

## I/O & Edge-Case Matrix

| Scenario | Input | Resultat |
|----------|-------|----------|
| Strukturfeil | ikke liste, manglende felt, feil type, KI-status `ugyldig` | `AnalysisFailedError` (`ANALYSIS_FAILED`), ingen forslag |
| Tom liste | `[]` | `[]`, vellykket |
| KI `manglende` | hvilket som helst felt | status *manglende*, verdi `''` |
| Tomt/mellomrom | obligatorisk felt `'  \n'` med KI `ok`/`usikker` | *manglende*, verdi `''` |
| Kategori | `Ø`+ok / `Ø`+usikker / `X` / `Øvelse` | *ok* / *usikker* / *manglende* med `''` (aldri *ugyldig*) |
| Dato | `2026-02-30`, `2026-13-01`, `15. mars` | *ugyldig*, verdien beholdes |
| Datoregel | start `2026-04-14`, slutt `2026-04-12` | start *ok*, slutt *ugyldig* |
| Merknad | CRLF; 5 000 / 5 001 kodepunkter; mangler | renset; *ok* / *ugyldig* med hele teksten; `''` *ok* |
| Kildeutdrag | avvik i mellomrom/linjeskift/U+00A0/NFD | *verifisert* |
| Kildeutdrag | annen bokstav, tegnsetting eller stor/liten bokstav | *ikke verifisert* |
| Kildeutdrag | tomt etter rensing | forkastes |

</frozen-after-approval>

## Code Map

- `shared/valider.ts` -- `valider(felter)` gir `feltstatus` for *manglende*/*ugyldig*; gjenbrukes uendret.
- `shared/tekst.ts` -- `rensTekst`, `sammenligningsnokkel`; gjenbrukes uendret.
- `shared/raaskjema.ts` -- `RaattSvar`, `KiStatus`; ikke endre.
- `shared/api.ts` -- legg til `Feltstatus`, `Forslagsfelt`, `Kildeutdrag`, `Aktivitetsforslag` (strengt).
- `shared/feilkoder.ts` -- legg til `ANALYSIS_FAILED`.
- `server/core/ports.ts` -- `AnalysisProvider`; mønster for feilklasser.
- `server/core/forslag.ts` (ny) -- `AnalysisFailedError`, `strukturkontroll`, `behandleForslag`, `verifiserKildeutdrag`, `lagAktivitetsforslag(tekst, provider, signal)`.
- `server/adapters/demo/index.ts`, `tests/server/demo-adapter.test.ts`, `tests/server/kontrolldokumenter.ts` -- mønster for midlertidig demo-mappe med kontrolltekst.
- `testdata/demo/manifest.json` -- tomt til Lars' dokumenter kommer.

## Tasks & Acceptance

**Execution (hver rad: test først, se rød, så grønn):**
- [x] `tests/shared/api.test.ts` + `shared/api.ts`, `shared/feilkoder.ts` -- `Aktivitetsforslag` godtar gyldig form og avviser ukjente felt/statuser; `ANALYSIS_FAILED` er gyldig kode.
- [x] `tests/server/forslag.test.ts` + `server/core/forslag.ts` -- én test per rad i matrisen og per FR-17/FR-28-konsekvens, `valider()` foran KI-status, HTML bevart, flere/ingen utdrag, id-er og determinisme.
- [x] `tests/server/forslag-kjede.test.ts` -- kjeden med falsk leverandør (samme tekst inn og til verifisering, strukturfeil → `ANALYSIS_FAILED`, leverandørfeil slippes gjennom), og via demo-adapteren med kontrolltekst i midlertidig mappe; for hver oppføring i ekte manifest: alle kildeutdrag *verifisert*, ingen forkastet.
- [x] `tests/server/forslag.test.ts` (review av PR #9, 2026-12-02) -- KI-*manglende* med ugyldig eller motstridende verdi blankes før `valider()` (`15. mars`, kategori `X`, startdato som ellers ville utløst datoregelen); kontrollert med mutasjon av `kiVerdi()`.
- [x] `server/core/forslag.ts` -- `lagFelt` tar `kiStatus: KiStatus` (ikke `Feltstatus`), som råskjemaet.
- [x] Feltstatus og kildeutdrag for ekte demo-svar -- maskinlesbar fil med forventede resultater i `testdata/demo/` som bare testene leser (format avtales med Lars), og test mot den. Utført 2026-12-05 med `testdata/demo/forventet-feltstatus.json`; formatet er godkjent av Lars Tellef Risøy 2026-12-05.

**Acceptance Criteria:** som i Story 3.2 i `epics.md`. Automatisk: alle. Kriteriet om feltstatus for ekte demo-svar er verifisert 2026-12-05 av testen mot `testdata/demo/forventet-feltstatus.json`, ikke av manifesttesten.

## Design Notes

- `Aktivitetsforslag = { id, tittel, ansvarsomrade, startdato, sluttdato, kategori, merknader, kildeutdrag }`. Hvert felt er `{ verdi, status }` med `status ∈ ok|usikker|manglende|ugyldig`; `kildeutdrag: { tekst, status: 'verifisert'|'ikke verifisert' }[]`. `id` er løpenummer 1, 2, … i råsvarets rekkefølge.
- Felt med status *manglende* får alltid verdi `''`. *Ugyldig* beholder verdien slik at brukeren ser hva som må rettes. Andre felt enn merknader beholdes uendret; merknaden renses med `rensTekst` (som i `opprettAktivitet`). Merknad har ingen KI-status: *ok* eller *ugyldig*.
- Kildeutdragets `tekst` er `rensTekst(utdrag)`. Det forkastes når `sammenligningsnokkel(utdrag) === ''` (ellers ville tom nøkkel alltid vært delstreng).
- `AnalysisFailedError` ligger i kjernen; Story 3.3a oversetter den til `ANALYSIS_FAILED` med melding.

## Verification

**Commands:**
- `npm test` -- grønt
- `npm run typecheck` -- grønt
- `npm run build` -- grønt

## Implementation Notes

- Implementert direkte i hovedøkten (ikke underagent), test først per oppgave. `api.test.ts` og `forslag.test.ts` var røde før koden fantes. `lagAktivitetsforslag` ble skrevet sammen med kjernen, så kjedetesten ble kontrollert med mutasjon: å verifisere mot `''` i stedet for teksten ga 2 røde, deretter tilbakestilt.
- Egen testfeil rettet underveis: `'befal\r\nkl. 18'` avviker bare i linjeskift og er *verifisert* (matrisen), ikke *ikke verifisert*.
- Felt med status *manglende* får verdi `''`; *ugyldig* beholder verdien. Andre felt enn merknader renses ikke, som i `opprettAktivitet` for manuelle aktiviteter.
- Usynlige tegn i testene (U+00A0, U+0301) er skrevet som escapes.

## Spec Change Log

- **2026-12-02, etter code review av PR #9 (Lars Tellef Risøy), godkjent av Elias Wahlquist Sønsteng:**
  - Status endret fra `done` til `in-progress`. Kriteriet om ekte demo-svar (FR-30 og feltstatus) er ikke oppfylt, og uferdige delleveranser merges ikke.
  - Nye oppgaver for testen av KI-*manglende* og typen `KiStatus` (utført), og ny åpen oppgave for feltstatus mot forventede resultater.
  - Rettet påstanden om at manifesttesten låser feltstatusen; den kontrollerer bare kildeutdrag.
  - Sjekkpunkt: Specen ble skrevet og implementert i samme økt 2026-12-01 uten stopp ved CHECKPOINT 1 i `bmad-build`. Elias godkjente specen, presiseringene og implementasjonen skriftlig kl. 14:55, etter implementeringen. Se KI-loggen `docs/ki-logg/2026-12-01-story-3-2-aktivitetsforslag.md`.

- **2026-12-05, forventet feltstatus:** `testdata/demo/forventet-feltstatus.json` (`formatversjon` 1) har per demo-svar forslagenes titler i rekkefølge og bare feltene som ikke er `ok`. Forventningene er skrevet ut fra hva hvert demo-tilfelle skal vise, ikke generert fra kjernen. Manifestkontrollen ser bort fra filen (N9-1). `it.todo` er byttet ut med en test per dokument. Presisering av AD-11 ført i arkitekturens `.memlog.md`. Formatet venter på Lars' bekreftelse.
- **2026-12-05, format godkjent:** Lars Tellef Risøy har godkjent formatet for `forventet-feltstatus.json` (kommentar i PR #9). Elias Wahlquist Sønsteng har bekreftet presiseringen av AD-11; bekreftelsen står i arkitekturens `.memlog.md` (PR #10).
- **2026-12-05, menneskelig stikkprøve (A1):** Lars Tellef Risøy har med KI-støtte i ChatGPT godkjent 18 kontrollpunkter: K1–K17 (alle 13 forslag med forventet feltstatus ulik `ok` og ett vanlig forslag fra hvert av de fire dokumentene) og det tomme svaret for TEKNISK-02. Ingen mergeblokkerende avvik. Mindre merknader gjelder bevaring av tidsinformasjon i K7 og K17. K12 og K13 er tilsiktede kanttilfeller. K9 støtter presiseringen av årsskiftekriteriet. Begrensning: Kontrollen bygger på et arbeidsark med kildeutdrag; de fullstendige originaldokumentene er ikke kontrollert selvstendig, og enkelte felt kunne derfor ikke verifiseres fullt ut. Stikkprøven er ikke en evaluering av SM-3, og øvrige forslag er ikke kontrollert.
- **2026-12-05, CHECKPOINT 1:** Lars Tellef Risøy har besluttet at den manglende gjennomføringen før implementering føres som prosessavvik. Ingen ny implementering kreves. Se tillegget i KI-loggen.
- **2026-12-05, status (manuell redigering):** `sprint-status.yaml` er redigert manuelt til `in-progress`, etter regelen i statussteget i `bmad-code-review` (`step-04-present.md`) om uløste punkter. Workflowen er ikke kjørt, verken på nytt eller for dette steget. Det avviker fra regelen i AGENTS.md om at statusene settes av workflowene. `done` settes gjennom workflowen når kvalitetsportene er oppfylt.
- **2026-12-05, avslutning i `bmad-code-review` (`done`):** Etter instruks fra Lars Tellef Risøy ble workflowen utført fra `step-04-present.md`, punkt 6, med de eksisterende reviewfunnene; stegene 1–3 og selve reviewen er ikke kjørt på nytt. Ingen `decision-needed`- eller `patch`-funn står uløst. Utsatte funn (`defer`), blant dem grensene for et ubetrodd råsvar (medium, ikke verifisert), står i `deferred-work.md` og regnes ikke som uløste. Manuell kontroll: stikkprøven av demo-svarene (A1, 2026-12-05). Kvalitetsporter: PR #8–10 er godkjent av Lars Tellef Risøy (annet gruppemedlem enn forfatteren) og merget til `main` (`090fc21`); CI på `main` er grønn på Node 24 og 26 med typesjekk, 428 tester og bygg (run 47563205389); KI-loggene er kontrollert. Dette erstatter den manuelle statusredigeringen over. Lars har 2026-12-05 akseptert den avgrensede gjennomføringen som prosessavvik og restrisikoen i de utsatte funnene, forutsatt at de beholdes i `deferred-work.md` og følges opp i relevante stories. Workflowen ble avsluttet med valget «Done» (alternativ 3).

## Review Triage Log

Pass 1 (blind, kanttilfeller, verifikasjonshull):

| # | Funn | Verdikt | Begrunnelse / rute |
|---|------|---------|--------------------|
| 1 | Korte utdrag («Rena», «.») blir verifisert | false | AC definerer regelen som ren delstreng etter `sammenligningsnokkel`; ingen minstelengde i krav eller spine. |
| 2 | Skjemaet håndhever ikke «manglende ⇒ tom verdi» | low | Bare kjernen lager skjemaet (AD-16) og testene låser regelen; avvist (refine gir ekstra kompleksitet uten demonstrert skade). |
| 3 | Tittel/ansvarsområde/kategori renses ikke med `rensTekst` | false | Samme regel som manuelle aktiviteter (`opprettAktivitet` renser bare merknader); FR-17 krever like regler. |
| 4 | Ingen grense for antall forslag/utdrag/lengde | maybe-false | Teksten er begrenset til 100 000 tegn (3.3a) og modellsvaret av `max_tokens` (Epic 4); defer. |
| 5 | 5 000-grensen testes ikke med emoji | low | Patch: la til 5 000 emoji → *ok*. |
| 6 | `AnalysisFailedError` blir ikke `ANALYSIS_FAILED` i HTTP | false | Ingen rute i denne storyen; oversettelsen hører til 3.3a (spec, Never). |
| 7 | Avbrudd sjekkes ikke etter leverandøren | low | Frist og avbrudd hører til Epic 4 (AD-9, AD-12); avvist. |
| 8 | NBSP-variant ser ut som duplikat | low | Patch: usynlige tegn skrevet som `\u00a0`/`\u0301`. |
| 9 | Ekte demo-svar-testen er stille tom | low | Patch: `it.todo` når manifestet er tomt. |
| 10 | `formatFraInnhold` gjør alt som ikke er PDF til docx | low | Patch: krever `PK` eller `%PDF`, ellers tydelig feil. |
| 11 | Story-bokføring og duplisert determinismetest | false | Specen er storyfilen og er oppdatert; determinisme testes på to nivåer (ren funksjon og kjede) med vilje. |
| 12 | `lagAktivitetsforslag` renser ikke teksten selv | false | AC: kjeden tar den rensede teksten; rensing før `NO_TEXT`/`TEXT_TOO_LONG` er 3.3a sitt steg. |
| 13 | Ekte demo-test sammenligner ikke hash | low | `demo-manifest.test.ts` sjekker hashen per oppføring; avvist. |
| 14 | Feltstatus for ekte demo-svar sjekkes ikke | maybe-false | Venter på Lars' dokumenter og dekningsmatrise; defer. |
| 15 | FR-30 mot ekte demo-svar kjører null tester | low | Kjent og godtatt i specen (manifest tomt); synlig nå via patch 9; dekkes av defer 14. |
