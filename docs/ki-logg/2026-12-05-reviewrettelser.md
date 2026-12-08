# 2026-12-05 — Behandling av reviewfunn og integrasjonskontroll

- **Deltakere:** Lars Tellef Risøy
- **KI-verktøy:** Claude Code, Claude Sonnet 5.5
- **Kontrollert av:** Lars Tellef Risøy (2026-12-05)

## Oppgave

Ferdigstille #12, behandle Sebastians reviewfunn på #13, #14, #17, #21, #22 og #25–#29, og klargjøre manuelle kontroller og mergerekkefølge.

## Prompt (ordrett)

> # Oppstart 05.12.2026 – Lars – kvalitetssikring, integrasjon og ferdigstilling av Sambandet
> [...]
> ### D. Samtidig redigering – #28
>
> Sebastian har identifisert at siste lagring kan overskrive tidligere endringer ved samtidig redigering av samme aktivitet.
>
> Undersøk faktisk oppførsel og eksisterende prosjektkrav.
>
> Min foreløpige vurdering er at «siste lagring vinner» kan være akseptabelt for MVP dersom dette ikke bryter vedtatte krav, dokumenteres som restrisiko og dekkes av en målrettet test.
>
> Presenter anbefaling før eventuell endring av lagringsmekanismen. Ikke innfør ny arkitektur uten konkret behov.
>
> ### E. Mulig kappløp ved ukjent sletteutfall – #29
> [...]
> - Skriv en målrettet regresjonstest med overlappende planhentinger for samme aktivitet og forskjellige avklaringsutfall.
> - Kontroller at eldre svar ikke kan overstyre nyere beslutninger.
> - Kontroller at nødvendig bekreftelsesnivå beholdes.
> - Rett problemet dersom det reproduseres.
> - Dokumenter resultatet også dersom testen ikke bekrefter problemet.
> [...]
>
> Andre prompt:
>
> Jeg beslutter følgende:
>
> 1. Merge #12 med merge-commit. Oppdater basen til #19 og kontroller CI.
> 2. Jeg støtter anbefalingen om samlet validering av planfiler ved lesing. Registrer dette som én utsatt oppgave og klargjør en kort avklaring til Elias. Ingen implementering nå. Avklar også med BY at dette er tilstrekkelig for å lukke reviewfunnet.
> 3. Jeg aksepterer «siste lagring vinner» for v1. Behold testen og dokumenter restrisikoen i README under 3.9.
> 4. Behold rettelsen av kappløpet i #29 og dokumentasjonsrettelsen i #25.
> 5. Jeg støtter uformell NFR-6-kontroll nå og formell måling i 3.10, forutsatt at dette samsvarer med ferdigkriteriene og avklares med BY.
>
> Jeg gjennomfører selv review av Elias' PR-er. Den tekniske re-reviewen av #8 er avsluttet, og Elias skal følge opp de gjenstående kvalitetsportene.
>
> Oppdater KI-loggutkastet med beslutningene ovenfor og presenter det samlet for min godkjenning.
>
> Etter godkjenning kan rettelsene committes og pushes, med nødvendig videreføring i de stablede branchene. Kontroller relevante tester og CI, inkludert håndteringen av tidsfristfeilene i #24.
>
> Ikke gjennomfør nye omfattende reviews. Ikke merge andre PR-er enn #12 uten mitt klarsignal.
>
> Klargjør deretter første manuelle kontroll. Vi gjennomfører kontrollene stegvis sammen.
>
> Tredje prompt:
>
> Presenter hele det oppdaterte KI-loggutkastet for min godkjenning, samt de nye koordineringsmeldingene til Elias og BY.
>
> Jeg støtter anbefalingen om å ikke utvide #24 nå.
>
> Etter godkjenning av KI-loggen gjennomfører vi planlagt commit, push, videreføring i stabelen og CI-kontroll. Deretter fortsetter vi med manuelle kontroller.
>
> Ingen nye omfattende reviews eller analyser.

## Hva KI leverte

- #29: fem testforløp i `tests/client/Slettebekreftelse.test.tsx`. Kappløpet ble reprodusert: et «uavklart»-svar fra en lukket F5 kunne gå tapt, slik at «Prøv igjen» slettet uten ny bekreftelse. Rettet i `client/src/aktivitet/Slettebekreftelse.tsx` (kravet leses på nytt fra eierens minne).
- #28: test for «siste lagring vinner» i `tests/server/activities-put.test.ts` og oppføring i `deferred-work.md`. Lagringsmekanismen er ikke endret.
- #25: rettet opplysningen om manglende test i spesifikasjonen for 2.2.
- Anbefaling om validering ved lesing av planfilen. Ført som én utsatt oppgave i `deferred-work.md` på 1.4-branchen; ikke implementert. Utkast til meldinger til Elias og BY (ikke sendt).
- Restrisikoen «siste lagring vinner» ført i README på 3.9-branchen.
- PR #12 merget med merge-commit (`da388ed`) etter Lars' beslutning; basen til #19 byttet til `main`, og #19 lukket og gjenåpnet for å kjøre CI på nytt.
- Oppdatert `N7-origin-test-v2.patch` til `VALIDATION_FAILED` (ikke kjørt).
- Klargjort første manuelle kontroll: appen startet fra `1-6-feltvalidering` (`d3394eb`) med en kopi av NFR-6-testmengden; `GET /api/activities` svarte 200.

## Hva vi endret og hvorfor

Lars' beslutninger 5.12: validering av planfilen utsettes som én oppgave; «siste lagring vinner» aksepteres for v1; rettelsene i #29 og #25 beholdes; uformell NFR-6-kontroll nå og formell måling i 3.10, med forbehold om avklaring med BY. KI kontrollerte mot `epics.md` at «under 1 s» med testmengden i testplanen er del av kriteriene i 1.3, 2.1 og 2.4, så den uformelle kontrollen må bruke testmengden og få resultatet notert. Lars støttet også at #24 ikke utvides nå.

## Testing

- #29: før rettingen feilet fire av de nye testene på manglende bekreftelseskrav; det femte forløpet besto etter at en feil antakelse i testen om planoppdatering var fjernet. Etter rettingen 41/41 i filen. `npm run typecheck` og `npm run build` grønne. Full `npm test`: 1475 grønne, 2 todo og 2 feil på tidsfristen 5 s (`App` «1999 og 2100», `Arvelger` «ingen grense», kjent, jf. #24); de to filene besto med frist 20 s (147/147).
- #28: `activities-put.test.ts` 20 grønne og 1 todo; typecheck grønn.
- `integrasjon/natt-2026-12-04` (1.3–1.6, 1.4, 2.1, 3.7a): typecheck og build grønne, `npm test` med frist 20 s 1014 grønne og 1 todo.
- Tidsfristfeilene: med endringen fra #24 lagt midlertidig på 2.6-stabelen sammen med rettelsen i #29 ga første fulle kjøring tre andre tester over 5 s på en belastet maskin; to nye fulle kjøringer var grønne (1477 og 2 todo), den ene med standardfrist og den andre med 20 s. #24 gjelder bare de to årstestene.
- CI: grønn på `main` etter merge av #12 og på #19 etter basebyttet.
- Manuelle kontroller er ikke utført.

## Kontroll og avvik (valgfri)

Lars godkjente loggen 2026-12-05. Ingen uavhengig review av rettelsene ennå. Avsnittene over ble skrevet før commit; etter godkjenningen ble rettelsene committet: 2.2 `16bf8d4` (ført opp til 2.3 `93adde4`, 2.4 `dc23198` og 2.5), 2.5 `5b4c1c1`, rettelsen i #29 `21e39e7`, sammenslått på 2.6 i `ab5f4a7` (konflikt i `deferred-work.md`, begge sider beholdt), 1.4 `b1f2d7c` og 3.9 `a9b852f`. På `ab5f4a7`: typecheck og build grønne; `npm test` med standardfrist hadde 4 tester over 5 s på belastet maskin, og siste fulle kjøring med frist 20 s var grønn (40 filer, 1478 tester og 2 todo). CI kontrolleres etter push og føres i sesjonsloggen.
