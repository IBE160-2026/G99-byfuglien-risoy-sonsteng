---
status: godkjent som beslutningsgrunnlag 2026-12-01 (ikke endelig vedtatt testmetodikk)
versjon: 2.1 (revidert etter ChatGPT-kontroll og avsluttende presiseringer 2026-12-01)
owner: Lars Tellef Risøy
created: '2026-12-01'
gjelder: møte Lars–Elias ons 2.12 (testplanparametere og eval-fasit)
binds: [OQ-10, NFR-6, SM-3, Story 4.4]
---

# Beslutningsgrunnlag – møte 2.12 om testparametere og eval-fasit

> Godkjent av Lars 2026-12-01 (med ChatGPT som kontrollagent) som beslutningsgrunnlag til møtet, ikke som endelig vedtatt testmetodikk. Ingenting her er vedtatt. Når møtet har avgjort punktene, føres resultatet inn i `docs/testplan/testplan.md` (avsnitt 3 og 7) og [FORSLAG]-merkene fjernes der. Dokumentet innfører ingen nye krav, ingen obligatoriske terskler og ingen prosentgrenser (PRD §9.2). Alt som står som anbefaling er et forslag til Lars og Elias.

## 0. Hva som allerede er bestemt

| Kilde | Fastsatt |
|---|---|
| PRD NFR-6 | Foreløpig ytelsesmål under 1 s for bytte av år, zoom, månedsnavigasjon og åpning av aktivitet; testmengde og kriterier fastsettes i testplanen |
| PRD SM-3 | 3–4 fiktive dokumenter med fasit, hvert analysert flere ganger; ingen prosentgrense; vurdering av feil, variasjon, begrensninger og kontrollarbeid |
| Story 4.4 | Hva rapporten skal vise, `--runs` med foreløpig standard 3, fasit i `testdata/eval/` laget av Lars i formatet storyen definerer, priser oppgis ved kjøring |
| AD-11, AD-16 | Eval-fasiten er adskilt fra demo-svarene, leses bare av `npm run eval` og følger ikke nødvendigvis råskjemaet |
| Arkitekturen (Deferred) | Modellen velges etter `npm run eval`: kvalitet mot fasit, tregeste kjøring godt under 120 s, kostnad per analyse |
| Arkitekturens memlogg (OQ-8) | Fristen på 120 s revurderes hvis tregeste kjøring passerer ca. 60–70 % av grensen, altså ca. 72–84 s (gjengitt i `sprint-plan.md` og i de tekniske notatene til Story 4.4 i `epics.md`) |
| Testplan v1 | Minst 2 kandidatmodeller; NFR-6 måles manuelt i Edge og Chrome |

**Avgjøres i møtet:** testmengden og målemetoden for NFR-6, `--runs`, kandidatmodeller, formatet på eval-fasiten og telleregler. Avsnitt 7 samler spørsmålene.

## 1. NFR-6: testmengde og måling (forslag)

**Testmengde:** behold 300 aktiviteter fordelt på 2025–2027, og legg til belastningstilfellene under.

- Tyngden i 2026 (ca. 150 aktiviteter), så ett kalenderår er tyngre enn det en tropp normalt har.
- Mars 2026 med 20 aktiviteter fordelt som i Story 1.4 (akseptansescenarioet i FR-13).
- Én dag med minst 8 aktiviteter (dagsoversikten i Story 2.3).
- Flerdagsaktiviteter over månedsskifte og over årsskiftet 2026/2027.
- Alle ni kategoriene, og noen merknader nær 5 000 tegn (åpning av en aktivitet med lang tekst).

**Begrunnelse:** NFR-6 handler om at årshjulet skal kunne brukes i et møte (UJ-3). Testen skal derfor ligge over et realistisk år.

> **Antakelse Lars må vurdere:** at en tropp normalt har omtrent 80–150 aktiviteter i året. Tallet har ingen kilde i prosjektet og er skrevet av KI; Lars vurderer det ut fra egen domenekunnskap. Er det for høyt eller for lavt, justeres fordelingen over, men 300 totalt og belastningstilfellene kan stå.

**Hva som måles:** tiden **fra brukerhandlingen til visningen er ferdig oppdatert**. Måling starter ved selve handlingen (klikk eller tastetrykk) og slutter når målvisningen er fullstendig tegnet med riktig innhold, altså siste malte ramme som viser det nye innholdet. At hendelsen er behandlet, eller at en første ramme vises, er ikke nok.

**Fem navigasjonstyper:**

1. bytte kalenderår
2. zoom fra årsvisning til månedsvisning
3. zoom fra månedsvisning tilbake til årsvisning
4. neste og forrige måned, også over årsskiftet
5. åpne en aktivitet (detaljer)

**Fremgangsmåte (forslag):** ytelsesfanen i utviklerverktøyene i Edge og Chrome. Start opptak, utfør handlingen, stopp, og les tiden fra inndatahendelsen til siste ramme med det nye innholdet. Alle målinger føres i sjekklisten (Story 3.10), også den første etter sidelasting; ingen forkastes.

| Parameter | Forslag |
|---|---|
| Antall målinger | 3 per navigasjonstype per nettleser, altså 5 × 3 × 2 = 30 |
| Ytelsesmål | Hver måling under 1 s (PRD NFR-6, foreløpig mål); høyeste verdi per type rapporteres, ikke gjennomsnittet |
| Dokumentasjon | PC-modell, nettleserversjon og dato |
| Valgfritt | Én ekstra kjøring med CPU-struping ×4 som robusthetssjekk; ikke et krav |

**Testdata:** en deterministisk generator lager `testdata/ytelse/FIKTIV-plan-300.json`. Appen startes mot en *kopi* med `DATA_FILE=<kopi> npm start`, så originalen ikke endres. Dataene er syntetiske og fiktive (C-1).

## 2. Antall eval-kjøringer (`--runs`)

**Anbefaling:** `--runs 5` for de dokumenterte kjøringene som SM-3 og modellvalget bygger på. Standardverdien i `scripts/eval.ts` settes også til 5, så en vanlig `npm run eval` følger testplanen. Under utvikling kan man bruke `--runs 1`–`3`.

**Begrunnelse:**

- Rapporten viser variasjon som laveste og høyeste verdi per tall (Story 4.4). Med 3 kjøringer kan én avvikende kjøring dominere bildet. Med 5 blir variasjonen tydeligere.
- Variasjonen lar seg ikke fjerne ved å sette temperatur, fordi de aktuelle modellene ifølge modellreferansen ikke godtar `temperature`. Variasjon mellom kjøringer er derfor en reell egenskap som må måles. Dette kontrolleres sammen med resten i avsnitt 3.
- **Kostnad (grovt anslag):** 4 dokumenter × 5 kjøringer × 3 modeller = 60 analyser. Med omtrent 10 000 input-tokens og 8 000 output-tokens per analyse (output inkluderer tenkning) blir det rundt 4 USD for Opus 5.5, 2 USD for Sonnet 5.5 og under 0,10 USD for Haiku 5.5. Totalt under 10 USD. Tokentallene er antatt; de reelle kommer fra rapportene.
- **Tid:** med 30–60 s per analyse tar 60 analyser etter hverandre omtrent 30–60 minutter.

| Alternativ | Fordel | Ulempe |
|---|---|---|
| 3 (dagens forslag) | Raskere og billigere | Svakt grunnlag for variasjon og for å velge mellom modeller som ligger nær hverandre |
| **5 (anbefalt)** | Tydeligere variasjon, fortsatt billig | Omtrent dobbel tid |
| 10 | Mer robust | Gir lite ekstra til en vurdering som uansett gjøres manuelt; supplerende testdybde ved tid til overs |

## 3. Kandidatmodeller (forslag)

> **Må kontrolleres før oppsettet fastsettes.** Modell-ID-ene, prisene og API-egenskapene under er hentet fra en *bufret* modellreferanse i Claude-API-hjelpen (bufret 2026-11-03), ikke fra Anthropics offisielle dokumentasjon i dag. Før `ANTHROPIC_MODEL`, `effort` og priser fastsettes, må Elias kontrollere mot gjeldende offisiell dokumentasjon: at modell-ID-en finnes og er tilgjengelig for nøkkelen vi bruker, pris inn og ut (inkludert eventuelle prisgrenser for lange prompter), støtte for strukturert svar, `effort` og standardverdi, regler for tenkning og samplingparametere, maks output og rate limits for 60 analyser.

| Modell | `ANTHROPIC_MODEL` | Inn / ut per million tokens (bufret) | Rolle |
|---|---|---|---|
| Claude Haiku 5.5 | `claude-haiku-5-5` | 0,10 / 0,50 USD (prompt opptil 100K) | Billigste kandidat |
| Claude Sonnet 5.5 | `claude-sonnet-5-5` | 2 / 10 USD | Hovedkandidat |
| Claude Opus 5.5 | `claude-opus-5-5` | 4 / 20 USD | Referanse for hvor høy kvalitet som er mulig |

- **Anbefaling:** tre kandidatmodeller. **Gjeldende minimum er to modeller** (testplan v1, sprintplanens beslutningspunkt): Haiku 5.5 og Sonnet 5.5. Opus 5.5 er et anbefalt tillegg så lenge kostnaden holder seg lav. Gruppen velger modell (arkitekturen, Deferred).
- **Lik `effort` er ikke lik mengde resonnering.** Samme `effort`-innstilling gir et sammenlignbart *oppsett*, men modellene bruker ulik mengde tenkning og ulikt antall tokens på samme nivå, og standardverdien varierer mellom modellene. Forslag: sett `effort` eksplisitt og likt for alle kandidatene, skriv innstillingen i rapporten sammen med modellnavnet, og les den faktiske tiden og token-bruken per analyse sammen med kvaliteten. Valgfritt: én ekstra kjøring av hovedkandidaten med modellens egen anbefalte `effort`.
- **Teknisk merknad til Story 4.1 (Elias), etter modellreferansen og kontrolleres som over:** Sonnet 5.5 og Opus 5.5 avviser tvungen verktøybruk (`tool_choice` `any`/`tool`). Det strukturerte svaret bør derfor bruke strukturert output (`output_config.format` med JSON-skjema). Tenkning kan ikke slås av på Opus 5.5. `effort` er ikke nevnt i rapportkravene i Story 4.4 og må tas inn som en presisering hvis forslaget godtas.

## 4. Forslag til JSON-format for eval-fasit

Én fil per SM-3-dokument: `testdata/eval/FIKTIV-<dokumentnavn>.fasit.json`. Feltnavnene er de samme som i `RaattForslag` og `Aktivitetsforslag`, men formatet er ikke et adaptersvar og følger ikke råskjemaet (AD-16).

```json
{
  "formatversjon": 1,
  "dokument": {
    "fil": "testdata/FIKTIV-<dokumentnavn>.docx",
    "sha256": "<SHA-256 av sammenligningsnokkel(rensTekst(uttrukket tekst)), som i AD-11>",
    "beskrivelse": "Kort om dokumenttypen og hva det tester"
  },
  "laget_av": "Lars Tellef Risøy",
  "dato": "2026-12-06",
  "aktiviteter": [
    {
      "id": "A1",
      "tittel":        { "verdi": "Skarpskyting", "status": "ok", "akseptert": ["Skarp skyting"] },
      "ansvarsomrade": { "verdi": "", "status": "manglende", "akseptert": [] },
      "startdato":     { "verdi": "2026-03-10", "status": "ok", "datotype": "fullstendig", "akseptert": [] },
      "sluttdato":     { "verdi": "2026-03-12", "status": "ok", "datotype": "fullstendig", "akseptert": [] },
      "kategori":      { "verdi": "U", "status": "ok", "akseptert": [] },
      "frist": false,
      "kildeankre": ["<ordrett tekst fra dokumentet som bare gjelder denne aktiviteten>"],
      "kommentar": "Valgfritt: hvorfor fasiten er slik"
    },
    {
      "id": "A2",
      "tittel":        { "verdi": "Innlevering av skytterrapport", "status": "ok", "akseptert": [] },
      "ansvarsomrade": { "verdi": "Troppssjef", "status": "ok", "akseptert": ["Tpssjef"] },
      "startdato":     { "verdi": "2026-03-15", "status": "usikker", "datotype": "uten-aar", "akseptert": ["2027-03-15"] },
      "sluttdato":     { "verdi": "2026-03-15", "status": "usikker", "datotype": "uten-aar", "akseptert": ["2027-03-15"] },
      "kategori":      { "verdi": "F", "status": "ok", "akseptert": [] },
      "frist": true,
      "kildeankre": ["<ordrett tekst>"],
      "kommentar": "Frist: sluttdato lik startdato"
    }
  ],
  "ikke_aktiviteter": ["<valgfritt: ordrett tekst som ligner en aktivitet, men ikke er det>"]
}
```

### 4.1 Status og verdier

| Tema | Forslag |
|---|---|
| Felles struktur | De fem obligatoriske feltene (`tittel`, `ansvarsomrade`, `startdato`, `sluttdato`, `kategori`) har samme form: `verdi`, `status`, `akseptert`. Merknader er valgfrie, er ikke med i fasiten og vurderes ikke automatisk. |
| `status` | `ok`: dokumentet gir én sikker verdi. `usikker`: dokumentet er tvetydig; `verdi` er den mest sannsynlige tolkningen. `manglende`: ingen holdepunkter; `verdi` er tom og `akseptert` er tom. `ugyldig` brukes ikke i fasiten, fordi fasiten er det dokumentet faktisk sier uten kanttilfeller (AD-11) og `ugyldig` settes bare av `valider()`. |
| Kategori | Verdi fra kategorilisten (`shared/kategorier.ts`), og bare `ok`, `usikker` eller `manglende` (FR-17: kategori kan ikke være `ugyldig`). «Annet» er gyldig bare for en aktivitet som er forstått, men ikke passer i noen annen kategori. |
| Datoer | `ÅÅÅÅ-MM-DD`, aldri `Date`. `frist: true` gir egne tall for frister. For en frist er sluttdato lik startdato. En enkelt dato som ikke er en frist og ikke tydelig en éndagsaktivitet, har sluttdato `manglende` eller `usikker` (E6, FR-17). |
| Ufullstendige datoer | Markeres **separat per dato** med `datotype` på `startdato` og `sluttdato`: `fullstendig`, `uten-aar`, `uke` eller `ingen`. En aktivitet teller som «ufullstendig dato» i rapporten hvis minst én av datoene ikke er `fullstendig`. En ukeangivelse uten konkret dag gir `manglende` (E6a). |
| `akseptert` | Andre verdier som regnes som like riktige som `verdi`. For `usikker` dato er det de andre forsvarlige tolkningene. For `tittel` og `ansvarsomrade` er det tillatte skrivemåter. Datoer og kategori sammenlignes som eksakt tekst; `tittel` og `ansvarsomrade` sammenlignes etter `sammenligningsnokkel`, uten uskarp tekstsammenligning. En tom streng er aldri tillatt i `akseptert`. |

### 4.2 Kildeankre

`kildeankre` er ikke det samme som kildeutdragene modellen gir. De brukes bare til å koble forslag til fasit-aktiviteter (avsnitt 5.2). Krav, kontrollert av skriptet ved innlesing:

- **Ordrette:** hvert anker finnes i dokumentteksten etter `sammenligningsnokkel`.
- **Minst ett per aktivitet.**
- **Entydige:** et anker er ikke inneholdt i, og inneholder ikke, et anker for en annen aktivitet.
- **Spesifikke:** typisk raden eller setningen som nevner aktiviteten og datoen, ikke en generell overskrift eller en tekst som omtaler flere aktiviteter.
- Hvis dato og tittel står på ulike steder, kan aktiviteten ha flere ankre.

### 4.3 Kontroll mot kravene

| Krav | Samsvar |
|---|---|
| FR-17 | Statusene `ok`/`usikker`/`manglende`, kategori bare `manglende`/`usikker`, frister og ufullstendige datoer (E6, E6a) er dekket |
| AD-11 | Egen mappe `testdata/eval/`, leses bare av `npm run eval`, uten bevisste demo-kanttilfeller, hash mot dokumentteksten |
| AD-16 | Følger ikke råskjemaet; bruker samme feltnavn så sammenligningen blir rett frem |
| Story 4.4 | Markerer frister, ufullstendige datoer og hvilke felt som bør være `manglende` eller `usikker`; deterministisk matching; fasiten er ikke demo-svar |
| Avviser | Skriptet stopper med norsk melding ved feil hash, anker som ikke finnes eller ikke er entydig, kategori utenfor listen, `manglende` med verdi, eller `ugyldig` i fasiten |

## 5. Evalueringsmetode (forslag)

Metoden skal være enkel og etterprøvbar. Alt under er presiseringer innenfor Story 4.4 og de tre punktene i PRD SM-3, ikke nye krav. Elias (eier av Story 4.4) avgjør hva som tas inn i rapporten.

### 5.1 Tre separate vurderinger

| Vurdering | Spørsmål | Gjøres av |
|---|---|---|
| **Kildeverifisering** (FR-28) | Finnes kildeutdraget ordrett i dokumentteksten? | Appen, automatisk; sier ingenting om hva utdraget viser |
| **Aktivitetsmatching** | Er forslaget den samme aktiviteten som en aktivitet i fasiten? | Skriptet, deterministisk (5.2) |
| **Faglig riktighet** | Er verdi og feltstatus riktige mot fasiten? | Skriptet for faste verdier, manuell vurdering for fritekst (5.3) |

Et *verifisert* kildeutdrag betyr ikke at forslaget er riktig. Et forslag kan matche riktig aktivitet og likevel ha feil dato.

### 5.2 Matching: deterministisk og uavhengig av rekkefølge

Matchingen bygger bare på innholdet i forslagene, aldri på rekkefølgen de behandles i:

1. **Kandidater per forslag.** Bruk bare *verifiserte* kildeutdrag. Et forslag peker på en fasit-aktivitet når et kildeutdrag og et anker overlapper (det ene inneholder det andre etter `sammenligningsnokkel`). Gir ingen ankre treff, brukes lik startdato og overlapp i tittel (som i Story 4.4). Ikke-verifiserte kildeutdrag brukes ikke til matching, men telles som *ikke verifisert*.
2. **Antall kandidater per forslag:**
   - ingen: forslaget er **feilaktig**;
   - nøyaktig én: forslaget peker på den aktiviteten;
   - flere (for eksempel et kildeutdrag som omtaler flere aktiviteter): forslaget er **tvetydig**. Det telles verken som funnet eller feilaktig, vises med alle kandidatene og vurderes manuelt.
3. **Per fasit-aktivitet:**
   - ingen forslag peker på den, og ingen tvetydige forslag har den som kandidat: **ikke funnet**;
   - ingen entydige forslag, men minst ett tvetydig: **uavklart**, vises sammen med de tvetydige forslagene;
   - ett forslag: **funnet**;
   - flere forslag: **funnet**, og resten telles som **duplikater** (egne tall, ikke feilaktige).
4. **Feltvurdering ved duplikater:** forslaget med flest riktige felt vurderes, og ved likt tall forslaget med lavest `sammenligningsnokkel` av tittel, datoer, kategori og ansvarsområde. Duplikattallet vises ved siden av, så leseren kan se at utvalget er velvillig.
   - **Diskusjonspunkt til møtet (risiko for kunstig positive resultater):** å velge duplikatet med flest riktige felt gir en modell med mange duplikater et bedre resultat enn den fortjener, fordi den får «beste av flere forsøk» på samme aktivitet. Alternativer å diskutere: (a) beholde regelen og vise duplikatene tydelig; (b) vurdere duplikatet som kom først i en fast, innholdsbasert rekkefølge; (c) vurdere alle duplikater og vise det dårligste utfallet ved siden av. Forslaget står inntil møtet har avgjort det (spørsmål 13 i avsnitt 7).

Resultatet blir det samme uansett rekkefølge, og tvetydige tilfeller skjules ikke. Ingen mer avanserte algoritmer er nødvendige.

### 5.3 Feltvurdering: verdi og status hver for seg

For hvert felt i en funnet aktivitet vurderes **verdi** og **presentert status** (den brukeren ser etter `valider()`, FR-17) hver for seg. Verdien er *riktig* når den er lik fasitens `verdi` eller en `akseptert` verdi; for fasit-status `manglende` er riktig verdi tom.

| Kode | Verdi | Presentert status | Fasit-status | Betydning |
|---|---|---|---|---|
| **R** | riktig | ok | ok | Korrekt |
| **R-m** | riktig | usikker eller manglende, lik fasit | usikker eller manglende | Korrekt markering (ønsket atferd, FR-17) |
| **FS** | feil, også en verdi der fasit sier `manglende` | ok | – | **Falsk sikkerhet** |
| **FU** | feil | usikker | – | Feil verdi, men varslet |
| **FM** | ingen verdi, eller kategori utenfor listen | manglende | ok eller usikker | Mistet verdi; brukeren må fylle inn |
| **FG** | feil | ugyldig (fra `valider()`, for eksempel sluttdato før startdato) | – | Ugyldig verdi; varslet, må rettes |
| **OS** | riktig | ok | usikker | For sikker status, verdien er riktig |
| **OU** | riktig | usikker | ok | Unødig usikker |
| **Tekstavvik** | `tittel` eller `ansvarsomrade` er ikke lik `verdi` eller `akseptert` | – | – | Fritekst; vurderes manuelt |

- **Falsk sikkerhet (FS) vises alltid først i rapporten**, per kjøring og per felt.
- Rapporten viser *alle* tekstavvik med fasit og forslag side om side. De telles ikke som feil før de er vurdert manuelt. Etter vurderingen legges godtatte skrivemåter inn i `akseptert`, så neste kjøring blir deterministisk. Endringen i fasiten gjelder alle modellresultatene (se 5.7).
- Kodene dekker feilaktige usikre verdier (FU), manglende verdier (FM), ugyldige verdier (FG) og falsk sikkerhet (FS) uten å blande dem. Treff mellom `ugyldig` og en fasit-verdi tolkes som en feil i fasiten og rettes der.
- Egne tall fra Story 4.4 beholdes: frister, aktiviteter med ufullstendige datoer (utledet fra `datotype`), andel med `manglende` ansvarsområde, bruk av «Annet» og antall kildeutdrag *verifisert* og *ikke verifisert*.

### 5.4 Kontrollarbeid: tre ting som ikke skal blandes

Kontrollarbeid regnes **ikke** ut fra kodene alene. De tre nivåene regnes ut fra verdi og presentert status per felt:

| Nivå | Hva det er | Regel | Teller som feltendring? |
|---|---|---|---|
| **Korrekt KI-atferd** | Verdi og markering stemmer med fasiten | R og R-m | Se neste rad: et korrekt markert *manglende* obligatorisk felt gir likevel arbeid |
| **Nødvendig feltendring** | Brukeren må endre eller fylle inn feltet | Presentert status `manglende` eller `ugyldig` (godkjenning blokkeres, FR-17), eller verdien er feil (FS, FU) | **Ja**, hvert felt telles én gang |
| **Særskilt kontrollbehov** | Brukeren bør sjekke, men trenger ikke endre | Presentert status `usikker` med riktig verdi (R-m, OU), og kildeutdrag som er *ikke verifisert* eller mangler (E4) | Nei |

- Et korrekt markert *manglende* obligatorisk felt (R-m) er korrekt KI-atferd, men krever fortsatt at brukeren kompletterer feltet før godkjenning. En korrekt markert *usikker* verdi krever ikke nødvendigvis endring, men kan kreve kontroll.
- På forslagsnivå rapporteres to egne tall som ikke blandes med felttallene: **forslag brukeren må avvise** (feilaktige) og **aktiviteter brukeren må legge inn manuelt** (ikke funnet).
- Testplanens hypotese om «høyst ett felt å rette per forslag i et flertall av forslagene» leses mot tallet *nødvendige feltendringer per funnet forslag*. Den er en hypotese, ikke en grense, og vurderes manuelt (PRD §9.3, counter-metric kontrollarbeid).
- **Kontrollarbeid måles uansett.** Det er en counter-metric i PRD §9.3, og SM-3 krever en beskrivelse av konsekvensene for brukerens kontrollarbeid. Blir automatiseringen i skriptet for omfattende, kan Lars telle nødvendige feltendringer og kontrollbehov manuelt per funnet forslag, ut fra rapportens side-ved-side-visning av forslag og fasit. Det som kan bortfalle, er den automatiske tellingen, ikke selve målingen.

### 5.5 Feilede analyser

- Hver kjøring har utfall *vellykket* eller *feilet* (med feilkode). En gyldig tom liste er en **vellykket** analyse uten forslag (FR-19): alle fasit-aktivitetene blir da *ikke funnet*. Den er verken en feilet kjøring eller et funn.
- En **feilet** kjøring har egen rad med feilkode og tid. Den telles som «feilet», ikke som «0 funnet», og fjernes ikke.
- Kvalitetstallene (funnet, feil, kontrollarbeid) regnes over vellykkede kjøringer, og hvert tall oppgis med antall, for eksempel «3 av 5 kjøringer».
- Ved sammenligning mellom modeller står antall feilede kjøringer og feilkodene ved siden av kvalitetstallene. En modell med feilede kjøringer fremstilles ikke med bedre tall uten at feilene synes.
- Tid og tokens for feilede kjøringer teller med i tid og kostnad der tallene er kjent.
- **Til Elias:** Story 4.4 sier at en feilet kjøring «ikke fjernes fra tallene». Forslaget er å tolke det slik at den alltid vises og telles som feilet.

### 5.6 Variasjon, tid, kostnad og modellvalg

- **Variasjon:** laveste og høyeste verdi per tall over kjøringene (Story 4.4).
- **Tid og kostnad:** tid per analyse, den tregeste og dens andel av 120 s, tokens per analyse og samlet, og kostnad når priser er oppgitt (Story 4.4). Faktisk tokenbruk leses sammen med `effort` (avsnitt 3).
- **Revurdering av fristen:** passerer tregeste kjøring ca. 60–70 % av 120 s (ca. 72–84 s), revurderes fristen etter arkitekturens memlogg (OQ-8). Rapporten viser andelen og gjør ingen vurdering.
- **Modellvalg:** ingen automatisk poengsum, ingen fast rangering og ingen prosentgrenser. **Falsk sikkerhet (FS) er et særlig viktig kvalitetskriterium** og vises først, men gruppen gjør en *samlet* vurdering av kvalitet, kontrollarbeid, variasjon, responstid og kostnad. Begrunnelsen føres i memloggen og README (arkitekturen, Deferred).

### 5.7 Samme fasitversjon for alle modeller

- Alle kandidatmodellene vurderes mot **samme versjon av eval-fasiten**. Hver rapport oppgir hvilken versjon den er skåret mot (fasitfilens SHA-256 og dato).
- Endres fasiten etter at kjøringer er gjort (for eksempel nye godtatte skrivemåter i `akseptert` etter manuell vurdering av tekstavvik, eller en rettet feil), dokumenteres endringen: hva, hvorfor, når og av hvem. Den nye versjonen **anvendes likt på alle modellresultatene**. Ingen modell sammenlignes med en annen fasitversjon enn de øvrige.
- For at det skal gå uten nye kjøringer, bør JSON-rapporten (Story 4.4) lagre de behandlede forslagene per kjøring og ikke bare tallene. Da kan alle resultater skåres på nytt mot den nye fasiten. Dette er en presisering som Elias avgjør (spørsmål 14 i avsnitt 7).

## 6. Avhengigheter mot Story 4.4

- Story 4.4 avhenger av 3.1, 3.3a, 4.1 og 4.2. Fasiten forutsetter dessuten at SM-3-dokumentene finnes; de er utsatt fra 1.12 (se `.logs/lars-tellef-risoy/issues.md`).
- Formatet må være avtalt før Story 4.4 implementeres. Fasiten skal være klar innen 6.12 (sprintplanen).
- Adapteren (4.1) må gi skriptet `usage` og tid uten at det kommer med i API-svaret (står i Story 4.4). Den må også kunne ta `effort`, hvis forslaget i avsnitt 3 godtas.
- `scripts/eval.ts` må kontrollere fasiten ved innlesing (avsnitt 4.3) og bruke matchingen i 5.2. Dette er presiseringer innenfor Story 4.4. Sammenligningslogikken skal være rene funksjoner som testes i `npm test` med konstruerte resultater (står allerede i storyen), blant annet med forslag i ulik rekkefølge, tvetydige treff, duplikater og feilede kjøringer.
- Klassene i 5.3 og skillet i 5.4 går ut over det Story 4.4 lister opp. Hvis Elias mener den automatiske tellingen blir for omfattende for storyen, kan den bortfalle og kontrollarbeid i stedet vurderes manuelt av Lars (5.4). Selve målingen av kontrollarbeid utelates ikke, fordi den er en counter-metric i PRD §9.3.
- JSON-rapporten bør lagre de behandlede forslagene per kjøring, så alle resultater kan skåres på nytt mot en oppdatert fasitversjon (5.7).

## 7. Dette må avgjøres i møtet

| # | Spørsmål | Anbefaling | Avgjøres av |
|---|---|---|---|
| 1 | Testmengde for NFR-6 og belastningstilfeller | 300 med tilfellene i avsnitt 1; antakelsen om 80–150 aktiviteter vurderes av Lars | Lars (eier av testplanen), etter samråd med Elias |
| 2 | Målemetode for NFR-6 | Fra brukerhandling til ferdig oppdatert visning; fem typer (zoom begge veier); 3 målinger per type og nettleser; hver måling under 1 s | Lars |
| 3 | Hvem lager ytelsesgeneratoren, og når | Avklares med Sebastian (Story 1.3 og 2.1) | Gruppen |
| 4 | `--runs` og standardverdi i koden | 5 / 5 | Lars og Elias |
| 5 | Kandidatmodeller | Minimum Haiku 5.5 og Sonnet 5.5; Opus 5.5 som referanse | Gruppen |
| 6 | Kontroll av modell-ID-er, priser og API-egenskaper mot offisiell dokumentasjon før oppsettet fastsettes | Elias kontrollerer før Story 4.1 og 4.4 | Elias |
| 7 | `effort` likt for alle, og faktisk tokenbruk og tid i rapporten | Ja | Elias (Story 4.1/4.4) |
| 8 | Fasitformatet (felles statusstruktur, `datotype` per dato, `akseptert`, `kildeankre`) | Godta, eventuelt med justeringer | Lars og Elias |
| 9 | Klasser (5.3) og skillet mellom nødvendig feltendring og kontrollbehov (5.4) | Godta. Kontrollarbeid måles uansett (counter-metric); blir automatiseringen for omfattende, telles det manuelt | Lars og Elias |
| 10 | Matching: tvetydige treff, duplikater og manuell vurdering av tekstavvik | Som i 5.2 og 5.3 | Elias (Story 4.4) |
| 11 | Feilede kjøringer i rapport og modellsammenligning | Som i 5.5, med tolkningen av «ikke fjernes fra tallene» | Elias (Story 4.4) |
| 12 | Modellvalg: samlet vurdering uten fast rangering, og revurdering av fristen ved 60–70 % | Som i 5.6 | Gruppen |
| 13 | Duplikater: hvilket forslag som feltvurderes (risiko for kunstig positive resultater) | Åpent. Alternativene (a)–(c) i 5.2, punkt 4 | Lars og Elias |
| 14 | Samme fasitversjon for alle modeller, dokumenterte fasitendringer og lagring av behandlede forslag i JSON-rapporten | Som i 5.7 | Lars (fasiten) og Elias (rapporten) |
