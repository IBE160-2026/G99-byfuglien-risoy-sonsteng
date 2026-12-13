# Nattmandat: ferdigstilling av Sambandet v1 (Sebastians del)

## 2026-12-14 kl. 00:30 — sebastian.byfuglien

### Oppgave
Ferdigstille Sebastians del: logger, gjennomgang av åpne PR-er, B4, B2, SM-4-organisering. Funksjonsfrys.

### Plan
- Status → egne logger på ren gren → B4 → delta-gjennomgang av PR-er → rapport. Ingen tunge tester, ingen godkjenninger på vegne av Sebastian.

### Resultat
- `main` = c81a905. #83 (sesjonslogger 993/996, issues.md) og #84 (B4 i spec 2.1) åpnet; begge kun dokumentasjon.
- Gjennomgang (ingen blokkerende funn): #78 (7cf3705; FR-20-tekst + test; CI grønn; mangler KI-logg og menneskelig godkjenning), #82 (4e65f3f; kun direkte hopp 1999→2100 mistes, dokumentert), #81, #80 (to KI-logger `IKKE KONTROLLERT`), #76 delta 68156b7→eb78631 (kun to Lars-loggfiler), #61/#67/#70 deltaer (nye logger, TEKNISK-03-resultat, 4.3-status; ærlige forbehold).
- B2 fra #13 uendret: ikke dokumentert og ikke bekreftet gjennomført.
- KI-loggutkast 13.12 (UX) og 14.12 (nattmandat) i `G99-review-notes`, ukontrollert.

### Åpne punkter
- Sebastian: kontroll av KI-logger (13.12 UX, 14.12, og de to på #80 av Elias), menneskelige godkjenninger (#78, #76 fornyet, #75, #81, #82, #80, #61/#67/#70 hvis ønsket), SM-4 gjennomføring og dokumentasjon (etter at #64 er integrert).
- Lars: integrere V2 og dokumentasjon fra `fix/3-11-datovelger-lagdeling` i #64; E1, E3, NFR-6, full testkjøring, SM-2, sensorkontroll.
- Elias: bekrefte restrisikoene på #67; Safari-retest; C-5-retest eller dokumentert restrisiko.
