---
title: 'Story 1.4: Kategorifordeling og tegnforklaring i årshjulet'
type: 'feature'
created: '2026-12-03'
status: 'in-progress'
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
- [ ] `client/src/arshjul/kategorifordeling.ts`, `tests/client/kategorifordeling.test.ts` -- sortert fordeling, to største og N; alle matriseradene
- [ ] `client/src/felles/Kategorimerke.tsx` + CSS, `tests/client/Kategorimerke.test.tsx` -- pille med kode og valgfritt antall; kan gjenbrukes (UX-DR11)
- [ ] `client/src/arshjul/Tegnforklaring.tsx` + CSS, `tests/client/Tegnforklaring.test.tsx` -- overskriften «Tegnforklaring» og ni koder med fulle navn i listens rekkefølge
- [ ] `client/src/arshjul/Arshjul.tsx` + CSS, `tests/client/Arshjul.test.tsx` -- merker, restindikator på to linjer, tilgjengelig navn, tom måned
- [ ] `client/src/App.tsx`, `App.css`, `tests/client/App.test.tsx` -- tegnforklaringen vises alltid, også under henting, ved feil og i tomt år
- [ ] `README.md` -- status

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

## Spec Change Log

## Review Triage Log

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
