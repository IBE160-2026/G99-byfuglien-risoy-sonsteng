# 2026-11-28 — Epics og stories (BMAD)

- **Deltakere:** Elias Wahlquist Sønsteng
- **KI-verktøy:** Claude Code (Claude Opus) med BMAD v6-skillen `bmad-create-epics-and-stories`, fire parallelle subagents
- **Kontrollert av:** *(venter – utkast, ikke godkjent av gruppemedlem ennå)*

## Oppgave

Bryte ned godkjent PRD, UX-spesifikasjon (DESIGN.md + EXPERIENCE.md) og arkitekturspinen (AD-1–AD-17) i epics og stories med testbare akseptansekriterier, som grunnlag for neste BMAD-fase (implementation readiness og sprint planning). Arbeidet skulle gjøres raskt og selvstendig (Fast Path) uten å endre godkjente planleggingsdokumenter og uten commit eller implementering.

## Prompt (ordrett)

> Oppstart – BMAD Epics & Stories
> Start bmad-create-epics-and-stories.
> Bruk Fast Path og gjennomfør workflowen effektivt og mest mulig selvstendig.
> [...]
> * Subagents: Bruk parallelle subagents til å generere Stories, gjerne én per Epic.
> * Vertical slices: Organiser Epics etter funksjonalitet fremfor tekniske lag, med minst mulig unødvendige avhengigheter.
> * Stories: Generer en komplett backlog med små, implementerbare Stories og testbare acceptance criteria.
> * Validation: Gjennomfør requirement coverage, dependency checks og cross-Epic validation. Rett identifiserte avvik og gjennomfør nødvendige kontroller på nytt.
> [...]
> Ikke gjennomfør commit, push, merge, endringer i godkjente planleggingsdokumenter eller implementering uten min eksplisitte godkjenning.
> [...]
> Ikke start implementering ennå.

Instruksen til subagentene er lagret i `prompts/epics-og-stories/subagent-felles-brief.md`.

## Hva KI leverte

- Ny branch `epics/elias-epics-stories` fra `arch/elias-architecture` (ikke committet eller pushet).
- `_bmad-output/planning-artifacts/epics.md`: kravinventar (30 FR, 10 NFR, 8 C, 22 arkitekturkrav AR-1–AR-22, 41 UX-krav UX-DR1–UX-DR41), FR Coverage Map, 4 epics og 26 stories med Given/When/Then-kriterier, kravsporing og avhengigheter, samt valideringsresultat og åpne punkter.
- Hovedagenten laget kravinventar, epic-struktur og story-oversikt (Steg 1–2). Fire subagents skrev stories for hver sin epic (Steg 3). Hovedagenten sammenstilte og validerte (Steg 4).

## Hva vi endret og hvorfor

- **Rekkefølgen i Epic 3 ble endret:** subagenten for Epic 3 byttet 3.2 og 3.3, slik at kjernebehandlingen av forslag (FR-17, FR-28) kommer før opplastingen. Ellers ville opplastingsstoryen kalle demo-adapteren uten å kunne vise forslag. Hovedagenten godtok endringen og oppdaterte oversikten.
- **Tekstuttrekk flyttet til Story 3.1**, fordi AD-11 krever at `npm test` regner ut hashen av hvert testdokument.
- **Lenken etter lagring utenfor vist periode** ble samkjørt mellom Epic 1 («Gå til ‹år›») og Epic 2 («Gå til ‹måned år› →»).
- **Feil storyreferanse i Epic 4 rettet** (F6-tilstandene ligger i 3.3, ikke 3.2).
- **Felles teststrategi lagt til:** subagentene skrev «komponenttester» selv om stacken ikke har et DOM-testmiljø. Backloggen sier nå at logikk testes i rene funksjoner og UI-atferd manuelt; om jsdom/Testing Library skal legges til, er et åpent teknologivalg.
- **Ikke avgjort av KI:** modellvalg, UX Finalize/F4-teller, eier av testplan, demo-ordlyd og gruppevedtak på arkitekturen er ført som åpne punkter i `epics.md`.
- **Avvik fra BMAD-workflowen:** menyene der workflowen ber om [C] Continue og eksplisitt godkjenning av epic-strukturen (Steg 1–4), ble ikke stoppet ved. Det følger Fast Path-instruksen. Epic-strukturen legges fram for gruppen og ChatGPT-review samlet i etterkant.

## Testing

Ikke testet som kode (ingen implementering). Dekning og avhengigheter ble kontrollert med et Python-skript over `**Krav:**`- og `**Avhenger av:**`-linjene: alle FR, NFR, C, AR og UX-DR er referert minst én gang, og ingen story avhenger av en senere story. Innholdet i akseptansekriteriene er stikkprøvekontrollert av hovedagenten, ikke av et gruppemedlem.

## Del 2: Gruppevedtak inn i arkitektur og epics, og sprintplan

**Prompt (ordrett, forkortet):**

> Gruppen har vedtatt de tre avklaringspunktene fra Epics & Stories: [...] Gjør følgende i to steg: 1. Oppdater `ARCHITECTURE-SPINE.md` (med `AD-18`, oppdatert mappetre og presisering av `testdata/demo/` vs. `testdata/eval/`) og juster eventuelle filstier i `_bmad-output/planning-artifacts/epics.md` (Story 3.1 / 4.4) slik at alt samsvarer 100 %. Kjør BMAD-lint for å bekrefte 0 funn. 2. Kjør deretter **`bmad-sprint-planning`** [...] inkludert et eksplisitt beslutningspunkt rett etter Story 4.4 for å låse konkret Claude-modell basert på `npm run eval`. Vis meg endringene og utkastet til sprintplan før du committer.

**Hva KI leverte:** ny AD-18 og presisert AD-10/AD-11/AD-16, Stack og Structural Seed i spinen, memlogg-oppføring, oppdaterte stories (1.1, 1.6, 3.1, 3.2, 3.5, 3.7, 3.9, 4.1, 4.3, 4.4) og ny AR-23 i `epics.md`, `sprint-status.yaml` (generert av `sprint_plan.py`) og `sprint-plan.md` med fordeling og beslutningspunkt.

**Kritisk vurdering og egne valg:** Versjonene ble slått opp i npm-registeret. `@testing-library/react` krever `@testing-library/dom` som peer, så den ble tatt med selv om vedtaket bare nevnte to pakker. jsdom 31 krever Node 24.15+, så `engines` ble strammet inn; alternativet jsdom 29.1.1 ville beholdt `^24.0.0` og er nevnt i memloggen. Arkitekturens «2–3 dokumenter» for modellvalg ble samkjørt med PRD SM-3 (3–4). Et første skriptforsøk på `epics.md` feilet på en assert og ble rettet før noe ble skrevet. Fordelingen på personer er et forslag fra KI og må vedtas av gruppen.

**Testing:** `lint_spine.py` ga 0 funn. Dekningsskriptet viste at alle FR, NFR, C, AR (inkl. AR-23) og UX-DR fortsatt er dekket. `sprint_plan.py generate` ga 4 epics og 26 stories med tre ufarlige advarsler om overskrifter som ikke er epics. Pakkene er ikke prøveinstallert.

## Del 3: Justering etter leveringsfrist og gruppevedtak

**Prompt (ordrett, forkortet):**

> Godt fanget opp på datoene – levering er ca. **15.12**, så planen må strammes inn til **2 sprinter på 1 uke hver** [...] 1. **AD-18 og Node-versjon:** Bruk `jsdom 29.1.1` [...] slik at Node-kravet forblir uendret (Node 24 eller 26). 2. **Komprimer sprintplanen til 2 sprinter (30.11–14.12)** [...] 3. **Readiness-gate:** Oppdater status for AD-1–17 til vedtatt i gruppen [...] Oppdater filene, kjør BMAD-lint for å bekrefte 0 funn, og klargjør for commit og push.

**Hva KI leverte:** AD-18 endret til jsdom 29.1.1 med uendret `engines`, spinen satt til `status: final` (spinen sa selv at den skulle settes til final ved gruppevedtak), ny memlogg-oppføring, `epics.md` samkjørt og `sprint-plan.md` skrevet om til to sprinter med Elias' fordeling.

**Kritisk vurdering:** KI påpekte avhengighetsrisikoer i den nye fordelingen: Elias' 4.1 venter på Sebastians 3.3 i Sprint 2, Sebastian har seks stories i Sprint 2 og 3.3 inneholder hele server-pipelinen, og Lars' 2.4 venter på slutten av Sebastians kjede i Sprint 1. Forslag til avbøting står i sprintplanen; fordelingen er ikke endret.

**Testing:** `lint_spine.py` 0 funn; dekningsskriptet uendret (alle krav dekket); `sprint_plan.py` validerer sprint-status-filen.
