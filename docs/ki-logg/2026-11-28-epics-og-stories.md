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
