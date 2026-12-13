# Story 3.11 – oppfølging av BMAD-prosessavviket (12.12.2026)

## Flettekonflikter mot åpne PR-er (prøveintegrert 13.12)

Prøvd i et midlertidig worktree: `main` (c81a905), #78, #61, #67 og #70 flettet inn i denne branchen.

- `main` og #78: ingen konflikt.
- #61: `deferred-work.md` – behold begge sider. #67 fletter deretter uten konflikt.
- #70: `tests/client/Gjennomgang.test.tsx` – behold begge blokkene (3.11 først, avslutt den med `});` to ganger, så blokken «3.5 review 2026-12-13»). Bytt de tre `/Må rettes/` i #70-blokken til `/Manglende tittel/`; prefikset finnes ikke etter UX-02.
- Etter løsningen: typecheck og de tre berørte testfilene grønne (115/115). Full testsuite er ikke kjørt på den integrerte varianten.

## Etter bmad-code-review (13.12.2026, kveld) – gjelder foran overleveringen under

`bmad-code-review` er kjørt på `87ce12d`. Seks patch-funn er rettet, to er utsatt og 13 avvist; se «Review Findings» i specen. Beslutningspunktet er avgjort (alternativ A, Lars og Sebastian 13.12) og implementert. Spec og story står fortsatt `in-progress` til de manuelle kriteriene, PR-godkjenningen og KI-loggen er på plass. Story er ikke `done`.


## Gruppevedtak 13.12.2026

Lars Tellef Risøy, Sebastian Byfuglien og Elias Wahlquist Sønsteng har enstemmig godkjent 13.12.2026:

- Story 3.11, inkludert UX-01–UX-09 og sluttjusteringene P01–P08, inngår i Sambandet v1.
- UX-08 beholdes, med automatisk overgang til oppsummeringen når siste forslag er behandlet og ingen blokkerende feil foreligger.
- Kravet om eksplisitt fullføring før lagring gjelder uendret.

Vedtaket er endelig. Det erstatter ikke de obligatoriske kvalitetsportene eller sluttverifikasjonen, og det avgjør ikke beslutningsfunnet fra code review (to kunngjøringer etter hvert valg i F7). Kilde: meddelt av gruppen i prompten til Claude Code-økten 13.12.2026.

## Overlevering til bmad-code-review (13.12.2026) – gjelder; teksten under er historisk

**Status:** `bmad-build` er fullført, etter implementasjonen. Spec `done`, story `review`. `bmad-code-review` er ikke kjørt. PR #64 er draft.

**Start slik, i fersk økt i dette worktreet, helst hos et annet gruppemedlem:**

1. `git fetch`, deretter `bmad-code-review branch diff against origin/main`.
2. **Ikke gi specen som argument ved start.** Da bruker workflowen `baseline_commit` (`5c7b139`) og ser bare endringene fra 13.12. Oppgi specen først når workflowen spør om kontekst: `_bmad-output/implementation-artifacts/spec-3-11-ux-polering-av-kjerneflyten.md`.
3. Ved CHECKPOINT: kontroller at diffen har `client/`, `server/`, `shared/` og `tests/` med 44 filer. Hele diffen er ca. 6 300 linjer (3 300 i kode og tester), over workflowens grense på ca. 3 000; deler du opp, ta koden og testene først og dokumentene etterpå.

**Dekningen må være hele storyen:** UX-01–UX-09 (`6b9bd1c`…`05f8717`), P01–P08 (`66caa25`…`1bdb4d1`), rettelsene `886d3b8` og `1bb6fc0`, og de to siste feilrettingene i `29e33fb` (F8-melding etter lagringsfeil i `Oppsummering.tsx`; månedskunngjøring i `Manedsnavigasjon.tsx`). Alt ligger i `git diff origin/main...HEAD`. Akseptansekriterier: `epics.md › Story 3.11` og matrisen i specen.

**Allerede utsatt eller åpent (ikke nye funn):**
- `deferred-work.md` (13.12): ustabil test `1999 og 2100`; gammel ordlyd i EXPERIENCE.md og manglende P04-unntak.
- P07 og rendret 44 px (UX-03) er bare kontrollert i CSS.
- Sju av åtte lokale testfeil før rettelsene 13.12 er ikke undersøkt enkeltvis.
- `bmad-build` steg 4 reviewet bare endringene fra 13.12.
- Avvik ved Checkpoint 1 (Split-valget og risikoforklaringen manglet), akseptert av Lars 13.12; «Keep full spec».
- Sebastian avklarer: live-region for telleren i F7, gjennomgangsindikatoren i EXPERIENCE.md, P04 i detaljvisningen (B6).

**Godkjenninger:** Sebastian har godkjent UX-01–09 og P01–P08 med forbehold om sluttverifikasjon (PR-kommentar 13.12). Gruppevedtak (UX-08), review fra annet medlem og manuell sluttkontroll gjenstår. Elias avventer godkjenning under funksjonsfrys (PR-kommentar 12.12).

## Historisk (12.12.2026)

Status: **forberedt, ikke gjennomført.** Skrevet av Claude Code etter gjennomgang av `bmad-build` (`step-02-plan.md`, `step-04-review.md`, `workflow.md`) og prosjektets regler. Ingenting her er en godkjenning, og ingen workflow er påstått gjennomført.

## Hva som faktisk er gjort og hva som manglet

| Ledd | Faktisk status |
|---|---|
| Sprint Change Proposal 2026-12-11 | Skrevet; godkjent av Lars som grunnlag, **ikke** formelt av Sebastian/gruppen |
| Story 3.11 i `epics.md` + `sprint-status.yaml` | Finnes; status `in-progress` (satt etter sync-prosedyren 12.12) |
| `bmad-build` (spec, Checkpoint 1, implementasjon, review) | **Ikke kjørt.** Spec er skrevet etterskuddsvis (`spec-3-11-…md`, `status: draft`). Implementasjonen kom først (11.–12.12.) |
| `bmad-code-review` i fersk kontekst | **Ikke kjørt.** To uavhengige kodegjennomganger av en fersk agent er gjort (ikke likestilt med workflowen) |
| Akseptansekriterier | Dekket av automatiske tester (98 filer / 2596 tester på `517f6b5`); manuelle kontroller delvis gjort av Lars, resten gjenstår |
| KI-logger/sesjonslogger | Finnes; to KI-logger kontrollert av Lars, den tredje (P01–P08) er utkast |

## Hvorfor workflowen ikke kan fullføres uten deg

`step-02-plan.md` har **CHECKPOINT 1** der et menneske må godkjenne den frosne intent-blokken («Approve and continue / Approve and stop / Review spec»). Alt i `<frozen-after-approval>` er menneskeeid. Jeg kan ikke passere punktet, og har ikke endret den frosne blokken.

## Det du konkret må godkjenne ved Checkpoint 1

1. At intent-blokken i `spec-3-11-ux-polering-av-kjerneflyten.md` dekker UX-01…UX-09, og **enten** utvides med P01–P08 **eller** at P01–P08 behandles som egen oppfølging (jeg har bare lagt dem til utenfor den frosne blokken).
2. At specen er skrevet etterskuddsvis, og at prosessavviket står åpent i spec og storydokument.

## Anbefalt gjennomføring (fersk økt, helst annet gruppemedlem for review)

1. Start `bmad-build` med hele nøkkelen `3-11-ux-polering-av-kjerneflyten`. Svar «Approve and stop» ved Checkpoint 1 hvis implementasjonen ikke skal gjøres på nytt, og kjør step-03/04 mot eksisterende diff (`git diff origin/main...HEAD`; rettet 13.12 – tidligere sto `735daa3..HEAD`, som utelater UX-01…UX-09) uten å implementere funksjonaliteten på nytt.
2. Kjør `bmad-code-review` i en ny økt; dokumenter at den kjøres etter implementasjonen, med dato.
3. Etter vellykket review: la workflowen sette `review` → `done`; sett aldri status for hånd.
4. `bmad-correct-course` er allerede brukt (Sprint Change Proposal). Eventuelt nytt endringsforslag er bare nødvendig hvis P03/P08 (UX-beskrivelser) eller UX-08 krever gruppevedtak.

## Gjenstår før `done` (må ikke hoppes over)

Sebastians UX-godkjenning · gruppevedtak (UX-08/Story 3.11) · review fra annet gruppemedlem · manuell sluttkontroll (skjermleser, kontrast, blokkerende feil ved fullføring, alle forslag avvist) · kontrollerte KI-logger · formell CI på sluttcommit.
