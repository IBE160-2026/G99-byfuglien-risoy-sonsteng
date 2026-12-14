# Teknisk KI-review av Lars' PR-er (nattøkt 13.–14.12.2026)

**Hva dette er:** teknisk kontroll av PR-ene under, utført av Elias' KI-agent (Claude Code, Sonnet 5.5) mot GitHub-status kl. ca. 22:30 13.12.2026. Det er **ikke** en menneskelig Approve og er ikke postet på GitHub. Der en Approve er aktuell, må Elias gi den selv; kommandoene står under hver PR. KI-agenten har ikke registrert noen godkjenning på noens vegne.

## #78: FR-20, demo-modus-informasjon ved alle analysefeil (Story 3.3b)

Head `7cf3705` (Lars), base `main`, CI grønn (Node 24 og 26), `CLEAN`, ingen reviews. Sebastian godkjente ordlyden (B8, kommentar 13.12 19:14).

**Det som ble kontrollert**

- **Diff:** tre filer (`client/src/analyse/analyser.ts`, `shared/feilkoder.ts`, `tests/client/analyser-demo-info.test.ts`), +53/−9.
- **Gjenbruk av `DEMO_SETNING`:** ja. Konstanten eksporteres fra `shared/feilkoder.ts:59` og importeres i `client/src/analyse/analyser.ts`; setningen er ikke kopiert inn i `client/`.
- **Dekning av de tre feilene:** ingen forbindelse (6a, `analyser.ts:16`), uleselig svar (6b, `analyser.ts:19`) og `INTERNAL_ERROR` (`analyser.ts:92`). Testfilen har ett tilfelle for hver, og et negativt tilfelle (`NO_TEXT` får ikke setningen). Avviste filer og `ANALYSIS_BUSY` er bevisst uendret, i samsvar med PR-teksten.
- **TDD-grunnlag:** PR-teksten oppgir tre røde tester før endringen; ikke etterprøvd her (commit-historikken har rettingen og testen i samme commit `079a27a`).
- **Tester (egen kjøring, ikke fra CI):** `git worktree` på `7cf3705`, Node v24.22.3, macOS: `npm run typecheck` grønn, `npm test` **97 filer, 2528 av 2528 bestått** (104 s), `npm run build` grønn. Det er en fullstendig kjøring på én maskin, kjørt alene.
- **De to feilene Lars rapporterte (2526/2528):** ikke reproduserbare her. Lars' egen logg (#76, 13.12 kl. 14:50) viser at de samme to langsomme UI-testene (`App.test.tsx` «1999 og 2100» og et `planFor`-tilfelle) feilet også i en annen kjøring under last, og at en eksklusiv kjøring ga 2520/2520. Min rene kjøring støtter tolkningen «tidsavbrudd under last, ikke regresjon». Det er **ikke bevist**: to kjøringer på to maskiner, og jeg vet ikke hvilke to tester som feilet hos Lars.
- **Integrasjon med #64:** `git merge-tree` mot `origin/planning/ux-polering-2026-12-11` (`c692b5f`) gir ingen konflikt, selv om begge berører `client/src/analyse/analyser.ts`.

**Funn**

| # | Fil og linje | Alvorlighet | Funn | Anbefalt retting |
| --- | --- | --- | --- | --- |
| 1 | PR-en (ingen fil) | **Middels (prosess)** | PR-en har ingen KI-logg. AGENTS.md og KI-logg-README krever en kontrollert KI-logg for økter med vesentlig KI-bruk, og en story er ikke `done` uten den. `docs/ki-logg/2026-12-13-sluttforing-66-og-sensorkontroll.md` nevner ikke FR-20 eller #78. | Lars legger KI-loggen for FR-20-økten på branchen før merge. |
| 2 | `tests/client/analyser-demo-info.test.ts` | Lav | Testene sjekker at meldingen *inneholder* `DEMO_SETNING`, ikke hele den godkjente ordlyden for 6a/6b. Endres en av de godkjente setningene senere, fanger testen det ikke. | Valgfritt: assert hele teksten for 6a og 6b. Ikke blokkerende. |
| 3 | `client/src/analyse/analyser.ts:92` | Lav (observasjon) | Setningen legges bare til `INTERNAL_ERROR`. Andre `FeilSvar`-koder fra analyse-endepunktet (for eksempel 403 `VALIDATION_FAILED` fra vert-/Origin-sjekken) vises uten setningen. FR-20 gjelder «utilgjengelig, feiler eller ugyldig svar»; 403 er en feilkonfigurasjon av forespørselen, og er rimelig utenfor omfanget, men beslutningen er ikke dokumentert. | Notér i PR-teksten at 403 er bevisst utenfor, eller bekreft med Sebastian. |
| 4 | `shared/feilkoder.ts:59` | Info | I demo-modus vil `INTERNAL_ERROR` også vise «Demo-modus finnes …» selv om brukeren allerede er i demo-modus. Samme oppførsel som eksisterende `ANALYSIS_FAILED`; ingen endring ønsket. | Ingen. |

**Merge-beredskap: nesten klar.** Teknisk grunnlag er godt (CI grønn, min lokale kjøring grønn, ingen konflikt mot #64). Gjenstår: (1) **menneskelig Approve fra et annet gruppemedlem enn Lars** (Elias eller Sebastian; Sebastian har godkjent ordlyden, ikke PR-en), (2) KI-logg for økten (funn 1). Merge #78 før #64 (Sebastians anbefaling i kommentar B8). Når #78 er merget og verifisert, kan Story 3.3b settes til `done` via workflowen (se #70).

**Ferdig reviewkommentar (til Elias, hvis Elias vil poste den):**

> Teknisk kontroll (KI-assistert, Claude Code, på vegne av Elias; ikke en godkjenning). Kjørte `7cf3705` i en egen worktree: `npm run typecheck` ok, `npm test` 97 filer / 2528 av 2528 bestått (Node 24.22.3, macOS, kjørt alene), `npm run build` ok. `DEMO_SETNING` gjenbrukes fra `shared/`, ikke kopiert. De tre feilene (ingen forbindelse, uleselig svar, `INTERNAL_ERROR`) og kontrolltilfellet for avvist fil er dekket; merge-tree mot #64 (`c692b5f`) gir ingen konflikt. De to feilene fra Lars' lokale kjøring (2526/2528) lot seg ikke gjenskape; sannsynlig tidsavbrudd under last, ikke bevist. Funn: (1) PR-en mangler KI-logg for FR-20-økten (middels); (2) testene sjekker bare `toContain(DEMO_SETNING)` (lav); (3) 403 `VALIDATION_FAILED` får ikke setningen. Bekreft at det er bevisst (lav). Ingen blokkerende kodefunn.

Elias gir selv Approve når han har lest diffen: `gh pr review 78 --approve --body "<tekst>"`. KI-agenten har ikke kjørt den.

## #75: konsistensgjennomgang (docs/konsistens-2026-12-13)

Head `bf77065`, `CLEAN`, CI grønn, ingen reviews. Bare Markdown (7 filer, +12/−12 ved første kontroll).

- **TEKNISK-03 ikke feilaktig gjenstående:** kontrollert. `docs/testplan/live-eval-og-teknisk-03-klargjoring.md` linje 3 sier nå «TEKNISK-03 mot ekte modell er utført 13.12.2026 (Lars, … #77)». Et tidligere mellomtrinn av PR-en sa «gjenstår»; det er rettet i siste commits. Ingen annen sporet fil sier at TEKNISK-03 gjenstår, bortsett fra dagsatte KI-logger (historikk, riktig dato).
- **Testplanparametere:** «`--runs` har standardverdi 5» i `epics.md` stemmer med `scripts/eval/args.ts` (`STANDARD_RUNS = 5`) og testplan §3. NFR-6-testmengde og `--runs` er ført som fastsatt (Lars 2026-12-02/04).
- **Ett åpent punkt som berører Elias:** `epics.md`-rad 14 sier «Gjenstår: Elias' bekreftelse av grenseverdiene [docx-utpakking] og review». Grenseverdiene (`MAX_DOCX_UNPACKED_BYTES` 50 MiB, `MAX_DOCX_TAGS` 300 000, `MAX_DOCX_MARKUP` 1 000 000 i `shared/grenser.ts`) er ikke bekreftet av Elias (spec-docx-utpakket-grense.md linje 23). Se beslutning i sluttrapporten.

| # | Fil | Alvorlighet | Funn |
| --- | --- | --- | --- |
| 1 | – | – | Ingen funn som blokkerer. |

**Merge-beredskap: klar** teknisk. Menneskelig Approve gjenstår (Elias eller Sebastian). Kommando (Elias): `gh pr review 75 --approve --body "<tekst>"`.

**Kommentar (utkast):** «Teknisk kontroll (KI-assistert, ikke en godkjenning): TEKNISK-03 står nå som utført i klargjøringsdokumentet; `--runs` = 5 stemmer med `args.ts` og testplan §3; bare Markdown. Ingen funn. Elias' bekreftelse av docx-grenseverdiene (rad 14) er fortsatt åpen.»

## #76: Lars' sesjonslogger 12.–13.12

Head `eb78631`; min Approve gjaldt `68156b7`. Siden da: to loggseksjoner (13.12 kl. 14:50 og 16:30) og fem linjer i Lars' `issues.md`; bare dokumentasjon.

- **Kontrollerte påstander:** merge-hashene i loggen stemmer med `origin/main` (#73 `dc7933c`, #71 `aea9593`, #72 `e47a7e3`, #65 `5cff85a`); «Elias godkjente `148f2b3` på #65» stemmer (APPROVED 13.12 kl. 13:56 på `148f2b3`); den rapporterte test-ustabiliteten under last (2515/2520 under samtidige kjøringer, 2520/2520 eksklusivt) er i samsvar med mine observasjoner (se #78).
- **Notert:** loggen sier at #77, #76 og andre «venter på Elias' uavhengige review»; #77 er siden merget.

| # | Alvorlighet | Funn |
| --- | --- | --- |
| 1 | Info | Overskriftene bruker klokkeslett (14:50, 16:30) som ikke er commit-tid; samme observasjon som i forrige review, ikke blokkerende. |

**Merge-beredskap: klar** teknisk. Min tidligere Approve (`68156b7`) dekker ikke de nye commitene; Elias må fornye den selv: `gh pr review 76 --approve --body "Lest på eb78631: bare loggtekst; hashene og #65-godkjenningen er kontrollert mot git og GitHub."` Ikke kjørt av KI-agenten.

## #19: correct course 4.12, arbeidsfordeling

Head `8defbf0`, `CLEAN`, CI grønn, **ingen reviews**. Status i forslaget: `approved` av Lars 5.12, «Ingen gruppevedtak er registrert».

- **Beslutningsnivå:** AGENTS.md krever gruppevedtak eller godkjenning fra den gruppen har gitt ansvaret for vesentlige endringer (fordeling og avhengigheter mellom stories). Det er fortsatt ikke registrert. Etter 5.12 har gruppen i praksis fulgt fordelingen (for eksempel 3.8 hos Elias, kommentar 8.12), og Lars og Sebastian har senere avgjort enkeltpunkter 13.12 (B-beslutningene på #64/#67/#78 og SM-ansvar i #51).
- **Samsvar med senere gruppevedtak:** ikke fullt kontrollert mot alle senere beslutninger (omfordeling 3.7b `planning/omfordeling-3-7b`, ansvar for SM-1/SM-4/C-5 i #51). #19 er historikk: fordelingen den beskriver, er i hovedsak overtatt av senere dokumenter.
- **Unikt innhold som må ivaretas før eventuell lukking:** `sprint-change-proposal-2026-12-04.md`, KI-loggen 2026-12-03 (avslutning og overlevering), avhengighetstabellen og endringene i `sprint-plan.md` og `epics.md`. PR-en skal derfor ikke lukkes uten merge.

| # | Fil | Alvorlighet | Funn | Anbefaling |
| --- | --- | --- | --- | --- |
| 1 | PR-beskrivelsen | Lav | Sier «stablet på #12», men basen er `main`. | Fjern setningen. |
| 2 | `sprint-plan.md` | Lav | Passerte datoer (3.7a 6.12, koordinering #8–#10 7.12) står som åpne mål. | Marker som innfridd ved merge. |
| 3 | Beslutningsnivå | **Middels** | Mangler gruppevedtak/delegasjon (se over). | Elias og Sebastian bekrefter i en PR-kommentar at fordelingen fra 4.12 gjelder (se beslutning i sluttrapporten); deretter kan PR-en merges som historikk. |

**Merge-beredskap: ikke klar** (menneskelig beslutning mangler). Teknisk er den flettbar og CI er grønn. Ikke lukk.

## #30, #74, #51, #64: målrettede notater (Lars trenger beslutningsgrunnlag)

- **#30 (README + C-5-skjema), head `7ac418e`, APPROVED av Elias på `a87110a`.** Endringene siden min godkjenning er hovedsakelig `main` flettet inn (modellvalget i README, eval-avsnitt, ett setningsrettet C-5-dokument). Lars ba om bekreftelse på ny head. **Funn:** C-5-dokumentet sier «Status C-5: ikke gjennomført … ekstern test gjenstår»; den eksterne testen er nå gjennomført 13.12 (Deltaker 2) og er ført i `docs/testplan/c5-resultat-2026-12-13.md` på `docs/ekstern-brukertest-2026-12-13`. Resultatet bør overføres til skjemaet når #30 merges, og statuslinjen oppdateres; **C-5 kan ikke føres som bestått** (se resultatfilen). #61 og #30 gir tekstkonflikt i `README.md` og `sprint-status.yaml` (merge-tree), så rekkefølge og manuell flett må avtales. Merge-beredskap: teknisk klar etter ny Approve og oppdatert C-5-status; Elias kan gi `gh pr review 30 --approve --body "Lest på 7ac418e: README og C-5-skjema; C-5-status må oppdateres etter ekstern test 13.12."`.
- **#74 (README etter 3.11, base #30), head `a7ea97b`, CI grønn.** Venter på #30 og på #64. README-forbedringene fra C-5-funnet (terminal på Windows, `npm ci` kan virke stillestående, `npm run demo` ikke `npm start`, hvor `testdata/` ligger) bør vurderes her; se `docs/testplan/c5-resultat-2026-12-13.md` avsnitt 4.
- **#51 (SM-materiell, draft), head `2108096`.** Nye commits 13.12 kl. 20:34–22:14: ansvar for SM-1/SM-4/C-5 (SM-4: Sebastian; SM-1: Sebastian + Elias dokumentasjon; C-5: Elias), SM-2-vurdering av kandidat `6011d33`. **Konflikt:** PR-en legger til `docs/testplan/ekstern-brukertest-fasilitatorguide.md`, som også lå på Elias' branch (add/add); Elias' kopi er fjernet fra hans branch for å unngå konflikt, og Lars' omarbeidede versjon gjelder. **Avvik mot virkeligheten:** SM-1 er allerede gjennomført (Deltaker 1, `TEST-01`, Safari, 13.12) mens tabellen sier Sebastian med `TEST-02`; tabellen bør oppdateres eller SM-1 bør gjøres av Sebastian som en ekstra deltaker. SM-4-ansvaret er Lars' beslutning; Sebastians egen bekreftelse er ikke funnet.
- **#64 (Story 3.11, draft), head `c692b5f`, +4 802/−305 i 66 filer, CI grønn.** Inneholder nå en kandidat-retting av de to pilotavvikene (commit `0a29262`, `Gjennomgang.css`), målt i Edge headless, ikke Safari. Sebastian har ikke gitt PR-godkjenning (B1–B4, B9, B10 er beslutninger, ikke kodegodkjenning); sluttverifikasjon (skjermleser, kontrast, fokus) gjenstår. Endringen berører det NFR-6-målingene dekker bare hvis den endrer navigasjon (se Lars' vurdering i #76-loggen). Merge-rekkefølge: #78 først, deretter #64 (Sebastians anbefaling). Ikke vurdert av KI-agenten linje for linje (66 filer); et dypere review er ikke gjort og ikke anbefalt uten en konkret mistanke.

## Ikke gjort

- Ingen kommentarer eller Approve-reviews er postet. Ingen merge er utført.
- #79 er ikke gjennomgått (merget, ingen konkret grunn). #19 og #64 er ikke gjennomgått fil for fil.
