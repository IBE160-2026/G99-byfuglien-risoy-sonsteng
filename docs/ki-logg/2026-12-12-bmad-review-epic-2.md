# 2026-12-12 — BMAD-review av Story 2.1–2.4 og 2.6

- **Deltakere:** Underagent (Claude Code) på oppdrag fra Lars Tellef Risøy
- **KI-verktøy:** Claude Code, Claude Sonnet 5.5, skill `bmad-code-review` (statisk, én agent)
- **Kontrollert av:** Lars Tellef Risøy, 13.12.2026 (godkjent etter presisering av testavsnittet og kontroll av baseline-commit `adf6149`). Registrert av Claude Code etter Lars' uttrykkelige instruks; uavhengig PR-godkjenning av annet gruppemedlem gjelder separat.

## Oppgave

Formell BMAD-ferdigstilling av Story 2.1, 2.2, 2.3, 2.4 og 2.6 med `bmad-code-review` i fersk kontekst, uten å endre appkode.

## Prompt (ordrett)

Merk: dette er oppdragsteksten som underagenten fikk fra hovedagenten, ikke Lars' egen melding.

> Formell BMAD-ferdigstilling av Story 2.1–2.4 og 2.6 med bmad-code-review i fersk kontekst, gjenbruk eksisterende bevis, ikke endre kode, ikke sett done uten oppfylte kvalitetsporter.

## Hva KI leverte

Statisk enkeltagent-gjennomgang av `main` (`adf6149`) mot spesifikasjonene og `epics.md`, gjenbruk av tidligere review-funn og manuelle kontroller (`manuell-kontroll-pr27-29-2x.md`). Ikke firelags-review og ikke uavhengig menneskelig review. Berørte filer: de fem `spec-2-*`-filene (nytt avsnitt «Review Findings (bmad-code-review 2026-12-12 …)» og `status`) og `sprint-status.yaml`.

Status før -> etter: 2.1 review -> review (åpen decision om `em`-bredder); 2.2 in-progress -> review; 2.3 in-progress -> review (beslutningene er avgjort av Lars 2026-12-08); 2.4 review -> review; 2.6 review -> review (åpent Chrome-fokusavvik). Ingen story satt til `done`: DoD krever også godkjent PR fra annet gruppemedlem og kontrollert KI-logg. `docs/tilgjengelighet/sjekkliste-kjerneflyt.md` finnes ikke på `main`.

## Hva vi endret og hvorfor

Ingen appkode endret (funksjonsfrys). Decision-needed er listet, ikke avgjort.

## Testing

`npm ci` og `npm run typecheck` grønne. `npm test`: første kjøring 8 feilede av 2301 (ikke analysert; belastning er en sannsynlig, ikke bekreftet, årsak), andre kjøring 2520 grønne (95 filer). `npm run build` ble ikke kjørt i denne økten (kjørt senere, se tillegget). Ingen manuelle kontroller utført. Referert baseline `adf6149` er kontrollert 13.12: det er merge av PR #68 og toppen av `main` da gjennomgangen ble gjort (fortsatt toppen 13.12), og branchen er laget fra den.

## Kontroll og avvik

Ikke kontrollert av gruppemedlem.

## Tillegg 12.12.2026 (oppfølging)

- `npm run build` er kjørt (grønn). `npm test` ble kjørt to ganger til: én fullt grønn (95 filer, 2 520 tester) og én med én feilet test, `tests/client/App.test.tsx › F1: kalenderår › når og viser 1999 og 2100`, som feilet på standard testtidsgrense (5 045 ms). De åtte feilene fra første kjøring er ikke identifisert enkeltvis; belastning er en sannsynlig, ikke bekreftet, årsak. Ingen kodeendring gjort (funksjonsfrys).
- Dokumentasjonsfunnene for 2.2, 2.4 og 2.6 er avklart i spec-filene (`132874d`).

## Tillegg 13.12.2026: beslutninger og resultater fra denne økten

Ordrette meldinger fra Lars 13.12.2026 (lokal samtalehistorikk; tidspunkt ikke hentet):

> Fortsett selvstendig under eksisterende gjennomføringsmandat. Jeg ønsker nå at du kommer så langt som mulig før neste samlede menneskelige kontroll.
>
> Jeg autoriserer følgende:
>
> - Elias' tidligere godkjenning av #62 kan legges til grunn dersom dokumentasjonsendringene ikke inneholder nye faglige beslutninger og kvalitetsportene tillater det.
> - #62 skal squash-merges når KI-loggen er godkjent. Kontroller først at de utilsiktet committede rådatafilene ikke inneholder sensitiv informasjon, og at nødvendige testbevis er bevart.
> - Bruk eksplisitte filstier ved staging fremfor git add -A.
>
> Fortsett deretter med alt tilgjengelig arbeid, særlig:
>
> - Undersøk de åtte testfeilene fra Epic 2 og gjennomfør manglende obligatorisk build.
> - Følg opp dokumentasjonsfunnene for 2.2 og 2.4.
> - Avklar om K6/F5-09 dekker funnet for 2.6, og om Safari S-04 er obligatorisk.
> [...]

> Jeg beslutter følgende:
>
> - Elias' tidligere godkjenning av #62 legges til grunn.
> - Håndteringen av rådatafilene og squash-merge av #62 godkjennes.
> - Jeg godkjenner 1.3 som done forutsatt verifiserte akseptansekriterier, oppfylte kvalitetsporter og Elias' bekreftelse.
> - Jeg anbefaler at em-breddene i 2.1 beholdes som dokumentert avvik. Sebastian tar beslutningen.
> - K6/F5-09 godkjennes som testbevis for 2.6 dersom de dekker nøyaktig samme scenario.
> - Ustabile testkjøringer dokumenteres uten kodeendring. Belastning skal omtales som sannsynlig, ikke bekreftet årsak.
> - Min tidligere vurdering av restrisikoene i #67 opprettholdes.
> - Safari S-04 kan stå som dokumentert begrensning dersom gjeldende krav og testplan tillater det.
>
> Rett de tre brutte dokumentasjonslenkene dersom riktige mål kan identifiseres. Ikke konstruer manglende dokumentasjon.
>
> Vis deretter alle fem KI-loggene samlet og i sin helhet, inkludert ordrette prompter. Ikke henvis til tidligere visninger. Oppdater loggene med relevante faktiske beslutninger og resultater fra denne økten.
>
> Jeg skal gjennomføre én samlet menneskelig kontroll og godkjenning, slik at du deretter kan ferdigstille flest mulig PR-er uten nye stopp.
>
> Eksisterende gjennomføringsmandat og funksjonsfrys gjelder fortsatt.

- **Tester (rettet formulering):** i kjøringene 13.12 var `npm run build` grønn; `npm test` var én gang fullt grønn (95 filer, 2 520 tester) og én gang feilet testen `App.test.tsx › F1: kalenderår › når og viser 1999 og 2100` på 5-sekundersgrensen (5 045 ms). Belastning er en **sannsynlig** årsak, ikke en bekreftet. De åtte feilene i første kjøring ble ikke identifisert enkeltvis. Dokumentert uten kodeendring, som Lars bestemte.
- **2.1:** Lars anbefaler at de faste `em`-breddene i `Manedsnavigasjon.css` beholdes som dokumentert avvik; **Sebastian tar beslutningen** (ikke tatt).
- **2.2 og 2.4:** dokumentasjonsfunnene er avklart i spec-filene (`132874d`): `epics.md` 2.2 har den rettede ordlyden fra sprint change proposal 08.12; «Kjent avvik 2» er definert i `manuell-kontroll-pr27-29-2x.md`.
- **2.6:** sammenligning av scenariene. Åpent avvik i 2.6: ingen synlig fokusring på månedsoverskriften etter sletting med tastatur, Chrome. K6 i sjekklisten (#31): «fokusring på månedsoverskriften etter sletting med tastatur», Chrome, bestått, F5-09 (Lars, Chrome 159.0.8154.58, 11.12). Scenariet er det samme (Chrome, tastatur, sletting fra rutenettet, månedsoverskriften). K6 er ikke kontrollert av andre enn Lars, og sjekklisten er ikke på `main` før #31 merges. Lars' vilkår («nøyaktig samme scenario») ser dermed oppfylt ut; han må bekrefte.
- **Safari S-04:** dokumentert begrensning, jf. #31 og #71. NFR-8 krever en stikkprøve; den er Elias' (#71).
- Ingen story satt til `done`.
