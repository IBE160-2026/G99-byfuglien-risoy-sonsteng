---
title: 'Story 1.4: Kategorifordeling og tegnforklaring i årshjulet'
type: 'feature'
created: '2026-12-03'
status: 'done'
route: 'dispatch'
review_loop_iteration: 0
baseline_commit: '48a11d1affcecca9f515cceeee7ff0cc1a140bb5'
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-1-context.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Årshjulet viser bare antall per måned. Troppsledelsen ser ikke hvilke kategorier som preger en måned, og bokstavkodene er ikke forklart.

**Approach:** Hver sektor får inntil to kategorimerker og «+N øvrige aktiviteter», månedens tilgjengelige navn gir hele fordelingen, og en fast tegnforklaring står ved hjulet.

## Boundaries & Constraints

**Always:**
- Akseptansekriteriene for Story 1.4 i `epics.md` gjelder.
- Test først for alt som kan verifiseres automatisk.
- Fordelingen er en ren funksjon uten DOM. Flest aktiviteter først, ved likt antall rekkefølgen i `shared/kategorier.ts`; ingen kopi av listen eller navnene i `client/`.
- Merketallene pluss N er lik månedens antall.
- Bare CSS-variabler; ingen kategorifarger; ingen tekst under 16 px; skriftstørrelsene er faste piksler.
- Hjulets tastaturmodell, fokusring og størrelsesregel (720–900 px) fra 1.3 og 1.5 er uendret.

**Never:** endringer i `shared/` eller `server/`, nye avhengigheter, klikk eller Enter i hjulet (2.1), bruk av merket i F2, F3 eller F7, endringer i skjemaet.

## I/O & Edge-Case Matrix

Alle rader gjelder mars 2026.

| Scenario | Aktiviteter | I sektoren | Tilgjengelig navn |
|---|---|---|---|
| Mange kategorier | U 4, M 4, Ø 3, F 3, P 2, L 2, E 2 | «20», «U 4», «M 4», «+12 øvrige aktiviteter» | «Mars 2026, 20 aktiviteter: U 4, M 4, Ø 3, F 3, P 2, L 2, E 2» |
| Likt antall | U 3, Ø 3 | «Ø 3», «U 3», ingen rest | «Mars 2026, 6 aktiviteter: Ø 3, U 3» |
| Én kategori | Ø 5 | «Ø 5», ingen rest | «Mars 2026, 5 aktiviteter: Ø 5» |
| Én i resten | Ø 3, U 2, S 1 | «Ø 3», «U 2», «+1 øvrig aktivitet» | «Mars 2026, 6 aktiviteter: Ø 3, U 2, S 1» |
| Én aktivitet | U 1 | «1», «U 1» | «Mars 2026, 1 aktivitet: U 1» |
| Ingen | – | «0», «Ingen aktiviteter», ingen merker | «Mars 2026, 0 aktiviteter» |
| Over månedsskifte | én P, 30.03–02.04 | «P 1» i både mars og april | P i begge |
| Tresifrede tall | U 120, M 105, Ø 100 | «325», «U 120», «M 105», «+100 øvrige aktiviteter»; ingen tall forkortes | «Mars 2026, 325 aktiviteter: U 120, M 105, Ø 100» |

</frozen-after-approval>

## Code Map

Linjer og atferd gjelder koden på `feat/1-5-opprette-aktivitet`.

- `client/src/arshjul/Arshjul.tsx` -- får `perManed` (aktivitetslistene); `<g role="img">` per måned med `aria-label` fra `antallTekst`; navn, antall og «Ingen aktiviteter» er SVG-tekst forankret på radius `ytre * 0.71`. Fokuslaget tegnes sist.
- `client/src/arshjul/aktiviteterPerManed.ts` -- gjenbruk uendret; en flerdagsaktivitet står i hver måned den berører.
- `shared/kategorier.ts` -- `KATEGORIER` (kode, navn, visningsrekkefølge).
- `client/src/App.tsx`, `App.css` -- `.arsvisning` er en flexrad med `.arsvisning__tekst` og hjulet; hjulet vises bare når planen er `klar`.
- `client/src/styles/global.css` -- `--font-metadata`, `--font-label`, `--color-line-strong`, `--color-background`, `--color-panel`, `--radius-full`, `--radius-lg`. Hjulet måler det som står over det; legg ingenting over `.arsvisning`.
- `tests/client/Arshjul.test.tsx` -- testene av tilgjengelig navn må utvides; mønstre for geometri og CSS-tokener finnes. `planeksempler.ts`: `aktivitet()` gir alltid kategori `U`.
- `mockups/key-f1-arsvisning.html` -- `.kategorimerke`, `.ovrige` (alltid to linjer), `.tegnforklaring`. Mockens tilgjengelige navn avkorter fordelingen; kriteriet gjelder.

## Tasks & Acceptance

**Execution:**
- [x] `client/src/arshjul/kategorifordeling.ts`, `tests/client/kategorifordeling.test.ts` -- sortert fordeling, to største og N; alle matriseradene
- [x] `client/src/felles/Kategorimerke.tsx` + CSS, `tests/client/Kategorimerke.test.tsx` -- pille med kode og valgfritt antall; kan gjenbrukes (UX-DR11)
- [x] `client/src/arshjul/Tegnforklaring.tsx` + CSS, `tests/client/Tegnforklaring.test.tsx` -- overskriften «Tegnforklaring» og ni koder med fulle navn i listens rekkefølge
- [x] `client/src/arshjul/Arshjul.tsx` + CSS, `tests/client/Arshjul.test.tsx` -- merker, restindikator på to linjer, tilgjengelig navn, tom måned
- [x] `client/src/App.tsx`, `App.css`, `tests/client/App.test.tsx` -- tegnforklaringen vises alltid, også under henting, ved feil og i tomt år
- [x] `README.md` -- status

**Acceptance Criteria:**
- Given matriseradene, when de testes, then utfallet er som angitt [automatisk]
- Given F1 i enhver tilstand, then tegnforklaringen viser alle ni kodene med fulle navn [automatisk]
- Given samme plan i en ny økt, then koder, sortering og tegnforklaring er like [automatisk]
- Given datasettet med 20 aktiviteter på sju kategorier og datasettet «Tresifrede tall», lagt i hver av de tolv månedene, when F1 vises ved hjuldiameter 720, 820 og 900 px, then boksene for månedsnavn, antall, hvert merke og hver linje i restindikatoren overlapper ikke hverandre parvis [agentprøve med målte bokser i hodeløs nettleser, deretter manuelt]
- Given de samme visningene, then alle de samme boksene ligger helt innenfor egen sektor: mellom de to sektorlinjene, innenfor ytterkanten og utenfor sentrum [samme prøve]
- Given vindusbredde 1920, 1536 og 1366 px, then tekst, hjul og tegnforklaring står uten vannrett rulling og uten overlapp [agentprøve og manuelt]
- Given vindusbredde 1024 og 800 px, then tegnforklaringen finnes, alle ni radene kan nås med loddrett rulling, ingen tekst er under 16 px eller avkuttet, og den overlapper verken hjul eller tekst [agentprøve og manuelt]
- Given stilarkene, then ingen regel skjuler tegnforklaringen ved noen bredde [automatisk]
- Given 1920 × 1080 i Edge og Chrome, gråtoner og projektor, then merker og antall kan leses og skilles [manuelt; projektor **[VALIDERES]**]

## Implementation Notes

**Implementert 2026-12-04 (KI-agent), test først.** Eierskapet er avklart: Lars har overtatt Story 1.4, og Sebastian har bekreftet at den ikke var påbegynt (opplyst av Lars 4.12). Det erstatter punktet «Ikke avgjort» under «Før implementering»; `feat/1-5-opprette-aktivitet` er merget inn i branchen. Sprintplanen oppdateres i eget endringsforslag (PR #19).

**Agentprøve i hodeløs Edge** (ikke den manuelle kontrollen): datasettene «20 på sju kategorier», «tresifrede tall» i alle tolv måneder og et blandet sett. Minste margin til sektorlinje / ytterkant: 2,3 / 2,9 px ved 720 px, 12,5 / 13,4 px ved 820 px, 20,7 / 21,8 px ved 900 px (målt på nytt etter reviewrettelsene). Ingen bokser overlapper parvis, ingen tekst under 16 px, ingen avkuttede merker. Ved 1920, 1536 og 1366 px: ingen vannrett rulling eller overlapp. Ved 1024 og 800 px: alle ni rader nås med loddrett rulling; vannrett rulling gjenstår fordi tekstkolonne og hjul er bredere enn vinduet. Margene ved 720 px er små og bare målt med Segoe UI. Chrome er ikke prøvd.

**Etter review 2026-12-04:** `patch`-funnene er rettet (ingen tom hjulkolonne under henting og ved feil, tester av linjeavstander og rutenettkobling, `overflow: visible` på merkeflaten, hjulspesifikk avstand flyttet til hjulets stilark, fiktive planfiler i `docs/testplan/planfiler/`). Den nye linjetesten fant 0,4 px overlapp, så linjeavstandene i sektoren er justert. Bruddpunktene er målt: 1440 × 900 trenger 1374 av 1377 px, 1580 px trenger 1499 av 1517 px; ingen vannrett rulling ved 1440 × 900, 1579 × 1000 eller 1580 × 1000, med og uten meldingsstripe. Marginen ved 1440 × 900 er 3 px og bare målt med Segoe UI.

## Spec Change Log

## Review Triage Log

Review 2026-12-04, tre lag (BH = Blind Hunter, EC = Edge Case Hunter, VG = Verification Gap). Ingen `high`; ingen `intent_gap` eller `bad_spec`.

| # | Lag | Funn | Vurdering | Rute | Grunnlag |
|---|-----|------|-----------|------|----------|
| 1 | VG | Ingen test holder linjene i sektoren fra hverandre eller merkeflaten større enn null | medium | patch | Forhåndsverifisert; test lagt til |
| 2 | VG | Rutenettkoblingen i F1 er bare delvis kontrollert | low | patch | Forhåndsverifisert; tester lagt til |
| 3 | VG | Tom hjulkolonne under henting og ved feil | low | patch | Kolonnen fjernes uten hjul |
| 4 | BH | Samme som forrige | low | patch | Samme rettelse |
| 5 | EC | Samme som forrige | low | patch | Samme rettelse |
| 6 | BH | Bruddpunktene 1580 og 1440×900 er ikke målt i kantene | maybe-false | patch | Avgjøres ved måling, som er gjort sammen med rettelsene; se Implementation Notes |
| 7 | BH | Stilarktesten kontrollerer ikke bruddpunktene | low | patch | Test utvidet |
| 8 | BH | «Får plass i sektoren» har ingen regresjonsvern | medium | patch | Samme test som funn 1 |
| 9 | BH | Merkene kan kappes i den faste merkeflaten | low | patch | `overflow: visible` |
| 10 | BH | Ingen måte å laste datasettene til den manuelle kontrollen | low | patch | Fiktive planfiler i `docs/testplan/data/` |
| 11 | BH | Kodene i hjulet er ikke koblet til navnene for skjermleser | low | avvist | Det tilgjengelige navnet følger kriteriet; en ny kobling er et UX-valg (tas i Narrator-kontrollen) |
| 12 | BH | Visuell rekkefølge avviker fra leserekkefølgen i smale vinduer; tegnforklaringen er ikke klebrig | low | avvist | Plasseringen er godkjent i spesifikasjonen; tegnforklaringen har ingen fokuserbare elementer |
| 13 | BH | Synlighetstesten for tegnforklaringen er smal og skjør | low | avvist | Ubetydelig; en bedre test krever layout i nettleser |
| 14 | BH | Det delte merket arver en hjulspesifikk avstand | low | patch | Flyttet til hjulets stilark |
| 15 | BH | Konstantblokk, filhode og README | low | patch | Rettet |
| 16 | EC | Stor minste skriftstørrelse i nettleseren gir overlapp | low | avvist | Krever uvanlig innstilling; fiksen krever måling og skalering |
| 17 | EC | Femsifrede antall får ikke plass | low | avvist | Urealistisk datamengde; tall over 999 er utenfor spesifikasjonens kontroll |

### Review Findings

Review 2026-12-06 (`bmad-code-review`, diffen `origin/feat/1-5-opprette-aktivitet...HEAD` for PR #22, uten mergen av 1.5/main og uten den 2930 linjer lange `FIKTIV-tresifrede-tall.json`). Fire lag kjørt som parallelle underagenter: BH (Blind Hunter), EC (Edge Case Hunter), VG (Verification Gap), AA (Acceptance Auditor). Reviewen er en ny runde; tidligere funn (M1 m.fl.) er ikke gjenåpnet. Ingen `high`; ingen kodeendring er funnet nødvendig.

- [ ] [Review][Decision] Tegnforklaringen står under teksten, ikke «ved siden av hjulet», under 1580 px (og under 1440 × 900) — `epics.md` Story 1.4 og UX-DR14 sier «ved siden av hjulet»; spesifikasjonen (godkjent av Lars 2026-12-03, Design Notes) tillater å legge den under teksten til venstre når bredden ikke rekker. Motsetning mellom artefakter: enten godtas fallbacken og AC-ordlyden presiseres med `bmad-correct-course`, eller layouten endres. Avgjøres ikke i reviewen (AA, low; gjelder 1536 og 1366 px, som er blant de kontrollerte bredden i spesifikasjonen). [`client/src/App.css:64-82`]
  - 2026-12-08: Lars godtar plasseringen under teksten ved bredder under 1580 px, forutsatt bevart lesbarhet. UX-ansvarlig (Sebastian) har ikke tatt stilling, og ordlyden «ved siden av hjulet» i `epics.md` og UX-DR14 er ikke presisert med `bmad-correct-course`. Punktet står åpent til det er gjort.

**Rejected** (verifisert; ingen patch):

| Lag | Funn | Vurdering | Begrunnelse |
|---|---|---|---|
| BH, EC, VG, AA | Aktivitet med kategori utenfor de ni kodene telles i månedens antall, men ikke i merker, rest eller tilgjengelig navn | duplikat (medium) | Dekket av den samlede utsatte oppgaven «validering av planfilen ved lesing» (kategorier utenfor listen; M1 lukket av Sebastian). Ikke gjenåpnet; fiksen hører hjemme på lagringsnivå, ikke i visningen. |
| BH | `FIKTIV-tresifrede-tall.json` mangler | false | Filen er sporet i git (`docs/testplan/planfiler/`) og er bare utelatt fra review-diffen som er sendt til lagene. |
| BH, EC | Merkene kan flyte ut av sektoren (`MERKEFLATE` 150 px, firesifrede tall, forstørret tekst, Safari/Chrome) | false / utenfor omfang | `MERKEFLATE` er beholderen, ikke merkenes bredde; spesifikasjonen angir målte marginer (2,3 / 2,9 px ved 720 px, Segoe UI). Tall over 999 og forstørret tekst er utenfor det som kontrolleres (triage-rad 16–17); Chrome er en oppført manuell kontroll. |
| BH | Tilgjengelig navn har bare bokstavkoder | false | Navnet følger kriteriet ordrett; triage-rad 11 (2026-12-04). |
| VG, BH, EC | Layout, bruddpunkter og fokusring verifiseres bare som CSS-kildetekst og manuelt | duplikat (low) | Allerede ført i `deferred-work.md` (1.3: «selve layouten testes bare manuelt»; stilark-kobling). Ingen nettlesertest-infrastruktur i v1. |
| AA | Vannrett rulling ved 1024 og 800 px | duplikat (low) | Ført i `deferred-work.md` (1.3, rulling ved enkelte skjermstørrelser) og i Implementation Notes; kriteriet krever bare loddrett nåbarhet. |
| AA, BH | Datasettene er ikke testet ved 720/820/900 px i automatiserte tester | low, ikke verdt rettelse | Kriteriet er «agentprøve med målte bokser, deretter manuelt»; måling er notert i Implementation Notes. jsdom har ingen layout. |
| EC | `:has()`-fallback, mediekursens bruddpunkter, test som leser første `@media`-blokk | low, ikke verdt rettelse | Moderne Edge/Chrome støtter `:has()`; ytterligere guards øker kompleksiteten uten merkbar nytte. |
| BH | «Ny økt»-testene tester bare rekkefølgeuavhengighet; legend-markup; ni `filter`-kjøringer per måned; `testplan.md` ikke oppdatert; README-påstander | low / false | README-påstandene er sjekket: `server/main.ts` bruker `config.dataFile` også i demo-modus, og `--demo` leser ikke `.env`. Øvrig er kosmetikk eller ubetydelig ytelse. |
| AA | Triage-rad 10 sier `docs/testplan/data/`, filene ligger i `planfiler/` | low | Rettelsen er en endring av spesifikasjonen under review; avvist. |

**Etterkontroll av prosessavvik (2026-12-06).** Reviewen (bmad-code-review, natt til 2026-12-06) hoppet over workflowens CHECKPOINT i steg 1 og HALT-ene i steg 4 under forhåndsgodkjenningen B11, og satte status `in-progress` der steg 6 ville satt `done`. Lars Tellef Risøy valgte 2026-12-06 etterkontroll framfor ny review, og bekreftet samme dag diffavgrensningen (origin/feat/1-5...HEAD, uten fixturen FIKTIV-tresifrede-tall.json og `_bmad-output`) og at reviewen ikke hadde patcher å håndtere. Decision-needed (B17) avventer Sebastian.. Statusregelen er presisert av Lars samme dag: når alle patcher og decision-needed er løst, settes `review`; `done` først når prosjektets DoD er oppfylt. Bekreftelsen er lagt fram av KI-agenten som et eget stoppunkt; den er ikke etterkonstruert som om stoppene ble holdt i reviewen.

**Rettelse 2026-12-07 etter teknisk review av PR #22 (Elias, funn 1, samme forhold som Sebastians M1).** En kode utenfor kategorilisten (bare mulig i en håndredigert planfil) ble talt i månedens antall, men ikke i merker eller restindikator. `ovrige` er nå antall aktiviteter minus summen av de viste merkene, så merketallene pluss N er lik månedens antall (FR-13). Test først i `tests/client/kategorifordeling.test.ts`. Det erstatter avvisningen i tabellen over for dette forholdet i visningen. Uendret: det tilgjengelige navnet nevner ikke den ukjente koden, og validering ved lesing av planfilen er fortsatt utsatt (AD-3/AD-4). Ingen arkitekturendring.

## Design Notes

**Tekniske og visuelle valg (innenfor Lars' utvidede selvstendighet):**
- Merkene er HTML i en `foreignObject` midt i sektoren, så samme `Kategorimerke` brukes i hjulet, tegnforklaringen og senere flater. Navn og antall forblir SVG-tekst.
- Et overslag med Segoe UI-mål viser at navn, tosifret antall, to piller («U 14») og «+12 øvrige / aktiviteter» får plass i alle tolv sektorer ved 720 px med minst 3 px margin, når blokkens midtpunkt ligger på 0,75–0,82 av radien (i dag 0,71). Utgangspunkt, ikke fasit: mål de faktiske boksene.
- Samme overslag med tresifrede tall («325», «U 120», «M 105», «+100 øvrige») gir plass ved 720 px med pillene side om side: minste margin 2,4 px med 6 px sideluft i pillen, 1,0 px med mockens 10 px. Pillene under hverandre får ikke plass ved 720 px. Merker og tall forkortes aldri.
- Tall over 999 er utenfor det som kontrolleres.
- Tegnforklaringen står til høyre for hjulet. Får ikke alle tre plass i bredden, legges den under teksten til venstre. Den har ingen fokuserbare elementer.

**[FORELØPIG] (Sebastian):** «Tegnforklaring»; «+1 øvrig aktivitet» / «+N øvrige aktiviteter».

**Godkjenning 2026-12-03 (Lars Tellef Risøy, ordrett):** «Story 1.4: Jeg godkjenner den presiserte spesifikasjonen og stabling på Story 1.5. Implementering avventer eierskapsavklaringen.»

**Før implementering:**
- Ikke avgjort: Story 1.4 står hos Sebastian i sprintplanen. Implementering starter ikke før eierskapet er avklart og Sebastian er informert.
- Stabling på `feat/1-5-opprette-aktivitet` er godkjent; merge til denne branchen er ikke utført. Den usporede kopien av `epic-1-context.md` må flyttes unna før mergen.
- Rekkefølge: er både 2.1 og 1.4 tilgjengelige, tas 2.1 først (Lars 3.12).

## Verification

**Commands:**
- `npm ci` -- om worktreet mangler `node_modules`
- `npm test`, `npm run typecheck`, `npm run build` -- expected: grønne

**Manual checks (av story-eieren; ikke verifisert før resultatet er notert):**
- Edge og Chrome ved 1920 × 1080 (100 %) og stikkprøve ved 125 %, med fiktive datasett på 20 aktiviteter og med tresifrede tall i én måned: månedsnavn, antall, merker og restindikator overlapper ikke og krysser ingen sektorgrense
- Edge ved smalere vindu (1366, 1024 og 800 px): tegnforklaringen er til stede, kan nås og leses
- CSS-filteret `grayscale(1)`: hver kategori og hvert antall kan leses
- Fokusringen rundt en måned med merker er hel og synlig
- Windows Narrator: månedens navn med fordelingen leses ved piltaster
- Projektor **[VALIDERES]**

**Review 2026-12-12 (fersk økt, statisk gjennomgang, ingen kjøring av tester).** Funn 2026-12-04 (patch) og 2026-12-07 (`ovrige` med ukjent kode) er rettet i koden (`kategorifordeling.ts`). Decision-needed om plasseringen er løst i `epics.md` (UX-DR14 og Story 1.4: under 1580 px kan tegnforklaringen stå under teksten; Lars 2026-12-08), men gruppegodkjenning er åpen. Ingen nye funn. Status satt til `review`: manuelle kontroller (Chrome, projektor, Narrator) og gruppegodkjenning gjenstår før `done`.

## Ferdigstilling 2026-12-14

Manuell kontroll i Chrome og Edge bestått (A–D) ved 3000 × 2000 / 200 %, ikke 1920 × 1080. Projektor ikke prøvd.

Besluttet av Lars Tellef Risøy (og gruppen der det står). Endelig først etter godkjent PR fra et annet medlem, bekreftelse av unntakene og grønn CI. Grunnlag: `statusavstemming-2026-12-14.md`.
