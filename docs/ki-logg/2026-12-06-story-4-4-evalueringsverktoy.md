# 2026-12-06 — Story 4.4: evalueringsverktøy (npm run eval)

- **Deltakere:** Elias Wahlquist Sønsteng
- **KI-verktøy:** Claude Code (Claude Sonnet 5.5); i tillegg en autonom Claude Code-økt natt til 7.12 i samme arbeidstre
- **Kontrollert av:** Elias Wahlquist Sønsteng (godkjent 2026-12-07)

## Oppgave

Lage verktøyet som måler KI-kvaliteten mot fasit (Story 4.4), som grunnlag for SM-3 og modellvalg. I samme økt ble PR #17 reviewet.

## Prompt (ordrett)

> Vi starter en ny, ren økt søndag 6.12. Gjør følgende steg for steg:
>
> 1. Kjør git fetch og sjekk oppdatert status på main, åpne og nylig mergede PR-er (#8–#10, #12–#17, #32, #34 og eventuelle nye PR-er fra Lars/Sebastian) samt reviewstatus og CI.
> 2. Hvis PR #17 (Story 1.6) eller en annen klar PR fra Lars/Sebastian mangler uavhengig review: kjør bmad-code-review mot dens faktiske base og vis meg funnene før noe postes på GitHub.
> 3. Gå deretter videre til Story 4.4 (Måling av KI-kvalitet mot fasit / evalueringsverktøyet) fra feat/4-2-tidsgrense-retry (opprett branch feat/4-4-evalueringsverktoy fra feat/4-2-tidsgrense-retry).
> 4. Les relevante deler av epics.md, ARCHITECTURE-SPINE.md, _bmad/custom/bmad-build.toml og Lars' vedtatte eval-oppsett (TEST-01–04, 5 kjøringer per dokument/modell, adskilt dokumenthash og normalisert teksthash, samt sjekk om Lars har pushet fasitfiler). Skriv specen for Story 4.4 og STOPP ved CHECKPOINT 1 slik at jeg kan godkjenne den før du skriver tester (TDD / G4) og produksjonskode. Ikke push eller post noe på GitHub uten mitt klarsignal.

Senere i økten, i rekkefølge: «fortsett», «Godkjenn og fortsett» (CHECKPOINT 1), «hva mener du med månedlig forbruksgrense? [...]» og «Jeg fullfører». Valg på spørsmålskort: «Bare kode og tester», «Ja, kjør subagentene», «A: Skriptet kobler selv», «A: Begge påkrevd», «A: Utsett begge», «Behold hele specen».

Nattøktens prompt er ikke gjengitt her.

## Hva KI leverte

Spec for 4.4, tester, `scripts/eval.ts`, `scripts/eval/`, en valgfri `onBruk`-hook i `server/adapters/anthropic/index.ts`, `eval` i `package.json`, README-avsnitt og `eval-rapporter/.gitkeep`. Review av PR #17 med fire reviewlag (ingenting postet). Detaljer: sesjonsloggen `.logs/elias-wahlquist-sonsteng/986-2026-12-07-09-58-00-story-4-4-evalueringsverktoy.md`.

## Hva vi endret og hvorfor

Elias valgte ved CHECKPOINT 1 at eval-skriptet kobler pipelinen selv (dokumentert unntak fra regelen om `server/main.ts`), og at fasiten har både `filhash` og `teksthash`. Nattøkten skrev om `scripts/eval/fasit.ts` og committet koden mens den interaktive økten arbeidet; omskrivingen er beholdt. Rapporten ble rettet 7.12 fordi den ikke viste forslag og fasit side om side og ikke beskrev matchingen.

## Testing

Test først: testene var røde før modulene fantes, og de 6 rapporttestene fra 7.12 var røde før rettelsen. Testen som sammenligner eval med `POST /api/analyze` ble skrevet etter koden. 7.12: `npm run typecheck`, `npm test` (723 tester) og `npm run build` grønne; `npm run eval` uten nøkkel ga kode 1 og norsk melding. En eksempelrapport med falsk modell ble lest. Ikke testet mot ekte modell eller ekte fasit. CI er ikke kjørt.

## Kontroll og avvik

To KI-økter skrev i samme arbeidstre samtidig, noe som ble oppdaget da `fasit.ts` endret seg. Story 4.4 har ikke hatt uavhengig code review. Ingen fasitfil er pushet, så første akseptansekriterium er ikke oppfylt.
