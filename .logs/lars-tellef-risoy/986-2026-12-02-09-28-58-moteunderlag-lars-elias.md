# Møteunderlag Lars–Elias

## 2026-12-02 kl. 09:28 — Lars Tellef Risøy

### Oppgave
Forberede møtet med Elias om testplanparametere, eval-fasit og reviewfunnene i PR #8–#10, i en egen worktree (`C:\IBE160-testplan`, `planning/lars-testplan`) mens en annen Claude-økt arbeidet med Story 1.5.

### Plan
- Kontroll av worktree, synkronisering mot remote og status på PR #8–#11.
- Gjennomgang av [testplanen](../../docs/testplan/testplan.md), [beslutningsgrunnlaget](../../docs/testplan/beslutningsgrunnlag-2026-12-02.md), de tre [reviewrapportene](reviews/) og åpne punkter, med stikkontroll mot epics, sprintplan, arkitekturspinen og kode.
- Saksliste, deretter oppdatert møteunderlag etter Lars' merknader, og lagring etter godkjenning.
- Tallet 986 er valgt fordi 987 allerede er brukt av loggen for Story 1.5 på `feat/1-5-opprette-aktivitet`.

### Resultat
- Møteunderlaget er godkjent av Lars og lagret i [docs/testplan/moteunderlag-2026-12-02.md](../../docs/testplan/moteunderlag-2026-12-02.md), med vedtatte beslutninger, anbefalinger og åpne spørsmål hver for seg. Fila er ikke committet.
- Lars' merknader til første saksliste er tatt inn: fristene for testdokumentene beholdes, sluttdato før startdato holdes åpen med skille mellom uttrekk og gyldighet, konsekvensene av matchingavviket fra Story 4.4 er vist, Origin-sjekken må reproduseres og testes, og ingen overføring av Story 3.7a eller ytelsesgeneratoren til Elias forutsettes.
- Duplikater: B ble anbefalt i en tidligere Claude-økt om morgenen (opplyst av Lars; ikke dokumentert i repoet). Lars støtter en kombinasjon av deterministisk valg av hovedforslag og separat registrering av falsk sikkerhet i alle duplikater. Endelig beslutning tas med Elias.
- Funn fra kodelesing, ikke testet: Vite-proxyen skriver bare om `Host`, så den foreslåtte Origin-sjekken (D1, PR #10) vil trolig gi 403 i `npm run dev`.
- Funn: klassene i beslutningsgrunnlaget 5.3 dekker ikke riktig uttrukket verdi som `valider()` markerer *ugyldig* (sluttdato før startdato).
- Testplanen, beslutningsgrunnlaget, andre styrende dokumenter og arbeidsfordelingen er ikke endret. Arbeidet med testdokumentene er ikke startet i denne økten.
- Ingen tester, bygg eller målinger er kjørt. PR-er, reviews og andre brancher er ikke endret, og ingenting er pushet.
- KI-logg er foreslått som utkast og ikke lagret i repoet.

### Åpne punkter
- Sluttdato før startdato i evalueringen: avklare skillet mellom uttrekk og gyldighet, klassene i 5.3, og om det er en presisering eller krever gruppevedtak og `bmad-correct-course` (Story 3.1, AD-11).
- Duplikater: avgjøre den kombinerte regelen med Elias.
- Matching: Elias vurderer om avviket fra Story 4.4 er en presisering eller endrer betydningen av akseptansekriteriet.
- Origin-sjekken: reprodusere problemet i `npm run dev` og teste løsningen før den godkjennes.
- Gruppen avklarer samlet kapasitet og arbeidsfordeling, blant annet Story 2.6 og 3.7a ved kontrollpunktet 4.12 og reviewer for PR #11.
- Etter merge av PR #11: `sprint-plan.md` (Gjenstående avklaringer) omtaler fortsatt testmengden for NFR-6 som forslag, i tillegg til `epics.md`.
- KI-loggen for økten må kontrolleres og godkjennes før den lagres.

#### Tillegg kl. 09:31 – godkjenning, commit og push
- Lars godkjente commit av møteunderlaget og push. Møteunderlaget er committet i 75603e3 og pushet på `planning/lars-testplan` sammen med loggen.
- KI-loggen legges fram for Lars til kontroll og er fortsatt ikke lagret.
- Videre arbeid med testplanen og testdokumentene avventer møtet med Elias.

#### Tillegg kl. 09:34 – KI-logg godkjent og økten avsluttet
- Lars godkjente KI-loggen, med tillegget at ChatGPT føres som uavhengig kontrollagent. Den er lagret i [docs/ki-logg/2026-12-02-moteunderlag-lars-elias.md](../../docs/ki-logg/2026-12-02-moteunderlag-lars-elias.md), og punktet i `issues.md` er lukket.
- KI-loggen og sesjonsloggen committes og pushes etter Lars' godkjenning. Møteunderlaget er ikke endret etter 75603e3.
- De øvrige åpne punktene står, og videre arbeid avventer møtet med Elias.
