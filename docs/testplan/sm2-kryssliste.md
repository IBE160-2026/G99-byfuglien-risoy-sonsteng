# SM-2: kryssliste krav → story → verifikasjon

Testplanen avsnitt 8. Generert 2026-12-08 fra `epics.md`, `sprint-status.yaml` og testfilene på `main` (`acc188b`); regenerert 2026-12-11 mot `main` `f5231db` (storystatus: merget/åpen PR; testsøk på nytt). Sluttføres 13.–15.12.

**Les slik:**
- **Stories** er hentet fra «Krav:»-linjen i hver story, med merge-status fra `main` (tabellen under; `sprint-status.yaml` henger etter).
- **Tester som nevner kravet** er et søk etter krav-id-en i `tests/`. Det er en pekepinn, ikke bevis for at kravet er dekket, og en tom celle betyr ikke at kravet er utestet.
- **Resultat** fylles ut av et gruppemedlem når verifikasjonen er gjort. Tomt felt betyr ikke verifisert.

| Krav | Kort beskrivelse | Stories (status) | Tester som nevner kravet | Manuell kontroll | Resultat, dato, hvem |
| --- | --- | --- | --- | --- | --- |
| FR-1 | Brukeren kan opprette en aktivitet med tittel, startdato, sluttdato, kategori (fra kategorilisten), ansvars… | 1.2 (merget), 1.5 (merget) | `server/activities.test.ts` |  |  |
| FR-2 | Lagring og godkjenning blokkeres når et obligatorisk felt er manglende eller ugyldig, når datoregelen bryte… | 1.2 (merget), 1.5 (merget), 1.6 (merget), 2.5 (merget), 3.5 (merget) | `shared/valider.test.ts` |  |  |
| FR-3 | Brukeren kan åpne en aktivitet fra årsvisningen (via sammenfatning/månedsvisning) og månedsvisningen og se … | 2.4 (merget) |  |  |  |
| FR-4 | Brukeren kan endre alle felt og lagre | 2.5 (merget) | `server/activities-put.test.ts` |  |  |
| FR-5 | Brukeren kan slette en aktivitet etter bekreftelse | 2.6 (merget) | `server/activities.test.ts` |  |  |
| FR-6 | Valgfrie merknader over flere avsnitt med romslig tegngrense (5 000 kodepunkter, AD-12) | 1.2 (merget), 1.5 (merget), 1.6 (merget), 2.4 (merget), 2.5 (merget), 3.5 (merget) | `shared/valider.test.ts` |  |  |
| FR-7 | Alle aktiviteter lagres lokalt og er tilgjengelige etter omstart av nettleser og app | 1.2 (merget), 1.5 (merget), 3.6 (merget), 3.7a (merget) | `server/activities.test.ts` |  |  |
| FR-8 | Årsvisningen er et sirkulært, interaktivt årshjul med 12 måneder for valgt kalenderår | 1.3 (merget), 1.5 (merget), 2.5 (merget), 2.6 (merget), 3.7b (merget) | `client/aktiviteterPerManed.test.ts` |  |  |
| FR-9 | Inneværende kalenderår vises ved oppstart | 1.3 (merget), 3.7b (merget) |  |  |  |
| FR-10 | Zoom fra årsvisning til månedsvisning og tilbake | 2.1 (merget), 2.2 (merget) |  |  |  |
| FR-11 | En flerdagsaktivitet vises i alle måneder og uker den berører, også over årsskiftet, men lagres som én akti… | 1.3 (merget), 2.2 (merget), 2.5 (merget), 2.6 (merget) | `client/App.test.tsx`, `client/aktiviteterPerManed.test.ts` |  |  |
| FR-12 | Hver kategori har en fast visuell identitet (bokstavkode) som er lik i årsvisning og månedsvisning, ikke en… | 1.4 (merget), 2.2 (merget), 2.3 (merget), 2.4 (merget) |  |  |  |
| FR-13 | Årsvisningen er lesbar med mange aktiviteter i én måned (akseptansescenario | 1.4 (merget), 2.2 (merget), 2.3 (merget) | `client/App.test.tsx`, `client/beregnManedsrutenett.test.ts`, `client/planeksempler.ts` | Sjekklisten V-01–V-04 |  |
| FR-14 | Tom årsvisning eller månedsvisning viser tydelig at ingen aktiviteter er lagt inn | 1.3 (merget), 2.1 (merget) |  |  |  |
| FR-15 | Ett dokument om gangen, .docx eller tekstbasert PDF | 3.3a (merget), 3.3b (merget), 3.6 (merget), 3.8 (merget) |  |  |  |
| FR-16 | Dokument og dokumenttekst brukes kun til analyse (inkl | 3.3a (merget), 3.7b (merget) | `server/analyse-ingen-skriving.test.ts`, `server/analyze-http.test.ts` |  |  |
| FR-17 | Analysen gir aktivitetsforslag med alle felt og feltstatus | 3.2 (merget), 4.1 (merget), 4.4 (merget) | `server/analyze-anthropic.test.ts`, `server/anthropic-prompt.test.ts`, `server/forslag-kjede.test.ts`, `server/forslag.test.ts` |  |  |
| FR-18 | Demo-modus med forhåndsdefinerte forslag for støttede fiktive testdokumenter | 3.1 (merget), 3.3a (merget), 3.3b (merget) | `server/analyze-demo-dokumenter.test.ts`, `server/analyze-http.test.ts`, `server/demo-adapter.test.ts` |  |  |
| FR-19 | Finner analysen ingen aktiviteter, får brukeren tydelig melding, og planen er uendret | 3.2 (merget), 3.3a (merget), 3.3b (merget) | `server/analyse.test.ts`, `server/analyze-anthropic.test.ts`, `server/analyze-demo-dokumenter.test.ts`, `server/analyze-http.test.ts` (+6) |  |  |
| FR-20 | Når språkmodellen er utilgjengelig, analysen feiler eller svaret er ugyldig | 3.3a (merget), 3.3b (merget), 4.1 (merget), 4.2 (merget) | `server/analyse-frist.test.ts`, `server/analyze-anthropic.test.ts`, `server/analyze-frist.test.ts`, `server/anthropic-adapter.test.ts` (+1) |  |  |
| FR-21 | Alle aktivitetsforslag vises med alle felt (datoer med årstall) og tydelig feltstatus | 3.4 (merget) |  |  |  |
| FR-22 | Alle felt i et forslag kan endres fram til fullføring, også etter godkjenning/avvisning | 3.5 (merget) |  |  |  |
| FR-23 | Hvert forslag godkjennes individuelt | 3.5 (merget), 3.7a (merget), 3.7b (merget) |  |  |  |
| FR-24 | Brukeren kan avvise et forslag | 3.5 (merget), 3.7b (merget), 3.8 (merget) |  |  |  |
| FR-25 | Ingen KI-generert aktivitet legges inn i planen uten eksplisitt godkjenning og fullføring | 3.7a (merget), 3.7b (merget), 4.3 (merget) | `server/review.test.ts`, `server/ubetrodd-innhold.test.ts` |  |  |
| FR-26 | Fullføring blokkeres så lenge forslag er ubehandlet | 3.6 (merget), 3.7a (merget), 3.7b (merget), 3.8 (merget) | `server/review.test.ts` |  |  |
| FR-27 | Kildeutdragene vises samtidig med forslagets felt | 3.2 (merget), 3.4 (merget) |  |  |  |
| FR-28 | Hvert kildeutdrag verifiseres individuelt mot dokumentteksten etter normalisering av mellomrom og linjeskift | 3.2 (merget), 3.4 (merget), 4.3 (merget) | `server/analyze-anthropic.test.ts`, `server/forslag-kjede.test.ts`, `server/forslag.test.ts`, `server/manifest-kontroll.ts` (+2) |  |  |
| FR-29 | Manglende eller ikke verifiserte kildeutdrag blokkerer ikke godkjenning | 3.4 (merget), 3.5 (merget), 3.7b (merget), 3.8 (merget) |  |  |  |
| FR-30 | Demo-modus har kildeutdrag som finnes i testdokumentet, vist og verifisert på samme måte | 3.1 (merget), 3.2 (merget), 3.4 (merget) | `server/analyze-demo-dokumenter.test.ts`, `server/forslag-kjede.test.ts` |  |  |
| NFR-1 | Konsistent lagring | 1.2 (merget), 1.5 (merget), 2.5 (merget), 2.6 (merget), 3.7a (merget), 3.7b (merget) | `server/activities-put.test.ts`, `server/activities.test.ts`, `server/json-store.test.ts`, `server/review.test.ts` |  |  |
| NFR-2 | Robusthet ved feil | 1.2 (merget), 3.3a (merget), 4.1 (merget), 4.2 (merget) | `server/analyse-ingen-skriving.test.ts`, `server/analyze-anthropic.test.ts`, `server/analyze-frist.test.ts`, `server/analyze-http.test.ts` |  |  |
| NFR-3 | Analysen henger ikke | 4.2 (merget), 4.4 (merget) | `server/analyse-frist.test.ts`, `server/analyze-frist.test.ts` |  |  |
| NFR-4 | Forståelige meldinger | 1.2 (merget), 1.3 (merget), 1.5 (merget), 1.6 (merget), 2.5 (merget), 2.6 (merget), 3.3a (merget), 3.3b (merget), 3.5 (merget), 3.7a (merget), 3.7b (merget), 4.2 (merget) | `server/activities.test.ts`, `shared/feilkoder.test.ts` |  |  |
| NFR-5 | Synlig fremdrift under analyse | 3.3b (merget) |  |  |  |
| NFR-6 | Responsiv navigasjon (bytte år, zoom, månedsnavigasjon, åpne aktivitet) under 1 s | 1.3 (merget), 2.1 (merget), 2.4 (merget) | `server/nfr6-testdata.test.ts` | Sjekklisten avsnitt 9 |  |
| NFR-7 | Grunnleggende tilgjengelighet i kjerneflyten | 1.1 (merget), 1.3 (merget), 1.4 (merget), 1.5 (merget), 1.6 (merget), 2.1 (merget), 2.2 (merget), 2.3 (merget), 2.4 (merget), 2.5 (merget), 2.6 (merget), 3.3b (merget), 3.4 (merget), 3.5 (merget), 3.6 (merget), 3.8 (merget), 3.10 (PR åpen, ikke merget) | `client/AnalyseF6.test.tsx` | Sjekklisten (3.10) |  |
| NFR-8 | PC og storskjerm/projektor | 1.1 (merget), 3.9 (PR åpen, ikke merget), 3.10 (PR åpen, ikke merget) |  | Sjekklisten (3.10) |  |
| NFR-9 | Ubetrodd innhold | 2.2 (merget), 2.3 (merget), 2.4 (merget), 3.2 (merget), 3.3a (merget), 3.3b (merget), 3.4 (merget), 4.1 (merget), 4.3 (merget) | `client/AnalyseF6.test.tsx`, `server/forslag.test.ts`, `server/klient-uten-html.test.ts`, `server/ubetrodd-innhold.test.ts` | Manuell kontroll mot ekte modell (4.3) |  |
| NFR-10 | Automatiske tester uten API-nøkkel for | 1.2 (merget), 2.1 (merget), 2.2 (merget), 3.1 (merget), 3.2 (merget), 3.3a (merget), 3.7a (merget), 4.1 (merget), 4.2 (merget), 4.3 (merget) |  |  |  |
| C-1 | Kun fiktive dokumenter og testdata | 3.1 (merget), 3.9 (PR åpen, ikke merget), 4.3 (merget), 4.4 (merget) | `server/demo-manifest.test.ts`, `server/kontrolldokumenter.ts`, `server/manifest-kontroll.ts`, `server/merkekontroll.ts` | Gjennomgang av `testdata/` |  |
| C-2 | Én ekstern språkmodell via API (Anthropic, AD-9) | 4.1 (merget), 4.4 (merget) |  |  |  |
| C-3 | Til språkmodellen sendes bare dokumenttekst, kategorikontekst og instruksjoner | 3.1 (merget), 3.3a (merget), 4.1 (merget), 4.3 (merget) | `server/anthropic-adapter.test.ts`, `server/demo-adapter.test.ts`, `server/demo-skript.test.ts`, `server/ubetrodd-innhold.test.ts` |  |  |
| C-4 | Hemmeligheter i miljøvariabler, aldri i Git | 1.1 (merget), 3.9 (PR åpen, ikke merget), 4.1 (merget), 4.4 (merget) |  | Historikkontroll i C-5-dokumentet |  |
| C-5 | Kjørbar lokalt etter README uten gruppens nøkler | 3.1 (merget), 3.9 (PR åpen, ikke merget) |  | `docs/etterproving/c5-demo-fra-ren-klone.md` |  |
| C-6 | Lokal enkeltbrukerløsning uten innlogging | 1.1 (merget) |  |  |  |
| C-7 | Dokument, dokumenttekst og kildeutdrag lagres ikke | 3.3a (merget), 3.7a (merget), 3.7b (merget) | `server/analyse-ingen-skriving.test.ts`, `server/analyze-http.test.ts` |  |  |
| C-8 | Brukergrensesnitt på norsk bokmål | 1.1 (merget) |  | Gjennomgang i SM-1 |  |

## Statusvurdering 2026-12-11, regenerert mot `main` `f5231db` (forslag, ikke gruppeverifisert)

Grunnlag: hvilke stories som er merget på `main` (alle unntatt 3.9 og 3.10, som har åpne PR-er) og krav-id-søk i `tests/` (pekepinn, ikke bevis). BMAD-statusen i `sprint-status.yaml` henger etter (flere merget stories står som review/backlog fordi statusen settes av workflowene); den er ikke brukt som grunnlag her, og «merget» er ikke det samme som formelt ferdig (`done`). Rutenettet erstatter ikke «Resultat»-kolonnen over, som fylles ut av et gruppemedlem.

- **Verifisert (automatisk):** alle tilknyttede stories er merget og automatiske tester nevner kravet. Menneskelige sluttkontroller (SM-1, SM-4, C-5, formell NFR-6) gjenstår der de er påkrevd.
- **Delvis:** minst én story mangler automatisk test på krav-id, eller kravet har en manuell kontroll som ikke er ført.
- **Avventer:** minst én tilknyttet story er ikke merget (3.9, 3.10).

| Krav | Vurdering | Grunnlag og det som gjenstår |
| --- | --- | --- |
| FR-1 | Verifisert (automatisk) | Alle stories merget og tester nevner kravet |
| FR-2 | Verifisert (automatisk) | Alle stories merget og tester nevner kravet |
| FR-3 | Delvis | Alle stories merget; ingen test nevner krav-id. Kandidattester etter filnavn (innhold ikke kontrollert linje for linje mot kravteksten): tests/client/Aktivitetsdetaljer.test.tsx, useApenAktivitet.test.tsx. Avklares ved kravgjennomgang |
| FR-4 | Verifisert (automatisk) | Alle stories merget og tester nevner kravet |
| FR-5 | Verifisert (automatisk) | Alle stories merget og tester nevner kravet |
| FR-6 | Verifisert (automatisk) | Alle stories merget og tester nevner kravet |
| FR-7 | Verifisert (automatisk) | Alle stories merget og tester nevner kravet |
| FR-8 | Verifisert (automatisk) | Alle stories merget og tester nevner kravet |
| FR-9 | Delvis | Alle stories merget; ingen test nevner krav-id. Kandidattester etter filnavn (innhold ikke kontrollert linje for linje mot kravteksten): Arvelger.test.tsx, aktiviteterPerManed.test.ts. Avklares ved kravgjennomgang |
| FR-10 | Delvis | Alle stories merget; ingen test nevner krav-id. Kandidattester etter filnavn (innhold ikke kontrollert linje for linje mot kravteksten): Manedsvisning.test.tsx, Manedsnavigasjon.test.tsx, Manedsrutenett.test.tsx. Avklares ved kravgjennomgang |
| FR-11 | Verifisert (automatisk) | Alle stories merget og tester nevner kravet |
| FR-12 | Delvis | Alle stories merget; ingen automatisk test funnet ved søk på krav-id |
| FR-13 | Delvis | Alle stories merget og tester nevner kravet; manuell kontroll ikke ført: Sjekklisten V-01–V-04 |
| FR-14 | Delvis | Alle stories merget; ingen automatisk test funnet ved søk på krav-id |
| FR-15 | Delvis | Alle stories merget; ingen automatisk test funnet ved søk på krav-id |
| FR-16 | Verifisert (automatisk) | Alle stories merget og tester nevner kravet |
| FR-17 | Verifisert (automatisk); kvalitet mot fasit evaluert og faglig vurdert 12.12 | Alle stories merget og tester nevner kravet. Eval mot fasit v0.3 gjennomført (Sonnet 5.5: 266 av 325 funnede forslag med høyst én feltendring, 82 %; se SM-3 under). **Faglig vurdering godkjent av Lars 12.12; uavhengig kontroll av #69 (Elias) gjenstår.** |
| FR-18 | Verifisert (automatisk) | Alle stories merget og tester nevner kravet |
| FR-19 | Verifisert (automatisk) | Alle stories merget og tester nevner kravet |
| FR-20 | Verifisert (automatisk) | Alle stories merget og tester nevner kravet |
| FR-21 | Delvis | Alle stories merget; ingen test nevner krav-id. Kandidattester etter filnavn (innhold ikke kontrollert linje for linje mot kravteksten): Gjennomgang.test.tsx, feltvisning.test.ts. Avklares ved kravgjennomgang |
| FR-22 | Delvis | Alle stories merget; ingen test nevner krav-id. Kandidattester etter filnavn (innhold ikke kontrollert linje for linje mot kravteksten): Gjennomgang.test.tsx, RedigerAktivitet.test.tsx. Avklares ved kravgjennomgang |
| FR-23 | Delvis | Alle stories merget; ingen test nevner krav-id. Kandidattester etter filnavn (innhold ikke kontrollert linje for linje mot kravteksten): Gjennomgang.test.tsx, FullforingIApp.test.tsx. Avklares ved kravgjennomgang |
| FR-24 | Delvis | Alle stories merget; ingen test nevner krav-id. Kandidattester etter filnavn (innhold ikke kontrollert linje for linje mot kravteksten): Gjennomgang.test.tsx, ForkastGjennomgang.test.tsx. Avklares ved kravgjennomgang |
| FR-25 | Verifisert (automatisk) | Alle stories merget og tester nevner kravet |
| FR-26 | Verifisert (automatisk) | Alle stories merget og tester nevner kravet |
| FR-27 | Delvis | Alle stories merget; ingen test nevner krav-id. Kandidattester etter filnavn (innhold ikke kontrollert linje for linje mot kravteksten): Gjennomgang.test.tsx, feltvisning.test.ts. Avklares ved kravgjennomgang |
| FR-28 | Verifisert (automatisk) | Alle stories merget og tester nevner kravet |
| FR-29 | Delvis | Alle stories merget; ingen test nevner krav-id. Kandidattester etter filnavn (innhold ikke kontrollert linje for linje mot kravteksten): Gjennomgang.test.tsx, FullforingIApp.test.tsx. Avklares ved kravgjennomgang |
| FR-30 | Verifisert (automatisk) | Alle stories merget og tester nevner kravet |
| NFR-1 | Verifisert (automatisk) | Alle stories merget og tester nevner kravet |
| NFR-2 | Verifisert (automatisk) | Alle stories merget og tester nevner kravet |
| NFR-3 | Verifisert (automatisk) | Alle stories merget og tester nevner kravet |
| NFR-4 | Verifisert (automatisk) | Alle stories merget og tester nevner kravet |
| NFR-5 | Delvis | Alle stories merget; ingen automatisk test funnet ved søk på krav-id |
| NFR-6 | Delvis | 30 formelle automatiske målinger kjørt 11.12.2026 (Edge 158, Chrome 159, 300 aktiviteter): høyeste 88,6 ms, alle under 1 s (#62; metode vedtatt av Lars, testplan §3.2). **Resultat og begrensninger kontrollert og godkjent av Lars 12.12.2026; Elias har godkjent #62** (ikke merget; venter på KI-loggkontroll). Ført i sjekklisten avsnitt 9 (#31). Gjenstår: merge; Story 4.2 (klientfrist) berører ikke målt flyt, rekjøres bare hvis diffen rører delt `App`-tilstand |
| NFR-7 | Delvis | Tastatur og fokus: menneskelig kontroll i Edge og Chrome (F1–F8, ingen avvik, Lars 11.12); kontrast og klikkmål målt automatisk med axe-core i Edge og Chrome (0 brudd, 0 mål under 44 px, godkjent av Lars som metode); gråtoner og skalering kontrollert av Lars. Narrator: delvis (F3-10 avvik **FU-01**, kjent og dokumentert avvik i v1; **FU-02** forsinket opplesing, begrensning). Sjekkliste i #31 (åpen PR, venter på review av Elias) |
| NFR-8 | Delvis, avventer merge av 3.9 og 3.10 | Edge og Chrome: tastaturgjennomgang og automatiske målinger ført i 3.10 (#31, 11.12). Firefox: automatisk stikkprøve S-01–S-06 (agentprøve, Firefox 159.0). **Safari: ikke gjennomført, Mac ikke tilgjengelig (begrensning, Lars 11.12.2026).** Projektor/storskjerm: ikke gjennomført, utelatt som supplerende (Story 3.10 krever føring som «ikke gjennomført med begrunnelse»). Story ikke merget: 3.9, 3.10 (åpen PR) |
| NFR-9 | Delvis | Alle stories merget og tester nevner kravet; manuell kontroll mot ekte modell (TEKNISK-03) er klargjort (modell valgt 12.12, Sonnet 5.5) og venter på merge av #66 og Lars' gjennomføring, se `docs/testplan/live-eval-og-teknisk-03-klargjoring.md` (#69) |
| NFR-10 | Delvis | Alle stories merget; ingen automatisk test funnet ved søk på krav-id |
| C-1 | Delvis | Bare fiktive dokumenter i `testdata/` (merget). README og C-5-dokumentasjon i #30 (åpen PR) |
| C-2 | Delvis | Alle stories merget; ingen automatisk test funnet ved søk på krav-id. Modell valgt av gruppen 12.12: `claude-sonnet-5-5` (meddelt av Lars, muntlig avklart; ikke skriftlig bekreftet av Elias og Sebastian) |
| C-3 | Verifisert (automatisk) | Alle stories merget og tester nevner kravet |
| C-4 | Delvis | `.env` er git-ignorert og `.env.example` uten verdier (merget); ingen nøkkel i repo. Ren-klone-bekreftelsen ligger i #30 (åpen PR) |
| C-5 | Delvis | Intern prøve fra ren klone bestått 11.12.2026 (Lars, Edge 158, Node 24.19.0; dokumentert i #30). **Ekstern C-5 gjenstår** (skjema finnes) og er et separat resultat; #30 er ikke merget |
| C-6 | Delvis | Alle stories merget; ingen automatisk test funnet ved søk på krav-id |
| C-7 | Verifisert (automatisk) | Alle stories merget og tester nevner kravet |
| C-8 | Delvis | Alle stories merget; ingen automatisk test funnet ved søk på krav-id; manuell kontroll ikke ført: Gjennomgang i SM-1 |

Sammendrag (oppdatert 12.12.2026): Verifisert (automatisk) 23, Delvis 25, Avventer 0 av 48 krav.

**Forhold rutenettet ikke fanger:** NFR-6 hviler på formell måling (automatisert metode godkjent, kjøres etter at samlet produkt er på `main`); NFR-7 og NFR-8 krever sjekklisten i 3.10; C-5 krever ekstern prøve; FR-12 og FR-13 henger på 1.4 (merget; projektorkontroll F9 ikke gjort); SM-1 og SM-4 er menneskelige tester som ikke er gjennomført.

## SM-3: KI-uttrekk mot fasit (12.12.2026)

**Gjennomført evaluering (dokumentert):** `npm run eval` mot fasit v0.3 (TEST-01–04), Sonnet 5.5 og Haiku 5.5, fem kjøringer per dokument = 40 formelle kall, alle vellykkede; to separate prøvekjøringer teller ikke. Rapporter og beregninger: `docs/testplan/eval-2026-12-12/` og `docs/testplan/sm3-vurderingsgrunnlag-2026-12-12.md` (#69). Sonnet: ingen feilaktige forslag, falsk sikkerhet 0 på TEST-01–03 og 1 på TEST-04, 82 % av funnede forslag med høyst én feltendring (58 % regnet mot hele fasiten).

**Faglig vurdering godkjent av Lars 12.12.2026:** hypotesen støttes (82 % av identifiserte forslag med høyst én nødvendig feltendring). Vesentlige begrensninger som skal dokumenteres: 58,5 % mot hele fasiten og 71,4 % identifiserte aktiviteter; brukeren må kontrollere både forslagene og originaldokumentet. Modellvalget `claude-sonnet-5-5` er endelig muntlig godkjent av gruppen (ikke skriftlig bekreftet av Elias og Sebastian).

**Gjenstår:** uavhengig kontroll av #69 (Elias), KI-loggkontroll for #69, og at vurderingen og begrensningene føres i README (gjort i #69). SM-3 er **evaluert og faglig vurdert/godkjent av testplaneier**, men ikke uavhengig kontrollert.

SM-2 12.12.2026 (selvstendig gjennomgang): statusene over er uendret utover SM-3-, NFR-6- og modellvalg-oppdateringene. Rader merket «ingen test nevner krav-id» skyldes at søket gjelder krav-id i testtekst, ikke at tester mangler; de er ikke gjennomgått testfil for testfil og er ikke oppgradert til verifisert uten bevis.
