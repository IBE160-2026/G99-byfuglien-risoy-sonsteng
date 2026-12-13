---
title: 'Story 2.6: Slette aktivitet med bekreftelse'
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

**Problem:** En avlyst aktivitet blir stående i planen.

**Approach:** `DELETE /api/activities/:id`, og «Slett» i F3 med bekreftelsen F5 i samme modal.

## Boundaries & Constraints

**Always:**
- Kriteriene og vedtatt ordlyd for Story 2.6 i `epics.md` gjelder ordrett.
- Test først (TDD) for alt som kan verifiseres automatisk.
- I F5 er «Avbryt» primær, først og fokusert; «Slett aktiviteten» sekundær til høyre. Esc = «Avbryt» → F3 med fokus på «Slett».
- Sletting bare gjennom `PlanStore.endre`; ukjent `id` kaster der, så ingenting skrives. Svar 204 uten kropp.
- Mens kallet pågår, sendes ikke et nytt, og «Avbryt»/Esc er sperret med synlig årsak (som lagring i 1.5).
- Etter sletting brukes aldri utløseren: fokus på dagsoversiktens overskrift hvis den fortsatt finnes, ellers månedsoverskriften; ikke meldingen. Ingen angreknapp.
- Ukjent utfall: 1.5-reglene (ingen gjentakelse, sperre, «Hent planen på nytt»). Etter ukjent utfall hevder ingen senere melding at aktiviteten ikke er slettet.
- Ny mikrotekst merkes [FORELØPIG].

**Never:** angre, papirkurv, flervalg, nye metoder i `PlanStore`, idempotensnøkler, ny avhengighet.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior |
|---|---|---|
| Bekreftelse, éndags / flerdags | F3 → «Slett» | «Aktivitetsdetaljer › Slett»; «Slette aktiviteten? «‹Tittel›» (18.03.2026) fjernes fra planen. Slettingen kan ikke angres.» / «(02.03.2026–13.03.2026)» |
| Avbryt / Esc | | F3; ingen `DELETE`; ingen melding |
| Slettet fra rutenettet | 204 | modalen lukkes; borte i F1/F2; «‹Tittel› er slettet.»; fokus månedsoverskriften |
| Slettet fra dagsoversikt | dagen har flere / ingen igjen | oversikten oppdatert, fokus dens overskrift / lukket, fokus månedsoverskriften |
| Bekreftet feil | `STORE_WRITE_FAILED`, `STORE_CORRUPT` | F5 beholdes: «Slettingen mislyktes. Aktiviteten er ikke slettet. Prøv igjen.» [FORELØPIG] (+ serverens melding ved korrupt fil); «Prøv igjen» primær; fokus på meldingen |
| `NOT_FOUND` | allerede borte | fjernes fra klientens plan; retur som slettet; «Aktiviteten finnes ikke lenger i planen.» [FORELØPIG] |
| Ukjent utfall | ingen/uleselig svar, `INTERNAL_ERROR` | «Fikk ikke svar fra appen. Slettingen kan være gjennomført. Kontroller planen før du prøver igjen.» [FORELØPIG]; ingen suksess- eller feilmelding |
| … `id` borte i ny plan | | *lagret*: som slettet |
| … uendret aktivitet og plan | | *ikke funnet*: «Prøv igjen» |
| … ellers | endret, andre endringer, ukjent tidligere plan | *uavklart*: kontroller; nytt forsøk krever bekreftelse |
| Tidligere ukjent, så bekreftet feil | | «Det siste sletteforsøket mislyktes. Et tidligere forsøk kan likevel være gjennomført. Kontroller planen før du prøver igjen.» [FORELØPIG] |
| Server | `DELETE` gyldig / ukjent `id` / korrupt / skrivefeil | 204, bare den fjernet / 404 / 500 / 500; ved feil filen uendret |
| FR-11 | 30.12.2026–02.01.2027 slettet fra januar 2027 | borte i begge år; tallene for desember 2026 og januar 2027 ned 1 |

**Avklart (Lars 2026-12-04):** nytt sletteforsøk etter *uavklart* krever eksplisitt bekreftelse: F5 viser oppdatert tittel og periode, «Avbryt» er fortsatt primær, og knappen heter «Slett likevel» [FORELØPIG]. Enter eller et gjentatt tastetrykk bekrefter ikke.

</frozen-after-approval>

## Code Map

Sammenlignet 2026-12-05 med `integrasjon/natt-2026-12-04` (ebeb9c8, lokal): 1.3–1.6, 1.4, 2.1 og 3.7a; ingen av dem er i `main`. Forutsetter 2.4 (og 2.5 for «Rediger»), som ikke er implementert.

- `server/core/aktiviteter.ts` -- ny `slettAktivitet(store, id)` på `store.endre`; kjernefeilen for ukjent `id` deles med `PUT` (lages av den som kommer først). `byggAktivitet` (3.7a) trengs ikke
- `server/http/activities.ts`, `error-handler.ts` (`fromCoreError`), `api-error.ts` (`notFound(melding)`) -- som `PUT` i 2.5; `shared/api.ts`: 204 i filhodet
- `server/adapters/json-store.ts` -- `endre` skriver ikke når funksjonen kaster; uleselig fil gir `StoreCorruptError` før den kalles. Ingen endring
- `client/src/lagring/lagringsutfall.ts` -- `utforSkriving` støtter `DELETE` og tom kropp (`z.undefined()`); `NOT_FOUND` kommer som `bekreftet-feil`. Ny `avklarSletting`
- `client/src/App.tsx`, `aktivitet/LagretMelding.tsx`, `felles/Meldingsstripe.tsx` -- `App` holder `lagret: Aktivitet | null`, og `LagretMelding` legger teksten i `Meldingsstripe`. Slettemeldingene må inn i samme stripe (én live-region), og en ny melding erstatter den forrige
- `client/src/felles/Modal.tsx` -- `escSperret` finnes; `initialFokus` leses bare ved åpning, så F5 flytter fokus selv; ved lukking gir `Modal` fokus til utløseren om den er tilkoblet, så eieren må alltid sette målet etter sletting
- `client/src/aktivitet/NyAktivitetModal.tsx` -- lokale `utilgjengelig` og `stoppHoldtEnter`; fasene for ukjent utfall ligger i komponenten. `hentPlan()` og `startHenting()` er felles
- `tests/client/fakeApi.ts` (`kallMed` tar bare `GET`/`POST`), `tests/server/activities.test.ts`
- `_bmad-output/planning-artifacts/ux-designs/ux-G99-byfuglien-risoy-sonsteng-2026-11-02/wireframes/flow-f5-sletting-2026-11-09.forhandsvisning.png` (ikke gjennomgått for dette utkastet)

## Tasks & Acceptance

**Execution** (test først):
- [x] `server/core/aktiviteter.ts`, `server/http/activities.ts`, `error-handler.ts`, `shared/api.ts` (filhode), `tests/server/activities.test.ts` -- `slettAktivitet` og `DELETE`; serverraden; omstart
- [x] `client/src/lagring/lagringsutfall.ts`, test -- `avklarSletting(forrige, etter, id)`
- [x] `client/src/aktivitet/Slettebekreftelse.tsx`, `AktivitetModal.tsx`, tester -- «Slett» i F3, F5 med feil og ukjent utfall, dobbelttrykk og holdt Enter; `escSperret` under kallet; `utilgjengelig` og `stoppHoldtEnter` flyttes til `client/src/felles/` om det ikke er gjort; `useApenAktivitet` (2.4) lukker ikke på forsvunnet `id` mens F5 er åpen (F5 styrer returen)
- [x] `client/src/App.tsx`, `aktivitet/LagretMelding.tsx` / `felles/Meldingsstripe.tsx`, `App.test.tsx` -- planen oppdateres, melding, reservefokus, FR-11
- [x] `README.md` -- status

**Acceptance Criteria:** `epics.md` Story 2.6; matrisen over.

## Implementation Notes

**Etter review (2026-12-05):** seks funn rettet; full verifikasjon grønn (resultat i sluttrapporten for dagen). Ikke committet: øyeblikksbilde i `refs/snapshots/2-6`, utgangspunkt `refs/snapshots/2-5`. Origin-testen er `it.todo` og må verifiseres før `done` (krever PR #10 i `main`). Manuelle kontroller (Edge, Chrome, Narrator, omstart) er ikke gjort.

**Utgangspunkt:** Story 2.2–2.5 og `feat/1-6-feltvalidering` ligger ucommittet i arbeidskatalogen (øyeblikksbilde `refs/snapshots/2-5`; 1403 tester og typecheck grønne); diffen for 2.6 regnes mot det. Fra 2.5: `FinnesIkkeFeil` finnes i `server/core/aktiviteter.ts`, `PUT`-testene ligger i `tests/server/activities-put.test.ts`, `AktivitetModal` bytter innhold i samme modal, og `useSkjemaramme` nullstilles når skjemaet forsvinner.

**Gjennomført 2026-12-05 (KI-agent), ucommittet:** `npm run typecheck`, `npm test` (1472 grønne, 2 todo) og `npm run build` er grønne. Manuelle kontroller er ikke utført, og Origin-testen står som `it.todo`.

- F5 ligger i `client/src/aktivitet/Slettebekreftelse.tsx`; fasene er interne, så visningen utvides bare med `'slett'` (ingen egen `'slettefeil'`).
- Fokus etter sletting (`lukkEtterSletting` i `useApenAktivitet.ts`): fra en blokk i rutenettet alltid månedsoverskriften (`epics.md` og matrisen), også når dagsoversikten er åpen; ellers dagsoversiktens overskrift hvis den finnes.
- «‹Tittel› er slettet.» vises uten anførselstegn rundt tittelen (`epics.md`); wireframen for F5 viser dem.
- «Avbryt» står først i alle tilstander (`epics.md` og `EXPERIENCE.md` går foran wireframen, panel F). I feil- og «ikke funnet»-tilstanden er «Prøv igjen» primær.
- `App` husker per `id` det ukjente kallet og om det endte «uavklart». Et nytt F5 starter sperret og henter planen. Viser et svar etter at F5 er lukket at aktiviteten er borte, vises slettemeldingen uten at noen modal lukkes av den.
- Det andre klikket i et dobbeltklikk (`detail > 1`) bekrefter ikke sletting.
- Ny [FORELØPIG] mikrotekst utover matrisen: tekstene for sletting pågår, sperre, «ikke funnet», «uavklart» og serverens `NOT_FOUND` for `DELETE`.

## Spec Change Log

**2026-12-06 – Origin-test og D2 for slettemeldingen (nattøkt under Lars' mandat B9/B15).**
- Origin: `main` (090fc21, PR #10) er med via stabelen. `it.todo` i `tests/server/activities.test.ts` er erstattet av tre tester i «Origin (AD-1)»: 403 `VALIDATION_FAILED` og uendret planfil for fremmed `Origin` og `Origin: null`; 204 for appens eget `Origin`. Mutasjonsprøve: uten `originCheck` feiler de to avvisningstestene.
- D2: samme mekanisme som avviket i Story 1.5 (manuell kontroll 2026-12-05) gjelder slettemeldingen når F5 lukkes. `App` holder nå hele stripemeldingen (`Stripemelding`) som ventende til to animasjonsrammer etter at bakgrunnen er aktiv igjen. `onSlettetEtterLukking` (modalen er alt lukket) er uendret. Test først: «setter slettemeldingen inn i en senere ramme …» feilet før rettelsen. Fokusretur og ordlyd er uendret. Opplesing må fortsatt kontrolleres med Narrator.

**2026-12-05 – godkjent ved CHECKPOINT 1 av Lars Tellef Risøy**, inkludert B1–B7, med presiseringene: «Utnytt godkjent stabling og faktiske avhengigheter. Ikke vent på merge av urelaterte stories.» «Avklar merge- og ferdigstillingsrekkefølgen for 2.2–2.4 slik at vi ikke bryter sprintplanens regel om uferdige delleveranser. Dette skal ikke blokkere implementering på stablede brancher.» «Gjenbruk nødvendig felleskode fra 3.7a i 2.5 uten konkurrerende implementeringer.» «Behold korrekt håndtering av tidligere ukjent lagrings- og sletteutfall.» «Origin-testene skal være verifisert før de berørte storyene ferdigstilles.»

**2026-12-05 (dag) – avhengigheter kontrollert mot branchene (KI-agent, etter Lars' instruks om ikke å kreve merge av urelaterte stories).** Bare ikke-frosne deler er endret. CHECKPOINT 1 gjenstår; status er `draft`.

**2026-12-04 – anbefalte løsninger godkjent av Lars Tellef Risøy.** «Jeg godkjenner alle anbefalte løsninger og dokumenterte avvik for 2.2–2.6 som er presentert i beslutningsoversikten.» «Disse beslutningene godkjenner de presenterte løsningene, men erstatter ikke obligatorisk menneskelig spesifikasjonsgjennomgang der denne gjenstår.» Stablingen 2.1 → 2.2 → 2.3 → 2.4 → 2.5 → 2.6 på separate brancher er godkjent. **CHECKPOINT 1 for spesifikasjonen gjenstår; status er `draft`.**

**2026-12-05 – avstemt mot koden (KI-agent).** Code Map, oppgaver og utdaterte utsagn er sammenlignet med `integrasjon/natt-2026-12-04` (ebeb9c8). Frosne blokker og vedtak er ikke endret. **CHECKPOINT 1 gjenstår; status er `draft`.**

## Til CHECKPOINT 1

**Avgjort 2026-12-05:** Lars godkjente anbefalingene nedenfor.

1. **Grunnlag (avklart av avhengighetskontrollen 5.12).** 2.6 stables på 2.5 etter godkjent stabling og trenger ingenting fra 3.7a: `utforSkriving` støtter alt `DELETE` med tom kropp, og `fromCoreError` og `notFound` finnes.
2. **«Aktiviteten er ikke slettet» etter at F5 er lukket.** Lagringsmeldingene fra 1.5 sier ingenting om planen, fordi et tidligere kall, også fra et lukket skjema, kan bli utført (Lars 4.12). Den frosne blokken sier at ingen senere melding etter ukjent utfall hevder at aktiviteten ikke er slettet. Ligger tilstanden bare i F5, glemmes den ved lukking. **Anbefaling:** `App` husker `id`-er med ukjent sletteutfall så lenge appen kjører, og F5 bruker da teksten om det tidligere forsøket; ordlyden beholdes. Omlasting nullstiller (restrisiko).
3. **Origin.** Koden har ingen Origin-kontroll (PR #10 er ikke i `main`). `DELETE` i `api`-routeren dekkes når den kommer. **Anbefaling:** som for 3.7a: `it.todo` nå, og Origin-testen verifiseres før storyen settes til `done`.

## UX-presisering 2026-12-07: meldingsstripen følger toppen ved rulling

- **Observasjon (menneskelig test, H7 B):** etter sletting fra dagsoversikten lå bekreftelsen utenfor synsfeltet.
- **Beslutning:** Lars Tellef Risøy og Sebastian Byfuglien 2026-12-07 (Sebastians godkjenning muntlig, gjengitt av Lars). UX-presisering; PRD, AC og AD er uendret.
- **Endring:** den felles `Meldingsstripe` er `position: sticky` øverst. Mens den vises er sidens `scroll-padding-top` lik stripens høyde pluss 8 px til fokusringen, og et element som alt har fokus bak stripen rulles fram. Utseende, varighet og aria-live er uendret, og fokus går samme sted som før etter «Lukk»; ved museklikk rulles det ikke dit (se beslutningspunktet under).
- **Endret 2026-12-08 (Lars):** museklikk på «Lukk» flytter ikke lenger fokus; tastatur som før. Gjelder foran formuleringen over om at fokus går samme sted.
- **Verifisert (agent):** test først; `npm run typecheck`, `npm test` (1876 grønne) og `npm run build`. Hodeløs Edge 1366 × 650 og 480 × 700, sletting fra dagsoversikten med tastatur: stripen øverst, 60 Shift+Tab og 60 Tab uten dekket fokus, stripen på vanlig plass under toppfeltet etter rulling opp. Nettleserprøven fant at overskriften ble dekket; rettet før commit.
- **Uavhengig review (KI-underagent, fersk context, ikke full `bmad-code-review`):** to middels og ett lavt funn, alle rettet: fokus på stripens egne kontroller rullet siden (negativ `scroll-margin-top`); museklikk på «Lukk» kastet brukeren til toppen (`preventScroll` ved mus, fokusregelen uendret); en høyere melding kunne dekke fokus (kontrollen kjøres når stripen vokser). 1878 tester grønne; hodeløs Edge bekreftet at rulleposisjonen står.
- **Gjenstår:** menneskelig etterkontroll (H7 A/B, lagret-melding, Narrator-opplesing uendret) og `bmad-code-review` i fersk økt. Manglende fokusring i ekte Chrome (eget åpent avvik) er ikke berørt.

### Review Findings (bmad-code-review 2026-12-07, `295d78f` + `dd1d36c`)

Fire lag i ferske contexts (KI). Omfanget og rettingen av relevante funn er bestilt av Lars i nattmandatet; checkpoint i steg 1 er ikke bekreftet særskilt. Status er ikke endret.

- [x] [Review][Decision] Museklikk på «Lukk» gir fokus til «Ny aktivitet» utenfor synsfeltet — mellomrom/Enter etterpå åpner skjemaet, og neste Tab ruller til toppen. Valg: (1) behold (rulleposisjonen bevares), (2) rull til toppen som før, (3) ikke flytt fokus ved museklikk. Venter på Lars (UX: Sebastian).
  - 2026-12-08: Lars besluttet alternativ 3 (ikke flytt fokus ved museklikk; tastatur som før). Implementert test først. Lars informerer Sebastian (UX-ansvarlig) i etterkant.
- [x] [Review][Patch] Fokus på en sektor i årshjulet (SVG) ble ikke rullet fram [client/src/felles/Meldingsstripe.tsx]
- [x] [Review][Patch] Siden kunne rulle selv om stripen sto på vanlig plass [client/src/felles/Meldingsstripe.tsx]
- [x] [Review][Patch] Fokus i en dialog kunne rulles uten at noe var dekket [client/src/felles/Meldingsstripe.tsx]
- [x] [Review][Patch] Testhull: museklikk/tastatur på «Lukk», ny måling når stripen vokser, opprydding i testene
- [x] [Review][Patch] EXPERIENCE.md lovet for mye om dekket fokus, og «Endring» over motsa koden
- [ ] [Review][Defer] Festing og rullemarg kan bare verifiseres i nettleser — H7-etterkontrollen, også Tab til «Lukk» mens siden er rullet

**Avvist:** manuell rulling kan føre fokus bak stripen (følger av fast stripe); ny like høy melding sjekkes ikke på nytt (fokusflytting etterpå følger rullepolstringen); ingen makshøyde ved sterk zoom (krever egen rulling i stripen; lite sannsynlig).

## Review Triage Log

Blind Hunter, Edge Case Hunter og Verification Gap, 2026-12-05 (KI-review i byggeøkten, ikke `bmad-code-review` eller PR-review).

| Funn | Vurdering | Rute | Grunnlag |
|---|---|---|---|
| Lukking og ny åpning av F5 etter ukjent eller uavklart utfall går forbi sperren (Edge, Blind) | medium | patch | Eieren husker kallet per id; ny F5 henter planen først og beholder «Slett likevel». |
| Sletting bekreftet etter «Avbryt» skjer uten melding, og «er lagret» kan bli stående (Blind, Edge) | medium | patch | Slettemeldingen vises i stripen også da. |
| Destruktiv knapp står først etter feil, mot EXPERIENCE.md og epics.md (Blind) | medium | patch | «Avbryt» står alltid først. |
| «Slett likevel» er ikke knyttet til spørsmålet for skjermleser (Blind) | low | patch | Spørsmålet er knappens beskrivelse. |
| Vanlig lukking etter en sletting er ikke testet (Verification Gap) | medium | patch | App-test lagt til. |
| Kravet om bekreftelse, planendring under DELETE og ny henting etter feilet henting er utestet (Verification Gap, Blind) | low | patch | Tester lagt til. |
| Origin-vernet for DELETE finnes bare som it.todo (alle tre) | medium | defer | Vedtatt sperre: verifiseres før `done`. |
| Avvikene mangler i listen til correct-course (Blind) | low | defer | Visningen «slettefeil» og anførselstegn i wireframen. |
| Ved sent svar går fokus til dagsoversiktens overskrift også når F3 kom fra en blokk (Edge, implementer) | low | defer | Avviker fra direkte sletting i et sjeldent forløp. |
| Skrivefeil ved sletting gir servermelding om lagring, som F5 ikke viser (Blind) | false | reject | Matrisen viser servermeldingen bare ved korrupt fil. |
| NOT_FOUND fra ukjent adresse tolkes som at aktiviteten er borte (Blind) | low | reject | Klient og server startes fra samme bygg. |
| Like id-er i håndredigert fil slettes samlet (Blind) | low | reject | Appen lager unike id-er. |
| Minnet om ukjent utfall går tapt ved omlasting; duplisering og klassenavn; sporing (Blind) | low | reject | Akseptert restrisiko; opprydding senere. |

### Review Findings

`bmad-code-review` i fersk økt 2026-12-06 (KI-agent, mandat B11); Blind Hunter, Edge Case Hunter, Verification Gap og Acceptance Auditor på 2.6s egne commits (2f6d377, 21e39e7, b3130e9); merge-innholdet fra 1.5, 1.6, 2.2–2.5 og main er ikke reviewet. Sletteappløpet (21e39e7), Origin-testene for DELETE og D2 for `onSlettet` ble funnet i orden. Statusen settes ikke til `done`: det krever godkjenning fra et annet gruppemedlem, manuelle kontroller (Narrator, Edge, Chrome) og KI-logg.

- [x] [Review][Patch] D2 gjaldt bare `onSlettet`: `onSlettetEtterLukking` satte stripen direkte, også mens en annen aktivitets modal er åpen og bakgrunnen er inert, og en eldre ventende melding kunne overskrive en nyere [client/src/App.tsx:245]. Rettet: begge går via `ventendeStripe`, som også venter mens en aktivitetsmodal er åpen. Ny App-test først (feilet): «et sent svar om sletting mens en annen aktivitets modal er åpen»; den eldre testen «Avbryt under hentingen» venter nå på meldingen (`waitFor`).
- [x] [Review][Patch] Svak verifikasjon i sletteappløpet: en betinget `if` før første trykk og `minne.get(...)?.uavklart ?? true` kunne bestå uten å prøve vernet [tests/client/Slettebekreftelse.test.tsx]. Rettet: deterministisk forventning og ingen `?? true`.
- [x] [Review][Patch] 404-teksten til `PUT` (etter at `FinnesIkkeFeil` fikk `handling`) var ikke festnet; sletteteksten hadde også bestått testen [tests/server/activities-put.test.ts]. Rettet: to forventninger på den redigeringsspesifikke teksten.

**Rejected:** (false) DELETE som svarer etter at F5 er avmontert og utdatert `slettet`-flagg: «Avbryt»/Esc er sperret mens DELETE pågår, og `onSlettet` kalles bare montert. (low) Hvert `NOT_FOUND` tolkes som slettet (klient og server er samme bygg; vedtatt i matrisen), serverens egen `DELETE`-tekst brukes ikke i klienten (matrisen fastsetter klientteksten), `handling` i `FinnesIkkeFeil`, kopiert avklaringslogikk i stedet for delt hook, `visDato` eksportert fra komponentfil, tittelen «Aktivitetsdetaljer › Slett», `aria-describedby` byttes mot årsaken mens knappen er utilgjengelig, minne om ukjent utfall nullstilles ikke ved senere redigering (gir bare en ekstra bekreftelse), sen `uavklart` viser først feil knapper til første trykk (ingenting sendes uten bekreftelse), fokus etter mislykket gjenhenting, id-format og sikkerhetskopi av planfilen, Origin for `localhost`, `slettDenApne` ved like tekster, spesifikasjonens motstridende Origin-notat (rettelsen er å redigere specen). (utenfor reviewen) testplan og KI-logg.

### Review 2026-12-06 (B24, fersk context)

Ny, fullstendig `bmad-code-review` i fersk context etter beslutning B24 (Lars Tellef Risøy 2026-12-06), på `origin/feat/2-5-redigere-aktivitet...HEAD` (head 7af4f43) avgrenset til `client/`, `server/`, `shared/`, `tests/` (25 filer, +1811/-62): 2f6d377, 21e39e7, b3130e9, db19fab og 2.6-delene av merge-løsningene (`Stripemelding`/`ventendeStripe` i `App.tsx`, B21-plasseringen i `AktivitetModal.tsx` fra 7af4f43). Merge-innhold fra 2.5 og lavere er ikke reviewet. Review-modus `full`. Fire lag (Blind Hunter, Edge Case Hunter, Verification Gap, Acceptance Auditor) kjørt som parallelle underagenter; triage av én agent som leste koden utover diffen.

Stoppunkter: CHECKPOINT (steg 1) ble lagt fram og besvart av Lars via koordinatoren: «Fortsett (anbefalt)». Steg 4-HALT for decision-needed og patch ble ikke nådd: ingen funn gjenstår etter triage. Ingen kode er endret. Tidligere funn (db19fab, 2026-12-06 natt) er vurdert selvstendig og ikke duplisert; det eneste deferred-punktet som ble funnet på nytt (fokus etter sent svar) står alt i `deferred-work.md`.

Resultat: 0 `decision-needed`, 0 `patch`, 0 `defer`; alle funn fra lagene (Blind 12, Edge 9, Acceptance 5, Verification Gap 0 pluss én merknad) er avvist, med vurdering `false` eller `low` (listen under grupperer dem). Ren review. Testbevis gjenbrukt: e2e i `nattarbeid-2026-12-05/e2e/kjoring-B21/` (8/8 i Edge mot 7af4f43, inkl. H7 og H8). Kontrollert på nytt i denne økten: `npm run typecheck` grønn; `Slettebekreftelse`, `lagringsutfall`, `activities` og `activities-put` (166 tester) og `App.test.tsx` (135 tester) grønne. Full `npm test` og `npm run build` er ikke kjørt på nytt (ingen kodeendring). Narrator, Edge og Chrome (manuelt) er fortsatt ikke kontrollert; D2 for slettemeldingen er bare verifisert i jsdom.

**Rejected:**
- (false) Utdatert `slettet`-flagg i `useApenAktivitet` (Blind, Edge): `lukkEtterSletting` kalles bare fra en montert F5, så `tilstand` og `vist.current` er satt og flagget nullstilles i samme layout-effekt.
- (false) `fjern()` uten `montert`-sjekk (Edge): «Avbryt», Esc og bakgrunnsklikk er sperret mens DELETE pågår (`escSperret`, `lukk()`), og `useApenAktivitet` lukker ikke F5 ved forsvunnet `id`; F5 kan ikke avmonteres under kallet.
- (false) Dupliserte React-nøkler i meldingsavsnitt (Edge): avsnittene er faste tekster og én servermelding; de er ikke like.
- (false) Gammelt hent-svar kan sette bekreftelseskravet etter at DELETE er sendt (Edge, påstand om 21e39e7): kravet leses ved hvert trykk via `krevesBekreftelse`, og «Prøv igjen» etter «ikke funnet» er tillatt i matrisen; et senere `uavklart` endrer bare neste forsøk.
- (false) Ingen kontroll av Origin-mutasjon (Edge): `originCheck` er montert for alle metoder i `api`-ruteren, og testene (b3130e9) avviser fremmed `Origin` og `Origin: null`; mutasjonsprøven er dokumentert i spec-endringsloggen.
- (low) Fokus faller til `body` om verken dagsoversikt eller månedsoverskrift finnes (Blind, Edge): månedsvisningen er alltid montert når en aktivitetsmodal kan åpnes.
- (low) Én ventende melding i `ventendeStripe` kan overskrives (Blind, Edge): en ny melding skal erstatte den forrige (specen).
- (low) Gammel melding («er lagret») står i stripen i to rammer, eller mens en annen modal er åpen, før slettemeldingen kommer (Acceptance): avveining i D2-rettelsen; bare to rammer i normalforløpet.
- (low) Fokusregelen for sent svar skiller seg fra direkte sletting (Acceptance): står alt i `deferred-work.md` (2.6, 2026-12-05).
- (low) `uavklart` kan skyldes at planen er endret siden ukjent utfall (Acceptance): trygg retning, bare en ekstra bekreftelse; avvist av forrige review og uendret.
- (low) `avklarSletting` gir `lagret` også når `id` var borte i `forrige` (Edge): `forrige` er planen med aktiviteten; sjeldent og trygt.
- (low) Sletting `lagret` via ny henting oppdaterer ikke planen om svaret ble forbigått av en nyere henting (Edge): nyere henting leverer planen; ingen konkret feil vist.
- (low) Serverens 404-tekst for `DELETE` vises ikke, og to ulike tekster (Blind): matrisen fastsetter klientteksten; alt avvist.
- (low) Ingen versjonskontroll ved `DELETE` (Blind): idempotens- og versjonsnøkler er utelukket i «Never».
- (low) `visDato` eksportert fra komponentfil; stor komponent og duplisert tilstand; `ukjenteSlettinger` uten grense og tapt ved omlasting; løs type på `Sletteavklaring`; importrekkefølge; `NyAktivitetModal` har egen `utilgjengelig` (Blind, Verification Gap): opprydding uten konkret skade; restrisiko vedtatt tidligere.
- (low) Ugyldig `:id`, `DELETE` med kropp eller spørring, 404 ikke i `shared/api.ts`-hodet (Blind): ukjent `id` gir 404 uten skriving; ingen skade.
- (low) Negativ test med `setTimeout(50)` (Blind): tilstanden holder deterministisk (effekten er sperret av `aktivitetsmodalApen`), og testen følges av en positiv forventning.
- (low) `aria-describedby` byttes mot årsaken mens knappen er utilgjengelig; flere `role="status"`-områder; «Slett» uten ekstra signal (Blind, Acceptance): vedtatt og testet atferd; samme mønster som lagring i 1.5; Narrator-kontroll gjenstår.
- (utenfor reviewen) manglende testplan-, README- og KI-loggoppdatering og manuell verifikasjon (Blind, Acceptance): prosess; manuelle kontroller står under Verification.

**Steg 7 (avsluttende valg), 2026-12-06:** Reviewagenten la ikke fram steg 7 selv (avvik). Koordinatoren la det fram for Lars Tellef Risøy samme dag; svaret var «3 Ferdig». Workflowen er avsluttet; status `review` (Lars' statusregel: `done` først når prosjektets DoD er oppfylt).

## Design Notes

- **Ikke commit, push eller opprett PR** i denne gjennomføringen, og ikke bytt branch: all endring blir liggende ucommittet i arbeidskatalogen til Lars har kontrollert KI-loggen og gitt klarsignal (Lars 2026-12-05).

- **Avvik** (til `bmad-correct-course`): `PlanStore.endre` i stedet for `PlanStore.slett`; sperre av «Avbryt»/Esc under sletting er ikke fastsatt i `epics.md`.
- Lars' ordlyd 4.12 gjelder lagring; slettetekstene følger `EXPERIENCE.md` og er [FORELØPIG] (Sebastian).
- F3-knapper: «Rediger», «Slett», «Lukk» [plassering FORELØPIG].
- **Rekkefølge:** krever 1.2 og 2.4 (ferdigstilling av 2.4 krever 2.2 og 2.3). Retur til dagsoversikten testes i appen først etter 2.3.

## Verification

**Commands:** `npm test`, `npm run typecheck`, `npm run build` -- alle grønne

**Manual checks** (story-eier; ikke verifisert før resultat er notert):
- Edge og Chrome: sletting med tastatur fra rutenett og dagsoversikt; synlig fokus og retur; slettefeil og stoppet server; fortsatt borte etter omstart
- Narrator: bekreftelsesteksten ved åpning, feilmelding, meldingsstripen

### Review Findings (bmad-code-review 2026-12-12, statisk enkeltagent)

Statisk gjennomgang av koden på `main` (`adf6149`) mot spesifikasjonen og akseptansekriteriene i `epics.md`, utført av én KI-agent i fersk kontekst. Dette er verken firelags-review eller uavhengig menneskelig review, og ingen nye tester eller manuelle kontroller er kjørt for denne storyen; eksisterende bevis er gjenbrukt. Sjekklisten `docs/tilgjengelighet/sjekkliste-kjerneflyt.md` finnes ikke på `main` og er ikke brukt.

- Ingen åpne decision-needed eller patch (museklikk på «Lukk»: Lars valgte alternativ 3, 2026-12-08). Åpent avvik: ingen synlig fokusring på månedsoverskriften etter sletting med tastatur i ekte Chrome (`manuell-kontroll-pr27-29-2x.md`, reproduserbart, ikke reprodusert i hodeløs Chrome; mot NFR-7). Etterkontroll av H7 A/B etter `295d78f`/`dd1d36c` er ikke notert som utført. Narrator-kontroll H11 bestått (merknad: sen opplesning av slettemeldingen).
- Resultat: status uendret `review`.

`npm run typecheck` grønn. `npm test` på `adf6149`: 2520 grønne i andre kjøring (første kjøring hadde 8 feilede, ikke analysert; trolig belastning). Se KI-loggen `docs/ki-logg/2026-12-12-bmad-review-epic-2.md`. `done` settes ikke: prosjektets DoD krever også godkjent PR fra annet gruppemedlem og kontrollert KI-logg, som en statisk agent-review ikke kan gi.

**Oppfølging 12.12.2026:** det åpne Chrome-avviket (ingen synlig fokusring på månedsoverskriften etter sletting med tastatur) er etter sammenligning av scenariene dekket av senere menneskelig kontroll (samme scenario: Chrome, tastatur, sletting fra rutenettet, fokus på månedsoverskriften; Lars' vilkår fra 13.12 «nøyaktig samme scenario» ser oppfylt ut, hans bekreftelse gjenstår): K6 (Lars, Chrome, 08.12, F5-09 bestått) og tastaturgjennomgang av F1–F8 i Chrome 159 (Lars, 11.12), ført i `docs/tilgjengelighet/sjekkliste-kjerneflyt.md` (PR #31, ikke merget). Avviket er derfor ikke lenger åpent forutsatt at #31 godkjennes; fornyet kontroll er ikke gjort. Koden i `Slettebekreftelse.tsx` er rørt av senere merger (se sjekklisten §1.5).

**Lukket 13.12.2026:** Lars godkjente K6/F5-09 som testbevis for 2.6 (scenariet er det samme) og bestemte at avviket kan lukkes etter merge av #31. #31 er merget (`cab21f2`), og sjekklisten ligger nå på `main`. Det åpne Chrome-fokusringavviket regnes dermed som lukket. Statusen på 2.6 er fortsatt `review`: godkjent PR fra annet gruppemedlem og kontrollert KI-logg for økten gjenstår.
