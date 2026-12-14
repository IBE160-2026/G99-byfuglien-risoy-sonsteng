---
title: 'Story 3.9: Sensorens vei: README og demo fra ren klone'
type: 'chore'
created: '2026-12-04'
status: 'done'
baseline_commit: 'cbae06010d22657b6ed65fccb1571c87c79b513b'
route: 'dispatch'
review_loop_iteration: 0
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-3-context.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** README beskriver bare skjelettet og lagringen. En person utenfor gruppen kan ikke gjennomføre kjerneflyten i demo-modus ved å følge den.

**Approach:** Utvid README for sensorens vei, kontroller at hemmeligheter og planfil holdes utenfor Git, og lag dokumentet der C-5-gjennomføringen føres.

## Boundaries & Constraints

**Always:**
- Akseptansekriteriene for Story 3.9 i `epics.md` gjelder ordrett. README på bokmål.
- README beskriver bare det som faktisk er verifisert på branchen. Det som venter på 3.1–3.7b, merkes [VENTER PÅ ‹story›] og fjernes før storyen ferdigstilles.
- Alle testdokumenter omtales som fiktive; ekte dokumenter fra Forsvaret skal ikke lastes opp (C-1).
- Støttede dokumenter hentes fra `testdata/README.md` og `testdata/demo/manifest.json`, ikke fra hukommelsen.
- C-5 føres først når en person utenfor gruppen har gjennomført den. Intern prøve føres adskilt og kalles ikke C-5.

**Never:** nye automatiske tester (teknisk notat i `epics.md`), produktkode, demo-svar, manifest eller eval-fasit, valg av `ANTHROPIC_MODEL`, ekte verdier i `.env.example`.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior |
|----------|--------------|----------------------------|
| Ren klone | Node 24 eller 26, ingen `.env` | `npm ci`, `npm run demo` gir appen på `http://127.0.0.1:3000` |
| Opptatt port | 3000 i bruk | README viser `PORT` med eksempel for PowerShell og POSIX-skall |
| Støttet dokument | dokument i manifestet | opplasting → gjennomgang → godkjenn minst ett → fullfør → synlig i årshjulet |
| Annet dokument | ikke i manifestet | README forklarer: melding uten forslag |
| Skadet planfil | `STORE_CORRUPT` | README: hvor filen ligger, ta kopi, flytt eller gi nytt navn |
| To faner | endring i én | vises i den andre først etter omlasting |

**Avklart (Lars 2026-12-05):** README-utkastet skrives nå på egen branch med [VENTER PÅ ‹story›]-merker; draft-PR-en merges ikke før 3.7b. Git-historikken kontrolleres med dokumenterte `git`-kommandoer, uten nytt verktøy; mønstersøk finner bare kjente nøkkelformer.

</frozen-after-approval>

## Dependencies

- Oppstart av utkast: ingen. Ferdigstilling: 3.7b merget (`epics.md`); demo-svar og manifest fra 3.1; ekstern deltaker 12.–13.12. 5.12: testdokumentene beholdes, og Elias følger opp demo-manifestet (Lars); i prøveintegrasjonen manglet TEKNISK-01/02 og TEST-01–04 i manifestet.
- Kan gjøres før merge: forutsetninger, kommandoer, nettlesere, `.env`, lagring, faner, C-1, C-5-malen, kontroll av `.gitignore` og historikk. Kan ikke: liste over støttede demo-dokumenter, klikkstien i UI, C-5-gjennomføring.
- Overlapp: README endres også av andre stories (statuslinjen m.m.); den som merger sist, integrerer.

## Code Map

- `README.md` -- har alt Node 24/26, `npm ci`, `npm run demo`, nettlesere, konfigurasjonstabell, lagring, `STORE_CORRUPT` og faner; mangler demo-flyten, støttede dokumenter, C-1, PC/projektor og ikke mobil
- `.env.example` -- viser variabelnavn uten verdier; `.gitignore` -- har `.env`, `.env.*` og `data/`
- `testdata/README.md`, `testdata/demo/manifest.json` -- dokumentliste og støtte
- `docs/testplan/testplan.md` §4 -- C-5; `docs/etterproving/c5-demo-fra-ren-klone.md` -- ny

## Tasks & Acceptance

**Execution** (ingen automatiske tester; hver påstand i README verifiseres med kommando eller merkes):
- [x] `README.md` -- demo-flyten, støttede dokumenter, C-1, PC/projektor/ikke mobil, vanlig modus krever nøkkel og modell; status oppdatert
- [x] `docs/etterproving/c5-demo-fra-ren-klone.md` -- mal: dato, person (rolle, utenfor gruppen), Node, OS, nettleser, steg med bestått/ikke bestått, avvik, rettinger; egne felt for intern prøve; adskilt fra SM-1
- [x] Kontroll: `git check-ignore -v .env data/plan.json`; `git log --all --diff-filter=A --name-only -- .env data/`; mønstersøk i hele historikken (`git log --all -G"sk-ant-"`); resultat noteres
- [x] Ren klone i midlertidig mappe: `npm ci`, `npm run typecheck`, `npm test`, `npm run build`, start i demo-modus og `GET /api/status`

**Acceptance Criteria:** `epics.md` Story 3.9 (tre Given-blokker).

## Implementation Notes

- Grunnlaget er `origin/main` (cbae060). Det som ligger i umergede brancher, er ikke verifisert på denne branchen og merkes [VENTER PÅ ‹story›].

- **Ikke commit, push eller opprett PR** i denne gjennomføringen, og ikke bytt branch: all endring blir liggende ucommittet i arbeidskatalogen til Lars har kontrollert KI-loggen og gitt klarsignal (Lars 2026-12-05).

- **Gjennomføring 2026-12-05 (KI-agent), utkast på `cbae060`:** README-utkastet er skrevet med [VENTER PÅ ‹story›]-merker (1.3, 3.1, 3.3a, 3.3b, 3.4, 3.5, 3.6, 3.7b). README-oppgaven står åpen til merkene er fjernet. Resultatet av Git-kontrollene og ren klone er ført under «Teknisk forkontroll» i `docs/etterproving/c5-demo-fra-ren-klone.md`. C-5 og intern prøve er ikke gjennomført.

## Spec Change Log

**2026-12-14:** README oppgir modellvalg og SM-3-tall. Det avviker fra storyens tekniske notat og denne specen (modellvalg hører ikke hjemme der), og følger det senere gruppevedtaket 12.12. Teksten beholdes (Lars 14.12). Tekstrettinger etter code review: se under.

**2026-12-05 – godkjent ved CHECKPOINT 1 av Lars Tellef Risøy**, inkludert B1–B7, med presiseringene: «Utnytt godkjent stabling og faktiske avhengigheter. Ikke vent på merge av urelaterte stories.» «Avklar merge- og ferdigstillingsrekkefølgen for 2.2–2.4 slik at vi ikke bryter sprintplanens regel om uferdige delleveranser. Dette skal ikke blokkere implementering på stablede brancher.» «Gjenbruk nødvendig felleskode fra 3.7a i 2.5 uten konkurrerende implementeringer.» «Behold korrekt håndtering av tidligere ukjent lagrings- og sletteutfall.» «Origin-testene skal være verifisert før de berørte storyene ferdigstilles.»

**2026-12-06 – demo-manifestnotatet oppdatert (KI-agent, mandat B16 fra Lars 2026-12-05).** `main` (090fc21, PR #8–#10) er merget inn. Manifestet har nå 5 dokumenter: TEKNISK-02_Orientering_uten_aktiviteter_FIKTIV.docx, TEST-01_EXREG_FROSTLYS_FIKTIV.docx, TEST-02_OPORD_VINTERBRO_27_FIKTIV.pdf, TEST-03_OPO_Vinterutdanning_U49_2027_FIKTIV.docx, TEST-04_ADM_Materiellkontroll_mai_2027_FIKTIV.pdf. README-plassholderen «[VENTER PÅ 3.1 …]» er erstattet med listen. TEKNISK-01 (skannet PDF uten tekst) har ikke demo-svar; hvilken melding den gir, er ikke kontrollert her. Manifesthashene for TEST-01–04 er de samme som teksthashene i eval-fasitutkastet. Fortsatt `draft`: 3.7b er ikke merget, og den eksterne C-5-prøven er ikke gjennomført.

**2026-12-05 (dag) – avhengigheten til demo-manifestet oppdatert (KI-agent).** Ikke godkjent; status er `draft`.

**2026-12-08 – README oppdatert mot `main` `acc188b` (KI-agent, nattoppdrag fra Lars).** `main` (til og med #29) er merget inn. README starter nå med sensorens vei: demo-modus, hva som kan prøves i grensesnittet, testdokumentene (TEKNISK-03 lagt til) og hvor dokumentasjonen ligger. Gjenværende merker: 1.4, #23, 3.3b–3.8. Teknisk forkontroll fra ren klone av `077c765` er ført i C-5-dokumentet. Avklart: TEKNISK-01 gir `NO_TEXT`. README-oppgaven står fortsatt åpen til merkene er fjernet; ingen review er kjørt.

## Review Triage Log

**2026-12-14, `bmad-code-review` i fersk økt (fire reviewlag, `cbae060`..`291ea9c`).** Ingen leveranseblokkerende funn. Lars valgte alternativ A:

- Rettet: overskriften «Årshjulet»; automatisk oppsummering når felt må rettes; TEST-01 med to forslag uten dato; utdatert «C-5 gjenstår»; løftet om ny hemmelighetskontroll på C-5-commiten; dokumentasjonslenker i README.
- Akseptert for v1: demoplankommandoer bare for PowerShell; `STORE_CORRUPT`-gjenoppretting når kopien finnes; `explorer testdata` i nytt vindu; forkontrollen av `2a8874a` bare i sesjonslogg.
- Testhull (beholdes): ikke noe dokumentert ren-klone-løp med `npm run demo` på dagens `HEAD`; CI starter ikke appen. C-5 og Safari S-04 med tidligere forbehold.

## Verification

**Kommandoer (automatiserbart, av agent):** kontrollene over; `npm test`, `npm run typecheck`, `npm run build` grønne.

**Manuelle kontroller** (ikke verifisert før resultat er notert):
- Intern C-5-prøve på Windows med Edge etter 3.7b (Lars)
- Ekstern C-5 av person utenfor gruppen uten gruppens nøkler, 12.–13.12 (Lars)
- README lest mot AC-listen (reviewer)

## Avvik

Ingen kjente avvik fra `epics.md`, PRD eller arkitektur.

**2026-12-10 – README oppdatert mot `main` `821ad1d` (KI-agent, nattmandat fra Lars).** `main` (3.3b–3.6, #45/#53/#55/#57) er merget inn. Markørene for 1.4, #23 og 3.3b–3.6 er fjernet; verifisert mot `main` at `docs/testplan/planfiler/FIKTIV-20-aktiviteter-sju-kategorier.json` finnes og at grensesnittet har opplasting, kildeutdrag, «Godkjenn»/«Avvis» og «Gå til oppsummering» (Lars' godkjente manuelle kontroller M1–M6, Sebastian 10.12). Gjenværende merker: 3.7b (oppsummering/lagring) og 3.8 («Forkast gjennomgang»), begge i PR #58. Ikke gjort: ren-klone-kontroll av integrert `main`, intern C-5-prøve, ekstern C-5. Ingen tester kjørt (kun dokumentasjon).

**2026-12-11 – README oppdatert mot `main` `33d4b66` (KI-agent, mandat fra Lars).** #58 (3.7b og 3.8) er merget. Alle `[VENTER PÅ ‹story›]`-merker og forklaringen av dem er fjernet fra README. Ikke gjort: ren-klone-kontroll av integrert `main`, intern C-5-prøve, ekstern C-5. Ingen tester kjørt (kun dokumentasjon).

## Ferdigstilling 2026-12-14

Code review 14.12 behandlet (se Review Triage Log). C-5 oppfylt med forbehold; Safari S-04 ikke prøvd.

Besluttet av Lars Tellef Risøy (og gruppen der det står). Endelig først etter godkjent PR fra et annet medlem, bekreftelse av unntakene og grønn CI. Grunnlag: `statusavstemming-2026-12-14.md`.
