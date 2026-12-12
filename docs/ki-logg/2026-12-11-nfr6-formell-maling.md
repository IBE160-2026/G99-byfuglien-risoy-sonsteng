# 2026-12-11 — NFR-6: formelle målinger og dokumentasjon (#62)

- **Deltakere:** Lars Tellef Risøy (ordre og godkjenning)
- **KI-verktøy:** Claude Code (Claude Sonnet 5.5)
- **Kontrollert av:** IKKE KONTROLLERT

## Oppgave

Kjøre de 30 formelle NFR-6-målingene (testplan §3.2) med det kalibrerte verktøyet i Edge og Chrome, føre resultatet uendret i `docs/testplan/nfr6-formell-maling-2026-12-11.md`, og senere ferdigstille dokumentasjonen etter Lars' godkjenning 12.12.

## Prompt (ordrett)

> PROMPT MANGLER: Lars' ordre 11.12 om å kjøre de 30 formelle målingene og dokumentere dem er ikke gjengitt i denne loggen; teksten finnes i sesjonstranskripsjonen og må limes inn av den som kontrollerer.

Ordrett, relevante deler (12.12.2026):

> Jeg har kontrollert de 30 formelle NFR-6-målingene og godkjenner resultatet og de dokumenterte metodebegrensningene. Alle målinger tilfredsstiller kravet. Elias har også godkjent #62.
> [...]
> 1. Ferdigstill NFR-6-dokumentasjonen og klargjør #62 for merge. Ingen nye målinger.

## Hva KI leverte

- `docs/testplan/nfr6-formell-maling-2026-12-11.md`: testmiljø, alle 30 målinger, høyeste verdi per type (Edge og Chrome), begrensninger og vurdering av om Story 4.2 påvirker gyldigheten (rører bare `analyser.ts`, ikke `App.tsx`). Status 12.12: godkjent av Lars og Elias.
- `docs/testplan/nfr6-maling-2026-12-11/oppsummering-*.json`: verktøyets sammendrag. Rådata (30 sporfiler) ligger utenfor repoet.
- Rettelse 11.12: Windows-skalering 200 % lest ut fra maskinen.

## Hva vi endret og hvorfor

Resultatene er ført uendret fra verktøyets utdata; ingen måling er forkastet eller kjørt om. KI vurderte ikke selv at resultatet var «godkjent»; det gjorde Lars 12.12 etter kontroll av alle 30 rader.

## Testing

- Måleverktøyet (`scripts/nfr6`) ble kjørt i Edge 158 og Chrome 159, 30 målinger, alle under 1 000 ms (høyeste 88,6 ms).
- Ikke testet: andre maskiner, struping, høy input delay fra manuelle første handlinger, fysisk skjerm på 1920 × 1080 (viewport var det). Ingen nye målinger etter 4.2 (#66 rører ikke visningene).

## Kontroll og avvik (valgfri)

Se `.logs/lars-tellef-risoy/968-2026-12-11-samlet-ferdigstilling-58-a1.md`. Lars' beslutning 12.12: akseptert at begrensningene står.
