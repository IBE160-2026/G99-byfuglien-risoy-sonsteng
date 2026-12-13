# Story 3.11 – oppfølging av BMAD-prosessavviket (12.12.2026)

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
