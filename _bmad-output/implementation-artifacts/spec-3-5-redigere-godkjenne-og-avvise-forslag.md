---
title: 'Story 3.5: Redigere, godkjenne og avvise forslag'
type: 'feature'
created: '2026-12-09'
status: 'done'
baseline_commit: 'f2c1c60345b82fe5055907415473f1800e1d0aac'
route: 'dispatch'
review_loop_iteration: 0
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-3-context.md'
  - '{project-root}/_bmad-output/implementation-artifacts/spec-3-4-gjennomga-forslag-med-kildeutdrag.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** F7 fra 3.4 er skrivebeskyttet. Troppssjefen kan ikke rette et forslag, og kan verken godkjenne eller avvise det, så ingen forslag kan bli aktiviteter.

**Approach:** Det aktive forslaget blir et skjema med F4-feltkomponentene og feiloppsummeringen, og får «Godkjenn» og «Avvis». Gjennomgangstilstanden i `App` (AD-2) får redigerte verdier per forslag ved siden av et uforanderlig øyeblikksbilde av analysesvaret (#50). Feltstatus, merker, teller og sperre beregnes fra tilstanden. En eksportert avledning gir 3.7b formen `{ id, behandling, verdier }` med ISO-datoer eller `null`.

**Beslutninger:**
- Arkitekturføring #50 (Elias, godkjent av Lars 2026-12-09): kanoniske datoer i tilstanden er `ÅÅÅÅ-MM-DD` eller `null`. `Datofelt` gjenbrukes gjennom en tynn innpakning med ISO inn og ut og felles validator. «Endret av bruker» utledes ved sammenligning med et uforanderlig `initialSnapshot`.
- Sebastian (story-eier og UX-ansvarlig, 2026-12-09): når brukeren setter et felt tilbake til den opprinnelige KI-verdien, gjelder den opprinnelige KI-statusen igjen. Dette presiserer AC «KI-statusen gjelder ikke lenger»: den gjelder ikke så lenge verdien avviker fra KI-verdien.
- Ugyldig KI-dato: kanonisk verdi `null`. Den opprinnelige teksten, feltstatusen og årsaken bevares og vises.
- Sebastian (2026-12-09, alternativ A): datotekst som ikke er en gyldig dato, lagres per forslag som `datotekst` i gjennomgangstilstanden, ved siden av den kanoniske verdien `null`. Teksten blir derfor værende ved bytte av forslag. Den kanoniske verdien er fortsatt bare ISO eller `null`, og ingenting lagres utenfor minnet. Dette er en presisering av #50 punkt 2, som Elias er bedt om å bekrefte (PR #45). Ingen AD endres, og det kommer ingen ny feilkode.
- CHECKPOINT 1 (Sebastian, 2026-12-09): «Godkjenn og fortsett». Hele specen beholdes, selv om den er på omtrent 3 000 tokens, fordi storyen har ett mål.
- Sebastian har delegert mindre UX-presiseringer. Disse tekstene er [FORELØPIG]: overskriften i feiloppsummeringen «! N felt må rettes før godkjenning:», «Forslag N er godkjent.» / «Forslag N er avvist.» og «Alle forslag er behandlet.».

## Boundaries & Constraints

**Always:** Akseptansekriteriene i `epics.md` › Story 3.5 er bindende, med presiseringen over. Ingen egne valideringsregler: blokkerende status kommer bare fra `valider(…, { datoformat: 'visning' })` på gjeldende verdier, og den beregnes på nytt for alle felt, slik at avhengige felt oppdateres. For et felt som ikke er endret, gjelder KI-status `usikker` (og `manglende` fra analysen) i tillegg. Ugyldig eller uferdig datotekst gir kanonisk `null`. Den kan aldri føre til at en tidligere gyldig verdi blir godkjent. Datoteksten forsvinner ikke ved bytte av forslag. Tekst fra dokument og modell vises som ren tekst. Endringer i F4-komponentene er valgfrie props, så F4 (Epic 1 og 2) er uendret.

**Never:** Ingen «godkjenn alle». Ingen kall til `/api/activities` eller `/api/review/commit`. Ingen endring i `server/` eller `shared/`. Ingen nye avhengigheter eller feilkoder. Ingen «Til årshjulet», indikator eller navigasjon ut av F7 (3.6). Ingen oppsummering eller fullføring (3.7b) og ingen forkasting (3.8). Ingen nettleserlagring.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Redigere usikkert felt | `ansvarsomrade` usikker → ny tekst | «? Kontroller» og stiplet ramme forsvinner straks. «? Usikker»-merket faller bort hvis ingen andre felt er usikre | N/A |
| Tilbake til KI-verdi | Endret felt settes tilbake til KI-teksten | KI-status og «? Kontroller» kommer tilbake | N/A |
| Avhengig dato | `sluttdato` ugyldig (før start); startdato rettes og forlates | «Ugyldig – sluttdato er før startdato» forsvinner, merket teller én mindre | N/A |
| Uferdig dato | Gyldig startdato → «12.0» → bytt forslag → tilbake | Feltet viser «12.0»; kanonisk `null`; «Godkjenn» er sperret med årsak | Ingen godkjenning av den gamle datoen |
| Ugyldig KI-dato | KI `startdato` «2026-02-30» | Inndatafeltet viser «2026-02-30», «! Må rettes: Ugyldig – …», kanonisk `null` | N/A |
| Merknad 5 001 | KI-merknad på 5 001 tegn | Uforkortet, «1 tegn over grensen», blokkerer. Gyldig ved 5 000 eller tom | Ingen `maxlength` |
| Sperret godkjenning | Sluttdato og Ansvarsområde må rettes | «Godkjenn» `aria-disabled` med «Kan ikke godkjennes ennå: Sluttdato og Ansvarsområde må rettes.». Oppsummering med lenker som flytter fokus til feltet | Klikk gjør ingenting |
| Godkjenne med usikkert felt | Gyldig, usikker, kilde ikke verifisert/ingen | Godkjent | N/A |
| Avvise | Ubehandlet eller godkjent | Avvist, uten dialog | N/A |
| Omgjøre | Avvist → «Godkjenn» | Godkjent bare hvis gyldig; ellers sperret | N/A |
| Godkjent blir ugyldig | Godkjent → tittel tømmes | Forblir godkjent; oversikten viser «! 1 må rettes» | N/A |
| Videregang | Forslag 2 av 4 godkjennes; 3 er avvist, 4 ubehandlet | aria-live «Forslag 2 er godkjent.», forslag 4 aktivt, fokus på «Aktivt forslag 4 av 4» | N/A |
| Ingen igjen | Siste ubehandlede behandles | Gjeldende forblir aktivt, «Alle forslag er behandlet.» vises, fokus på overskriften | N/A |

</frozen-after-approval>

## Code Map

- `client/src/analyse/gjennomgangstilstand.ts` -- `GjennomgangTilstand`. `forslag` blir det uforanderlige øyeblikksbildet. Nytt: `redigering: Record<id, { verdier: Record<Feltnavn, string | null>; datotekst: Partial<Record<'startdato'|'sluttdato', string>>; besokt: Feltnavn[] }>`. `Fokusmal` får `'aktivt-forslag'`. Nye rene endringer: `endreFelt`, `forlatFelt`, `godkjenn`, `avvis` (registrering + neste ubehandlede + `fokusmal` + `kunngjoring`). `startGjennomgang` lager verdiene (ugyldig KI-dato → `null` + `datotekst`).
- `client/src/analyse/gjennomgangsberegning.ts` -- `feltarsak` og `problemmerker` tar tilstanden for ett forslag i stedet for bare `Aktivitetsforslag`. Nytt: `effektivStatus`, `erEndret` (sammenligner visningstekst med `rensTekst`, som `feltvisning.erEndret`), `godkjenningshinder`/årsakstekst, `nesteUbehandlede`, og `tilGjennomgangForslag(t)` → `{ id, behandling, verdier }[]` (formen i 3.7b: `origin/feat/3-7b-oppsummering-og-fullforing:client/src/fullforing/regler.ts` › `GjennomgangForslag`).
- `client/src/analyse/AktivtForslag.tsx` -- skrives om til et skjema: `Feiloppsummering` øverst når noe blokkerer, `Tekstfelt`, `ForslagsDatofelt`, `Kategorifelt`, `Merknadsfelt` i rekkefølgen fra `SKJEMAREKKEFOLGE` (`feltvisning.ts`), etikettene med «(obligatorisk)»/«(valgfritt)» som i `AktivitetSkjema.tsx`, og handlingsraden «Godkjenn» (`utilgjengelig()` fra `felles/utilgjengelig.ts`) + «Avvis» med behandlingsstatus.
- `client/src/analyse/ForslagsDatofelt.tsx` (ny) -- innpakning av `Datofelt`. Visningstekst = `datotekst ?? (verdi ? formaterDato(verdi) : '')`. Ved endring: `tolkVisningsdato` → ISO, ellers `null` + tekst.
- `client/src/analyse/Gjennomgang.tsx` -- sender endringene videre, viser «Alle forslag er behandlet.» og et `Statusomrade` (aria-live) for kunngjøringen, og fokuserer h2 ved `fokusmal === 'aktivt-forslag'`. Trenger `idag` fra `App` til datovelgeren.
- `client/src/analyse/Forslagsoversikt.tsx` -- merkene fra den nye `problemmerker`.
- `client/src/App.tsx` -- sender `idag={idag(klokke)}` til `Gjennomgang`. Telleren er uendret (bruker `behandling`).
- `client/src/aktivitet/felter/Feltegenskaper.ts`, `Feltramme.tsx` -- valgfri `kontroll?: string`: stiplet ramme (`aktivt-forslag__ramme--usikker`-mønsteret) og linjen «? Kontroller: …». Den legges i `aria-describedby`. Uten prop: uendret.
- `client/src/aktivitet/Feiloppsummering.tsx` -- valgfri `tittel?: string`. Uten prop: `oppsummeringstittel` (F4 uendret).
- Gjenbruk: `valider`, `FELTNAVN` (`shared/valider.ts`), `tolkVisningsdato`, `formaterDato`, `erGyldigDato` (`shared/dato.ts`), `rensTekst`, `tellertekst`, `Statusomrade`. Endres ikke: `AktivitetSkjema.tsx`, `server/`, `shared/`.

## Tasks & Acceptance

**Execution (test først for hvert punkt; RED noteres i Implementation Notes):**
- [x] `tests/client/gjennomgangstilstand.test.ts`, `tests/client/gjennomgangsberegning.test.ts` -- utvid først med matrisen (unntatt fokus og aria-live), avhengig dato, tilbakestilling, ugyldig KI-dato, uferdig dato over bytte, omgjøring begge veier, videregang inkludert «ingen igjen» og `tilGjennomgangForslag`. Implementer deretter tilstand og beregning.
- [x] `tests/client/Gjennomgang.test.tsx` -- komponenttester: redigering fjerner KI-status, «Godkjenn» sperret med årsak og fokuslenker, godkjenning med usikkert felt, avvisning uten dialog, omgjøring, videregang med fokus og kunngjøring, ingen `maxlength`, ingen kall til lagrings-API (fetch-spion), ingen «godkjenn alle». 3.4-tester som forutsetter skrivebeskyttede verdier erstattes, og hvert erstattet testnavn føres i Implementation Notes.
- [x] `client/src/analyse/*`, `client/src/App.tsx`, `client/src/aktivitet/felter/Feltramme.tsx`, `Feltegenskaper.ts`, `client/src/aktivitet/Feiloppsummering.tsx`, CSS -- implementer til grønt.
- [x] Regresjon: alle eksisterende F4-tester (`tests/client/*Skjema*`, `Rediger*`, `NyAktivitet*`, `Datofelt*`) er grønne uten endring.

**Acceptance Criteria:**
- Gitt en gjennomgang med redigerte, godkjente og avviste forslag, når `tilGjennomgangForslag` kalles, da gir den alle forslag i rekkefølge med `behandling` og verdier der datoene er ISO eller `null`.
- Gitt F7, når nettverkskallene kontrolleres etter redigering, godkjenning og avvisning, da er ingen kall sendt til `/api/activities` eller `/api/review/commit`.
- Gitt endringen, når `npm run typecheck`, `npm test` og `npm run build` kjøres, da er alle grønne.

## Implementation Notes

**Implementering 2026-12-09 (KI-agent: Claude Code, subagent i fersk økt):**
- TDD, RED for de rene funksjonene: de utvidede `gjennomgangstilstand.test.ts` og `gjennomgangsberegning.test.ts` ga 46 feilede og 37 beståtte tester (sammen med `feltvisning.test.ts`). Feilene skyldtes manglende eksporter (`endreFelt`, `godkjenn`, `avvis`, `forslagstilstand` osv.). GREEN: 55 av 55.
- TDD, RED for komponentene: `Gjennomgang.test.tsx` ga 53 av 53 feilede tester. De gamle komponentene krasjet mot den nye tilstanden og signaturen til `problemmerker`. RED-en skyldes altså krasj og ikke manglende atferd i hver test. GREEN: 53 av 53, etter én testrettelse (se under).
- Tilstand (`gjennomgangstilstand.ts`):
  - `forslag` er det uforanderlige øyeblikksbildet. Nytt: `redigering` per id `{ verdier, datotekst, besokt }`, `kunngjoring: { tekst, nr } | null` og `Fokusmal` `'aktivt-forslag'`.
  - Nye endringer: `endreFelt(id, felt, verdi, datotekst?)`, `forlatFelt`, `godkjenn` (gjør ingenting når `hindertekst` ≠ null) og `avvis`. `ALLE_BEHANDLET` er [FORELØPIG].
- Beregning (`gjennomgangsberegning.ts`):
  - Nytt: `startredigering`, `forslagstilstand`, `visningsverdier`, `erEndret`, `effektivStatus` (som i Design Notes), `godkjenningshinder`, `hindertekst`, `nesteUbehandlede`, `tilGjennomgangForslag` og en lokal `GjennomgangForslag` med samme form som i 3.7b.
  - `feltarsak` og `problemmerker` tar nå `Forslagstilstand`.
- Komponenter:
  - `AktivtForslag.tsx` er skrevet om til et skjema.
  - `ForslagsDatofelt.tsx` er ny.
  - `Gjennomgang.tsx` har fått `idag`, `Statusomrade` for kunngjøringen, «Alle forslag er behandlet.» og fokus på h2.
  - `Forslagsoversikt.tsx` tar `tilstand`; tittel og merker følger gjeldende verdier.
  - `App.tsx` sender `idag`.
  - F4-komponentene `Feltegenskaper`/`Feltramme` (og `Tekstfelt`, `Datofelt`, `Kategorifelt`, `Merknadsfelt` sender videre) har fått valgfri `kontroll`, og `Feiloppsummering` valgfri `tittel`.
  - CSS: `felt-gruppe__ramme--usikker` og `__kontrollmelding` i `felter.css`. De skrivebeskyttede stilene i `Gjennomgang.css` er erstattet med skjemastiler.
- Valgt uten å spørre (synlig bare i koden):
  - Endring av et felt fjerner det fra `besokt`. Meldingen for et endret felt vises da først når feltet forlates på nytt, som i F4, og blinker ikke mens brukeren skriver.
  - Feiloppsummeringen lister feltene som viser «! Må rettes» nå, ikke felt som er endret og ikke forlatt. Sperren og årsaken ved «Godkjenn» følger effektiv status ved hver gjengivelse, så de to kan avvike en kort stund mens brukeren skriver.
  - Statusteksten ved knappene er «Status: Ubehandlet|Godkjent|Avvist» [FORELØPIG].
  - Ved «ingen igjen» er kunngjøringen «Forslag N er … Alle forslag er behandlet.». Fokus går til h2 «Aktivt forslag N av M» også da.
  - `Statusomrade` får `key={kunngjoring.nr}`, slik at samme tekst leses opp på nytt ved gjentatt valg.
  - `AktivtForslag` har `key={aktivId}`, slik at en åpen datovelger ikke følger med til neste forslag. `useEtterMuseslipp` ligger derfor i `Gjennomgang`, slik at «forlatt» ikke går tapt når et nytt forslag velges med musen.
  - En tittel med bare mellomrom vises som «(tittel mangler)» i oversikten.
  - Datovelgeren åpner på `idag`, ikke på forslagets måned.
- Erstattede 3.4-tester (forutsatte skrivebeskyttede verdier):
  - `Gjennomgang.test.tsx`:
    - «har ingen redigering, handlinger, sortering eller filtrering» → «3.5: én «Godkjenn» og én «Avvis», ingen «godkjenn alle» …»
    - «alle feltene, dato som dd.mm.åååå og kategori med navn» → «3.5: feltene fra F4 med etiketter …»
    - «en ugyldig dato vises uendret sammen med feltstatusen» → «3.5: en ugyldig KI-dato vises uendret med «! Må rettes»»
    - «merknader med bevarte avsnitt som ren tekst» → «3.5: merknader med bevarte avsnitt»
    - «blokkerende felt: heltrukket ramme …» → «3.5: blokkerende felt …» (klassen `felt-gruppe__ramme--feil`)
    - «manglende felt: tomt med …» → «3.5: manglende felt …»
    - «uten «–» når valider() ikke gir samme status» → «3.5: uten «–» når bare KI-statusen sier «manglende»». Etter Design Notes gjelder ikke KI-status *ugyldig* lenger når `valider()` godtar verdien.
    - «lang merknad: hele teksten og «N tegn for mye»» → «3.5: KI-merknad på 5 001 tegn …»
    - «usikkert felt: stiplet ramme og «? Kontroller:»» → «3.5: usikkert felt …, som beskriver feltet»
    - «tittel mangler: «(tittel mangler)» som verdi …» → «3.5: tittel mangler: tomt felt med feltstatusen; oversikten viser «(tittel mangler)»»
    - «HTML i felt, merknader og utdrag vises bokstavelig» → «3.5: HTML i felt …»
    - «felt som er ok …» og «viser det forslaget som er aktivt» leser nå kontrollene.
    - «alle tre behandlingsstatusene …»: `cleanup()` før telleren rendres, fordi F7 nå har sin egen statusregion.
  - `gjennomgangsberegning.test.ts`: «uten årsak når valider() gir en annen status enn forslaget» → «KI-status «manglende» på et uendret felt gjelder …». De andre testene bruker nå `forslagstilstand(startGjennomgang(…))`.
  - `AnalyseF6.test.tsx` (TEKNISK-03): leser verdiene fra kontrollene, ikke som tekst i sonen.
- F4-testene (`NyAktivitet*`, `Rediger*`, `aktivitetsfelter`, `Feiloppsummering` m.fl.) er ikke endret og er grønne.
- Kjørt (PowerShell): `npm run typecheck` grønt; `npm run build` grønt; `npm test` 86 filer / 2402 tester grønt.
  - I en tidligere fullkjøring fikk to tester tidsavbrudd på 5 s under høy last: `AnalyseF6` › «knappen finnes i F1 og F2 …» og `App.test` › F5 «fra dagsoversikten …». Begge filene var grønne kjørt alene (178/178), og hele suiten var grønn i neste fullkjøring.
- Ikke gjort: Sebastians manuelle kontroller (Edge/Chrome ved 1366/1920 og Narrator), uavhengig `bmad-code-review`, PR, CI, KI-logg og sesjonslogg. Statusen i `sprint-status.yaml` er ikke endret.

## Spec Change Log

## Review Triage Log

| Funn | Kilde | Verdikt | Rute | Begrunnelse |
|---|---|---|---|---|
| Ikke-ISO KI-dato (`ugyldig`, f.eks. «24.03.2026») ble `ok` og kunne godkjennes, mens 3.7b fikk `null` | edge, blind | medium | patch | Statusen `ugyldig` beholdes for en dato som er `null` i tilstanden. Annen `ugyldig` avgjøres av `valider()`, slik at avhengig sluttdato fortsatt forsvinner når startdato rettes. Test lagt til. |
| Oppsummeringen og årsaken ved «Godkjenn» kunne nevne ulike felt | edge, blind | medium | patch | Oppsummeringen bruker `godkjenningshinder`, som «Godkjenn». Feltmeldingene venter fortsatt til feltet er forlatt. Test lagt til. |
| Oversiktens tittel følger redigering (test mangler) | verification-gap | medium | patch | Ny test, også for en tittel med bare mellomrom. |
| Utsatt feltmelding for endret felt (test mangler) | verification-gap | medium | patch | Ny test: ingen «Må rettes» før feltet er forlatt, sperret «Godkjenn» med en gang. |
| `kontroll`-prop for dato og merknader (test mangler) | verification-gap | medium | patch | Test over startdato, sluttdato og merknader. |
| Valgfri merknad med KI-status `manglende` blokkerer | edge | false | avvist | Serveren gir aldri `manglende` for merknader: `lagFelt(…, 'ok', feil)` og AC i 3.2 («manglende eller tom merknad er gyldig»). |
| Ukjent KI-kategori gir tom nedtrekksliste | blind | false | avvist | Kategori utenfor listen er alltid `manglende` med tom verdi fra serveren, så den kan ikke nå klienten. |
| `vi.stubGlobal('fetch')` fjernes ikke | blind | false | avvist | `afterEach` kaller `vi.unstubAllGlobals()` (Gjennomgang.test.tsx:24). |
| Samme valg på nytt annonserer og går videre | blind, edge | low | avvist | Er spesifisert: «velge den gjeldende handlingen på nytt registreres som et vanlig valg». |
| Dobbel tekst etter siste valg | blind | low | avvist | Aria-live annonserer hendelsen, og avsnittet viser varig tilstand. Fjerning ville gi ny logikk uten påvist skade. |
| Layout-hopp når usikker ramme fjernes under redigering | blind | low | avvist | Ramme og bakgrunn er designvalg fra specen; ingen målt skade. |
| `valider()` kalles mange ganger per gjengivelse | blind | low | avvist | Seks felt og få forslag; ikke merkbart. Memoisering gir mer kode. |
| Død mapping `VALGORD` | blind | low | avvist | Bærer [FORELØPIG]-merkingen av kunngjøringsteksten. |
| Caret hopper når en leniet dato formateres under skriving | edge | low | avvist | `tolkVisningsdato` godtar bare nøyaktig dd.mm.åååå, så teksten er uendret når den tolkes. |
| Foreldet id gir TypeError | edge | low | avvist | Ingen vei til en id som ikke finnes; ikke vist. |
| Ubehandlede mellomrom/CRLF i `tilGjennomgangForslag` | edge | low | avvist | 3.7b sender tekst som skrevet (`regler.ts`) og `valider()` trimmer. |
| Omgjøring hopper til annet forslag | edge | low | avvist | Er spesifisert (neste ubehandlede etter valg). |
| `INGEN_MERKNADER`/«(tittel mangler)» vises ikke i skjemaet | edge | low | avvist | Feltene er redigerbare kontroller; oversikten beholder «(tittel mangler)». |
| Datovelger, `Feltramme` og F4-regresjon uten egne tester | blind, verification-gap | low | defer | Datovelgeren er F4s egen og testet der; føres i `deferred-work.md`. F4-testene er grønne uendret. |
| «Overskriften» ved «ingen igjen» kan bety h1 | edge | low | avvist | Specen sier h2 «Aktivt forslag N av M» i AC (3.5), og koden følger den. |

## Design Notes

Effektiv status for et felt (én funksjon, brukt av melding, merker, sperre og årsak):

```ts
const blokk = valider(visningsverdier, { datoformat: 'visning' }).feltstatus[felt];
if (blokk) return blokk;                                  // manglende/ugyldig, alltid ferskt
if (!erEndret(felt)) return KI-status fra snapshot (usikker | manglende med årsak '');
return ok;
```

Meldingen under et felt vises med en gang for felt som ikke er endret. For endrede felt vises den først når feltet er forlatt (`besokt`, som i F4). «Godkjenn»-sperren og årsaken følger effektiv status ved hver gjengivelse. «Godkjenn» og «Avvis» vises alltid. Å velge den gjeldende handlingen på nytt registreres som et vanlig valg (kunngjøring og videregang).

## Verification

**Commands:**
- `npm run typecheck` -- grønn
- `npm test` -- alle filer grønne, F4-testene uendret
- `npm run build` -- grønn

**Manual checks (Sebastian, føres med resultat før `done`):**
- Edge og Chrome ved 1366 og 1920 px: skjemaet i midtsonen uten horisontal rulling, «Kan ikke godkjennes ennå: …» synlig ved knappen, fokusring på lenkene i oppsummeringen og på «Aktivt forslag N av M» etter valg.
- Narrator: kunngjøringen «Forslag N er godkjent.», årsaken ved sperret «Godkjenn» og «? Kontroller» leses opp.

**Resultat 2026-12-10 (Sebastian, manuelt på #58-bygget `e2ae060`; ført inn av KI-agenten fra `docs/testplan/manuell-kontrollrunde-2026-12-10.md`):** M4 (Edge og Chrome ved 1366 og 1920 CSS-px), M5 (Narrator, alle tre delpunkter) og M6 (datotekst, alle fem punkter) er **OK**. PR #55 er merget med Approve fra Lars (10.12.2026) og grønn CI; Elias har bekreftet arkitekturpresiseringen (#50). Story 3.5 står som `review` i `sprint-status.yaml`: de manuelle kontrollene er gjort, men en uavhengig `bmad-code-review` er ikke gjennomført. Storyen settes til `done` først når den og øvrige kvalitetsporter er oppfylt (BMAD-workflow, ikke for hånd). Det er ikke kjørt noen ny manuell kontroll siden 2026-12-10.

### Review Findings

**bmad-code-review 2026-12-13** (kjørt av KI-agenten i Elias' økt; fire lag som ferske underagenter på samme modell, `claude-sonnet-5-5`: blind-hunter, edge-case-hunter, verification-gap og acceptance-auditor). Granskede endringer: `git diff e3bb5a8 2c9a4e0` (PR #55, kode på `main`). Alvorlighet er satt ved triage, ikke av lagene. **Ingen kjøring av tester eller UI i denne reviewen**; funnene er verifisert mot koden på `main`. Reviewen er KI-utført og er ikke en menneskelig kontroll.

- [ ] [Review][Decision] Uendret KI-dato som ikke er ISO viser «! Må rettes: Ugyldig» uten årsak — `effektivStatus` returnerer `{ status: 'ugyldig', arsak: '' }` når datoen er `null` i tilstanden (`gjennomgangsberegning.ts:85`); samme tomme årsak står i `hindertekst` og oppsummeringen. AC krever «med årsak». Feltet viser en dato som ser gyldig ut (f.eks. 24.03.2026). Valg: (a) årsakstekst for dette tilfellet (ordlyd er UX, Sebastian, merkes [FORELØPIG]), eller (b) behold og dokumenter som avgrenset. Alvorlighet: lav–middels. Kilde: acceptance-auditor.
- [x] [Review][Patch] Datovelgeren i F7 og `idag`-ledningen har ingen test — ingen test åpner velgeren i F7, velger en dato eller sjekker `aria-current="date"`; `ForslagsDatofelt` er ikke referert i `tests/` [tests/client/Gjennomgang.test.tsx]. Alvorlighet: middels (regresjon uten CI-varsel). Kilde: verification-gap. **Fikset 2026-12-13:** to tester i `Gjennomgang.test.tsx` (åpner på dagens dato med fokus og `aria-current`, valg setter feltet og låser opp «Godkjenn»; åpen velger følger ikke til neste forslag). Bekreftet ved mutasjon: feil `idag` feller testen.
- [x] [Review][Patch] `etterMuseslipp`-utsettelsen av «forlatt felt» i F7 har ingen test — `skrivOgForlat` flytter fokus uten museklikk, så utsettelsesgrenen kjøres aldri [tests/client/Gjennomgang.test.tsx]. Alvorlighet: lav–middels. Kilde: verification-gap. **Fikset 2026-12-13:** test i `Gjennomgang.test.tsx` (melding først etter museslipp, klikket treffer). Bekreftet ved mutasjon: direkte `onEndre` i stedet for `etterMuseslipp` feller testen.
- [x] [Review][Patch] Ubrukt import `SKJEMAREKKEFOLGE` i `AktivtForslag.tsx` [client/src/analyse/AktivtForslag.tsx:16] — verifisert: eneste treff i filen er importlinjen. Alvorlighet: lav (direkte sletting). Kilde: blind-hunter. **Fikset 2026-12-13:** importen fjernet fra `AktivtForslag.tsx`.
- [x] [Review][Defer] `Behandling` er definert både i `gjennomgangstilstand.ts` og `fullforing/regler.ts` [client/src/fullforing/regler.ts:16] — deferred: oppstått ved 3.7b-koblingen; samles med en opprydding av delte typer. Lav.
- [x] [Review][Defer] `tilGjennomgangForslag` har ingen produksjonsbruker ved 2c9a4e0 — deferred: dekket av 3.7b/3.8 (brukes nå i `App.tsx`).

**Avvist ved triage (`false`/lav uten verdi):**
- «Uendret gyldig dd.mm.åååå-dato med status ok gir `null` til 3.7b»: `false` — serveren validerer datoer som ISO (`valider()`), så en ikke-ISO dato får alltid `ugyldig`, aldri `ok`.
- «`merknader` med KI-status `manglende` blokkerer Godkjenn for alltid»: `false` — `behandleForslag` setter `merknader` alltid til KI-status `ok` (`server/core/forslag.ts:94`).
- «Endret godkjent forslag kan bli ugyldig og bli stående `godkjent`»: `false` — 3.7b teller dem som `medFeil` og sperrer oppsummeringen (`regler.ts` `hindringer`).
- «`forslagstilstand` bruker `find(...)!`»: lav, `maybe-false` — ingen vei til ukjent id vist; avvist (fiksen ville legge til gren).
- «`valider()` kjøres mange ganger per render», «duplisert oppsummeringstittel», `tilGjennomgangForslag` uten `rensTekst`, 1 px/4 px-ramme, `aria`-kontrast, `kategori` utenfor listen, melding uten årsak ved tom `kontroll`: lav, ingen vist skade i vanlig bruk, fiksen krever ny logikk.
- «Mangler testplan/KI-logg i diffen»: prosessfunn, ikke kodefeil; KI-loggen `2026-12-09-ferdigstilling-3-3b-3-4-3-5-3-6.md` er kontrollert av Lars 2026-12-10.
- «Spec og kode er ikke samstemte om feiloppsummeringen»: forslag om å endre spec; avvist etter triageregelen.

**Status etter review (2026-12-13):** acceptance-auditor fant ingen brudd på akseptansekriteriene som blokkerer storyen. Det gjenstår **én beslutning og tre patcher** (to testhull, én ubrukt import). Etter BMAD-regelen gir åpne patcher `in-progress`; per Elias' instruks er `sprint-status.yaml` **ikke** endret, og storyen står fortsatt `review`. `done` krever at beslutningen og patchene er håndtert eller avvist av en person, og at reviewen godkjennes av et annet gruppemedlem enn forfatteren.
