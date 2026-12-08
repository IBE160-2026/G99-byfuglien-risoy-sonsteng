# Code review – PR #9, Story 3.2 (feat/3-2-aktivitetsforslag-og-kildeutdrag → feat/3-1-demo-modus)

- **Reviewer:** Lars Tellef Risøy med Claude Code (Opus 5.5). Brukt `bmad-code-review` med fire lag (Blind Hunter, Edge Case Hunter, Verification Gap og Acceptance Auditor), og triagen er gjort i hovedøkten.
- **Dato:** 2026-12-01
- **Gjennomgått:** `origin/feat/3-1-demo-modus` (42e2dc0, lik PR #8s head)...`origin/feat/3-2-aktivitetsforslag-og-kildeutdrag` (d934035). Merge-basen er 42e2dc0, så diffen viser bare Story 3.2: 12 filer, +847/−3, fire commits (03050d3, 09f6e4f, a55f57a, d934035).
- **Spec:** `_bmad-output/implementation-artifacts/spec-3-2-aktivitetsforslag-med-feltstatus-og-verifiserte-kildeutdrag.md`, kontrollert mot Story 3.2 i `epics.md` (l. 1303–1376), FR-17, FR-19, FR-27, FR-28, FR-30 (l. 60–79), AR-9, AR-10, AR-18 og AR-20, `ARCHITECTURE-SPINE.md` (AD-7, AD-8, AD-11, AD-16, Feilkoder, Tekstnormalisering), `sprint-plan.md` l. 31 og gruppens arbeidsregler i AGENTS.md
- **Avvik fra workflowen:**
  - Funnene er ikke skrevet til spec, `deferred-work.md` eller `sprint-status.yaml`, fordi Elias' branch ikke skal endres. Statusen er ikke oppdatert, og ingen review er registrert i GitHub.
  - Sjekkpunktet i steg 1 (bekreftelse av mål og diff) ble regnet som gitt av oppdraget, som angav PR, base og spec.
  - Valgene i steg 4 er lagt fram for Lars i stedet for å bli utført.

## Testresultater (isolert worktree av d934035, Windows 11, Node 24.19.0)

| Kontroll | Resultat |
|---|---|
| `npm ci` | OK, 0 sårbarheter. Advarselen om esbuild-postinstall fantes fra før. |
| `npm test` | 21/21 filer, 281 grønne og 1 todo (282) |
| `npm run typecheck` | Ingen feil |
| `npm run build` | OK |
| CI på GitHub | Grønn på Node 24 og 26 |
| Nye avhengigheter | Ingen (`package.json`/lockfil er uendret i diffen) |
| Mutasjon (bare lokalt, tilbakestilt) | `kiVerdi()` i `server/core/forslag.ts:46-48` endret til å returnere `felt.verdi` uendret: alle 172 servertester var fortsatt grønne (se P1). Fila ble tilbakestilt med `git checkout`, og worktreen var ren etterpå. |

**Begrensning:** worktreen ble først sjekket ut på en kort sti og så flyttet uten `--force` til scratchpad. Etter flyttingen ble noen UX-wireframes under `_bmad-output/planning-artifacts/ux-designs/…` for lange for Windows-stier, så `git status` klaget. Ingen test eller build bruker disse filene. Kontrollen før flyttingen var ren.

## Akseptansekriterier: verifisert nå, og hva som venter på testdokumentene

**Verifisert automatisk nå:**

| AC (epics.md) | Status | Bevis |
|---|---|---|
| Strukturkontroll → `ANALYSIS_FAILED`, ingen forslag; tom liste er vellykket (FR-19) | Verifisert | `tests/server/forslag.test.ts:37-63` (8 typer strukturfeil, blant annet KI-status `ugyldig` og ukjent felt), `forslag-kjede.test.ts:66-76` |
| Alle seks felt med verdi og status. Tomt felt eller bare mellomrom/linjeskift er *manglende*. KI-`manglende` er *manglende* og tomt. `valider()` går foran KI-status | Verifisert, med testhull | `forslag.test.ts:65-117`. Hullet er at KI-`manglende` med ugyldig eller motstridende verdi ikke er testet (P1). Koden er riktig ved lesing. |
| Kategori: ok/usikker; `X`/`Øvelse` → *manglende* og tomt; aldri *ugyldig* | Verifisert | `forslag.test.ts:119-130` (også `ø`, ` Ø` og `''`) |
| Datoer: `2026-02-30`, `2026-13-01` og `15. mars` gir *ugyldig*; datoregelen; samme dag; årsskifte | Verifisert | `forslag.test.ts:132-164` |
| Merknad: `rensTekst`, aldri forkortet, 5 000 er *ok* og 5 001 *ugyldig*, tom er *ok* | Verifisert | `forslag.test.ts:166-187` (også emoji) |
| FR-28: delstreng etter `sammenligningsnokkel`; mellomrom, linjeskift, U+00A0 og NFD er *verifisert*; annen bokstav, tegnsetting eller stor/liten bokstav er *ikke verifisert*; tomt utdrag forkastes; egen status per utdrag; 0..n utdrag; ingen semantikk | Verifisert mot syntetisk tekst | `forslag.test.ts:189-241`, `server/core/forslag.ts:56-68` (bare `includes`) |
| Én funksjon i kjernen; samme rensede tekst til leverandøren og verifiseringen (AD-8); deterministisk, med samme rekkefølge og id-er | Verifisert | `forslag-kjede.test.ts:38-91` (`toHaveBeenCalledWith(tekst, s)`, verifisering mot annen tekst gir *ikke verifisert*), `forslag.test.ts:264-297` |
| HTML/`<script>` bevares som streng (NFR-9) | Verifisert | `forslag.test.ts:243-262` |
| Arkitektur: ingen import av adaptere eller Express i `server/core/`, ingen kopier av regler fra `shared/`, `ANALYSIS_FAILED` er ført i `shared/feilkoder.ts` (navn fra spinen), ingen HTTP-rute | Verifisert | Kodelesing og `tests/shared/api.test.ts` |

**Kan ikke verifiseres før Lars' fiktive testdokumenter og demo-svar finnes:**
- *«Gitt hvert testdokument med aktiviteter fra Story 3.1 … alle kildeutdrag i demo-svarene er verifisert, og ingen er forkastet (AD-11, FR-30)»*
  - Manifestet er tomt, så bare `it.todo` kjører (`forslag-kjede.test.ts:143-145`).
  - Mekanismen er likevel prøvd gjennom demo-adapteren med en kontrolltekst i en midlertidig mappe (`forslag-kjede.test.ts:93-124`).
- *«… feltstatusene samsvarer med tilfellene demo-svarene skal dekke»*
  - Dette er **ikke** dekket av noen testmekanisme, heller ikke når manifestet fylles (se D1 og P2).
- FR-28 for ekte PDF-tekst: se det nedarvede punktet N3 om nullbredde-tegn og myk bindestrek fra pdf.js.

## Funn

Ingen funn er alvorlige (høy). Koden er liten, ren og følger AD-7, AD-8 og AD-16 tett, og testdekningen er god for alt som kan testes uten dokumentene.

### Beslutning (D)

**D1 – Hvordan låses feltstatus for ekte demo-svar (AC «feltstatusene samsvarer …»)? (middels, Lars som fagansvarlig for testplanen og Elias som story-eier)**
- Hvor: `tests/server/forslag-kjede.test.ts:131-162` og specens linje 65
- Specen sier at «manifesttesten låser det når de kommer». Det stemmer ikke:
  - Testen per oppføring sjekker bare antall utdrag og status *verifisert* (l. 155-159), aldri feltstatus.
  - `it.todo` (l. 143-145) nevner bare FR-30 og forsvinner når manifestet får oppføringer.
  - Da står halve AC-en uten test og uten plassholder, og den er bare ført i `deferred-work.md`.
- Ingen artefakt sier hvor forventet feltstatus per demo-svar skal ligge. AD-11 nevner bare manifest og demo-svar i `testdata/demo/`, og dekningsmatrisen i `testdata/README.md` er for mennesker.
- Alternativer:
  - **(a) Anbefalt:** en maskinlesbar forventning per demo-svar, for eksempel `testdata/demo/forventet-feltstatus.json` som bare testene leser. Testen sammenligner da `status` per forslag og felt etter `lagAktivitetsforslag`. Dette er en presisering av AD-11, ikke en ny beslutning, og føres i berørt `.memlog.md`.
  - **(b)** Forventet status står i dekningsmatrisen i `testdata/README.md` og kontrolleres manuelt, med resultatet notert i storyen. Det er enklere, men ikke automatisk, og NFR-10 krever «demo-modus mot fasit» automatisk.
  - **(c)** Utvide `DemoManifest` med forventet status. Det endrer skjemaet fra PR #8 og blander demo-data og fasit.

### Kan rettes uten beslutning (P), av Elias på hans branch

**P1 – Regelen «KI-`manglende` blankes før `valider()`» er ikke testet (middels)**
- Hvor: `server/core/forslag.ts:46-48` (`kiVerdi`) og `:76-84`; testen `tests/server/forslag.test.ts:100-111`
- Den eneste testen bruker gyldige verdier, så `lagFelt` gir *manglende* uansett. Mutasjonen bekrefter hullet: fjernes blankingen, er alle 172 servertester fortsatt grønne. En regresjon ville gitt dette:
  - `startdato: { verdi: '15. mars', status: 'manglende' }` → `{ verdi: '15. mars', status: 'ugyldig' }` (bryter AC «et felt KI oppga som `manglende`, er *manglende* og får ingen verdi»).
  - `startdato: { verdi: '2026-04-20', status: 'manglende' }` med `sluttdato: { verdi: '2026-04-16', status: 'ok' }` → sluttdato *ugyldig* etter datoregelen, på grunn av en startdato KI sa ikke fantes.
- Retting: legg til disse tilfellene, og `kategori: { verdi: 'X', status: 'manglende' }`, i «behandleForslag: felt og feltstatus».
- Kilde: Verification Gap. Verifisert med mutasjon.

**P2 – Feltstatus-delen av AC-en for ekte demo-svar trenger en varig plassholder (middels, en del av D1 som kan gjøres nå)**
- Hvor: `tests/server/forslag-kjede.test.ts:143-145`
- Legg til en `it.todo('feltstatus for ekte demo-svar mot dekningsmatrisen …')` som ikke avhenger av at manifestet er tomt, slik at kravet ikke forsvinner fra testrapporten når dokumentene kommer. Når D1 er avgjort, byttes den ut med den faktiske kontrollen.
- Kilder: Blind Hunter og Acceptance Auditor.

**P3 – `lagFelt` tar `kiStatus: Feltstatus`, ikke `KiStatus` (lav)**
- Hvor: `server/core/forslag.ts:40`
- Typen tillater `ugyldig` som KI-status, nettopp den invarianten `shared/raaskjema.ts:10-11` beskytter («ugyldig» settes bare av `valider()`). Ingen kaller sender det i dag (bare `raatt.*.status` og `'ok'`), men typen bør si det samme som skjemaet.
- Retting: `kiStatus: KiStatus` (importeres fra `shared/raaskjema`).
- Kilde: Blind Hunter.

**P4 – KI-loggen for Story 3.2 gjengir bare den første prompten, og godkjenningen av specen er uklar (lav)**
- Hvor: `docs/ki-logg/2026-12-01-story-3-2-aktivitetsforslag.md:11-28` og `:45-47`; `.logs/elias-wahlquist-sonsteng/992-2026-12-01-14-53-38-story-3-2-aktivitetsforslag.md:22`
- Den gjengitte prompten sier «Stopp før du pusher eller oppretter PR». Branchen ble likevel pushet, og PR #9 ble opprettet («Requested by Geiten»), to minutter etter sesjonsloggen. Prompten bak det står ikke i loggen.
- Loggen sier at sjekkpunktet for specen i `bmad-build` «ble tolket som gitt». PR-teksten sier «Presiseringer i specen (godkjent av Elias)». Det er uklart om og når Elias godkjente presiseringene 1–3. Bare Elias kan avklare det.
- Sesjonsloggen bruker fortsatt «Geitens godkjenning» i stedet for navnet til et gruppemedlem.
- Dette er samme mønster som P4 og D1 i PR #8, men det er et nytt tilfelle i PR #9s egen logg. Loggen bør ikke føres som kontrollert før den er rettet.
- Kilder: hovedøkten, Blind Hunter og Acceptance Auditor.

### Nedarvet fra PR #8 (ikke nye funn i PR #9)

- **N1 – Stablet på PR #8:** PR #9 kan ikke merges før PR #8 er merget. D1 i PR #8 er avgjort: PR #8 merges ikke før akseptansekriteriene er oppfylt. Etter merge må Elias synkronisere branchen mot `main` (åpent punkt i hans `issues.md`).
- **N2 – `status: 'done'` i specen mens en AC venter på dokumentene:** Specen for 3.2 har `status: 'done'` og alle oppgaver avkrysset, men AC-en for ekte demo-svar (FR-30 og feltstatus) er ikke oppfylt. Etter `sprint-plan.md:31` merges ikke uferdige delleveranser. Beslutningen D1 for PR #8 gjelder derfor tilsvarende her: storyen er ikke ferdig, og specen bør vise faktisk fremdrift. Funnet avvises som eget funn fordi rettingen endrer specen under review, men det må med i GitHub-reviewen.
- **N3 – `sammenligningsnokkel` normaliserer ikke nullbredde-tegn, myk bindestrek eller ligaturer fra pdf.js:**
  - Dette er punkt 3 i `deferred-work.md`, fra Story 3.1.
  - Det avgjør direkte om FR-28-verifiseringen i 3.2 fungerer for PDF-er. Første gang det kan slå ut, er når Lars' PDF-er legges i manifestet: da blir testen per oppføring i `forslag-kjede.test.ts` rød.
  - Endring krever `bmad-correct-course`.
- **N4 – `merknader: null` gir `ANALYSIS_FAILED` for hele svaret:** valgt med vilje i det strenge råskjemaet (avvist som #3 i PR #8). Anthropic-adapteren i Epic 4 definerer sitt eget utdataskjema.
- **N5 – Feilklassene i kjernen er ikke koblet til HTTP:**
  - `AnalysisFailedError` blir `INTERNAL_ERROR` i `server/http/error-handler.ts:20-39` hvis den kastes gjennom en rute i dag.
  - Ingen rute kaller `lagAktivitetsforslag`, og koblingen og meldingene per kode i `shared/` hører til Story 3.3a (som avvist #5 i PR #8).
  - Merknad til 3.3a: meldingen skal hentes fra `shared/` per kode, aldri fra `err.message`.
- **N6 – Manifesttester som er tomme (P1 i PR #8):** Kjedetesten i PR #9 kjører allerede kontrollene mot et kontrolldokument i en midlertidig mappe (`forslag-kjede.test.ts:93-124`). Det følger anbefaling P1(c) fra PR #8 for 3.2-delen.

### Allerede utsatt av storyen selv (bekreftet, ingen ny handling)

- Grenser for antall forslag og utdrag og for lengden på verdier i et ubetrodd råsvar (`deferred-work.md`, PR #9, til Story 4.3/Epic 4). Edge Case Hunter fant det samme. Verifiseringen er O(utdrag × tekstlengde), men teksten er begrenset til 100 000 tegn i 3.3a.
- Feltstatus og kildeutdrag for ekte demo-svar (`deferred-work.md`, PR #9). Se D1 og P2 for det som mangler i tillegg.

### Avviste funn (12) med begrunnelse

1. **`arsak` fra `valider()` forkastes i `lagFelt`, så UI-et kan ikke vise årsaken** (Blind Hunter og Edge Case Hunter): usant som feil.
   - Story 3.4 (`epics.md` l. 1535) krever «samme årsakstekster som `valider()` gir i F4».
   - `valider()` er deterministisk, og verdiene i `Aktivitetsforslag` gir nøyaktig samme `Feltfeil` når klienten kjører `valider()` på dem: *manglende* har alltid `''`, og *ugyldig* beholder verdien. AD-7 sier at klienten bruker `valider()`.
   - Merknad til 3.4: årsaken hentes ved å kjøre `valider()` i klienten, ikke fra API-et.
2. **`AnalysisFailedError` bryter mønsteret** (norsk melding i kjernen, eget `code`-felt, for snevert til `max_tokens`/nøkkelfeil; Blind Hunter og Acceptance Auditor): lav.
   - `DocumentUnreadableError` og `DemoUnknownDocumentError` i `server/core/ports.ts:30-43` har også norske meldinger.
   - `code` er ufarlig.
   - Brukermeldingen kommer fra `shared/` i 3.3a (N5).
   - Om Epic 4 skal gjenbruke klassen, avgjøres i 4.1. Ingen skade i 3.2.
3. **Duplisert `formatFraInnhold` i to testfiler** (Blind Hunter): lav, gjelder bare tester. Story 3.3a lager formatgjenkjenningen i produksjonskoden, og testene bør da importere den. Merknad til 3.3a.
4. **Ingen tester for myk bindestrek, nullbredde-tegn, tankestrek mot bindestrek eller typografiske anførselstegn** (Blind Hunter):
   - PDF-tegnene er nedarvet (N3).
   - Annen tegnsetting gir *ikke verifisert* etter AC-en («annen tegnsetting»), og det er testet med `!`.
   - Ordrette sitater fra modellen hører til instruksjonene i Epic 4.
5. **Utdragets `tekst` beholder mellomrom i starten og slutten** (Blind Hunter): lav. Specens Design Notes sier `tekst = rensTekst(utdrag)`, og spinen sier at `rensTekst` aldri trimmer. Rettingen ville endret specen under review. Visningen hører til 3.4.
6. **Like utdrag (etter normalisering) gir to oppføringer** (Blind Hunter): lav. AC-en sier «hvert utdrag får sin egen status», og demo-svarene er kontrollerte. Ingen skade er vist.
7. **`id` er bare unik innenfor én analyse** (Blind Hunter): usant som feil. AC-en og AD-16 definerer `id` som et midlertidig løpenummer som aldri lagres. Gjennomgangstilstanden er klientens ansvar (AD-6, 3.4).
8. **Skjemaet `Aktivitetsforslag` håndhever ikke «merknader bare ok/ugyldig», «kategori aldri ugyldig» eller «manglende ⇒ tom verdi»** (Acceptance Auditor): lav.
   - Bare kjernen lager objektet (AD-16), og testene låser reglene.
   - En `refine` ville gitt kompleksitet uten demonstrert skade. Samme vurdering som #2 i storyens egen triage.
9. **Feltstatus for FR-30 kjører null tester i dag** (Acceptance Auditor): dette er ikke en feil i koden, men en kjent avhengighet av dokumentene. Den er ført under «Kan ikke verifiseres» og i D1/P2.
10. **Testresultatene i loggene er bare fra macOS, og «CI grønn» mangler som åpent punkt** (Blind Hunter): usant i dag. CI er grønn på Node 24 og 26, og denne reviewen er kjørt på Windows.
11. **Code Map i specen nevner ikke `behandleSvar`, og `review_loop_iteration: 0`** (Blind Hunter): kosmetisk, og rettingen endrer specen under review.
12. **Specen har `status: 'done'`, og den frosne intensjonen er ikke godkjent av et menneske** (Blind Hunter og Acceptance Auditor): rettingen endrer specen under review. Statusdelen er N2, og godkjenningsdelen er P4.

## Anbefaling for PR #9

**Endringer kreves før godkjenning (Request changes), ikke avvisning.**
- Koden i `server/core/forslag.ts` og skjemaene i `shared/api.ts` er korrekte, små og følger AD-7, AD-8 og AD-16. Alle AC-er som kan testes uten dokumentene, er verifisert. Det finnes ingen høye funn.
- Før Approve:
  - Elias retter P1–P4.
  - Lars og Elias avgjør D1.
  - PR #8 er merget (N1).
  - AC-en for ekte demo-svar (FR-30 og feltstatus) er verifisert mot Lars' testdokumenter (N2).
- PR #9 kan ikke merges før PR #8, uansett utfall.

## Forslag til GitHub-review (Request changes), registreres av Lars etter godkjenning

```markdown
**Request changes – Story 3.2**

Takk, Elias. `server/core/forslag.ts` er ryddig og følger AD-7, AD-8 og AD-16 tett: `valider()` fra `shared/` er eneste kilde til *manglende*/*ugyldig*, verifiseringen er ren delstreng etter `sammenligningsnokkel`, og samme rensede tekst går til leverandøren og verifiseringen. I en isolert kopi (Windows, Node 24) har jeg kjørt `npm ci`, `npm test` (281 grønne, 1 todo), `npm run typecheck` og `npm run build`. Alt er grønt, og CI er grønn.

**Verifisert nå:** strukturkontroll og tom liste, feltstatus, kategori, datoer og datoregelen, merknadsgrensen, FR-28 mot syntetisk tekst, AD-8 og determinisme, og NFR-9 (HTML bevart).

**Venter på mine testdokumenter:** AC-en om ekte demo-svar (alle kildeutdrag *verifisert*, og feltstatus mot dekningsmatrisen).

### Før merge
1. **Test for KI-`manglende` med ugyldig eller motstridende verdi** (`tests/server/forslag.test.ts`, «felt og feltstatus»). Hvis blankingen i `kiVerdi()` fjernes, er alle servertester fortsatt grønne (jeg har prøvd). Legg til:
   - `startdato`/`sluttdato` `{ verdi: '15. mars', status: 'manglende' }` og `kategori` `{ verdi: 'X', status: 'manglende' }` → `{ verdi: '', status: 'manglende' }`
   - `startdato: { verdi: '2026-04-20', status: 'manglende' }` med `sluttdato: { verdi: '2026-04-16', status: 'ok' }` → sluttdato `ok`
2. **Feltstatus for ekte demo-svar:** `it.todo` i `forslag-kjede.test.ts` forsvinner når manifestet fylles, og testen per oppføring sjekker bare kildeutdrag. Legg til en varig `it.todo` for feltstatus mot dekningsmatrisen. Vi avtaler hvor forventet status skal ligge. Mitt forslag er en egen fil i `testdata/demo/` som bare testene leser.
3. `lagFelt(…, kiStatus: KiStatus, …)` i stedet for `Feltstatus` (`server/core/forslag.ts:40`).
4. **KI-logg og sesjonslogg:**
   - Gjengi prompten bak push og PR ordrett.
   - Avklar om du godkjente presiseringene 1–3 i specen, og når. KI-loggen sier at sjekkpunktet ble «tolket som gitt», mens PR-teksten sier «godkjent av Elias».
   - Bruk navnet ditt i stedet for «Geiten».
5. **Status:** som for PR #8. Storyen er ikke ferdig før AC-en for ekte demo-svar er verifisert, og specen bør vise det i stedet for `status: 'done'`. PR-en merges etter PR #8.

### Til senere stories
- 3.3a: koble `AnalysisFailedError` til `ANALYSIS_FAILED` med meldingen fra `shared/` (aldri `err.message`), og la testene importere formatgjenkjenningen.
- 3.4: årsakstekstene under feltene hentes ved å kjøre `valider()` i klienten på forslagsverdiene.
```

---

## Avslutning 2026-12-01 kl. 20:48 – ChatGPT-kontroll, beslutninger og registrert review

Rapporten over er versjon 1 og er bevart uendret. Ingen ny full code review er gjort.

**ChatGPT-kontroll:** ChatGPT gikk gjennom reviewen og støtter Request changes.

**Beslutninger (Lars Tellef Risøy):**
- **D1:** Lars støtter anbefalingen (a): forventet feltstatus for demo-svarene legges i en separat fil i `testdata/demo/` som bare testene leser. Den endelige løsningen avklares med Elias. Punktet er derfor ikke lukket.
- **P4:** Det er viktig å avklare om et menneske godkjente specen før implementeringen. Eventuelle prosessavvik dokumenteres ut fra det faktiske hendelsesforløpet. Godkjenninger skal ikke konstrueres i ettertid.

**Registrert i GitHub av Lars (PR #9, `reviewDecision: CHANGES_REQUESTED`, 2026-12-01T19:47:56Z):**
- Reviewteksten («Code Review gjennomført med BMAD Code Review, Claude Code og ChatGPT som uavhengig kontrollagent …») har tre punkter:
  - **1 Testdekning** (P1, P2 og D1, og kontroll mot testdokumentene)
  - **2 Kodekvalitet** (P3)
  - **3 Dokumentasjon og prosess** (status i specen etter N2, prompter i KI-loggen, det faktiske hendelsesforløpet for godkjenningen av specen, og navn i stedet for kallenavn etter P4)
- Teksten sier også at PR #9 holdes åpen til PR #8 er merget, rettingene er gjort og de resterende AC-ene er verifisert, og at PR #10 reviewes separat.
- Den registrerte teksten er en omskrevet og forkortet versjon av utkastet over. Innholdet er det samme.

**Læringspunkt til refleksjonsrapporten – mutasjonstest avslørte manglende testdekning:**
- **Hva:** Alle tester var grønne (281), og storyen var bygget med TDD. Likevel fantes en AC-regel ingen test fanget opp: et felt KI merker som `manglende`, skal tømmes før `valider()` (`server/core/forslag.ts:46-48`).
- **Hvordan det ble funnet:**
  - Verification Gap-laget pekte på at den eneste testen (`tests/server/forslag.test.ts:100-111`) bare brukte gyldige verdier.
  - Reviewen fjernet regelen på prøve i en isolert kopi, slik at `kiVerdi()` returnerte `felt.verdi` uendret. Alle 172 servertester var fortsatt grønne.
  - Fila ble tilbakestilt, og kopien ble kontrollert ren.
- **Hvorfor testen ikke fanget det:** testen sjekket resultatet (`{ verdi: '', status: 'manglende' }`). Med gyldige inndata gir to forskjellige mekanismer det samme resultatet: blankingen før `valider()` og blankingen i `lagFelt()`. Regelen gjør bare en forskjell for ugyldige eller motstridende verdier, for eksempel `'15. mars'`, eller en startdato som utløser datoregelen.
- **Lærdom:**
  - Grønne tester og TDD viser ikke at hver regel er låst. En test må bruke inndata der regelen faktisk endrer utfallet.
  - En enkel manuell mutasjon (fjern regelen og se om noe blir rødt) er en billig kontroll ved review av kjerneregler.
  - Uavhengig review med et eget lag for verifikasjonshull fant noe som byggeøktens egen review med tre reviewere ikke fant.
