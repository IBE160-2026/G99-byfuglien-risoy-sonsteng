# Story 3.11 – manuell sluttkontroll (protokoll)

Skrevet av Claude Code 13.12.2026. **Ingen av testene er utført.** «Forventet» er ikke et resultat: fyll inn «Resultat» selv med OK, AVVIK (beskriv) eller IKKE PRØVD. Protokollen erstatter testinstruksen i gjennomføringsdokumentet kap. 6 (som nevner NVDA; her brukes Windows Narrator). Skripts og komponenttester har kontrollert mye av flyten; her prøves det som krever øyne, ører og hender.

## Før du starter

| | |
|---|---|
| Versjon | Branch `planning/ux-polering-2026-12-11`, HEAD (siste endring i `client/`/`shared/`: `cd09850`). Noter commit: __________ |
| Start | I worktreet: `npm ci` (bare første gang), `npm run demo`, åpne http://127.0.0.1:3000. Annen port: `$env:PORT=3010; npm run demo` |
| Tom plan | Flytt `data\plan.json` til `data\plan.kopi.json` hvis den finnes |
| Dokumenter | `testdata\TEST-01_EXREG_FROSTLYS_FIKTIV.docx` (12 forslag; nr. 3, 6, 8 og 10 har felt som må rettes). Lag en kopi med langt navn: `TEST-01_EXREG_FROSTLYS_med_svært_langt_navn_for_å_prøve_linjebryting_i_overskriften_FIKTIV.docx` (demo-modus kjenner igjen innholdet, ikke navnet) |
| Nettleser | Edge, 100 % zoom, maksimert på 1920 × 1080. Chrome: gjenta bare B1–B4 |

Tre gjennomkjøringer (A, B, C) og en kontrastmåling (D). Regn med å bruke A–C i rekkefølge uten å starte på nytt imellom.

## A. Uten mus, med Narrator (Ctrl+Win+Enter av/på)

| # | Gjør | Forventet | Dekker | Resultat |
|---|---|---|---|---|
| A1 | Tab til årsvelgeren i F1 | To stopp; leses «Forrige kalenderår, 2025» og «Neste kalenderår, 2027»; synlig oransje ramme | UX-01, P01 | OK på 31df4ed (gjenbrukt), Sebastian, 13.12.2026 |
| A2 | Enter på «Neste kalenderår», så Enter igjen | Året skifter; fokus står på samme knapp | UX-01 | OK på 31df4ed (gjenbrukt), Sebastian, 13.12.2026 |
| A3 | Tab til hjulet, piltaster, Enter på en måned | Månedsvisningen åpnes; overskriften får fokus og leses | FR-10, NFR-7 | OK på 87ce12d, Sebastian, 13.12.2026, Edge + Narrator |
| A4 | Tab til «neste måned»; Enter tre ganger; så Space én gang | Fokus blir på knappen; ny måned leses **én** gang for hvert bytte; Space virker som Enter | P03 | OK på 87ce12d, Sebastian, 13.12.2026, Edge + Narrator |
| A5 | «Til årsvisning», Tab til «Last opp dokument», Enter; velg fila med langt navn; analyser | F7 åpnes; overskriften får fokus og leses med filnavnet | P08, NFR-7 | OK på 87ce12d, Sebastian, 13.12.2026, Edge + Narrator |
| A6 | Godkjenn forslag 1 med tastatur | Én melding «Forslag 1 er godkjent.» leses én gang; telleren oppdateres. Sperreårsaken med antall ubehandlede leses **ikke** opp (besluttet 13.12, alternativ A) | UX-09, P08 | **OK ved retest** (Sebastian, 13.12.2026, 678f98e); retestet etter endret kunngjøring (bfaa3ad) |
| A7 | Tab til «Neste ›», Enter | Neste ubehandlede blir aktivt; ingenting registreres; forrige melding leses ikke på nytt | P05 | OK på 87ce12d, Sebastian, 13.12.2026. Innledende observasjon (manglende navigasjon) ble avklart ved vellykket retest; ingen påvist feil |
| A8 | Tab til «Forkast gjennomgang», Enter, Esc | Dialog leses, fokus på «Fortsett gjennomgangen»; Esc lukker uten å forkaste | FR-24 | OK på 87ce12d, Sebastian, 13.12.2026, Edge + Narrator |
| A9 | Tab gjennom resten av F7 én gang | Alle kontroller nås, rekkefølgen er logisk, fokus er alltid synlig (også på grønn og rød knapp), ingen felle | NFR-7 | OK på 87ce12d, Sebastian, 13.12.2026, Edge + Narrator |

## B. Med mus: utseende og atferd (fortsetter fra A)

| # | Gjør | Forventet | Dekker | Resultat |
|---|---|---|---|---|
| B1 | Sammenlign års- og månedsvelgeren | Samme piltegn, størrelse og avstand | P01, P02 | OK på 87ce12d, Sebastian, 13.12.2026 |
| B2 | Se på toppen av F7 | «Gjennomgang» og filnavnet (med ikon) på én linje eller ryddig brutt; statuslinje og tynn fremdriftslinje under; ingen sidelengs rulling; demo-merket synlig | P08 | OK på 87ce12d, Sebastian, 13.12.2026 |
| B3 | Forslag 6: les feltene, rett ansvarsområdet, Godkjenn | Usikkert felt har stiplet ramme og «? Usikker dato – kontroller mot kilden.»; etter godkjenning (velg forslag 6 igjen) viser oversikten **ikke** «? Usikker», men merknaden står ved feltet | P04, FR-21, FR-23 | OK på 87ce12d, Sebastian, 13.12.2026 |
| B4 | Forslag 3: se Godkjenn; avvis | Godkjenn er utilgjengelig med synlig årsak; etter avvisning ingen problemmerker i oversikten | UX-02, UX-05, UX-06 | OK på 87ce12d, Sebastian, 13.12.2026 |
| B5 | Godkjenn et forslag, velg det igjen og tøm tittelen | Etter at feltet er forlatt: «! Manglende tittel – fyll inn.» og merket «! 1 må rettes»; årsaken under «Gå til oppsummering» nevner også «1 godkjent forslag har felt som må rettes.» | FR-2 | OK på 87ce12d, Sebastian, 13.12.2026 |
| B6 | Behandle alle de andre forslagene (godkjenn eller avvis), med Narrator på ved det siste | Oppsummeringen åpnes **ikke** av seg selv mens B5-forslaget er blokkert; etter det siste leses både valget og «1 godkjent forslag har felt som må rettes.» | UX-08 | OK på 87ce12d, Sebastian, 13.12.2026 |
| B7 | Skriv inn tittelen igjen | Oppsummeringen åpnes ikke av redigeringen alene; «Gå til oppsummering» blir tilgjengelig | UX-08 | OK på 87ce12d, Sebastian, 13.12.2026 |
| B8 | «Gå til oppsummering» | F8 med fargede ikoner og tekst, riktige tall, kalenderår og duplikatvarsel; jevn knappeavstand | P06, P07 | OK på 87ce12d, Sebastian, 13.12.2026 |
| B9 | «Tilbake til gjennomgangen», omgjør ett forslag | Du blir i F7; ingen automatisk overgang | UX-08 | OK på 87ce12d, Sebastian, 13.12.2026 |
| B10 | Gå til F8, **stopp serveren (Ctrl+C)**, velg «Fullfør og lagre» | Melding «Fikk ikke svar fra appen …» og «Fikk ikke hentet planen …»; «Fullfør og lagre» utilgjengelig; valgene beholdt | NFR-4, FR-26 | OK på 87ce12d ifølge samlet tilbakemelding, Sebastian, 13.12.2026 (ikke registrert per punkt) |
| B11 | Start serveren igjen, «Hent planen på nytt» | Meldingen sier at aktivitetene ikke finnes; du kan prøve på nytt | NFR-4 | OK på 87ce12d ifølge samlet tilbakemelding, Sebastian, 13.12.2026 (ikke registrert per punkt) |
| B12 | Se `data\plan.json` (eller årshjulet i en ny fane) **før** du fullfører (`plan.json` finnes kanskje ikke før første lagring) | Ingen aktiviteter er lagret ennå | FR-25, FR-26 | OK på 87ce12d ifølge samlet tilbakemelding, Sebastian, 13.12.2026 (ikke registrert per punkt) |
| B13 | «Fullfør og lagre» | Årshjulet med «N aktiviteter er lagret. De gjelder 2027.»; N stemmer med B8 | FR-26, FR-27 | OK på 87ce12d ifølge samlet tilbakemelding, Sebastian, 13.12.2026 (ikke registrert per punkt) |
| B14 | **Utføres før B13:** gjør vinduet ca. 800 px bredt i F7 og F8 | Knapper og filnavn brytes; ingen overlapp. (Årshjulet ruller sidelengs under ca. 1100 px; det er kjent.) | P07, P08 | **OK ved retest** (Sebastian, 13.12.2026, 678f98e), F7 og F8 (V1.1–V1.4, B14/F7, B14/F8). Tidligere avvik V1 er lukket |

## C. Alle avvist

| # | Gjør | Forventet | Dekker | Resultat |
|---|---|---|---|---|
| C1 | Last opp TEST-01 igjen; avvis alle 12 | F8 åpnes etter det siste: «0 aktiviteter lagres · 12 forslag forkastes» | UX-08 | OK på 87ce12d, Sebastian, 13.12.2026 |
| C2 | Se på knappene og fokus; Tab gjennom F8 med Narrator på | Fokus på «Oppsummering»; «Neste ›» har ingen rolle her. **Noter om meldingen om siste handling («Forslag N er avvist. Alle forslag er behandlet.») leses opp når F8 åpnes av seg selv** (utsatt funn fra code review 13.12) | P05, UX-08, UX-09 | **OK ved retest** (Sebastian, 13.12.2026, 678f98e), C2.1 og C2.2 (kunngjøring ved automatisk overgang til F8) |
| C3 | «Fullfør og lagre» | «Ingen aktiviteter ble lagret.»; planen har samme antall som før | FR-26 | **OK ved retest** (Sebastian, 13.12.2026, 678f98e), V2/C3: Narrator leser «Ingen aktiviteter ble lagret.». Tidligere avvik V2 er lukket |

## D. Kontrast (fargeplukker, f.eks. Colour Contrast Analyser)

| # | Mål | Krav | Målt | Resultat |
|---|---|---|---|---|
| D1 | «Godkjent», «Avvist», «Ubehandlet»-tekst mot bakgrunnen i oversikten | ≥ 4,5:1 (beregnet 7,8–8,1:1 for de fargede) | Tekstfargene #0F5C2E, #9F141A og #525252 målt i Edge DevTools | OK: beregnet kontrast ≥ 4,5:1 mot hvit og grå bakgrunn (Sebastian, 13.12.2026) |
| D2 | Fremdriftslinjens ramme mot bakgrunnen | ≥ 3:1 | rgb(62, 62, 62) 1px mot hvit: 10,70:1 | OK, rendret (Edge 159.0.4402.55 (headless, 1920 × 1080, CDP, computed style) på a39ae0e, 13.12.2026) |
| D3 | Fokusring mot hvit og mot grått panel | ≥ 3:1 (beregnet 4,59 og 4,20) | utlinje rgb(199, 80, 0) 3px: 4,59:1 mot hvit, 4,20:1 mot panel #F3F5F8 | OK, rendret utlinjefarge (ratio regnet av målt farge; Edge 159.0.4402.55 (headless, 1920 × 1080, CDP, computed style) på a39ae0e, 13.12.2026) |
| D4 | Tekst på Godkjenn-knappen; rød tekst på Avvis | ≥ 4,5:1 | Godkjenn: hvit på rgb(15, 92, 46) 8,11:1; Avvis: rgb(159, 20, 26) på hvit 8,11:1 | OK, rendret (Edge 159.0.4402.55 (headless, 1920 × 1080, CDP, computed style) på a39ae0e, 13.12.2026) |
| D5 | Projektor eller storskjerm, hvis tilgjengelig | Lesbart fra bakerste plass | – | IKKE PRØVD |

## E. SM-2-tester som ikke dekkes av A–D (kjøres på endelig `main`)

Testene E1–E10 står med handling, forventet resultat og godkjenner i `docs/testplan/sm2-kryssliste.md` §8 (PR #51). De gjentas ikke her. Kjør dem etter at PR-ene er merget, så de ikke må tas to ganger.

## Meldt status (ikke ført i resultatkolonnene)

Sebastian, kommentar på PR #64 13.12 (19:14 UTC): B10 – han gjennomfører de praktiske UX-testene. A1–A4 meldt bestått på `31df4ed`, A3–A4 kontrollert målrettet på `87ce12d`. Endringer i `client/`/`shared/` etter `87ce12d`: én tekststreng («Usikkert ansvarsområde»), en kommentar og kunngjøringen under «Gå til oppsummering» (alternativ A); A6 og B6 bør kjøres på siste commit, A1–A4 berøres ikke. Senere (natt til 14.12) er også F7-CSS rettet (datovelger og kategorivalg): kjør B3 på siste commit, og åpne datovelgeren for sluttdato ved 1440 px (i Safari: se om pilene og meldingen er synlige). Resultatene føres av testeren.

## Etter testen

Noter dato, nettleser med versjon, commit og hvem som testet. AVVIK føres i `story-3-11-gjennomforing.md`. Resultatene skal ikke fylles inn av en KI-agent ut fra forventningene.

## Resultatoppsummering 13.12.2026 (Sebastian)

Commit 87ce12d, Windows 11, Edge og Chrome, Windows Narrator, lokal demo på port 3011. Nettleserversjoner er ikke oppgitt og ikke registrert. Chrome B1–B4: bestått uten avvik. A1–A2 gjenbrukt fra 31df4ed. D2–D4 er senere målt rendret (se tabell D); D5 er ikke prøvd. Verdier som ikke er oppgitt er ikke registrert.

- **V1 (B14):** Datovelgeren for sluttdato vises delvis bak kildeutdragspanelet ved ca. 800 px. Årsak (analyse, ikke observert i nettleser): CSS-grid-sporene i F7 hadde minimum 0, så skjemasonen ble smalere enn datovelgeren (ca. 342 px) og sonen etter malte over den. Første rettelsesforsøk (minimumsbredder) feilet retest; løsning er nå Lars' overlay-regler i #64 etter UX-beslutning 13.12 (kalender foran nabopaneler). Målt i Edge: innenfor vinduet og ingen dekkede dager ved 800/1366/1920 px. Målrettet manuell retest gjenstår.
- **V2 (C3):** Narrator leste ikke «Ingen aktiviteter ble lagret.». Årsak ikke bekreftet. Sammenlign med A1 fra 10.12 (rask overgang F8 → F1; samme mønster, dokumentert begrensning).

### Sluttretest 678f98e (Sebastian, 13.12.2026)

Alle ti kontrollpunkter bestått uten avvik eller øvrige observasjoner: V1.1, V1.2, V1.3, V1.4, B14/F7, A6, C2.1, C2.2, B14/F8 og V2/C3. V1 og V2 er lukket. Sebastian godkjenner den manuelt verifiserte UX-løsningen for Story 3.11, inkludert Lars' datovelgerrettelse og V2-rettelsen for Narrator. **Dette er faglig UX-godkjenning, ikke formell PR-godkjenning av et ennå ikke integrert sluttbygg.** E1 og E3 gjenstår på integrert sluttbygg; D5 er ikke prøvd. Nettleserversjoner for den manuelle retesten er ikke oppgitt og ikke registrert.
