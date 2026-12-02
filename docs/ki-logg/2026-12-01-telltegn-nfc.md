# 2026-12-01 — Korrigering av tellTegn (NFC)

- **Deltakere:** Elias Wahlquist Sønsteng
- **KI-verktøy:** Claude Code (Claude Opus), lokalt på Macen via Claude-prosjektet «Programmering med KI»
- **Kontrollert av:** Ikke formelt kontrollert. Lars godkjente rettingen muntlig før merge 2026-12-01; KI-loggen ble ikke kontrollert (se prosessavvik i `2026-12-01-oppstart-og-konsistensretting.md`, PR #11). Linjen er rettet 2026-12-02 etter Lars' beslutning D2 i reviewen av PR #8.

## Oppgave

Story 1.2 ble merget (PR #5) før presiseringen av tegntelling i revisjonen 2026-11-30 (PR #6). `tellTegn()` i `shared/tekst.ts` talte kodepunkter etter CRLF/CR → `\n`, men før Unicode NFC. Etter Story 1.2 og AD-12 skal `tellTegn(t)` telle kodepunkter i `rensTekst(t)`, slik at telleren i klienten, `valider()` og lagringen bruker samme regel. Åpent punkt 12 i `epics.md`; må merges før Story 1.6 ferdigstilles.

## Prompt (ordrett)

> Ja, sett i gang med `tellTegn`-korrigeringen på en ny branch `fix/tellTegn-nfc` (utgått fra oppdatert `main`).
>
> Gjør følgende steg for steg:
> 1. Opprett og bytt til `fix/tellTegn-nfc`.
> 2. Følg TDD-regelen (G4): utvid `tests/shared/tekst.test.ts` først med testtilfellene fra `epics.md` (bl.a. «e» + kombinerende akutt aksent `U+0301` = 1, og enkeltstående CR = 1), og kjør `npm test` for å verifisere at NFC-testen feiler før endring.
> 3. Oppdater `tellTegn(tekst)` i `shared/tekst.ts` slik at den teller Unicode-kodepunkter i `rensTekst(tekst)` (NFC + CRLF/CR → `\n`), og oppdater JSDoc-kommentaren i filen.
> 4. Kjør `npm test`, `npm run typecheck` og `npm run build` og bekreft at alt er grønt.
> 5. Opprett en kort KI-logg for denne endringen i `docs/ki-logg/`, oppdater sesjonsloggen i `.logs/`, commit endringene på `fix/tellTegn-nfc` og gi meg beskjed når alt er klart til push og PR.

## Hva KI leverte

- `tests/shared/tekst.test.ts`: tre nye tester – enkeltstående CR teller 1; «e» + U+0301 teller 1 (og «Cafe» + U+0301 teller 4); `tellTegn(t)` er lik antall kodepunkter i `rensTekst(t)` for en blandet tekst med CRLF, CR, kombinerende tegn og emoji.
- `shared/tekst.ts`: `tellTegn()` itererer over `rensTekst(tekst)` i stedet for bare linjeskiftnormaliseringen; JSDoc oppdatert.

## Hva vi endret og hvorfor

- Endringen er holdt til én linje kode pluss kommentar. Serveren påvirkes ikke i praksis, fordi `server/core/aktiviteter.ts` allerede kjører `rensTekst()` på merknader før `valider()`; det er klienttelleren i Story 1.6 som får riktig telling.
- Status for Story 1.2 i `sprint-status.yaml` er ikke endret (fortsatt `done`), fordi dette er en sporbar korrigering og ikke en ny story-syklus.
- Lagt merke til, ikke endret: AR-14 og kriteriet om merknader i Epic 3 i `epics.md` sier fortsatt «telt med `tellTegn()` etter CRLF→`\n`». Det er ikke feil, men ufullstendig etter presiseringen; meldes til Lars som eier av revisjonen.

## Testing

- TDD: de nye testene ble kjørt før endringen. NFC-testene feilet av riktig grunn (`tellTegn('é')` ga 2, den blandede teksten ga 17 mot 15). Testen for enkeltstående CR var allerede grønn, som forventet.
- Etter endringen (Node 24.22.3, macOS): `npm test` 13 filer, 177/177 grønne; `npm run typecheck` uten feil; `npm run build` ok.
