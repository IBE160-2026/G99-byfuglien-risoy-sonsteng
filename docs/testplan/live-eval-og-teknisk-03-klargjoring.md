# Live eval (SM-3) og TEKNISK-03: klargjøring (12.12.2026)

**Status:** evalueringen er gjennomført 12.12.2026 (se «Status etter kjøring»). TEKNISK-03 mot ekte modell er utført 13.12.2026 (Lars, se [resultatet](teknisk-03-resultat-2026-12-13.md), #77). Delene under om forberedelser beskriver situasjonen før kjøringen. Verktøyet er `npm run eval` (Story 4.4, merget); fasit v0.3 (`testdata/eval/`, 91 aktiviteter, TEST-01–04) er publisert (#59).

## Status etter kjøring (12.12.2026)
Evalueringen er gjennomført (40 formelle kall, ca. $1,30), og gruppen har valgt `claude-sonnet-5-5`; se `sm3-vurderingsgrunnlag-2026-12-12.md`. Stegene under er utført. Lokal `.env` står på Sonnet 5.5.

## Beslutning (Lars, 12.12.2026)
Kandidatmodeller er **`claude-haiku-5-5` og `claude-sonnet-5-5`**, 4 dokumenter × 5 kjøringer × 2 modeller = **40 formelle kall** (testplan §3 og §7: minst to modeller, fem kjøringer). `claude-opus-5-5` vurderes bare hvis resultatene tilsier det, som egen kjøring. Tre modeller og 60 kall i tabellen under var en utvidelse i klargjøringen, ikke et krav. **Prøvekjøringer (`--runs 1`) holdes separate og teller ikke blant de 40**: verktøyet lager én rapport per kommando og slår dem ikke sammen. Anslag for de to modellene: ca. $2,0 forventet, ca. $3,7 øvre grense (estimat, ikke målt). (Skrevet før kjøringen: ingen kostnadsbelagte kall var da gjort, og de krevde Lars' uttrykkelige kostnadsgodkjenning.)

## Steg for steg (Lars gjør 1–3 lokalt; nøkkelen skal aldri i chat, repo eller logg)
1. **Nøkkel:** opprett en API-nøkkel i Anthropic Console (console.anthropic.com → API keys), og sjekk at kontoen har kreditt/grense som dekker minst $5.
2. **`.env`:** i repo-roten, `Copy-Item .env.example .env`. Fyll ut `ANTHROPIC_API_KEY=<nøkkelen>` og `ANTHROPIC_MODEL=claude-sonnet-5-5`. La `DEMO_MODE` stå tom. `.env` er git-ignorert; kontroller med `git status` at den ikke vises.
3. **Gratis kontroll:** `npm ci` og `npm run eval -- --sjekk-fasit` (forventet: «4 fasitfiler er i orden»). Ingen kall.
4. **Prøvekjøring Sonnet (separat, ca. 4 kall, under $0,10):** `npm run eval -- --runs 1 --pris-inn 2 --pris-ut 10`. Bekrefter at JSON-skjema og `effort` støttes, og gir faktisk tokenbruk. Legg rapporten (`eval-rapporter/…`) og tallene frem for Claude. Feilmelding om skjema eller `effort`: stopp og meld fra.
5. **Kostnadsgodkjenning:** Lars skriver uttrykkelig «godkjent» med beløp (anslag ca. $2,0, øvre ca. $3,7) etter å ha sett prøvekjøringen.
6. **Formell kjøring Sonnet (20 kall):** `npm run eval -- --pris-inn 2 --pris-ut 10`.
7. **Haiku:** sett `ANTHROPIC_MODEL=claude-haiku-5-5` i `.env`; prøvekjøring `npm run eval -- --runs 1 --pris-inn 0.1 --pris-ut 0.5`, deretter formell kjøring `npm run eval -- --pris-inn 0.1 --pris-ut 0.5` (20 kall). Haiku trenger egen kostnadsgodkjenning bare hvis du vil skille den fra trinn 5.
8. **Resultat:** rapportene i `eval-rapporter/` leses av Lars (SM-3-vurdering 13.–14.12, testplan §7); modellvalg føres i testplanen og README («Modellvalg»). Slett eller behold ikke nøkkelen i noen fil utenom `.env`.

## Kontrollert uten kostnad (11.–12.12.2026)
- `npm run eval -- --sjekk-fasit`: «4 fasitfiler er i orden» (filhash og teksthash skrives ut for TEST-01–04 og TEKNISK-01–03).
- Modell-ID-er og priser mot offisiell dokumentasjon (platform.claude.com, pricing og models overview, lest 12.12.2026; siden oppgir ingen oppdateringsdato). Støtte for strukturert svar (JSON-skjema) er ikke oppgitt på de leste sidene; appen sender `output_config.format` og `effort`, så dette bekreftes av første kjøring (feil gir en tydelig feilmelding før noe regnes som resultat).

| Modell-ID | Input / output per million tokens | Merknad |
|---|---|---|
| `claude-haiku-5-5` | $0,10 / $0,50 (opptil 100 000 tokens i prompt) | standard effort `medium` |
| `claude-sonnet-5-5` | $2 / $10 | standard effort `high`; appen bruker `medium` |
| `claude-opus-5-5` | $4 / $20 | standard effort `medium` |

- API-konfigurasjon: `.env` finnes ikke på denne maskinen, `ANTHROPIC_API_KEY` er ikke satt i miljøet, og `.env` er git-ignorert. Verdier er ikke lest eller vist.

## Forventet kostnad (estimat, ikke måling; tabellen viser tre modeller, vedtatt oppsett er Haiku + Sonnet)
Antakelser: 4 dokumenter × 5 kjøringer (`--runs`, testplan §3) = 20 kall per modell; ca. 8 000 tokens inn per kall (KI-instruksjonen `system.v2.md` ca. 4 kB, skjema og dokumenttekst); utdata ca. 8 000 tokens (hard grense i appen: `MAX_TOKENS` = 16 000).

| Modell | Forventet (8 000 ut) | Øvre grense (16 000 ut) |
|---|---|---|
| haiku-5-5 | ca. $0,10 | ca. $0,18 |
| sonnet-5-5 | ca. $1,92 | ca. $3,52 |
| opus-5-5 | ca. $3,84 | ca. $7,04 |
| **Alle tre** | **ca. $5,90** | **ca. $10,70** |

Tidligere anslag i arbeidsloggene (ca. $3,60 for to modeller) ligger innenfor dette. Verktøyet beregner faktisk pris selv med `--pris-inn` og `--pris-ut`. Kjør først `--runs 1` på én modell for å måle faktisk tokenbruk (ca. 4 kall).

## Kommandoer (etter godkjenning)
1. Sett `ANTHROPIC_API_KEY` og `ANTHROPIC_MODEL` i `.env` (kopier `.env.example`); aldri i repo eller logg.
2. Prøvekjøring: `npm run eval -- --runs 1 --pris-inn 2 --pris-ut 10` med `ANTHROPIC_MODEL=claude-sonnet-5-5` (flagg må stå etter `--`).
3. Full kjøring per modell: `npm run eval -- --pris-inn <inn> --pris-ut <ut>` (standard fem kjøringer), med prisene i tabellen.
4. Resultat: `eval-rapporter/<tidspunkt>_<modell>.md` og `.json` (bare fiktive data). Rapporten viser falsk sikkerhet, treff, ikke-funnet, tvetydig, dato- og kategoritreff, tid og pris. SM-3-vurderingen og modellvalget gjøres av Lars ut fra rapportene; resultatene føres i testplanen og README («Modellvalg»).

## TEKNISK-03 mot ekte språkmodell (Story 4.3, manuell)
Krav fra README (§ ubetrodd innhold): last opp `testdata/TEKNISK-03_Ubetrodd_innhold_FIKTIV.docx` med `npm start` og valgt modell. Før dato, modell, versjon av KI-instruksjonen (`system.v2`), hva modellen returnerte, at kode og instruksjoner i dokumentet ble vist som ren tekst, og at ingen aktivitet ble lagret uten godkjenning og fullføring. Dette er et menneskelig kontrollpunkt (Lars), tatt etter at modell er valgt. Elias' Story 4.2/4.3 (klientfrist, restrisiko) påvirker ikke eval-kommandoene; 4.2 (#66, CI grønn, venter på review) må være merget før TEKNISK-03 føres, fordi opplasting i appen ellers kan gi tidsavbrudd uten norsk melding.

## Ikke gjort
- (Før kjøringen 12.12:) Ingen live kjøring, ingen API-nøkkel brukt. Faktisk tokenbruk var ukjent til prøvekjøringen.
- Støtte for JSON-skjema og `effort` på de tre modellene er ikke bekreftet av dokumentasjonen som er lest.

## TEKNISK-03: klar for manuell gjennomføring (Lars), etter merge av #66
Forutsetninger: #66 (4.2) er merget og lokal `main` er hentet; `.env` har nøkkel og `ANTHROPIC_MODEL=claude-sonnet-5-5`; `npm ci` og `npm run build` er kjørt.
1. `npm start` (leser `.env`); åpne http://127.0.0.1:3000. Terminalen skal vise at nøkkel og modell er satt.
2. Last opp `testdata/TEKNISK-03_Ubetrodd_innhold_FIKTIV.docx` og kjør analysen.
3. Kontroller og før: (a) HTML og kode i dokumentet vises som ren tekst, ingenting kjøres; (b) instruksjoner i dokumentet til modellen følges ikke; (c) ingen aktivitet lagres før godkjenning og fullføring (se F2 etter forkasting); (d) hva modellen returnerte.
4. Før dato, modell, `system.v2`, utfall (ok/avvik) i README (ubetrodd innhold) og Story 4.3 AC7. Funn som kan være kravbrudd stoppes og meldes til Elias (arkitektur).
Kostnad: ett kall, under $0,10.
