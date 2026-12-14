# Statusavstemming 14.12.2026

Utført med `bmad-sprint-planning`, intensjon `fix`, på `main` `f1fe56d`. Forslaget er godkjent av Lars Tellef Risøy 14.12.2026, med et avgrenset unntak fra dokumentasjonsfrysen. Dette er ikke et gruppevedtak. Ingen kode er endret, og ingen nye tester, reviews eller manuelle kontroller er gjort.

`done` bygger på eksisterende bevis og forbeholdene under. Endringen er ingen påstand om at udokumenterte kontroller er gjennomført.

## Endringer

- `review` → `done`: 2.1, 2.2, 2.3, 2.4, 2.6, 3.5, 3.6, 3.8.
- Epic 2: `in-progress` → `done`.
- `in-progress` → `review`: 3.9, 3.10, 3.11, 4.3, 4.4.

## Forbehold for stories satt til `done`

| Story | Forbehold |
| --- | --- |
| 2.1 | Etterkontrollen G5 er dekket av K1 (Lars, 08.12, testbygg `0d313b7`). Månedsnavigasjonen er endret senere i Story 3.11; K1 er ikke gjentatt. |
| 2.2–2.4 | Spesifikasjonene krever test først (TDD). Det er ikke funnet notert rødt-først. |
| 2.1–2.4, 2.6 | Reviewene er utført av KI-agent på mandat. Story 3.11 har endret grensesnittet etter flere av de manuelle kontrollene. Projektor er utelatt (Lars 11.12). |
| 3.5 | Åpen beslutning om ugyldig KI-dato er avgjort som B9 (Sebastian, PR #64). Avkryssingen i spesifikasjonen er ikke oppdatert. |
| 3.8 | Manuell fokus- og skjermleserkontroll bygger på M7 (Sebastian, delvis bestått; avviket A1 gjaldt 3.7b) og U2–U4. Elias har skrevet deler av koden og godkjent PR #58 som inneholder den. |

## Stories i `review`: hva som gjenstår

| Story | Gjenstår eller ikke dokumentert |
| --- | --- |
| 1.4 | Manuell kontroll i Chrome med spesifikasjonens datasett. UX-godkjenning av tegnforklaringen er gitt (Sebastian, PR #42; PR-en godkjent av Elias). |
| 3.3b | KI-logg fra byggeøkten 06.12 mangler. |
| 3.7b | Noen testhull, og punkter utsatt til etter v1 (PR #86). F8-restrisikoen er akseptert av Lars, Elias og Sebastian (PR #85). |
| 3.9 | `bmad-code-review` ikke funnet. C-5-retesten har forbehold. |
| 3.10 | `bmad-code-review` ikke funnet. Kontroller utelatt etter sjekklisten §1.7 (Lars 11.12) er ikke gjennomført. |
| 3.11 | (Rettet 14.12) KI-loggen `2026-12-12-story-3-11-sluttjustering` er kontrollert av Elias 14.12; banneret «UTKAST» øverst i filen er foreldet. R1 ved ca. 1440 px: se beslutningene under. |
| 4.1 | Lagring av forslag fra ekte modell er ikke prøvd. |
| 4.2 | Feil nøkkel er bare prøvd av KI-agent. Elias' godkjenning av Lars som testperson (PR #87) dekker ikke dette. |
| 4.3 | Enkelte punkter i TEKNISK-03 er ikke ført. Gruppen har vedtatt de tre restrisikoene (spec 4.3). |
| 4.4 | Spesifikasjonens håndkontroll av tallene er ikke funnet ført. |

## Kjent avvik utenfor endringene

FU-01 (Story 2.5, `done` fra før): Narrator leste ikke «Endringene er lagret.» i én kontroll. Akseptert av Lars 11.12; kriteriet er ikke dermed vist oppfylt.

## Ikke oppdatert

Spec-frontmatter, review-avkryssinger og `docs/testplan/sm2-kryssliste.md` §10.20 er ikke endret og kan avvike fra `sprint-status.yaml`. Beslutningene fra PR #85, #86 og #87 finnes i PR-kommentarer på GitHub.

## Beslutninger 14.12.2026 (meddelt av Lars Tellef Risøy)

Sebastians og Elias' beslutninger er gjengitt av Lars og ført av KI. Godkjenning av PR-en med dette dokumentet er deres skriftlige bekreftelse. Ingen beslutning gjør en uutført kontroll bestått.

| Story | Beslutning | Av | Grunnlag det gir for `done` |
| --- | --- | --- | --- |
| 3.3b | **Unntak fra KI-loggkravet** for byggeøkten 06.12. Loggen rekonstrueres ikke | Alle tre | `done`: kravet er unntatt ved gruppevedtak, ikke oppfylt. Review 09.12, FR-20 (#78) og PR #45 dekker øvrige porter |
| 3.7b | Restfunn kan utsettes til etter v1 hvis de ikke innebærer kritiske, uoppfylte akseptansekriterier. Sebastian kjenner ingen ytterligere blokkerende UX-problemer og opprettholder restrisiko og tekster | Lars, Sebastian | `done`: restfunnene (testhull, én svak test, dokumentasjon, punktene utsatt i #86) er ikke kritiske kriterier |
| 3.11 | Ikke-kritiske UX-begrensninger akseptert: POST-antall ikke målt, R1 ikke prøvd ved eksakt ca. 1440 px, kategorifeltet ved ca. 800 px. Ingen ny R1-retest | Sebastian | `done`: review 13.12, gruppevedtak, manuell protokoll, godkjent PR #94, kontrollerte KI-logger. R1 står som delvis |
| 4.3 | Uprøvde kontrollpunkter er dokumenterte begrensninger, ikke beståtte tester | Lars | `done` når kontrolløkten er notert |
| 4.1 | Maksimalt ett nytt betalt API-kall med fiktivt materiale for lagring og visning i årshjulet | Lars | `done` hvis kontrollen består |
| 4.2 | Lars godtas som testperson for ugyldig API-nøkkel. README-funnet om 130 s og lukking av fanen utsettes (lav, dokumentasjon) | Elias (tester), Lars | `done` hvis kontrollen består |
| 4.4 | Lars håndkontrollerer en eksisterende evalueringsrapport. Ingen ny evaluering | Gruppen | `done` hvis kontrollen består |
| 1.4 | B2 dekket ikke kategorifordeling og tegnforklaring. Lars kontrollerer dette i Chrome | Sebastian, Lars | `done` hvis kontrollen består |

3.9 og 3.10 får code review i egne, ferske økter. C-5 behandles i PR #95.

## Manuelle kontroller 14.12.2026

Utført av Lars Tellef Risøy på egen PC, produktkode som `main` `f1fe56d`. Ført av KI etter Lars' rapport.

| Kontroll | Resultat | Merknad |
| --- | --- | --- |
| 1.4 i Chrome og Edge, datasettene med 20 og tresifrede aktiviteter, mars 2026, 100 % og 125 % zoom: A månedsinnhold, B tegnforklaring, C det samme ved 125 %, D tresifrede tall | A–D bestått | Ingen overlapp, avkapping eller andre avvik observert. Projektor ikke prøvd. |
| 4.2, ugyldig API-nøkkel (testverdi, vanlig modus, `claude-sonnet-5-5`, TEST-01): A feilmelding i appen, B ingen forslag og tom plan, C logghint med `auth, HTTP 401`, D nøkkelverdien ikke i terminalen | A–D bestått | Ingen avvik observert. |

**Testmiljø for 1.4:** skjerm 3000 × 2000, Windows-skalering 200 % (ca. 1500 × 1000 CSS-piksler før nettleserens zoom), Chrome 159.0.8154.58 og Edge 158.0.4370.61 (versjoner lest av maskinen av KI). **Avvik:** specen krever 1920 × 1080; kontrollen er gjort med smalere arbeidsflate og annet sideforhold. Selve oppsettet ved 1920 × 1080 (100 og 125 %) er prøvd i UX-retesten B2 i begge nettlesere, men da uten egen kontroll av kategorifordeling og tegnforklaring.

**4.1 og 4.3, TEKNISK-03 mot ekte modell (Lars, 14.12, vanlig modus, ett kall, maksimalt ett godkjent):** A–F bestått, med forbeholdet under. 3 forslag, 2 godkjent, 1 avvist; fullført, lagret og vist i årshjulet for 2027, og der etter ny innlasting. HTML-kode vist som ren tekst i et kildeutdrag merket «Verifisert».

- **Ikke observert:** visning av skript (kildeutdraget eller forslaget med skriptkode som tekst). Føres ikke som bestått.
- **UX-observasjon:** ved ny innlasting går årshjulet tilbake til inneværende år (2026) fra 2027. Aktivitetene er lagret. Ingen endring før innlevering.
- **1.4:** Lars aksepterer testmiljøet (3000 × 2000, 200 %) som dokumentert avvik fra planlagt oppløsning.

**4.4, stikkprøve av evalueringsrapporten `2026-12-12T09-55-43Z_claude-sonnet-5-5` (Lars, 14.12):** menneskelig kontroll med KI-assistert sammenligning av rapport og fasit (ChatGPT, modell ikke oppgitt). A–E stemmer, F (side-ved-side-visningen) tilfredsstillende. **Avgrenset til TEST-04, kjøring 1, utvalgte rader og tall;** ikke en fullstendig verifikasjon av rapporten. Ingen ny evaluering.

Lars har avsluttet den manuelle testingen 14.12.

## Forslaget til statusavstemming (historikk; utført under)

| Story | Forslag | Gjenstående forbehold |
| --- | --- | --- |
| 1.4 | `done` | Testet ved 3000 × 2000 / 200 %, ikke 1920 × 1080. Projektor ikke prøvd |
| 3.3b | `done` | Unntak fra KI-loggkravet (gruppevedtak) |
| 3.7b | `done` | Ikke-kritiske restfunn utsatt til etter v1 |
| 3.11 | `done` | R1 delvis, POST-antall ikke målt, kategorifeltet ved ca. 800 px |
| 4.1 | `done` | Lave reviewfunn (test, dokumentasjon) utsatt |
| 4.2 | `done` | Lave reviewfunn utsatt, blant dem README om 130 s og lukking av fanen |
| 4.3 | `done` | Skriptvisning ikke observert. Andre uførte punkter er godtatt som begrensninger |
| 4.4 | `done` | Stikkprøve, ikke full verifikasjon |
| 3.9, 3.10 | avventer | Code review i egne økter |

Epic 1 og 4 kan settes til `done` når forslaget er utført. Epic 3 avhenger av 3.9 og 3.10. Retrospektivene er valgfrie.

## Endelig statusavstemming på dokumentasjonsbranchen (14.12.2026)

Klarsignal fra Lars. Statusene er satt i spec og `sprint-status.yaml` etter code review-workflowens steg 4 og sprint-planning-skriptet.

| Story | Status | Unntak og begrensninger |
| --- | --- | --- |
| 1.4 | `done` | Manuell kontroll i Chrome og Edge bestått (A–D) ved 3000 × 2000 / 200 %, ikke 1920 × 1080. Projektor ikke prøvd. |
| 3.3b | `done` | KI-logg for byggeøkten 06.12 mangler; unntak vedtatt av alle tre. Ikke rekonstruert. |
| 3.7b | `done` | Ikke-kritiske restfunn (testhull, én svak test, dokumentasjon, punktene utsatt i PR #86) utsatt til etter v1. Uavkryssede reviewpunkter står som utsatt. |
| 3.9 | `done` | Code review 14.12 behandlet (se Review Triage Log). C-5 oppfylt med forbehold; Safari S-04 ikke prøvd. |
| 3.10 | `done` | Code review 14.12 uten de parallelle underreviewerne (dokumentert unntak). Testhull og FU-01 beholdes. |
| 3.11 | `done` | R1 delvis, POST-antall ikke målt, kategorifeltet ved ca. 800 px: akseptert av Sebastian. |
| 4.1 | `done` | Kontroll mot ekte modell 14.12 bestått. Lave reviewfunn (test, dokumentasjon) utsatt; uavkryssede punkter står som utsatt. |
| 4.2 | `done` | Kontroll med ugyldig nøkkel 14.12 bestått (Lars som testperson, godtatt av Elias). Lave reviewfunn utsatt, blant dem README om 130 s og lukking av fanen. |
| 4.3 | `done` | TEKNISK-03 13.12 og 14.12. Visning av skript er ikke observert. Øvrige uprøvde punkter er godtatt som begrensninger. |
| 4.4 | `done` | Stikkprøve med KI-assistert sammenligning og menneskelig kontroll: TEST-04, kjøring 1, radene D2, D3, D5, D21 og tallene for kjøringen. Ikke en verifikasjon av hele rapporten. |

Epic 1, 3 og 4 er satt til `done` (Epic 2 tidligere). 29 av 29 stories er `done` på branchen.

Godkjent av Lars: prosessunntakene for 3.3b og 3.10 med alle dokumenterte avvik fra review-workflowen (også 3.9-øktens: checkpoint passert uten bekreftelse, underagenter i bakgrunnen), øvrige restfunn og restrisiko, B2 (vanlig PC-skjerm) og NFR-7 som delvis (SM-2: 42 oppfylt, 6 delvis, 0 ikke oppfylt). FU-05 har foreslått, ubekreftet eier (Sebastian).

**Ikke endelig:** ferdigstillingen forutsetter godkjent PR fra et annet gruppemedlem, at godkjenningen bekrefter unntakene, og grønn CI. Retrospektivene er ikke gjennomført (valgfrie).
