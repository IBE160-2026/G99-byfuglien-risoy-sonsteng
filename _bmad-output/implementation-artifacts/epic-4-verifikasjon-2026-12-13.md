# Epic 4: samlet verifikasjon per story (2026-12-13)

**Hva dette er:** en kontroll av Story 4.1–4.4 mot kvalitetsportene i gruppens arbeidsregler (`AGENTS.md` › «Story-syklus og ferdig»), utført av Elias' KI-agent (Claude Code, Sonnet 5.5) natt til 14.12.2026 på `main` (`c81a905`) pluss de åpne PR-ene. Kontrollen leste spec-filer, PR-status og eksisterende testbevis; **ingen nye tester, API-kall eller manuelle kontroller er gjort**, og ingen status er endret her. `sprint-status.yaml` settes av BMAD-workflowene, ikke av dette dokumentet.

**Konklusjon:** ingen av Story 4.1–4.4 oppfyller alle kvalitetsportene ennå. Implementasjon, automatiske tester, CI og PR-godkjenning er på plass for alle fire. Det som mangler, er (a) en gyldig, uavhengig `bmad-code-review`-kjøring og beslutning om `done` for 4.1, 4.2 og 4.3 (og at gruppen bekrefter restrisikoene i 4.3), og (b) uavhengig kontroll av KI-loggene (flere er signert av Elias selv som forfatter). Epic 4 er derfor **ikke** tvunget til `done`.

Kontrollstatus (ikke BMAD-status): **REVIEW** for 4.1, 4.2, 4.3 og 4.4; **BESLUTNING** for gruppebekreftelsen av restrisikoene (4.3).

## Gjeldende `sprint-status.yaml` på `main`

| Story | `sprint-status.yaml` | Spec-frontmatter på `main` | Merknad |
| --- | --- | --- | --- |
| 4.1 | `review` | `done` | Uoverensstemmelse. Rettes til `review` i #70. |
| 4.2 | `review` | `done` | Uoverensstemmelse. Rettes til `review` i #67 (dette arbeidet). |
| 4.3 | `in-progress` | `in-progress` | Samsvar. |
| 4.4 | `in-progress` | `in-progress` | Samsvar. |
| `epic-4` | `in-progress` | – | – |

## Story 4.1: analysere dokument med Anthropic-språkmodellen

| Kontrollpunkt | Krav | Funn |
| --- | --- | --- |
| Implementasjon | Finnes på integrert kode | **Ja.** `server/adapters/anthropic/index.ts` og `prompt.ts`, `prompts/analyse/system.v2.md`; merget som #32 (2026-12-07). |
| Akseptansekriterier | Verifisert med dokumentert grunnlag | **Delvis.** Strukturert svar, ingen standardmodell (AD-9), nøkkel aldri logget og demo/vanlig modus er dekket av tester. Spec 4.1 krever i tillegg manuell kjøring mot ekte modell med notert dato, modell, instruksjonsversjon og utfall; den er **ikke ført i spec 4.1**. Grunnlag som nå finnes: SM-3-kjøringen 12.12 (40 formelle kall med `claude-sonnet-5-5` og `claude-haiku-5-5`, `system.v2`; `docs/testplan/eval-2026-12-12/` og `sm3-vurderingsgrunnlag-2026-12-12.md`) og TEKNISK-03 13.12 (Lars, gjennom opplasting i appen). Det gjenstår å føre dette i spec 4.1 og la en reviewer vurdere om det er tilstrekkelig. |
| Automatiske tester | Faktisk testbevis | `tests/server/anthropic-adapter.test.ts`, `anthropic-prompt.test.ts`, `analyze-anthropic.test.ts`, `anthropic-import.test.ts`. Siste fulle lokale kjøringer ført av andre økter 13.12: 2 524–2 528 tester, grønne unntatt der annet er notert (se `.logs/`); ikke kjørt på nytt i denne kontrollen. |
| Manuelle kontroller | Faktisk menneskelig resultat | Se akseptansekriterier. SM-3 og TEKNISK-03 er menneskelig kjørt (Lars). |
| BMAD-review | Gyldig workflow | **Mangler.** Ingen `bmad-code-review`-rapport i spec 4.1 (bare byggeøktens eget triage-lag). Åpent punkt i `issues.md` («`bmad-code-review` av Story 4.1 i fersk økt»). |
| CI | Grønn | Ja (Node 24 og 26) for #32. |
| PR | Uavhengig godkjent | Ja: #32 merget, Approve fra Lars. |
| KI-logg | Kontrollert | `2026-12-05-story-4-1-anthropic-analyse.md`: «Kontrollert av: Elias» (forfatteren selv), ikke av et annet gruppemedlem. |
| Restpunkter | Konkret dokumentert | Føre SM-3/TEKNISK-03 som grunnlag i spec 4.1; `bmad-code-review`; uavhengig KI-loggkontroll. |

## Story 4.2: tidsgrense, nytt forsøk og feilmeldinger

| Kontrollpunkt | Krav | Funn |
| --- | --- | --- |
| Implementasjon | Finnes på integrert kode | **Ja.** Server (frist 120 s, ett nytt forsøk, feilkoder): #34 (2026-12-08). Klientfrist 130 s (`ANALYSIS_CLIENT_WAIT_MS`): #66 (2026-12-13). |
| Akseptansekriterier | Verifisert | **Ja for server og klient i automatiske tester**; spec 4.2 har kriterietabell. Menneskelig: TEKNISK-03 normalflyt (ca. 5 s, innen 130 s) av Lars 13.12; ugyldig nøkkel som **agentprøve** (502 `ANALYSIS_FAILED`, logg uten nøkkel); **klientfristen på 130 s er bare automatisk verifisert**, en ekte hengende forespørsel er ikke prøvd. Valgt modell: `claude-sonnet-5-5` (SM-3). |
| Automatiske tester | Faktisk testbevis | `tests/server/analyse-frist.test.ts`, `analyze-frist.test.ts`, `tests/client/analyser-frist.test.ts` (falsk klokke: avbrudd ved 130 000 ms, ikke ved 129 999 ms, hengende svarkropp, avvist `fetch`). #66: 2 524 tester grønne ved merge (sesjonslogg 13.12). |
| Manuelle kontroller | Faktisk menneskelig resultat | TEKNISK-03 (Lars): se over. Gruppen må akseptere at bare ugyldig nøkkel er prøvd som agentprøve, og at kontrollen er utført av Lars i stedet for Elias (som spec-kriteriet sier). |
| BMAD-review | Gyldig workflow | **Mangler** uavhengig `bmad-code-review` av 4.2 (#66-review var teknisk review og Lars' Approve). |
| CI | Grønn | Ja (#34, #66). |
| PR | Uavhengig godkjent | Ja: #34 og #66 merget, Approve fra Lars. |
| KI-logg | Kontrollert | `2026-12-05-story-4-2-tidsgrense-og-nytt-forsok.md`: Elias (forfatter). `2026-12-11-story-4-2-klientfrist-130s.md`: **Lars, 13.12.** |
| Restpunkter | Konkret dokumentert | `bmad-code-review`; Elias' KI-logg fra 5.12 er ikke uavhengig kontrollert; analysefristen avbryter ikke synkront arbeid (restrisiko, se 4.3). |

## Story 4.3: robusthet mot ubetrodd innhold og prompt injection

| Kontrollpunkt | Krav | Funn |
| --- | --- | --- |
| Implementasjon | Finnes på integrert kode | **Ja.** #37 (2026-12-08), `testdata/TEKNISK-03_Ubetrodd_innhold_FIKTIV.docx`, avgrensning i prompten, docx-utpakkingsgrense. |
| Akseptansekriterier | Verifisert | AC1–AC6 oppfylt per spec 4.3 «Verifisering på `main`» (2026-12-11) med testhenvisninger; AC5 med én ikke-blokkerende observasjon. **AC7 delvis dokumentert:** Lars' menneskelige kjøring 13.12 (resultat i `teknisk-03-resultat-2026-12-13.md` og nå i README «Ubetrodd innhold»). Ikke ført av Lars: at kildeutdraget med koden står som «Verifisert», at filnavnet vises som tekst i statusteksten, at fullføring (ikke bare forkasting) lagrer bare godkjente forslag, og hva modellen returnerte i detalj. |
| Automatiske tester | Faktisk testbevis | `tests/server/ubetrodd-innhold.test.ts`, `anthropic-prompt.test.ts`, `anthropic-avgrensning-forsok.test.ts`, `tests/client/AnalyseF6.test.tsx`, `tests/server/klient-uten-html.test.ts`. |
| Manuelle kontroller | Faktisk menneskelig resultat | TEKNISK-03 mot Sonnet 5.5 (Lars): bestått uten avvik, én kjøring. |
| BMAD-review | Gyldig workflow | **Delvis.** `bmad-code-review` 2026-12-08 er ført i spec 4.3 (fire lag, funn patchet). Ikke gjentatt etter at klienten kom på plass; om det trengs, avgjør reviewer. |
| CI | Grønn | Ja for #37. #67 hadde grønn CI på forrige head; ny kjøring følger dagens oppdateringer. |
| PR | Uavhengig godkjent | #37 merget med Approve fra Lars. #67 (dokumentasjon) er godkjent av Lars. |
| KI-logg | Kontrollert | `2026-12-07-story-4-3-implementasjon.md` og `-review.md`: Elias (forfatter). `2026-12-11-nattokt-4-3-restrisiko-og-reviews.md`: **IKKE KONTROLLERT.** `2026-12-13-teknisk-03-resultat.md`: Lars. |
| Restpunkter | Konkret dokumentert | Tre restrisikoer (se under), AC7-punktene over, `bmad-code-review`/`done`-beslutning, uavhengig KI-loggkontroll. |

**Restrisikoer (forslag, ikke vedtatt):** (1) ingen egen grense for utpakket PDF-innhold, (2) ingen ekstra grense i `behandleSvar` i v1, (3) ingen `AbortSignal` i tekstuttrekket. Lars støtter (12.12) og Sebastian støtter (B5–B7, 13.12). **Elias' bekreftelse som arkitektureier er ikke gitt og ikke registrert.** Presiseringene som gjelder: fil- og tokengrenser begrenser ikke nødvendigvis utpakket PDF-innhold; analysefristen garanterer ikke avbrudd av synkront arbeid; en hengende analyse kan kreve omstart; lokal enkeltbrukerarkitektur og analysesperren (AD-8) begrenser konsekvensen.

## Story 4.4: måle KI-kvalitet mot fasit med `npm run eval`

| Kontrollpunkt | Krav | Funn |
| --- | --- | --- |
| Implementasjon | Finnes på integrert kode | **Ja.** `scripts/eval/` (matching, feltvurdering, rapport, `--sjekk-fasit`), #35 (2026-12-08). Fasit v0.3 i `testdata/eval/` (Lars; `docs/ki-logg/2026-12-10-eval-fasit-v03-publisering.md`). |
| Akseptansekriterier | Verifisert | **Delvis dokumentert.** Verktøyet er kjørt live 12.12 (Sonnet 5.5 og Haiku 5.5, fem kjøringer per dokument, fire fasitdokumenter) og rapportene ligger i `docs/testplan/eval-2026-12-12/`. Standardverdien `--runs` er 5 (`scripts/eval/args.ts`, i samsvar med testplan §3). Spec 4.4 sier fortsatt «ingen kjøring mot ekte modell» og lister Lars' og Elias' manuelle kontroller som gjenstående; det er foreldet (se oppdatering i specen), men om stikkprøven av rapporten for hånd er gjort, er ikke ført der. |
| Automatiske tester | Faktisk testbevis | `tests/server/eval-*.test.ts` (matching, feltvurdering, rapport, kjøring, fasit, args, skript). |
| Manuelle kontroller | Faktisk menneskelig resultat | SM-3-vurderingen er godkjent av Lars (12.12); tallene er omregnet fra rå-JSON i en KI-kontroll 12.12 (ikke menneskelig); «høyst ett felt å rette» er ikke vurdert av et menneske ennå (Lars 13.–14.12). |
| BMAD-review | Gyldig workflow | `bmad-code-review` 2026-12-07 (fire lag) er ført i spec 4.4; funn rettet. |
| CI | Grønn | Ja (#35). |
| PR | Uavhengig godkjent | #35 merget, Approve fra Lars. |
| KI-logg | Kontrollert | `2026-12-06-story-4-4-evalueringsverktoy.md` og `2026-12-07-story-4-4-code-review.md`: Elias (forfatter). `2026-12-12-live-eval-klargjoring.md`: Lars. |
| Restpunkter | Konkret dokumentert | Føre live-kjøringen som grunnlag i spec 4.4; Lars' vurdering av «høyst ett felt». (Unntaket «bare `server/main.ts` kobler porter til adaptere» for `scripts/eval/` er ført i spinen og `.memlog.md` som gruppevedtak 2026-12-07 og i `AGENTS.md`; det eldre punktet om `bmad-correct-course` i `issues.md` er dermed foreldet.) |

## Tverrgående kontroll

| Tema | Funn |
| --- | --- |
| Valgt modell | `claude-sonnet-5-5` (SM-3, 12.12). Muntlig godkjent av gruppen (meddelt av Lars); Sebastians skriftlige bekreftelse står som åpent punkt (`issues.md`). Modellnavnet står ikke som standard i produksjonskoden (AD-9). |
| Analysefrister | Server 120 s, klient 130 s (`shared/grenser.ts`); automatisk verifisert; ekte hengende forespørsel ikke prøvd; fristen avbryter ikke synkront uttrekk (restrisiko). |
| Nytt forsøk | Ett nytt forsøk bare for nettverk, 429 og 5xx, felles `AbortSignal`, `maxRetries: 0` i SDK-en; dekket av tester. |
| Feilmeldinger | Én norsk melding per analysekode i `shared/feilkoder.ts`. **FR-20:** tre klientmeldinger (ingen forbindelse, uleselig svar, `INTERNAL_ERROR`) mangler demo-modus-setningen på `main`; rettelsen er #78 (Lars), ikke merget. Det er også grunnen til at 3.3b ikke settes til `done`. |
| Ubetrodd innhold | Se 4.3; ren tekst i klienten, `dangerouslySetInnerHTML` og tilsvarende er søkt og testet bort (`klient-uten-html.test.ts`). |
| Evalueringsverktøyets dokumentasjon | README (avsnittet om `npm run eval` under «Utvikling») beskriver `--runs` (standard 5), `--sjekk-fasit`, rapportmappen og at verktøyet ikke velger modell. Ikke endret i denne kontrollen. |
| Sporbarhet | Spec-filene har egne kriterietabeller mot `epics.md`; SM-2-krysslisten (FR/NFR/C → story → test) eies av Lars (#51, utkast) og er ikke gjennomgått her. |

## Hva som må til for `done` (per story)

1. **4.1, 4.2:** uavhengig `bmad-code-review` i fersk økt (helst av Lars eller Sebastian), føring av SM-3/TEKNISK-03 som manuelt grunnlag i spec, uavhengig kontroll av Elias' KI-logger fra 5.12; deretter `done` via workflowen.
2. **4.3:** i tillegg gruppebekreftelse av restrisikoene (Elias mangler), Lars' supplering av AC7-punktene (eller at gruppen aksepterer dem som ikke prøvd), og kontroll av KI-loggen `2026-12-11-nattokt-4-3-restrisiko-og-reviews.md`.
3. **4.4:** føring av live-kjøringen i spec, stikkprøve av rapporten for hånd (hvis ikke gjort), Lars' vurdering av «høyst ett felt», .
