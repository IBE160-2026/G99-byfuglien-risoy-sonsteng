# 2026-12-01 — Story 3.1: Demo-modus med fiktive testdokumenter og demo-svar

- **Deltakere:** Elias Wahlquist Sønsteng
- **KI-verktøy:** Claude Code (Claude Opus), lokalt på Macen via Claude-prosjektet «Programmering med KI»; BMAD-workflowen `bmad-build` med underagenter for epic-kontekst, implementering og tre reviewere
- **Kontrollert av:** Ikke kontrollert ennå (kontrolleres i PR-reviewen)

## Oppgave

Bygge demo-modus (FR-18, FR-30, C-5) slik at kjerneflyten kan kjøres deterministisk uten API-nøkkel: tekstuttrekk, demo-adapter med SHA-256-oppslag, råskjema og demo-merke i klienten. Lars' fiktive testdokumenter var ikke merget inn, så alt bygges mot midlertidige kontrolltekster i testene og står klart til å låse manifestet når dokumentene kommer.

## Prompt (ordrett)

> Vi starter nå **Story 3.1** (`3-1-demo-modus-med-fiktive-testdokumenter-og-demo-svar`).
>
> Gjør følgende steg for steg:
> 1. Kjør `git fetch`, bytt til `main` og kjør `git pull` (rydd også opp den gamle lokale branchen `fix/tellTegn-nfc` hvis den fortsatt ligger lokalt).
> 2. Opprett ny feature-branch `feat/3-1-demo-modus` fra oppdatert `main`.
> 3. Oppdater KI-loggen for `tellTegn`-rettingen (`docs/ki-logg/`) fra «Ikke kontrollert ennå» til `Kontrollert av: Lars` (siden Lars merget PR #7), og legg dette i en egen liten ryddecommit på branchen (men la `product-brief.md` i rotmappen stå inntil Lars bekrefter om den skal slettes).
> 4. Start BMAD-bygging for story-nøkkelen `3-1-demo-modus-med-fiktive-testdokumenter-og-demo-svar` (`bmad-build`) i tråd med `AGENTS.md`, `ARCHITECTURE-SPINE.md` (`AD-10`, `AD-11`, `AD-12`, `AD-18`), `epics.md` og `_bmad/custom/bmad-build.toml` (TDD-regelen G4):
>    - Sjekk om Lars allerede har pushet minimums-testdokumenter til `testdata/demo/` eller `testdata/`.
>    - Hvis testdokumentene ligger klare, implementer hele Story 3.1 inkl. SHA-256-manifest og demo-svar i `testdata/demo/`.
>    - Hvis testdokumentene ikke er merget inn ennå, bygg demo-adapteren, SHA-256-oppslaget, demo-svarmekanismen og automatiske tester mot midlertidige kontrolltekster i testene (slik at alt er klart til å låse manifestet så snart Lars sine fiktive testdokumenter kommer inn).
>    - Husk også akseptansekriteriet om at F1 vises uten demo-merke og uten egen lastetilstand før `GET /api/status` har svart (dersom klientens statuskomponent berøres).
>
> Stopp før du pusher eller oppretter PR, og gi meg en oppsummering av hva som er implementert, testresultater (`npm test`, `npm run typecheck`, `npm run build`) og eventuelle åpne punkter.

## Hva KI leverte

- Spec etter BMAD-malen (`_bmad-output/implementation-artifacts/spec-3-1-…md`) og `epic-3-context.md`.
- `shared/tekst.ts`: `sammenligningsnokkel`. `shared/raaskjema.ts`: `KiStatus`, `RaattFelt`, `RaattForslag`, `RaattSvar`. `shared/feilkoder.ts`: `DOCUMENT_UNREADABLE`, `DEMO_UNKNOWN_DOCUMENT`.
- `server/core/ports.ts`: `TextExtractor`, `AnalysisProvider` og feilklassene. `server/adapters/tekstuttrekk/`: mammoth og unpdf på buffere. `server/adapters/demo/`: `demoHash`, `lesManifest`, demo-adapter. `server/main.ts`: kobling (demo-adapter bare i demo-modus).
- `client/src/DemoMerke.tsx` og toppfeltet i `App.tsx`; stil med tokenene (stiplet 2 px ramme).
- `testdata/demo/manifest.json` med tom liste. Tester: kontrolldokumenter bygget i minnet (.docx, tekst-PDF, PDF uten tekstlag, skadede filer), adapter-, manifest-, skript-, skjema- og komponenttester.

## Hva vi endret og hvorfor

- Review med tre uavhengige reviewere ga 22 funn. Fire ble rettet: avbrudd under lesing av manifestet ga feil feiltype; `./eval/...` slapp gjennom stivakten; backslash-vakten manglet test; uklar kommentar om tomme kildeutdrag. Tre ble utsatt til `deferred-work.md` (feiltyper ved ødelagt manifest, avbrudd i tekstuttrekk, nullbredde-tegn i PDF-tekst). Resten ble avvist med begrunnelse i specens triagelogg.
- Presisering innenfor AD-16: `AnalysisProvider.analyser` returnerer `unknown`, fordi svaret er ubetrodd til kjernen har strukturkontrollert det (Story 3.2). Tas opp i review.
- Ingen testdokumenter ble laget eller lagt i `testdata/`; Lars eier dem (C-1, testplanen).

## Testing

- TDD: hver oppgave fikk test først, og testene feilet før koden fantes. Demo-skripttesten var grønn fra start fordi skriptet allerede var riktig; den ble kontrollert ved å legge inn `--env-file-if-exists=.env` midlertidig og se den feile.
- Manifesttesten ble kontrollert med et midlertidig kontrolldokument (riktig hash grønn; feil hash og ukjent kildeutdrag røde med melding som nevner dokumentet), som så ble fjernet.
- Etter review (Node 24.22.3, macOS): `npm test` 19 filer, 225/225 grønne; `npm run typecheck` uten feil; `npm run build` ok.
- Manuell nettlesersjekk (Elias, 2026-12-01): `npm run demo` på http://127.0.0.1:3000 viser demo-merket i toppfeltet med 2 px stiplet ramme, som forventet.
- Ikke testet ennå: alle kriterier som krever Lars' testdokumenter.

## Gjenstår i Story 3.1

`testdata/demo/manifest.json` og demo-svarene er ikke låst. De fylles inn og hashes så snart Lars har merget minimums-testdokumentene i `main`; da må dekningsmatrisen og de 15 demo-kanttilfellene også kontrolleres.
