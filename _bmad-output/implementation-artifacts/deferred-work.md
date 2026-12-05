# Utsatt arbeid

- source_spec: `_bmad-output/implementation-artifacts/spec-1-3-arshjul-antall-per-maned-og-kalenderar.md`
  summary: Lagringen godtar planfiler med ugyldige eller omvendte datoer, som årshjulet teller feil uten melding (low).
  evidence: `server/adapters/json-store.ts` validerer med `Aktivitet`-skjemaet, der datoene er `z.string()`; bare håndredigerte filer rammes. Eier av lagringen: Elias.

- source_spec: `_bmad-output/implementation-artifacts/spec-1-3-arshjul-antall-per-maned-og-kalenderar.md`
  summary: Hjulstørrelsen regner med fast høyde på toppfelt og marg, og ingen automatisk test fanger at noe nytt skyver hjulet under vinduskanten (low).
  evidence: `TOPPFELT_OG_MARG` i `client/src/arshjul/Arshjul.tsx`; meldingsstripen i Story 1.5 del B legger til høyde. Kontrolleres manuelt ved 1920 × 1080. Oppdatering 2026-12-03: 1.5 del B måler nå hvor hjulet starter, så stripen og toppfeltet regnes med og konstanten `TOPPFELT_OG_MARG` er borte; `MARG_UNDER` og `STANDARD_OVER` gjentar fortsatt mål fra CSS, og selve layouten testes bare manuelt.

- source_spec: `_bmad-output/implementation-artifacts/spec-1-3-arshjul-antall-per-maned-og-kalenderar.md`
  summary: Fokusringens synlighet og at stilarket for hjulet er koblet til, kontrolleres bare som kildetekst (low).
  evidence: Sletting av `import './Arshjul.css'` består alle tester. Krever nettlesertest eller notert manuell kontroll før storyen er ferdig.

- source_spec: `_bmad-output/implementation-artifacts/spec-1-3-arshjul-antall-per-maned-og-kalenderar.md`
  summary: `epics.md` › Åpne punkter nr. 9 (piltaster fra desember til januar) og `DESIGN.md` › Typography («mar») er ikke rettet etter beslutningene 2026-12-02 (low).
  evidence: Lars besluttet sirkulær navigasjon og «Mar». Rettes med `bmad-correct-course`.

## Til neste avgrensede `bmad-correct-course` (notert 2026-12-03)

- source_spec: `_bmad-output/implementation-artifacts/spec-1-6-feltvalidering-feiloppsummering-og-merknadsgrense.md`
  summary: Presiser i `epics.md` Story 1.6 og `EXPERIENCE.md` at advarselen beholder fokus ved serverens feltfeil etter ukjent utfall, og at forkastingsspørsmålet da har egen tekst [FORELØPIG].
  evidence: Godkjent av Lars 2026-12-03. F4-mock og skisse avviker også i ordlyd for kategori, merknad og teller.

- source_spec: `_bmad-output/implementation-artifacts/spec-2-1-zoome-til-manedsvisning-med-iso-uker.md`
  summary: ISO-uker med heltall i stedet for `date-fns`, og navnene `isoUke`/`ukerIManed` med `ar`; gjelder `epics.md` Story 2.1 og arkitekturspinens teknologiliste.
  evidence: Lars støtter løsningen 2026-12-03. Arkitekturavviket avklares med Elias før implementering; ikke avklart ennå. Wireframe og mock avviker også (tom måned, navn på forrige måned).

- source_spec: `_bmad-output/implementation-artifacts/spec-1-5-opprette-aktivitet-i-skjema.md`
  summary: Aksepterte restrisikoer ved ukjent lagringsutfall (uriktig «lagret» ved lik aktivitet fra annen fane; mulig duplikat uten varsel) og stabling av 1.5 del B på umerget 1.3.
  evidence: Godkjent av Lars 2026-12-03. Ingen idempotensnøkkel og ingen endring i lagringsarkitekturen nå.

- source_spec: `_bmad-output/implementation-artifacts/spec-1-3-arshjul-antall-per-maned-og-kalenderar.md`
  summary: Rulling ved enkelte skjermstørrelser og skaleringer.
  evidence: Akseptert foreløpig av Lars 2026-12-03; vurderes ved manuell kontroll.

- source_spec: `_bmad-output/implementation-artifacts/spec-1-3-arshjul-antall-per-maned-og-kalenderar.md`
  summary: Språkkonvensjonen: nye filnavn og ikke-domeneidentifikatorer er på norsk, mens arkitekturspinen («Språk i kode») og `AGENTS.md` sier engelsk. Avklar om konvensjonen eller koden skal endres.
  evidence: Funn i `bmad-code-review` av PR #13; samme mønster på `main`. Lars ba 2026-12-03 om at det tas i neste avgrensede `bmad-correct-course`. Gjelder vedtatt arkitektur, så Elias (arkitektur) må være med.

## Deferred from: code review (2026-12-03) of spec-1-3-arshjul-antall-per-maned-og-kalenderar.md

- source_spec: `_bmad-output/implementation-artifacts/spec-1-3-arshjul-antall-per-maned-og-kalenderar.md`
  summary: Filnavn og ikke-domeneidentifikatorer er på norsk, mens arkitekturspinen («Språk i kode») og `AGENTS.md` sier engelsk (low).
  evidence: For eksempel `client/src/arshjul/`, `hentPlan.ts`, `statustekst`; samme mønster i `shared/dato.ts` på `main`. Konvensjonen eller koden avklares med `bmad-correct-course`; ingen omdøping i PR #13.

## Samlet oppgave: validering av planfilen ved lesing (besluttet utsatt 2026-12-05)

- source_spec: `_bmad-output/implementation-artifacts/spec-1-4-kategorifordeling-og-tegnforklaring.md`
  summary: `json-store` godtar ved lesing ugyldige eller omvendte datoer, kategorier utenfor listen og dupliserte id-er, så en håndredigert planfil kan gi feil antall, skjulte aktiviteter eller feil oppslag (medium). Løses samlet på lagringsnivå, ikke i visningskomponentene.
  evidence: Review PR #13, #22 (M1), #25 og #27 (Sebastian). Foreslått løsning, støttet av Lars 2026-12-05: valider ved lesing med reglene i `shared/` og svar `STORE_CORRUPT` uten å overskrive filen; regresjonstest for hvert tilfelle. Presisering av AD-3 som avklares med Elias (arkitektur). Erstatter de enkeltvise punktene om dette. Ingen implementering nå. Bare håndredigerte filer rammes.
