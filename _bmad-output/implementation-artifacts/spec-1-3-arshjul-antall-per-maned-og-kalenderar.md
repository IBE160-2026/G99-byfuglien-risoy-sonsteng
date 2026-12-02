---
title: 'Story 1.3: Årshjul med antall aktiviteter per måned og valg av kalenderår'
type: 'feature'
created: '2026-12-02'
status: 'draft'
route: 'dispatch'
review_loop_iteration: 0
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-1-context.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Appen er et tomt skall. Troppssjefen kan ikke se planen, hvilke måneder som har mye eller lite, eller bla mellom år.

**Approach:** Bygge F1: `App` henter hele planen én gang og eier plan og valgt kalenderår; en egen SVG-komponent tegner årshjulet fra en ren beregningsmodul; toppfeltet får kalenderårvelgeren. Tilstanden formes slik at 1.4, 1.5 del B og Epic 2 kan bruke den.

## Boundaries & Constraints

**Always:**
- Akseptansekriteriene for Story 1.3 i `epics.md` gjelder ordrett.
- Test først for alt som kan verifiseres automatisk.
- Datoberegning bare i `shared/dato.ts`; `Date` brukes bare til å lese «i dag» i lokal tid fra en injiserbar klokke.
- Bytte av kalenderår gjør ingen nye kall. Planen hentes nøyaktig én gang per oppstart, også under `StrictMode`.
- Hjulet vises aldri med nuller når planen ikke er hentet.
- Bare CSS-variablene fra `global.css`; all tekst vises som ren tekst; ny mikrotekst merkes [FORELØPIG].
- Hjulet er 800 px og skaleres ikke ned, så typografitokenene gjelder i faktiske piksler. Mindre vinduer ruller.

**Never:**
- Kategorimerker, restindikator eller tegnforklaring (1.4).
- Åpne månedsvisningen ved klikk, Enter eller mellomrom (2.1).
- «Ny aktivitet», modal eller meldingsstripe (1.5), «Last opp dokument» eller demo-merke (Epic 3).
- Router, diagram- eller komponentbibliotek, nye avhengigheter, serverendringer, nye feilkoder.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|---|---|---|---|
| Startår | klokke 28.11.2026; 31.12.2026 23:30; 01.01.2027 00:30 | 2026; 2026; 2027 (lokal tid) | N/A |
| Månedsskifte | 29.09–02.10.2026 | september og oktober +1 | N/A |
| Årsskifte | 30.12.2026–02.01.2027 | 2026: desember; 2027: januar | N/A |
| Éndag | 15.03.2026 | mars +1 | N/A |
| Spenn over helt år | 15.11.2025–15.02.2027 | 2025: nov–des; 2026: alle tolv; 2027: jan–feb | N/A |
| Utenfor året | aktivitet i 2024, valgt 2026 | teller ikke | N/A |
| Tom måned | 0 | «0» og «Ingen aktiviteter» | N/A |
| Tomt år | ingen aktivitet berører 2027 | 12 × «0» og «Ingen aktiviteter er lagt inn i 2027» | N/A |
| Bøyning | 1 aktivitet i mars 2026 | tilgjengelig navn «Mars 2026, 1 aktivitet» | N/A |
| Fjerne år | gjentatte ◀/▶ | 1999 og 2100 vises; ingen grense | N/A |
| Henter | `GET` ikke besvart | «Henter planen …» [FORELØPIG] i `role="status"`; intet hjul | N/A |
| Ødelagt lager | 500 `STORE_CORRUPT` | serverens melding som tekst, `role="alert"`; intet hjul | ingen gjentakelse |
| Annet feilsvar | 500 `INTERNAL_ERROR` med melding | serverens melding og hva brukeren kan gjøre; intet hjul | som over |
| Ikke svar | nettverksfeil, uleselig svar, uventet form, eller 30 s | norsk melding om at planen ikke kunne hentes og hva brukeren kan gjøre; aldri bare teknisk kode | som over |
| Sent svar etter ny plan | en kallende komponent har satt planen før første `GET` svarer | det sene svaret forkastes | N/A |

</frozen-after-approval>

## Open Questions

1. **Piltaster fra desember:** (A, anbefalt) går rundt til januar og motsatt – hjulet er en sirkel, og Home/End dekker endene. (B) stopper i desember og januar. Åpent punkt 9 i `epics.md`.
2. **Når planen ikke kan hentes:** (A, anbefalt) meldingen ber brukeren kontrollere at appen kjører og laste siden på nytt; ingen ny kontroll. (B) egen knapp «Hent planen på nytt» som i 1.5; ny kontroll og ny mikrotekst.
3. **Månedsforkortelse:** `epics.md` skriver «Mar», `DESIGN.md` › Typography «mar». (A, anbefalt) «Mar» etter akseptansekriteriet, og avviket i `DESIGN.md` rettes ved neste `bmad-correct-course`. (B) «mar».
4. **Hvilken måned får tabulatorstoppet:** (A, anbefalt) januar første gang, deretter sist fokuserte måned. (B) inneværende måned når valgt år er i år.

## Code Map

- `client/src/App.tsx` -- skall uten tilstand; får plan, valgt år og F1. `main` har `.app-main`.
- `client/src/App.css`, `client/src/styles/global.css` -- tokener, inkl. `--font-year-in-wheel`, `--font-wheel-count`, `--font-label`; `:focus-visible` bruker `--color-focus`.
- `tests/client/App.test.tsx` -- tre skalltester som skal bestå; `App` må kunne rendres med falsk `fetch`.
- `shared/dato.ts` -- `erGyldigDato`, `dagerIManed`, `sammenlignDato`. `feat/1-5-opprette-aktivitet` legger til funksjoner nederst; hold tilleggene her adskilt.
- `shared/api.ts` -- `AktiviteterSvar`, `Aktivitet`, `FeilSvar`; gjenbruk, ikke endre.
- `server/http/activities.ts`, `server/http/error-handler.ts` -- svar og meldinger; uendret.
- `feat/1-5-opprette-aktivitet` -- `client/src/lagring/lagringsutfall.ts` har `hentPlan()` med samme resultatform, og `client/src/aktivitet/bererAr.ts` er midlertidig; samkjøres i 1.5 del B, ikke her.

## Tasks & Acceptance

**Execution:**
- [ ] `shared/dato.ts`, `tests/shared/dato.test.ts` -- `idag(klokke)` (lokal dato som `ÅÅÅÅ-MM-DD`), `bererManed(startdato, sluttdato, ar, maned)`, `bererAr(startdato, sluttdato, ar)`
- [ ] `shared/grenser.ts` -- `HENTE_FRIST_MS = 30_000`
- [ ] `client/src/arshjul/aktiviteterPerManed.ts`, `tests/client/aktiviteterPerManed.test.ts` -- tolv lister (januar–desember) med aktivitetene som berører hver måned; 1.4 regner fordelingen av samme lister
- [ ] `client/src/plan/hentPlan.ts`, `client/src/plan/usePlan.ts`, `tests/client/plan.test.tsx` -- ett kall, frist, tilstandene henter/klar/feil, `settAktiviteter(heleListen)`
- [ ] `client/src/arshjul/Arshjul.tsx` + CSS, `tests/client/Arshjul.test.tsx` -- SVG med tolv like sektorer, januar øverst, med klokka; forkortet navn, antall, tom måned, år i sentrum; `role="toolbar"` med navn «Årshjul ‹år›», hver måned `role="button"` med tilgjengelig navn, roterende `tabindex`, piltaster (høyre/ned neste, venstre/opp forrige), Home/End; fokusring tegnet i SVG med `--color-focus`
- [ ] `client/src/arshjul/Arvelger.tsx` + CSS, `tests/client/Arvelger.test.tsx` -- ◀, forrige år, valgt år (`aria-current`, ikke knapp), neste år, ▶; ◀/▶ heter «Forrige kalenderår, ‹år›» / «Neste kalenderår, ‹år›»; fokus blir på samme posisjon etter bytte
- [ ] `client/src/App.tsx`, `App.css`, `tests/client/App.test.tsx` -- `App({ klokke })`; velgeren i toppfeltet etter produktnavnet; F1 med overskrift, hjul, forklaring og meldinger
- [ ] `README.md` -- status: årshjulet vises

**Acceptance Criteria:**
- Given klokken 28.11.2026, when appen starter, then F1 viser 2026 og det er sendt nøyaktig ett `GET /api/activities` [auto]
- Given eksemplene i `epics.md`, when F1 viser 2026 og 2027, then månedstallene er som i matrisen [auto]
- Given F1, when den vises, then forklaringen «Tallene viser unike aktiviteter som berører måneden. En aktivitet over et månedsskifte telles i begge månedene, så tallene kan ikke summeres.» [FORELØPIG] står ved hjulet, og sentrum viser bare året [auto]
- Given velgeren, when ◀, ▶ eller et nabotall velges, then hjul og velger viser det valgte året uten nytt kall [auto]
- Given tastatur, when brukeren tabulerer fra toppfeltet, then hjulet er ett tabulatorstopp og piltaster, Home og End flytter fokus uten å bytte år [auto; fokusringens synlighet manuelt]
- Given radene Henter–Sent svar i matrisen, when F1 vises, then utfallet er som angitt [auto, styrt klokke for fristen]

## Implementation Notes

## Spec Change Log

## Review Triage Log

## Design Notes

- **Grensesnitt mot 1.5 del B:** `App` eier planen og valgt år. 1.5-komponentene får `valgtAr`, `aktiviteter` (`null` til planen er hentet), `onPlanEndret(heleListen)` = `settAktiviteter`, `onByttAr(ar)` og «i dag» som `ÅÅÅÅ-MM-DD`. Dette er antakelsene i 1.5-spesifikasjonen; godkjennes denne, er de avklart.
- Månedene får `role="button"` nå selv om aktivering kommer i 2.1, så semantikken ikke endres senere. Uten aktivering mellom 1.3 og 2.1.
- År utenfor 0001–9999 kan ikke ha aktiviteter og teller 0.
- 800 px er valgt for at hjul og toppfelt skal få plass i 1920 × 1080; lesbarhet på projektor [VALIDERES].

[FORELØPIG] mikrotekst (Sebastian, UX-fagansvar, godkjenner): «Henter planen …»; «Planen kunne ikke hentes. Kontroller at appen kjører, og last siden på nytt.»; forklaringen over.

## Verification

**Commands:**
- `npm test` -- alle grønne
- `npm run typecheck` -- ingen feil
- `npm run build` -- klienten bygges

**Manual checks (av Lars; ikke verifisert før resultat er notert):**
- Edge og Chrome, 1920 × 1080: tolv like sektorer, januar øverst, sterke linjer, ingen overlapp, hele hjulet synlig uten rulling
- Synlig fokusring rundt måneden i fokus; tabulatorrekkefølge toppfelt → hjul
- Valgt år skiller seg tydelig fra primærknapper og er aldri oransje
- Stikkprøve med Windows Narrator: månedenes navn leses ved piltaster
- Kalenderårbytte under 1 s med testmengden i testplanen (NFR-6; formell måling i 3.10)
