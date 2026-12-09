---
title: 'Story 3.7b: Oppsummering og fullføring i klienten'
type: 'feature'
created: '2026-12-09'
status: 'in-progress'
route: 'dispatch'
baseline_commit: 'acc188b'
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-3-context.md'
---

# Story 3.7b: Oppsummering og fullføring i klienten

Kravene og akseptansekriteriene er de i `epics.md` (Story 3.7b); de er ikke endret her. Denne spesifikasjonen sier bare hva som bygges nå og hva som gjenstår.

## Eierskap

Lars Tellef Risøy besluttet 2026-12-09 å overta 3.7b fra Sebastian Byfuglien (se `sprint-change-proposal-2026-12-09-omfordeling-3-7b.md`). Etter `sprint-plan.md` regnes overtakelsen som gjennomført først når Sebastian er informert og det er ført der; inntil da står storyen formelt hos Sebastian. Det er ikke funnet publisert arbeid på 3.7b (ingen branch, ingen PR; sjekket 2026-12-09).

## Intent

Klientdelen av fullføringen: F7-knappen «Gå til oppsummering» med årsak, F8 med tall/år/påminnelse, ett `POST /api/review/commit`, bekreftet feil, manglende svar med avklaring, vellykket fullføring og kalenderårregelen. Serveren er 3.7a (på `main`).

## Avgrensning: hva som er bygget og hva som venter

Gjennomgangstilstanden (3.5/3.6) finnes ikke på `main` og er Sebastians. Derfor er 3.7b bygget mot det smale grensesnittet `GjennomgangForslag` (`client/src/fullforing/regler.ts`): `id`, `behandling` (`ubehandlet`/`godkjent`/`avvist`) og `verdier` med datoer som ISO eller null (Elias' presisering 2026-12-08). Tilstanden som 3.5 lager, må tilfredsstille denne formen, eller 3.5 mapper til den.

| Del | Status |
|---|---|
| Rene regler: hindringer og årsak, F8-tall og år, commit-kropp, kalenderårregel, avklaring (multisett) | Ferdig, testet |
| `Oppsummering` (F8) med kall, sperret knapp, bekreftet feil, manglende svar, avklaring | Ferdig, komponenttestet mot falske `/api`-svar |
| `GaTilOppsummering` (F7-knapp med årsak) | Ferdig, komponenttestet |
| `tilGjennomgangForslag`: adapter fra `GjennomgangTilstand` i 3.4 (`forslag` + `behandling`). Prøvemerget med `origin/feat/3-4-kildeutdrag` (lokalt, ikke pushet): ren merge, typecheck, 2394 tester og build grønne | Ferdig |
| Kobling i `App` (vise F7/F8, avslutte gjennomgangen, melding i stripen, sette år, plan) og knappen i F7 | **Venter på 3.5/3.6** (gjennomgangstilstanden i `App`) |
| «Last opp dokument» tilgjengelig igjen, indikator borte, ingen nettleserlagring | Hører til koblingen i `App`/3.6 |
| Ny måling av manuell kontroll (tastatur, skjermleser) | Gjenstår etter koblingen |

## Endringer utenfor `client/src/fullforing/`

- `client/src/lagring/lagringsutfall.ts`: `likeFelt` og `likPlanBortsettFra` eksporteres (gjenbruk av 1.5-mekanismen), og `BekreftetFeil` får valgfri `details` slik at proposal-indekser fra `VALIDATION_FAILED` på fullføringen kan vises. Ingen atferdsendring for eksisterende kall.

## [FORELØPIG] ordlyd

Alle tekster i `fullfor.ts` som ikke står ordrett i `epics.md` er [FORELØPIG]: «Aktivitetene finnes ikke i planen nå …», «Planen er ikke som før kallet …», «Fikk ikke hentet planen …», «Ingen aktiviteter ble lagret.», entallsformen i stripemeldingen og avkrysningsboksen for nytt forsøk (valgt som mekanisme for «krever at brukeren bekrefter det»).

## Verification

- `npm run typecheck`, `npm test` og `npm run build` grønne. Tester i `tests/client/fullforing/`.
- Ikke gjort: ekstern code review (`bmad-code-review` i fersk økt, helst av et annet gruppemedlem), nettlesersjekk med ekte server, skjermleser og tastatur, kobling i `App`.
