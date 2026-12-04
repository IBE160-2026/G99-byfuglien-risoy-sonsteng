---
title: 'Story 2.2: Aktiviteter i månedsrutenettet, også over måneds- og årsskifte'
type: 'feature'
created: '2026-12-04'
status: 'draft'
route: 'dispatch'
review_loop_iteration: 0
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-2-context.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Månedsrutenettet fra 2.1 er tomt. Troppssjefen ser ikke hva som skjer hvilke dager.

**Approach:** Ren beregning av blokker og «+N flere» per ukerad i `client/`, vist i rutenettet som knapper.

## Boundaries & Constraints

**Always:**
- Kriteriene for Story 2.2 i `epics.md` gjelder ordrett.
- Test først (TDD, G4) for alt som kan verifiseres automatisk: skriv testen, se den feile av riktig grunn, gjør den grønn, refaktorer.
- Bare aktiviteter som berører kalendermåneden (M6-1); de vises da også over radens dager utenfor måneden.
- Rekkefølge: startdato, sluttdato, tittel (`localeCompare` `nb`), `id`.
- Høyst to blokker per dag; for hver dag i måneden er synlige + N = antall aktiviteter den dagen. «+N flere» bare på dager i måneden.
- Blokk «Tittel [Kode]», «← forts.» / «forts. →»; tilgjengelig navn med tittel, fullt kategorinavn, `formaterPeriode` og fortsettelsen i ord.
- Blokker og «+N flere» er `<button>`, klikkmål ≥ 44 px; tabulatorrekkefølge: ukerad, mandag–søndag, blokker, så «+N flere».
- React-nøkler med aktivitetens `id`. Titler er ren tekst (AD-13). Ukedager og datoer bare via `shared/dato.ts`, kategorier bare fra `shared/kategorier.ts`.
- `type ApneAktivitet = (id: string, utloser: HTMLElement) => void;` — `App` eier funksjonen og «åpen aktivitet»; F2 får den som egenskap.
- Bare CSS-variablene fra `global.css`; ingen kategorifarger; ny mikrotekst merkes [FORELØPIG].

**Never:** dagsoversikt (2.3), F3 eller andre modaler (2.4), dra-og-slipp, tidsluker, nye avhengigheter, serverendringer, nye hurtigtaster.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior |
|---|---|---|
| Én dag | Ø «Skyteøvelse» 24.03.2026, mars | blokk i uke 13 tirsdag; navn «Skyteøvelse, Øvelser og oppdrag, 24.03.2026» |
| To uker | 02.03–13.03.2026 | uke 10 «forts. →» (7 dager); uke 11 «← forts.» (man–fre) |
| Begge veier | 16.02–03.03.2026, mars | uke 9 begge merker; uke 10 «← forts.» (man–tir) |
| Månedsskifte | 29.09–02.10.2026 | uke 40 i september og oktober, alle fire dager; én `id` |
| Årsskifte | 30.12.2026–02.01.2027 | uke 53 i desember 2026 og januar 2027 |
| M6-1 | 01.04–02.04.2026 | ikke i mars; vises i april |
| Antall | 0, 2, 3, 5 samme dag | 0/2/2/2 blokker; ingen, ingen, «+1», «+3 flere» |
| Entall | N = 1 | tilgjengelig navn «+1 flere aktivitet torsdag 12. mars 2026» [FORELØPIG] |
| Plass frigjøres | P man, Q man, X man–ons, Y ons | man: P, Q, «+1»; tir: X begynner, merket «← forts.»; ons: X og Y, ingen «+N» |
| Utenfor måneden | tre aktiviteter på en dag i nabomåneden | to blokker, ingen «+N flere» |
| HTML i tittel | `<b>Øvelse</b><script>alert(1)</script>` | vises bokstavelig |

**Avklart (Lars 2026-12-04):**
- Flerdagsaktivitet uten ledig plass på radens første dag: blokken begynner den første dagen det blir plass og blir stående ut sin periode i raden; dagene før teller den i «+N flere»; sen start merkes «← forts.», i tilgjengelig navn «startet tidligere» [FORELØPIG].
- Akseptansekriteriene skal fortsatt oppfylles, og kravene til synlighet svekkes ikke. Plassene tildeles derfor dag for dag fra venstre, slik at en dag med høyst to aktiviteter alltid viser alle som blokker.
- Lange titler brytes, og raden vokser; ingenting avkortes.
- Blokker og «+N flere» kobles til `App` uten synlig resultat til 2.3 og 2.4 finnes. De nødvendige koblingene skal virke før endelig ferdigstilling.

</frozen-after-approval>

## Code Map

2.1 er ikke implementert; stiene under `client/src/maned/` følger spec-2-1.

- `shared/dato.ts` -- `ukerIManed` (2.1), `bererManed`, `leggTilDager`, `ukedag`, `formaterPeriode`
- `shared/kategorier.ts` -- `KATEGORIER` (kode og navn); `shared/api.ts` -- `Aktivitet`
- `client/src/maned/Manedsrutenett.tsx` -- tabellen fra 2.1 (radoverskrift «Uke N», tom-melding)
- `client/src/maned/Manedsnavigasjon.tsx` -- sidetittelen; får `data-fokusmaal="maned"`
- `client/src/arshjul/aktiviteterPerManed.ts` -- mønster for ren beregning med `bererManed`
- `client/src/App.tsx` -- eier plan og visningsvalg
- `tests/client/planeksempler.ts` -- testdata
- `ux-designs/…/mockups/key-f2-manedsvisning.html` -- tilstand A, 20 aktiviteter

## Tasks & Acceptance

**Execution** (test først):
- [ ] `client/src/maned/beregnManedsrutenett.ts`, `tests/client/beregnManedsrutenett.test.ts` -- `(aktiviteter, ar, maned)` → per ukerad blokksegmenter (aktivitet, første/siste dag, `fortsFra`, `fortsTil`) og per dag alle aktiviteter i rekkefølge, synlige blokker og `flere`; matrisen, rekkefølgen, og egenskapstest på generert plan med 20 aktiviteter: «synlige + N = antall» og «hver aktivitet som berører måneden er blokk eller telt på minst én dag i måneden»; uavhengig av inndataenes rekkefølge
- [ ] `client/src/maned/Aktivitetsblokk.tsx` + CSS, test -- tekst, merker, tilgjengelig navn, ren tekst, `onApneAktivitet(id, knappen)`
- [ ] `client/src/maned/Manedsrutenett.tsx` + CSS, test -- blokker spenner over dagene sine; DOM i startdagens celle; «+N flere» med `onApneDag(dato, knappen)`; tabulatorrekkefølge
- [ ] `client/src/aktivitet/apneAktivitet.ts`, `client/src/App.tsx`, `tests/client/App.test.tsx` -- typen; `App` setter fokus på `utloser` (Safari) og lagrer `id`
- [ ] `client/src/maned/Manedsnavigasjon.tsx` -- `data-fokusmaal="maned"`
- [ ] `README.md` -- status

**Acceptance Criteria** (utover `epics.md` og matrisen):
- Given ny aktivitet lagres fra F2, when planen oppdateres, then den vises i rutenettet uten omlasting [auto]
- Given en aktivitet med flere blokker, when telling gjøres, then den teller som én (per dag og i planen) [auto]

## Implementation Notes

## Spec Change Log

**2026-12-04 – anbefalte løsninger godkjent av Lars Tellef Risøy.** «Jeg godkjenner alle anbefalte løsninger og dokumenterte avvik for 2.2–2.6 som er presentert i beslutningsoversikten.» «Disse beslutningene godkjenner de presenterte løsningene, men erstatter ikke obligatorisk menneskelig spesifikasjonsgjennomgang der denne gjenstår.» Stablingen 2.1 → 2.2 → 2.3 → 2.4 → 2.5 → 2.6 på separate brancher er godkjent. **CHECKPOINT 1 for spesifikasjonen gjenstår; status er `draft`.**

## Review Triage Log

## Design Notes

- Egenskapstest i tillegg: for hver dag med høyst to aktiviteter er alle synlige som blokker, og dagen har ingen «+N flere».
- Ferdigstilling: storyen settes ikke til `done` før «+N flere» åpner dagsoversikten (2.3) og blokkene åpner detaljene (2.4) i integrert kode. `epics.md` krever 2.2 merget før 2.4 ferdigstilles; PR-en for 2.2 kan derfor merges med status `review`, og `done` settes etter den integrerte kontrollen.

- Regelen for sen start (avklart 4.12) er enkel per dag: blokker som alt har plass, beholder den; ledige plasser fylles i rekkefølgen. Da får hver aktivitet høyst én sammenhengende blokk per rad.
- Mocken skriver datoer i blokkene og «forts. neste uke →»; `epics.md` («Tittel [Kode]», «forts. →») følges.
- Bygger på umerget 2.1: krever egen godkjenning av stablingen; merges etter 2.1.

## Verification

**Commands:**
- `npm test`, `npm run typecheck`, `npm run build` -- alle grønne

**Manual checks** (story-eier; ikke verifisert før resultat er notert):
- Edge og Chrome, 1920 × 1080: mars 2026 med 20 aktiviteter; flerdagsblokker over riktige dager også ved 125 % og lange titler; gråtoner; projektor [VALIDERES]
- Bare tastatur: rekkefølgen, synlig fokusring, ingen ring etter museklikk
- Windows Narrator: blokkenes og «+N flere» sine navn, fortsettelsen opplest
- NFR-6: månedsbytte under 1 s med testmengden i testplanen
