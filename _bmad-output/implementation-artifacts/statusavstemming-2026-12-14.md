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
| 3.11 | KI-loggen `2026-12-12-story-3-11-sluttjustering` er merket som utkast. R1 ved ca. 1440 px er ført som delvis i UX-retesten. |
| 4.1 | Lagring av forslag fra ekte modell er ikke prøvd. |
| 4.2 | Feil nøkkel er bare prøvd av KI-agent. Elias' godkjenning av Lars som testperson (PR #87) dekker ikke dette. |
| 4.3 | Enkelte punkter i TEKNISK-03 er ikke ført. Gruppen har vedtatt de tre restrisikoene (spec 4.3). |
| 4.4 | Spesifikasjonens håndkontroll av tallene er ikke funnet ført. |

## Kjent avvik utenfor endringene

FU-01 (Story 2.5, `done` fra før): Narrator leste ikke «Endringene er lagret.» i én kontroll. Akseptert av Lars 11.12; kriteriet er ikke dermed vist oppfylt.

## Ikke oppdatert

Spec-frontmatter, review-avkryssinger og `docs/testplan/sm2-kryssliste.md` §10.20 er ikke endret og kan avvike fra `sprint-status.yaml`. Beslutningene fra PR #85, #86 og #87 finnes i PR-kommentarer på GitHub.
