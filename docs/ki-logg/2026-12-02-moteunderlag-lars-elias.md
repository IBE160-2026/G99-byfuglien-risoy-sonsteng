# 2026-12-02 — Møteunderlag til møtet mellom Lars og Elias

- **Deltakere:** Lars Tellef Risøy
- **KI-verktøy:** Claude Code (Sonnet 5.5); ChatGPT som uavhengig kontrollagent
- **Kontrollert av:** Lars Tellef Risøy (godkjent 2026-12-02)

## Oppgave

Forberede møtet med Elias om testplanparametere, eval-fasit og reviewfunnene i
PR #8–#10, i en egen worktree mens en annen økt arbeidet med Story 1.5.

## Prompt (ordrett)

> 1.
>
> Vi arbeider nå i en parallell Claude Code-økt. En annen Claude-økt implementerer Story 1.5 på feat/1-5-opprette-aktivitet.
>
> Les CLAUDE.md og AGENTS.md. Kontroller Git-status, synkronisering mot remote og at denne arbeidskopien er en separat worktree på planning/lars-testplan.
>
> Ikke bytt branch eller gjør endringer i arbeidskopien der Story 1.5 implementeres.
>
> Formålet med denne økten er å forberede møtet med Elias.
>
> Gjennomgå:
> - docs/testplan/testplan.md
> - docs/testplan/beslutningsgrunnlag-2026-12-02.md
> - Relevante reviewfunn fra PR #8–#10.
> - Åpne punkter i issues.md.
>
> Utarbeid en kort, beslutningsorientert saksliste til møtet. Skill mellom allerede vedtatte beslutninger, spørsmål til Elias og beslutninger som krever gruppens godkjenning. Gi en begrunnet anbefaling ved hvert åpent beslutningspunkt.
>
> Ikke gjenta ferdigstilt arbeid. Ikke start utarbeidelse av testdokumentene.
>
> Ingen filendringer, commits eller push før min godkjenning.

> 2.
>
> Sakslisten er godkjent med følgende merknader:
>
> - Behold eksisterende frister for testdokumentene. Jeg planlegger å utarbeide disse på jobb i dag.
> - Sluttdato før startdato: Ikke utelukk dette fra evalueringen ennå. Vi må skille mellom korrekt informasjonsuttrekk og gyldigheten til den uttrukne informasjonen.
> - Duplikater: Du anbefalte tidligere alternativ B, men anbefaler nå C. Begrunn hvorfor anbefalingen er endret.
> - Matching: Synliggjør konsekvensene av avviket fra Story 4.4.
> - Origin-sjekken: Behold funnet som et avklaringspunkt. Problemet må reproduseres og løsningen testes før den godkjennes.
> - Arbeidsfordeling: Ikke legg til grunn at Story 3.7a og ytelsesgeneratoren overføres til Elias. Dette avklares ut fra gruppens samlede kapasitet.
>
> Oppdater sakslisten i tråd med merknadene og presenter et samlet, beslutningsorientert møteunderlag.
>
> Skill tydelig mellom vedtatte beslutninger, anbefalinger og åpne spørsmål. Ikke endre testplanen, planleggingsgrunnlaget eller arbeidsfordelingen før møtet er gjennomført.
>
> Avvent videre arbeid med testdokumentene.

> 3.
>
> Møteunderlaget godkjennes.
>
> Anbefalingen om alternativ B kom fra den tidligere Claude-økten i morges, før vi startet denne separate worktreen. Den var ikke nødvendigvis dokumentert i repository.
>
> Jeg støtter den justerte anbefalingen om å kombinere deterministisk valg av hovedforslag med separat registrering av falsk sikkerhet i alle duplikater. Endelig beslutning tas med Elias.
>
> Lagre møteunderlaget som et Markdown-dokument under docs/testplan/, med tydelig skille mellom vedtatte beslutninger, anbefalinger og åpne spørsmål. Ferdigstill relevant sesjonslogg i samsvar med prosjektets instruksjoner.
>
> Ikke endre testplanen, beslutningsgrunnlaget eller andre styrende dokumenter før møtet er gjennomført.
>
> Avvent videre instruks.

> 4.
>
> Godkjenner commit av møteunderlaget og push til planning/lars-testplan.
>
> Presenter utkastet til KI-loggen her for kontroll og godkjenning før det lagres.
>
> Ikke start ytterligere arbeid med testplanen eller testdokumentene. Vi avventer møtet med Elias.

## Hva KI leverte

- Saksliste og deretter oppdatert møteunderlag, lagret i
  `docs/testplan/moteunderlag-2026-12-02.md`, committet (75603e3) og pushet på
  `planning/lars-testplan` etter godkjenning.
- Sesjonslogg og nye punkter i `issues.md`, se
  `.logs/lars-tellef-risoy/986-2026-12-02-09-28-58-moteunderlag-lars-elias.md`.
- To funn: Vite-proxyen skriver bare om `Host` (mulig 403 i `npm run dev` med den
  foreslåtte Origin-sjekken), og klassene i beslutningsgrunnlaget 5.3 dekker ikke
  riktig uttrukket verdi som `valider()` markerer *ugyldig*.

## Hva vi endret og hvorfor

Etter Lars' merknader til første saksliste:

- Forslaget om nye frister for testdokumentene ble tatt ut.
- Forslaget om å holde sluttdato før startdato utenfor eval-fasiten ble erstattet
  av et skille mellom uttrekk og gyldighet, ført som åpent spørsmål.
- Anbefalingen om duplikater ble endret fra C til en kombinasjon av B og
  registrering av falsk sikkerhet i alle duplikater. B kom fra en tidligere økt
  samme morgen; sakslisten anbefalte C uten å sammenligne med B.
- Konsekvensene av matchingavviket fra Story 4.4 ble lagt til med et konstruert
  eksempel.
- Origin-sjekken ble ført som åpent spørsmål med krav om reproduksjon og test.
- Forslagene om å overføre Story 3.7a og ytelsesgeneratoren til Elias ble tatt ut.

## Testing

Ikke testet. Ingen tester, bygg eller målinger er kjørt. Påstandene er kontrollert
ved lesing av dokumenter og kode og med lesende `git`- og `gh`-kommandoer.
Tallene i matchingeksemplet er konstruert, og Origin-problemet i `npm run dev` er
ikke reprodusert.
