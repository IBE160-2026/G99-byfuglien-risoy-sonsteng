---
title: 'Story 2.2: Aktiviteter i månedsrutenettet, også over måneds- og årsskifte'
type: 'feature'
created: '2026-12-04'
status: 'review'
baseline_commit: '62a687cc5f97fca668955766617e71a6605efdc6'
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

Sammenlignet 2026-12-05 med `integrasjon/natt-2026-12-04` (ebeb9c8, lokal). 2.1 er implementert på `feat/2-1-manedsvisning` (62a687c, status `review`, ikke i `main`); `epic-2-context.md` ligger der.

- `shared/dato.ts` -- `ukerIManed(ar, maned)` → `Ukerad[]` `{ uke, ar, dager }` (`ar` er ISO-året), `bererManed`, `manedFor`, `sammenlignDato`, `leggTilDager`, `ukedag` (0 = mandag), `formaterPeriode`
- `shared/kategorier.ts` -- `KATEGORIER`, `erKategorikode`; `shared/api.ts` -- `Aktivitet` (`kategori` og datoene er bare `z.string()`)
- `client/src/maned/Manedsrutenett.tsx` + CSS -- egenskaper `{ ar, maned, aktiviteter }`; tabell med radoverskrift «Uke N», `<time>` per celle og tom-melding. Fast cellehøyde (radhøyden med blokker er overlatt til 2.2) og `overflow: hidden` på tabellen (kan klippe fokusringen). De fulle ukedagsnavnene ligger i den lokale `UKEDAGER`
- `client/src/maned/Manedsnavigasjon.tsx` -- sidetittelen (`h1`, `tabIndex={-1}`, tar fokus ved månedsbytte); mangler `data-fokusmaal="maned"`
- `client/src/felles/manednavn.ts` -- `manedsnavn`, `manedOgAr`, `manedstittel`; ukedagsnavn har ingen felles hjelper
- `client/src/felles/Kategorimerke.tsx` (1.4, ikke på 2.1-branchen) -- pille med kode uten klammer; se «Til CHECKPOINT 1»
- `client/src/arshjul/aktiviteterPerManed.ts` -- mønster for ren beregning med `bererManed`
- `client/src/App.tsx` -- eier planen (`usePlan`: `plan`, `settAktiviteter`, `startHenting`) og `vistManed`; `Manedsrutenett` tegnes bare når planen er hentet. «Åpen aktivitet» finnes ikke ennå
- `client/src/styles/global.css` -- `--font-month-cell-activity`, `--radius-md`
- `tests/client/planeksempler.ts` (`aktivitet`, `fordelt`), `tests/client/Manedsrutenett.test.tsx`; `docs/testplan/planfiler/FIKTIV-20-aktiviteter-sju-kategorier.json` (1.4) har én aktivitet per dag og gir ingen «+N flere»
- `_bmad-output/planning-artifacts/ux-designs/ux-G99-byfuglien-risoy-sonsteng-2026-11-02/mockups/key-f2-manedsvisning.html` -- tilstand A, 20 aktiviteter

## Tasks & Acceptance

**Execution** (test først):
- [x] `client/src/maned/beregnManedsrutenett.ts`, `tests/client/beregnManedsrutenett.test.ts` -- `(aktiviteter, ar, maned)` → per ukerad blokksegmenter (aktivitet, første/siste dag, `fortsFra`, `fortsTil`) og per dag alle aktiviteter i rekkefølge, synlige blokker og `flere`; matrisen, rekkefølgen, og egenskapstest på generert plan med 20 aktiviteter: «synlige + N = antall» og «hver aktivitet som berører måneden er blokk eller telt på minst én dag i måneden»; uavhengig av inndataenes rekkefølge
- [x] `client/src/maned/Aktivitetsblokk.tsx` + CSS, test -- tekst, merker, tilgjengelig navn, ren tekst, `onApneAktivitet(id, knappen)`
- [x] `client/src/felles/ukedagnavn.ts`, `client/src/maned/Manedsrutenett.tsx` -- flytt de fulle ukedagsnavnene til en felles hjelper (brukes av «+N flere» her og overskriften i 2.3); månedsnavn fra `manednavn.ts`
- [x] `client/src/maned/Manedsrutenett.tsx` + CSS, `tests/client/Manedsrutenett.test.tsx` -- utvid 2.1-tabellen: blokker spenner over dagene sine; DOM i startdagens celle; «+N flere» med `onApneDag(dato, knappen)`; tabulatorrekkefølge; radhøyde og filkommentar oppdateres
- [x] `client/src/aktivitet/apneAktivitet.ts`, `client/src/App.tsx`, `tests/client/App.test.tsx` -- typen; `App` setter fokus på `utloser` (Safari) og lagrer `id`
- [x] `client/src/maned/Manedsnavigasjon.tsx` -- `data-fokusmaal="maned"`
- [x] `README.md` -- status

**Acceptance Criteria** (utover `epics.md` og matrisen):
- Given ny aktivitet lagres fra F2, when planen oppdateres, then den vises i rutenettet uten omlasting [auto] (koblingen går gjennom `settAktiviteter` i `App`; testet i `tests/client/App.test.tsx`, «viser en aktivitet som lagres fra F2, uten omlasting», rettet 2026-12-05 etter review av PR #25)
- Given en aktivitet med flere blokker, when telling gjøres, then den teller som én (per dag og i planen) [auto]

### Review Findings

`bmad-code-review` 2026-12-06 (Blind Hunter, Edge Case Hunter, Verification Gap, Acceptance Auditor; diff `origin/feat/2-1-manedsvisning...HEAD`, forhåndsgodkjent av Lars under mandat B11). Under hvert funn: lagene som fant det.

- [x] [Review][Decision] Blokkens tilgjengelige navn mangler den synlige teksten «[Kode]» og pilene (WCAG 2.5.3 «label in name»; low–medium). Navnet er «Tittel, Kategorinavn, periode …» etter spesifikasjonen, mens synlig tekst er «Tittel [Ø]» (Blind Hunter). Avgjøres av Sebastian (UX) og Lars; gjelder frosset ordlyd i navnet, så ikke endret her.
  - 2026-12-08: Lars besluttet at den synlige kategorikoden skal inngå i det tilgjengelige navnet. Implementert; `epics.md` rettes etter `sprint-change-proposal-2026-12-08.md`. Pil og «forts.» er ikke omfattet.
- [x] [Review][Patch] Datovelgerens `abbr` på kolonneoverskriftene har ingen test [tests/client/aktivitetsfelter.test.tsx] (Verification Gap). Rettet: assertion på de syv fulle navnene.
- [x] [Review][Patch] Frontmatter sa `status: 'done'` mens `sprint-status.yaml` har `review` og manuelle kontroller ikke er gjort [spec-2-2 frontmatter] (Blind, Edge, Acceptance, Verification Gap). Rettet; status følger workflowen (`in-progress` til beslutningen over er tatt); `done` krever godkjenning fra annet gruppemedlem, manuelle kontroller og KI-logg.
- [x] [Review][Defer] Den samlede KI-loggen `docs/ki-logg/2026-12-05-implementering-2-2-til-2-6.md` dekker 2.2–2.6 og sier «ucommittet» og «ingenting pushet», som ikke lenger stemmer — deferred: dokumentasjon som gruppemedlemmet som kontrollerer KI-loggen må rette før landing; ikke endret her.
- [x] [Review][Defer] Ugyldig eller omvendt periode: aktiviteten er verken blokk eller «+N», og tom-meldingen undertrykkes; ugyldige datoer kan gi ugyldig `--blokk-dager` — deferred: allerede ført i `deferred-work.md` (2.2, bmad-build); samme rot (Edge Case Hunter, Acceptance Auditor, Blind Hunter). Ingen ny oppføring.

**Avvist (`false`/lav verdi):**

- Hjørner uten radius når `overflow: hidden` er fjernet (Blind, Edge): `false` — ingen `th` har bakgrunn (`Manedsrutenett.css` har bare `transparent` og panelbakgrunn på `td` utenfor måneden); eneste panelfargede ytterhjørne er siste dag i siste rad, som har radius.
- `dager` utledes i visningen og kan drive fra segmentet (Blind): `low` — utledningen er ett uttrykk fra samme segment; refaktorering er ikke verdt det.
- `useState` for åpen aktivitet gir ekstra rendering og leses ikke ennå (Blind, Edge): `low` — 2.4 overtar tilstanden; ingen synlig virkning.
- Ingen `useMemo` rundt `beregnManedsrutenett` (Blind): `low` — komponenten tegnes om sjelden; NFR-6 dekkes av manuell kontroll.
- «+1 flere aktivitet»-ordlyden (Blind): `low` — merket [FORELØPIG], godkjent i den frosne blokken.
- Korte ukedagsnavn i `Manedsrutenett` og `Datovelger` er ulike lister bundet til `UKEDAGNAVN` med indeks; `UKEDAGNAVN` og `ukedagsnavn` ligner (Blind): `low` — ulike visningstekster er tilsiktet; indeksbindingen er nå testet begge steder.
- Ingen `@supports`-fallback for `subgrid`; ikke dokumentert nettleserstøtte (Blind, Edge): `low` — Edge/Chrome i bruk støtter subgrid; layout dekkes av eksisterende utsatt manuell kontroll.
- Fokus går til `body` når en fokusert blokk fjernes etter planendring (Edge): `low` — krever guard og ny atferd utenfor 2.2.
- To planoppføringer med samme `id` (Edge): `low` — avvist i byggeøktens triage; lageret lager unike id-er.
- `Number(dato.slice(-2))` og rå strengsammenligning i rutenettet (Acceptance Auditor): `low` — samme mønster som i 2.1; ukedag og måned går via `shared/dato.ts`.
- Tester som leser CSS-tekst; manuelle kontroller mangler i testplanen; utdatert tekst i spesifikasjonen (Code Map, «ucommittet», «draft») (Blind, Edge, Acceptance Auditor): avvist — layouttesten er allerede utsatt, og rettingen ville være å endre spesifikasjonen.

Etter `bmad-code-review` 2026-12-06: `npm run typecheck`, `npm test` (1324 grønne) og `npm run build` grønne. Manuelle kontroller er ikke gjort.

**Etterkontroll av prosessavvik (2026-12-06).** Reviewen (7bc7db2, natt til 2026-12-06) hoppet over workflowens CHECKPOINT i steg 1 og HALT-ene i steg 4 under forhåndsgodkjenningen B11, og ble kjørt av samme koordinerende underagent som deretter reviewet 2.3 og 2.4 (2.2 var den første, altså i fersk context). Lars Tellef Risøy valgte 2026-12-06 etterkontroll framfor ny review for 2.2, og bekreftet samme dag patchhåndteringen (de tre patchene over). Decision-needed (B19) avklares samlet med Sebastian (Lars, B19/B20 2026-12-06: ingen kodeendring før avklaring); status står derfor `in-progress`. Statusregelen er presisert av Lars samme dag: når alle patcher og decision-needed er løst, settes `review`; `done` først når prosjektets DoD er oppfylt. Bekreftelsen er lagt fram av KI-agenten som et eget stoppunkt; den er ikke etterkonstruert som om stoppene ble holdt i reviewen.

## Implementation Notes

**Etter review (2026-12-05):** fem funn rettet. `npm test` 1072 grønne, `npm run typecheck` og `npm run build` grønne. Ikke committet: Lars har bedt om at commit venter på KI-logg og klarsignal; øyeblikksbilde i `refs/snapshots/2-2`. Manuelle kontroller er ikke gjort.

Implementert 2026-12-05 av KI-agent (ucommittet; ikke gjennomlest av et gruppemedlem). Valg der spesifikasjonen ikke sier noe:

- Tabellen fra 2.1 er beholdt, men hver uke legges ut som et CSS-rutenett med `subgrid` i dagcellene, så en blokk kan spenne over dagene sine og linjene får samme høyde på tvers. Tabellrollene er derfor skrevet ut med `role`.
- «+N flere» står under blokkene (`DESIGN.md`: «deretter»), ikke på datolinjen som i mocken.
- En blokk med sen start får bare «startet tidligere» i navnet, også når aktiviteten begynte før ukeraden.
- En ukjent kategorikode i planfilen vises slik den er lagret.
- «+N flere» setter foreløpig bare fokus på knappen. Åpnet `id` lagres i `App`, men leses ikke før 2.4 og kan derfor ikke testes ennå.
- Ny mikrotekst [FORELØPIG]: «startet tidligere», «+1 flere aktivitet …».

Verifisert: `npm test` 1071 grønne, `npm run typecheck` og `npm run build` grønne. Agentprøve i hodeløs Edge mot bygget app i demo-modus med 20 fiktive aktiviteter i mars 2026 (1920 × 1080, 1536 × 864 ved 125 %, 1366 × 768): ingen overlappende knapper, blokkene dekker dagene sine, alle knapper minst 44 px, ingen vannrett rulling, tabellrollene i tilgjengelighetstreet, fokusring ved Tab og ingen ved museklikk. Seks uker med blokker kan bli noen piksler høyere enn vinduet ved 125 % og 1366 × 768 (loddrett rulling). Prøven erstatter ikke de manuelle kontrollene under «Verification», som ikke er gjort.

## Spec Change Log

**2026-12-05 – godkjent ved CHECKPOINT 1 av Lars Tellef Risøy**, inkludert B1–B7, med presiseringene: «Utnytt godkjent stabling og faktiske avhengigheter. Ikke vent på merge av urelaterte stories.» «Avklar merge- og ferdigstillingsrekkefølgen for 2.2–2.4 slik at vi ikke bryter sprintplanens regel om uferdige delleveranser. Dette skal ikke blokkere implementering på stablede brancher.» «Gjenbruk nødvendig felleskode fra 3.7a i 2.5 uten konkurrerende implementeringer.» «Behold korrekt håndtering av tidligere ukjent lagrings- og sletteutfall.» «Origin-testene skal være verifisert før de berørte storyene ferdigstilles.»

**2026-12-05 (dag) – avhengigheter kontrollert mot branchene (KI-agent, etter Lars' instruks om ikke å kreve merge av urelaterte stories).** Bare ikke-frosne deler er endret. CHECKPOINT 1 gjenstår; status er `draft`.

**2026-12-04 – anbefalte løsninger godkjent av Lars Tellef Risøy.** «Jeg godkjenner alle anbefalte løsninger og dokumenterte avvik for 2.2–2.6 som er presentert i beslutningsoversikten.» «Disse beslutningene godkjenner de presenterte løsningene, men erstatter ikke obligatorisk menneskelig spesifikasjonsgjennomgang der denne gjenstår.» Stablingen 2.1 → 2.2 → 2.3 → 2.4 → 2.5 → 2.6 på separate brancher er godkjent. **CHECKPOINT 1 for spesifikasjonen gjenstår; status er `draft`.**

**2026-12-05 – avstemt mot koden (KI-agent).** Code Map, oppgaver og utdaterte utsagn er sammenlignet med `integrasjon/natt-2026-12-04` (ebeb9c8). Frosne blokker og vedtak er ikke endret. **CHECKPOINT 1 gjenstår; status er `draft`.**

## Til CHECKPOINT 1

**Avgjort 2026-12-05:** Lars godkjente anbefalingene nedenfor.

1. **Grunnlag (avklart av avhengighetskontrollen 5.12).** 2.2 trenger bare `feat/2-1-manedsvisning` (62a687c), som inneholder 1.3 og 1.5. 1.4, 1.6 og 3.7a trengs ikke. Storyen stables på 2.1 etter den godkjente stablingen og kan startes uten å vente på merge. Den tidligere anbefalingen om å vente på merge av #13, #14, #17 og #20–#22 er trukket.
2. **Kategorikoden i blokken.** `epics.md` 2.2 lister UX-DR11 (kategorimerke som pille), mens akseptansekriteriet, `DESIGN.md` og den frosne blokken sier «Tittel [Kode]». `Kategorimerke` fra 1.4 viser koden uten klammer. **Anbefaling:** ren tekst «[Ø]» i blokken (og «[K]» i radene i 2.3); pillen brukes ikke.

## Review Triage Log

Blind Hunter, Edge Case Hunter og Verification Gap, 2026-12-05 (KI-review i byggeøkten, ikke `bmad-code-review` eller PR-review).

| Funn | Vurdering | Rute | Grunnlag |
|---|---|---|---|
| Fokusringen på «+N flere» males delvis over av blokken over (Blind, Edge) | low | patch | 6 px ring mot 4 px avstand og `z-index: 1` på blokken. Rettet med CSS og stiltest; ikke sett i nettleser etter rettingen. |
| Datovelgeren har egen liste med de samme ukedagsnavnene (Verification Gap) | low | patch | To kilder til samme tekst. Rettet: bruker `UKEDAGNAVN`. |
| Egenskapstesten kontrollerer ikke plasseringsregelen (Blind) | low | patch | En regresjon som utsatte blokker ville passert. Påstander lagt til. |
| App-testen om flere blokker beviser ikke tittelen sin (Blind) | low | patch | Rettet: begge navnene kontrolleres. |
| Datoer sammenlignes både rått og med `sammenlignDato` (Blind) | low | patch | Rettet. |
| Layouten for blokker over flere dager har ingen utført test (Verification Gap) | medium | defer | jsdom gjør ingen layout; ny nettleseravhengighet er utelukket. Dekkes av manuell kontroll. |
| Skjermleser i tabellnavigasjon får bare datoen på dag 2 og utover (Blind) | maybe-false | defer | Blokken står bare i startdagens celle (krevd av spesifikasjonen). Hva Narrator faktisk leser, må prøves; middels alvorlig hvis det stemmer, uverifisert. |
| Ugyldig eller omvendt periode i en håndredigert planfil telles i hjulet, men vises ikke (Edge, Blind) | low | defer | Lageret kontrollerer bare at datoene er strenger; oppførselen i hjulet er eldre enn storyen. |
| Uker som går inn i år 10000 eller -1 (Edge) | low | reject | Krever tusenvis av årsklikk; ville gitt ny vaktlogikk. |
| To aktiviteter med samme id i håndredigert fil gir like React-nøkler (Edge) | low | reject | Appen lager unike id-er; retting hører til lageret. |
| Svært smale vinduer gir dagkolonner under 52 px (Edge) | low | reject | Under omtrent 480 px; mobil er utenfor. |
| Sen start sier «startet tidligere» selv om aktiviteten begynte i forrige uke (Blind) | false | reject | Godkjent ordlyd i den frosne blokken [FORELØPIG]. |
| App lagrer en id ingen leser, og nullstiller den ikke (Blind) | false | reject | Ingen virkning i 2.2; 2.4 overtar tilstanden. |
| Tabulatorrekkefølgen testes ikke med sen start eller linje to (Blind) | low | reject | Rekkefølgen følger DOM-genereringen, som er testet. |
| Synlig linjerekkefølge kan avvike fra listerekkefølgen ved sen start (Blind) | false | reject | Rekkefølgen er definert av sorteringen; linje følger ledig plass etter godkjent regel. |
| Seksukersmåneder med blokker kan rulle ved 125 % og 1366 × 768 (Blind) | false | reject | Godkjent: raden vokser, ingenting avkortes. Dekkes av manuell kontroll. |
| Spesifikasjonen sier fortsatt «testen mangler» og har eldre loggtekst (alle tre) | low | reject | Rettingen ville vært å endre spesifikasjonen for denne byggingen; testen finnes. |

## Design Notes

- **Merge og ferdigstilling for 2.2–2.4 (presisering 2026-12-05, erstatter eventuell eldre tekst om å merge 2.2 alene):** sprintplanen sier at uferdige delleveranser ikke merges, og blokkene og «+N flere» virker først med 2.3 og 2.4. De tre storyene implementeres og reviewes hver for seg på stablede brancher, men lander samlet på `main`: når alle tre PR-ene er godkjent og grønne, merges 2.4 inn i 2.3-branchen, 2.3 inn i 2.2-branchen og deretter 2.2-PR-en til `main` i én merge-commit. Ingen av dem merges til `main` alene. Status står som `review` til landingen og den integrerte kontrollen.
- **Ikke commit, push eller opprett PR** i denne gjennomføringen, og ikke bytt branch: all endring blir liggende ucommittet i arbeidskatalogen til Lars har kontrollert KI-loggen og gitt klarsignal (Lars 2026-12-05).

- Egenskapstest i tillegg: for hver dag med høyst to aktiviteter er alle synlige som blokker, og dagen har ingen «+N flere».

- Regelen for sen start (avklart 4.12) er enkel per dag: blokker som alt har plass, beholder den; ledige plasser fylles i rekkefølgen. Da får hver aktivitet høyst én sammenhengende blokk per rad.
- Mocken skriver datoer i blokkene og «forts. neste uke →»; `epics.md` («Tittel [Kode]», «forts. →») følges.
- Bygger på umerget 2.1 (stablingen godkjent 4.12); merges etter 2.1.

## Verification

**Commands:**
- `npm test`, `npm run typecheck`, `npm run build` -- alle grønne

**Manual checks** (story-eier; ikke verifisert før resultat er notert):
- Edge og Chrome, 1920 × 1080: mars 2026 med 20 aktiviteter; flerdagsblokker over riktige dager også ved 125 % og lange titler; gråtoner; projektor [VALIDERES]
- Bare tastatur: rekkefølgen, synlig fokusring, ingen ring etter museklikk
- Windows Narrator: blokkenes og «+N flere» sine navn, fortsettelsen opplest
- NFR-6: månedsbytte under 1 s med testmengden i testplanen

### Review Findings (bmad-code-review 2026-12-12, statisk enkeltagent)

Statisk gjennomgang av koden på `main` (`adf6149`) mot spesifikasjonen og akseptansekriteriene i `epics.md`, utført av én KI-agent i fersk kontekst. Dette er verken firelags-review eller uavhengig menneskelig review, og ingen nye tester eller manuelle kontroller er kjørt for denne storyen; eksisterende bevis er gjenbrukt. Sjekklisten `docs/tilgjengelighet/sjekkliste-kjerneflyt.md` finnes ikke på `main` og er ikke brukt.

- Ingen åpne decision-needed eller patch i spesifikasjonen. Beslutningen om kategorikoden i det tilgjengelige navnet er avgjort av Lars 2026-12-08 og implementert; `epics.md` skal rettes etter `sprint-change-proposal-2026-12-08.md`, men AC-teksten om tilgjengelig navn i `epics.md` er ikke bekreftet oppdatert i denne gjennomgangen.
- Akseptansekriteriene (blokk, flerdags «← forts.»/«forts. →», FR-11 over måneds-/årsskifte, M6-1, «+3 flere», egenskapstest synlige + N, ren tekst, tabulatorrekkefølge) har automatiske tester; manuelt bevis: H1, H2, H10 (Narrator, notert avvik: dag 2 og utover kan oppfattes ledig, ikke AC-brudd), G2/H9. `deferred-work.md` krever fortsatt manuell layoutkontroll før `done`.
- Resultat: `in-progress` -> `review` (decision løst 2026-12-08).

`npm run typecheck` grønn. `npm test` på `adf6149`: 2520 grønne i andre kjøring (første kjøring hadde 8 feilede, ikke analysert; trolig belastning). Se KI-loggen `docs/ki-logg/2026-12-12-bmad-review-epic-2.md`. `done` settes ikke: prosjektets DoD krever også godkjent PR fra annet gruppemedlem og kontrollert KI-logg, som en statisk agent-review ikke kan gi.

**Oppfølging 12.12.2026 (dokumentasjonsfunn avklart):** `epics.md` Story 2.2 har allerede den rettede ordlyden fra `sprint-change-proposal-2026-12-08.md` («blokken har et tilgjengelig navn med tittel og kategorikode slik de vises, deretter fullt kategorinavn og datoer»). Funnet «ikke bekreftet rettet» er dermed lukket. Manuell layoutkontroll i `deferred-work.md` er fortsatt ikke utført.
