---
title: 'Story 2.5: Redigere aktivitet'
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

**Problem:** En lagret aktivitet kan ikke endres.

**Approach:** `PUT /api/activities/:id`, og «Rediger» i F3 som bytter innholdet i samme modal til skjemaet fra 1.5/1.6 med lagrede verdier.

## Boundaries & Constraints

**Always:**
- Kriteriene for Story 2.5 i `epics.md` gjelder, med unntakene i avvikslisten.
- Test først (TDD) for alt som kan verifiseres automatisk.
- `valider()` på klient og server; `AktivitetInput` som kropp; `id` beholdes. Ugyldig kropp valideres før oppslaget. Skriving bare gjennom `PlanStore.endre`; kastes feil der, skrives ingenting.
- Én modal; ved lagring, avbrudd og forkasting tilbake til F3 med fokus på «Rediger».
- Bekreftet feil: «Lagringsforsøket mislyktes. Prøv igjen.» (ved `STORE_CORRUPT` og `NOT_FOUND` også serverens melding). Ukjent utfall: «Aktiviteten kan være lagret. Kontroller planen før du prøver igjen.»; planen hentes på nytt etter 1.5-reglene (sperre, «Hent planen på nytt», «Lagre likevel» etter *uavklart*). Ingen automatisk gjentakelse.
- Etter ukjent utfall beholdes advarselen om det tidligere forsøket ved senere bekreftet feil. Serverens feltfeil flytter fokus til første feilfelt, viser feiloppsummeringen og beholder advarselen, tilgjengelig for skjermleser.
- Så lenge F4 er åpen, lukkes modalen ikke selv om `id` forsvinner fra planen; brukerens verdier beholdes.
- Ny mikrotekst merkes [FORELØPIG].

**Never:** nye metoder i `PlanStore`, idempotensnøkler, versjons- eller konfliktkontroll mellom faner, sletting (2.6), ny avhengighet.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior |
|---|---|---|
| Rediger | F3 → «Rediger» | F4 med verdiene (`dd.mm.åååå`); fokus på «Tittel» |
| Lagret | gyldig endring | `PUT` → 200 med samme `id`; F3 med nye verdier og «Endringene er lagret.»; F1/F2 oppdatert uten `GET` |
| Ugyldig i skjema | 1.6-reglene | ingen `PUT`; oppsummering; fokus første feil |
| Ugyldig på server | ukjent felt, `id` i kroppen, 2026-02-30, 5 001 tegn | 400 `VALIDATION_FAILED`; filen byte for byte uendret |
| Ukjent `id` | gyldig kropp | 404 `NOT_FOUND`; filen uendret; F4 beholdes |
| Korrupt fil / skrivefeil | | 500 `STORE_CORRUPT` / `STORE_WRITE_FAILED`; filen uendret |
| Ukjent utfall, ny plan har de innsendte verdiene | | *lagret*: som vellykket |
| … gamle verdier, planen ellers uendret | | *ikke funnet*: nytt forsøk |
| … ellers (borte, endret, andre endringer, ukjent tidligere plan) | | *uavklart*: kontroller; «Lagre likevel» |
| Tidligere ukjent, så bekreftet feil | | feilmelding som fortsatt nevner at et tidligere forsøk kan være lagret |
| Avbryt/Esc uten endringer | | F3 direkte |
| Avbryt/Esc med endringer | | «Forkaste endringene?»; forkasting gir F3 uendret, ingen melding; etter ukjent utfall antyder teksten ikke at lagringen reverseres |
| Avbryt når aktiviteten er borte | | modalen lukkes med reservefokus |
| Lagring pågår | Enter/klikk igjen, Esc | ingen ny `PUT`; modalen står |
| Flyttet ut av vist dag/måned, så «Lukk» | | dagsoversiktens overskrift hvis den er åpen, ellers månedens |
| FR-11 | 30.12.2026–02.01.2027 → slutt 31.12.2026 | borte fra januar 2027, beholdt i desember 2026 |

**Avklart (Lars 2026-12-04):** bekreftet feil har samme tekst ved redigering som ved opprettelse; avviket fra `epics.md` 2.5 føres i `bmad-correct-course`.

</frozen-after-approval>

## Code Map

Gjelder `feat/1-6-feltvalidering` (cb7f3bd) med ventede rettelser, pluss 2.4.

- `server/core/aktiviteter.ts` -- byggingen/valideringen i `opprettAktivitet` gjenbrukes; ny `oppdaterAktivitet` og kjernefeil for ukjent `id`. Story 3.7a trekker ut samme del: samordnes
- `server/http/activities.ts` -- ny rute; `strukturdetaljer` gjenbrukes. `server/http/error-handler.ts` -- 404 (Elias endrer `fromCoreError` i 3.3a). `shared/api.ts` -- bare statuskodene i filhodet
- `client/src/aktivitet/NyAktivitetModal.tsx` -- skjema, forkasting, faser og meldinger ligger samlet med `<Modal>`; må skilles
- `client/src/aktivitet/Feiloppsummering.tsx` -- lenkemål `#‹feltnavn›` mot genererte id-er; kontrolleres i uttrekket
- `client/src/aktivitet/feltvisning.ts` (`erEndret(felter, start)`), `client/src/lagring/lagringsutfall.ts`, `shared/dato.ts` (`formaterDato`)

## Tasks & Acceptance

**Execution** (test først):
- [ ] Refaktorering uten endret atferd: `client/src/aktivitet/AktivitetSkjema.tsx` trekkes ut av `NyAktivitetModal.tsx` (`<Modal>` utenfor); 1.5- og 1.6-testene grønne uten endrede forventninger
- [ ] `server/core/aktiviteter.ts`, `server/http/activities.ts`, `error-handler.ts`, `tests/server/activities.test.ts` -- `PUT`; matrisens serverrader; simulert skrivefeil; samtidige skrivinger; samme etter omstart
- [ ] `client/src/lagring/lagringsutfall.ts`, test -- `avklarRedigering(forrige, etter, id, innsendt)`
- [ ] `client/src/aktivitet/`, tester -- «Rediger» i F3, redigeringsmodus, «Endringene er lagret.» (aria-live), forkasting, feil og ukjent utfall
- [ ] `client/src/App.tsx`, `App.test.tsx` -- planen oppdateres med svaret; reservefokus; FR-11-scenariet
- [ ] `README.md` -- status

**Acceptance Criteria:** `epics.md` Story 2.5; matrisen over.

## Implementation Notes

## Spec Change Log

**2026-12-04 – anbefalte løsninger godkjent av Lars Tellef Risøy.** «Jeg godkjenner alle anbefalte løsninger og dokumenterte avvik for 2.2–2.6 som er presentert i beslutningsoversikten.» «Disse beslutningene godkjenner de presenterte løsningene, men erstatter ikke obligatorisk menneskelig spesifikasjonsgjennomgang der denne gjenstår.» Stablingen 2.1 → 2.2 → 2.3 → 2.4 → 2.5 → 2.6 på separate brancher er godkjent. **CHECKPOINT 1 for spesifikasjonen gjenstår; status er `draft`.**

## Review Triage Log

## Design Notes

- **Avvik** (til `bmad-correct-course`): (1) `PlanStore.endre` i stedet for `PlanStore.oppdater` i de tekniske notatene; AD-3 følges. (2) Ny ordlyd for bekreftet feil og ukjent utfall (Lars 4.12) mot `epics.md` og `EXPERIENCE.md`; Sebastian fastsetter endelig tekst.
- «Lagre» uten endringer sender `PUT` som ellers.
- **Rekkefølge:** krever 1.2, 1.5, 1.6 og 2.4. Serverdelen avhenger bare av 1.2; storyen merges samlet. `epics.md` oppgir ikke 2.2/2.3, men 2.4 kan ikke ferdigstilles uten dem.

## Verification

**Commands:** `npm test`, `npm run typecheck`, `npm run build` -- alle grønne

**Manual checks** (story-eier; ikke verifisert før resultat er notert):
- Edge og Chrome: F3 → F4 → F3 med tastatur; synlig fokus; lagringsfeil og stoppet server; endring over årsskiftet; endringen finnes etter omstart
- Narrator: «Endringene er lagret.», advarsel sammen med feltfeil, «Forkaste endringene?»
