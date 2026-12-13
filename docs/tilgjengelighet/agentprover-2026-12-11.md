# Agentprøver 11.12.2026: axe, klikkmål, skalering og skjermbilder (ikke menneskelig kontroll)

**Status:** Dette er automatiserte prøver kjørt av en KI-agent (Claude Code) i ekte nettlesere. De er **ikke** menneskelige kontroller og er **ikke** ført som bestått i `sjekkliste-kjerneflyt.md` (avsnitt 1 i sjekklisten: «Prøver en KI-agent har gjort føres aldri her»). De er bevisgrunnlag for Lars' menneskelige kontroll og for en eventuell godkjent metodeendring (se nederst).

## Oppsett
- Bygg: commit `8f8118d` (branchen for #62, appkode som `main` `daad55e` pluss dokumentasjon; demo-modus, planfil `FIKTIV-20-aktiviteter-sju-kategorier.json`, kopi), Node 24.19.0.
- Nettlesere: Edge 158.0.4370.61 og Chrome 159.0.8154.58 (Playwright, headless).
- Størrelser (CSS-piksler): 1920 × 1080; 1536 × 864 (tilsvarer 125 % skalering); 960 × 540 (tilsvarer 200 % skalering). Skalering er simulert med viewport, ikke Windows-skalering.
- Flater: F1 (årsvisning), F2 (månedsvisning), F3 (aktivitetsdetaljer), F4 (skjema med feil), F6 (opplasting), F7 (gjennomgang, også etter godkjenning), F8 (oppsummering). F5 (sletting) og forkastdialogen i F8 ble ikke nådd av skriptet (selektorfeil i agentens skript); de er ikke dekket.
- Verktøy: axe-core (wcag2a, wcag2aa, wcag21a, wcag21aa, inkludert `color-contrast`), mål av alle interaktive elementers høyde (under 44 px flagges) og vannrett rulling. Skriptet: `C:\IBE160 - Programmering med KI\tilgjengelighet-skjermbilder-2026-12-11\kjor.mjs`.

## Resultat
| Kontroll | Resultat |
|---|---|
| axe, WCAG 2.1 A/AA (inkl. kontrast), F1–F4, F6–F8, begge nettlesere, alle tre størrelser | Ingen brudd, bortsett fra F1: `label-content-name-mismatch` på hjulets tolv sektorer (`aria-label` «Januar 2026, 0 aktiviteter» mot synlig tekst). Det er kjent fra tidligere (månedsnavn i hjulet; vurdert mot NFR-7, PRD og spec 1.3, akseptert av Lars som kjent begrensning). |
| Klikkmål under 44 px (høyde) | Ingen funnet på de nådde flatene, begge nettlesere. |
| Vannrett rulling | Ingen, bortsett fra F1 ved 960 × 540 (200 %): vannrett rulling. Kjent og akseptert begrensning (samme kilde som over). |
| Skjermbilder | 3 størrelser × flater × (farge og gråtoner via Achromatopsia) per nettleser, ca. 49 filer per nettleser, `C:\IBE160 - Programmering med KI\tilgjengelighet-skjermbilder-2026-12-11\` (åpne `oversikt.html`). Ikke vurdert av noen ennå. |

Begrensninger: axe fanger ikke alt (for eksempel kontrast mot gradienter og tekst i bilder), fokusringens form og annonsering måles ikke, klikkmålskriptet måler elementets bokstav-boks og ikke et eventuelt større treffområde, og F5 og forkastdialogen er ikke nådd.

## Metodeendring (godkjent av Lars 11.12.2026)
Sjekklisten krever menneskelig utførelse av kontrast (punkt 03), klikkmål (07) og gråtoner (06) per flate. Forslag: godta de automatiserte resultatene over (axe-kontrast, målt klikkmålshøyde) som bevis for 03 og 07 på de dekkede flatene, med Lars' menneskelige gjennomgang av resultatdokumentet og stikkprøve i DevTools på ett punkt per nettleser, og la gråtonene (06) kontrolleres av Lars ved å gå gjennom skjermbildene. Uten godkjenning står 03, 06 og 07 uendret som menneskelige kontroller.

**Godkjent av Lars 11.12.2026:** Automatisert kontrastmåling og måling av klikkmål godtas som verifikasjonsmetode der målegrunnlaget er tilstrekkelig, supplert med menneskelige stikkprøver. Agentprøver dokumenteres som automatiserte kontroller, ikke menneskelige resultater. Gråtoner og skalering kontrolleres samlet gjennom skjermbildene. Ekte projektortest utelates som supplerende testdybde; obligatoriske krav til storskjerm og nettleserstikkprøver beholdes. Kontroll A, B, Sebastians M1–M7 og A1 gjenbrukes. Gjenstående Narrator-kontroll begrenses til udekkede obligatoriske kriterier.

Gjelder bare flatene som er dekket (F1–F4, F6–F8). F5 og forkastdialogen i F8 er ikke dekket av agentprøven og må kontrolleres av Lars (stikkprøve).

## Tilleggskjøring: F5 og forkastbekreftelsen i F7/F8 (11.12.2026)
Samme oppsett (axe wcag2a/aa/21a/21aa inkludert `color-contrast`, klikkmål under 44 px, vannrett rulling), bygg `59fe9a7` (ren klone for C-5, demo-modus), Edge 158 og Chrome 159, 1920×1080, 125 % og 200 %. Skript: `kjor-f5-f8.mjs` i skjermbildemappen. Flater: F3 (kontrollert som tilgang), F5 (slettedialogen) og «Forkast gjennomgang»-bekreftelsen (som F8-forkast i den første kjøringen).

Resultat: **0 axe-brudd, 0 klikkmål under 44 px og ingen vannrett rulling** på alle flater, begge nettlesere og alle tre størrelser. Skjermbilder (farge og gråtoner): `f5-f8-msedge\` og `f5-f8-chrome\`. Forkastbekreftelsen ligger i F7-skjermen (knappen «Forkast gjennomgang» er der, ikke i F8-oppsummeringen). Dette er agentprøver, ikke menneskelig kontroll.

