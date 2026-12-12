---
title: 'Story 3.11: UX-polering av kjerneflyten'
type: 'feature'
created: '2026-12-12'
status: 'draft'
route: 'dispatch'
review_loop_iteration: 0
context:
  - '{project-root}/_bmad-output/planning-artifacts/sprint-change-proposal-2026-12-11-ux-polering.md'
  - '{project-root}/_bmad-output/implementation-artifacts/story-3-11-gjennomforing.md'
---

> **Prosessavvik (må ikke skjules):** Denne specen er skrevet **etter** at implementasjonen var gjennomført (11.–12.12.2026, commits `6b9bd1c`…`735daa3`, se `story-3-11-gjennomforing.md`). `bmad-build` ble ikke kjørt som workflow før eller under implementasjonen; implementasjonen fulgte Lars' gjennomføringsmandat med test først. Specen er opprettet 12.12.2026 for å kunne kjøre `bmad-build` (kontroll og ferdigstilling) og `bmad-code-review` mot den eksisterende implementasjonen. Ingen historiske resultater er konstruert: tallene under «Verification» er målt 12.12.2026. **Checkpoint 1 (godkjenning av intensjonen) er ikke gjennomført og krever et gruppemedlem/Lars.** Statusen står som `draft` til det er gjort.

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Gjennomgangen (F7/F8) og skjemaene har dupliserte tabulatorstopp i årsvelgeren, lange feltmeldinger, svak visuell behandlingsstatus, problemmerker på avviste forslag, nøytrale Godkjenn/Avvis-knapper, én manuell overgang for mye til oppsummeringen og doble statusmeldinger.

**Approach:** Ni avgrensede UX-endringer (UX-01…UX-09) etter Sprint Change Proposal 2026-12-11 (godkjent av Lars Tellef Risøy som grunnlag for gjennomføring på separat branch, ikke formelt vedtatt av gruppen) og AC i `epics.md › Story 3.11`. UX-08 ligger i egne reverserbare commits (`448dc54`, `05f8717`).

## Boundaries & Constraints

**Always:** Ingen endring av `gyldig`/`feltstatus.status` fra `valider()` (bare `arsak`-tekst); `shared/` eier regler og meldinger; farger bare via tokens i `global.css`; oransje bare til tastaturfokus; farge aldri eneste informasjonsbærer; ren tekst (aldri `dangerouslySetInnerHTML`); ingen lagring før «Fullfør og lagre»; test først for automatisk testbare AC.

**Never:** Nye avhengigheter; endring av PRD/MVP, valideringsregler, vilkår for godkjenning eller lagring; ny kontroll for direkte årsvalg; endring av månedsnavigering; automatisk lagring; formell gruppegodkjenning registrert på vegne av andre.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior |
|----------|--------------|---------------------------|
| Siste forslag behandlet | ett ubehandlet igjen, ingen godkjente med blokkerende feil | F8 åpnes, fokus på «Oppsummering», én live-melding om siste handling, «N godkjent · M avvist» |
| Alle avvist | alle forslag avvist | F8: «0 aktiviteter lagres», «Fullfør» lagrer ingenting |
| Godkjent med blokkerende feil | godkjent forslag får tomt obligatorisk felt | F8 åpnes ikke; «Gå til oppsummering» sperret med årsak |
| Retur og omgjøring | «Tilbake til gjennomgangen», så endring | Blir i F7; ingen ny automatisk overgang |
| Avvist forslag | forslag med problemfelt avvises | Ingen problemmerker i oversikten; detaljvisning og Godkjenn-sperre uendret |
| For lang merknad | > 5 000 tegn | Melding om at den må kortes ned eller fjernes; aldri automatisk forkortet |

</frozen-after-approval>

## Code Map

- `client/src/arshjul/Arvelger.tsx`, `client/src/aktivitet/felter/Datofelt.tsx` -- UX-01, UX-03
- `shared/valider.ts`, `client/src/aktivitet/felter/Feltmelding.tsx`, `Feltramme.tsx`, `client/src/analyse/gjennomgangsberegning.ts` -- UX-02
- `client/src/analyse/{Behandlingsikon,Forslagsoversikt,AktivtForslag,Gjennomgang}.tsx`, `Gjennomgang.css`, `client/src/styles/global.css` -- UX-04, 05, 06, 09
- `client/src/analyse/automatiskOppsummering.ts`, `client/src/App.tsx`, `client/src/fullforing/Oppsummering.tsx` -- UX-08
- DESIGN.md, EXPERIENCE.md, epics.md -- forslag merket «Story 3.11»

## Tasks & Acceptance

**Execution:**
- [x] UX-01…UX-09 -- implementert og testet (se Implementation Notes); ikke implementert på nytt av denne workflowen
- [x] P01…P08 -- implementert og testet 12.12.2026 (`66caa25`…`1bdb4d1`, rettelser `886d3b8`) som sluttjusteringer etter Lars' manuelle utprøving; **ligger utenfor det frosne intent-blokket over** (det nevner UX-01…UX-09). Lars må ved Checkpoint 1 enten utvide intent-blokken med P01–P08 eller godkjenne dem som egen oppfølging. AC står i `epics.md › Story 3.11` (blokken «Sluttjusteringer P01–P08»)
- [ ] Kontroll av alle AC mot koden (bmad-build step-03/04) -- gjenstår etter Checkpoint 1
- [ ] Formell `bmad-code-review` i fersk økt -- gjenstår
- [ ] Manuell verifikasjon (kontrast/fokus Edge og Chrome 1920 × 1080, skjermleser, tastaturflyt, ikoner) -- gjenstår, resultat noteres i `story-3-11-gjennomforing.md`

**Acceptance Criteria:** Som i `epics.md › Story 3.11` (UX-01…UX-09, Given/When/Then); ikke kopiert hit for å unngå avvik.

## Implementation Notes

Skrevet etterskuddsvis 12.12.2026. AC → automatisk dekning (testfiler): UX-01 `Arvelger.test.tsx`, `App.test.tsx`; UX-02 `valider-semantikk.test.ts` (20 tilfeller, `gyldig`/status uendret), `valider.test.ts`, `aktivitetsfelter.test.tsx`, `NyAktivitetModal`/`RedigerAktivitet`-tester, server-tester; UX-03 `aktivitetsfelter.test.tsx` (SVG, `aria-hidden`, navn, 44 px); UX-04/05/06 `Gjennomgang.test.tsx` (blokk «Story 3.11 …»), `design-tokens.test.ts`; UX-07 `Gjennomgang.test.tsx` (kun tester, ingen kodeendring); UX-08 `AutomatiskOppsummering.test.tsx` (8), justerte `FullforingIApp`/`ForkastIApp`; UX-09 `Gjennomgang.test.tsx`. Presiseringer R1–R6 og beslutninger B1–B5 står i `story-3-11-gjennomforing.md`. Nettleserkontroll i Edge headless 12.12.2026 (årsvelger, fokusring, farger, feltmelding, UX-08-flyt) er notert der; skjermleser og Chrome er ikke verifisert.

## Spec Change Log

2026-12-12 (Claude Code, utenfor frosset blokk): lagt til oppgave-linje for P01–P08, review-notat og verifikasjon på `517f6b5`. Frosset intent er ikke endret.

## Review Triage Log

Uavhengig kodegjennomgang (separat agent, fersk kontekst, **ikke** `bmad-code-review`-workflowen) før 12.12.: ingen kritiske funn; ett viktig (foreldet F8-melding, rettet i `05f8717`); flere mindre (B1, B4 m.fl.). Formell workflow gjenstår.

## Verification

**Etter P01–P08 (12.12.2026, `517f6b5`):** `npm run typecheck` grønn, `npm run build` grønn, `npx vitest run` 98 filer / 2596 tester grønne; ren klone fra GitHub (Node 24.19.0, `npm ci`, uten `.env`) samme resultater; CI Node 24 og 26 grønn. Se `story-3-11-gjennomforing.md` kap. 9–10.

**Commands (målt 12.12.2026 på `735daa3`):**
- `npm run typecheck` -- grønn
- `npx vitest run` -- 97 filer / 2565 tester grønne
- `npm run build` -- grønn
- Revert av `05f8717` + `448dc54` i isolert klone: typecheck, build og 96 filer / 2557 tester grønne

**Manual checks:** `story-3-11-gjennomforing.md` kap. 6 (16 tester i fire grupper). Ikke markert verifisert før resultat er notert.
