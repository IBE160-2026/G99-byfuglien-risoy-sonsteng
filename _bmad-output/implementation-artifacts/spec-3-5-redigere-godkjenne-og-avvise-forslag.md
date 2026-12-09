---
title: 'Story 3.5: Redigere, godkjenne og avvise forslag'
type: 'feature'
created: '2026-12-09'
status: 'ready-for-dev'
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
- [ ] `tests/client/gjennomgangstilstand.test.ts`, `tests/client/gjennomgangsberegning.test.ts` -- utvid først med matrisen (unntatt fokus og aria-live), avhengig dato, tilbakestilling, ugyldig KI-dato, uferdig dato over bytte, omgjøring begge veier, videregang inkludert «ingen igjen» og `tilGjennomgangForslag`. Implementer deretter tilstand og beregning.
- [ ] `tests/client/Gjennomgang.test.tsx` -- komponenttester: redigering fjerner KI-status, «Godkjenn» sperret med årsak og fokuslenker, godkjenning med usikkert felt, avvisning uten dialog, omgjøring, videregang med fokus og kunngjøring, ingen `maxlength`, ingen kall til lagrings-API (fetch-spion), ingen «godkjenn alle». 3.4-tester som forutsetter skrivebeskyttede verdier erstattes, og hvert erstattet testnavn føres i Implementation Notes.
- [ ] `client/src/analyse/*`, `client/src/App.tsx`, `client/src/aktivitet/felter/Feltramme.tsx`, `Feltegenskaper.ts`, `client/src/aktivitet/Feiloppsummering.tsx`, CSS -- implementer til grønt.
- [ ] Regresjon: alle eksisterende F4-tester (`tests/client/*Skjema*`, `Rediger*`, `NyAktivitet*`, `Datofelt*`) er grønne uten endring.

**Acceptance Criteria:**
- Gitt en gjennomgang med redigerte, godkjente og avviste forslag, når `tilGjennomgangForslag` kalles, da gir den alle forslag i rekkefølge med `behandling` og verdier der datoene er ISO eller `null`.
- Gitt F7, når nettverkskallene kontrolleres etter redigering, godkjenning og avvisning, da er ingen kall sendt til `/api/activities` eller `/api/review/commit`.
- Gitt endringen, når `npm run typecheck`, `npm test` og `npm run build` kjøres, da er alle grønne.

## Implementation Notes

## Spec Change Log

## Review Triage Log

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
