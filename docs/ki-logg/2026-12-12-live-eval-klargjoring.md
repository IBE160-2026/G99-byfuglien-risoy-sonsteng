# 2026-12-12 — Klargjøring av live eval (SM-3) og TEKNISK-03 (#69)

- **Deltakere:** Lars Tellef Risøy (beslutninger)
- **KI-verktøy:** Claude Code (Claude Sonnet 5.5)
- **Kontrollert av:** IKKE KONTROLLERT

## Oppgave

Klargjøre `npm run eval` (Story 4.4) og TEKNISK-03 uten kostnadsbelagte kall: kontroll av fasit, priser og modell-ID-er, kostnadsestimat, kommandoer og stegvis API-oppsett.

## Prompt (ordrett)

> PROMPT MANGLER: nattmandatet 11.–12.12 (seksjon F, live eval) er ikke gjengitt her; teksten finnes i sesjonstranskripsjonen og må limes inn av den som kontrollerer.

Ordrett, relevante deler (12.12.2026):

> 2. Klargjør gjennomføringen av live eval. Vi hadde opprinnelig planlagt to modeller og 40 kall. Begrunn kort hvorfor oppsettet nå inneholder tre modeller og 60 kall, og anbefal hvilket oppsett som er faglig tilstrekkelig etter gjeldende testplan.
> 3. Gi meg konkrete instrukser for API-konfigurasjon og prøvekjøring. Ingen kostnadsbelagte kall før jeg godkjenner.

> Jeg beslutter at live eval gjennomføres med Haiku og Sonnet som kandidatmodeller, totalt 40 kall. Opus vurderes bare dersom resultatene tilsier det.
> Kontroller om prøvekjøringene kan inngå i de 40 formelle kjøringene dersom konfigurasjonen er identisk og testplanen tillater det.

## Hva KI leverte

`docs/testplan/live-eval-og-teknisk-03-klargjoring.md`: kontroller uten kostnad, prisertabell (tre modeller), kostnadsestimat (Haiku + Sonnet ca. $2,0, øvre ca. $3,7), beslutning, stegvis oppsett, TEKNISK-03-prosedyre og «Ikke gjort».

## Hva vi endret og hvorfor

Tre modeller og 60 kall var KI-ens utvidelse (README nevner tre eksempelmodeller); testplanen krever minst to. Lars besluttet to modeller. Prøvekjøringer teller ikke blant de 40: verktøyet lager én rapport per kommando og slår dem ikke sammen.

## Tillegg senere 12.12 (live eval kjørt, modellvalg)

Lars godkjente prøvekjøringer og 40 formelle kall (først ramme 10 USD, deretter 5 USD) og meddelte etterpå at gruppen valgte Sonnet 5.5. KI kjørte evalen (Sonnet og Haiku, 4 + 20 kall hver), fant årsaken til HTTP 400 (for lav kreditt; ett diagnostisk kall avvist uten kostnad) og la til `docs/testplan/sm3-vurderingsgrunnlag-2026-12-12.md`, `docs/testplan/eval-2026-12-12/` (rapporter), README, `.memlog.md` (arkitektur) og åpent punkt 2 i `epics.md`. Prompt for dette: PROMPT MANGLER (godkjenningene og modellvalget er Lars' meldinger i økten; limes inn av den som kontrollerer). Alle 40 kall vellykkede, totalt ca. $1,30. Modellvalget er muntlig avklart og ikke skriftlig bekreftet av Elias og Sebastian.

## Testing

- `npm run eval -- --sjekk-fasit`: «4 fasitfiler er i orden». Live eval er kjørt (se tillegget); ikke gjort før dette.
- Ikke testet: faktisk tokenbruk, støtte for JSON-skjema og `effort` på modellene (bekreftes av prøvekjøringen), prisene (lest fra offisiell dokumentasjon 12.12; siden oppgir ingen dato). Kostnaden er et estimat.

## Kontroll og avvik (valgfri)

Se `.logs/lars-tellef-risoy/968-2026-12-11-samlet-ferdigstilling-58-a1.md`.
