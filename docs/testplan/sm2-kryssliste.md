# SM-2: kryssliste krav → story → verifikasjon

Testplanen avsnitt 8. Generert 2026-12-08 fra `epics.md`, `sprint-status.yaml` og testfilene på `main` (`acc188b`). Sluttføres 13.–15.12.

**Les slik:**
- **Stories** er hentet fra «Krav:»-linjen i hver story, med status fra `sprint-status.yaml`.
- **Tester som nevner kravet** er et søk etter krav-id-en i `tests/`. Det er en pekepinn, ikke bevis for at kravet er dekket, og en tom celle betyr ikke at kravet er utestet.
- **Resultat** fylles ut av et gruppemedlem når verifikasjonen er gjort. Tomt felt betyr ikke verifisert.

| Krav | Kort beskrivelse | Stories (status) | Tester som nevner kravet | Manuell kontroll | Resultat, dato, hvem |
| --- | --- | --- | --- | --- | --- |
| FR-1 | Brukeren kan opprette en aktivitet med tittel, startdato, sluttdato, kategori (fra kategorilisten), ansvars… | 1.2 (done), 1.5 (review) | `server/activities.test.ts` |  | |
| FR-2 | Lagring og godkjenning blokkeres når et obligatorisk felt er manglende eller ugyldig, når datoregelen bryte… | 1.2 (done), 1.5 (review), 1.6 (review), 2.5 (review), 3.5 (backlog) | `shared/valider.test.ts` |  | |
| FR-3 | Brukeren kan åpne en aktivitet fra årsvisningen (via sammenfatning/månedsvisning) og månedsvisningen og se … | 2.4 (review) |  |  | |
| FR-4 | Brukeren kan endre alle felt og lagre | 2.5 (review) | `server/activities-put.test.ts` |  | |
| FR-5 | Brukeren kan slette en aktivitet etter bekreftelse | 2.6 (review) | `server/activities.test.ts` |  | |
| FR-6 | Valgfrie merknader over flere avsnitt med romslig tegngrense (5 000 kodepunkter, AD-12) | 1.2 (done), 1.5 (review), 1.6 (review), 2.4 (review), 2.5 (review), 3.5 (backlog) | `shared/valider.test.ts` |  | |
| FR-7 | Alle aktiviteter lagres lokalt og er tilgjengelige etter omstart av nettleser og app | 1.2 (done), 1.5 (review), 3.6 (backlog), 3.7a (done) | `server/activities.test.ts` |  | |
| FR-8 | Årsvisningen er et sirkulært, interaktivt årshjul med 12 måneder for valgt kalenderår | 1.3 (review), 1.5 (review), 2.5 (review), 2.6 (review), 3.7b (backlog) | `client/aktiviteterPerManed.test.ts` |  | |
| FR-9 | Inneværende kalenderår vises ved oppstart | 1.3 (review), 3.7b (backlog) |  |  | |
| FR-10 | Zoom fra årsvisning til månedsvisning og tilbake | 2.1 (review), 2.2 (in-progress) |  |  | |
| FR-11 | En flerdagsaktivitet vises i alle måneder og uker den berører, også over årsskiftet, men lagres som én akti… | 1.3 (review), 2.2 (in-progress), 2.5 (review), 2.6 (review) | `client/App.test.tsx`, `client/aktiviteterPerManed.test.ts` |  | |
| FR-12 | Hver kategori har en fast visuell identitet (bokstavkode) som er lik i årsvisning og månedsvisning, ikke en… | 1.4 (backlog), 2.2 (in-progress), 2.3 (in-progress), 2.4 (review) |  |  | |
| FR-13 | Årsvisningen er lesbar med mange aktiviteter i én måned (akseptansescenario | 1.4 (backlog), 2.2 (in-progress), 2.3 (in-progress) | `client/App.test.tsx`, `client/beregnManedsrutenett.test.ts` | Sjekklisten V-01–V-04 | |
| FR-14 | Tom årsvisning eller månedsvisning viser tydelig at ingen aktiviteter er lagt inn | 1.3 (review), 2.1 (review) |  |  | |
| FR-15 | Ett dokument om gangen, .docx eller tekstbasert PDF | 3.3a (done), 3.3b (backlog), 3.6 (backlog), 3.8 (backlog) |  |  | |
| FR-16 | Dokument og dokumenttekst brukes kun til analyse (inkl | 3.3a (done), 3.7b (backlog) | `server/analyse-ingen-skriving.test.ts`, `server/analyze-http.test.ts` |  | |
| FR-17 | Analysen gir aktivitetsforslag med alle felt og feltstatus | 3.2 (done), 4.1 (review), 4.4 (in-progress) | `server/analyze-anthropic.test.ts`, `server/anthropic-prompt.test.ts`, `server/forslag-kjede.test.ts` (+1) |  | |
| FR-18 | Demo-modus med forhåndsdefinerte forslag for støttede fiktive testdokumenter | 3.1 (done), 3.3a (done), 3.3b (backlog) | `server/analyze-demo-dokumenter.test.ts`, `server/analyze-http.test.ts`, `server/demo-adapter.test.ts` |  | |
| FR-19 | Finner analysen ingen aktiviteter, får brukeren tydelig melding, og planen er uendret | 3.2 (done), 3.3a (done), 3.3b (backlog) | `server/analyse.test.ts`, `server/analyze-anthropic.test.ts`, `server/analyze-demo-dokumenter.test.ts` (+7) |  | |
| FR-20 | Når språkmodellen er utilgjengelig, analysen feiler eller svaret er ugyldig | 3.3a (done), 3.3b (backlog), 4.1 (review), 4.2 (in-progress) | `server/analyse-frist.test.ts`, `server/analyze-anthropic.test.ts`, `server/analyze-frist.test.ts` (+2) |  | |
| FR-21 | Alle aktivitetsforslag vises med alle felt (datoer med årstall) og tydelig feltstatus | 3.4 (backlog) |  |  | |
| FR-22 | Alle felt i et forslag kan endres fram til fullføring, også etter godkjenning/avvisning | 3.5 (backlog) |  |  | |
| FR-23 | Hvert forslag godkjennes individuelt | 3.5 (backlog), 3.7a (done), 3.7b (backlog) |  |  | |
| FR-24 | Brukeren kan avvise et forslag | 3.5 (backlog), 3.7b (backlog), 3.8 (backlog) |  |  | |
| FR-25 | Ingen KI-generert aktivitet legges inn i planen uten eksplisitt godkjenning og fullføring | 3.7a (done), 3.7b (backlog), 4.3 (in-progress) | `server/review.test.ts`, `server/ubetrodd-innhold.test.ts` |  | |
| FR-26 | Fullføring blokkeres så lenge forslag er ubehandlet | 3.6 (backlog), 3.7a (done), 3.7b (backlog), 3.8 (backlog) | `server/review.test.ts` |  | |
| FR-27 | Kildeutdragene vises samtidig med forslagets felt | 3.2 (done), 3.4 (backlog) |  |  | |
| FR-28 | Hvert kildeutdrag verifiseres individuelt mot dokumentteksten etter normalisering av mellomrom og linjeskift | 3.2 (done), 3.4 (backlog), 4.3 (in-progress) | `server/analyze-anthropic.test.ts`, `server/forslag-kjede.test.ts`, `server/forslag.test.ts` (+2) |  | |
| FR-29 | Manglende eller ikke verifiserte kildeutdrag blokkerer ikke godkjenning | 3.4 (backlog), 3.5 (backlog), 3.7b (backlog), 3.8 (backlog) |  |  | |
| FR-30 | Demo-modus har kildeutdrag som finnes i testdokumentet, vist og verifisert på samme måte | 3.1 (done), 3.2 (done), 3.4 (backlog) | `server/analyze-demo-dokumenter.test.ts`, `server/forslag-kjede.test.ts` |  | |
| NFR-1 | Konsistent lagring | 1.2 (done), 1.5 (review), 2.5 (review), 2.6 (review), 3.7a (done), 3.7b (backlog) | `server/activities-put.test.ts`, `server/activities.test.ts`, `server/json-store.test.ts` (+1) |  | |
| NFR-2 | Robusthet ved feil | 1.2 (done), 3.3a (done), 4.1 (review), 4.2 (in-progress) | `server/analyse-ingen-skriving.test.ts`, `server/analyze-anthropic.test.ts`, `server/analyze-frist.test.ts` (+1) |  | |
| NFR-3 | Analysen henger ikke | 4.2 (in-progress), 4.4 (in-progress) | `server/analyse-frist.test.ts`, `server/analyze-frist.test.ts` |  | |
| NFR-4 | Forståelige meldinger | 1.2 (done), 1.3 (review), 1.5 (review), 1.6 (review), 2.5 (review), 2.6 (review), 3.3a (done), 3.3b (backlog), 3.5 (backlog), 3.7a (done), 3.7b (backlog), 4.2 (in-progress) | `server/activities.test.ts`, `shared/feilkoder.test.ts` |  | |
| NFR-5 | Synlig fremdrift under analyse | 3.3b (backlog) |  |  | |
| NFR-6 | Responsiv navigasjon (bytte år, zoom, månedsnavigasjon, åpne aktivitet) under 1 s | 1.3 (review), 2.1 (review), 2.4 (review) |  | Sjekklisten avsnitt 9 | |
| NFR-7 | Grunnleggende tilgjengelighet i kjerneflyten | 1.1 (done), 1.3 (review), 1.4 (backlog), 1.5 (review), 1.6 (review), 2.1 (review), 2.2 (in-progress), 2.3 (in-progress), 2.4 (review), 2.5 (review), 2.6 (review), 3.3b (backlog), 3.4 (backlog), 3.5 (backlog), 3.6 (backlog), 3.8 (backlog), 3.10 (backlog) |  | Sjekklisten (3.10) | |
| NFR-8 | PC og storskjerm/projektor | 1.1 (done), 3.9 (backlog), 3.10 (backlog) |  | Sjekklisten (3.10) | |
| NFR-9 | Ubetrodd innhold | 2.2 (in-progress), 2.3 (in-progress), 2.4 (review), 3.2 (done), 3.3a (done), 3.3b (backlog), 3.4 (backlog), 4.1 (review), 4.3 (in-progress) | `server/forslag.test.ts`, `server/klient-uten-html.test.ts`, `server/ubetrodd-innhold.test.ts` | Manuell kontroll mot ekte modell (4.3) | |
| NFR-10 | Automatiske tester uten API-nøkkel for | 1.2 (done), 2.1 (review), 2.2 (in-progress), 3.1 (done), 3.2 (done), 3.3a (done), 3.7a (done), 4.1 (review), 4.2 (in-progress), 4.3 (in-progress) |  |  | |
| C-1 | Kun fiktive dokumenter og testdata | 3.1 (done), 3.9 (backlog), 4.3 (in-progress), 4.4 (in-progress) | `server/demo-manifest.test.ts` | Gjennomgang av `testdata/` | |
| C-2 | Én ekstern språkmodell via API (Anthropic, AD-9) | 4.1 (review), 4.4 (in-progress) |  |  | |
| C-3 | Til språkmodellen sendes bare dokumenttekst, kategorikontekst og instruksjoner | 3.1 (done), 3.3a (done), 4.1 (review), 4.3 (in-progress) | `server/anthropic-adapter.test.ts`, `server/demo-adapter.test.ts`, `server/demo-skript.test.ts` (+1) |  | |
| C-4 | Hemmeligheter i miljøvariabler, aldri i Git | 1.1 (done), 3.9 (backlog), 4.1 (review), 4.4 (in-progress) |  | Historikkontroll i C-5-dokumentet | |
| C-5 | Kjørbar lokalt etter README uten gruppens nøkler | 3.1 (done), 3.9 (backlog) |  | `docs/etterproving/c5-demo-fra-ren-klone.md` | |
| C-6 | Lokal enkeltbrukerløsning uten innlogging | 1.1 (done) |  |  | |
| C-7 | Dokument, dokumenttekst og kildeutdrag lagres ikke | 3.3a (done), 3.7a (done), 3.7b (backlog) | `server/analyse-ingen-skriving.test.ts`, `server/analyze-http.test.ts` |  | |
| C-8 | Brukergrensesnitt på norsk bokmål | 1.1 (done) |  | Gjennomgang i SM-1 | |

## Statusvurdering 2026-12-11 (forslag, ikke gruppeverifisert)

Grunnlag: BMAD-status i `sprint-status.yaml` på `main` 2026-12-11 og krav-id-søk i `tests/` (pekepinn, ikke bevis). Rutenettet erstatter ikke «Resultat»-kolonnen over, som fylles ut av et gruppemedlem.

- **Verifisert (automatisk):** alle tilknyttede stories er done og automatiske tester nevner kravet. Menneskelige sluttkontroller (SM-1, SM-4, C-5, formell NFR-6) gjenstår der de er påkrevd.
- **Delvis:** minst én story er ikke done, eller kravet har en manuell kontroll som ikke er ført.
- **Avventer:** minst én tilknyttet story er ikke bygget (backlog).

| Krav | Vurdering | Grunnlag og det som gjenstår |
| --- | --- | --- |
| FR-1 | Verifisert (automatisk) | Alle stories done og tester nevner kravet |
| FR-2 | Delvis | Story ikke done: 3.5 (review) |
| FR-3 | Delvis | Story ikke done: 2.4 (review); ingen automatisk test funnet ved søk |
| FR-4 | Verifisert (automatisk) | Alle stories done og tester nevner kravet |
| FR-5 | Delvis | Story ikke done: 2.6 (review) |
| FR-6 | Delvis | Story ikke done: 2.4 (review), 3.5 (review) |
| FR-7 | Delvis | Story ikke done: 3.6 (review) |
| FR-8 | Avventer | Story ikke bygget på main: 3.7b |
| FR-9 | Avventer | Story ikke bygget på main: 3.7b |
| FR-10 | Delvis | Story ikke done: 2.1 (review), 2.2 (in-progress); ingen automatisk test funnet ved søk |
| FR-11 | Delvis | Story ikke done: 1.3 (review), 2.2 (in-progress), 2.6 (review) |
| FR-12 | Delvis | Story ikke done: 1.4 (in-progress), 2.2 (in-progress), 2.3 (in-progress), 2.4 (review); ingen automatisk test funnet ved søk |
| FR-13 | Delvis | Story ikke done: 1.4 (in-progress), 2.2 (in-progress), 2.3 (in-progress) |
| FR-14 | Delvis | Story ikke done: 1.3 (review), 2.1 (review); ingen automatisk test funnet ved søk |
| FR-15 | Avventer | Story ikke bygget på main: 3.8 |
| FR-16 | Avventer | Story ikke bygget på main: 3.7b |
| FR-17 | Delvis | Story ikke done: 4.1 (review), 4.4 (in-progress) |
| FR-18 | Delvis | Story ikke done: 3.3b (review) |
| FR-19 | Delvis | Story ikke done: 3.3b (review) |
| FR-20 | Delvis | Story ikke done: 3.3b (review), 4.1 (review), 4.2 (in-progress) |
| FR-21 | Delvis | Story ikke done: 3.4 (review); ingen automatisk test funnet ved søk |
| FR-22 | Delvis | Story ikke done: 3.5 (review); ingen automatisk test funnet ved søk |
| FR-23 | Avventer | Story ikke bygget på main: 3.7b |
| FR-24 | Avventer | Story ikke bygget på main: 3.7b, 3.8 |
| FR-25 | Avventer | Story ikke bygget på main: 3.7b |
| FR-26 | Avventer | Story ikke bygget på main: 3.7b, 3.8 |
| FR-27 | Delvis | Story ikke done: 3.4 (review); ingen automatisk test funnet ved søk |
| FR-28 | Delvis | Story ikke done: 3.4 (review), 4.3 (in-progress) |
| FR-29 | Avventer | Story ikke bygget på main: 3.7b, 3.8 |
| FR-30 | Delvis | Story ikke done: 3.4 (review) |
| NFR-1 | Avventer | Story ikke bygget på main: 3.7b |
| NFR-2 | Delvis | Story ikke done: 4.1 (review), 4.2 (in-progress) |
| NFR-3 | Delvis | Story ikke done: 4.2 (in-progress), 4.4 (in-progress) |
| NFR-4 | Avventer | Story ikke bygget på main: 3.7b |
| NFR-5 | Delvis | Story ikke done: 3.3b (review); ingen automatisk test funnet ved søk |
| NFR-6 | Delvis | Story ikke done: 1.3 (review), 2.1 (review), 2.4 (review); ingen automatisk test funnet ved søk |
| NFR-7 | Avventer | Story ikke bygget på main: 3.8 |
| NFR-8 | Avventer | Story ikke bygget på main: 3.9 |
| NFR-9 | Delvis | Story ikke done: 2.2 (in-progress), 2.3 (in-progress), 2.4 (review), 3.3b (review), 3.4 (review), 4.1 (review), 4.3 (in-progress) |
| NFR-10 | Delvis | Story ikke done: 2.1 (review), 2.2 (in-progress), 4.1 (review), 4.2 (in-progress), 4.3 (in-progress); ingen automatisk test funnet ved søk |
| C-1 | Avventer | Story ikke bygget på main: 3.9 |
| C-2 | Delvis | Story ikke done: 4.1 (review), 4.4 (in-progress); ingen automatisk test funnet ved søk |
| C-3 | Delvis | Story ikke done: 4.1 (review), 4.3 (in-progress) |
| C-4 | Avventer | Story ikke bygget på main: 3.9 |
| C-5 | Avventer | Story ikke bygget på main: 3.9 |
| C-6 | Delvis | Alle stories done, men ingen test funnet ved søk på krav-id |
| C-7 | Avventer | Story ikke bygget på main: 3.7b |
| C-8 | Delvis | Automatiske tester finnes, men manuell kontroll er ikke ført: Gjennomgang i SM-1 |

Sammendrag: Verifisert (automatisk) 2, Delvis 29, Avventer 17 av 48 krav.

**Forhold rutenettet ikke fanger:** NFR-6 hviler på formell måling (automatisert metode godkjent, kjøres etter at samlet produkt er på `main`); NFR-7 og NFR-8 krever sjekklisten i 3.10; C-5 krever ekstern prøve; FR-12 og FR-13 henger på 1.4 (in-progress, projektorkontroll F9 ikke gjort); SM-1 og SM-4 er menneskelige tester som ikke er gjennomført.
