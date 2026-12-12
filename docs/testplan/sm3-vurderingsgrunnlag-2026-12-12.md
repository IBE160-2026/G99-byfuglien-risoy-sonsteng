# SM-3: vurderingsgrunnlag og modellvalg (12.12.2026)

**Status 12.12.2026: SM-3-vurderingen er godkjent av Lars Tellef Risøy (testplaneier, faglig eier), se «Faglig vurdering» nederst.** Modellvalget (`claude-sonnet-5-5`) er endelig muntlig godkjent av gruppen (meddelt av Lars; ikke skriftlig bekreftet av Elias og Sebastian). Dette dokumentet er grunnlaget; Elias kontrollerer #69 uavhengig.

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

## Hypotesen: høyst ett felt å rette per forslag (beregnet fra rapportene 12.12.2026)
Kilde: raden «Funnet forslag med høyst én nødvendig feltendring» i hver rapport (summert over fem kjøringer per dokument; «nødvendig feltendring» slik verktøyet definerer den). Beregningen er KI-ens og ikke menneskelig vurdert.

| Dokument | Sonnet: forslag med høyst én endring | Andel av funnede | Andel av fasit (ikke-funnede regnet som ikke OK) | Haiku, andel av funnede |
|---|---|---|---|---|
| TEST-01 | 80 av 92 | 87 % | 80 av 100 = 80 % | 82 % |
| TEST-02 | 59 av 81 | 73 % | 59 av 120 = 49 % | 79 % |
| TEST-03 | 50 av 62 | 81 % | 50 av 100 = 50 % | 59 % |
| TEST-04 | 77 av 90 | 86 % | 77 av 135 = 57 % | 76 % |
| **Samlet** | **266 av 325** | **82 %** | **266 av 455 = 58 %** | **75 %** (264 av 350) |

- Hypotesen («et flertall») er oppfylt for Sonnet på det som er funnet (82 %). Regnes aktiviteter modellen ikke fant som ikke rettet, er samlet andel 58 %, men TEST-02 (49 %) og TEST-03 (50 %) er på eller under halvparten.
- Metodisk svakhet: «funnet» og «ikke funnet» mot fasit er ikke det brukeren ser; brukeren må selv legge til det modellen overser, og det telles ikke som feltendring. Hvilken andel som er riktig mål, avgjør Lars.
- Vurderingen skal også nevne: variasjon mellom kjøringer (f.eks. TEST-02 funnet 14–19; nødvendige feltendringer 13–16 samlet per kjøring), falsk sikkerhet (1 felt på TEST-04), og at 82 %/58 % er fra fire fiktive dokumenter og én fasit.

## Faglig vurdering (Lars Tellef Risøy, godkjent 12.12.2026)
- **Hypotesen støttes.** Hovedmålet er at 82 % av identifiserte forslag (266 av 325) krever høyst én nødvendig feltendring; hypotesen om høyst ett felt å rette i et flertall av forslagene er oppfylt.
- **Vesentlige begrensninger (skal dokumenteres):** mot hele fasiten er andelen 58,5 % (266 av 455), og 71,4 % av fasitens aktiviteter ble identifisert (325 av 455). **Brukeren må kontrollere både aktivitetsforslagene og originaldokumentet.**
- SM-3-vurderingen er godkjent på dette grunnlaget. Det som gjenstår, er Elias' uavhengige kontroll av #69 og KI-loggkontroll.
