# Safari-stikkprøve 2026-12-12 (S-01–S-06, AD-12)

**Status:** gjennomført av Elias Wahlquist Sønsteng 2026-12-12 som menneskelig stikkprøve i Safari (ikke en agentprøve). Dette dokumentet fører resultatene slik Elias rapporterte dem. Det er **en stikkprøve, ikke en full verifikasjon**: S-04 er ikke gjennomført, og punktene under «Ikke eksplisitt dekket av rapporten» er ikke ført som bestått. Dokumentet er ikke gjennomgått av et annet gruppemedlem ennå.

Punkt-ID-ene S-01–S-06 er de samme som i avsnitt 8 («Stikkprøve i Firefox og Safari») i `docs/tilgjengelighet/sjekkliste-kjerneflyt.md` (PR #31). Safari-kolonnen der står som `IG · Mac mangler` og er ikke endret av dette dokumentet; den oppdateres av eieren av #31 (Lars) når dette dokumentet er på `main`. Det samme gjelder Safari-merknaden i SM-2-krysslisten (NFR-8, PR #51).

## Miljø

| Opplysning | Verdi |
| --- | --- |
| Dato | 2026-12-12 |
| Utført av | Elias Wahlquist Sønsteng (gruppemedlem; ikke ekstern deltaker) |
| Nettleser | Safari 18.6 (`18621.3.11.19.1, 18621`) |
| Operativsystem og maskin | macOS Ventura 13.7.8, MacBook Pro 13-tommers (2017) |
| Startmåte | Lokalt med `npm run demo` (demo-modus, ingen API-nøkkel, ingen språkmodell) |
| Grunncommit | `adf6149` («Merge pull request #68 …»), avlest 2026-12-13 med `git merge-base` mellom denne branchen (før merge av `origin/main` 13.12) og `origin/main`. Ikke notert under selve stikkprøven; dokumentasjonsendringene på denne branchen endrer ingen kode. |
| Node.js-versjon | v24.22.3, avlest 2026-12-13 med `node -v` på samme Mac. Ikke notert under selve stikkprøven. |
| Viewport | Standard skrivebordsvindu på MacBook Pro 13" (oppgitt av Elias; ikke målt i piksler) |
| Skalering | Ikke notert |
| Skjermbilder og rådata | Ingen lagret i repoet |

## Resultat

| ID | Hva | Resultat | Det som ble rapportert |
| --- | --- | --- | --- |
| S-01 | Årshjul, årsvelger, «Ny aktivitet» og «Last opp dokument» i demo-modus | **Godkjent** | Tilgjengelig, responsivt og uten avvik. |
| S-02 | Månedsvisning og aktivitetsdetaljer | **Godkjent** | Månedsvisning for desember 2026 (ukerutenett Uke 49–53, månedsnavigasjon og «Til årsvisning (2026)») og modalen «Aktivitetsdetaljer» med «Rediger» fungerer uten feil. |
| S-03 | Opprette, redigere og slette aktivitet | **Godkjent** | Aktiviteten «Test» (`18.12.2026–18.03.2028`, kategori `Ø`) ble opprettet, redigert og deretter slettet. Statusbanneret «Test er slettet.» vistes, og månedsvisning og årshjul ble oppdatert umiddelbart. |
| S-04 | Dokumentgjennomgang og fullføring i demo-modus (F6–F8) | **Ikke gjennomført** | Bare macOS-filvelgeren ble åpnet ved «Last opp dokument». Opplasting, analyse, gjennomgang og fullføring er ikke prøvd i Safari. |
| S-05 | Fokusring ved klikk og navigasjon | **Godkjent** | Tydelig fokusmarkering på knapper og skjemafelter. |
| S-06 | Datovelger i Safari | **Godkjent** | Kalendervelgeren under startdato («Desember 2026») åpner seg ryddig inni modalen, med riktig ukedagsoppsett og datomarkering. Uten avvik. Presisert av Elias 2026-12-13: datovelgeren ble stående åpen ved klikk på kalenderknappen med mus/styreflate, og lot ham velge dato uten feil. |

Ingen avvik ble rapportert i de fem punktene som er gjennomført. S-04 er akseptert som dokumentert begrensning (Lars Tellef Risøy, 2026-12-13); den er ikke prøvd i Safari og er ikke ført som bestått. Ingen sidefeil, konsollmeldinger eller nettverksfeil er notert; det er heller ikke sagt at konsollen ble åpnet.

## Ikke eksplisitt dekket av rapporten

Rapporten sier ikke noe om disse delene av punktene i sjekklisten (#31 avsnitt 8). De er **ikke** ført som bestått, og kan føres hvis Elias bekrefter dem. (S-06 var opprinnelig også med her; Elias presiserte 13.12 at velgeren ble stående åpen ved museklikk, se resultattabellen.)

- **S-01:** tastaturnavigasjon i hjulet (piltaster, Home og End). Rapporten dekker utseende, tilgjengelighet og respons, ikke hjulets tastaturoppførsel.
- **S-02:** dagsoversikten med «+N flere». Det er ikke notert at en dag med flere enn to aktiviteter ble prøvd.
- **S-05:** at fokusringen vises ved tastatur og **ikke** ved museklikk (forventet resultat i #31). Rapporten sier «tydelig fokusmarkering på knapper og skjemafelter» uten å skille mellom tastatur og mus. Safaris egen innstilling for Tab til knapper er ikke notert.

## Begrensninger

- Én nettleserversjon (Safari 18.6), ett operativsystem og én maskin; ikke iPadOS/iOS, ikke andre Safari-versjoner.
- Ingen skjermleser (VoiceOver) og ingen kontrast- eller klikkmålsmåling i Safari.
- Resultatene er Elias' egne observasjoner og er ikke kontrollert av en annen person.
- Stikkprøven er gjort etter at Firefox-agentprøven (11.12, #31 avsnitt 8) ble ført. De to er ikke sammenlignet her.

## Intern UX-observasjon fra gjennomgangen (ikke et testfunn)

Under gjennomgangen la Elias merke til at topplinjen kunne vært flyttet til en venstrestilt sidemeny med faner. Dette er en **intern UX-observasjon fra Safari-gjennomgangen** og er ikke et resultat av S-01–S-06. Den er ført som mulig v2-forbedring i `_bmad-output/implementation-artifacts/deferred-work.md` og skal **ikke** blandes med funn fra de eksterne brukertestene (SM-1, C-5, SM-4), som føres adskilt.
