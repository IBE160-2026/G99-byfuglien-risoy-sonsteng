# Utsatt arbeid

- source_spec: `_bmad-output/implementation-artifacts/spec-1-3-arshjul-antall-per-maned-og-kalenderar.md`
  summary: Lagringen godtar planfiler med ugyldige eller omvendte datoer, som årshjulet teller feil uten melding (low).
  evidence: `server/adapters/json-store.ts` validerer med `Aktivitet`-skjemaet, der datoene er `z.string()`; bare håndredigerte filer rammes. Eier av lagringen: Elias.

- source_spec: `_bmad-output/implementation-artifacts/spec-1-3-arshjul-antall-per-maned-og-kalenderar.md`
  summary: Hjulstørrelsen regner med fast høyde på toppfelt og marg, og ingen automatisk test fanger at noe nytt skyver hjulet under vinduskanten (low).
  evidence: `TOPPFELT_OG_MARG` i `client/src/arshjul/Arshjul.tsx`; meldingsstripen i Story 1.5 del B legger til høyde. Kontrolleres manuelt ved 1920 × 1080.

- source_spec: `_bmad-output/implementation-artifacts/spec-1-3-arshjul-antall-per-maned-og-kalenderar.md`
  summary: Fokusringens synlighet og at stilarket for hjulet er koblet til, kontrolleres bare som kildetekst (low).
  evidence: Sletting av `import './Arshjul.css'` består alle tester. Krever nettlesertest eller notert manuell kontroll før storyen er ferdig.

- source_spec: `_bmad-output/implementation-artifacts/spec-1-3-arshjul-antall-per-maned-og-kalenderar.md`
  summary: `epics.md` › Åpne punkter nr. 9 (piltaster fra desember til januar) og `DESIGN.md` › Typography («mar») er ikke rettet etter beslutningene 2026-12-02 (low).
  evidence: Lars besluttet sirkulær navigasjon og «Mar». Rettes med `bmad-correct-course`.

## Deferred from: code review (2026-12-03) of spec-1-3-arshjul-antall-per-maned-og-kalenderar.md

- source_spec: `_bmad-output/implementation-artifacts/spec-1-3-arshjul-antall-per-maned-og-kalenderar.md`
  summary: Filnavn og ikke-domeneidentifikatorer er på norsk, mens arkitekturspinen («Språk i kode») og `AGENTS.md` sier engelsk (low).
  evidence: For eksempel `client/src/arshjul/`, `hentPlan.ts`, `statustekst`; samme mønster i `shared/dato.ts` på `main`. Konvensjonen eller koden avklares med `bmad-correct-course`; ingen omdøping i PR #13.

