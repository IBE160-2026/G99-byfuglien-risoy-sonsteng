---
title: 'Story 3.8: Forkaste gjennomgangen'
type: 'feature'
created: '2026-12-08'
status: 'in-progress'
route: 'dispatch'
review_loop_iteration: 0
context: []
---

> Skrevet av KI-agenten i en ubetjent økt. Specen er ikke godkjent av et gruppemedlem, og de interaktive stegene i `bmad-build` er ikke kjørt.

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** En gjennomgang kan ikke avbrytes uten å lagre noe.

**Approach:** «Forkast gjennomgang» i F7 med bekreftelse i modalen fra Epic 1/2. Forkasting skjer bare i klientens tilstand.

## Boundaries & Constraints

**Always:** Ordlyden i `epics.md`. «Fortsett gjennomgangen» er trygt standardvalg; Esc gjør det samme. Én aktiv modal. Test først (G4).

**Never:** Kall til `/api/review/commit` eller `/api/activities`. Gjennomgangsindikator (3.6), redigering av forslag (3.5) eller oppsummering (3.7b).

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior |
|----------|--------------|---------------------------|
| Åpne | «Forkast gjennomgang» | Dialog over F7, fokus på «Fortsett gjennomgangen», fokus holdes inne |
| Trygt valg | «Fortsett gjennomgangen» eller Esc | F7 uendret, fokus på «Forkast gjennomgang» |
| Forkast | «Forkast uten å lagre» | F1 i valgt kalenderår, melding, ingen kall, forslagene fjernet, opplasting tilgjengelig |
| Holdt Enter / dobbeltklikk | Gjentatt aktivering | Forkaster ikke |

</frozen-after-approval>

## Leveranse i to deler

1. Mot `main`: `client/src/analyse/ForkastGjennomgang.tsx` (knapp, dialog, `FORKASTET_MELDING`). `Modal.tsx`, `Modal.css` og `stoppHoldtEnter.ts` er uendrede kopier fra 2.x-stabelen, så sammenslåingen går uten konflikt så lenge de ikke endres der.
2. Stablet på 3.3b (`feat/3-8-kobling-i-app`): kobling i `Gjennomgang.tsx`, `App.tsx` og `LagretMelding.tsx`.

## Tasks & Acceptance

- [x] `tests/client/ForkastGjennomgang.test.tsx` + komponenten
- [x] `tests/client/ForkastIApp.test.tsx` + koblingen (del 2)
- [ ] Når 3.6 er inne: gjennomgangen forkastes også etter navigasjon til F1/F2, og indikatoren forsvinner
- [ ] Når 3.5 er inne: endringer i forslag ligger i samme tilstand og tømmes
- [ ] Manuelt (Sebastian eller Elias): synlig fokus, utseende og skjermleser i Edge
- [ ] `bmad-code-review` i en fersk økt

## Valg som må bekreftes

- Etter forkasting går fokus til «Last opp dokument» ([FORELØPIG]; UX-spinen sier ikke hvor).
- Knappen står under forslagslisten i den minimale F7. Plasseringen i full F7 avgjøres i 3.4–3.6.
