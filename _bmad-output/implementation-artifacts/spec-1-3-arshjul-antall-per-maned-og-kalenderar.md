---
title: 'Story 1.3: Årshjul med antall aktiviteter per måned og valg av kalenderår'
type: 'feature'
created: '2026-12-02'
status: 'done'
route: 'dispatch'
review_loop_iteration: 0
baseline_commit: '58e02ff7ee501173b5d0b3d6d85e50cf6b92ba0d'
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
- [x] `shared/dato.ts`, `tests/shared/dato.test.ts` -- `idag(klokke)` (lokal dato som `ÅÅÅÅ-MM-DD`), `bererManed(startdato, sluttdato, ar, maned)`, `bererAr(startdato, sluttdato, ar)`; startårradene testes med `TZ=Europe/Oslo` og `TZ=America/New_York` satt i testen, så en UTC-basert løsning feiler
- [x] `shared/grenser.ts` -- `HENTE_FRIST_MS = 30_000`
- [x] `client/src/arshjul/aktiviteterPerManed.ts`, `tests/client/aktiviteterPerManed.test.ts` -- tolv lister (januar–desember) med aktivitetene som berører hver måned; 1.4 regner fordelingen av samme lister
- [x] `client/src/plan/hentPlan.ts`, `client/src/plan/usePlan.ts`, `tests/client/plan.test.tsx` -- ett kall per `App`-instans (ikke modulglobalt), frist, tilstandene henter/klar/feil, `settAktiviteter(heleListen)`; resultatet er `{ utfall: 'hentet'; aktiviteter } | { utfall: 'feil'; code?; message? }`; opprydding i effekten må ikke gjøre det ene kallet verdiløst
- [x] `client/src/arshjul/Arshjul.tsx` + CSS, `tests/client/Arshjul.test.tsx` -- SVG med tolv like sektorer, januar øverst, med klokka; forkortet navn, antall, tom måned, år i sentrum; geometrien regnes i faktiske piksler fra diameteren (ingen skalerende `viewBox` på tekst), og diameteren er vindushøyden minus plassen til toppfelt og marg, avgrenset til 720–900; beholderen har `role="application"` med navn «Årshjul ‹år›» så piltastene når appen også med skjermleser, og hver måned har `role="img"` med tilgjengelig navn («Juli 2026, 0 aktiviteter»), roterende `tabindex`, piltaster (høyre/ned neste, venstre/opp forrige), Home/End; `preventDefault` på disse og mellomrom, taster med Ctrl, Alt eller Meta ignoreres. Fokusring bare ved `:focus-visible`: 3 px `--color-focus` med 3 px `--color-focus-offset`, i et lag over alle sektorer med luft rundt hjulet så ringen ikke klippes; global `outline` slås av for månedselementene; reglene i `Arshjul.css`
- [x] `client/src/arshjul/Arvelger.tsx` + CSS, `tests/client/Arvelger.test.tsx` -- `<nav aria-label="Kalenderår">` med ◀, forrige år, valgt år (`aria-current="page"`, ikke knapp), neste år, ▶; ◀/▶ heter «Forrige kalenderår, ‹år›» / «Neste kalenderår, ‹år›»; stabile React-nøkler per posisjon, så fokus blir på samme knapp etter bytte (den viser da neste år i rekken)
- [x] `client/src/App.tsx`, `App.css`, `tests/client/App.test.tsx` -- `App({ klokke })`; velgeren i toppfeltet etter produktnavnet; F1 med overskrift, hjul, forklaring og meldinger
- [x] `README.md` -- status: årshjulet vises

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

- AD-5-testen i `tests/shared/dato.test.ts` er endret: `Date` er nå tillatt i `idag()` (klokken og lokale datodeler), ellers ikke i filen.
- `App` eier også tabulatorstoppets måned (`tabulatormaned` / `onTabulatormaned` til `Arshjul`), for 2.1.
- Hjulets størrelse: vindushøyde − 125 px (toppfelt 77, marg i `main` 2 × 16, luft rundt sirkelen 2 × 8), avgrenset til 720–900. Den loddrette margen i `.app-main` er derfor endret fra 24 til 16 px; konstanten i `Arshjul.tsx` må følge endringer i toppfelt eller marg.
- Meldingen om tomt år står i det samme `role="status"`-området som «Henter planen …», så den også leses opp ved bytte av år.
- «Ingen aktiviteter» står på to linjer, så teksten holder seg innenfor sektoren ved 720 px.
- Fokusringen er ett lag sist i SVG-en som følger tabulatorstoppet og vises med `:has(.arshjul__maned:focus-visible)`.
- Prøve i hodeløs Edge (bygd app, fiktiv planfil i midlertidig mappe) 2026-12-03: ved 845, 945 og 1080 px vindushøyde ingen rulling, diameter 720/820/900, toppfelt 77 px, all tekst i hjulet innenfor egen sektor; Tab går toppfelt → januar; piltaster/Home/End/mellomrom ruller ikke; ring ved tastatur, ikke ved museklikk; skadet planfil gir serverens melding uten hjul. Dette erstatter ikke de manuelle kontrollene under «Verification», som ikke er utført.

## Spec Change Log

## Review Triage Log

Review 2026-12-03 med tre lag (blind-hunter BH, edge-case-hunter EC, verification-gap VG) på diffen fra `baseline_commit`. Ingen intent_gap eller bad_spec.

| # | Funn | Vurdering | Rute | Bevis |
|---|---|---|---|---|
| EC1 | Håndredigert planfil med ugyldige eller omvendte datoer telles feil | low | defer | `json-store.ts` validerer bare form (`z.string()`); stammer fra 1.2 |
| EC2, BH1 | Tekstkolonnen kollapser i smalt vindu og midtstilt rad klippes | medium | patch (utført) | `App.css`: `min-width: 12em`, `safe center`; teksten står fortsatt ved siden av hjulet |
| EC3 | `font`-regler nullstiller `tabular-nums` i hjulet | low | patch (utført) | rekkefølgen i `Arshjul.css` var feil; direkte retting |
| BH2 | Museklikk flytter tabulatorstoppet, og testene fanger ikke fokus | false | avvist | spesifikasjonen sier sist fokuserte måned beholder stoppet; klikk åpner og endrer ingenting synlig |
| BH3 | Bytte til år med aktiviteter annonseres ikke | low | avvist | EXPERIENCE.md › Annonsering lister ikke årbytte; krever nytt live-område |
| BH4 | Ingen opplysning om piltastene | low | avvist | spinen krever bare tilgjengelig navn per måned; mockens tekst nevner også Enter og tas med i 2.1 |
| BH5 | Nabotallene heter bare årstallet | low | avvist | de står i `nav` med navn «Kalenderår»; ny mikrotekst nødvendig |
| BH6 | Feilårsaker ved henting logges ikke | low | avvist | bare utviklerulempe; krever ny logging i klienten |
| BH7 | Feilmeldingene kan villede | low | avvist | ordlyden er fastsatt i matrisen og er [FORELØPIG]; tas i UX-godkjenningen |
| BH8 | `bererManed` kontrollerer ikke månedsnummeret | false | avvist | eneste kaller (`aktiviteterPerManed`) gir 1–12 |
| BH9 | Velgeren kan nå år -1 og 10000 | low | avvist | krever over 2000 klikk; datofunksjonene teller 0 der |
| BH10, VG3 | Sektortesten beskytter ikke todelt «Ingen aktiviteter» | low | patch (utført) | test for to `tspan`; faktisk tekstbredde er manuell kontroll |
| BH11, VG5 | Hjulstørrelsen avhenger av en toppfelthøyde ingen test måler | low | defer | jsdom har ikke layout; manuell kontroll, og 1.5B må ta hensyn til meldingsstripen |
| BH12 | Månedslistene beregnes på nytt ved hver rendring | low | avvist | liten plan; memoisering gir kompleksitet uten merkbar gevinst |
| BH13 | Åpent punkt 9 i `epics.md` om piltaster er ikke lukket | low | defer | avgjort av Lars (1A); rettes med `bmad-correct-course` sammen med `DESIGN.md` |
| BH14 | KI-logg, prøveskript og manuelle kontroller mangler i diffen | low | avvist | prosesskrav, ikke kodefeil; KI-logg utarbeides som utkast ved øktslutt |
| VG1 | Meldingen om tomt år er ikke bundet til `role="status"` | medium | patch (utført) | mutasjon besto alle tester; testen krever nå samme node |
| VG2 | Startår i lokal tid er ikke beskyttet i `App` under UTC-CI | medium | patch (utført) | testene setter nå `TZ`; UTC-mutasjon feiler |
| VG4 | Fokusring og stilark kontrolleres bare som tekst | low | defer | krever nettlesertest; ny avhengighet er utenfor storyen |

Etter rettelsene: `npm test` 319 grønne, `npm run typecheck` og `npm run build` uten feil.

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

**Agentutførte nettleserkontroller 2026-12-03** (headless Edge 158 over CDP mot bygget app med fiktive data; ikke menneskelig kontroll):
- Uten rulling ved `innerHeight` 845, 945 og 1080 (bredde 1920). Ved 1536 × 750 (125 %) er siden 845 px høy og ruller loddrett (foreløpig akseptert).
- All tekst innenfor egen sektor (målt tekstboks) ved alle fire størrelser og i tomt år; skriftstørrelsene 40/18/28 px er like; knappene i velgeren er 52–76 × 44 px.
- Tabulatorrekkefølge velger → hjul; piltaster går rundt, Home/End, ingen rulling; fokusringen ligger innenfor tegneflaten på alle tolv; ingen ring ved museklikk; ingen rektangulær ramme.
- Tilgjengelighetstreet gir `application` «Årshjul 2026» og tolv navngitte måneder. Gråtoner sett på skjermbilde.
- Skadet planfil og utilgjengelig plan-API gir meldingene, uten hjul. Årbytte 24–34 ms med 2000 fiktive aktiviteter (ikke formell NFR-6-måling).
- Chrome ble ikke kontrollert: installert versjon (83, fra 2020) lot seg ikke starte.

**Manual checks (av Lars; ikke verifisert før resultat er notert):**
- Edge og Chrome, maksimert vindu på 1920 × 1080-skjerm ved 100 % skalering (noter `innerHeight`), stikkprøve ved 125 %: tolv like sektorer, januar øverst, sterke linjer, ingen overlapp, hele hjulet synlig uten rulling når vinduet har plass til minst 720 px; tekststørrelsen er lik ved 720 og 900 px
- Hele fokusringen synlig på alle tolv måneder, ingen rektangulær ramme, ingen ring ved museklikk; tabulatorrekkefølge toppfelt → hjul; piltaster, Home og End ruller ikke siden
- Velgeren: valgt-markering, klikkmål minst 44 px, nabotall; gråtoner (UX-DR39); tomt år
- Skadet planfil (`DATA_FILE` mot midlertidig fil) og stoppet server gir meldingene i matrisen
- Lesbarhet på projektor [VALIDERES]
- Stikkprøve med Windows Narrator: månedenes navn leses ved piltaster
- Kalenderårbytte under 1 s (NFR-6; testmengden fastsettes i testplanen, formell måling i 3.10)

### Review Findings

`bmad-code-review` 2026-12-03 av PR #13 (`origin/main...56c0dad`) med fire lag: blind-hunter, edge-case-hunter, verification-gap og acceptance auditor. Lagene var underagenter uten øktens kontekst og ble kjørt ett om gangen. Triagen er gjort i samme (komprimerte) økt som implementerte storyen, ikke i en fersk økt. Ingen `decision-needed`, ingen brudd på akseptansekriteriene, ingen endring i produksjonskode.

Lars godkjente rettelsene og triagen 2026-12-03 og aksepterte prosessavviket med triage i samme kontekst. Manuelle kontroller er fortsatt krav før merge.

- [x] [Review][Patch] Testen «når og viser 1999 og 2100» lå på tidsgrensen og feilet av og til (medium) [tests/client/App.test.tsx] — `ga()` slår opp knappene én gang; målt 2,4 s.
- [x] [Review][Patch] Fokusringen kunne omslutte feil måned eller ligge på sektorlinjene uten at tester feilet (medium) [tests/client/Arshjul.test.tsx]
- [x] [Review][Patch] Teksttesten sjekket bare vinkel, ikke avstand fra sentrum; navnet lovet mer enn den beviste (low) [tests/client/Arshjul.test.tsx]
- [x] [Review][Patch] Sektorlinjene ble bare talt (low) [tests/client/Arshjul.test.tsx]
- [x] [Review][Patch] Ingen test krevde at `STORE_CORRUPT`-meldingen sier hva brukeren skal gjøre (low) [tests/server/activities.test.ts]
- [x] [Review][Patch] To importlinjer fra samme modul (low) [tests/shared/dato.test.ts]
- [x] [Review][Defer] Nye filnavn og ikke-domenenavn er på norsk, mot spinens «Språk i kode» og `AGENTS.md` (low) — deferred: gjelder også kode på `main`; avklares med `bmad-correct-course`.
- [x] [Review][Defer] Ugyldige eller omvendte datoer i håndredigert planfil (low) — deferred: alt ført i `deferred-work.md`.
- [x] [Review][Defer] Fokusring/stilark og toppfelthøyde testes ikke automatisk (low) — deferred: alt ført; sett rendret i nettleser, se under «Verification».

Hver av de fire nye testkontrollene (ring, tekstradius, linjer, feilmelding) og ringforskyvningen er prøvd mot en midlertidig mutasjon og feilet. Etter rettelsene: `npm test` 320 grønne, `npm run typecheck` og `npm run build` uten feil.

**Rejected**

- low: hjulet tar ikke hensyn til vindusbredde, 200 % zoom eller vannrett rullefelt — skrivebordsapp; rulling er foreløpig akseptert og vurderes manuelt.
- low: ingen håndtering av `forced-colors`, og ringen krever `:has()` — ikke krevd; gjeldende Edge og Chrome har `:has()`.
- low: årbytte mellom år med aktiviteter annonseres ikke; velgeren kan nå år utenfor 0000–9999; hentefeil logges ikke; feilmeldingenes råd kan gjenta seg; månedslistene beregnes på nytt — avgjort i forrige triage, uten nye vesentlige funn.
- low: `aria-current="page"` og kommentaren om `key` — ingen merkbar skade.
- low: ukjent feilkode fra serveren mister serverens tekst — klient og server leveres samlet.
- low: tom statusregion kan nå skjermleseren for sent — tas i den manuelle Narrator-kontrollen.
- false: `usePlan` har en ubrukt `settAktiviteter` — den brukes av Story 1.5.
- low: klikktesten flytter ikke fokus — kontrollert i nettleser (fokus uten ring).
- false: størrelsesregelen i notat og kode spriker — de stemmer (109 + 16).
- low: spesifikasjonen er `done` uten noterte manuelle kontroller — resultatene fra agentens kontroll er nå notert; de menneskelige gjenstår.

### Review Findings (fersk økt 2026-12-12)

`bmad-code-review` (headless) av den merget PR-en #13 (`387c599^1..387c599`) mot denne spesifikasjonen, utført i en fersk økt uten kontekst fra implementeringen; koden vurdert slik den står på `main` (`daad55e`). Gjennomgangen var manuell mot diffen (ingen underagenter) og dekker kantfall, akseptansekriterier og tester. Typecheck og tester ble ikke kjørt i denne økten.

Ingen `decision-needed`, ingen `patch`, ingen nye `defer`. Det forrige funnsettet (over) er fortsatt gyldig og ført.

**Rejected**

- low: `Arshjul.tsx` låser toppfelthøyden (`TOPPFELT_OG_MARG = 109`) til tall i `App.css`; avhengigheten er kommentert i begge filer og ikke merkbar for brukeren.
- low: fokuserbar `<g role="img">` i `role="application"` kan gi avvikende opplesning i noen skjermlesere; avgjort som [FORELØPIG] og dekkes av den manuelle Narrator-kontrollen.
- low: årvelgeren uten grenser kan vise negative år; `bererManed`/`bererAr` gir da 0 aktiviteter uten feil.

## Gjenbrukt testbevis for status `done` (12.12.2026)

Samlet fra eksisterende bevis; ingen nye tester kjørt for dette avsnittet. De menneskelige kontrollene som 2026-12-03 var krav før merge, er senere utført av Lars og er ført i `docs/tilgjengelighet/sjekkliste-kjerneflyt.md` (#31, venter på Elias' review): K1 (månedsnavigasjon, 08.12, Edge); kontroll A og B (11.12, Edge: F1-01, F1-02, F1-08, F1-09 bestått); tastaturgjennomgang i Chrome 159 (11.12, F1–F8 bestått); gråtoner F1-06 og automatisk kontrast/klikkmål (axe-core, 0 brudd; godkjent av Lars 11.12/12.12); Narrator delvis (F1-10 `ND`). Automatiske tester og CI er grønne (2520 tester på #31). **Gjenstår, ført `IG` i sjekklisten:** F1-11 (Narrator, piltaster i hjulet), F1-12, F1-13 og F1-14 (125 % skalering) samt rullingen ved enkelte skjermstørrelser (akseptert foreløpig av Lars 2026-12-03). **Er F1-11–F1-14 nødvendige for akseptansekriteriene i 1.3? Nei (vurdert 12.12):** kriteriene i epics.md (valg av år, sektorer, tellinger, forklaring, tomtilstander, ett tabulatorstopp, piltaster/Home/End, tilgjengelig månedsnavn, feilmeldinger) dekkes av enhetstester/komponenttester og av F1-01/02/08/09 (B, Edge og Chrome). F1-11 (Narrator i hjulet) og F1-13 (klikk med mus og tabulatorstopp) er supplerende kontroller fra review, F1-12 gjelder 1.4, og F1-14 gjelder 125 % skalering og rulling ved enkelte størrelser (akseptert foreløpig av Lars 2026-12-03; lesbarhet på projektor er [VALIDERES] og utelatt). De er ikke utført og er ikke krav for `done`. Statusen `done` hviler på at Lars har akseptert dette; Elias må bekrefte (se PR #65).

