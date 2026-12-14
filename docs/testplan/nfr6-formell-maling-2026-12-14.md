# NFR-6: formelle målinger på sluttkandidat `4087dc5` (14.12.2026)

**Status: godkjent av Lars Tellef Risøy 14.12.2026** som menneskelig vurdering av det rapporterte resultatet, med forbeholdene under. Målingen er kjørt av KI-agent. Godkjenningen omfatter ikke projektortest eller andre uutførte manuelle tester. Metode: testplan §3.2 og `scripts/nfr6/README.md`. Tidligere målinger (11.12 på `daad55e`, foreløpig 14.12 på `c86a73e`) beholdes som historikk.

## Miljø
- 14.12.2026 kl. 15.49, Surface Book 2 (i7-8650U, 8 GB), Windows 11 Pro, **på nettstrøm** før og etter.
- Node v24.19.0, Edge 158.0.4370.61, Chrome 159.0.8154.58, synlig vindu, viewport 1920 × 1080.
- Kandidat `4087dc5` (integrasjonsbranch, ikke `main`), bygget med `npm run build`.
- 300 fiktive aktiviteter (`FIKTIV-nfr6-300-aktiviteter.json`). Ingen struping.

## Kontrollerte forutsetninger for godkjenningen
- **Datasett:** `docs/testplan/planfiler/FIKTIV-nfr6-300-aktiviteter.json` (SHA-256 `ac21927c…`), uendret siden den første formelle målingen. 300 aktiviteter: 75 i 2025, 150 i 2026, 75 i 2027; 20 i mars 2026; 107 flerdagers; alle ni kategorier (Ø 36, U 36, M 35, E 33, P 33, L 33, F 32, S 32, A 30).
- **Metode:** vedtatt automatisert metode (testplan §3.2), `scripts/nfr6/maal-spor.mjs`, uendret siden 11.12. N1–N5 × 3 i Edge og Chrome; hver måling avsluttes først når sluttbetingelsen i `sluttbetingelser.mjs` er oppfylt. Ingen forkastet eller kjørt om.
- **Avhengigheter:** installerte pakker samsvarer med `package-lock.json` (SHA-256 `f737fe32…`); 0 avvik (75 valgfrie plattformpakker er ikke installert).
- **Råmålinger:** alle 30 under; verktøyets oppsummeringer og SHA-256 for de 30 sporfilene i `nfr6-maling-2026-12-14/`.
- **Gyldighet for `main`:** kontrolleres når endelig leveranse ligger der. Er `client/`, `server/`, `shared/`, låsefilen og måleforutsetningene uendret fra `4087dc5`, gjenbrukes resultatet; ellers vurderes ny måling.

## Avvik og begrensninger
- Kjøreinstruksen sier `main`; her er sluttkandidaten målt. `npm ci` ble ikke kjørt på nytt; installasjonen er i stedet kontrollert mot låsefilen.
- Fysisk skjerm er 3000 × 2000, ikke 1920 × 1080; bare viewporten er satt.
- Claude Code og vanlige bakgrunnsprosesser var åpne (ca. 1 GB ledig minne). Ingen andre Node-prosesser eller appinstanser kjørte ved start.
- «+N flere» viser bare at overflyt finnes; DOM-innhold er ikke bevis for ferdig tegnede piksler; én maskin.

## Resultat: 30 av 30 under 1 000 ms

| Type | Edge, høyeste (ms) | Chrome, høyeste (ms) |
|---|---|---|
| N1 | 55,5 | 109,3 |
| N2 | 93,7 | 75,4 |
| N3 | 30,2 | 39,9 |
| N4 | 36 | 31,7 |
| N5 | 47,2 | 29,5 |

## Alle målinger (verktøyets utdata)

| Nettleser | Spor | Type | Handling | ms | Event Timing (ms) |
|---|---|---|---|---|---|
| Edge | 01-N1.json | N1 | Neste kalenderår → 2027 | 41.1 | 41.389 |
| Edge | 02-N1.json | N1 | Neste kalenderår → 2028 | 55.5 | 55.997 |
| Edge | 03-N1.json | N1 | Forrige kalenderår → 2027 | 29.2 | 29.382 |
| Edge | 04-N2.json | N2 | årsvisning 2026 → mars 2026 | 93.7 | 93.865 |
| Edge | 05-N3.json | N3 | mars 2026 → årsvisning | 28.8 | 29.045 |
| Edge | 06-N2.json | N2 | årsvisning 2026 → juni 2026 | 48.2 | 48.323 |
| Edge | 07-N3.json | N3 | juni 2026 → årsvisning | 29.8 | 29.995 |
| Edge | 08-N2.json | N2 | årsvisning 2026 → desember 2026 | 29.7 | 29.887 |
| Edge | 09-N3.json | N3 | desember 2026 → årsvisning | 30.2 | 30.394 |
| Edge | 10-N4.json | N4 | neste måned → Januar 2027 | 36 | 36.532 |
| Edge | 11-N4.json | N4 | forrige måned → Desember 2026 | 30.7 | 30.914 |
| Edge | 12-N4.json | N4 | forrige måned → November 2026 | 31 | 31.2 |
| Edge | 13-N5.json | N5 | åpne «FIKTIV øvelse 202 [Ø]» | 47.2 | 47.347 |
| Edge | 14-N5.json | N5 | åpne «FIKTIV materiellkontroll 203 [L]» | 36.5 | 37.066 |
| Edge | 15-N5.json | N5 | åpne «FIKTIV øvelse 204 [Ø]» | 25.4 | 25.762 |
| Chrome | 01-N1.json | N1 | Neste kalenderår → 2027 | 27.6 | 27.761 |
| Chrome | 02-N1.json | N1 | Neste kalenderår → 2028 | 109.3 | 109.476 |
| Chrome | 03-N1.json | N1 | Forrige kalenderår → 2027 | 30.4 | 30.514 |
| Chrome | 04-N2.json | N2 | årsvisning 2026 → mars 2026 | 75.4 | 75.727 |
| Chrome | 05-N3.json | N3 | mars 2026 → årsvisning | 29.7 | 29.85 |
| Chrome | 06-N2.json | N2 | årsvisning 2026 → juni 2026 | 29.4 | 29.522 |
| Chrome | 07-N3.json | N3 | juni 2026 → årsvisning | 39.9 | 40.284 |
| Chrome | 08-N2.json | N2 | årsvisning 2026 → desember 2026 | 30.1 | 30.252 |
| Chrome | 09-N3.json | N3 | desember 2026 → årsvisning | 29.9 | 30.021 |
| Chrome | 10-N4.json | N4 | neste måned → Januar 2027 | 30.2 | 30.385 |
| Chrome | 11-N4.json | N4 | forrige måned → Desember 2026 | 31.7 | 31.89 |
| Chrome | 12-N4.json | N4 | forrige måned → November 2026 | 30.8 | 30.976 |
| Chrome | 13-N5.json | N5 | åpne «FIKTIV øvelse 202 [Ø]» | 29.5 | 29.612 |
| Chrome | 14-N5.json | N5 | åpne «FIKTIV materiellkontroll 203 [L]» | 27.1 | 27.376 |
| Chrome | 15-N5.json | N5 | åpne «FIKTIV øvelse 204 [Ø]» | 24.9 | 25.18 |

Sporfiler og logger ligger lokalt i `ferdigstilling-2026-12-13/nfr6-4087dc5/` på Lars' PC.
