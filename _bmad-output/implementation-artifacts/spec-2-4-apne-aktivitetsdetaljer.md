---
title: 'Story 2.4: Åpne aktivitetsdetaljer'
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

**Problem:** Troppssjefen kan ikke åpne en aktivitet og se ansvarsområde og merknader.

**Approach:** F3 som lesevisning i den felles modalen for F3–F5, åpnet gjennom `ApneAktivitet`, som blokkene (2.2) og radene i dagsoversikten (2.3) kaller.

## Boundaries & Constraints

**Always:**
- Kriteriene for Story 2.4 i `epics.md` gjelder ordrett.
- Test først (TDD) for alt som kan verifiseres automatisk.
- Godkjent grensesnitt: `type ApneAktivitet = (id: string, utloser: HTMLElement) => void`. `App` eier åpen aktivitet og modaltilstanden; én modal for F3–F5, med innholdet styrt av en `visning` (`'detaljer'` nå).
- `App` setter fokus på `utloser` før modalen åpnes (Safari fokuserer ikke knapper ved klikk).
- Fokus etter lukking: `utloser` hvis den står i dokumentet; ellers `[data-fokusmaal="dagsoversikt"]`; ellers `[data-fokusmaal="maned"]`. Aldri et fjernet element.
- Aktiviteten slås opp i planen på `id`; blokker og rader bruker `id` som React-nøkkel. Åpning gjør ingen API-kall.
- All brukertekst vises som ren tekst; merknader med `white-space: pre-wrap`. Bare feltene i AD-4.
- Bare CSS-variablene fra `global.css`; ny mikrotekst merkes [FORELØPIG].

**Never:** «Rediger» og «Slett» (2.5, 2.6), nye modaler eller fokusfeller, blokker og dagsoversikt (2.2, 2.3), serverendringer, nye avhengigheter.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior |
|---|---|---|
| Åpning | `apne(id, blokk)` | «Aktivitetsdetaljer»: Tittel, Startdato, Sluttdato, Kategori, Ansvarsområde, Merknader; «Lukk» |
| Formater | 2026-03-02 – 2026-03-13, kategori Ø | «02.03.2026», «13.03.2026», «Ø – Øvelser og oppdrag» |
| Avsnitt | «Første avsnitt.\n\nAndre avsnitt.\nNy linje.» | linjeskiftene bevart |
| HTML som tekst | `<script>alert(1)</script>`, `<b>fet</b>` | vises bokstavelig; ingen elementer lages |
| Tom merknad | `""` | «Ingen merknader» [FORELØPIG] |
| Lang tekst | 5 000 tegn; lang tittel uten mellomrom | brytes; modalen kan rulles; ingen vannrett rulling |
| Ukjent verdi i planfilen | ukjent kategorikode eller ugyldig dato | lagret verdi vises som den er; ingen krasj |
| Lukk / Esc | utløseren finnes | modalen lukkes; fokus på utløseren; visning uendret |
| Utløser borte | dagsoversikt finnes / finnes ikke | fokus på dagsoversiktens / månedens overskrift |
| `id` forsvinner | planen byttes mens F3 er åpen | modalen lukkes med samme returregel |
| Ukjent `id` ved åpning | `apne('finnes-ikke', el)` | ingenting åpnes |

**Avklart (Lars 2026-12-04):** innledende fokus i F3 står på selve dialogen [FORELØPIG, Sebastian].

</frozen-after-approval>

## Code Map

Sammenlignet 2026-12-05 med `integrasjon/natt-2026-12-04` (ebeb9c8, lokal): 1.6 med rettelsene av lagringsmelding og fokus (d3394eb), 1.4 og 2.1; ingen av dem er i `main`. 2.2 og 2.3 er ikke implementert.

- `client/src/App.tsx` -- eier planen (`usePlan`), `vistManed`, `skjemaApent` og lagret-meldingen; får åpen aktivitet `{ id, utloser, visning }` (2.2 innfører `id`)
- `client/src/felles/Modal.tsx` -- `tittel`, `onLukk`, `escSperret`, `initialFokus`. Husker fokusert element ved åpning og gir fokus tilbake bare hvis det er tilkoblet; reservemålet settes av eieren etter lukking (layout-effekt). Uten `initialFokus` får første kontroll fokus, og dialogelementet kan ikke pekes ut utenfra: fokus på selve dialogen krever en liten utvidelse
- `client/src/felles/Modal.css` -- modallaget ruller; bryting av lange ord må innholdet selv sørge for
- `shared/dato.ts` (`formaterDato`, `erGyldigDato`; `formaterDato` gir meningsløs tekst for en ugyldig verdi), `shared/kategorier.ts` (`KATEGORIER`, `erKategorikode`; «kode – navn» som i `felter/Kategorifelt.tsx`)
- `client/src/felles/Kategorimerke.tsx` (1.4) -- trengs ikke; F3 viser «kode – navn» som tekst
- `client/src/aktivitet/NyAktivitetModal.tsx` -- har den lokale `stoppHoldtEnter`; `App.tsx` stopper holdt Enter på «Ny aktivitet»
- Mocks: F3 har ingen HTML-mock; `_bmad-output/planning-artifacts/ux-designs/ux-G99-byfuglien-risoy-sonsteng-2026-11-02/wireframes/flow-f2-f3-manedsvisning-v3-2026-11-03.forhandsvisning.png` (ikke gjennomgått for dette utkastet)

## Tasks & Acceptance

**Execution** (test først):
- [x] `client/src/aktivitet/Aktivitetsdetaljer.tsx` + CSS, `tests/client/Aktivitetsdetaljer.test.tsx` -- ren lesevisning (aktivitet inn, `onLukk`); definisjonsliste; matrisens format-, tekst- og verdirader (`formaterDato` bare når `erGyldigDato`, kategorinavn bare når `erKategorikode`)
- [x] `client/src/felles/Modal.tsx`, `tests/client/Modal.test.tsx` -- innledende fokus kan settes på selve dialogen; øvrig atferd uendret
- [x] `client/src/aktivitet/AktivitetModal.tsx`, test -- den felles modalen på `felles/Modal` med `visning`; tittel og innledende fokus
- [x] `client/src/aktivitet/useApenAktivitet.ts`, test med to falske utløsere og fokusmål -- `ApneAktivitet`, lukking, reservefokus, `id` borte
- [x] `client/src/App.tsx`, `tests/client/App.test.tsx` -- koble hooken og modalen; gi `apneAktivitet` til F2
- [x] Etter 2.2/2.3: koble blokker og rader; tester for klikk, Enter, mellomrom, rad, flerukesaktivitet fra begge blokkene, `fetch` ikke kalt; holdt Enter på «Lukk» åpner ikke på nytt (`client/src/felles/stoppHoldtEnter.ts`, se Design Notes; bruk den på blokker og rader)

**Acceptance Criteria:** `epics.md` Story 2.4; matrisen over.

### Review Findings

`bmad-code-review` 2026-12-06 (Blind Hunter, Edge Case Hunter, Verification Gap, Acceptance Auditor; diff `origin/feat/2-3-dagsoversikt...HEAD`, forhåndsgodkjent av Lars under mandat B11). Ingen beslutningspunkter, og ingen funn av høy eller middels alvorlighet.

- [x] [Review][Patch] Appens test «en holdt Enter fra «Lukk» åpner ikke detaljene igjen» lovet mer enn den viste: den sjekket bare at tastetrykket stoppes [tests/client/App.test.tsx] (Verification Gap, Acceptance Auditor, Blind). Rettet: ærlig tittel, og testen kontrollerer at detaljene er lukket og at fokus står på blokken før og etter det stoppede tastetrykket.
- [x] [Review][Patch] README sa «alle de lagrede feltene», men `id` vises ikke [README.md] (Blind). Rettet til feltene som vises.
- [x] [Review][Patch] Frontmatter sa `status: 'done'` mens `sprint-status.yaml` sa `review` og manuelle kontroller ikke er gjort [spec-2-4 frontmatter] (alle lag). Rettet til `review`.
- [x] [Review][Defer] Narrator kan lese bare «Aktivitetsdetaljer» ved åpning (Blind) — deferred: allerede ført i `deferred-work.md` (2.4, bmad-build); uverifisert, prøves manuelt. Ingen ny oppføring.

**Avvist (`false`/lav verdi):**

- Planen går fra `klar` til `henter`/`feil` mens F3 er åpen og lukker modalen (Blind): `low` — kan i dag bare skje ved et sent svar, som er testet; ingen annen vei til en ikke-klar plan med åpen modal.
- `useLayoutEffect` uten avhengigheter og dobbel fokussetting ved lukking (Blind, Edge): `false`/`low` — bevisst (kommentert) og beskyttet av `returTil`; andre fokussetting er harmløs.
- Fokus havner ingen steder hvis alle mål mangler; `apneAktivitet` kalt mens en modal er åpen (Blind, Edge): `low` — månedsoverskriften finnes alltid i F2, og bakgrunnen er `inert` med modalen åpen.
- Tomt `tittel` eller `ansvarsomrade` gir tom `dd` (Edge): `low` — skjemaet krever tittel; spesifikasjonen sier at lagrede verdier vises som de er.
- Holdt Enter på «Lukk» og «+N flere» er ikke vernet i 2.4 (Edge): `false` — blokkene og radene, der gjentakelsen åpner på nytt, er vernet; «+N flere» ble vernet i 2.3.
- Enter og mellomrom åpner ikke verifisert ende til ende; åpningstid (NFR-6) ikke målt; rad og høyrestilt «Lukk» ikke sett i nettleser (Verification Gap, Acceptance Auditor, Blind): `low` — jsdom kan ikke aktivere knapper med tast; føres som manuelle kontroller i spesifikasjonen.
- `visning` styrer bare tittelen (Acceptance Auditor, Blind): `low` — bare én visning finnes; 2.5 og 2.6 utvider.
- Tre kopier av `stoppHoldtEnter` og dobbelt kategoriformat (Blind, Acceptance Auditor): `low` — kjent og beskrevet i Design Notes; samles når 1.6 og 2.5 kommer inn i stabelen.
- Fokus-og-tilstand ligger i hooken, ikke i `App` (Acceptance Auditor): `false` — `App` eier hooken; Design Notes sier at hooken overtar tilstanden.
- Utdatert prosesstekst i spesifikasjonen, manglende testplanoppføring, ingen KI-logg i diffen, manglende tester for flere åpne/lukke-sykluser (Blind, Edge, Acceptance Auditor): avvist — rettingen ville være å endre spesifikasjonen, KI-logg skrives ikke i denne økten, og syklusene er dekket av eksisterende hooktester.

Etter `bmad-code-review` 2026-12-06: `npm run typecheck`, `npm test` (1442 grønne) og `npm run build` grønne. Manuelle kontroller er ikke gjort.

## Implementation Notes

**Etter review (2026-12-05):** to funn rettet. Ikke committet: øyeblikksbilde i `refs/snapshots/2-4`, utgangspunkt `refs/snapshots/2-3`. Høyrestilt «Lukk» er ikke sett i nettleser. Manuelle kontroller (Chrome, Edge, projektor, Narrator, NFR-6) er ikke gjort.

**Utgangspunkt:** Story 2.2 og 2.3 ligger ucommittet i arbeidskatalogen (øyeblikksbilde `refs/snapshots/2-3`); diffen for 2.4 regnes mot den. Fullt kategorinavn hentes fra `client/src/felles/kategorinavn.ts`.

**Implementert 2026-12-05 av KI-agent (ucommittet; ikke gjennomlest av et gruppemedlem).** Testene ble skrevet og sett feile før implementeringen. `npm test` 1186 grønne (34 filer), `npm run typecheck` og `npm run build` grønne.

Valg der spesifikasjonen ikke sier noe:

- `Modal` har fått `initialFokus="dialog"`; dialogen får da fokus med `preventScroll`, så et langt innhold ikke åpnes rullet forbi tittelen.
- «Lukk» står til høyre under feltene, som i wireframen flow-f2-f3 panel C, der «Rediger»/«Slett» (senere stories) står til venstre [FORELØPIG, jf. Design Notes].
- En merknad med bare mellomrom eller linjeskift vises som «Ingen merknader»; andre merknader vises utrimmet.
- Ved ukjent `id` flyttes heller ikke fokus til `utloser`.
- Forsvinner `id`, glemmes den åpne aktiviteten: modalen kommer ikke tilbake om `id` dukker opp igjen.

**Automatisert nettleserkontroll** (hodeløs Edge 1920 × 1080 styrt over DevTools-protokollen, demo-modus med egen planfil og fiktive data): Enter og mellomrom på blokk åpner; innledende fokus på dialogen; holdt Enter på blokk og på «Lukk» gir verken lukking eller ny åpning; Tab går til «Lukk»; Esc og «Lukk» gir fokus tilbake til blokken; synlig fokus ved tastatur, ingen fokusring etter museklikk; lang tittel og lang merknad gir loddrett, men ikke vannrett rulling; ingen API-kall ved åpning eller lukking. Rad i dagsoversikten er ikke prøvd i nettleser. Dette erstatter ikke de manuelle kontrollene under.

## Spec Change Log

**2026-12-05 – godkjent ved CHECKPOINT 1 av Lars Tellef Risøy**, inkludert B1–B7, med presiseringene: «Utnytt godkjent stabling og faktiske avhengigheter. Ikke vent på merge av urelaterte stories.» «Avklar merge- og ferdigstillingsrekkefølgen for 2.2–2.4 slik at vi ikke bryter sprintplanens regel om uferdige delleveranser. Dette skal ikke blokkere implementering på stablede brancher.» «Gjenbruk nødvendig felleskode fra 3.7a i 2.5 uten konkurrerende implementeringer.» «Behold korrekt håndtering av tidligere ukjent lagrings- og sletteutfall.» «Origin-testene skal være verifisert før de berørte storyene ferdigstilles.»

**2026-12-05 (dag) – avhengigheter kontrollert mot branchene (KI-agent, etter Lars' instruks om ikke å kreve merge av urelaterte stories).** Bare ikke-frosne deler er endret. CHECKPOINT 1 gjenstår; status er `draft`.

**2026-12-04 – anbefalte løsninger godkjent av Lars Tellef Risøy.** «Jeg godkjenner alle anbefalte løsninger og dokumenterte avvik for 2.2–2.6 som er presentert i beslutningsoversikten.» «Disse beslutningene godkjenner de presenterte løsningene, men erstatter ikke obligatorisk menneskelig spesifikasjonsgjennomgang der denne gjenstår.» Stablingen 2.1 → 2.2 → 2.3 → 2.4 → 2.5 → 2.6 på separate brancher er godkjent. **CHECKPOINT 1 for spesifikasjonen gjenstår; status er `draft`.**

**2026-12-05 – avstemt mot koden (KI-agent).** Code Map, oppgaver og utdaterte utsagn er sammenlignet med `integrasjon/natt-2026-12-04` (ebeb9c8). Frosne blokker og vedtak er ikke endret. **CHECKPOINT 1 gjenstår; status er `draft`.**

## Review Triage Log

Blind Hunter, Edge Case Hunter og Verification Gap, 2026-12-05 (KI-review i byggeøkten, ikke `bmad-code-review` eller PR-review).

| Funn | Vurdering | Rute | Grunnlag |
|---|---|---|---|
| Merknad med bare mellomrom eller linjeskift gir tomt felt (Edge, Blind) | low | patch | «Ingen merknader» vises når den trimmede merknaden er tom; tester lagt til. |
| «Lukk» står til venstre, wireframen har den til høyre (Blind) | low | patch | Høyrestilt. |
| Fokus går til månedsoverskriften når aktiviteten flyttes mens F3 er åpen (Blind) | low | defer | Kan ikke skje i 2.4, som bare leser. Må håndteres i 2.5. |
| Skjermleser sier kanskje ikke hvilken aktivitet som åpnet (Blind) | maybe-false | defer | Middels hvis det stemmer; prøves med Narrator. |
| To aktiviteter med samme id viser den førstes detaljer (Edge) | low | reject | Appen lager unike id-er; håndredigert fil er lagerets ansvar. |
| Tomme felt fra planfilen vises tomme (Blind) | false | reject | Spesifikasjonen sier at lagrede verdier vises som de er. |
| Modalen lukkes uten melding når id forsvinner (Blind) | false | reject | Krevd av spesifikasjonen. |
| stoppHoldtEnter og kategoriformatet finnes fortsatt flere steder; visning styrer bare tittelen (Blind) | low | reject | Samles når 1.6 og 2.5 kommer inn i stabelen. |
| Testene viser mindre enn titlene sier; NFR-6 ikke målt (Blind) | low | reject | jsdom kan ikke aktivere knapper med tast; står i manuelle kontroller. |
| Baseline og branchbeskrivelse stemmer ikke med arbeidsmåten (Blind) | low | reject | Forklart i notatet. |

## Design Notes

- **Merge og ferdigstilling for 2.2–2.4 (presisering 2026-12-05, erstatter eventuell eldre tekst om å merge 2.2 alene):** sprintplanen sier at uferdige delleveranser ikke merges, og blokkene og «+N flere» virker først med 2.3 og 2.4. De tre storyene implementeres og reviewes hver for seg på stablede brancher, men lander samlet på `main`: når alle tre PR-ene er godkjent og grønne, merges 2.4 inn i 2.3-branchen, 2.3 inn i 2.2-branchen og deretter 2.2-PR-en til `main` i én merge-commit. Ingen av dem merges til `main` alene. Status står som `review` til landingen og den integrerte kontrollen.
- **Ikke commit, push eller opprett PR** i denne gjennomføringen, og ikke bytt branch: all endring blir liggende ucommittet i arbeidskatalogen til Lars har kontrollert KI-loggen og gitt klarsignal (Lars 2026-12-05).

- **Holdt Enter (5.12):** `stoppHoldtEnter` finnes bare i 1.6. 2.4 trenger ikke 1.6 ellers, så hjelperen legges i `client/src/felles/stoppHoldtEnter.ts` med samme atferd; 2.5, som henter inn 1.6, lar 1.6 bruke den samme.

- **Rekkefølge:** startes mot `ApneAktivitet`; ferdigstilles først når 2.2 og 2.3 er merget (`epics.md`). Til da kan ikke F3 nås i appen, og storyen merges ikke. Stablet på 2.3-branchen (stablingen 2.1 → 2.6 godkjent av Lars 2026-12-04). Typen `ApneAktivitet` ligger i `client/src/aktivitet/apneAktivitet.ts` (spec-2-2); `useApenAktivitet.ts` overtar tilstanden `App` fikk i 2.2.
- «Lukk» er sekundærknapp; plasseringen sammen med «Rediger»/«Slett» avgjøres i 2.5/2.6 [FORELØPIG].

## Verification

**Commands:** `npm test`, `npm run typecheck`, `npm run build` -- alle grønne

**Manual checks** (story-eier; ikke verifisert før resultat er notert):
- Edge og Chrome 1920 × 1080: dempet månedsvisning, lange merknader, ingen vannrett rulling; synlig fokus; ingen fokusring etter museklikk; projektor
- Narrator: dialogtittel, feltnavn med verdier, retur til blokk og rad
- NFR-6: åpning under 1 s med testmengden i testplanen
