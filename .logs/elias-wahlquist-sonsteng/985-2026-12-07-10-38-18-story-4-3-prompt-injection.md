# Story 4.3: herding mot prompt injection

## 2026-12-07 kl. 10:38 — Elias

### Oppgave
Implementere Story 4.3 (ubetrodd innhold og prompt injection) på egen branch fra `feat/4-2-tidsgrense-retry`, direkte fra spec til TDD uten sjekkpunkter.

### Plan
- Spec: `_bmad-output/implementation-artifacts/spec-4-3-robusthet-mot-ubetrodd-innhold-og-prompt-injection.md` (selvstendige valg merket `[VALG 1–6]`).

### Resultat
- Avgrensning med kode utledet av dokumentteksten, KI-instruksjon v2, testdokument TEKNISK-03 med demo-svar, tester og README-avsnitt.
- Commits `a7cea9b` og `5d7eccf` på `feat/4-3-prompt-injection-herding`, ikke pushet.
- `npm run typecheck` ok, `npm test` 591 av 591, `npm run build` ok. Prøvemerge med Story 4.4: ingen konflikter, 786 av 786.
- Ikke kjørt mot ekte modell. `sprint-status.yaml` er ikke endret (bygget uten `bmad-build`).

### Åpne punkter
- Se `issues.md`: godkjenning av valg og KI-logg, push og PR, Lars om testdokumentet, og delene som venter på 3.3b, 3.4, 3.7b og nøkkel.

## 2026-12-07 kl. 17:55 — Elias

### Oppgave
Uavhengig code review og ferdigstilling av Story 4.3: kontrollere spec og diff, rette kritiske funn, pushe og opprette PR mot `feat/4-2-tidsgrense-retry`. Uten underagenter og betalte API-kall.

### Plan
- Lese spec, epics og diff, kjøre typesjekk, tester og bygg, mutasjonstest og prøvemerge i kopier utenfor repoet.

### Resultat
- Ingen funn som bryter specen i omfanget den dekker, og ingen kodeendringer. `npm run typecheck`, `npm test` (591 av 591) og `npm run build` ok.
- Mutasjonstest: 8 av 9 brudd i serverkoden fanget, og `innerHTML` i `client/` fanget. Det ene som slapp gjennom, står i specen under «Review».
- Prøvemerge med Story 4.4: konflikt bare i `issues.md`; typesjekk ok, 786 av 786.
- Målt de to utsatte punktene for 4.3 og ført resultatet i `deferred-work.md`.
- Branchen er pushet, og [PR #37](https://github.com/IBE160-2026/G99-byfuglien-risoy-sonsteng/pull/37) er opprettet.

### Åpne punkter
- Beslutning om grense for utpakket dokumentstørrelse (104 KiB .docx ga ca. 500 MiB økt minne).
- KI-loggen for reviewøkten er godkjent av Elias og lagret i `docs/ki-logg/2026-12-07-story-4-3-review.md`.
- PR #37 trenger godkjenning fra et annet gruppemedlem og kontroll av CI; ikke merge før #34.
