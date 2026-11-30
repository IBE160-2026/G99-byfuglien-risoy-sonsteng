# 2026-11-30 — Story 1.1: kjørbart prosjektskjelett

- **Deltakere:** Elias Wahlquist Sønsteng
- **KI-verktøy:** Claude Code (Claude Opus), lokalt på Macen og via Claude-prosjektet «Programmering med KI»
- **Kontrollert av:** Lars

## Oppgave

Starte Sprint 1 med Story 1.1: lage et kjørbart prosjektskjelett med lokal server, app-skall, design-tokener fra `DESIGN.md` og CI på Node 24 og 26, etter `ARCHITECTURE-SPINE.md` og akseptansekriteriene i `epics.md`. Deretter få koden gjennom PR til `main` med grønn CI og gruppens godkjenning.

## Prompt (ordrett)

1. Oppstartsprompten for implementeringen (Story 1.1). Innlimingen i Claude-økten ble kuttet etter «validerer», så Claude hentet resten fra akseptansekriteriene for Story 1.1 i `epics.md`. Hele prompten slik den ble skrevet:

> Vi har nå merget hele planleggingsgrunnlaget (`PRD`, `UX`, `ARCHITECTURE-SPINE.md`, `epics.md` og `sprint-status.yaml`) inn i `main`, og starter **Sprint 1** av Sambandet v1.
>
> Gjør følgende steg for steg:
> 1. Hent oppdatert `main` (`git checkout main && git pull`) og opprett en ny feature-branch `feat/1-1-prosjektskjelett`.
> 2. Les `ARCHITECTURE-SPINE.md` (`AD-1` til `AD-18`, inkl. Structural Seed / mappetreet og låste S1-versjoner), `DESIGN.md` (CSS-tokener, farger, typografi og kategorikoder), `_bmad-output/planning-artifacts/epics.md` (**Story 1.1**) og `sprint-status.yaml`.
> 3. Oppdater status for **Story 1.1** fra `ready-for-dev` til `in-progress` i `sprint-status.yaml`.
> 4. Implementer **Story 1.1 (Kjørbart prosjektskjelett)** i tråd med akseptansekriteriene:
>    - Opprett mappestrukturen fra Structural Seed (`client/`, `server/`, `shared/`, `prompts/analyse/`, `testdata/demo/`, `testdata/eval/`, `scripts/`, `eval-rapporter/`).
>    - Sett opp `package.json`, `tsconfig.json` og Vite-konfigurasjon med de låste S1-pakkene (`React 19.3`, `Vite 8.3`, `Express 5.3`, `Zod 4.6`, `date-fns 4.4`, `Vitest 5.1`, `jsdom 29.1.1`, `@testing-library/react 16.3.3`, `@testing-library/dom`, `TypeScript 7.0` osv.) og skriptene `npm run dev`, `npm run build`, `npm start`, `npm run demo` (som setter `--demo` / `DEMO_MODE=true`), `npm test` og `npm run typecheck`.
>    - Implementer Express-serveren som binder til `127.0.0.1` (port 3000 som standard), støtter `--env-file-if-exists`, validerer `Host`-header mot DNS rebinding (`AD-14`), eksponerer `GET /api/status` (`{ "demoMode": boolean }`), og bruker standardisert feilformat `{ code, message }` fra `shared/api.ts` (`AD-17`).
>    - Sett opp React app-skallet i `client/` med CSS-variabler hentet direkte fra `DESIGN.md` (uten eksterne UI-rammeverk), som henter `GET /api/status` ved oppstart og viser et kjørbart startbilde (inkl. fast demo-merke når `demoMode: true`).
>    - Opprett `.env.example` og oppdater `.gitignore` (slik at `data/`, `node_modules/`, `dist/`, `.env` ignoreres).
>    - Opprett GitHub Actions CI-workflow (`.github/workflows/ci.yml`) som kjører `npm run typecheck` og `npm test` på Node 24 og 26 uten API-nøkkel.
>    - Skriv enhetstester med Vitest som verifiserer `GET /api/status` (både vanlig modus og demo-modus), `Host`-header-avvisning og app-skallet.
>
> Kjør `npm run typecheck`, `npm test` og `npm run build`, og vis meg en oppsummering av filene og testresultatene før vi committer, pusher og oppretter PR for Story 1.1.

2. Commit, push og PR:

> Ja, dette ser veldig bra ut! Gjør følgende nå:
>
> 1. Korriger teksten i `_bmad-output/planning-artifacts/epics.md` (Story 1.1) fra «16 fargetokener» til «21 fargetokener» så den samsvarer med `DESIGN.md` og implementasjonen.
> 2. Commit og push all koden (inkludert `epics.md`-rettelsen, men hold KI-loggen `docs/ki-logg/2026-11-30-story-1-1-prosjektskjelett.md` ute til Sebastian eller Lars har sett over og godkjent den i tråd med `CLAUDE.md`) til branchen `feat/1-1-prosjektskjelett`.
> 3. Opprett en Pull Request fra `feat/1-1-prosjektskjelett` til `main` slik at GitHub Actions CI starter på Node 24 og 26, og nevn i PR-beskrivelsen:
>    - At `INTERNAL_ERROR` er lagt til som 15. feilkode for uventede 500-feil (må godkjennes og legges inn i `ARCHITECTURE-SPINE.md`).
>    - At Story 1.1 forblir `in-progress` til GitHub CI er grønn og visuell kontroll i Chrome/Edge er gjort.
>
> Gi meg lenken til PR-en når den er opprettet!

3. Siste oppdateringer før merge:

> Lars har nå godkjent PR #4, `INTERNAL_ERROR` som 15. feilkode og KI-loggen.
>
> Gjør følgende siste oppdateringer på branchen `feat/1-1-prosjektskjelett` før vi merger:
> 1. Legg til `INTERNAL_ERROR` som 15. feilkode i `ARCHITECTURE-SPINE.md` (for uventede 500-feil) og rydd bort dette åpne punktet fra `issues.md`.
> 2. Opprett og lagre KI-loggen `docs/ki-logg/2026-11-30-story-1-1-prosjektskjelett.md` med `Kontrollert av: Lars` utfylt (og noter under «Hva vi endret og hvorfor» at vi la til `INTERNAL_ERROR`, oppdaterte `epics.md` til 21 fargetokener i samsvar med `DESIGN.md`, og testet visuelt i Chrome og Safari uten feil).
> 3. Sett status for **Story 1.1** fra `in-progress` til `done` i `sprint-status.yaml` og oppdater sesjonsloggen.
> 4. Kjør `npm run typecheck` og `npm test` for å bekrefte at alt fortsatt er grønt, og commit og push til `feat/1-1-prosjektskjelett`.

## Hva KI leverte

Mappestruktur etter Structural Seed, `package.json` med låste versjoner fra Stack, TypeScript-, Vite- og Vitest-konfig, `shared/` (grenser, feilkoder, API-skjemaer), Express-server på 127.0.0.1 med Host-sjekk, `GET /api/status`, global feilhåndterer og norsk melding ved opptatt port, app-skall med toppfelt og `<main>`, `client/src/styles/global.css` med alle tokenene fra `DESIGN.md`, CI-workflow for Node 24 og 26, README-skjelett, `.env.example` og 59 Vitest-tester. Detaljene står i sesjonsloggen `.logs/elias-wahlquist-sonsteng/996-2026-11-30-18-27-49-story-1-1-prosjektskjelett.md`. KI laget også PR #4 og PR-beskrivelsen.

## Hva vi endret og hvorfor

- **`INTERNAL_ERROR` lagt til som 15. feilkode.** Spinen hadde 14 koder og ingen for uventede serverfeil. KI la til `INTERNAL_ERROR` slik at den globale feilhåndtereren alltid svarer med `{ code, message, details? }`, også ved 500-feil. Gruppen (Lars) godkjente koden, og den er ført inn i `ARCHITECTURE-SPINE.md`, memloggen og AR-20 i `epics.md`.
- **`epics.md` oppdatert til 21 fargetokener.** Story 1.1 sa «16 fargetokener», men `DESIGN.md` har 21. Implementasjonen har alle 21, og teksten ble rettet slik at den samsvarer med `DESIGN.md`.
- **Visuell test.** App-skallet ble testet visuelt i Chrome og Safari uten feil. Edge er ikke testet, selv om arkitekturen nevner Edge og Chrome som nettleserne som skal testes.
- **Story 1.1 satt rett til `done`.** Den ble ikke satt til `review` først, fordi CI var grønn og Lars hadde godkjent PR-en.
- **Push stoppet underveis.** GitHub avviste første push fordi innloggingen manglet `workflow`-tilgang til `.github/workflows/ci.yml`. Elias kjørte `gh auth refresh -s workflow`, og push gikk deretter gjennom.

## Testing

- Lokalt (Node 24.22.3, macOS): `npm run typecheck` uten feil og `npm test` med 59 grønne tester, både under implementeringen og etter de siste endringene før merge.
- GitHub Actions i PR #4: typesjekk, test og bygg grønn på Node 24 og Node 26.
- Manuelt: `npm run demo`, `npm start` og `npm run dev` startet som forventet, og curl mot `/`, `/noe/annet`, `/api/finnes-ikke` og en fremmed Host ga forventet svar (se sesjonsloggen).
- Visuelt: Chrome og Safari uten feil. Edge ikke testet.
