---
title: 'Story 2.6: Slette aktivitet med bekreftelse'
type: 'feature'
created: '2026-12-04'
status: 'draft'
route: 'dispatch'
review_loop_iteration: 0
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-2-context.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** En avlyst aktivitet blir stående i planen.

**Approach:** `DELETE /api/activities/:id`, og «Slett» i F3 med bekreftelsen F5 i samme modal.

## Boundaries & Constraints

**Always:**
- Kriteriene og vedtatt ordlyd for Story 2.6 i `epics.md` gjelder ordrett.
- Test først (TDD) for alt som kan verifiseres automatisk.
- I F5 er «Avbryt» primær, først og fokusert; «Slett aktiviteten» sekundær til høyre. Esc = «Avbryt» → F3 med fokus på «Slett».
- Sletting bare gjennom `PlanStore.endre`; ukjent `id` kaster der, så ingenting skrives. Svar 204 uten kropp.
- Mens kallet pågår, sendes ikke et nytt, og «Avbryt»/Esc er sperret med synlig årsak (som lagring i 1.5).
- Etter sletting brukes aldri utløseren: fokus på dagsoversiktens overskrift hvis den fortsatt finnes, ellers månedsoverskriften; ikke meldingen. Ingen angreknapp.
- Ukjent utfall: 1.5-reglene (ingen gjentakelse, sperre, «Hent planen på nytt»). Etter ukjent utfall hevder ingen senere melding at aktiviteten ikke er slettet.
- Ny mikrotekst merkes [FORELØPIG].

**Never:** angre, papirkurv, flervalg, nye metoder i `PlanStore`, idempotensnøkler, ny avhengighet.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior |
|---|---|---|
| Bekreftelse, éndags / flerdags | F3 → «Slett» | «Aktivitetsdetaljer › Slett»; «Slette aktiviteten? «‹Tittel›» (18.03.2026) fjernes fra planen. Slettingen kan ikke angres.» / «(02.03.2026–13.03.2026)» |
| Avbryt / Esc | | F3; ingen `DELETE`; ingen melding |
| Slettet fra rutenettet | 204 | modalen lukkes; borte i F1/F2; «‹Tittel› er slettet.»; fokus månedsoverskriften |
| Slettet fra dagsoversikt | dagen har flere / ingen igjen | oversikten oppdatert, fokus dens overskrift / lukket, fokus månedsoverskriften |
| Bekreftet feil | `STORE_WRITE_FAILED`, `STORE_CORRUPT` | F5 beholdes: «Slettingen mislyktes. Aktiviteten er ikke slettet. Prøv igjen.» [FORELØPIG] (+ serverens melding ved korrupt fil); «Prøv igjen» primær; fokus på meldingen |
| `NOT_FOUND` | allerede borte | fjernes fra klientens plan; retur som slettet; «Aktiviteten finnes ikke lenger i planen.» [FORELØPIG] |
| Ukjent utfall | ingen/uleselig svar, `INTERNAL_ERROR` | «Fikk ikke svar fra appen. Slettingen kan være gjennomført. Kontroller planen før du prøver igjen.» [FORELØPIG]; ingen suksess- eller feilmelding |
| … `id` borte i ny plan | | *lagret*: som slettet |
| … uendret aktivitet og plan | | *ikke funnet*: «Prøv igjen» |
| … ellers | endret, andre endringer, ukjent tidligere plan | *uavklart*: kontroller; nytt forsøk krever bekreftelse |
| Tidligere ukjent, så bekreftet feil | | «Det siste sletteforsøket mislyktes. Et tidligere forsøk kan likevel være gjennomført. Kontroller planen før du prøver igjen.» [FORELØPIG] |
| Server | `DELETE` gyldig / ukjent `id` / korrupt / skrivefeil | 204, bare den fjernet / 404 / 500 / 500; ved feil filen uendret |
| FR-11 | 30.12.2026–02.01.2027 slettet fra januar 2027 | borte i begge år; tallene for desember 2026 og januar 2027 ned 1 |

**Avklart (Lars 2026-12-04):** nytt sletteforsøk etter *uavklart* krever eksplisitt bekreftelse: F5 viser oppdatert tittel og periode, «Avbryt» er fortsatt primær, og knappen heter «Slett likevel» [FORELØPIG]. Enter eller et gjentatt tastetrykk bekrefter ikke.

</frozen-after-approval>

## Code Map

Gjelder `feat/1-6-feltvalidering` (cb7f3bd), pluss 2.4 (og 2.5 for «Rediger»).

- `server/core/aktiviteter.ts`, `server/http/activities.ts`, `error-handler.ts` -- som `PUT` i 2.5; kjernefeilen for ukjent `id` deles (lages av den som kommer først)
- `client/src/lagring/lagringsutfall.ts` -- `utforSkriving` godtar tom kropp (`z.undefined()`); ny `avklarSletting`
- `client/src/App.tsx`, `client/src/aktivitet/LagretMelding.tsx` -- stripen holder i dag bare en lagret aktivitet; må også bære slettemeldingene, og en ny melding erstatter den forrige
- `client/src/felles/Modal.tsx` -- `initialFokus` leses bare ved åpning; F5 flytter fokus selv
- `wireframes/flow-f5-sletting-2026-11-09` (ikke gjennomgått for dette utkastet)

## Tasks & Acceptance

**Execution** (test først):
- [ ] `server/core/aktiviteter.ts`, `server/http/activities.ts`, `error-handler.ts`, `shared/api.ts` (filhode), `tests/server/activities.test.ts` -- `DELETE`; serverraden; omstart
- [ ] `client/src/lagring/lagringsutfall.ts`, test -- `avklarSletting(forrige, etter, id)`
- [ ] `client/src/aktivitet/Slettebekreftelse.tsx`, `AktivitetModal.tsx`, tester -- «Slett» i F3, F5 med feil og ukjent utfall, dobbelttrykk og holdt Enter
- [ ] `client/src/App.tsx`, meldingsstripen, `App.test.tsx` -- planen oppdateres, melding, reservefokus, FR-11
- [ ] `README.md` -- status

**Acceptance Criteria:** `epics.md` Story 2.6; matrisen over.

## Implementation Notes

## Spec Change Log

**2026-12-04 – anbefalte løsninger godkjent av Lars Tellef Risøy.** «Jeg godkjenner alle anbefalte løsninger og dokumenterte avvik for 2.2–2.6 som er presentert i beslutningsoversikten.» «Disse beslutningene godkjenner de presenterte løsningene, men erstatter ikke obligatorisk menneskelig spesifikasjonsgjennomgang der denne gjenstår.» Stablingen 2.1 → 2.2 → 2.3 → 2.4 → 2.5 → 2.6 på separate brancher er godkjent. **CHECKPOINT 1 for spesifikasjonen gjenstår; status er `draft`.**

## Review Triage Log

## Design Notes

- **Avvik** (til `bmad-correct-course`): `PlanStore.endre` i stedet for `PlanStore.slett`; sperre av «Avbryt»/Esc under sletting er ikke fastsatt i `epics.md`.
- Lars' ordlyd 4.12 gjelder lagring; slettetekstene følger `EXPERIENCE.md` og er [FORELØPIG] (Sebastian).
- F3-knapper: «Rediger», «Slett», «Lukk» [plassering FORELØPIG].
- **Rekkefølge:** krever 1.2 og 2.4 (ferdigstilling av 2.4 krever 2.2 og 2.3). Retur til dagsoversikten testes i appen først etter 2.3.

## Verification

**Commands:** `npm test`, `npm run typecheck`, `npm run build` -- alle grønne

**Manual checks** (story-eier; ikke verifisert før resultat er notert):
- Edge og Chrome: sletting med tastatur fra rutenett og dagsoversikt; synlig fokus og retur; slettefeil og stoppet server; fortsatt borte etter omstart
- Narrator: bekreftelsesteksten ved åpning, feilmelding, meldingsstripen
