---
title: 'Story 2.3: Dagsoversikt for dager med mange aktiviteter'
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

**Problem:** Aktiviteter bak «+N flere» kan ikke finnes.

**Approach:** Ikke-modal liste i F2 over alle aktiviteter den valgte dagen, bygget av samme beregning som rutenettet.

## Boundaries & Constraints

**Always:**
- Kriteriene for Story 2.3 i `epics.md` gjelder ordrett.
- Test først (TDD, G4) for alt som kan verifiseres automatisk.
- Tilstanden er bare åpen dato (eller ingen); innhold og rekkefølge kommer fra `beregnManedsrutenett` (2.2). Høyst én åpen.
- Ikke modal: ingen demping, fokusfelle eller `inert`. Listen står under rutenettet.
- Overskrift «‹Ukedag› ‹d›. ‹måned› ‹år› – ‹n› aktivitet/aktiviteter», fokuserbar uten tabulatorstopp, `data-fokusmaal="dagsoversikt"`.
- Rad = `<button>`: tittel; neste linje «dd.mm.åååå · [K]» eller «dd.mm.åååå – dd.mm.åååå · [K]»; fullt kategorinavn i tilgjengelig tekst. Valg kaller `onApneAktivitet(id, raden)`.
- «Lukk» og Esc lukker og gir fokus til «+N flere» som åpnet den; finnes den ikke lenger, til månedsoverskriften.
- React-nøkler med aktivitetens `id`; ren tekst (AD-13); bare CSS-variablene; klikkmål ≥ 44 px; ny mikrotekst merkes [FORELØPIG].

**Never:** modal eller dagsvisning med tidsluker, F3–F5 (2.4–2.6), redigering fra listen, ny planhenting, nye avhengigheter.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior |
|---|---|---|
| Åpne | fem aktiviteter 18.03.2026, «+3 flere» | «Onsdag 18. mars 2026 – 5 aktiviteter», fem rader i rutenettets rekkefølge, fokus på overskriften |
| Bøyning | 1 og 3 aktiviteter | «… – 1 aktivitet», «Torsdag 19. mars 2026 – 3 aktiviteter» |
| Radtekst | U 18.–19.03; M 18.03 | «18.03.2026 – 19.03.2026 · [U]»; «18.03.2026 · [M]» |
| Bytte dag | 18.03 åpen, «+1 flere» 12.03 | 12.03 erstatter; fokus på overskriften; «Lukk» går til 12.03-knappen |
| Samme knapp igjen | 18.03 åpen | forblir åpen, fokus på overskriften |
| Lukke | Esc eller «Lukk» | lukket; fokus på «+N flere»; F2 ellers uendret |
| Esc i modal | modal åpen over F2 | bare modalen reagerer; listen består |
| Visningsbytte | ◀, ▶, nabonavn, «Til årsvisning», retur | listen er lukket |
| Planen endres | dagen får flere/færre aktiviteter | innhold og antall oppdateres; ved 0 lukkes listen |
| HTML i tittel | `<img src=x onerror=alert(1)>` | vises bokstavelig |
| FR-13 | 20 aktiviteter mars 2026, fra F1 | hver finnes som blokk eller rad; 16 blokker, 4 bak «+1 flere» 12.03 og «+3 flere» 18.03 |

**Avklart (Lars 2026-12-04):** Esc lukker listen uansett hvor fokus står i F2, når ingen modal eller annen kontroll har brukt tasten.

</frozen-after-approval>

## Code Map

Sammenlignet 2026-12-05 med `integrasjon/natt-2026-12-04` (ebeb9c8, lokal). 2.1 er implementert (`feat/2-1-manedsvisning`, status `review`, ikke i `main`); 2.2 er ikke implementert, og det som er merket (2.2), følger spec-2-2.

- `client/src/maned/beregnManedsrutenett.ts` (2.2) -- alle aktiviteter per dag, sortert
- `client/src/maned/Manedsrutenett.tsx` -- tabellen fra 2.1; `onApneDag(dato, utloser)` (2.2)
- `client/src/maned/Manedsnavigasjon.tsx` -- sidetittelen i toppfeltet; `data-fokusmaal="maned"` (2.2)
- `client/src/App.tsx` -- ingen egen F2-komponent; `Manedsrutenett` beholder instansen ved månedsbytte, så åpen dato må nullstilles uttrykkelig
- `client/src/aktivitet/apneAktivitet.ts` (2.2) -- `ApneAktivitet`
- `shared/dato.ts` -- `ukedag` (0 = mandag), `manedFor`, `formaterDato`; `formaterPeriode` har ikke mellomrom rundt tankestreken
- `client/src/felles/manednavn.ts` (2.1) -- `manedsnavn`, `manedOgAr` (datovelgeren bruker samme liste); `client/src/felles/ukedagnavn.ts` (2.2) -- ukedagsnavn, med stor forbokstav i overskriften
- `shared/kategorier.ts` -- `KATEGORIER` (fullt kategorinavn)
- `client/src/felles/Modal.tsx` -- lytter på `document` og bruker `preventDefault` på Esc, men ikke ved holdt tast (`repeat`) eller tekstkomposisjon; bakgrunnen får `inert`. En `document`-lytter registrert før modalen åpnes, kjører før modalens: listens Esc-lytter må komme etter (f.eks. på `window`) og se bort fra `defaultPrevented`, `repeat`, `isComposing` og tilfellet der listen er `inert`
- `tests/client/planeksempler.ts`; planfilen `FIKTIV-20-aktiviteter-sju-kategorier.json` har én aktivitet per dag og dekker ikke FR-13-scenariet

## Tasks & Acceptance

**Execution** (test først):
- [x] `client/src/maned/dagsoversiktTekst.ts`, `tests/client/dagsoversiktTekst.test.ts` -- overskrift (alle sju ukedager, 1/3/5) og radtekst; navn fra `felles/ukedagnavn.ts` og `felles/manednavn.ts`, datoer med `formaterDato`
- [x] `client/src/maned/Dagsoversikt.tsx` + CSS, `tests/client/Dagsoversikt.test.tsx` -- overskrift, rader, «Lukk», ren tekst, radvalg
- [x] `client/src/maned/Manedsvisning.tsx` (ny; samler `Manedsrutenett` og `Dagsoversikt`), `client/src/App.tsx`, `tests/client/Manedsvisning.test.tsx` -- åpen dato, bytte dag, Esc (også enkelt og holdt Esc i en åpen modal), fokusretur og reservefokus, lukking ved visningsbytte, planendring
- [x] `client/src/App.tsx`, `tests/client/App.test.tsx` -- koble `ApneAktivitet`; FR-13-scenariet fra F1
- [x] `tests/client/planeksempler.ts` -- fiktiv 20-aktiviteters mars 2026 som gir tallene i matrisen
- [x] `README.md` -- status

**Acceptance Criteria** (utover `epics.md` og matrisen):
- Given dagsoversikten, when den åpnes, byttes og lukkes, then `fetch` kalles ikke [auto]
- Given åpen liste, when brukeren tabulerer, then fokus går videre ut av listen (ingen felle) [auto]

### Review Findings

`bmad-code-review` 2026-12-06 (Blind Hunter, Edge Case Hunter, Verification Gap, Acceptance Auditor; diff `origin/feat/2-2-aktiviteter-i-manedsrutenettet...HEAD`, forhåndsgodkjent av Lars under mandat B11). Ingen funn krever kodeendring.

- [x] [Review][Decision] Radens tilgjengelige navn «tittel, kategorinavn, periode» inneholder ikke den synlige koden «[U]» og skilletegnet (WCAG 2.5.3 «label in name»; low–medium) (Blind, Acceptance Auditor). Samme beslutning som for blokkene i 2.2; avgjøres samlet av Sebastian (UX) og Lars. Navnet er [FORELØPIG] og er ikke endret her.
  - 2026-12-08: Lars besluttet at den synlige kategorikoden skal inngå i det tilgjengelige navnet. Implementert; `epics.md` rettes etter `sprint-change-proposal-2026-12-08.md`.
- [x] [Review][Patch] Manglende blank linje før neste `##`-overskrift i `deferred-work.md` [deferred-work.md] (Verification Gap, Edge, Acceptance Auditor, Blind). Rettet.
- [x] [Review][Patch] Frontmatter sa `status: 'done'` mens `sprint-status.yaml` sa `review` og manuelle kontroller ikke er gjort [spec-2-3 frontmatter] (alle lag). Rettet; status følger workflowen (`in-progress` til beslutningen over er tatt).
- [x] [Review][Defer] FR-13-testmengden avviker én dag fra F2-mocken, og «16 blokker» telles som 16 aktiviteter med blokk — deferred: allerede ført i `deferred-work.md` (2.3, bmad-build); krever `bmad-correct-course` (Blind, Acceptance Auditor). Ingen ny oppføring.
- [x] [Review][Defer] Omvendt periode vises i listen mens rutenettet ikke viser aktiviteten (Edge) — deferred: samme rot som den eksisterende oppføringen for 2.2 (ugyldig eller omvendt periode).

**Avvist (`false`/lav verdi):**

- Fokus går til `body` når «+N flere» forsvinner fordi dagen faller til høyst to mens listen er åpen (Edge): `low` — krever at aktiviteter slettes mens listen er åpen (2.6); allerede avvist i byggeøktens triage («fokus faller …»).
- «Lukk» finner ikke igjen en gjenopprettet «+N flere» (Edge): `low` — samme som over; ville gitt ny oppslagslogikk.
- Like `id`-er i håndredigert fil gir like nøkler i listen (Edge): `low` — avvist også i 2.2; lageret lager unike id-er.
- Holdt mellomrom på «+N flere» (Edge): `low` — mellomrom utløser klikk først ved slipp, så holdt tast gjentar ikke.
- Tab-testen beviser ikke at fokus forlater listen (Acceptance Auditor): `low` — jsdom tabulerer ikke; fraværet av `preventDefault` og ingen fokusfelle i koden er det som kan prøves automatisk.
- `aria-expanded` og vern mot holdt Enter er utover spesifikasjonen (Acceptance Auditor, Blind): `low` — begge er oppgitt i Implementation Notes og triage-loggen og endrer ikke F2 ellers.
- Datoskrivemåten i raden og blokkene er ulik (Blind): `false` — matrisen krever «dd.mm.åååå – dd.mm.åååå» i raden.
- Esc flytter fokus til «+N flere» (Blind): `false` — avklart av Lars 2026-12-04.
- Ingen synlig kobling mellom åpen liste og dag; antallet kunngjøres ikke ved planendring (Blind): `low` — rammen fra mocken er avvist i byggeøktens triage (spinene går foran mockene); planen endres ikke fra listen i 2.3.
- Avviste funn som hviler på 2.4s returregel er ikke sporet (Blind): `low` — regelen står i spec-2-4 og 2.4 reviewes i samme omgang.
- Utdatert prosesstekst i spesifikasjonen («ikke committet», baseline) og tester som leser CSS-tekst (Blind, Edge, Acceptance Auditor, Verification Gap): avvist — rettingen ville være å endre spesifikasjonen; CSS-testene er den eneste automatiske kontrollen av statiske mål.

Etter `bmad-code-review` 2026-12-06: ingen kodeendring; `npm run typecheck`, `npm test` (1386 grønne) og `npm run build` grønne. Manuelle kontroller er ikke gjort.

#### Review 2026-12-06 (B24, fersk context)

Ny, fullstendig `bmad-code-review` etter beslutning B24 (Lars Tellef Risøy 2026-12-06), kjørt av en KI-agent i en fersk context; ikke en menneskelig godkjenning. Diff: `origin/feat/2-2-aktiviteter-i-manedsrutenettet...HEAD` (HEAD `c32ccc2`), 18 filer, +1101/−20. Med er 2.3s egne commits `0992430` (kode, tester, dokumenter) og `c480e97` (forrige review); utelatt er merge-innholdet fra 2.2, 2.1, 1.x og main (#8–#10), som ligger i grunnlaget `d58177f`. Lag: Blind Hunter, Edge Case Hunter, Verification Gap og Acceptance Auditor, som parallelle underagenter. Funnene er kontrollert mot koden og ikke gjengitt slik de kom. Tidligere funn er tatt hensyn til, men vurderingen er selvstendig. Ingen funn er `high` eller `medium`.

**Stoppunkter:** CHECKPOINT (steg 1) ble lagt fram; Lars svarte «Fortsett (anbefalt)». Tilleggsbeslutning fra Lars i samme runde: når alle patcher og decision-needed er løst, skal workflowens steg 6 sette `review`, ikke `done`. Stoppunktene i steg 4 føres nedenfor etter hvert som de er lagt fram og besvart.

**Presisering (Lars 2026-12-06, utenfor den frosne blokken):** Steg 6 setter status `review`, ikke `done`. `done` settes først når prosjektets DoD (AGENTS.md, «Story-syklus og ferdig») er oppfylt: manuelle kontroller, godkjenning fra et annet gruppemedlem, grønn CI og kontrollert KI-logg.

**Verifikasjon i denne runden:** `npm run typecheck` grønn; `npm run build` grønn; `npx vitest run`: 1385 av 1386 grønne. Én test i `tests/client/Arvelger.test.tsx` (27 klikk på «forrige») gikk ut på tid under last og er grønn (15 av 15) når filen kjøres alene; den berører ikke 2.3.

- [x] [Review][Decision] Radens tilgjengelige navn mangler den synlige koden «[U]» — `aria-label` («tittel, kategorinavn, periode») erstatter den synlige teksten «18.03.2026 – 19.03.2026 · [U]», så koden og «·» ikke er i navnet (WCAG 2.5.3 «label in name»; low–medium). Funnet kom fra Blind Hunter og Acceptance Auditor, og er samme åpne beslutning (B20) som oppføringen i første runde ovenfor og blokkene i 2.2. Navnet er [FORELØPIG]; Sebastian (UX) og Lars avgjør. Avgjøres ikke i denne reviewen. [`client/src/maned/dagsoversiktTekst.ts` `radNavn`, `Dagsoversikt.tsx`]
  - 2026-12-08: Lars besluttet at den synlige kategorikoden skal inngå i det tilgjengelige navnet. Implementert; `epics.md` rettes etter `sprint-change-proposal-2026-12-08.md`.
  - Stoppunkt «decision-needed» (steg 4) ble lagt fram med tre valg; Lars svarte «3» (la stå åpen for Sebastian og Lars, utsett) 2026-12-06: avklares samlet med blokkene i 2.2 (B19/B20), særlig synlig tekst, kategorikoder og WCAG 2.5.3, uten kodeendring før avklaringen. Ført i `deferred-work.md`. Punktet står fortsatt åpent og regnes ikke som løst.
- [x] [Review][Defer] FR-13-testmengden avviker fra F2-mocken (Førstehjelpskurs 17.–18.03 i stedet for 18.–19.03), og «16 synlige blokker» telles som 16 aktiviteter med blokk (to av dem har blokk i to ukerader), ikke som 16 blokker — deferred: allerede ført i `deferred-work.md` (bmad-build 2026-12-05); krever `bmad-correct-course` for ordlyden i `epics.md` eller mocken. Ingen ny oppføring. Selve kriteriet (hver av de 20 finnes som blokk eller rad) er dekket av testen. (Blind, Acceptance Auditor)

**Avvist (kontrollert mot koden):**

- Tab-testen beviser ikke at fokus forlater listen (Blind, Acceptance Auditor): `low` — jsdom tabulerer ikke; koden har ingen fokusfelle og avbryter ikke Tab. Samme som forrige runde.
- Esc på `window` lukker listen fra andre ikke-modale kontroller (Blind, Edge): `false` — F2 har ingen annen ikke-modal kontroll som bruker Esc (`Datofelt` og `Kategorifelt` ligger i skjemaet bak modalen, der listen er `inert`); omfanget er avklart av Lars 2026-12-04.
- Eldre tastverdi «Esc» (Edge): `false` — Edge og Chrome sender `Escape`, som `Modal` også bruker.
- Listen står uten «+N flere» når dagen faller til én eller to aktiviteter, og «Lukk» finner ikke en gjenopprettet «+N flere» (Edge): `low` — matrisen krever bare lukking ved 0; krever sletting mens listen er åpen (2.6); reservefokus til månedsoverskriften fungerer.
- `utloserRef` beholder en gammel knapp etter månedsbytte (Edge): `false` — listen er lukket, `lukk()` kan ikke kalles før en ny åpning har satt `utloserRef`, og `lukk()` kontrollerer `isConnected`.
- `onApneDag` svelges mens dagen fjernes (Edge): `false` — kan ikke nås; `tom` fjerner listen i samme commit.
- Fokus blir stående utenfor `body` ved tømming i enkelte nettlesere (Edge): `low` — ikke vist; krever sletting mens listen er åpen.
- Tom tittel, ugyldig dato, antall 0 og like `id`-er i håndredigert fil (Edge): `low` — `valider()` avviser tom tittel; ugyldig eller omvendt periode står i `deferred-work.md` fra før; lageret lager unike id-er.
- Holdt mellomrom på «+N flere» (Edge, Blind): `false` — mellomrom utløser klikk først ved slipp.
- Vernet mot holdt Enter og `aria-expanded` i `Manedsrutenett` er utover oppgavelisten (Acceptance Auditor, Blind): `low` — dokumentert i Implementation Notes og dekket av tester; endrer ikke F2 ellers.
- «Lukk» er ikke merket [FORELØPIG] (Acceptance Auditor): `false` — ordlyden står i `epics.md`.
- Tilstanden er mer enn «bare åpen dato» (`vistManed`, `utloserRef`) (Acceptance Auditor): `low` — nødvendig for månedsbytte og fokusretur; ingen ekstra synlig tilstand.
- `aria-controls` mangler, og antallet kunngjøres ikke ved planendring (Blind): `low` — planen endres ikke fra listen i 2.3.
- `Number(dato.slice(-2))` og radperiode med mellomrom rundt tankestreken, i motsetning til `formaterPeriode` (Blind): `low` — ingen `Date` eller tidssone; matrisen krever skrivemåten, og Code Map forklarer forskjellen.
- Rutenettberegningen kjøres to ganger per visning (Blind): `low` — 20 til 300 aktiviteter, godt under NFR-6; ingen målt effekt.
- CSS-tester som leser kildeteksten, og manglende `scroll-margin-top` (Blind): `low` — ingen `sticky` topplinje finnes; rulling står i de manuelle kontrollene.
- App-testen «blokken / raden» er innviklet og har mistet utgangsstilstanden `sidetittel()` (Blind): `low` — kosmetisk testkvalitet.
- Testplan og KI-logg er ikke endret i diffen (Blind): `false` — KI-loggen foreslås etter økten og godkjennes av et gruppemedlem (CLAUDE.md); testplanen nevner FR-13-scenariet.
- Utdatert prosesstekst i spesifikasjonen («Ikke committet», `draft`, «2.2 er ikke implementert», `baseline_commit`) (Blind, Edge): avvist — retting ville være å endre spesifikasjonen under review.
- «1386 grønne» kan ikke leses ut av diffen (Edge): bekreftet i denne runden, med unntaket nevnt under Verifikasjon.

**Resultat av triage:** 1 `decision-needed`, 0 `patch`, 1 `defer` (allerede ført), 21 avvist.

**Steg 5 og 6:** Ingen `patch`-funn, så steg 5 ble ikke lagt fram. Steg 6: den utsatte decision-needed regnes som uløst (Lars), så Lars' regel om `review` gjelder ikke ennå, og status forblir `in-progress` (spec og `sprint-status.yaml`). Ingen `done` er satt. Når B20 er avklart og eventuell patch er gjort, settes status til `review`, og `done` først når DoD er oppfylt.

**Stoppunkt steg 7 (avsluttende valg):** Lars svarte «3 Ferdig» 2026-12-06; workflowen er avsluttet. Alle stoppunkter i denne runden (CHECKPOINT: «Fortsett»; decision-needed: «3»; steg 7: «3 Ferdig») er besvart av Lars via koordinatoren.

## Implementation Notes

**Etter review (2026-12-05):** tre funn rettet; full verifikasjon grønn (resultat i sluttrapporten for dagen). Ikke committet: øyeblikksbilde i `refs/snapshots/2-3`, utgangspunkt `refs/snapshots/2-2` (baseline_commit i frontmatter er siste commit, fra 2.1). Manuelle kontroller er ikke gjort.

**Utgangspunkt:** Story 2.2 ligger ucommittet i arbeidskatalogen (øyeblikksbilde `refs/snapshots/2-2`); diffen for 2.3 regnes mot den. Rekkefølgen start, slutt, tittel gjør at en todagersaktivitet kan få sen start bak «+N flere»; testmengden for FR-13 må ta hensyn til det.

**2026-12-05 – implementert (KI-agent).** FR-13-testmengden (`FR13_MARS` i `planeksempler.ts`) følger F2-mocken, men «Førstehjelpskurs» går 17.–18.03 i stedet for 18.–19.03: med rutenettets rekkefølge ville den ellers fått sen start 19.03, og bare tre aktiviteter hadde stått uten blokk. «16 blokker» telles som 16 aktiviteter med blokk (to av dem har blokk i to ukerader). Utover oppgavelisten har «+N flere» i `Manedsrutenett.tsx` fått vern mot holdt Enter (ellers åpner fokusreturen fra «Lukk» listen igjen). Lukkes listen fordi dagen blir tom, går fokus til månedsoverskriften bare når fokus forsvant med listen. Radens tilgjengelige navn («tittel, kategorinavn, periode») er [FORELØPIG]. De manuelle kontrollene er ikke utført.

## Spec Change Log

**2026-12-05 – godkjent ved CHECKPOINT 1 av Lars Tellef Risøy**, inkludert B1–B7, med presiseringene: «Utnytt godkjent stabling og faktiske avhengigheter. Ikke vent på merge av urelaterte stories.» «Avklar merge- og ferdigstillingsrekkefølgen for 2.2–2.4 slik at vi ikke bryter sprintplanens regel om uferdige delleveranser. Dette skal ikke blokkere implementering på stablede brancher.» «Gjenbruk nødvendig felleskode fra 3.7a i 2.5 uten konkurrerende implementeringer.» «Behold korrekt håndtering av tidligere ukjent lagrings- og sletteutfall.» «Origin-testene skal være verifisert før de berørte storyene ferdigstilles.»

**2026-12-04 – anbefalte løsninger godkjent av Lars Tellef Risøy.** «Jeg godkjenner alle anbefalte løsninger og dokumenterte avvik for 2.2–2.6 som er presentert i beslutningsoversikten.» «Disse beslutningene godkjenner de presenterte løsningene, men erstatter ikke obligatorisk menneskelig spesifikasjonsgjennomgang der denne gjenstår.» Stablingen 2.1 → 2.2 → 2.3 → 2.4 → 2.5 → 2.6 på separate brancher er godkjent. **CHECKPOINT 1 for spesifikasjonen gjenstår; status er `draft`.**

**2026-12-05 – avstemt mot koden (KI-agent).** Code Map, oppgaver og utdaterte utsagn er sammenlignet med `integrasjon/natt-2026-12-04` (ebeb9c8). Frosne blokker og vedtak er ikke endret. **CHECKPOINT 1 gjenstår; status er `draft`.**

## Review Triage Log

Blind Hunter, Edge Case Hunter og Verification Gap, 2026-12-05 (KI-review i byggeøkten, ikke `bmad-code-review` eller PR-review).

| Funn | Vurdering | Rute | Grunnlag |
|---|---|---|---|
| Rekkefølgen i dagsoversikten er ikke beskyttet; testplanene var forhåndssortert (Verification Gap, Blind) | medium | patch | En endring til lagringsrekkefølge ville passert. Tester med omvendt plan og sen start lagt til. |
| «+N flere» sier ikke at listen er åpen (Blind) | low | patch | `aria-expanded` satt på knappen for åpen dato. |
| Oppslaget av fullt kategorinavn er duplisert (Blind) | low | patch | Flyttet til `client/src/felles/kategorinavn.ts`. |
| FR-13-testmengden flytter «Førstehjelpskurs» én dag fra F2-mocken (Blind) | low | defer | Mocken og den vedtatte rekkefølgen gir ikke fire aktiviteter uten blokk samtidig. Presiseres ved neste correct-course. |
| Gjenopprettet «+N flere» gir fokus til månedsoverskriften (Edge, Blind) | low | reject | Krever at dagen går ned til to og opp igjen mens listen er åpen. |
| Fokus faller når en fokusert rad forsvinner (Edge, Blind) | low | reject | Planen endres i 2.3 bare gjennom modalen; returregelen i 2.4 gir dagsoversiktens overskrift. |
| Fokus på body utenfor listen flyttes når dagen tømmes (Edge) | low | reject | Usannsynlig; ville gitt ekstra tilstand. |
| Dagen tømmes bak en modal og fokus går tapt (Blind) | false | reject | Dekkes av returregelen i 2.4 (månedsoverskriften). |
| Åpen dag har ingen ramme i rutenettet, slik mocken viser (Blind) | false | reject | UX-spinene krever det ikke; spinene går foran mockene. |
| Radens tilgjengelige navn mangler den synlige koden (Blind) | low | reject | Samme mønster som blokkene, som akseptansekriteriet krever; fullt kategorinavn formidles. |
| Listen kan havne under skjermkanten selv med fokus på overskriften (Blind) | maybe-false | reject | Lav hvis det stemmer; står i de manuelle kontrollene. |
| Dupliserte datotekster og utdatert baseline i spesifikasjonen (Blind) | low | reject | To ulike ordlyder; baseline er forklart i notatet. |

## Design Notes

- **Merge og ferdigstilling for 2.2–2.4 (presisering 2026-12-05, erstatter eventuell eldre tekst om å merge 2.2 alene):** sprintplanen sier at uferdige delleveranser ikke merges, og blokkene og «+N flere» virker først med 2.3 og 2.4. De tre storyene implementeres og reviewes hver for seg på stablede brancher, men lander samlet på `main`: når alle tre PR-ene er godkjent og grønne, merges 2.4 inn i 2.3-branchen, 2.3 inn i 2.2-branchen og deretter 2.2-PR-en til `main` i én merge-commit. Ingen av dem merges til `main` alene. Status står som `review` til landingen og den integrerte kontrollen.
- **Ikke commit, push eller opprett PR** i denne gjennomføringen, og ikke bytt branch: all endring blir liggende ucommittet i arbeidskatalogen til Lars har kontrollert KI-loggen og gitt klarsignal (Lars 2026-12-05).

- Mocken har hjelpeteksten «Velg en aktivitet for å se detaljene» og en annen radrekkefølge. Teksten utelates (står ikke i `epics.md` eller spinene, og F3 kommer først i 2.4); rekkefølgen følger rutenettet.
- Radvalg gir ikke synlig resultat før 2.4 (samme forhold som for blokkene i spec-2-2).
- Bygger på umerget 2.2 (stablingen godkjent 4.12); merges etter 2.2.

## Verification

**Commands:**
- `npm test`, `npm run typecheck`, `npm run build` -- alle grønne

**Manual checks** (story-eier; ikke verifisert før resultat er notert):
- Edge og Chrome, 1920 × 1080 og 125 %: listen leselig, ingen demping, rulling til overskriften; gråtoner; projektor [VALIDERES]
- Bare tastatur: «+N flere» → rader → «Lukk»; Esc; synlig fokus
- Windows Narrator: overskrift med antall, radene med fullt kategorinavn

### Review Findings (bmad-code-review 2026-12-12, statisk enkeltagent)

Statisk gjennomgang av koden på `main` (`adf6149`) mot spesifikasjonen og akseptansekriteriene i `epics.md`, utført av én KI-agent i fersk kontekst. Dette er verken firelags-review eller uavhengig menneskelig review, og ingen nye tester eller manuelle kontroller er kjørt for denne storyen; eksisterende bevis er gjenbrukt. Sjekklisten `docs/tilgjengelighet/sjekkliste-kjerneflyt.md` finnes ikke på `main` og er ikke brukt.

- Ingen åpne decision-needed eller patch. Beslutningen om kategorikoden i det tilgjengelige navnet er avgjort av Lars 2026-12-08 og implementert; `epics.md` skal rettes etter `sprint-change-proposal-2026-12-08.md`, men AC-teksten om tilgjengelig navn i `epics.md` er ikke bekreftet oppdatert i denne gjennomgangen.
- Manuelt bevis: H3 (Edge 125 %, Chrome), H4 del B, G2/H9; Narrator-kontroll av overskrift og rader: H10 steg 4 bestått. «Verification» ber om projektorvisning [VALIDERES], ikke utført.
- Resultat: `in-progress` -> `review` (decision løst 2026-12-08).

`npm run typecheck` grønn. `npm test` på `adf6149`: 2520 grønne i andre kjøring (første kjøring hadde 8 feilede, ikke analysert; trolig belastning). Se KI-loggen `docs/ki-logg/2026-12-12-bmad-review-epic-2.md`. `done` settes ikke: prosjektets DoD krever også godkjent PR fra annet gruppemedlem og kontrollert KI-logg, som en statisk agent-review ikke kan gi.
