# Sprint Change Proposal 2026-12-14: produktnavn og overskrift

**Status:** foreslått. Elias Wahlquist Sønsteng har godkjent (meddelt av Lars Tellef Risøy 14.12). Venter på bekreftelse fra Sebastian Byfuglien. Ingen kode er endret.
**Forslagsstiller:** Lars Tellef Risøy (beslutning om ønsket utforming 14.12). Utarbeidet av KI-agent.

## 1. Utløser

OQ-2 (endelig produktnavn) står åpen med «Gruppen» som eier (PRD §10.2, EXPERIENCE.md). Innleveringsfristen er 15.12 kl. 15.00.

## 2. Forslag

- Produktnavnet er **«Sambandet v1»**.
- Overskriftsblokken i toppfeltet viser «Sambandet v1» i mindre tekst rett over **«Årshjul»**.
- Blokken blir ikke høyere og tar ikke mer plass enn i dag. Eksisterende design-tokener, visuell identitet og øvrig layout beholdes.
- «(arbeidstittel)» fjernes fra grensesnittet.
- Nettleserens fanetittel: «Årshjul – Sambandet v1» (forslag til ordlyd; bekreftes).

## 3. Berørt

| Sted | Endring |
|---|---|
| `shared/produkt.ts`, toppfeltet i `client/src/App.tsx` og stil i `App.css` | To linjer i stedet for én, innenfor samme høyde |
| `client/index.html` | Fanetittel |
| `tests/client/App.test.tsx` (toppfeltet), `tests/shared/design-tokens.test.ts` (fanetittel) | Nye forventninger, skrevet før koden |
| `README.md` | Navnet i innledningen |
| `epics.md` Story 1.1 (akseptansekriterium for toppfeltet) | Ny ordlyd |
| `DESIGN.md`, `EXPERIENCE.md` | Produktnavn; OQ-2 lukkes |
| `prd.md` (undertittel «Arbeidstittel – bekreftes» og OQ-2) | OQ-2 lukkes |

## 4. Vurdering

Liten endring: ingen ny funksjon, ingen ny avhengighet, ingen endring i arkitektur eller lagring. Risiko: tester og skjermbilder viser gammelt navn, og høyden på toppfeltet må måles i nettleser. Retest: toppfeltet ved ca. 800 og 1920 px, fanetittel og skjermleser på toppfeltet.

## 5. Godkjenning

- [ ] Sebastian Byfuglien (UX-ansvarlig)
- [x] Elias Wahlquist Sønsteng (meddelt av Lars Tellef Risøy 14.12.2026)
- [x] Lars Tellef Risøy (14.12, i prompt til Claude Code)
