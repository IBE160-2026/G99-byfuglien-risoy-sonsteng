---
title: 'Story 3.8: Forkaste gjennomgangen'
type: 'feature'
created: '2026-12-08'
status: 'done'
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
- [x] Når 3.6 er inne: gjennomgangen forkastes også etter navigasjon til F1/F2, og indikatoren forsvinner (`ForkastIApp.test.tsx`, «etter et besøk i F1»)
- [x] Når 3.5 er inne: endringer i forslag ligger i samme tilstand og tømmes (`ForkastIApp.test.tsx`, «etter redigering og godkjenning»)
- [x] Manuelt (Sebastian eller Elias): synlig fokus, utseende og skjermleser i Edge (A1 verifisert 11.12 med 3G-profil og Narrator; endelig UX-godkjenning av #58 ført av Lars, muntlig delegert fra Sebastian)
- [ ] `bmad-code-review` i en fersk økt, uavhengig av forfatteren (delta-review av 3.8-delen i #58 er gjort av Elias 10.–11.12 og godkjent av ham 2026-12-11, men Story 3.8 står som `review` i `sprint-status.yaml` til en uavhengig review og de øvrige kvalitetsportene er oppfylt)

## Valg som må bekreftes

- Etter forkasting går fokus til «Last opp dokument» ([FORELØPIG]; UX-spinen sier ikke hvor).
- Knappen står under forslagslisten i den minimale F7. Plasseringen i full F7 avgjøres i 3.4–3.6.

## Verifisering på `main` (2026-12-11)

Levert og merget via #58 (merge `33d4b66`); #47 og #48 er lukket uten unikt innhold. Kontrollert mot Story 3.8 i `epics.md` på `origin/main`, uten endring av produktkode:

- Dialog og tekst: `ForkastGjennomgang.tsx` har tittelen «Forkaste gjennomgangen?», brødteksten fra kriteriet og knappene «Fortsett gjennomgangen» (primær, først, fokus) og «Forkast uten å lagre». Fokus holdes inne i `Modal`.
- Trygt valg og Esc: F7 uendret, fokus tilbake på «Forkast gjennomgang» (`ForkastGjennomgang.test.tsx`, `ForkastIApp.test.tsx`).
- Forkasting: `App.tsx` nullstiller gjennomgangen, F1 i valgt kalenderår, meldingen `FORKASTET_MELDING`, «Last opp dokument» får fokus; ingen kall til `/api/review/commit` eller `/api/activities` (testet).
- Holdt Enter og dobbeltklikk forkaster ikke (testet).
- Valget «fokus til Last opp dokument» står fortsatt som [FORELØPIG] i specen; UX-spinen sier ikke hvor fokus skal gå.

### Review Findings

**bmad-code-review 2026-12-13** (kjørt av KI-agenten i Elias' økt; fire lag som ferske underagenter på samme modell, `claude-sonnet-5-5`: blind-hunter, edge-case-hunter, verification-gap og acceptance-auditor). Granskede endringer: `git diff 821ad1d 33d4b66` begrenset til 3.8-filene (PR #58; 3.7b-delene i `App.tsx` er ikke vurdert her). Alvorlighet er satt ved triage. **Ingen kjøring av tester eller UI i denne reviewen**; funnene er verifisert mot koden. Reviewen er KI-utført og er ikke en menneskelig kontroll.

- [x] [Review][Patch] Forkasting fra månedsvisning (F2) og etter besøkt måned er ikke testet — alle fem scenarioene i `ForkastIApp.test.tsx` starter i F1 med `vistManed === null` og `sistBesokt === null`; fjernes `setVistManed(null)` eller `setSistBesokt(null)` i `forkastGjennomgangen`, består alle testene [tests/client/ForkastIApp.test.tsx]. Legg til: åpne en måned, last opp, forkast; forvent årsvisning, meldingen og ingen «Valgt: …» på hjulet. Alvorlighet: middels (AC «F1 i valgt kalenderår»). Kilde: verification-gap. **Fikset 2026-12-13:** to nye tester i `ForkastIApp.test.tsx` (gjennomgang startet fra F2 gir årsvisning; besøk i en måned og tilbake gir ingen «Valgt:» etter forkasting). Bekreftet ved mutasjon: uten `setVistManed(null)` eller `setSistBesokt(null)` feller de.
- [x] [Review][Patch] «F1 i det valgte kalenderåret» endrer aldri året i testen — testen kommenterer «2027 valgt», men `tilGjennomgangen()` velger ikke 2027; en `setValgtAr(klokkeåret)` i `forkastGjennomgangen` ville bestå [tests/client/ForkastIApp.test.tsx:573-613]. Velg 2027 før opplasting og forvent 2027 etter forkasting. Alvorlighet: lav–middels. Kilde: verification-gap. **Fikset 2026-12-13:** ny test velger forrige år (2025) før opplasting og forventer «Årshjul 2025» etter forkasting; mutasjon (`setValgtAr(2026)`) feller den. Kommentaren om «2027 valgt» er rettet.
- [x] [Review][Patch] Tredje forkasting-test sjekker ikke fokus etter andre forkasting — fokus på «Last opp dokument» er bare asserted etter første runde. Alvorlighet: lav. Kilde: verification-gap. **Fikset 2026-12-13:** fokus på «Last opp dokument» er nå asserted etter andre forkasting.
- [x] [Review][Defer] Meldingen «Ingen aktiviteter ble lagret» kan være feil når utfallet av en fullføring var uavklart og brukeren gikk tilbake til F7 og forkastet [client/src/App.tsx `forkastGjennomgangen`, `FORKASTET_MELDING`] — deferred, `maybe-false` (middels hvis den inntreffer): usikkert om F8 i «usikker»-fasen kan forlates til F7; avgjøres av 3.7b-oppførselen. Det som avklarer det: kan «Tilbake» velges når commit-utfallet er uavklart? Hører til 3.7b-gjennomgangen.
- [x] [Review][Defer] Fullført-meldingen settes direkte med `setStripe`, mens forkasting går via `ventendeStripe` (D2: Narrator leser ikke tekst lagt til i samme ramme som en modal lukkes) [client/src/App.tsx `fullforGjennomgang`] — deferred: tilhører 3.7b; testes mot Narrator i 3.7b sin manuelle kontroll.
- [x] [Review][Defer] En ventende forkastet-melding (to rammer) kan overskrives av en annen melding; en eksisterende melding fjernes før den nye settes [client/src/App.tsx] — deferred: lav, krever to hendelser innen to rammer; vurderes ved samlet meldingsmodell.

**Avvist ved triage:** manglende `beforeunload`-vern og tap av gjennomgang ved omlasting (ikke i AC; gjennomgangen er bevisst kun i minnet per spec 3.6); forkasting kun i F7 og ikke i F8 (ikke i AC); antall forslag i dialogteksten (dialogteksten er godkjent mikrotekst, spec-endring); `forkastinger + 1` fra render-closure og dobbeltteller (ikke utløsbar: dialogen lukkes ved første forkasting); `e.detail <= 1` kan svelge et bevisst raskt klikk (kjent og tilsiktet mot dobbeltklikk); `details?: unknown` uten typevakt og `likPlanBortsettFra` uten direkte test (3.7b-kode, dekket av `lagringsutfall.test.ts`); ekstra `ForkastGjennomgang.css` og 3.7b-felt i `lagringsutfall.ts` (informasjon, forslag om å endre spec); 3.7b-kobling uten tester i diffen (testet i `FullforingIApp.test.tsx`); `LagretMelding` uten `forkastet`-test (dekket indirekte via `App`, én melding om gangen).

**Acceptance-auditor:** ingen brudd på akseptansekriteriene for 3.8; dialogtekst, standardvalg, fokus, Esc, «ingen kall til server» og sperre mot holdt Enter og dobbeltklikk stemmer med `epics.md`.

**Status etter review (2026-12-13):** ingen brudd på akseptansekriteriene funnet. Gjenstår **tre testpatcher** og en uavhengig menneskelig kontroll: (1) manuell fokus-/skjermleserkontroll i Edge for 3.8 er ikke ført, (2) KI-loggene fra 12-09 og 12-12 for 3.8 er `IKKE KONTROLLERT`, (3) spec-oppgavene som venter på 3.5/3.6 er ikke lukket. Per Elias' instruks er `sprint-status.yaml` **ikke** endret, og storyen står fortsatt `review`.
