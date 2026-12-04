---
title: 'Story 2.3: Dagsoversikt for dager med mange aktiviteter'
type: 'feature'
created: '2026-12-04'
status: 'draft'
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
- [ ] `client/src/maned/dagsoversiktTekst.ts`, `tests/client/dagsoversiktTekst.test.ts` -- overskrift (alle sju ukedager, 1/3/5) og radtekst; navn fra `felles/ukedagnavn.ts` og `felles/manednavn.ts`, datoer med `formaterDato`
- [ ] `client/src/maned/Dagsoversikt.tsx` + CSS, `tests/client/Dagsoversikt.test.tsx` -- overskrift, rader, «Lukk», ren tekst, radvalg
- [ ] `client/src/maned/Manedsvisning.tsx` (ny; samler `Manedsrutenett` og `Dagsoversikt`), `client/src/App.tsx`, `tests/client/Manedsvisning.test.tsx` -- åpen dato, bytte dag, Esc (også enkelt og holdt Esc i en åpen modal), fokusretur og reservefokus, lukking ved visningsbytte, planendring
- [ ] `client/src/App.tsx`, `tests/client/App.test.tsx` -- koble `ApneAktivitet`; FR-13-scenariet fra F1
- [ ] `tests/client/planeksempler.ts` -- fiktiv 20-aktiviteters mars 2026 som gir tallene i matrisen
- [ ] `README.md` -- status

**Acceptance Criteria** (utover `epics.md` og matrisen):
- Given dagsoversikten, when den åpnes, byttes og lukkes, then `fetch` kalles ikke [auto]
- Given åpen liste, when brukeren tabulerer, then fokus går videre ut av listen (ingen felle) [auto]

## Implementation Notes

## Spec Change Log

**2026-12-04 – anbefalte løsninger godkjent av Lars Tellef Risøy.** «Jeg godkjenner alle anbefalte løsninger og dokumenterte avvik for 2.2–2.6 som er presentert i beslutningsoversikten.» «Disse beslutningene godkjenner de presenterte løsningene, men erstatter ikke obligatorisk menneskelig spesifikasjonsgjennomgang der denne gjenstår.» Stablingen 2.1 → 2.2 → 2.3 → 2.4 → 2.5 → 2.6 på separate brancher er godkjent. **CHECKPOINT 1 for spesifikasjonen gjenstår; status er `draft`.**

**2026-12-05 – avstemt mot koden (KI-agent).** Code Map, oppgaver og utdaterte utsagn er sammenlignet med `integrasjon/natt-2026-12-04` (ebeb9c8). Frosne blokker og vedtak er ikke endret. **CHECKPOINT 1 gjenstår; status er `draft`.**

## Review Triage Log

## Design Notes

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
