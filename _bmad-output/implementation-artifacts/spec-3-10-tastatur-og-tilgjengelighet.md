---
title: 'Story 3.10: Tastatur- og tilgjengelighetskontroll av kjerneflyten'
type: 'chore'
created: '2026-12-04'
status: 'draft'
route: 'dispatch'
review_loop_iteration: 0
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-3-context.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** NFR-7 og NFR-8 og UX-spinenes [VALIDERES]-punkter er ikke kontrollert samlet for kjerneflyten.

**Approach:** Skriv sjekklisten `docs/tilgjengelighet/sjekkliste-kjerneflyt.md` for F1–F8; et menneske gjennomfører den, og hvert funn rettes eller registreres med eier.

## Boundaries & Constraints

**Always:**
- Akseptansekriteriene for Story 3.10 i `epics.md` gjelder ordrett.
- F1–F8 dekkes med: tastatur, synlig fokusring ved tastaturfokus, kontrast etter WCAG 2.1 1.4.3 med navngitt verktøy, synlige etiketter, feil og årsaker i tekst, status og kategori i gråtoner, klikkmål ≥ 44 px.
- Alle [VALIDERES]-punkter i EXPERIENCE.md og DESIGN.md som gjelder kjerneflyten, står som egne punkter med kilde.
- Resultat per punkt: dato, nettleser (siste Edge og Chrome), skjermoppløsning, bestått/ikke bestått. Tomt felt betyr ikke kontrollert.
- Agentens prøver (jsdom, hodeløs nettleser, beregnet kontrast) føres aldri som manuelt resultat.
- Uten projektor eller storskjerm: «ikke gjennomført» med begrunnelse.

**Never:** ny produktfunksjonalitet, Playwright som krav, full WCAG 2.1 AA som krav, forhåndsutfylte resultater.

## Innhold i sjekklisten

| Del | Punkter |
|---|---|
| Per flate F1–F8 | de sju faste kontrollene, tabulatorrekkefølge, fokusretur og annonsering etter «Accessibility Floor» |
| [VALIDERES] | størrelse og lesbarhet av kategorimerker, restindikator og tegnforklaring i F1 (også 20 aktiviteter i én måned); `disabled`/`aria-disabled` per komponent og at årsaken nås med tastatur og skjermleser; fokusring mot deaktivert flate (~3,0:1); valgt-markering mot «Må rettes»-ramme; feiloppsummeringens ramme; kategorimerkets utforming; demping bak modal, rammer, demo-modus-merke, fremdriftsindikator; kolonnebredder i F7; tastaturflyt og skjermleser; lesbarhet på PC og projektor |
| Projektor/storskjerm | F1, F7, F8: tekst, kategorimerker, fokusring, statusmarkeringer |
| Stikkprøve | Firefox og Safari (AD-12), føres adskilt fra Edge/Chrome |
| NFR-6 (testplanen) | 300 aktiviteter 2025–2027, ca. 150 i 2026, 30 målinger etter vedtatt metode i Edge og Chrome, under 1 s (Lars 4.12) |
| Funnlogg | nr., punkt, beskrivelse, rettet (commit/PR) eller åpent punkt med eier |

</frozen-after-approval>

## Open Questions

- **Q1. Navngitt kontrastverktøy** — A: kontrastvisningen i DevTools i Edge/Chrome (ingen installasjon; versjon føres) / B: TPGi Colour Contrast Analyser (måler også ikke-tekst mot piksler, må installeres). **Anbefalt: A for tekst (1.4.3); B bare ved tvilstilfeller.**
- **Q2. Skrive sjekklisten nå?** — A: ja, med flater som ikke finnes ennå merket [VENTER PÅ ‹story›] og kontrolleres mot implementert UI etter 3.8 / B: vente til 3.8. **Anbefalt: A** (tekniske notater tillater det).

## Dependencies

- Sjekklisten kan skrives nå. Gjennomføring krever 3.8 merget (og dermed 3.6/3.7b); planlagt 13.–15.12.
- Gjennomføres av gruppen; Lars koordinerer. Narrator, projektor og måling kan bare gjøres av mennesker.
- Overlapper `_bmad-output/implementation-artifacts/manuell-kontroll-epic-1.md`: punktene gjenbrukes; allerede noterte resultater kan henvises til bare hvis koden er uendret.

## Code Map

- `ux-designs/…/EXPERIENCE.md` -- «Accessibility Floor», «Responsive & Platform», tabellen med videreførte [VALIDERES]
- `ux-designs/…/DESIGN.md` -- kontrasttabell (beregnet, ikke målt), komponentradene med [VALIDERES]
- `docs/testplan/testplan.md` §1, §3 -- sjekklistens sti, NFR-6, nettlesere, skjerm
- `docs/tilgjengelighet/sjekkliste-kjerneflyt.md` -- ny

## Tasks & Acceptance

**Execution** (ingen automatiske tester; leveransen er et dokument og en manuell gjennomføring):
- [ ] `docs/tilgjengelighet/sjekkliste-kjerneflyt.md` -- struktur over, stabile punkt-id-er, kolonner for Edge og Chrome
- [ ] Dekningskontroll: søk etter `[VALIDERES]` i begge spiner; hvert treff er enten et punkt eller ført som utenfor kjerneflyten med grunn
- [ ] Gjennomføring (menneske) og funnbehandling; rettelser følger G4 (test først der de kan automatiseres)

**Acceptance Criteria:** `epics.md` Story 3.10 (fire Given-blokker). Bare den første kan oppfylles før gjennomføringen.

## Implementation Notes

## Spec Change Log

## Review Triage Log

## Verification

**Kommandoer:** `npm test`, `npm run typecheck`, `npm run build` grønne (relevant ved rettelser).

**Manuelle kontroller:** hele sjekklisten; ikke verifisert før resultat er notert.

## Avvik

- NFR-6: testplanen på `main` har [FORSLAG] «én gang per navigasjonstype» og mengde uten fordeling på 2026; Lars' beslutning 4.12 (30 målinger, ca. 150 i 2026) må føres i `docs/testplan/testplan.md` (eier Lars), ikke bare i sjekklisten. Selve målemetoden må stå der før målingene gjøres.
- NFR-6 er ikke et akseptansekriterium i Story 3.10; den tas med fordi testplanen fører resultatet i sjekklisten.
