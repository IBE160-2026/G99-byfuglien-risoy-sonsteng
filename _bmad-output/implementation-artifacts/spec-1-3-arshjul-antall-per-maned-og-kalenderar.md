---
title: 'Story 1.3: Årshjul med antall aktiviteter per måned og valg av kalenderår'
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

**Problem:** Appen er et tomt skall. Troppssjefen kan ikke se planen, hvilke måneder som har mye eller lite, eller bla mellom år.

**Approach:** Bygge F1: `App` henter hele planen én gang og eier plan og valgt kalenderår; en egen SVG-komponent tegner årshjulet fra en ren beregningsmodul; toppfeltet får kalenderårvelgeren. Tilstanden formes slik at 1.4, 1.5 del B og Epic 2 kan bruke den.

## Boundaries & Constraints

**Always:**
- Akseptansekriteriene for Story 1.3 i `epics.md` gjelder ordrett.
- Test først for alt som kan verifiseres automatisk.
- Datoberegning bare i `shared/dato.ts`; `Date` brukes bare til å lese «i dag» i lokal tid fra en injiserbar klokke (`klokke: () => Date`, standard `() => new Date()`). Valgt år settes én gang ved oppstart.
- Bytte av kalenderår gjør ingen nye kall. Planen hentes nøyaktig én gang per oppstart, også under `StrictMode`.
- Hjulet vises aldri med nuller når planen ikke er hentet.
- Bare CSS-variablene fra `global.css`; all tekst vises som ren tekst; ny mikrotekst merkes [FORELØPIG].
- Hjulets diameter følger tilgjengelig vindushøyde mellom 720 og 900 px. Tekst i hjulet har faste pikselstørrelser fra typografitokenene og skaleres ikke. Overskrift, forklaring og meldinger står ved siden av hjulet, ikke over det.
- Piltastene går rundt: fra desember til januar og motsatt.
- Januar har tabulatorstoppet første gang; deretter beholder sist fokuserte måned det.
- Månedene er fokuserbare uten knapperolle og presenteres ikke som knapper så lenge de ikke har noen funksjon (til 2.1).
- Månedsforkortelsene skrives med stor forbokstav («Mar»).
- Kalenderårvelgeren vises og virker i alle tre tilstander (henter, klar, feil).

**Never:**
- Kategorimerker, restindikator eller tegnforklaring (1.4).
- Åpne månedsvisningen ved klikk, Enter eller mellomrom (2.1).
- «Ny aktivitet», modal eller meldingsstripe (1.5), «Last opp dokument» eller demo-merke (Epic 3).
- Router, diagram- eller komponentbibliotek, nye avhengigheter, serverendringer, nye feilkoder.
- Egen knapp for å hente planen på nytt.
- Endringer i `testdata/` eller `docs/testplan/`.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|---|---|---|---|
| Startår | klokke 28.11.2026; 31.12.2026 23:30; 01.01.2027 00:30 | 2026; 2026; 2027 (lokal tid) | N/A |
| Månedsskifte | 29.09–02.10.2026 | september og oktober +1 | N/A |
| Årsskifte | 30.12.2026–02.01.2027 | 2026: desember; 2027: januar | N/A |
| Éndag | 15.03.2026 | mars +1 | N/A |
| Spenn over helt år | 15.11.2025–15.02.2027 | 2025: nov–des; 2026: alle tolv; 2027: jan–feb | N/A |
| Utenfor året | aktivitet i 2024, valgt 2026 | teller ikke | N/A |
| Tom måned | 0 | «0» og «Ingen aktiviteter» | N/A |
| Tomt år | ingen aktivitet berører 2027 | 12 × «0» og «Ingen aktiviteter er lagt inn i 2027» | N/A |
| Bøyning | 1 aktivitet i mars 2026 | tilgjengelig navn «Mars 2026, 1 aktivitet» | N/A |
| Rundt hjulet | fokus på desember + høyre eller ned; januar + venstre eller opp | januar; desember | N/A |
| Hjulstørrelse | vindushøyde 700, 1000 og 1200 px; endret vindushøyde | diameter 720, mellom 720 og 900, 900; følger endringen | N/A |
| Fjerne år | gjentatte ◀/▶ | 1999 og 2100 vises; ingen grense | N/A |
| Henter | `GET` ikke besvart | «Henter planen …» [FORELØPIG] i et `role="status"`-område som finnes før teksten settes inn; intet hjul | N/A |
| Ødelagt lager | 500 `STORE_CORRUPT` | bare serverens melding, som tekst, `role="alert"`; intet hjul | ingen automatisk gjentakelse |
| Annet feilsvar | 500 `INTERNAL_ERROR` med melding | serverens melding fulgt av «Last siden på nytt for å hente planen igjen.» [FORELØPIG]; intet hjul | som over |
| Ikke svar | nettverksfeil, uleselig svar, uventet form, eller 30 s | norsk melding om at planen ikke kunne hentes og hva brukeren kan gjøre; aldri bare teknisk kode | som over |
| Ny plan utenfra | `settAktiviteter` mens tilstanden er henter eller feil | tilstanden blir klar | senere svar, feil eller frist fra første `GET` endrer ingenting |
| Svar etter frist | svaret kommer etter 30 s | forkastes; feiltilstanden står | N/A |

</frozen-after-approval>

## Code Map

- `client/src/App.tsx` -- skall uten tilstand; får plan, valgt år og F1. `main` har `.app-main`.
- `client/src/App.css`, `client/src/styles/global.css` -- tokener, inkl. `--font-year-in-wheel`, `--font-wheel-count`, `--font-label`; `:focus-visible` bruker `--color-focus`.
- `tests/client/App.test.tsx` -- tre skalltester som skal bestå; `App` må kunne rendres med falsk `fetch`.
- `shared/dato.ts` -- `erGyldigDato`, `dagerIManed`, `sammenlignDato`. `feat/1-5-opprette-aktivitet` legger til nederst i `shared/dato.ts`, `shared/grenser.ts` og `tests/shared/dato.test.ts`; legg tilleggene her mellom `dagerIManed` og `erGyldigDato`, rett etter `MAX_JSON_BYTES` og øverst i testfilen. Filhodet «Nothing here uses Date» oppdateres.
- `sprint-change-proposal-2026-12-02.md` (PR #12) -- flytter Story 1.3 og dermed `App.tsx` og toppfeltet til Lars; `shared/dato.ts` eies av Elias (bare tillegg).
- `shared/api.ts` -- `AktiviteterSvar`, `Aktivitet`, `FeilSvar`; gjenbruk, ikke endre.
- `server/http/activities.ts`, `server/http/error-handler.ts` -- svar og meldinger; uendret.
- `feat/1-5-opprette-aktivitet` -- `client/src/lagring/lagringsutfall.ts` har `hentPlan()` med samme resultatform, og `client/src/aktivitet/bererAr.ts` er midlertidig; samkjøres i 1.5 del B, ikke her.

## Tasks & Acceptance

**Execution:**
- [ ] `shared/dato.ts`, `tests/shared/dato.test.ts` -- `idag(klokke)` (lokal dato som `ÅÅÅÅ-MM-DD`), `bererManed(startdato, sluttdato, ar, maned)`, `bererAr(startdato, sluttdato, ar)`; startårradene testes med `TZ=Europe/Oslo` og `TZ=America/New_York` satt i testen, så en UTC-basert løsning feiler
- [ ] `shared/grenser.ts` -- `HENTE_FRIST_MS = 30_000`
- [ ] `client/src/arshjul/aktiviteterPerManed.ts`, `tests/client/aktiviteterPerManed.test.ts` -- tolv lister (januar–desember) med aktivitetene som berører hver måned; 1.4 regner fordelingen av samme lister
- [ ] `client/src/plan/hentPlan.ts`, `client/src/plan/usePlan.ts`, `tests/client/plan.test.tsx` -- ett kall per `App`-instans (ikke modulglobalt), frist, tilstandene henter/klar/feil, `settAktiviteter(heleListen)`; resultatet er `{ utfall: 'hentet'; aktiviteter } | { utfall: 'feil'; code?; message? }`; opprydding i effekten må ikke gjøre det ene kallet verdiløst
- [ ] `client/src/arshjul/Arshjul.tsx` + CSS, `tests/client/Arshjul.test.tsx` -- SVG med tolv like sektorer, januar øverst, med klokka; forkortet navn, antall, tom måned, år i sentrum; geometrien regnes i faktiske piksler fra diameteren (ingen skalerende `viewBox` på tekst), og diameteren er vindushøyden minus plassen til toppfelt og marg, avgrenset til 720–900; beholderen har `role="application"` med navn «Årshjul ‹år›» så piltastene når appen også med skjermleser, og hver måned har `role="img"` med tilgjengelig navn («Juli 2026, 0 aktiviteter»), roterende `tabindex`, piltaster (høyre/ned neste, venstre/opp forrige), Home/End; `preventDefault` på disse og mellomrom, taster med Ctrl, Alt eller Meta ignoreres. Fokusring bare ved `:focus-visible`: 3 px `--color-focus` med 3 px `--color-focus-offset`, i et lag over alle sektorer med luft rundt hjulet så ringen ikke klippes; global `outline` slås av for månedselementene; reglene i `Arshjul.css`
- [ ] `client/src/arshjul/Arvelger.tsx` + CSS, `tests/client/Arvelger.test.tsx` -- `<nav aria-label="Kalenderår">` med ◀, forrige år, valgt år (`aria-current="page"`, ikke knapp), neste år, ▶; ◀/▶ heter «Forrige kalenderår, ‹år›» / «Neste kalenderår, ‹år›»; stabile React-nøkler per posisjon, så fokus blir på samme knapp etter bytte (den viser da neste år i rekken)
- [ ] `client/src/App.tsx`, `App.css`, `tests/client/App.test.tsx` -- `App({ klokke })`; velgeren i toppfeltet etter produktnavnet; F1 med overskrift, hjul, forklaring og meldinger
- [ ] `README.md` -- status: årshjulet vises

**Acceptance Criteria:**
- Given klokken 28.11.2026, when appen starter, then F1 viser 2026 og det er sendt nøyaktig ett `GET /api/activities` [auto]
- Given eksemplene i `epics.md`, when F1 viser 2026 og 2027, then månedstallene er som i matrisen [auto]
- Given F1, when den vises, then forklaringen «Tallene viser unike aktiviteter som berører måneden. En aktivitet over et månedsskifte telles i begge månedene, så tallene kan ikke summeres.» [FORELØPIG] står ved hjulet, og sentrum viser bare året [auto]
- Given velgeren, when ◀, ▶ eller et nabotall velges, then hjul og velger viser det valgte året uten nytt kall [auto]
- Given hjulet, when det tegnes, then tolv månedselementer står i rekkefølgen Jan–Des med klokka, januar i sektoren 0–30° fra klokken 12, hver med forkortet navn og antall [auto; like sektorer og sterke linjer manuelt]
- Given radene Startår–Fjerne år i matrisen, when F1 vises, then utfallet er som angitt [auto]
- Given hjulet, when det vises, then ingen måned har knapperolle, og klikk, Enter og mellomrom endrer ingenting [auto]
- Given velgeren, when den vises, then valgt år har `aria-current` og ◀/▶ navn med målåret [auto]; 2 px sterk kant, panelbakgrunn, `--radius-md`, minst 44 px og aldri oransje [manuelt]
- Given fokus på mars, when høyre eller ned, venstre eller opp, Home og End, then fokus står på april, februar, januar og desember uten årbytte, og nøyaktig ett element i hjulet har `tabindex=0` [auto; faktisk tabulatorrekkefølge og fokusring manuelt]
- Given `App` i `StrictMode`, when den rendres, then det sendes nøyaktig ett `GET /api/activities`, hjulet vises når svaret kommer, og fristen virker [auto]
- Given radene Henter–Svar etter frist i matrisen, when F1 vises, then utfallet er som angitt [auto, styrt klokke for fristen]

## Implementation Notes

## Spec Change Log

## Review Triage Log

## Design Notes

- **Grensesnitt mot 1.5 del B:** `App` eier planen og valgt år. 1.5-komponentene får `valgtAr`, `aktiviteter` (`null` til planen er hentet), `onPlanEndret(heleListen)` = `settAktiviteter`, `onByttAr(ar)` og «i dag» som `ÅÅÅÅ-MM-DD`. Dette er antakelsene i 1.5-spesifikasjonen. Med 1.3 overført til Lars (PR #12) avgjøres de ved godkjenning av denne; Sebastian informeres.
- **Del B av 1.5 må i tillegg:** samle de to `hentPlan` og fristkonstantene `HENTE_FRIST_MS`/`LAGRING_FRIST_MS`, og hindre at et eldre `GET`-svar overskriver en nyere plan (funn i review av 1.5 del A).
- **For 2.1:** `Arshjul` skal kunne få tabulatorstoppets måned utenfra. 2.1 gir månedene knapperolle og aktivering.
- **Konsistensretting i `DESIGN.md`** (Typography skriver «mar»): UX-spinen styrer ellers utseende; for «Mar» taler akseptansekriteriet, mocken og F1-skissen. Rettes ved neste `bmad-correct-course`.
- Året fylles til fire sifre før strengsammenligning; år utenfor 0000–9999 teller 0.
- **Godkjenning:** Lars 2026-12-02 besvarte de sju åpne spørsmålene (1A, 2A, 3A, 4A, 5B, 6B, 7A), godkjente grensesnittene mot 1.5 del B og godkjente innretningen med disse beslutningene. Denne teksten er oppdatert etter godkjenningen og ikke gjennomlest etterpå. Valg av ARIA-roller og størrelsesregel er gjort innenfor den utvidede forhåndsgodkjenningen samme dag.

[FORELØPIG] mikrotekst (Sebastian, UX-fagansvar, godkjenner): «Henter planen …»; «Planen kunne ikke hentes. Kontroller at appen kjører, og last siden på nytt.»; «Last siden på nytt for å hente planen igjen.»; «Forrige kalenderår, ‹år›», «Neste kalenderår, ‹år›», «Årshjul ‹år›», overskriften «Årshjulet» og forklaringen over.

## Verification

**Commands:** (kjør `npm ci` først i et nytt worktree)
- `npm test` -- alle grønne
- `npm run typecheck` -- ingen feil
- `npm run build` -- klienten bygges

**Manual checks (av Lars; ikke verifisert før resultat er notert):**
- Edge og Chrome, maksimert vindu på 1920 × 1080-skjerm ved 100 % skalering (noter `innerHeight`), stikkprøve ved 125 %: tolv like sektorer, januar øverst, sterke linjer, ingen overlapp, hele hjulet synlig uten rulling når vinduet har plass til minst 720 px; tekststørrelsen er lik ved 720 og 900 px
- Hele fokusringen synlig på alle tolv måneder, ingen rektangulær ramme, ingen ring ved museklikk; tabulatorrekkefølge toppfelt → hjul; piltaster, Home og End ruller ikke siden
- Velgeren: valgt-markering, klikkmål minst 44 px, nabotall; gråtoner (UX-DR39); tomt år
- Skadet planfil (`DATA_FILE` mot midlertidig fil) og stoppet server gir meldingene i matrisen
- Lesbarhet på projektor [VALIDERES]
- Stikkprøve med Windows Narrator: månedenes navn leses ved piltaster
- Kalenderårbytte under 1 s (NFR-6; testmengden fastsettes i testplanen, formell måling i 3.10)
