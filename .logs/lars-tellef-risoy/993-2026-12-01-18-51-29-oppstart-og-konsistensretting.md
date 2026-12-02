# Oppstart og konsistensretting

## 2026-12-01 kl. 18:51 — Lars Tellef Risøy

### Oppgave
Oppstartskontroll etter planleggingsrevisjonen 2026-11-30 og statusen fra Elias 2026-12-01, avslutning av revisjonen (taggen `planning-baseline-v1`, prosessavvik ved PR #1, #6 og #7) og en avgrenset konsistensretting (gammel Product Brief i rotmappen og ufullstendig beskrivelse av tekstnormaliseringen). Testdokumentene er uttrykkelig utsatt til neste økt. Dette er del 1 av økten; reviews, testplan og Story 1.5 følger.

### Plan
- Git- og PR-status (#1, #6–#10), fast-forward av lokal `main`, kontroll av merge-commit 0143101.
- Rapport med forslag; deretter tag, branch `planning/lars-konsistensretting`, rettinger og KI-logg etter Lars' godkjenning (kontrollert med ChatGPT).

### Resultat
- Lokal `main` fast-forwardet 31 commits til `origin/main` (fe0ebba). `git diff 345eca5 0143101` er tom.
- PR-status: #1, #6 og #7 merget av Lars uten registrert review i GitHub; #8 (→ `main`), #9 (→ `feat/3-1-demo-modus`) og #10 (→ `feat/3-2-aktivitetsforslag-og-kildeutdrag`) åpne, CI grønn, ingen review registrert.
- Annotert tag `planning-baseline-v1` på 0143101 (readiness CONCERNS), pushet og verifisert på origin (taggobjekt cfaeaca → 0143101). G5 lukket.
- Commit e5f9b41 på `planning/lars-konsistensretting`: rot-`product-brief.md` slettet (identisk med prosjektforslaget før fbcdb19, lagt tilbake av PR #1); `epics.md` AR-14, Story 3.2, Story 3.5 og åpent punkt 12; `EXPERIENCE.md` › Felt med etikett + UX-memlog; `sprint-plan.md` oppfølgingspunkt om `tellTegn` markert løst i PR #7. Ingen kode endret.
- KI-logg: tillegg om prosessavvik PR #6 i `docs/ki-logg/2026-11-30-kvalitetsanalyse-og-korrigering.md`; ny `docs/ki-logg/2026-12-01-oppstart-og-konsistensretting.md` med avvik PR #1 og #7, kontrollert av Lars med ChatGPT som kontrollagent.
- Kontroller før commit (Windows, Node 24.19.0): typecheck uten feil, `npm test` 177/177, build OK, `git diff --check` uten funn.
- Lukket i `issues.md`: G5, avklaring av PR #1, og `tellTegn`-delen av informasjonspunktet (løst i PR #7).

### Åpne punkter
- Etterfølgende gjennomgang av PR #6 ved et annet gruppemedlem (ikke gjennomført).
- Minimums-testdokumenter (én .docx og én tekstbasert PDF med aktiviteter, én skannet PDF, dekningsmatrise) er utsatt fra tir 1.12 til neste økt; ny dato er ikke satt. Blokkerer ferdigstilling av Story 3.1 og dermed merge av PR #8–#10.
- Avklare om Lars tar eierskap til Story 3.7a før kontrollpunktet fre 4.12.
- Informere Sebastian om samkjøringen av tellingsregelen i `EXPERIENCE.md` › Felt med etikett.
