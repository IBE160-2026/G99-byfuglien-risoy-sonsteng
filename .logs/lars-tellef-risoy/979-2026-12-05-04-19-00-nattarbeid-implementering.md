# Nattarbeid: godkjenninger, implementering og integrasjon

## 2026-12-05 kl. 04:19 — Lars Tellef Risøy

### Oppgave
Størst mulig selvstendig implementeringsfremdrift fra 4.12 ca. kl. 23 til 5.12 kl. 09, innenfor vedtatte krav og kvalitetsporter, med egne brancher og draft-PR-er og uten merge til `main`.

### Plan
- Avklare godkjenninger mens Lars var til stede, deretter implementere godkjente stories med `bmad-build` (test først, review i tre lag).
- Klargjøre det som ikke var godkjent (spesifikasjoner, testdata, integrasjon, sjekklister).
- Arbeidsfil, rapporter og patcher utenfor repoet i `C:/IBE160 - Programmering med KI/nattarbeid-2026-12-04/`.

### Resultat
- Lars' beslutninger: CHECKPOINT 1 for 2.1 og 3.7a; sprint change proposal 2.12 godkjent; anbefalte løsninger for 2.2–2.6 (CHECKPOINT 1 for spesifikasjonene gjenstår).
- #12: godkjenning registrert (`5bb4db2`). #16: reviewkommentar postet, ingen Approve.
- #14: lagringsmeldingene rettet og testlekkasjen lukket (`348be12`). #17: fokus ved serverens feltfeil etter ukjent utfall (`d3394eb`).
- Draft-PR-er: #18 testplan v1.2; #19 arbeidsfordeling (`proposed`); #20 Story 3.7a (`6c6ba81`, 214 tester + 1 todo); #21 Story 2.1 (`62a687c`, 800 tester); #22 Story 1.4 (`514252a`, 671 tester); #23 forslag til NFR-6-testdata (`68e3aa3`, 680 tester); #24 lengre frist for to trege klienttester (746 tester).
- Sprintstatus på story-branchene: 1.4 og 2.1 `review`, 3.7a `in-progress` (Origin-testen venter på #10).
- Spesifikasjonsutkast 2.2–2.6, 3.9 og 3.10 på `planning/epic-2-klargjoring` (`6789f22`), status `draft`.
- `integrasjon/natt-2026-12-04` (`ebeb9c8` før denne loggen): 1.3–1.6, 1.4, 2.1 og 3.7a samlet; 1014 tester + 1 todo, typecheck og build grønne; ren klone installerte, testet og startet i demo-modus.
- Lokal prøveintegrasjon med 3.3a: 1200 grønne, 1 rød (`demo-manifest.test.ts`), 2 todo. Origin-testen for 3.7a skrevet og prøvd, lagret som patch.
- CI grønn på #12–#14, #17–#23 ved kontroll ca. kl. 04:14.
- Agentprøver i hodeløs Edge er gjort. Ingen manuell kontroll, skjermleser-, Chrome- eller projektorprøve og ingen NFR-6-måling er gjort. Ingenting er merget eller godkjent av andre.
- Bruksgrensen ble nådd i løpet av natten; arbeidet fortsatte etter nullstilling.
- KI-loggutkast ligger utenfor repoet i `ki-logg-utkast/` og er ikke committet.
- Lukket i `issues.md`: punktene om testplanparametre, 1.4, 2.1 (datovelger, ISO-uker), 3.7a-kontrakt og CHECKPOINT 1, sprint change proposal 2.12, kontrollpunktet 4.12, testlekkasjen i 1.5, utkaststatus for #12 og status for 1.3.

### Åpne punkter
- Gjennomgå og godkjenne KI-loggutkastene (natten 4.–5.12 med vedlegg, og avslutningen 3.12).
- CHECKPOINT 1 for 2.2–2.6, inkludert punktene «Til CHECKPOINT 1» (særlig grunnlagsbranch for 2.x-kjeden).
- Avklare de åpne spørsmålene i spesifikasjonene for 3.9 og 3.10.
- Manuelle kontroller før merge: `manuell-kontroll-epic-1.md` og `MANUELL-KONTROLL-1.4-og-2.1.md` (nattmappen).
- `bmad-code-review` i fersk økt for 1.4, 2.1 og 3.7a.
- Lese og avgjøre endringsforslaget i #19; review av #18, #20–#24.
- Etter at #10 er i `main`: merge inn i 3.7a, legg på `N7-origin-test.patch` og oppdater N7 i spesifikasjonen og `deferred-work.md`.
- Melde til Elias (utkast i nattmappen, ikke sendt): `demo-manifest.test.ts` feiler når `main` merges inn i #8–#10; demo-flyten kjenner ikke testdokumentene; to `DemoMerke`-tester må tilpasses; sprintstatus og spesifikasjoner for 3.1–3.3a spriker.
- Sebastian: hjulteksten ligger tett på markeringskanten ved 720 px når 1.4 og 2.1 kombineres; navnet «Valgt: …» med fordeling og ny [FORELØPIG] mikrotekst i 2.1 og 1.4.
- Denne loggen og samlet `issues.md` ligger på `integrasjon/natt-2026-12-04`; den må føres til `main` av den som integrerer.
