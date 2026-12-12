# SM-3: vurderingsgrunnlag og modellvalg (12.12.2026)

**Status:** kjøringene er gjennomført; modellvalget er besluttet av gruppen (meddelt av Lars Tellef Risøy 12.12.2026, muntlig avklart med Elias og Sebastian; ikke skriftlig bekreftet av dem). Selve SM-3-vurderingen (testplan §7: «høyst ett felt å rette per forslag i et flertall», feil, variasjon, konsekvenser) skrives av Lars 13.–14.12 på grunnlag av rapportene. Dette dokumentet er grunnlaget, ikke vurderingen. Uavhengig kontroll: Elias.

## Oppsett
`npm run eval` (commit `adf6149`), fasit v0.3 (TEST-01–04, `testdata/eval/`), instruksjon `system.v2`, `effort` medium, `max_tokens` 16 000, frist 120 s. Kandidater: `claude-sonnet-5-5` ($2/$10 per million tokens) og `claude-haiku-5-5` ($0,10/$0,50). Fem kjøringer per dokument og modell = 40 formelle kall; to separate prøvekjøringer (4 kall hver) teller ikke blant dem. Alle 40 kjøringer var vellykkede. Total kostnad ca. $1,30 (Sonnet formell $0,977, Haiku formell $0,112, prøvekjøringer ca. $0,21). Rapporter: `docs/testplan/eval-2026-12-12/` (formelle) og `…/prove/` (prøvekjøringer); bare fiktive data. Rådata kan sammenlignes mot kommandoen i `live-eval-og-teknisk-03-klargjoring.md`.

## Resultater (laveste–høyeste over fem kjøringer)
| Dokument (fasit) | Sonnet funnet | Sonnet falsk sikkerhet | Sonnet feilaktige | Haiku funnet | Haiku falsk sikkerhet | Haiku feilaktige |
|---|---|---|---|---|---|---|
| TEST-01 (20) | 18–19 | 0 | 0 | 18–20 | 0 | 0–2 |
| TEST-02 (24) | 14–19 | 0 | 0 | 17–23 | 0–2 | 0–1 |
| TEST-03 (20) | 12–13 | 0 | 0 | 12–15 | 3–6 | 1–3 |
| TEST-04 (27) | 17–19 | 1 | 0 | 12–21 | 2–7 | 0 |

Tid per analyse: Sonnet ca. 15–20 s, Haiku ca. 26–48 s. Sonnet har uavklarte/tvetydige treff på TEST-02 (0–9) og TEST-04 (2–4 uavklart); Haiku på TEST-03 og TEST-04. Tall per kjøring og forslagsnivå står i rapportene.

## Beslutning og begrunnelse
Sonnet 5.5 er valgt: eneste kandidat uten feilaktige forslag, lav og stabil falsk sikkerhet (det farligste tallet, fordi brukeren ikke kontrollerer det), mindre variasjon og raskere svar. Haiku er billigere, men gir falsk sikkerhet på tre av fire dokumenter. Opus er ikke testet og ikke vurdert nødvendig.

## Begrensninger (skal stå i vurderingen)
- Sonnet finner ikke alle aktiviteter (12–19 av 20–27 per kjøring); brukeren må selv legge til det som mangler.
- Falsk sikkerhet er ikke null: ett felt presentert som sikkert men feil i hver kjøring av TEST-04. Brukeren må kontrollere alle felt.
- Fire fiktive dokumenter, én fasit (laget KI-assistert av Lars), fem kjøringer; ingen konfidensgrenser. Resultatene gjelder fiktive dokumenter, ikke ekte.
- Modellversjon og priser kan endres av leverandøren; prisene er lest fra offisiell dokumentasjon 12.12.2026.
- «Høyst ett felt å rette» er ikke vurdert av noe menneske ennå (Lars 13.–14.12).
