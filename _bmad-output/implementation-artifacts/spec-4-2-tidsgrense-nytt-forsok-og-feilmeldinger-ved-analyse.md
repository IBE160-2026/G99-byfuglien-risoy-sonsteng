---
title: 'Story 4.2: Tidsgrense, nytt forsøk og feilmeldinger ved analyse'
type: 'feature'
created: '2026-12-05'
status: 'done'
route: 'dispatch'
review_loop_iteration: 0
baseline_commit: '58c77cd041df21c9af829d39ff3618160ad576be'
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-4-context.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** En analyse har ingen frist: henger uttrekket, språkmodellen eller svarkroppen, venter appen og holder analysesperren. En forbigående feil gir straks `ANALYSIS_FAILED`.

**Approach:** Kjernen får én frist på 120 s for hele analysen, høyst ett nytt forsøk ved nettverksfeil, 429 og 5xx, og koden `ANALYSIS_TIMEOUT`. Akseptansekriteriene er server- og `shared`-delen av Story 4.2 i `epics.md`. Beslutning (Elias 2026-12-05): de tre kriteriene om F6 (feiltilstanden, «Prøv igjen», «Lukk»/Esc) og kriteriet om at klientens ventetid gir samme tilstand, tas i en egen PR etter Story 3.3b.

## Boundaries & Constraints

**Always:** Frist og pause kan injiseres (AD-14). Ett `AbortSignal` per analyse dekker begge forsøk. Nytt forsøk ligger bare i `server/core/`, sender samme tekst, og SDK-en beholder `maxRetries: 0`. Bare én analyse kjører om gangen (AD-8). Hver melding står bare i `shared/feilkoder.ts`. `ANALYSIS_TIMEOUT` har meldingen «Analysen tok for lang tid og ble avbrutt. Planen er uendret. Prøv igjen. Demo-modus finnes for støttede testdokumenter.» ([FORELØPIG], godkjennes av Sebastian). Storyen blir stående `in-progress` i `sprint-status.yaml` til F6-delen er levert, også etter gjennomgangen av denne delen. Nøkkel, dokumenttekst og modellsvar logges aldri. Test først (G4).

**Never:** Endringer i `client/` eller andre deler av Story 3.3b. Mer enn ett nytt forsøk. Lesing av `Retry-After`. Avbryt-knapp. Egen tråd eller prosess for tekstuttrekket. Andre nye feilkoder. Endret feilklassifisering i adapteren. Avgrensning av dokumenttekst (4.3), eval (4.4) eller automatisk demo-modus. Ekte språkmodell eller nett i `npm test`.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Leverandøren henger | Frist nådd, også om leverandøren overser signalet | Signalet avbrytes, sent svar brukes ikke, ny analyse mulig straks | `ANALYSIS_TIMEOUT` |
| Svarkroppen henger | Svarhodene mottatt | Som over, og lesingen avbrytes | `ANALYSIS_TIMEOUT` |
| Forbigående, så svar | `nettverk`, `rate_limit` eller `server`, deretter gyldig | Forslag som vanlig, to kall | N/A |
| Forbigående, så feil | Andre kall feiler også | Aldri et tredje kall | `ANALYSIS_FAILED` |
| Ikke forbigående | `auth`, `klient`, `ugyldig_svar` eller strukturfeil | Ett kall | `ANALYSIS_FAILED` |
| Frist under pause eller andre forsøk | Tiden går ut | Samlet tid holder fristen; ingen nye kall | `ANALYSIS_TIMEOUT` |
| Uttrekket henger | Ikke ferdig ved fristen | Leverandøren kalles aldri. Sperren holdes til uttrekket faktisk er ferdig | `ANALYSIS_TIMEOUT`, deretter `ANALYSIS_BUSY` så lenge det varer |
| Andre feil | Avvist dokument, ukjent demo-dokument, modell mangler | Uendret, ingen nytt forsøk | Dagens kode |

</frozen-after-approval>

## Code Map

- `server/core/analyse.ts` -- pipeline og sperre; `finally` frigjør i dag når `kjor` er ferdig. Frist hører hit. `AnalyseAdaptere` er veien inn for kort frist i tester.
- `server/core/forslag.ts` -- `lagAktivitetsforslag` gjør det ene leverandørkallet; nytt forsøk skal bare omslutte det, så strukturkontrollen aldri gir nytt forsøk.
- `server/core/ports.ts` -- `LeverandorFeil.feiltype` styrer nytt forsøk; uendret.
- `server/adapters/anthropic/index.ts` -- sender signalet til SDK-en og kaster `signal.reason`; uendret. SDK 1.12.0 (`client.js`, `fetchWithTimeout`) kobler signalet til forespørselens kontroller; at det virker under lesing av svarkroppen skal bevises med test.
- `server/http/analyze.ts` -- sender et signal som aldri avbrytes; kommentaren oppdateres.
- `server/http/error-handler.ts` -- `ANALYSESTATUS`, `describeForLog`.
- `shared/grenser.ts`, `shared/feilkoder.ts` -- konstanter, kode og melding.
- `shared/api.ts` -- statuslisten i toppkommentaren.
- `tests/shared/feilkoder.test.ts` -- låser i dag kodelisten og hvilke to meldinger som har demo-setningen.
- `tests/server/helpers.ts`, `analyze-anthropic.test.ts` -- gjenbruk `postBytes`, falsk klient, loggfangst og kontrolldokumentene.
- `client/src/` -- har verken opplasting eller F6; røres ikke.
- `README.md` › «Vanlig modus med språkmodellen»; `deferred-work.md` -- punktene om frist fra 3.1, 3.3a (W1) og 4.1.

## Tasks & Acceptance

**Execution (hver rad: test først, se rød av riktig grunn, så grønn, så refaktorer):**
- [x] `shared/grenser.ts`, `shared/feilkoder.ts` + `tests/shared/feilkoder.test.ts` -- `ANALYSIS_DEADLINE_MS` = 120 000, `ANALYSIS_CLIENT_WAIT_MS` = 130 000, `ANALYSIS_TIMEOUT` med melding.
- [x] `server/core/analyse.ts` + `tests/server/analyse-frist.test.ts` -- frist over hele kjeden, sent svar forkastes, sperreregelen i matrisen.
- [x] `server/core/nytt-forsok.ts` + samme testfil -- ett nytt forsøk etter matrisen, med avbrytbar pause.
- [x] `server/http/error-handler.ts`, `analyze.ts`, `shared/api.ts` + `tests/server/analyze-frist.test.ts` -- status 504; over HTTP: planfilen byte-lik etter hver feil, ny analyse virker, loggen uten nøkkel og dokumenttekst, og ved `auth` hint om å kontrollere `ANTHROPIC_API_KEY`.
- [x] `tests/server/anthropic-adapter.test.ts` -- ekte SDK med falsk `fetch` der svarkroppen henger: avbrudd stopper lesingen.
- [x] `README.md`, `_bmad-output/implementation-artifacts/deferred-work.md` -- beskriv frist og nytt forsøk; oppdater de utsatte punktene, og før F6-kriteriene som utsatt til etter 3.3b.

**Acceptance Criteria:**
- Given en analyse som feiler med tidsgrense, 401, 429 to ganger eller ugyldig svar, when brukeren fortsetter, then serveren kjører, `GET /api/activities` gir samme plan, og ny analyse virker.
- Given feilkodene i `shared/`, when meldingene leses, then bare `ANALYSIS_TIMEOUT`, `ANALYSIS_FAILED` og `MODEL_NOT_CONFIGURED` slutter med demo-setningen, og `ANALYSIS_FAILED` har uendret tekst.
- Given konstantene, when testen sammenligner dem, then klientens ventetid er minst fristen pluss 10 s.

## Implementation Notes

- Implementert direkte i økten; underagenter var bare gitt klarsignal for gjennomgangen. Baseline: 517 tester grønne.
- Test først: kode-, meldings- og konstanttestene var røde (5) før `shared/` ble endret. Frist og nytt forsøk fikk testene samlet i `analyse-frist.test.ts` (19 røde) før `analyse.ts` og `nytt-forsok.ts`. HTTP-testene var røde (4) før status 504 og logghintet.
- SDK-testen med hengende svarkropp var grønn fra første kjøring, siden adapteren alt sendte signalet. Prøvd mot mutasjon: uten signalet til SDK-en blir den rød. Falsk `fetch` går mot en lokal server på `127.0.0.1`, så den ekte lesingen av svaret prøves.
- Leverandøren får nå kjernens sammensatte signal (kallerens og fristen). To eksisterende forventninger er endret: signalidentiteten i `analyse.test.ts` og logglinjen for manglende nøkkel i `analyze-anthropic.test.ts`.
- 2026-12-05, før gjennomgangen: `npm test` 559 bestått, `npm run typecheck` og `npm run build` ok.
- 2026-12-05, etter gjennomgangen: tre nye tester for blokkerende uttrekk var røde og ble grønne. `npm test` 562 bestått, `npm run typecheck` og `npm run build` ok. Kjøringen mot ekte modell er ikke gjort.
- Sprintstatus stod bevisst som `in-progress` (ikke `review`) til F6-delen var levert.
- 2026-12-11, klientfristen (Elias, `feat/4-2-klientfrist-130s`): `analyserDokument` i `client/src/analyse/analyser.ts` har én frist på `ANALYSIS_CLIENT_WAIT_MS` (130 s) som dekker både svarhodene og lesingen av svarkroppen. Ved fristen avbrytes `fetch` via `AbortController`, og utfallet er `feil` med `ANALYSIS_TIMEOUT` og meldingen fra `shared/feilkoder.ts` (samme tilstand som serverens 504). Mønsteret er det samme som i `medFrist.ts`, som ikke gjenbrukes direkte fordi den har fast frist `KLIENT_FRIST_MS` (30 s) for lagringskall. Tidtakeren ryddes ved normalt svar og ved avvist `fetch`; avvist `fetch` før fristen er fortsatt «ingen forbindelse». Ingen endring i F6: den viser utfallet `feil` med «Prøv igjen» og «Lukk»/Esc (dekket av `tests/client/AnalyseF6.test.tsx`). Nye tester i `tests/client/analyser-frist.test.ts` (falsk fetch og falsk klokke): normal flyt, avbrudd ved 130 s (ikke ved 130 s − 1 ms), hengende svarkropp og avvist `fetch`. Storyen står som `review` i `sprint-status.yaml` til uavhengig code review og øvrige kvalitetsporter er oppfylt. Testene ble skrevet etter implementasjonen (dokumentert avvik fra TDD-regelen G4). Kjent restrisiko: etter klientfristen kan serveren holde analysesperren til sin egen frist er ute, så «Prøv igjen» kan gi `ANALYSIS_BUSY` (AD-8, ført i `deferred-work.md`). Gjenstående manuell kontroll mot ekte modell står under Verification.

## Spec Change Log

- 2026-12-05, CHECKPOINT 1: Elias godkjente specen før implementering («Godkjenn og fortsett»), med hele teksten beholdt selv om den er over 1600 tokens. Samtidig: underagenter tillatt i gjennomgangen etter implementeringen. Ingen push eller innlegg på GitHub uten klarsignal.

## Review Triage Log

Runde 1, 2026-12-05: tre underagenter (BH = blindjeger, EC = kanttilfeller, VG = verifikasjonshull). VG fant ingen verifikasjonshull. BH1 og EC1/EC4 har samme rot, det samme har EC5 og BH5, EC2 og BH6, og EC3 og BH2.

| Funn | Vurdering | Rute | Grunnlag |
|---|---|---|---|
| BH1 fristen håndheves ikke når uttrekket blokkerer forbi den | medium | patch | Bekreftet av tre røde tester: teksten ble sendt og svaret godtatt etter fristen. Klokken sjekkes nå etter uttrekket. |
| BH2 andre forsøk mangler vakt for `signal.reason` | false | avvist | Porten `AnalysisProvider` krever at leverandøren kaster `signal.reason`; begge adapterne gjør det. Utslaget krevde en leverandør som bryter porten. |
| BH3 adapterens toppkommentar sier ett kall per analyse | low | patch | Stemte ikke lenger. Kommentaren er rettet; ingen kodeendring i adapteren. |
| BH4 nytt forsøk og tidsavbrudd setter få spor i terminalen | low | avvist | Sluttfeilen logges med type og status, og README sier at en analyse kan gi to kall. Mer logging krever en ny loggvei i kjernen. |
| BH5 «Prøv igjen» gir `ANALYSIS_BUSY` når uttrekket henger | low | avvist | Både atferden og meldingen står i den frosne delen. Tas med når Sebastian vurderer ordlyden. |
| BH6 frakobling fra klienten avbryter ikke analysen | low | utsatt | Ruten har aldri avbrutt ved frakobling (siden 3.3a). Ført i `deferred-work.md`. |
| BH7 ukjente feil klassifiseres som `nettverk` og prøves på nytt | low | avvist | Endret klassifisering i adapteren er utelukket i den frosne delen. Ingen ekstra betalt kall er påvist. |
| BH8 nytt forsøk ser ikke på gjenstående tid | low | patch | Atferden følger matrisen. README lovet «nøyaktig én gang til»; setningen er rettet. |
| BH9 kommentar og konstant ligger foran klienten | low | patch | Kommentaren i `feilkoder.ts` er rettet. Egen konstant står, og testen vokter forholdet til fristen. |
| BH10 opprydding i HTTP-testen avhenger av at kontrollen består | low | patch | Opprydding skjer nå før kontrollen av loggen. |
| BH11 dokumentasjonen av sperren nevner ikke avbrudd | low | patch | Kommentaren nevner nå både tidsavbrudd og avbrudd. |
| EC1 synkront arbeid forbi fristen | medium | patch | Som BH1. |
| EC2 frakobling under analyse, pause eller kall | low | utsatt | Som BH6. |
| EC3 signal avbrutt under andre forsøk | false | avvist | Som BH2. |
| EC4 påstanden «sent svar forkastes» holder ikke ved blokkering | medium | patch | Som BH1. |
| EC5 «ny analyse virker» holder ikke mens uttrekket henger | low | avvist | Som BH5. |

## Design Notes

- Pausen før nytt forsøk er 1 s, fast konstant i kjernen.
- Fristen starter når kjernen får filen, så uttrekket teller med.
- Sperren under et hengende uttrekk følger AD-8: uttrekket kan ikke avbrytes, og å slippe sperren ville gitt to analyser samtidig. Et uttrekk som aldri blir ferdig, krever omstart.
- Kjent grense: synkront regnearbeid i uttrekket utsetter tidtakeren til arbeidet slipper hendelsesløkken.
- `ANALYSIS_TIMEOUT` får HTTP 504 og kastes som `AnalyseAvvistError`.
- Branchen er stablet på `feat/4-1-anthropic-analyse`; PR-en får den som base.

## Verification

**Commands:**
- `npm test` -- alle grønne, uten nøkkel og nett
- `npm run typecheck` -- ingen feil
- `npm run build` -- ok

**Manual checks (ikke verifisert før gjort og notert):**
- Elias, med egen `.env` og fiktivt testdokument: én analyse mot ekte modell, noter tidsbruk mot fristen; én med bevisst feil nøkkel: `ANALYSIS_FAILED`, logghint uten nøkkelverdi.

## Verifisering av F6-delen på `main` (2026-12-11)

Kontrollert mot Story 4.2 i `epics.md` etter at 3.3b er på `main` (#45, #58). Ingen produktkode er endret.

| Kriterium | Status på `main` |
|---|---|
| Serverdelen (frist, nytt forsøk, feilkoder, meldinger) | Oppfylt, se over |
| F6 viser feiltilstand med meldingen fra serveren, i aria-live (`role="status"`) | Oppfylt (`AnalyseModal.tsx`, `AnalyseF6.test.tsx`, tabellen over feilkoder med `ANALYSIS_TIMEOUT` → 504) |
| «Prøv igjen» er primærknapp, «Lukk» sekundærknapp; ingen forslag, ingen gjennomgang, plan uendret | Oppfylt |
| «Prøv igjen» starter ny analyse av samme fil | Oppfylt |
| «Lukk» eller Esc lukker F6 og gir fokus til «Last opp dokument» | Oppfylt (test «Esc etter avsluttet analyse …») |
| **Klientens ventetid (≥ 130 s, `ANALYSIS_CLIENT_WAIT_MS`) gir samme tilstand som `ANALYSIS_TIMEOUT`** | **Ikke oppfylt.** `analyserDokument` (`client/src/analyse/analyser.ts`) kaller `fetch` uten frist, og kommentaren der sier at ventetiden hører til 4.2. Konstanten finnes i `shared/grenser.ts` og er bare brukt i `tests/shared/feilkoder.test.ts` |

Storyen kan derfor ikke settes til `done` ennå. Det som gjenstår: bruk `ANALYSIS_CLIENT_WAIT_MS` i klienten (samme frist-mønster som `client/src/lagring/medFrist.ts`), vis meldingen for `ANALYSIS_TIMEOUT` fra `shared/` i F6, og test det med falske tidtakere. Sprintstatus står derfor fortsatt som `in-progress`.

**Oppdatering 2026-12-13:** klientfristen er levert i PR #66 (`feat/4-2-klientfrist-130s`, merget til `main` 2026-12-13), som setter storyen til `review`. Beskrivelsen over gjelder `main` før #66. Story 4.2 er ikke `done` før uavhengig review, manuell kontroll mot ekte modell og øvrige kvalitetsporter er oppfylt.

**Resultat av manuell kontroll (2026-12-13):** kilde `docs/testplan/teknisk-03-resultat-2026-12-13.md` (PR #77, Lars).
- **Normalflyt mot ekte modell (menneskelig, Lars, godkjent av ham):** `claude-sonnet-5-5`, `prompts/analyse/system.v2.md`, `TEKNISK-03_Ubetrodd_innhold_FIKTIV.docx`, kode fra #66 (commit `90f7964`, vanlig modus; #66 er senere merget til `main` som `c73ddd1`). Analysen tok ca. 5 s og var ferdig innen 130 s; ingen avvik. Spec-kriteriet sier «Elias»; kontrollen er utført av Lars.
- **Ugyldig nøkkel (agentprøve, ikke menneskelig):** HTTP 502 `ANALYSIS_FAILED` med meldingen «Analysen kunne ikke gjennomføres …»; serverloggen sa «LeverandorFeil (auth, HTTP 401) – kontroller ANTHROPIC_API_KEY» og hadde ikke nøkkelverdien (0 treff på søk). Kallet ble avvist uten kostnad.
- **Klientfristen på 130 s:** automatisert verifikasjon (`tests/client/analyser-frist.test.ts`), ikke manuelt prøvd. En ekte hengende forespørsel over 130 s er ikke prøvd; kjøringen på 5 s viser bare at normalflyten ligger langt under fristen.
- **Status:** Story 4.2 står `review`. `done` krever uavhengig `bmad-code-review`, godkjent PR og kontrollert KI-logg, og at gruppen aksepterer at bare ugyldig nøkkel er prøvd som agentprøve og at kontrollen er utført av Lars i stedet for Elias.

### Review Findings

Kjørt 2026-12-14 i Lars' økt (vindu C, KI-assistert) med fire kontekstfrie underagenter per story (Blind Hunter, Edge Case Hunter, Verification Gap, Acceptance Auditor), samme modell som hovedagenten. Lars godkjente oppstarten. Triagen er gjort av KI-agenten og er ikke kontrollert av et menneske. Underagentene og hovedagenten har ikke kjørt testsuiten, typecheck eller build i denne reviewen. Grunnlag: diffene fra merge-commitene, kontrollert mot koden på `0209345`. Ingen kode er endret, og ingen status er satt. Diff: merge-commitene `48f0780`, `a239d3a` og `c73ddd1`. Verification Gap fant ingen hull. Akseptanserevisoren fant ingen brudd på akseptansekriteriene eller I/O-matrisen i produktkoden.

- [ ] [Review][Decision] Godtar gruppen at normalflyten mot ekte modell er kontrollert av Lars (ikke Elias), og at ugyldig nøkkel bare er prøvd av en agent? — Specen setter dette selv som vilkår for `done`.
  - **Lars 2026-12-14:** godkjenner bruk av eget testbevis for normalflyten (TEKNISK-03 del A), forutsatt at testkravet ikke uttrykkelig krever en annen testperson. «Manual checks» sier «Elias, med egen `.env`», så forutsetningen er ikke oppfylt uten Elias' bekreftelse (bedt om på PR #87). Feil API-nøkkel er prøvd i en **KI-assistert teknisk kontroll** (TEKNISK-03 del B); det er ikke en menneskelig test.
- [ ] [Review][Patch] Testen for hengende svarkropp heter «avbryter også …», men kontrollerer ikke at signalet ble avbrutt; uten `avbryter.abort()` i den fasen ville den fortsatt bestå (lav, test) [tests/client/analyser-frist.test.ts:51]
- [ ] [Review][Patch] `if (err !== frakoblet.reason) throw err;` svelger en avvisning med `undefined` mens klienten er tilkoblet; krev også `frakoblet.aborted` (lav; krever en adapter eller uttrekker som avviser uten feilobjekt) [server/http/analyze.ts]
- [ ] [Review][Patch] Kommentaren sier at klienten «is to use» teksten ved egen frist; det er gjort (triviell) [shared/feilkoder.ts:64]
- [ ] [Review][Patch] `deferred-work.md`: F6-oppføringen sier fortsatt at klientens ventetid gjenstår (lav, dokumentasjon) [_bmad-output/implementation-artifacts/deferred-work.md:312]
- [ ] [Review][Patch] README beskriver serverfristen på 120 s, men ikke klientens 130 s, at lukking eller omlasting av fanen avbryter analysen, eller at et avbrutt kall likevel kan bli fakturert (lav, dokumentasjon) [README.md:67]

Avvist (kort): første leverandørfeil logges ikke, og `Retry-After` leses ikke (avvist før, BH4; `Retry-After` er utelukket i specen); ukjente feil prøves på nytt (avvist før, BH7); «Prøv igjen» gir `ANALYSIS_BUSY` og ingen logg når uttrekket henger (avvist før, BH5/EC5; står i README); hengende eller synkront uttrekk (egen tråd er utelukket i specen); ingen avbryt-knapp (utelukket); opplastingstid innenfor 10 s margin (lokal app); 408/409 (følger AD-9); ingen test for brudd midt i opplastingen, og 100 ms/1 s ventetid i tester (ingen observert feil); test skrevet etter koden (ført som avvik 2026-12-11); utdatert restrisikonotat i specen (retting av spec-tekst føres ikke som funn).

Patch-punktene over (unntatt README, som tas på #74) er gjort i PR #89, ikke merget ennå.

### Supplerende testbevis 14.12.2026

Lars bekrefter 14.12.2026 følgende egne, menneskelige observasjoner fra TEKNISK-03 (13.12, vanlig modus, `claude-sonnet-5-5`, `system.v2`, commit `90f7964`): (1) markering av manglende, usikre eller ikke verifiserte felt; (2) kildeutdrag ved forslagene; (3) han redigerte et felt; (4) han valgte bort eller inn enkeltforslag; (5) årshjulet var uendret etter forkasting. Observasjonene er ført i etterkant, 14.12. Testen endte med forkasting og viser **ikke** at KI-genererte forslag kan lagres.

Observasjonene endrer ikke bildet for 4.2: «Manual checks» er dekket av analysetiden (ca. 5 s, Lars) og den KI-assisterte prøven med feil nøkkel. Elias' bekreftelse på alternativ testperson gjenstår.

## Ferdigstilling 2026-12-14

Kontroll med ugyldig nøkkel 14.12 bestått (Lars som testperson, godtatt av Elias). Lave reviewfunn utsatt, blant dem README om 130 s og lukking av fanen.

Besluttet av Lars Tellef Risøy (og gruppen der det står). Endelig først etter godkjent PR fra et annet medlem, bekreftelse av unntakene og grønn CI. Grunnlag: `statusavstemming-2026-12-14.md`.
