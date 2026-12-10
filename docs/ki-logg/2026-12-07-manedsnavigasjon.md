# 2026-12-07 — Månedsnavigasjon: én knapp per retning

- **Deltakere:** Lars Tellef Risøy (observasjon og beslutning). Sebastian Byfuglien har ifølge Lars gitt muntlig godkjenning.
- **KI-verktøy:** Claude Code (Claude Sonnet 5.5), kjørt som underagent
- **Kontrollert av:** Lars Tellef Risøy (2026-12-08)

## Oppgave

Pil og månedsnavn i månedsnavigasjonen (F2) utførte samme handling og ga to tabulatorstopp i hver retning. Slå dem sammen uten å endre krav, visuell identitet, tilgjengelighet, fokus eller årsskifte.

## Prompt (ordrett)

Prompten under er den underagenten fikk fra hovedagenten, ikke Lars' egne ord.

> Du gjennomfører en avgrenset UX-endring i et norsk gruppeprosjekt (Sambandet). Les først CLAUDE.md og AGENTS.md. Arbeid KUN i worktreen "C:\IBE160 - Programmering med KI\worktrees\2-1-manedsvisning" (branch feat/2-1-manedsvisning, PR #21, eid av Lars; head a4140dd). Skriv norsk.
>
> BESLUTNING (Lars Tellef Risøy 07.12.2026, implementasjonen er godkjent; Sebastian, UX-ansvarlig, har gitt muntlig godkjenning samme dag til å endre dette). Observert av Lars under manuell test: månedsnavn og piler i månedsnavigasjonen utfører samme handling (redundans, flere Tab-stopp). Løsning:
> - Venstrepil + forrige månedsnavn blir ÉN knapp. Neste månedsnavn + høyrepil blir ÉN knapp.
> - Gjeldende måned forblir tydelig sidetittel. Ett Tab-stopp per retning.
> - Behold visuell identitet, tilgjengelighet (tilgjengelig navn bør inneholde den synlige teksten, WCAG 2.5.3), fokuslogikk og navigasjon over årsskiftet.
>
> Oppgaver:
> 1. Kontroller observasjonen mot koden (client/src/maned/Manedsnavigasjon.tsx): antall knapper og Tab-stopp, også ved smale bredder.
> 2. Vurder mot PRD, EXPERIENCE.md, DESIGN.md, epics.md (Story 2.1 AC) og story-specen. Ligger det innenfor vedtatte rammer, behandles det som UX-presisering ført i storyen og berørt .memlog.md. Krever det endring av AC/PRD eller går utover godkjenningen over: STOPP og rapporter uten å implementere (ikke kjør bmad-correct-course selv).
> 3. TDD: skriv feilende test i tests/client/ først, så implementer. Farger/avstander bare via CSS-variabler; oransje bare til tastaturfokus.
> 4. Dokumenter observasjonen (menneskelig test), begrunnelsen og Sebastians MUNTLIGE godkjenning (gjengitt av Lars; ingen skriftlig bekreftelse fra Sebastian) i story-specen. Ikke sett statuser for hånd.
> 5. Kjør npm run typecheck, npm test -- --maxWorkers=1, npm run build. Maskinen har under 1 GB ledig RAM: aldri flere tunge prosesser samtidig. IKKE bruk port 3000, ikke rør serveren der, %TEMP%\sambandet-epic2.json eller worktreen epic-2-stabel (commit bc90898). Trengs en server for å prøve layouten, bruk en annen port, egen DATA_FILE i en midlertidig mappe, og stopp den etterpå.
> 6. Commit (norsk melding, avslutt med "Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>") og vanlig push til origin/feat/2-1-manedsvisning. Hent først (git fetch); ingen force push, merge til main, PR-godkjenning eller endring i andres brancher. Ikke synkroniser avhengige brancher.
> 7. Skriv KI-loggUTKAST etter malen i docs/ki-logg/README.md til "C:\IBE160 - Programmering med KI\parallellspor-etterproving-2026-12-06\KI-logg-og-prosess\KI-LOGG-UTKAST-2026-12-07-manedsnavigasjon.md" (ikke commit den; «Kontrollert av» tom). Beskriv bare tester du faktisk har kjørt.
>
> IKKE gjør bmad-code-review selv; den kjøres etterpå i egen context. Rapporter kort: funn om observasjonen, vurdering mot artefaktene, endrede filer, commit-hash, testresultater, hvilke avhengige brancher (2.2–2.6, integrasjonsbrancher, #22 m.fl.) som må synkroniseres med forventede konflikter (prøv gjerne git merge-tree), og hvilke tidligere manuelle kontroller (f.eks. G3, G5, G8) som må gjentas.

## Hva KI leverte

- Commit `5fceb39`: `client/src/maned/Manedsnavigasjon.tsx` og `.css`, `tests/client/Manedsnavigasjon.test.tsx`, `tests/client/App.test.tsx`, story-specen for 2.1 og UX-`.memlog.md`.
- Sesjonslogg i `.logs/lars-tellef-risoy/` (egen commit).
- Vurdering: UX-presisering; ingen endring i PRD eller akseptansekriterier.

## Hva vi endret og hvorfor

Lars besluttet å slå sammen pil og månedsnavn til én knapp per retning, for å fjerne redundansen (begge gjorde det samme) og redusere antall tabulatorstopp. Leveransen er beholdt uendret.

## Testing

- Test først: 5 tester i `Manedsnavigasjon.test.tsx` feilet før implementeringen.
- Første fulle kjøring etter implementeringen: 2 feil i `App.test.tsx` (klikk på den gamle navneknappen); testene ble rettet.
- `npm run typecheck` grønn; `npm test -- --maxWorkers=1` 1180 grønne (43 filer); `npm run build` grønn.
- Hodeløs Edge mot demoserver på port 3217 med egen datafil: bredder 1920, 1440, 1366, 800, 480 og 360 px; Tab-rekkefølge og fokus på sidetittelen etter Enter. Serveren ble stoppet etterpå.
- Prøvesammenslåing med `origin/feat/2-6-slette-aktivitet` (midlertidig kopi, bare `tests/client`): 1116 grønne, 2 feil («nabonavnet til venstre/høyre»). Ikke rettet.
- Ikke testet: manuell tastaturkontroll, Narrator, Chrome, projektor.

## Kontroll og avvik (valgfri)

`bmad-code-review` er ikke kjørt. Sebastians godkjenning er muntlig og gjengitt av Lars.

## Oppfølging 2026-12-08

- K1 (manuell kontroll, Lars, Edge, testbygg `0d313b7`): bestått ved 1366, 1440 og 1920 px (stabilitet, overlapp, vannrett rulling). Koden har én knapp per retning.
- Den opprinnelige endringen `5fceb39` ble reviewet med `bmad-code-review` senere 2026-12-07 (diff `a4140dd..073d2bf`, `18dc87b`; checkpoint i steg 1 bekreftet av Lars). To dokumentasjonsrettelser, to funn utsatt, ingen kodeendring. Linjen «`bmad-code-review` er ikke kjørt» over gjelder status da økten ble avsluttet.
- Delta-reviewen Lars godkjente i etterkant 2026-12-08 er en annen: den gjelder den senere endringen `403e3bb` (stabil klikkflate fra 1366 px), ikke `5fceb39`.
- #21 er formelt godkjent (Approve) av Elias på `85cc5c2`, som inneholder endringen, og merget til `main` (`e5b95e6`).
