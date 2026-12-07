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

## 2026-12-07 kl. 18:20 — Lars Tellef Risøy

### Oppgave
Selvstendig arbeid: programmering, testing og ferdigstilling mens Lars var borte.

### Plan
- UX-forslag i egen worktree, reisetest, 3.9/3.10, NFR-6, oppfølging av Elias' reviews, prøveintegrasjon.

### Resultat
- Pushet: 2806fb1 (#17), 4427562 (#28), e3ebdc3 (#18), f357a49 (#30), fc4ac55 (test/e2e-kjerneflyt-api).
- Lokalt: forslag/ux-2x (2501d0e). Kommentarer på #17, #35, #37; beskrivelsen av #20 oppdatert.
- Prøveintegrasjon med 4.1–4.4: 2214/2214 (fec6daf).

### Åpne punkter
- #29 må synkroniseres med 4427562 etter den manuelle kontrollen.
- Fasit v0.3 og TEKNISK-03 venter på Lars.
