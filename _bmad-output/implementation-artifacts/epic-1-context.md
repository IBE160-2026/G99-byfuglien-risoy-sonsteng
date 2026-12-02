# Epic 1 Context: Kjørbar app med årshjul og manuell registrering

<!-- Compiled from planning artifacts. Edit freely. Regenerate with compile-epic-context if planning docs change. -->

## Goal

Troppssjefen kan starte appen lokalt, se årshjulet for et valgt kalenderår med antall aktiviteter og kategorifordeling per måned, og registrere nye aktiviteter med felles validering og varig lagring. Epicen etablerer prosjektskjelettet, domenereglene i `shared/`, lagringen og design-tokenene som senere epics bygger på.

## Stories

- Story 1.1: Kjørbart prosjektskjelett med lokal server og design-tokener
- Story 1.2: Varig lagring av aktiviteter med felles validering
- Story 1.3: Årshjul med antall aktiviteter per måned og valg av kalenderår
- Story 1.4: Kategorifordeling og tegnforklaring i årshjulet
- Story 1.5: Opprette aktivitet i skjema
- Story 1.6: Feltvalidering, feiloppsummering og merknadsgrense i skjemaet

## Requirements & Constraints

- En aktivitet har tittel, startdato, sluttdato, kategori og ansvarsområde (obligatoriske) og merknader (valgfritt, avsnitt bevares, aldri forkortet). Éndagsaktivitet og aktivitet over års-/månedsskifte er gyldig.
- Endringer vises i årshjulet uten omstart. Lagringen er atomisk; ingen melding om vellykket lagring uten bekreftet lagring.
- Alle meldinger er på norsk bokmål og sier hva som skjedde, hvorfor og hva brukeren kan gjøre; aldri bare en teknisk kode.
- Full tastaturbetjening med synlig fokus; klikkmål minst 44 px; status forståelig i gråtoner. Siste Edge og Chrome støttes.
- Navigasjon er under 1 s: hele planen hentes én gang og visninger beregnes i klienten.
- Alt tekstinnhold vises som ren tekst.
- Test først for alt som kan verifiseres automatisk; `npm test` uten nøkkel og nett. Manuelle kontroller noteres og regnes ikke som verifisert før de er gjort.

## Technical Decisions

- `client/` (React 19, Vite) importerer fra `shared/`, aldri fra `server/`. Ingen komponent-, UI- eller diagrambibliotek. Ingen router som nullstiller tilstand; planen holdes i klientens tilstand på øverste nivå.
- Datoer er strenger `ÅÅÅÅ-MM-DD`. Ingen `Date` eller tidssoner for kalenderdatoer; omregning skjer bare i dato-hjelperne i `shared/`. «I dag» regnes i lokal tid. `dd.mm.åååå` finnes bare i UI, og inntastet tekst tolkes bare av `tolkVisningsdato()`.
- `valider()` i `shared/` er eneste kilde til *manglende* og *ugyldig*; klienten bruker visningsformat, serveren alltid `ÅÅÅÅ-MM-DD`. Kategorier, grenser, tegntelling og feilkoder defineres bare i `shared/`.
- API: `GET /api/activities` gir `{ aktiviteter }`; `POST /api/activities` tar `AktivitetInput` (strengt, uten `id`) og svarer 201 med aktiviteten. Feil er alltid `{ code, message, details? }`.
- Bare `VALIDATION_FAILED`, 413, `NOT_FOUND`, `STORE_CORRUPT` og `STORE_WRITE_FAILED` betyr at ingenting er lagret. Uleselig eller manglende svar, `INTERNAL_ERROR` og uventet status er ukjent utfall: ingen automatisk gjentakelse, planen hentes på nytt og sammenlignes (*lagret*, *ikke funnet*, *uavklart*). Ingen idempotensnøkkel.
- Farger, typografi og avstander bare via CSS-variablene i den globale stilfilen. Hver komponent har egen vanlig CSS-fil med klasseprefiks. Oransje bare til tastaturfokus.
- Klienttester ligger i `tests/client/` (jsdom, Testing Library, falske `/api`-svar); øvrige i `tests/shared/` og `tests/server/`.

## UX & Interaction Patterns

- Fast struktur: toppfelt → meldingsstripe i full bredde → hovedinnhold. Tabulatorrekkefølge i toppfeltet: kalenderårvelger → «Ny aktivitet».
- Én primærknapp per flate. Én modal om gangen, dempet bakgrunn, fokus holdes inne og går tilbake til elementet som åpnet den.
- Skjema: synlige etiketter med «(obligatorisk)»/«(valgfritt)», ingen forhåndsutfylt dato, «Tittel» får innledende fokus, kategori som nedtrekksliste «Ø – Øvelser og oppdrag», datofelt med både inntasting og datovelger.
- Feltstatus vises rett under feltet etter «! Må rettes:» med 4 px ramme.
- Meldingsstripe: `aria-live`, flytter ikke fokus, forsvinner ikke automatisk, har «Lukk».
- Tekstlenke er understreket; pil bare når lenken bytter flate.
- Mikrotekst merket [FORELØPIG] godkjennes av Sebastian.

## Cross-Story Dependencies

- 1.3 avhenger av 1.2. 1.4 avhenger av 1.3.
- 1.5 avhenger av 1.2 og 1.3 (felles tilstand og toppfelt). 1.6 avhenger av 1.5.
- Feltkomponentene, modalen og modulen for lagringsutfall fra 1.5 gjenbrukes i redigering, sletting og gjennomgang (Epic 2 og 3).
- Felles filer med eierskap: felles tilstand i `App` og toppfeltet (Lars fra 2026-12-02, følger Story 1.3); `shared/dato.ts`, `shared/api.ts` og `shared/feilkoder.ts` (Elias; visningsdato og visningsformat i `valider()` lages i 1.5); modal, meldingsstripe, feltkomponenter og lagringsutfall (Lars).
