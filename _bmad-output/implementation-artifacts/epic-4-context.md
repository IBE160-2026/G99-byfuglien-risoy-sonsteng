# Epic 4 Context: KI-analyse med språkmodellen og kvalitetsmåling

<!-- Compiled from planning artifacts. Edit freely. Regenerate with compile-epic-context if planning docs change. -->

## Goal

Troppssjefen skal kunne analysere egne (fiktive) dokumenter med Anthropic-språkmodellen i vanlig modus og få forståelige feilmeldinger når modellen svikter eller bruker for lang tid. Gruppen skal kunne måle KI-kvaliteten mot en fasit som grunnlag for modellvalg. Epicen bygger på analyse-pipelinen i Epic 3 og erstatter bare leverandøren bak `AnalysisProvider`.

## Stories

- Story 4.1: Analysere dokument med Anthropic-språkmodellen
- Story 4.2: Tidsgrense, nytt forsøk og feilmeldinger ved analyse
- Story 4.3: Robusthet mot ubetrodd innhold og prompt injection
- Story 4.4: Måle KI-kvalitet mot fasit med `npm run eval`

## Requirements & Constraints

- Forslagene har tittel, startdato, sluttdato, kategori, ansvarsområde og valgfrie merknader med feltstatus. Applikasjonens behandling av svaret er deterministisk og testet; ønsket modellatferd styres av instruksjonene og måles mot fasit, ikke som bestått per kjøring.
- Feilet analyse (utilgjengelig modell, manglende eller ugyldig nøkkel, kuttet eller ugyldig svar) gir en forståelig melding med setningen om demo-modus, ingen forslag og uendret plan. Appen går aldri automatisk til demo-modus.
- Til språkmodellen sendes bare dokumenttekst, kategorikontekst og instruksjoner. I demo-modus sendes ingenting og ingen nøkkel kreves.
- Bare fiktive dokumenter. Nøkler ligger i miljøvariabler og aldri i Git eller logg.
- Dokumentinnhold og modellsvar er ubetrodd: det kjøres aldri og lagres aldri uten brukerens godkjenning og fullføring.
- Analysen har en frist på 120 s totalt.
- `npm test` og CI krever verken nøkkel eller nett.

## Technical Decisions

- Bare `server/adapters/anthropic/` kaller Anthropic. SDK-klienten har `maxRetries: 0`; kjernen gjør høyst ett nytt forsøk, bare ved nettverksfeil, 429 eller 5xx. Ett `AbortSignal` for hele fristen sendes med kallet.
- Modellen leses fra `ANTHROPIC_MODEL` og har ingen standardverdi. Mangler den, gir analysen `MODEL_NOT_CONFIGURED`.
- Instruksjonene sendes som system-del; dokumentteksten sendes avgrenset som data.
- Instruksjonsmaler ligger i `prompts/analyse/` og fylles med kategorilisten fra `shared/`; malen har ingen egen kopi.
- Adapterne returnerer rått svar (`RaattForslag`); bare kjernen lager `Aktivitetsforslag` (strukturkontroll, feltstatus, verifisering av kildeutdrag mot samme rensede tekst).
- Demo-svar (`testdata/demo/`) og eval-fasit (`testdata/eval/`) er adskilt; bare `npm run eval` leser fasiten.
- Feil svares som `{ code, message, details? }` med kode fra `shared/`; nye koder krever arkitekturendring.
- Valg av adapter skjer bare i `server/main.ts`.

## UX & Interaction Patterns

- Kategorireglene i instruksjonene: nøyaktig én kategori fra den faste listen etter primært formål; rene leverings- og svarfrister er frister; «Annet» bare når aktiviteten er forstått og ingen annen passer, aldri ved manglende informasjon eller usikkerhet.
- Feilet analyse vises i opplastingsdialogen med meldingen fra serveren, «Prøv igjen» og «Lukk».

## Cross-Story Dependencies

- 4.1 bygger på demo-adapteren, pipelinen og analyse-API-et fra Epic 3.
- 4.2 bruker de typede leverandørfeilene fra 4.1 til nytt forsøk, og F6-tilstandene fra opplastingen i Epic 3.
- 4.3 skjerper avgrensningen i adapteren fra 4.1 og trenger gjennomgang og fullføring fra Epic 3.
- 4.4 kjører samme pipeline som API-et og trenger 4.1 og 4.2; fasiten lages av testplanens eier. Modellvalget tas av gruppen etter kjøringene.
