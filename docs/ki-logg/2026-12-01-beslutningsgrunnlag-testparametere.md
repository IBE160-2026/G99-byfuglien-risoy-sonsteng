# 2026-12-01 — Beslutningsgrunnlag for testparametere og eval-fasit

- **Deltakere:** Lars Tellef Risøy
- **KI-verktøy:** Claude Code (Claude Opus 5.5, senere Claude Sonnet 5.5), lokalt på Windows; ChatGPT som uavhengig kontrollagent
- **Kontrollert av:** Lars Tellef Risøy (2026-12-01, med ChatGPT som kontrollagent)

## Oppgave

Forberede møtet med Elias ons 2.12 om de to uavklarte testplanparameterne (testmengde for NFR-6 og `--runs`), kandidatmodeller, JSON-format for eval-fasiten og evalueringsmetode (testplanens punkt 22–24), uten å endre gjeldende testplan eller lage testdokumenter. Samme økt kartla også hvilke planleggingsdokumenter som bør ligge i ChatGPT-prosjektet.

## Prompt (ordrette utdrag)

> Prioritet 2 – Testplan og evalueringsmetodikk
> [...]
> Ikke fastsett uavklarte parametere på mine vegne. De to [FORSLAG]-parameterne skal avklares med Elias.
> [...]
> Forbered forslag til konkret JSON-format for eval-fasiten, kompatibelt med Story 4.4 og relevant arkitektur.
> [...]
> Ikke lås formatet før det er avklart med Elias.

> Beslutningsgrunnlaget er gjennomgått av ChatGPT som uavhengig kontrollagent [...] Overordnet vurdering: KORRIGERING – avgrenset.
> [...]
> Ikke endre PRD, arkitektur, epics, sprintplan eller testplan nå.
> Ikke innfør nye obligatoriske terskler eller produktkrav.
> Ikke commit før det reviderte beslutningsgrunnlaget er godkjent.

> Gjør kun følgende avsluttende presiseringer: [...]
> Dokumenter kontrollen i KI-loggen etter gjeldende arbeidsregler, og ferdigstill beslutningsgrunnlaget på planning/lars-testplan.

## Hva KI leverte

- `docs/testplan/beslutningsgrunnlag-2026-12-02.md` (commit bf39b40): forslag til NFR-6-testmengde og måleregel, `--runs 5`, kandidatmodeller, fasitformat, evalueringsmetode og 14 spørsmål til møtet. Alt er forslag.
- Kartlegging av 18 dokumenter (filsti, siste innholdscommit, branch, merge-status, anbefaling for ChatGPT-prosjektet). Ingen filer endret.
- Kontroll av appen i demo-modus på `main` (`npm run demo`): `/api/status`, `/api/activities` og forsiden svarte som forventet. Det ble ikke gjort noen visuell Edge-kontroll.

## Hva vi endret og hvorfor

Etter ChatGPT-kontroll ble versjon 1 korrigert:

- NFR-6 måles fra brukerhandling til ferdig oppdatert visning, med zoom begge veier. Anslaget på normalt antall aktiviteter ble merket som antakelse Lars må vurdere.
- Kontrollarbeid ble delt i korrekt KI-atferd, nødvendig feltendring og særskilt kontrollbehov, og regnes ikke ut fra utfallskodene alene.
- Verdi og feltstatus vurderes hver for seg, og feilede analyser vises og telles som feilet.
- Matchingen ble gjort uavhengig av rekkefølge, med egen kategori for tvetydige treff og duplikater.
- Fasitformatet fikk felles statusstruktur, `datotype` per dato, definert `akseptert` og krav til kildeankre.
- Den faste rangeringen ved modellvalg ble fjernet. Falsk sikkerhet er et særlig viktig kriterium, men gruppen gjør en samlet vurdering.
- Modell-ID-er og priser ble merket «må kontrolleres mot offisiell dokumentasjon». Kilden var en bufret modellreferanse fra 2026-11-03.
- Avsluttende presiseringer: kategorien for fristen ble rettet fra A til F, risikoen ved valg av duplikat ble ført som diskusjonspunkt, samme fasitversjon for alle modeller ble presisert, og kontrollarbeid måles uansett.
- Én feil fra KI ble funnet og rettet underveis: 60–70 %-anbefalingen ble først henvist til arkitekturspinen. Den står i arkitekturens memlogg (OQ-8), i sprintplanen og i de tekniske notatene til Story 4.4.

## Testing

- Dokumentarbeid; ingen kode er endret. `git diff --check` uten funn før commit.
- Ikke testet: evalueringsmetoden, fasitformatet og matchingsreglene er ikke prøvd mot noen fasit eller noen modellkjøring, fordi testdokumentene ikke finnes ennå.
- Ikke kontrollert: modell-ID-er, priser og API-egenskaper mot offisiell dokumentasjon. Kostnadsanslaget (under 10 USD) og tidsanslaget bygger på antatte tokenmengder.

## Kontroll og avvik (valgfri)

- Versjon 1 ble kontrollert av ChatGPT (KORRIGERING – avgrenset), og korrigeringene ble gjennomført i versjon 2. Versjon 2 ble gjennomgått av ChatGPT og godkjent av Lars 2026-12-01 som beslutningsgrunnlag, ikke som vedtatt testmetodikk.
- Antakelsen om 80–150 aktiviteter per tropp per år er skrevet av KI uten kilde og er ikke vurdert av Lars ennå.
- Ingen beslutninger er fastsatt på vegne av Lars eller Elias.
