---
title: 'Story 4.1: Analysere dokument med Anthropic-språkmodellen'
type: 'feature'
created: '2026-12-05'
status: 'done'
baseline_commit: 'de4f62df739d08fb15973aa8231b4ca4cf29e65a'
route: 'dispatch'
review_loop_iteration: 0
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-4-context.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** I vanlig modus gir all dokumentanalyse `MODEL_NOT_CONFIGURED`. Bare støttede testdokumenter kan analyseres, og bare i demo-modus.

**Approach:** En Anthropic-adapter bak `AnalysisProvider` med versjonert instruksjonsmal og skjemastøttet strukturert svar, koblet inn i `server/main.ts` når `ANTHROPIC_MODEL` er satt. Svaret går gjennom den samme kjeden som demo-svarene. Akseptansekriteriene er de i Story 4.1 i `epics.md`.

## Boundaries & Constraints

**Always:** Bare `server/adapters/anthropic/` importerer `@anthropic-ai/sdk` (eksakt 1.12.0, `maxRetries: 0`). Klienten opprettes først ved en analyse. Nøkkelen kommer bare fra `ANTHROPIC_API_KEY`; SDK-ens andre kilder (token, profil, annen basisadresse, feilsøkingslogg) brukes ikke. I demo-modus leses verken nøkkel eller modell. Til modellen sendes bare instruksjoner, kategorikontekst og dokumenttekst. Nøkkel, dokumenttekst og modellsvar logges aldri. Test først (G4).

**Never:** Nytt forsøk, tidsfrist og F6-tilstander (4.2). Kollisjonssikker avgrensning og NFR-9-dokument (4.3). Eval-skript og tokenmåling (4.4). Standardmodell, reservemodell eller automatisk demo-modus. Nye feilkoder eller endrede API-former. Ekte språkmodell eller nett i `npm test`.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Gyldig svar | Vanlig modus, nøkkel og modell | Forslag gjennom FR-17 og FR-28, `demoMode: false` | N/A |
| Ingen aktiviteter | Svar med tom liste | Tom liste (FR-19) | N/A |
| Modell mangler | Med eller uten nøkkel | Ingen SDK-kall | `MODEL_NOT_CONFIGURED` |
| Dokument avvist | Uten modell, skannet PDF eller feil format | Pipelinens vanlige kode | `NO_TEXT` / `UNSUPPORTED_FORMAT` |
| Nøkkel mangler | Modell satt | Ingen klient, intet kall, også for støttede testdokumenter | `ANALYSIS_FAILED` (`auth`) |
| API-feil | 401/403, annen 4xx, 429, 5xx, nettfeil | Ett kall, ingen forslag | `ANALYSIS_FAILED` (`auth`, `klient`, `rate_limit`, `server`, `nettverk`) |
| Ugyldig svar | `stop_reason` ulik `end_turn`, ingen tekstblokk, ugyldig JSON, uten `forslag` | Ingen delvis liste | `ANALYSIS_FAILED` (`ugyldig_svar`) |
| Feil struktur | `forslag` følger ikke `RaattSvar` | Kjernen avviser | `ANALYSIS_FAILED` |
| Avbrutt | `signal` avbrutt | Signalet sendes til SDK | Kaster `signal.reason` |
| Demo med nøkkel | `--demo` og satt nøkkel | Demo-adapteren; SDK kalles aldri | N/A |

</frozen-after-approval>

## Code Map

- `server/core/ports.ts` -- `AnalysisProvider.analyser(tekst, signal): Promise<unknown>`; legg `LeverandorFeil` her (kjernen importerer ingen adapter).
- `server/core/forslag.ts` -- `strukturkontroll`/`behandleSvar` gjenbrukes uendret.
- `server/core/analyse.ts` -- pipelinen er ferdig; ikke endre.
- `shared/raaskjema.ts` -- `RaattSvar`; JSON Schema avledes med `z.toJSONSchema`.
- `shared/kategorier.ts` -- `KATEGORIER` (kode og navn) til malen.
- `shared/feilkoder.ts` -- meldingene finnes allerede; ikke endre.
- `server/http/error-handler.ts` -- `fromAnalyseError` og `describeForLog`.
- `server/config.ts`, `server/main.ts` -- konfigurasjon, oppstartstekst og eneste kobling; `server/adapters/model-not-configured.ts` beholdes for manglende modell.
- `server/http/analyze.ts` -- sender allerede et `AbortSignal`; ikke endre.
- `prompts/analyse/` (tom), `.env.example` (har begge variablene), `README.md` › Konfigurasjon.

## Tasks & Acceptance

**Execution (hver rad: test først, se rød av riktig grunn, så grønn):**
- [x] `package.json` -- legg til `@anthropic-ai/sdk` 1.12.0 eksakt -- spinens Stack.
- [x] `prompts/analyse/system.v1.md` + `server/adapters/anthropic/prompt.ts` + `tests/server/anthropic-prompt.test.ts` -- mal med FR-17-atferden i AC, klassifiseringsreglene fra EXPERIENCE.md, kategoriplassholder og versjon `v1`; ren fyllefunksjon -- ni koder, ingen ufylte plassholdere, ingen kopi av listen i malen.
- [x] `server/core/ports.ts` + `server/http/error-handler.ts` -- `LeverandorFeil` med type og valgfri HTTP-status; gir `ANALYSIS_FAILED`; loggen får type og status, aldri innhold.
- [x] `server/adapters/anthropic/index.ts` + `tests/server/anthropic-adapter.test.ts` -- forespørsel, strukturert svar, feilklassifisering og avbrudd etter matrisen, med falsk klient; én test med ekte SDK og falsk `fetch` (ett kall, ingen nøkkel i kroppen).
- [x] `server/config.ts`, `server/main.ts` + `tests/server/config.test.ts`, `startup.test.ts` -- les nøkkel og modell bare i vanlig modus (tom verdi = usatt); velg adapter; terminalen sier «ja/nei» for nøkkel og modell, aldri verdier ([FORELØPIG]). Prosesstester: uten modell → `MODEL_NOT_CONFIGURED`; modell uten nøkkel + støttet testdokument → `ANALYSIS_FAILED`; demo med nøkkel og modell → demo-svar. `startMain` fjerner arvede `ANTHROPIC_*`, så testene aldri kan nå ekte API.
- [x] `tests/server/analyze-anthropic.test.ts` -- over HTTP med falsk klient: gyldig svar gjennom FR-17 og FR-28 med `demoMode: false`; tom liste; feil gir uendret planfil og ingen hemmeligheter i loggen.
- [x] `tests/server/anthropic-import.test.ts` -- ingen annen modul importerer SDK-en.
- [x] `README.md` -- avsnittet «Vanlig modus med språkmodellen»: nøkkel, modell, krav til modellen, og at modellen ikke er valgt.

**Acceptance Criteria:**
- Given vanlig modus uten nøkkel og modell, when appen starter, then `GET /api/status` gir `demoMode: false` og manuell registrering virker.
- Given en analyse, when forespørselen bygges, then modellen er den i `ANTHROPIC_MODEL`, instruksjonene ligger i `system`, den rensede teksten står uendret mellom start- og sluttmarkering i brukermeldingen, og verken aktiviteter, kalenderår, filnavn eller nøkkel er med.

## Implementation Notes

- Implementert direkte i økten (underagenter var bare gitt klarsignal for gjennomgangen). Test først per del; importtesten var grønn fra første kjøring fordi stumpen alt importerte SDK-en.
- `LeverandorFeil` bruker feltene `feiltype` og `httpStatus`: `type` og `status` leses av feilhåndteringen for tolkefeil i Express.
- Feil fra kallet som ikke er SDK-feil eller `SyntaxError` regnes som `nettverk`.
- `createClient` slår i tillegg av SDK-ens OpenTelemetry, og setter `x-api-key` og fjerner `authorization` slik at `ANTHROPIC_CUSTOM_HEADERS` ikke kan bytte nøkkel. Andre headere derfra sendes fortsatt.
- SDK 1.12.0 trakk inn `@opentelemetry/api`, `json-schema-to-ts`, `standardwebhooks` og `ts-algebra`.
- 2026-12-05, etter gjennomgangen: `npm test` 517 bestått, `npm run typecheck` og `npm run build` ok. Kjøringen mot ekte modell er ikke gjort.

## Spec Change Log

- 2026-12-05, CHECKPOINT 1: Elias godkjente specen før implementering («Godkjenn og fortsett med hele spec-teksten beholdt»). Samtidig: underagenter tillatt i gjennomgangen etter implementeringen, og ingen push før klarsignal.

## Review Triage Log

Runde 1, 2026-12-05: tre underagenter (BH = blindjeger, EC = kanttilfeller, VG = verifikasjonshull).

| Funn | Vurdering | Rute | Grunnlag |
|---|---|---|---|
| BH1 `promptDir`/kobling i `main.ts` aldri kjørt | medium | patch | Samme rot som VG1. Prosesstest med falsk `fetch` lagt til; feil `promptDir` gjør den rød. |
| BH2 manglende eller feil mal gir `INTERNAL_ERROR` | false | avvist | Malen er sporet i Git, leses og fylles av testene og nå av prosesstesten. Et ødelagt repo feiler tydelig, og ingen vei dit er vist. |
| BH3 nøkkel med ugyldig tegn logges som `nettverk` | low | avvist | Brukeren får riktig `ANALYSIS_FAILED`; bare loggtypen er misvisende. Sjelden, og rettingen krever en ny vakt. |
| BH4 andre headere fra `ANTHROPIC_CUSTOM_HEADERS` sendes | low | patch | Kommentaren lovet for mye. Kommentar og README rettet; headerne sendes fortsatt. |
| BH5 loggen skiller ikke årsakene bak `ugyldig_svar`; README nevner ikke loggen | low | patch | README-setning lagt til. `stop_reason` i loggen er avvist: krever nytt felt, specen sier type og status. Aktuelt i 4.4. |
| BH6 hengende kall holder analysesperren | medium | utsatt | Tidsfristen hører til 4.2 etter storyens tekniske notater. Ført i `deferred-work.md`. |
| BH7 skrivefeil i `DEMO_MODE` gir vanlig modus og betalt kall | low | avvist | Bevisst og testet fra før; modus og ja/nei skrives ved oppstart. Rettingen krever ny vakt. |
| BH8 første AC prøvd med nøkkel satt | low | patch | Status og manuell registrering prøves nå i prosessen uten nøkkel og modell. |
| BH9 testen for manglende nøkkel sjekker lite | low | patch | Planfil og logg kontrolleres; serveren lukkes i `afterEach`. |
| BH10 FR-17-atferd uten test | low | patch | Tre mønstre lagt til (grønne fra start: vern mot regresjon). |
| BH11 malen sier ikke alt om motstridende datoer, merknadslengde og utdrag | maybe-false | avvist | Applikasjonen markerer slike verdier deterministisk. Om kvaliteten påvirkes, avgjøres i eval; ville vært low. |
| BH12 README-status motsier nytt avsnitt | low | patch | Statuslinjen rettet. |
| EC1 tom HTTP-kropp gir `INTERNAL_ERROR` | low | patch | Reprodusert av rød test; valgfri tilgang gir `ugyldig_svar`. |
| EC2 `null` i innholdslisten gir `INTERNAL_ERROR` | low | patch | Samme rot som EC1. |
| EC3 mal mangler ved oppstart | false | avvist | Som BH2. |
| EC4 ugyldig tegn i nøkkel | low | avvist | Som BH3. |
| EC5 `ANTHROPIC_CUSTOM_HEADERS`, også to skrivemåter av `x-api-key` | low | patch | Som BH4. To skrivemåter krever at brukeren bevisst setter begge. |
| EC6 svarkropp kan henge | medium | utsatt | Som BH6; påstanden om SDK-ens tidsgrense må kontrolleres i 4.2. |
| EC7 ekstra nøkler ved siden av `forslag` godtas | low | avvist | Ekstra nøkler kastes, listen kontrolleres strengt. Rettingen krever ny vakt. |
| EC8 `</dokument>` i dokumentteksten | medium | avvist | Kollisjonssikker avgrensning er Story 4.3. |
| EC9 `DEMO_MODE`-verdier | low | avvist | Som BH7. |
| EC10 SDK-en skriver modellnavnet i en advarsel for utgående modeller | low | avvist | Bekreftet i SDK-en; gjelder bare utgående modeller og viser verken nøkkel eller dokument. |
| VG1 koblingen i `main.ts` kan brytes uten rød test | medium | patch | Prosesstest lagt til og prøvd mot mutasjon. |
| VG2 avbrudd idet svaret kommer er utestet | low | patch | Test lagt til og prøvd mot mutasjon. |
| VG3 `openTelemetry: false` er utestet | low | patch | Test lagt til og prøvd mot mutasjon. |

## Design Notes

- Svarskjemaet pakkes som `{ forslag: RaattSvar }`, avledet fra `shared/` uten egen kopi; adapteren returnerer bare `forslag`. Sendes i `output_config.format` (JSON Schema).
- `output_config.effort: 'medium'` fast (testplanens metodikk); `thinking` utelates. Modellen må støtte effort og strukturert svar. Kontrollert mot offisiell dokumentasjon 2026-12-05 for `claude-haiku-5-5`, `claude-sonnet-5-5` og `claude-opus-5-5`.
- `max_tokens` = 16 000, ikke-strømmende; tenking teller med. Vurderes i eval.
- Ingen reservemodell ved avvisning (`fallbacks`): AC krever én forespørsel til modellen i `ANTHROPIC_MODEL`, og eval må kunne sammenligne modeller.
- Basisadressen settes fast, `authToken: null`, logging av.
- Branchen `feat/4-1-anthropic-analyse` er stablet på `feat/3-3a-analyse-api`; PR-en får den som base til #8–#10 er merget.

## Verification

**Commands:**
- `npm test` -- alle grønne, uten nøkkel og nett
- `npm run typecheck` -- ingen feil
- `npm run build` -- ok

**Manual checks:**
- Elias, med egen `.env`: `npm start`, analyser ett fiktivt testdokument mot ekte modell og gå gjennom forslagene i F7; noter dato, modell, instruksjonsversjon og utfall. Ikke verifisert før gjort og notert.
- Status 2026-12-07: ikke utført (ingen API-nøkkel). Utsettelsen og F7-/årshjuldelen av kriteriene er ført i `deferred-work.md`.

**Oppdatering 2026-12-13 (Elias, KI-assistert):** utsagnene over om at kjøringen mot ekte modell ikke er gjort, er historiske (2026-12-05). Siden da er den ekte modellen brukt gjennom samme adapter: SM-3-kjøringen 2026-12-12 (40 formelle kall, `claude-sonnet-5-5` og `claude-haiku-5-5`, `system.v2`; `docs/testplan/eval-2026-12-12/` og `docs/testplan/sm3-vurderingsgrunnlag-2026-12-12.md`) og TEKNISK-03 2026-12-13 gjennom opplasting i appen (Lars; `docs/testplan/teknisk-03-resultat-2026-12-13.md`). Den spesifikke kontrollen i «Manual checks» («Elias, med egen `.env` …») er ikke utført av Elias og er ikke ført som sådan; om SM-3/TEKNISK-03 regnes som tilstrekkelig erstatning, avgjør en uavhengig `bmad-code-review`. Frontmatter `status` står `done` i denne filen mens `sprint-status.yaml` sier `review`; rettingen til `review` ligger i PR #70. Story 4.1 er ikke `done`.

### Review Findings

Kjørt 2026-12-14 i Lars' økt (vindu C, KI-assistert) med fire kontekstfrie underagenter per story (Blind Hunter, Edge Case Hunter, Verification Gap, Acceptance Auditor), samme modell som hovedagenten. Lars godkjente oppstarten. Triagen er gjort av KI-agenten og er ikke kontrollert av et menneske. Underagentene og hovedagenten har ikke kjørt testsuiten, typecheck eller build i denne reviewen. Grunnlag: diffene fra merge-commitene, kontrollert mot koden på `0209345`. Ingen kode er endret, og ingen status er satt. Diff: PR #32 (merge `14a390d`). Verification Gap fant ingen hull. Ingen funn er vurdert som høy eller middels feil i produktkoden.

- [ ] [Review][Decision] Hvilket bevis dekker «gjennomgangen i F7 virker» og «årshjulet virker» i vanlig modus? (middels, verifikasjon) — Testene i diffen stopper ved API-et. «Manual checks» (Elias) er ikke ført som utført; TEKNISK-03 (Lars, 2026-12-13) gikk gjennom opplasting i appen, SM-3 gjorde det ikke. Gruppen må enten godta TEKNISK-03 som erstatning og føre hva som ble sett i F7 og årshjulet, eller kjøre kontrollen (krever betalt kall, ikke godkjent).
  - **Lars 2026-12-14:** godkjenner TEKNISK-03 som bevis for det testen faktisk dekker; ingen nye betalte kall. Ført slik TEKNISK-03 viser det: analyse mot ekte modell gjennom opplasting, forslag i gjennomgangen, HTML/kode som ren tekst, uvedkommende instruksjoner ignorert, ingenting lagret etter forkasting. **Ikke ført:** redigering, velg/fjern, lagring av godkjente forslag, kildeutdrag og markeringer i F7, og årshjulet i vanlig modus. Beslutningen står åpen til observasjonene er bekreftet, og «Manual checks» navngir Elias, så erstatningen trenger Elias' bekreftelse (bedt om på PR #87).
- [ ] [Review][Patch] Demo-modus-testen med nøkkel viser ikke at ingen forespørsel sendes: den mangler `falsk-fetch.mjs` og kontroll av at det ikke finnes noen `FALSK-FETCH`-linje (lav, test) [tests/server/startup.test.ts:208]
- [ ] [Review][Patch] `deferred-work.md` har utdaterte oppføringer for denne specen: «venter på nøkkel» og «kan ikke prøves ennå», selv om modellen er brukt og F1/F6/F7 er på `main` (lav, dokumentasjon) [_bmad-output/implementation-artifacts/deferred-work.md:46]
- [x] [Review][Defer] Instruksjonen har ingen regel for gjentakende aktiviteter, avlyste eller historiske datoer eller tabellrader delt over linjer (maybe-false; effekten er ikke målt) [prompts/analyse/] — deferred: endring av instruksjonen krever ny eval, og nye betalte kjøringer er ikke godkjent

Avvist (kort): ugyldig tegn i nøkkelen logges som `nettverk` (avvist før, BH3/EC4; nå med ett nytt forsøk, men uten kall til leverandøren); 408/409 regnes som `klient` (følger AD-9); mal mangler ved oppstart (avvist før, BH2/EC3); `ugyldig_svar` skiller ikke årsaker (avvist før, BH5); andre headere fra miljøet (rettet før, BH4/EC5); `</dokument>` i dokumentet (løst i Story 4.3); modellkrav til `output_config` (står i README); manglende README-avsnitt (finnes i koden, lå utenfor diffen).

Patch-punktene over (unntatt README, som tas på #74) er gjort i PR #89, ikke merget ennå.

### Supplerende testbevis 14.12.2026

Lars bekrefter 14.12.2026 følgende egne, menneskelige observasjoner fra TEKNISK-03 (13.12, vanlig modus, `claude-sonnet-5-5`, `system.v2`, commit `90f7964`): (1) markering av manglende, usikre eller ikke verifiserte felt; (2) kildeutdrag ved forslagene; (3) han redigerte et felt; (4) han valgte bort eller inn enkeltforslag; (5) årshjulet var uendret etter forkasting. Observasjonene er ført i etterkant, 14.12. Testen endte med forkasting og viser **ikke** at KI-genererte forslag kan lagres.

Vurdering mot akseptansekriteriene (KI, ikke vedtatt): «`demoMode: false`, og gjennomgangen i F7 virker» er dekket for visning, markeringer, kildeutdrag, redigering, utvalg og forkasting. Lagring og fullføring med forslag fra ekte modell er ikke observert; lagringsveien er den samme i begge moduser og er prøvd i demo-modus og automatisk, og gruppen må avgjøre om det holder. «Årshjulet og manuell registrering virker» uten nøkkel og modell dekkes ikke av TEKNISK-03 (kjørt med nøkkel). «Manual checks» navngir Elias; hans bekreftelse gjenstår.

## Ferdigstilling 2026-12-14

Kontroll mot ekte modell 14.12 bestått. Lave reviewfunn (test, dokumentasjon) utsatt; uavkryssede punkter står som utsatt.

Besluttet av Lars Tellef Risøy (og gruppen der det står). Endelig først etter godkjent PR fra et annet medlem, bekreftelse av unntakene og grønn CI. Grunnlag: `statusavstemming-2026-12-14.md`.
