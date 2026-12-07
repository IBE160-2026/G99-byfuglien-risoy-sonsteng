# 2026-12-01 — Story 3.2: Aktivitetsforslag med feltstatus og verifiserte kildeutdrag

- **Deltakere:** Elias Wahlquist Sønsteng
- **KI-verktøy:** Claude Code (Claude Opus), lokalt på Macen via Claude-prosjektet «Programmering med KI»; BMAD-workflowen `bmad-build` med tre underagenter som reviewere
- **Kontrollert av:** Lars Tellef Risøy (2026-12-05), med daterte tillegg nederst

## Oppgave

Bygge den deterministiske behandlingen av råsvar fra `AnalysisProvider` i kjernen (FR-17, FR-19, FR-27, FR-28, AD-16): strukturkontroll, feltstatus med de samme reglene som manuelle aktiviteter og verifisering av hvert kildeutdrag mot dokumentteksten. Branchen går ut fra `feat/3-1-demo-modus` (PR #8 er ikke merget), så synkronisering mot `main` gjenstår.

## Prompt (ordrett)

> Vi starter nå **Story 3.2** (`3-2-aktivitetsforslag-med-feltstatus-og-verifiserte-kildeutdrag`).
>
> Gjør følgende steg for steg:
> 1. Kjør `git fetch` og kontroller at working tree er rent. Opprett en ny feature-branch `feat/3-2-aktivitetsforslag-og-kildeutdrag` utgått fra `feat/3-1-demo-modus` (slik at vi har `RaattForslag`, tekstuttrekket og `AnalysisProvider` fra PR #8 tilgjengelig med én gang; vi synkroniserer mot `main` så snart PR #8 er merget).
> 2. Start BMAD-bygging for hele story-nøkkelen `3-2-aktivitetsforslag-med-feltstatus-og-verifiserte-kildeutdrag` (`bmad-build`) i tråd med `AGENTS.md`, `ARCHITECTURE-SPINE.md` (`AD-6`, `AD-7`, `AD-9`, `AD-10`, `AD-12`, `AD-16`, `AD-18`), `epics.md` og `_bmad/custom/bmad-build.toml` (TDD-regelen G4):
>    - Implementer deterministisk behandling av rå forslag (`RaattForslag` → behandlede aktivitetsforslag) i `server/core/` (og delte typer i `shared/`):
>      - Hvert felt får status etter eksakt samme regler som manuelle aktiviteter (`valider()` og reglene i `shared/`).
>      - Hvert kildeutdrag verifiseres deterministisk mot den uttrukne dokumentteksten (med konsistent normalisering/sammenligningsnøkkel fra Story 3.1), slik at uverifiserte kildeutdrag markeres/håndteres nøyaktig slik akseptansekriteriene i Story 3.2 krever.
>    - Skriv enhetstester først (TDD) i `tests/server/` (og `tests/shared/` ved behov) som dekker gyldige forslag, manglende/ugyldige felt, verifiserte kildeutdrag (inkl. linjeskift/whitespace/NFC) og kildeutdrag som ikke finnes i dokumentteksten.
> 3. Kjør `npm test`, `npm run typecheck` og `npm run build` og bekreft at alt er grønt.
>
> Stopp før du pusher eller oppretter PR, og gi meg en kort oppsummering av hva som er bygget og testresultatene.

Prompt 2 (2026-12-01 kl. 14:55, etter at implementeringen var ferdig):

> Jeg godkjenner specen, de tre presiseringene (ugyldig felt beholder verdien, rensTekst på merknader, løpenummer som id) og implementasjonen av Story 3.2.
>
> Gjør følgende nå:
> 1. Kjør `git fetch` og sjekk om PR #8 (`feat/3-1-demo-modus`) allerede er merget til `origin/main`:
>    - **Hvis PR #8 er merget:** merge `origin/main` inn i `feat/3-2-aktivitetsforslag-og-kildeutdrag`, kjør `npm test` og `npm run typecheck`, push og opprett PR mot `main`.
>    - **Hvis PR #8 fortsatt er åpen:** push `feat/3-2-aktivitetsforslag-og-kildeutdrag` og opprett PR med `--base feat/3-1-demo-modus` (slik at diffen kun viser Story 3.2 og automatisk flyttes til `main` når PR #8 merges).
> 2. Nevn i PR-beskrivelsen:
>    - At Story 3.2 er bygget med TDD (281 grønne tester, `typecheck` og `build` OK), inkludert strukturkontroll, feltstatus via `valider()` og verifisering av kildeutdrag mot `sammenligningsnokkel`.
>    - De tre presiseringene fra specen, og at den ene `todo`-testen på ekte demo-svar lukkes sammen med `manifest.json` når Lars sine testdokumenter er merget.
>    - At KI-loggen for Story 3.2 venter på kontroll (`Kontrollert av: ...`) fra Sebastian eller Lars.
>
> Gi meg lenken til PR-en når den er opprettet!

Promptene ble skrevet av Elias Wahlquist Sønsteng (brukernavn «Geiten» i Claude-prosjektet) og videreformidlet til Claude Code på Macen av prosjektets koordinator-Claude. Koordinatorens egne overleveringstekster er ikke gjengitt her.

## Hva KI leverte

- Spec etter BMAD-malen (`_bmad-output/implementation-artifacts/spec-3-2-…md`) med I/O-matrise for alle eksemplene i akseptansekriteriene.
- `shared/api.ts`: zod-skjemaene `Feltstatus`, `Forslagsfelt`, `Kildeutdrag` og `Aktivitetsforslag`. `shared/feilkoder.ts`: `ANALYSIS_FAILED` (navn fra spinen).
- `server/core/forslag.ts`: `AnalysisFailedError`, `strukturkontroll`, `behandleForslag` (bruker `valider()`), `verifiserKildeutdrag` (delstreng etter `sammenligningsnokkel`), `behandleSvar` og `lagAktivitetsforslag` (samme rensede tekst til leverandøren og til verifiseringen).
- Tester: `tests/shared/api.test.ts` (utvidet), `tests/server/forslag.test.ts` og `tests/server/forslag-kjede.test.ts` (falsk leverandør, demo-adapter med kontrolltekst, og én test per oppføring i det ekte manifestet).

## Hva vi endret og hvorfor

- Valg som ikke står eksplisitt i storyen, og som KI tok og dokumenterte i specen: felt med *manglende* får alltid tom verdi, *ugyldig* beholder verdien slik at brukeren ser hva som må rettes, bare merknader renses (som for manuelle aktiviteter), og `id` er løpenummer 1, 2, … Et kildeutdrag forkastes når sammenligningsnøkkelen er tom, ellers ville tomt utdrag alltid blitt «verifisert».
- KI skrev én test feil (et utdrag som bare avvek i linjeskift var forventet *ikke verifisert*); rettet til *verifisert* etter matrisen før implementeringen.
- Review med tre uavhengige reviewere ga 15 funn. Fire ble rettet: emoji-test på 5 000-grensen, usynlige tegn i testene skrevet som escapes, `it.todo` når manifestet er tomt, og tydelig feil for ukjent filformat i testen. To ble utsatt til `deferred-work.md` (størrelsesgrenser for ubetrodd svar, feltstatus for ekte demo-svar). Resten ble avvist med begrunnelse i specens triagelogg, blant annet at oversettelsen til HTTP-feil hører til Story 3.3a.

## Testing

- TDD: `api.test.ts` og `forslag.test.ts` var røde før koden fantes (manglende skjema og modul). `lagAktivitetsforslag` ble skrevet sammen med kjernen, så kjedetesten ble kontrollert med mutasjon: verifisering mot tom tekst ga 2 røde tester, deretter tilbakestilt.
- Etter review (Node 24.22.3, macOS): `npm test` 21 filer, 281 grønne og 1 todo; `npm run typecheck` uten feil; `npm run build` ok.
- Ikke testet: feltstatus og kildeutdrag for ekte demo-svar, fordi Lars' testdokumenter ikke er i manifestet ennå. Ingen manuelle kriterier i denne storyen (ingen UI).

## Kontroll og avvik

`bmad-build` sin sjekkpunkt-godkjenning av specen ble tolket som gitt gjennom promptens eksplisitte beskjed om å implementere. Specen bør leses i PR-reviewen, og `bmad-code-review` kjøres i fersk økt, helst av et annet gruppemedlem.

## Godkjenning av spec (sjekkpunkt)

Tilføyd 2026-12-02 etter code review av PR #9, ut fra trådhistorikken i Claude-prosjektet, specen og commitene. Ingen godkjenning er konstruert i ettertid.

- 2026-12-01 kl. 14:44: Prompt 1 ba om `bmad-build` for Story 3.2 og om å stoppe før push og PR. Den ba ikke eksplisitt om å stoppe etter specen.
- Ca. kl. 14:47: Specen ble skrevet (route `dispatch`). Agenten stoppet ikke ved CHECKPOINT 1 og implementerte i samme økt. Agenten opplyste selv om tolkningen (avsnittet over og svaret kl. 14:54).
- Kl. 14:54: Oppsummering til Elias med ferdig implementasjon.
- Kl. 14:55: Elias godkjente specen, de tre presiseringene og implementasjonen skriftlig (prompt 2), altså etter implementeringen.
- Elias' vurdering (2026-12-02): Arbeidet er gjennomført av ham og godkjent av Lars, og han ser det ikke som et prosessavvik.
- Code review fra Lars Tellef Risøy (PR #9, 2026-12-01): «Request changes». Om forløpet skal regnes som prosessavvik etter gruppens regler, avklares mellom Elias og Lars.

## Tillegg 2026-12-05: beslutning om CHECKPOINT 1 (Lars Tellef Risøy)

- Lars Tellef Risøy kan ikke bekrefte Elias' opplysning fra 2026-12-02 om at arbeidet var godkjent av Lars, ettersom han ikke husker det konkrete godkjenningsforløpet.
- Beslutning, på bakgrunn av den dokumenterte tidslinjen: Manglende gjennomføring av CHECKPOINT 1 i `bmad-build` før implementering føres som prosessavvik for Story 3.1, 3.2 og 3.3a.
- Avviket håndteres gjennom dokumentasjon, etterfølgende menneskelig kontroll og korrigering av arbeidsprosessen fremover. Det stilles ikke krav om ny implementering.
- Elias' vurdering over står uendret. Ingen tidligere godkjenning er lagt til i ettertid.
