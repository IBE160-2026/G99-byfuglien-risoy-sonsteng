# AGENTS.md

Instruksjoner for KI-agenter (Claude Code, Codex, o.l.) som jobber i dette repoet.

<!-- bmad:context -->
<!-- Verified 2026-11-30 against 412887d. Managed by bmad-project-context; edits inside this block are replaced on refresh. Keep anything you want preserved outside the markers. -->

## Sambandet

G99 — Sambandet er et gruppeprosjekt i IBE160 Programmering med KI ved Høgskolen i Molde (høst 2026): et lokalt, KI-assistert årshjul for troppssjefer. TypeScript 7, React 19/Vite i `client/`, Express 5 i `server/`, delte regler i `shared/`, Vitest. Problem, løsning og omfang står i `_bmad-output/planning-artifacts/product-brief.md`; arkitektur og låste versjoner i `_bmad-output/planning-artifacts/architecture/architecture-G99-byfuglien-risoy-sonsteng-2026-11-22/ARCHITECTURE-SPINE.md`.

## Policy

- Aldri commit `.env`, API-nøkler eller `data/`; nye miljøvariabler føres uten verdi i `.env.example` (C-4).
- Bare fiktive dokumenter i `testdata/`, merket `FIKTIV` i filnavn og tekst; aldri ekte dokumenter fra Forsvaret (C-1).

## Where things are

- Krav og akseptansekriterier per story: `_bmad-output/planning-artifacts/epics.md`; status i `_bmad-output/implementation-artifacts/sprint-status.yaml`.
- Testmengder, testdokumenter og eksterne tester: `docs/testplan/testplan.md`.

## Running and verifying

- Kjør `npm run typecheck` i tillegg til `npm test`; Vitest typesjekker ikke, men CI gjør det.
- Legg klienttester i `tests/client/` (jsdom) og øvrige i `tests/shared/` eller `tests/server/` (node); andre steder plukkes ikke opp av `vitest.config.ts`.
- Test demo-atferd med `npm run demo`; det skriptet leser aldri `.env`, mens `npm start` og `npm run dev` gjør det.
- Start `bmad-build` for 3.3a, 3.3b, 3.7a og 3.7b med hele nøkkelen fra `sprint-status.yaml` (f.eks. `3-3a-analyse-api-med-tydelige-avvisninger`); workflowen sammenligner ellers de to første delene av nøkkelen som tall og oppdaterer ikke statusen.
- Kjør BMAD-skript med `uv run` (f.eks. `uv run .claude/skills/bmad-sprint-planning/scripts/sprint_plan.py`); med ren `python` mangler avhengigheter.

## Conventions that differ from defaults

- Domenefelt på norsk uten æøå (`tittel`, `ansvarsomrade`, `merknader`); øvrige identifikatorer, filnavn og API-stier på engelsk; brukertekst på norsk bokmål.
- Kategorier, `valider()`, grenser, `tellTegn` og feilkoder hører bare hjemme i `shared/`; importer dem, kopier dem aldri inn i `client/` eller `server/`.
- Kalenderdatoer er strenger `ÅÅÅÅ-MM-DD`; bruk aldri `Date` eller tidssoner for dem – gå via dato-hjelperne i `shared/` (`shared/dato.ts`, opprettes i Story 1.2).
- `client/` importerer aldri fra `server/`; `server/core/` importerer aldri adaptere eller Express; bare `server/main.ts` kobler porter til adaptere.
- Feil svares alltid som `{ code, message, details? }` med kode fra `shared/feilkoder.ts`; nye koder krever endring i arkitekturen via `bmad-correct-course`.
- Vis dokument- og modelltekst som ren tekst; aldri `dangerouslySetInnerHTML`.
- Farger, typografi og avstander bare via CSS-variablene i `client/src/styles/global.css`; ingen UI-bibliotek, og oransje bare til tastaturfokus.

<!-- /bmad:context -->

## Kommandoer

Krever Node.js 24 eller 26.

- `npm ci` — installer avhengigheter
- `npm test` — alle tester (Vitest), uten API-nøkkel og nett
- `npm run typecheck` — typesjekk (`tsc --noEmit`)
- `npm run build` — bygg klienten til `client/dist`
- `npm run demo` — bygg og start i demo-modus på http://127.0.0.1:3000
- `npm start` / `npm run dev` — vanlig modus / utviklingsmodus (leser `.env` hvis den finnes)

Det finnes ingen lint (ESLint er ikke påkrevd i v1).

## Medlemmer

- Sebastian Byfuglien
- Lars T Risøy
- Elias Wahlquist Sønsteng

## Retningslinjer

- Skriv commit-meldinger og dokumentasjon på norsk, med mindre koden/konteksten
  tilsier engelsk (f.eks. kodekommentarer i engelskspråklige rammeverk).
- Hold README.md og _bmad-output/planning-artifacts/product-brief.md oppdatert ved vesentlige endringer i
  retning eller omfang.
- `.gitattributes` normaliserer linjeskift til LF — ikke overstyr dette per fil.

## Arbeidsregler for gruppen

Godkjent av Lars Tellef Risøy 2026-11-30 (G1, ikke enstemmig gruppevedtak).
Reglene supplerer BMAD og erstatter ingen workflow.

### Beslutningsnivåer

- **Rutine** innenfor vedtatte krav, arkitektur og story: story-eieren avgjør.
- **Presisering** innenfor vedtatte rammer (for eksempel [FORELØPIG] ordlyd
  eller en teknisk detalj en AD ikke avgjør): story-eieren eller fagansvarlig
  (UX: Sebastian, arkitektur: Elias, testplan: Lars) avgjør, og det føres i
  storyen eller i berørt `.memlog.md`.
- **Vesentlig endring** (scope, PRD-krav, vedtatte AD-er, ny teknologi,
  fordeling eller avhengigheter mellom stories): krever gruppevedtak eller
  godkjenning fra den gruppen har gitt ansvaret, og gjennomføres med
  `bmad-correct-course`.
- **Motsetninger mellom artefakter:** PRD-en styrer krav, arkitekturspinen
  hvordan det bygges, og UX-spinene atferd og utseende. Velg aldri stille i
  koden; meld avviket og rett det med `bmad-correct-course`.

### Story-syklus og ferdig

- Hver story går gjennom `bmad-build` og deretter `bmad-code-review` i en egen,
  fersk økt, helst av et annet gruppemedlem. Statusene i
  `_bmad-output/implementation-artifacts/sprint-status.yaml` settes av
  workflowene, ikke for hånd.
- Test først (TDD) for kriterier som kan verifiseres automatisk; se
  `_bmad/custom/bmad-build.toml`.
- I tillegg til BMADs krav er en story ferdig når akseptansekriteriene er
  verifisert (automatisk, eller manuelt med resultat notert),
  `npm run typecheck`, `npm test` og `npm run build` er grønne, CI er grønn,
  PR-en er godkjent av et annet gruppemedlem, og KI-loggen for økten er
  kontrollert.

### Git

- Ved starten av en økt: `git fetch`, kontroller status, upushede commits og
  om `main` har endret seg. Synkroniser med merge; ingen destruktive
  operasjoner uten avtale.
- Én branch per story (`feat/<story>-<tema>`) eller planleggingsoppgave. Ingen
  commits direkte på `main`; sesjonslogger committes på arbeidsbranchen.
- Commit når en story er ferdig, gjerne i flere små commits underveis.
- PR til `main` krever godkjenning fra et annet gruppemedlem og grønn CI.
- Ved konflikt i `sprint-status.yaml` bevares den siste gyldige, dokumenterte
  statusen for hver story i samsvar med BMAD-workflowen. En legitim
  tilbakeføring (for eksempel fra `review` til `in-progress` etter code review)
  skal ikke overskrives. Ved tvil stoppes konflikthåndteringen til det er
  avklart med story-eieren.
- KI-agenter pusher, merger og tagger bare når et gruppemedlem ber om det.

### Åpne beslutninger, logger og kontrollstatus

- Åpne beslutninger som gjelder backloggen står i «Åpne punkter» i
  `_bmad-output/planning-artifacts/epics.md`. Personlige `.logs/<bruker>/issues.md`
  er arbeidsoversikter, og `.memlog.md` er beslutningshistorikken per artefakt.
- KI-logg føres per arbeidsøkt med vesentlig KI-bruk etter
  [docs/ki-logg/README.md](docs/ki-logg/README.md), og kontrolleres som del av
  PR-reviewen.
- Kontrollstatusene FORTSETT, REVIEW og BESLUTNING brukes bare i samarbeidet
  med ChatGPT som kontrollagent og erstatter ikke BMADs statusmodell.
