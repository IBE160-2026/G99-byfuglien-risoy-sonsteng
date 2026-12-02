---
title: 'Story 1.5: Opprette aktivitet i skjema'
type: 'feature'
created: '2026-12-02'
status: 'ready-for-dev'
route: 'dispatch'
review_loop_iteration: 0
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-1-context.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Aktiviteter kan bare opprettes via API-et. Troppssjefen har ingen måte å registrere en aktivitet i appen.

**Approach:** Bygge skjemaet F4 («Ny aktivitet») i en modal med egne feltkomponenter og datovelger, lagre via `POST /api/activities` med et tydelig skille mellom bekreftet lagringsfeil og ukjent utfall, og vise resultatet i en meldingsstripe. Én formell story i to deler: **del A** bygges nå uten Story 1.3; **del B** kobler delene til årshjulet når 1.3 er merget.

## Boundaries & Constraints

**Always:**
- Akseptansekriteriene for Story 1.5 i `epics.md` gjelder ordrett.
- Test først for alt som kan verifiseres automatisk.
- `valider()` er eneste kilde til *manglende*/*ugyldig*; kropp bygges og kontrolleres med `AktivitetInput`; datoer omregnes bare i `shared/dato.ts`, uten `Date`.
- Feltkomponentene er kontrollerte og tar imot startverdier (gjenbrukes i 2.5 og 3.5).
- Bare CSS-variablene fra `global.css`; all tekst vises som ren tekst; brukertekst på bokmål, ny mikrotekst merkes [FORELØPIG].
- Mens skrivekallet pågår, er «Avbryt» og Esc utilgjengelige, med synlig status (besluttet av Lars 2026-12-02).
- Skrivekallet og henting etter ukjent utfall har hver en klientfrist på 30 sekunder (teknisk designbeslutning, Lars 2026-12-02). Utløpt frist er aldri en bekreftet lagringsfeil.
- Utilgjengelige kontroller har synlig årsak som skjermleser får: `aria-disabled` (kontrollen kan fortsatt få fokus), `aria-describedby` til årsaken, og statusendringer i et vedvarende `role="status"`-område.
- Etter del A stopper `bmad-build` i steg 3: del B-oppgavene står uavkrysset, storyen blir stående `in-progress`, og steg 4–5, review-status og PR-merge venter til del B er ferdig.

**Never:**
- Årshjul, kalenderårvelger eller henting av planen ved oppstart (1.3).
- Feiloppsummering, validering ved forlatt felt, tegnteller eller «Forkaste endringene?» (1.6).
- Nye avhengigheter, komponentbibliotek, serverendringer, idempotensnøkkel eller nye feilkoder.
- Del A endrer ikke `App.tsx`, `App.css`, `App.test.tsx`, `shared/api.ts`, `shared/feilkoder.ts` eller `shared/tekst.ts`; i `shared/grenser.ts` legges bare klientfristen til.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|---|---|---|---|
| Gyldig visningsdato | `24.03.2026`, `29.02.2028`, ` 24.03.2026 ` | Tolkes til `ÅÅÅÅ-MM-DD` | N/A |
| Ugyldig visningsdato | `30.02.2026`, `1.3.2026`, `24.3.2026`, `2026-03-14` | Ingen kall | «! Må rettes: Ugyldig – …» under feltet |
| Tom dato | `''` | Ingen kall | «! Må rettes: Mangler – …» |
| Vellykket lagring | 201 | Modal lukkes; stripen viser «Aktiviteten «Skyteøvelse» er lagret (24.03.2026–25.03.2026).» | N/A |
| Éndag | start = slutt | «… er lagret (24.03.2026).» | N/A |
| Annet år | valgt 2026, 12.01–15.01.2027 | Meldingen sier at den ikke vises i 2026; lenke «Gå til 2027» | N/A |
| Berører valgt år | valgt 2026, 30.12.2026–02.01.2027 | Ingen lenke | N/A |
| Valideringsfeil fra server | `VALIDATION_FAILED` med `details.felt` | Verdier beholdt; årsak under hvert felt | Uten felttreff: melding øverst |
| Bekreftet lagringsfeil | `STORE_WRITE_FAILED`, `STORE_CORRUPT`, `NOT_FOUND`, 413 | Verdier beholdt; øverst: «Lagringen mislyktes. Ingen endringer er lagret. Prøv igjen.», ved `STORE_CORRUPT` også serverens melding; meldingen får fokus og leses opp | Nytt «Lagre» prøver igjen |
| Ukjent utfall | nettverksbrudd, `INTERNAL_ERROR`, uventet status, uleselig svar | Verdier beholdt; usikkerhetsmelding øverst med fokus; «Lagre» utilgjengelig med synlig årsak; planen hentes én gang etter at kallet er avsluttet | Ingen automatisk gjentakelse; ingen melding om lagret eller mislyktes |
| Skrivekall uten svar | 30 s | Klienten avbryter ventingen; behandles som ukjent utfall | Aldri «Ingen endringer er lagret» |
| Henting uten svar | 30 s | Klienten avbryter hentingen; som «Henting feiler» | «Lagre» forblir utilgjengelig |
| Henting feiler | `GET` gir feil | Tilstanden beholdes; «Hent planen på nytt» | Beskjed om å kontrollere at appen kjører; serverens melding hvis den finnes |
| Avklart: lagret | nøyaktig én ny `id` med innsendte felt (etter `rensTekst`) | Som vellykket lagring | N/A |
| Avklart: ikke funnet | ingen slik aktivitet, planen ellers uendret | Beskjed om at den ikke finnes i planen nå; «Lagre» tilgjengelig | Aldri «Ingen endringer er lagret» |
| Avklart: uavklart | alle andre tilfeller, også ukjent plan før kallet | Brukeren bes kontrollere selv; knappen heter «Lagre likevel» | N/A |
| Raske gjentatte trykk | flere klikk og Enter før svar, også før ny rendring | Ett `POST` | Samme for «Hent planen på nytt» |
| Avbryt/Esc før lagring | ingen kall sendt, eller etter bekreftet feil | Lukker uten nytt kall og uten melding; fokus til utløseren | N/A |
| Avbryt/Esc under lagring | skrivekallet pågår | Ingenting skjer; synlig «Lagrer …» og årsak | Tilgjengelig igjen ved svar, brudd eller frist |
| Avbryt/Esc ved ukjent utfall | også mens planen hentes | Lukker uten nytt skrivekall og uten melding om lagret eller mislyktes; fokus til utløseren | En pågående henting får fullføre og gi planen videre |
| Ren tekst | `<script>alert(1)</script>` i tittel, ansvarsområde og merknader | Sendes uendret og vises som tekst i felt og stripe; intet `script`-element | N/A |

</frozen-after-approval>

## Code Map

- `shared/dato.ts` -- har `erGyldigDato`, `dagerIManed`, `sammenlignDato`; mangler visningsformat og ukedag.
- `shared/valider.ts` -- `valider(felter)`; kommentaren sier «Manglende – », endelig ordlyd er «Mangler – ».
- `shared/grenser.ts` -- grenseverdier; PR #10 legger også til linjer her.
- `shared/api.ts` -- `AktivitetInput`, `Aktivitet`, `AktiviteterSvar`, `FeilSvar`, `FeltfeilDetaljer`; gjenbruk, ikke endre.
- `shared/kategorier.ts` -- `KATEGORIER` i visningsrekkefølge.
- `shared/tekst.ts` -- `rensTekst` for feltsammenligning.
- `server/adapters/json-store.ts` -- `PlanStore`-køen; `list` og `endre` går i samme kø.
- `server/http/activities.ts`, `server/http/error-handler.ts` -- svarene klienten tolker (201; 400 og 413 `VALIDATION_FAILED`; 500 lagerfeil); uendret.
- `tests/server/activities.test.ts` -- «POST lagrer og svarer 201 …» viser at tomme linjer bevares i lagret aktivitet, også etter omstart.
- `client/src/styles/global.css` -- `.button--primary/secondary`, `.button[aria-disabled="true"]`, `.text-link`, `.panel`, tokener, fokusring.
- `client/src/App.tsx` -- bare skall; kobles først i del B.
- `vitest.config.ts` -- klienttester i `tests/client/**` (jsdom); `@testing-library/user-event` finnes ikke.

## Tasks & Acceptance

**Execution – del A (nå):**
- [ ] `shared/dato.ts`, `tests/shared/dato.test.ts` -- `tolkVisningsdato`, formatering av dato og periode, ukedag (mandag først) og dagforskyvning
- [ ] `shared/valider.ts`, `tests/shared/valider.test.ts` -- valget `datoformat: 'visning'`; serverens standard uendret; rett kommentaren til «Mangler – »
- [ ] `shared/grenser.ts` -- klientfrist for lagring og etterfølgende henting, 30 000 ms
- [ ] `client/src/lagring/lagringsutfall.ts`, `tests/client/lagringsutfall.test.ts` -- klassifisering av svar, frister, henting og sammenligning; gjenbrukbar i 2.5, 2.6 og 3.7b
- [ ] `client/src/felles/Modal.tsx` + CSS, `tests/client/Modal.test.tsx` -- fokusfelle, Esc (kan sperres), fokusretur, sperret bakgrunn, `role="dialog"`, `aria-modal`, `aria-labelledby`
- [ ] `client/src/felles/Meldingsstripe.tsx` + CSS -- `aria-live="polite"`, «Lukk», flytter ikke fokus
- [ ] `client/src/aktivitet/felter/` + `tests/client/aktivitetsfelter.test.tsx` -- tekstfelt, kategori (`<select>` med «Velg kategori»), merknader, feltmelding, datofelt med datovelger
- [ ] `client/src/aktivitet/NyAktivitetModal.tsx`, `tests/client/NyAktivitetModal.test.tsx` -- skjema, lagring og alle rader i matrisen, med styrte klokker for fristene
- [ ] `client/src/aktivitet/LagretMelding.tsx`, `tests/client/LagretMelding.test.tsx` -- meldingstekst, «Gå til ‹år›», tittel som ren tekst

**Execution – del B (etter at 1.3 er merget):**
- [ ] `client/src/App.tsx`, `App.css`, `tests/client/App.test.tsx` -- merge `main`; «Ny aktivitet» etter årvelgeren, modal og stripe koblet til tilstanden fra 1.3; fokusretur og årbytte
- [ ] `shared/dato.ts`, `client/src/aktivitet/` -- erstatt midlertidig «berører år» og tilfør «i dag» fra 1.3
- [ ] `README.md` -- status: aktiviteter kan opprettes i skjema

**Acceptance Criteria** (nummerert etter rekkefølgen i `epics.md`; [A] verifiseres i del A, [B] i del B; alle med automatisk test):
- AC1 [A+B] Given F1, when «Ny aktivitet» velges, then modalen «Ny aktivitet» åpnes med alle seks felt, etiketter, tom dato, «Lagre»/«Avbryt» og fokus i «Tittel» [A]; knappen er primær og står etter årvelgeren [B]
- AC2 [A] Given kategorifeltet, when det åpnes, then «Velg kategori» og de ni «Ø – Øvelser og oppdrag» … fra `shared/` vises
- AC3 [A] Given et datofelt, when datovelgeren åpnes, then den viser inneværende måned uten forhåndsvalgt dato, også når feltet har tekst; piltaster flytter mellom dager, Enter velger, Esc lukker bare velgeren og gir fokus til datovelgerknappen; mus virker
- AC4, AC7, AC9–AC11 [A] Given radene i matrisen, when skjemaet lagres, then utfallet er som angitt
- AC5 [A] Given merknader med tomme linjer, when lagret, then kroppen har dem uendret; bevaring i lagret aktivitet dekkes av den eksisterende servertesten (ingen ny servertest)
- AC6 [A+B] Given gyldig skjema, when lagret, then kall, lukking og melding [A]; F1 i samme år, fokus på «Ny aktivitet» og mars øker med 1 uten ny henting [B]
- AC8 [A+B] Given aktivitet i annet år, when lagret, then melding og lenke [A]; lenken bytter hjulet til året [B]
- AC12 [A] Given pågående lagring, when «Lagre» trykkes og Enter sendes gjentatte ganger, then det finnes ett `POST`
- AC13 [A] Given åpen modal, when brukeren tabulerer eller klikker utenfor, then fokus holdes inne og bakgrunnen nås ikke; «Avbryt»/Esc følger de tre matriseradene; bare én modal
- AC14 [A] Given skripttekst i tittel, ansvarsområde og merknader, then raden «Ren tekst» gjelder
- Tilgjengelighet [A] Given en utilgjengelig kontroll («Avbryt» og «Lagre» under lagring, «Lagre» ved ukjent utfall, «Hent planen på nytt» under henting), then `aria-describedby` peker på en synlig årsak

## Implementation Notes

## Spec Change Log

## Review Triage Log

## Design Notes

**Foreløpige antakelser mot Story 1.3 – ikke avklart med Sebastian** (Lars tar dialogen; endres de, oppdateres denne delen og del B):
1. `App` eier planen (hentet én gang) og valgt år.
2. 1.5-komponentene får `valgtAr`, `aktiviteter` (`null` når planen ikke er hentet), `onPlanEndret(heleListen)` og `onByttAr(ar)`; «i dag» gis inn som `ÅÅÅÅ-MM-DD`. Er `aktiviteter` `null` etter 201, hentes planen før `onPlanEndret`.
3. 1.3 skriver «berører måned/år» og «i dag» i `shared/dato.ts`; 1.5 skriver tolking, visning og datovelgerens dagberegning. Til da har `LagretMelding` en midlertidig, testet årssjekk i egen modul.
4. 1.5 legger selv knappen etter årvelgeren og stripen mellom toppfelt og `<main>` i del B.

**Hva `PlanStore`-køen garanterer ved avbrutt venting** (kontrollert mot koden og prøvd mot serveren 2026-12-02):
- Avbrudd hos klienten stopper ikke skrivingen på serveren.
- Er skrivingen lagt i køen, venter en senere `GET` til den er ferdig. Henger skrivingen, henger også `GET`; derfor har hentingen egen frist.
- Er skrivekallet ikke lagt i køen når `GET` behandles (prøvd med delvis mottatt kropp), svarer `GET` uten aktiviteten, og den kan bli lagret etterpå. Garantien i Story 1.2 gjelder bare en `GET` sendt etter at skrivekallet er besvart.
- Følge: «ikke funnet» betyr bare at aktiviteten ikke finnes i planen nå. Kriteriet gjør likevel «Lagre» tilgjengelig, så en duplikat er mulig i et smalt vindu. Restrisikoen står uten idempotensnøkkel; meldingen ber brukeren kontrollere planen.

**Valg:**
- Nativ `<select>` for kategori (mocken viser egen liste; kriteriet krever nedtrekksliste, og nativ gir tastaturstøtte).
- «Gå til ‹år›» peker på startdatoens år. Meldingen beregnes mot valgt år, så lenken forsvinner når året vises; fokus går da til «Ny aktivitet».
- Demping bak modalen lages med `color-mix` av `--color-text`; ingen ny fargekode.
- Datovelgeren får forrige/neste måned som knapper og uke fra mandag. Dagen i dag får fokus ved åpning, uten å være valgt.
- Feltmeldinger fra «Lagre» står til neste «Lagre»; revalidering ved forlatt felt kommer i 1.6.
- Hver plan modalen henter etter ukjent utfall, gis videre med `onPlanEndret`, også når utfallet er uavklart.

[FORELØPIG] mikrotekst (Sebastian godkjenner):
- «Lagrer … «Avbryt» og «Lagre» er utilgjengelige til appen har svart.»
- «Fikk ikke svar fra appen. Aktiviteten kan være lagret. Kontroller planen før du prøver igjen.»
- «Lagre er utilgjengelig til planen er hentet på nytt.»
- «Henter planen …»
- «Aktiviteten finnes ikke i planen nå. Kontroller planen før du lagrer på nytt: et kall uten svar kan bli lagret senere.»
- «Det kan ikke avgjøres om aktiviteten ble lagret. Kontroller årshjulet før du eventuelt lagrer på nytt.»
- «Fikk ikke hentet planen. Kontroller at appen kjører, og velg «Hent planen på nytt».»
- «Aktiviteten «‹tittel›» er lagret (‹periode›). Den vises ikke i ‹valgt år›.»
- Årsak for ugyldig visningsdato: «datoen må være en ekte dato skrevet som dd.mm.åååå»

**Uavhengig kontroll:** ChatGPT kontrollerte utkastet mot de 14 kriteriene 2026-12-02 (konklusjon: korrigering, avgrensede presiseringer). Håndteringen står i `.logs/lars-tellef-risoy/987-2026-12-02-08-22-43-story-1-5-spesifikasjon.md`.

## Verification

**Commands:**
- `npm test` -- expected: alle grønne (utgangspunkt på `main`: 177)
- `npm run typecheck` -- expected: ingen feil
- `npm run build` -- expected: klienten bygges

**Manual checks (del B, av Lars, ikke verifisert før resultatet er notert):**
- Edge og Chrome: synlig fokusring i modal og datovelger; hele flyten med bare tastatur; tabulatorrekkefølge årvelger → «Ny aktivitet»
- Bakgrunnen kan ikke nås med mus eller tastatur
- Stikkprøve med Windows Narrator: meldingsstripe, lagringsfeil, «Lagrer …» og årsaken ved utilgjengelige knapper leses opp
