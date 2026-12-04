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

Sammenlignet 2026-12-05 med `integrasjon/natt-2026-12-04` (ebeb9c8, lokal): 1.3–1.6, 1.4, 2.1 og 3.7a; ingen av dem er i `main`. Forutsetter 2.4 (og 2.5 for «Rediger»), som ikke er implementert.

- `server/core/aktiviteter.ts` -- ny `slettAktivitet(store, id)` på `store.endre`; kjernefeilen for ukjent `id` deles med `PUT` (lages av den som kommer først). `byggAktivitet` (3.7a) trengs ikke
- `server/http/activities.ts`, `error-handler.ts` (`fromCoreError`), `api-error.ts` (`notFound(melding)`) -- som `PUT` i 2.5; `shared/api.ts`: 204 i filhodet
- `server/adapters/json-store.ts` -- `endre` skriver ikke når funksjonen kaster; uleselig fil gir `StoreCorruptError` før den kalles. Ingen endring
- `client/src/lagring/lagringsutfall.ts` -- `utforSkriving` støtter `DELETE` og tom kropp (`z.undefined()`); `NOT_FOUND` kommer som `bekreftet-feil`. Ny `avklarSletting`
- `client/src/App.tsx`, `aktivitet/LagretMelding.tsx`, `felles/Meldingsstripe.tsx` -- `App` holder `lagret: Aktivitet | null`, og `LagretMelding` legger teksten i `Meldingsstripe`. Slettemeldingene må inn i samme stripe (én live-region), og en ny melding erstatter den forrige
- `client/src/felles/Modal.tsx` -- `escSperret` finnes; `initialFokus` leses bare ved åpning, så F5 flytter fokus selv; ved lukking gir `Modal` fokus til utløseren om den er tilkoblet, så eieren må alltid sette målet etter sletting
- `client/src/aktivitet/NyAktivitetModal.tsx` -- lokale `utilgjengelig` og `stoppHoldtEnter`; fasene for ukjent utfall ligger i komponenten. `hentPlan()` og `startHenting()` er felles
- `tests/client/fakeApi.ts` (`kallMed` tar bare `GET`/`POST`), `tests/server/activities.test.ts`
- `_bmad-output/planning-artifacts/ux-designs/ux-G99-byfuglien-risoy-sonsteng-2026-11-02/wireframes/flow-f5-sletting-2026-11-09.forhandsvisning.png` (ikke gjennomgått for dette utkastet)

## Tasks & Acceptance

**Execution** (test først):
- [ ] `server/core/aktiviteter.ts`, `server/http/activities.ts`, `error-handler.ts`, `shared/api.ts` (filhode), `tests/server/activities.test.ts` -- `slettAktivitet` og `DELETE`; serverraden; omstart
- [ ] `client/src/lagring/lagringsutfall.ts`, test -- `avklarSletting(forrige, etter, id)`
- [ ] `client/src/aktivitet/Slettebekreftelse.tsx`, `AktivitetModal.tsx`, tester -- «Slett» i F3, F5 med feil og ukjent utfall, dobbelttrykk og holdt Enter; `escSperret` under kallet; `utilgjengelig` og `stoppHoldtEnter` flyttes til `client/src/felles/` om det ikke er gjort; `useApenAktivitet` (2.4) lukker ikke på forsvunnet `id` mens F5 er åpen (F5 styrer returen)
- [ ] `client/src/App.tsx`, `aktivitet/LagretMelding.tsx` / `felles/Meldingsstripe.tsx`, `App.test.tsx` -- planen oppdateres, melding, reservefokus, FR-11
- [ ] `README.md` -- status

**Acceptance Criteria:** `epics.md` Story 2.6; matrisen over.

## Implementation Notes

## Spec Change Log

**2026-12-04 – anbefalte løsninger godkjent av Lars Tellef Risøy.** «Jeg godkjenner alle anbefalte løsninger og dokumenterte avvik for 2.2–2.6 som er presentert i beslutningsoversikten.» «Disse beslutningene godkjenner de presenterte løsningene, men erstatter ikke obligatorisk menneskelig spesifikasjonsgjennomgang der denne gjenstår.» Stablingen 2.1 → 2.2 → 2.3 → 2.4 → 2.5 → 2.6 på separate brancher er godkjent. **CHECKPOINT 1 for spesifikasjonen gjenstår; status er `draft`.**

**2026-12-05 – avstemt mot koden (KI-agent).** Code Map, oppgaver og utdaterte utsagn er sammenlignet med `integrasjon/natt-2026-12-04` (ebeb9c8). Frosne blokker og vedtak er ikke endret. **CHECKPOINT 1 gjenstår; status er `draft`.**

## Til CHECKPOINT 1

1. **Grunnlaget:** koden fra 3.7a ligger ikke på `feat/2-1-manedsvisning` (spec-2-2, punkt 1).
2. **«Aktiviteten er ikke slettet» etter at F5 er lukket.** Lagringsmeldingene fra 1.5 sier ingenting om planen, fordi et tidligere kall, også fra et lukket skjema, kan bli utført (Lars 4.12). Den frosne blokken sier at ingen senere melding etter ukjent utfall hevder at aktiviteten ikke er slettet. Ligger tilstanden bare i F5, glemmes den ved lukking. **Anbefaling:** `App` husker `id`-er med ukjent sletteutfall så lenge appen kjører, og F5 bruker da teksten om det tidligere forsøket; ordlyden beholdes. Omlasting nullstiller (restrisiko).
3. **Origin.** Koden har ingen Origin-kontroll (PR #10 er ikke i `main`). `DELETE` i `api`-routeren dekkes når den kommer. **Anbefaling:** som for 3.7a: `it.todo` nå, og Origin-testen verifiseres før storyen settes til `done`.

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
