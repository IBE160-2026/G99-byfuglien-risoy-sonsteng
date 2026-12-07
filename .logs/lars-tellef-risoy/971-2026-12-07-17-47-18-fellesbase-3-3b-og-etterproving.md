# Fellesbase for 3.3b og etterprøving

## 2026-12-07 kl. 17:47 — Lars Tellef Risøy

### Oppgave
Klargjøre manuell kontroll 2.4–2.6, deretter arbeide selvstendig med review, integrasjon og etterprøving mot foreløpig frist 15.12.

### Plan
- Fetch og PR-status; fjerne avhengigheter; automatisere det som ikke krever menneske; oppdatere matrise og gjenopptakelsesfil.

### Resultat
- #36: de to ventende loggcommitene pushet (677c4af). #23: Ready, Elias bedt om review.
- Pushet `integrasjon/base-3-3b` (9062369): main + 1.3–1.6, 2.1–2.6 og 3.7a; typecheck, 1832/1832 tester og build grønne. Ingen PR.
- C4: akseptansekriteriet oppfylt (24/24, Edge og Chrome).
- Agentkontroller F2–F6 og H1–H4 uten avvik, unntatt toppfeltet i demo-modus. Ikke menneskelig kontroll.
- Utenfor repoet: testfil og NFR-6-måleark (`kontroll-2x/`), melding til Sebastian (ikke sendt), KI-loggutkast, SM-2.
- Ingen PR hadde menneskelig godkjenning; ingen merge.

### Åpne punkter
- Demo-merket bryter toppfeltet i månedsvisningen ved 1920 px (UX, Sebastian).
- Manuell kontroll 2.4–2.6, F7/F8 og NFR-6-måling.
- Beslutninger for 1.4 (tegnforklaring) og 2.2/2.3 (WCAG 2.5.3).
- Kjerneflyten 3.3b–3.8 er ikke publisert.
- KI-loggutkastet for økten venter på kontroll.
