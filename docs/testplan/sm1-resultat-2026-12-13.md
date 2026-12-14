# SM-1: ekstern brukertest 2026-12-13 (Deltaker 1)

**Status:** gjennomført 2026-12-13 med én ekstern deltaker. Dokumentet fører **rådata slik Elias Wahlquist Sønsteng oppga dem til KI-agenten 13.12**, og skiller dem fra **vurderingen**. KI-agenten var ikke til stede og har ikke fylt ut eller endret rådata. Dokumentet er ikke gjennomgått av testplaneieren (Lars) eller et annet gruppemedlem. SM-1 gjelder PRD §9.1 og [testplanen §5](testplan.md).

Funn fra denne testen føres adskilt fra [den interne piloten 13.12](intern-pilot-2026-12-13.md) og fra [C-5](c5-resultat-2026-12-13.md) (annen deltaker).

## 1. Rådata

| Opplysning | Verdi |
| --- | --- |
| Dato | 2026-12-13 (klokkeslett ikke notert) |
| Deltaker | «Deltaker 1» |
| Ekstern person (ikke med i utviklingen) | Ja |
| Operativsystem | macOS |
| Nettleser | Safari (versjon ikke notert) |
| Total tidsbruk | 8 minutter |
| Veiledning fra fasilitator | Nei |
| Veiledning fra KI | Nei |
| Tekniske stopp | 0 |
| Observerte feil | 0 |
| Testdokument | `TEST-01_EXREG_FROSTLYS_FIKTIV.docx` |

### Gjennomførte oppgaver (rapportert)

| Reise | Det deltakeren gjorde | Uten hjelp |
| --- | --- | --- |
| UJ-1 | Lastet opp `TEST-01_EXREG_FROSTLYS_FIKTIV.docx`; gjennomførte dokumentimport og kontroll av aktivitetsforslag. | Ja |
| UJ-2 | Opprettet «Troppsmøte» 15.03.2027; flyttet aktiviteten til 22.03.2027; slettet aktiviteten. | Ja |
| UJ-3 | Identifiserte februar 2027 som måneden med flest aktiviteter (8 aktiviteter); åpnet månedsvisningen. | Ja |

Alle tre oppgavene ble gjennomført uten hjelp. **Tid per brukerreise er ikke målt og er ikke ført.**

### Ikke notert (føres ikke som fakta)

Commit og branch som ble testet; Safari-versjon; Node-versjon; om appen ble kjørt i demo-modus; hvem som var observatør og hvilken maskin som ble brukt; klokkeslett; viewport; hvilket oppgaveark deltakeren fikk (se avsnitt 3); antall forslag som ble godkjent og avvist i UJ-1; om deltakeren så på kildeutdragene; hva deltakeren gjorde med forslag med manglende eller usikre felt; om deltakeren sa noe høyt underveis. Opplysningene kan føres av observatøren hvis de er kjent.

## 2. Vurdering

*Vurderingen er KI-ført på grunnlag av rådataene over og venter på observatørens og testplaneierens bekreftelse. Rådataene i avsnitt 1 er ikke endret.*

| Kriterium (PRD §9.1, SM-1) | Vurdering |
| --- | --- |
| Alle tre brukerreiser gjennomført fra start til slutt uten veiledning | **Oppfylt etter observatørens rapport** for én deltaker. Ingen hjelp fra fasilitator eller KI, 0 stopp, 0 feil. |
| Minst én deltaker som ikke har vært med på utviklingen | **Oppfylt** (Deltaker 1 er en ekstern person). |
| Steder der deltakeren stoppet opp, feil og avvik er dokumentert | **Oppfylt** i den forstand at rapporten sier 0 stopp og 0 feil. Detaljene under «Ikke notert» er ikke dokumentert. |

**Samlet:** SM-1 er etter rapporten **bestått for Deltaker 1**, med forbeholdene i avsnitt 3 og 4. At alle delsteg i UJ-1–UJ-3 ble utført, er ikke dokumentert; rapporten dekker hovedhandlingene. Observatøren bør bekrefte at deltakeren i UJ-3 også byttet til neste år og tilbake, gikk videre til måneden etter uten å gå via årsvisningen, åpnet en aktivitet og leste av ansvarlig, og gikk tilbake til årsvisningen. Rapporten sier bare «åpnet månedsvisningen».

**Kontroll mot demo-svaret (KI-agent, ikke del av testen):** demo-svaret for `TEST-01` (`testdata/demo/test-01-frostlys.json`) har 12 forslag, hvorav 10 har startdato i februar 2027. «8 aktiviteter i februar 2027» er forenlig med det, men hvilke forslag deltakeren godkjente er ikke notert, så tallet er ikke etterprøvd mot en lagret plan.

## 3. Forskjeller mot testplanen og fasilitatorguiden

| Tema | Planlagt | Faktisk | Vurdering |
| --- | --- | --- | --- |
| Dokument | Fasilitatorguiden (Elias' utkast `08d3e32`, omarbeidet av Lars i #51, `docs/testplan/ekstern-brukertest-fasilitatorguide.md`): `TEST-02` (PDF), slik at `TEST-01` og `TEST-03` spares til SM-4. Testplanen §5: «SM-3-dokumentene». | `TEST-01` (.docx) | Innenfor testplanen (TEST-01 er et SM-3-dokument). Avviker fra guiden, som ikke er godkjent av Lars. **Konsekvens for SM-4:** Deltaker 1 har sett TEST-01; brukes samme person i SM-4 med TEST-01 i Excel-armen, er dokumentet ikke nytt for vedkommende. Lars avgjør dokumentvalget i SM-4. |
| Oppgaveark | Lars' utkast i #51 (`sm1-oppgaver.md`, ikke godkjent): oppgave 2 «Skyteøvelse» 9.–10. november 2026, med redigering av en aktivitet fra dokumentet; oppgave 3 «hvilken måned i 2026 har flest aktiviteter». | Rapportert: «Troppsmøte» 15.03.2027 flyttet til 22.03.2027 og slettet; februar 2027 som travleste måned. Hvilket ark deltakeren fikk, er ikke dokumentert. | Oppgavene som ble utført, dekker PRD UJ-2 (opprett, rediger/flytt, slett etter bekreftelse) og UJ-3 (travleste måned, månedsvisning) i hovedtrekk. Utkastets krav om å redigere en aktivitet som kom fra dokumentet (UJ-2 steg 2) og om todagers aktivitet med merknad er ikke rapportert utført. |
| Nettleser | Guiden: Edge eller Chrome. Testplanen §5 angir ingen nettleser; §3: Safari stikkprøves. | Safari på macOS | Innenfor testplanen. Safari er altså også prøvd av en ekstern bruker (kun for denne flyten). |
| Rekkefølge og deltaker | Reserveløsning ved én ekstern person: SM-1 → C-5 → SM-4 med samme deltaker. Testplanen §5: «helst en annen person enn i C-5». | Deltaker 1 gjorde SM-1; **en annen person (Deltaker 2) gjorde C-5.** | Det foretrukne oppsettet i testplanen er fulgt: SM-1 er ikke påvirket av læringseffekt fra C-5. |
| Tid | Guiden anslo 25–35 min for SM-1 (inkl. forklaring). | 8 minutter total | Ikke tolket. Hva tidtakingen omfattet (fra første oppgave til siste oppgave) er ikke notert. |

## 4. Begrensninger

- **Én deltaker.** Testplanen og PRD §9.1 krever minst én ekstern deltaker; resultatet sier ingenting om variasjon mellom personer.
- Én nettleser (Safari) og ett operativsystem; ingen Edge- eller Chrome-observasjon i SM-1.
- Demo-modus med forhåndsdefinerte svar: testen måler ikke språkmodellens kvalitet (det gjør SM-3).
- Rådataene er observatørens rapport; det finnes ingen lyd-, skjerm- eller loggopptak.
- Resultatfilen er ikke kontrollert av et annet gruppemedlem.

## 5. Funn og kjente begrensninger

Ingen funn fra SM-1 (0 feil, 0 tekniske stopp). Funn fra C-5 (installasjonsterskel) står i [C-5-resultatet](c5-resultat-2026-12-13.md) og er ikke SM-1-funn.

## 6. SM-4

SM-4 er **ikke gjennomført**, og ingen SM-4-resultater er ført. Elias ba Lars overta oppgaven. Lars har i PR #51 (draft, commits `64e7dea` kl. 20:34 og `2108096` kl. 22:14 13.12) besluttet **ansvar for SM-4: Sebastian (gjennomføring og dokumentasjon)**, med metoden og rekkefølgen godkjent av Lars forutsatt kontroll av materiellet. Det er altså Sebastian, ikke Lars, som er satt opp; Sebastians egen bekreftelse er ikke funnet. #51 er et draft som ikke er merget. Samme tabell setter SM-1 til «Sebastian (gjennomføring), Elias (dokumentasjon)» med `TEST-02`; Elias' gjennomførte SM-1 (Deltaker 1, `TEST-01`) er ikke avstemt mot det, se avsnitt 3 og beslutningen i sluttrapporten.
