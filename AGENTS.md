# AGENTS.md

Instruksjoner for KI-agenter (Claude Code, Codex, o.l.) som jobber i dette repoet.

## Om prosjektet

G99 — Sambandet er et gruppeprosjekt i IBE160 Programmering med KI ved
Høgskolen i Molde (høst 2026). Se `_bmad-output/planning-artifacts/product-brief.md` for full beskrivelse
av problem, løsning og omfang.

Applikasjonen er en lokal klient–server-app (React/Vite i `client/`,
Express i `server/`, delte regler i `shared/`). Arkitekturen og låste
versjoner står i
`_bmad-output/planning-artifacts/architecture/architecture-G99-byfuglien-risoy-sonsteng-2026-11-22/ARCHITECTURE-SPINE.md`.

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
