# 2026-12-07 — PR for Story 4.4 og herding mot prompt injection (Story 4.3)

- **Deltakere:** Elias Wahlquist Sønsteng
- **KI-verktøy:** Claude Code (Claude Sonnet 5.5), én tråd uten underagenter
- **Kontrollert av:** Elias Wahlquist Sønsteng (godkjent 2026-12-08)

## Oppgave

Gjennomgå Story 4.4 på nytt og opprette PR, og implementere server- og testdelen av Story 4.3 (ubetrodd innhold og prompt injection).

## Prompt (ordrett)

> Vi skal fullføre siste del av mitt tekniske ansvarsområde i Sambandet v1 med stram tokenøkonomi (ingen parallelle underagenter; kjør alt i denne ene tråden).
>
> Les CLAUDE.md, AGENTS.md og sjekk gjeldende git-status og brancher.
>
> Oppgave 1 – Uavhengig kodegjennomgang og PR for Story 4.4:
> - Utfør en grundig, uavhengig kodegjennomgang av diffen på feat/4-4-evalueringsverktoy mot basen feat/4-2-tidsgrense-retry (fokuser på reelle feil, dataintegritet, akseptansekriterier og at rapport.ts og eval-pipelinen stemmer overens).
> - Fiks eventuelle kritiske eller viktige funn, kjør npm run typecheck, vitest og npm run build, commit og push eventuelle rettelser, og opprett PR mot feat/4-2-tidsgrense-retry med tydelig beskrivelse av status, testtall og at live eval gjenstår til fasit v0.3 og ANTHROPIC_API_KEY er på plass.
>
> Oppgave 2 – Implementer Story 4.3 (robusthet mot ubetrodd innhold og prompt injection):
> - Opprett en ny isolert feature-branch fra feat/4-2-tidsgrense-retry (f.eks. feat/4-3-prompt-injection-herding).
> - Les Story 4.3, arkitekturspinen og sikkerhetskravene i prosjektgrunnlaget.
> - Utarbeid en kort, konkret spec for Story 4.3 og gå direkte videre til TDD og implementering uten å stoppe på sjekkpunkter (merk selvstendige valg tydelig for etterkontroll).
> - Verifiser alt med automatiserte tester uten live API-nøkkel, kjør typecheck og build, lag utkast til KI-logg (ikke lagre i docs/ki-logg/ før jeg godkjenner) og gi meg en kort statusoppsummering når Story 4.3 er klar for review.
>
> Senere meldinger i samme økt: «Ikke ennå» og «Prøv igjen».

## Hva KI leverte

- **Story 4.4:** gjennomgang av hele diffen, to rettelser i `scripts/eval/rapport.ts` (ukjent tokenbruk vist som 0; manglende laveste og høyeste for tid, tokens og kostnad), commit, push og PR #35.
- **Story 4.3:** spec med seks merkede valg, avgrensning med kode utledet av dokumentteksten (`server/adapters/anthropic/prompt.ts`), KI-instruksjon v2, testdokumentet `TEKNISK-03` med demo-svar, tester og README-avsnitt. Committet lokalt på `feat/4-3-prompt-injection-herding`, ikke pushet.

## Hva vi endret og hvorfor

Elias godkjente utkastet 2026-12-08 uten endringer.

KI endret selv underveis: første løsning brukte en tilfeldig kode per kall, men tre tester fra Story 4.2 viste at nytt forsøk da sendte en annen forespørsel. Koden utledes nå av teksten.

## Testing

- Story 4.4: de to nye testene var røde før rettelsen. `npm run typecheck` ok, `npm test` 757 av 757, `npm run build` ok, CI grønn på PR #35.
- Story 4.3: 19 tester var røde før implementeringen; testene for skadelig modellsvar og AD-13-søket dekker eksisterende atferd og var grønne med en gang. `npm run typecheck` ok, `npm test` 591 av 591, `npm run build` ok.
- Prøvemerge av 4.3 og 4.4: ingen konflikter, typecheck ok, 786 av 786.
- **Ikke testet:** ingen kjøring mot ekte språkmodell eller ekte fasit; testdokumentet er ikke åpnet i Word; gjennomgangsvisningen finnes ikke ennå.

## Kontroll og avvik

- Story 4.3 er bygget uten `bmad-build` (etter bestillingen), og `sprint-status.yaml` er ikke endret.
- Story 4.3 er ikke uavhengig gjennomgått.
- Deler av akseptansekriteriene venter på Story 3.3b, 3.4 og 3.7b og på manuell kjøring med nøkkel (se specen).

## Etterfølgende (satt inn 8.12, ikke del av det opprinnelige utkastet)

- Utkastet over ble skrevet i implementasjonsøkten 7.12. Senere ble 4.3 pushet, gjennomgått og fikk PR #37; det står i `docs/ki-logg/2026-12-07-story-4-3-review.md`.
- `0742534` (testhull) er allerede logget og kontrollert i `docs/ki-logg/2026-12-07-testhull-og-overvakning.md` (`1d62c1f`).
