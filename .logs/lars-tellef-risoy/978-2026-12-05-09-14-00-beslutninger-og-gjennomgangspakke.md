# Beslutninger og gjennomgangspakke etter nattarbeidet

## 2026-12-05 kl. 09:14 — Lars Tellef Risøy

### Oppgave
Følge opp morgenrapporten: samle spesifikasjonene for 2.2–2.6 og 3.9–3.10, kontrollere faktiske avhengigheter, lage koordineringsmeldinger, legge fram #18, #19, #23 og #24, og klargjøre KI-logger og manuelle kontroller. Nattfullmaktene er utløpt; ingen push, merge eller godkjenning uten nytt klarsignal.

### Plan
- Bruke eksisterende dokumenter og nattens resultater; kontrollere branch-innhold og PR-status.
- Samle alt i `C:/IBE160 - Programmering med KI/gjennomgang-2026-12-05/` (utenfor repoet).

### Resultat
- Lars' beslutninger 5.12: Elias følger opp PR #8–#10, demo-manifestet og Origin; testdokumentene beholdes; Origin-testen i 3.7a sperrer ferdigstilling, ikke annet arbeid; kombinert skjermlesernavn i 1.4/2.1 beholdes foreløpig og BY informeres; Elias og BY gjør uavhengig review av Lars' PR-er; lengre testfrister aksepteres hvis de ikke skjuler feil eller svekker ytelseskrav.
- Avhengigheter: 2.2–2.4 trenger bare 2.1-stabelen; 2.5 trenger i tillegg 1.6; ingen av 2.2–2.6 trenger 3.7a merget inn (forslag: bare den felles utskillingen i 2.5).
- Spesifikasjonene 2.2, 2.4, 2.5, 2.6, 3.9 og 3.10 oppdatert utenfor frosne blokker på `planning/epic-2-klargjoring`, **ikke committet**.
- #23: 9 tester grønne; kriteriene i testplanen 3.1 oppfylt. #24: de to testene målt til 2,6 s og 2,4 s; begrunnelsen skrevet. #18: samsvarer, to småting. #19: fire avvik å rette før godkjenning.
- Ingen produktkode endret, ingenting pushet, postet eller sendt.

### Åpne punkter
- CHECKPOINT 1 for 2.2–2.6 (beslutningspunkt B1–B5) og avklaring av 3.9/3.10 (B6, B7).
- Klarsignal for commit/push av spesifikasjonene, rettelsene i #19 (E1–E4) og #18 (T1), og begrunnelsen i #24.
- Sende koordineringsmeldingene til Elias og BY.
- Avgjøre N1 (generator og plassering for NFR-6-testdata) og SM-4-forslaget i testplanen.
- Gjennomgå KI-loggutkastene L1 og L2 og gjennomføre manuelle kontroller (oppdater Chrome først).
