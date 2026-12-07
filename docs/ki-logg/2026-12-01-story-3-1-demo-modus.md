# 2026-12-01 — Story 3.1: Demo-modus med fiktive testdokumenter og demo-svar

- **Deltakere:** Elias Wahlquist Sønsteng
- **KI-verktøy:** Claude Code (Claude Opus), lokalt på Macen via Claude-prosjektet «Programmering med KI»; BMAD-workflowen `bmad-build` med underagenter for epic-kontekst, implementering og tre reviewere
- **Kontrollert av:** Lars Tellef Risøy (2026-12-05), med daterte tillegg nederst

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

Prompt 2 (2026-12-01 kl. 14:42, etter at implementeringen var ferdig):

> Jeg har sjekket demo-merket visuelt i nettleser med `npm run demo` på `http://127.0.0.1:3000` — merket vises i toppfeltet med 2 px stiplet ramme som forventet.
>
> Gjør følgende nå:
> 1. Noter resultatet av den manuelle nettlesersjekken av demo-merket i KI-loggen og sesjonsloggen for Story 3.1 (og merk tydelig at Story 3.1 gjenstår på å låse `testdata/demo/manifest.json` og demo-svarene så snart Lars har merget minimums-testdokumentene).
> 2. Commit denne siste loggoppdateringen på `feat/3-1-demo-modus`.
> 3. Push `feat/3-1-demo-modus` og opprett PR mot `main`. Nevn i PR-beskrivelsen:
>    - At kjernen i Story 3.1 er klar (225/225 tester grønne, `typecheck` og `build` OK, manuell sjekk av demo-merket gjennomført).
>    - Presiseringen innenfor AD-16 om at `AnalysisProvider` returnerer `unknown` frem til strukturkontrollen i Story 3.2.
>    - At manifestet og demo-svarene fylles inn og låses så snart Lars sine testdokumenter er merget inn i `main`, og at KI-loggen venter på kontroll av Sebastian eller Lars.
>
> Gi meg lenken til PR-en når den er opprettet!

Promptene ble skrevet av Elias Wahlquist Sønsteng (brukernavn «Geiten» i Claude-prosjektet) og videreformidlet til Claude Code på Macen av prosjektets koordinator-Claude. Koordinatorens egne overleveringstekster er ikke gjengitt her.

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

## Godkjenning av spec (sjekkpunkt)

Tilføyd 2026-12-02 etter code review av PR #8, ut fra trådhistorikken i Claude-prosjektet, specen og commitene. Ingen godkjenning er konstruert i ettertid.

- 2026-12-01 kl. 14:20: Prompt 1 ba om `bmad-build` for Story 3.1 og om å stoppe før push og PR. Den ba ikke eksplisitt om å stoppe etter specen.
- Ca. kl. 14:22–14:25: Specen ble skrevet (route `dispatch`). `bmad-build` krever da at agenten stopper ved CHECKPOINT 1 og venter på menneskelig godkjenning. Det skjedde ikke, og implementeringen startet i samme økt.
- Kl. 14:38: Første melding til Elias etter oppstart, med ferdig implementasjon og testresultater.
- Kl. 14:42: Prompt 2 godkjente nettlesersjekken, push og PR og presiseringen om `AnalysisProvider` (AD-16). Specen som helhet ble ikke godkjent eksplisitt, verken før eller etter implementeringen.
- Elias' vurdering (2026-12-02): Arbeidet er gjennomført av ham og godkjent av Lars, og han ser det ikke som et prosessavvik.
- Code review fra Lars Tellef Risøy (PR #8, 2026-12-01): «Request changes». Om forløpet skal regnes som prosessavvik etter gruppens regler, avklares mellom Elias og Lars.
- Tiltak: Fra 2026-12-02 stopper agenten etter specen og venter på skriftlig godkjenning. Forslaget om en felles regel (G5) legges fram for gruppen.

## Tillegg 2026-12-05: etterfølgende godkjenning av specen

- Elias Wahlquist Sønsteng godkjente specen for Story 3.1 2026-12-05, etter implementeringen («Godkjenn begge og push»), ut fra et kort sammendrag med lenke til filen. Godkjenningen gjør ikke implementeringen 2026-12-01 forhåndsgodkjent. Se specens Spec Change Log og `docs/ki-logg/2026-12-05-ferdigstilling-pr8-10.md`.

## Tillegg 2026-12-05: beslutning om CHECKPOINT 1 (Lars Tellef Risøy)

- Lars Tellef Risøy kan ikke bekrefte Elias' opplysning fra 2026-12-02 om at arbeidet var godkjent av Lars, ettersom han ikke husker det konkrete godkjenningsforløpet.
- Beslutning, på bakgrunn av den dokumenterte tidslinjen: Manglende gjennomføring av CHECKPOINT 1 i `bmad-build` før implementering føres som prosessavvik for Story 3.1, 3.2 og 3.3a.
- Avviket håndteres gjennom dokumentasjon, etterfølgende menneskelig kontroll og korrigering av arbeidsprosessen fremover. Det stilles ikke krav om ny implementering.
- Elias' vurdering over står uendret. Ingen tidligere godkjenning er lagt til i ettertid.
