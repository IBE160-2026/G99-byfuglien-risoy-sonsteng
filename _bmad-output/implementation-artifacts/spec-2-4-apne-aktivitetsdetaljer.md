---
title: 'Story 2.4: Åpne aktivitetsdetaljer'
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

**Problem:** Troppssjefen kan ikke åpne en aktivitet og se ansvarsområde og merknader.

**Approach:** F3 som lesevisning i den felles modalen for F3–F5, åpnet gjennom `ApneAktivitet`, som blokkene (2.2) og radene i dagsoversikten (2.3) kaller.

## Boundaries & Constraints

**Always:**
- Kriteriene for Story 2.4 i `epics.md` gjelder ordrett.
- Test først (TDD) for alt som kan verifiseres automatisk.
- Godkjent grensesnitt: `type ApneAktivitet = (id: string, utloser: HTMLElement) => void`. `App` eier åpen aktivitet og modaltilstanden; én modal for F3–F5, med innholdet styrt av en `visning` (`'detaljer'` nå).
- `App` setter fokus på `utloser` før modalen åpnes (Safari fokuserer ikke knapper ved klikk).
- Fokus etter lukking: `utloser` hvis den står i dokumentet; ellers `[data-fokusmaal="dagsoversikt"]`; ellers `[data-fokusmaal="maned"]`. Aldri et fjernet element.
- Aktiviteten slås opp i planen på `id`; blokker og rader bruker `id` som React-nøkkel. Åpning gjør ingen API-kall.
- All brukertekst vises som ren tekst; merknader med `white-space: pre-wrap`. Bare feltene i AD-4.
- Bare CSS-variablene fra `global.css`; ny mikrotekst merkes [FORELØPIG].

**Never:** «Rediger» og «Slett» (2.5, 2.6), nye modaler eller fokusfeller, blokker og dagsoversikt (2.2, 2.3), serverendringer, nye avhengigheter.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior |
|---|---|---|
| Åpning | `apne(id, blokk)` | «Aktivitetsdetaljer»: Tittel, Startdato, Sluttdato, Kategori, Ansvarsområde, Merknader; «Lukk» |
| Formater | 2026-03-02 – 2026-03-13, kategori Ø | «02.03.2026», «13.03.2026», «Ø – Øvelser og oppdrag» |
| Avsnitt | «Første avsnitt.\n\nAndre avsnitt.\nNy linje.» | linjeskiftene bevart |
| HTML som tekst | `<script>alert(1)</script>`, `<b>fet</b>` | vises bokstavelig; ingen elementer lages |
| Tom merknad | `""` | «Ingen merknader» [FORELØPIG] |
| Lang tekst | 5 000 tegn; lang tittel uten mellomrom | brytes; modalen kan rulles; ingen vannrett rulling |
| Ukjent verdi i planfilen | ukjent kategorikode eller ugyldig dato | lagret verdi vises som den er; ingen krasj |
| Lukk / Esc | utløseren finnes | modalen lukkes; fokus på utløseren; visning uendret |
| Utløser borte | dagsoversikt finnes / finnes ikke | fokus på dagsoversiktens / månedens overskrift |
| `id` forsvinner | planen byttes mens F3 er åpen | modalen lukkes med samme returregel |
| Ukjent `id` ved åpning | `apne('finnes-ikke', el)` | ingenting åpnes |

**Avklart (Lars 2026-12-04):** innledende fokus i F3 står på selve dialogen [FORELØPIG, Sebastian].

</frozen-after-approval>

## Code Map

Sammenlignet 2026-12-05 med `integrasjon/natt-2026-12-04` (ebeb9c8, lokal): 1.6 med rettelsene av lagringsmelding og fokus (d3394eb), 1.4 og 2.1; ingen av dem er i `main`. 2.2 og 2.3 er ikke implementert.

- `client/src/App.tsx` -- eier planen (`usePlan`), `vistManed`, `skjemaApent` og lagret-meldingen; får åpen aktivitet `{ id, utloser, visning }` (2.2 innfører `id`)
- `client/src/felles/Modal.tsx` -- `tittel`, `onLukk`, `escSperret`, `initialFokus`. Husker fokusert element ved åpning og gir fokus tilbake bare hvis det er tilkoblet; reservemålet settes av eieren etter lukking (layout-effekt). Uten `initialFokus` får første kontroll fokus, og dialogelementet kan ikke pekes ut utenfra: fokus på selve dialogen krever en liten utvidelse
- `client/src/felles/Modal.css` -- modallaget ruller; bryting av lange ord må innholdet selv sørge for
- `shared/dato.ts` (`formaterDato`, `erGyldigDato`; `formaterDato` gir meningsløs tekst for en ugyldig verdi), `shared/kategorier.ts` (`KATEGORIER`, `erKategorikode`; «kode – navn» som i `felter/Kategorifelt.tsx`)
- `client/src/felles/Kategorimerke.tsx` (1.4) -- trengs ikke; F3 viser «kode – navn» som tekst
- `client/src/aktivitet/NyAktivitetModal.tsx` -- har den lokale `stoppHoldtEnter`; `App.tsx` stopper holdt Enter på «Ny aktivitet»
- Mocks: F3 har ingen HTML-mock; `_bmad-output/planning-artifacts/ux-designs/ux-G99-byfuglien-risoy-sonsteng-2026-11-02/wireframes/flow-f2-f3-manedsvisning-v3-2026-11-03.forhandsvisning.png` (ikke gjennomgått for dette utkastet)

## Tasks & Acceptance

**Execution** (test først):
- [ ] `client/src/aktivitet/Aktivitetsdetaljer.tsx` + CSS, `tests/client/Aktivitetsdetaljer.test.tsx` -- ren lesevisning (aktivitet inn, `onLukk`); definisjonsliste; matrisens format-, tekst- og verdirader (`formaterDato` bare når `erGyldigDato`, kategorinavn bare når `erKategorikode`)
- [ ] `client/src/felles/Modal.tsx`, `tests/client/Modal.test.tsx` -- innledende fokus kan settes på selve dialogen; øvrig atferd uendret
- [ ] `client/src/aktivitet/AktivitetModal.tsx`, test -- den felles modalen på `felles/Modal` med `visning`; tittel og innledende fokus
- [ ] `client/src/aktivitet/useApenAktivitet.ts`, test med to falske utløsere og fokusmål -- `ApneAktivitet`, lukking, reservefokus, `id` borte
- [ ] `client/src/App.tsx`, `tests/client/App.test.tsx` -- koble hooken og modalen; gi `apneAktivitet` til F2
- [ ] Etter 2.2/2.3: koble blokker og rader; tester for klikk, Enter, mellomrom, rad, flerukesaktivitet fra begge blokkene, `fetch` ikke kalt; holdt Enter på «Lukk» åpner ikke på nytt (flytt `stoppHoldtEnter` til `client/src/felles/` og bruk den på blokker og rader)

**Acceptance Criteria:** `epics.md` Story 2.4; matrisen over.

## Implementation Notes

## Spec Change Log

**2026-12-04 – anbefalte løsninger godkjent av Lars Tellef Risøy.** «Jeg godkjenner alle anbefalte løsninger og dokumenterte avvik for 2.2–2.6 som er presentert i beslutningsoversikten.» «Disse beslutningene godkjenner de presenterte løsningene, men erstatter ikke obligatorisk menneskelig spesifikasjonsgjennomgang der denne gjenstår.» Stablingen 2.1 → 2.2 → 2.3 → 2.4 → 2.5 → 2.6 på separate brancher er godkjent. **CHECKPOINT 1 for spesifikasjonen gjenstår; status er `draft`.**

**2026-12-05 – avstemt mot koden (KI-agent).** Code Map, oppgaver og utdaterte utsagn er sammenlignet med `integrasjon/natt-2026-12-04` (ebeb9c8). Frosne blokker og vedtak er ikke endret. **CHECKPOINT 1 gjenstår; status er `draft`.**

## Review Triage Log

## Design Notes

- **Rekkefølge:** startes mot `ApneAktivitet`; ferdigstilles først når 2.2 og 2.3 er merget (`epics.md`). Til da kan ikke F3 nås i appen, og storyen merges ikke. Stablet på 2.3-branchen (stablingen 2.1 → 2.6 godkjent av Lars 2026-12-04). Typen `ApneAktivitet` ligger i `client/src/aktivitet/apneAktivitet.ts` (spec-2-2); `useApenAktivitet.ts` overtar tilstanden `App` fikk i 2.2.
- «Lukk» er sekundærknapp; plasseringen sammen med «Rediger»/«Slett» avgjøres i 2.5/2.6 [FORELØPIG].

## Verification

**Commands:** `npm test`, `npm run typecheck`, `npm run build` -- alle grønne

**Manual checks** (story-eier; ikke verifisert før resultat er notert):
- Edge og Chrome 1920 × 1080: dempet månedsvisning, lange merknader, ingen vannrett rulling; synlig fokus; ingen fokusring etter museklikk; projektor
- Narrator: dialogtittel, feltnavn med verdier, retur til blokk og rad
- NFR-6: åpning under 1 s med testmengden i testplanen
