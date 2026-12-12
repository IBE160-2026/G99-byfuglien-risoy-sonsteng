# NFR-6: automatiserte formelle målinger 2026-12-11 (resultat til menneskelig kontroll)

**Status 2026-12-12: resultatet er kontrollert og godkjent av Lars (12.12.2026), inkludert de dokumenterte begrensningene; Elias har godkjent #62.** Målingene er kjørt og føres uendret fra verktøyets utdata. Alle 30 målinger er under 1 000 ms (høyeste 88,6 ms). Resultatet er ført i `docs/tilgjengelighet/sjekkliste-kjerneflyt.md` avsnitt 9 (PR #31). Metoden er testplan §3.2 (automatisert måling, vedtatt av Lars 2026-12-10/11); kjøring etter `scripts/nfr6/README.md`. Kjørt av KI-agent (Claude Code) etter Lars' ordre 2026-12-11. Story 4.2 (#66) endrer bare `analyser.ts` og tester, ikke `App.tsx`, så målingene gjelder fortsatt og gjentas ikke.

## Testmiljø

- Dato og tid: 2026-12-11, Edge kl. 14:04:33 UTC, Chrome kl. 14:05:20 UTC
- Kjørt av: Claude Code (KI-agent) på Lars' PC; menneskelig kontroll gjenstår
- PC: Microsoft Surface Book 2, Intel Core i7-8650U 1,9 GHz (8 logiske kjerner), 8 GB minne, Windows 11 Pro 10.0.26300; på nettstrøm (batteristatus: lader)
- Skjerm: fysisk 3000 × 2000; nettleservinduet og viewport er satt av verktøyet til 1920 × 1080 (headed). Dette avviker fra kjøreinstruksens «skjerm 1920 × 1080» ved at skjermen er større; viewport er likevel 1920 × 1080.
- Nettlesere: Edge 158.0.4370.61 og Chrome 159.0.8154.58
- Node: v24.19.0; commit: `daad55e` (main etter merge av #52); startmåte: verktøyets egen start av appen (`npm run build`, demo-modus, port 3101)
- Testdata: `docs/testplan/planfiler/FIKTIV-nfr6-300-aktiviteter.json`, 300 fiktive aktiviteter
- Struping: ingen. Andre programmer: Claude Code og vanlige bakgrunnsprosesser var åpne; ingen andre målinger eller appinstanser kjørte samtidig. Ikke kontrollert utover det.

## Høyeste verdi per navigasjonstype (ms)

| Type | Edge | Chrome | Krav |
|---|---|---|---|
| N1 | 65.6 | 50.2 | under 1 000 |
| N2 | 75.5 | 88.6 | under 1 000 |
| N3 | 70.8 | 59.3 | under 1 000 |
| N4 | 45.5 | 37.5 | under 1 000 |
| N5 | 69.9 | 73.9 | under 1 000 |

Verktøyet melder `alleUnder1s`: Edge True, Chrome True. Alle 30 målinger er ført; ingen er forkastet eller kjørt om.

## Alle 30 målinger

`ms` er verktøyets tid (klikkets Event Timing-tidsstempel til slutten av første presenterte ramme etter siste DOM-endring, når sluttbetingelsen er oppfylt). `Event Timing` er nettleserens egen måling for klikket, oppgitt som sammenligning.

| Nettleser | Spor | Type | Hva som ble gjort | ms | Event Timing (ms) |
|---|---|---|---|---|---|
| Edge | 01-N1.json | N1 | Neste kalenderår → 2027 | 65.6 | 65.87 |
| Edge | 02-N1.json | N1 | Neste kalenderår → 2028 | 42 | 42.208 |
| Edge | 03-N1.json | N1 | Forrige kalenderår → 2027 | 41 | 41.263 |
| Edge | 04-N2.json | N2 | årsvisning 2026 → mars 2026 | 75.5 | 192.626 |
| Edge | 05-N3.json | N3 | mars 2026 → årsvisning | 70.8 | 71.175 |
| Edge | 06-N2.json | N2 | årsvisning 2026 → juni 2026 | 74 | 74.301 |
| Edge | 07-N3.json | N3 | juni 2026 → årsvisning | 54.8 | 55.183 |
| Edge | 08-N2.json | N2 | årsvisning 2026 → desember 2026 | 42 | 42.189 |
| Edge | 09-N3.json | N3 | desember 2026 → årsvisning | 40.5 | 40.962 |
| Edge | 10-N4.json | N4 | neste måned → Januar 2027 | 45.5 | 46.78 |
| Edge | 11-N4.json | N4 | forrige måned → Desember 2026 | 40.8 | 41.086 |
| Edge | 12-N4.json | N4 | forrige måned → November 2026 | 41.2 | 41.575 |
| Edge | 13-N5.json | N5 | åpne «FIKTIV øvelse 202 [Ø]» | 69.9 | 70.156 |
| Edge | 14-N5.json | N5 | åpne «FIKTIV materiellkontroll 203 [L]» | 40 | 40.284 |
| Edge | 15-N5.json | N5 | åpne «FIKTIV øvelse 204 [Ø]» | 42.9 | 43.124 |
| Chrome | 01-N1.json | N1 | Neste kalenderår → 2027 | 50.2 | 50.385 |
| Chrome | 02-N1.json | N1 | Neste kalenderår → 2028 | 39.3 | 39.644 |
| Chrome | 03-N1.json | N1 | Forrige kalenderår → 2027 | 46.2 | 46.77 |
| Chrome | 04-N2.json | N2 | årsvisning 2026 → mars 2026 | 88.6 | 88.783 |
| Chrome | 05-N3.json | N3 | mars 2026 → årsvisning | 59.3 | 59.464 |
| Chrome | 06-N2.json | N2 | årsvisning 2026 → juni 2026 | 58.9 | 59.166 |
| Chrome | 07-N3.json | N3 | juni 2026 → årsvisning | 41.6 | 41.802 |
| Chrome | 08-N2.json | N2 | årsvisning 2026 → desember 2026 | 26.2 | 26.408 |
| Chrome | 09-N3.json | N3 | desember 2026 → årsvisning | 53.8 | 54.923 |
| Chrome | 10-N4.json | N4 | neste måned → Januar 2027 | 25.8 | 26.011 |
| Chrome | 11-N4.json | N4 | forrige måned → Desember 2026 | 37.5 | 37.691 |
| Chrome | 12-N4.json | N4 | forrige måned → November 2026 | 26.3 | 26.548 |
| Chrome | 13-N5.json | N5 | åpne «FIKTIV øvelse 202 [Ø]» | 73.9 | 74.167 |
| Chrome | 14-N5.json | N5 | åpne «FIKTIV materiellkontroll 203 [L]» | 46.8 | 47.431 |
| Chrome | 15-N5.json | N5 | åpne «FIKTIV øvelse 204 [Ø]» | 40.6 | 41.168 |

## Skjermoppløsning mot viewport (avvik fra kjøreinstruksen)

- **Fysisk skjerm:** 3000 × 2000 piksler (Surface Book 2; Windows-skalering senere lest ut fra maskinen 11.12: 200 %, DPI 192, tilsvarer 1500 × 1000 logiske piksler; verktøyets viewport er uavhengig av dette).
- **Måleverktøyet** åpner nettleseren med vindu 1920 × 1080 og en Playwright-kontekst med viewport 1920 × 1080 CSS-piksler (`maal-spor.mjs`, linje 38–39). Appen rendres altså med samme layout som på en 1920 × 1080-skjerm, men på en fysisk skjerm med flere piksler. Verktøyet setter ikke `deviceScaleFactor` (Playwrights standard er 1), så rendringen er ikke skalert opp til skjermens fysiske oppløsning.
- **Konsekvens:** kjøreinstruksens krav om en skjerm på 1920 × 1080 er ikke oppfylt som fysisk skjerm; viewporten er det. Om forskjellen påvirker rammetiden er ikke målt. Det er et avvik som Lars vurderer.

## Påvirker endringene i Story 4.2 resultatenes gyldighet?

Vurdering (KI, ikke en måling): Målingene N1–N5 dekker bytte av år, zoom mellom år og måned, månedsnavigasjon og åpning av en aktivitet. Ingen av dem går via opplasting eller analyse. Den gjenstående 4.2-endringen er å bruke `ANALYSIS_CLIENT_WAIT_MS` (130 s) i `analyserDokument` (`client/src/analyse/analyser.ts`) med samme frist-mønster som `medFrist.ts`, og å vise `ANALYSIS_TIMEOUT` i F6. Det berører analysekallet og F6, ikke årsvisning, månedsvisning eller aktivitetsdetaljer. Gyldigheten er derfor ikke svekket med mindre endringen også berører delt tilstand i `App.tsx` som årsvisning og månedsvisning leser. Det kan avgjøres når Elias' PR foreligger: rører diffen bare `analyser.ts`, F6-komponentene og tester, gjelder målingene fortsatt, og de gjentas ikke. Rører den `App.tsx`-tilstand som gjelder visningene, er en ny kjøring av de 30 målingene (ca. 3 minutter) begrunnet.

## Hva Lars måtte kontrollere (utført 12.12.2026)

1. At de 30 radene over er fullstendig ført (15 per nettleser; N1 = 3, N2 = 3, N3 = 3, N4 = 3, N5 = 3).
2. At høyeste verdi per type er under 1 000 ms i begge nettlesere (høyeste: 88,6 ms, Chrome N2).
3. Avviket mellom fysisk skjerm og viewport (over) og at de øvrige begrensningene er akseptert.
4. Deretter føres resultatet i `docs/tilgjengelighet/sjekkliste-kjerneflyt.md` avsnitt 9 av et menneske.

## Begrensninger som resultatvurderingen skal nevne (testplan §3.2)

- «+N flere» i N2 og N4 verifiserer bare at overflyt finnes; fullt aktivitetsinnhold dekkes av funksjonstestene.
- Sluttbetingelsene kontrollerer DOM-innhold, ikke at pikslene er tegnet; samsvar i rammetid er ikke bevis på ferdig tegnet UI.
- De automatiserte kjøringene har ikke gjenskapt den høye input delay som ble observert i manuelle første handlinger (Edge N1 248 ms; Chrome N2 224 ms samlet interaksjonstid). Første måling etter sidelasting er ført (spor 01).
- Én maskin (Surface Book 2), Edge 158 og Chrome 159.
- Dette er ikke en menneskelig vurdering; Lars vurderer at funnene er reelle før resultatet føres i sjekklisten.

## Rådata

Sporfilene (30 stk., ca. 9 MB) og verktøyets utdata er bevart utenfor repoet: `C:\IBE160 - Programmering med KI\nfr6-formell-2026-12-11\` (`nfr6-spor-edge`, `nfr6-spor-chrome`, `nfr6-edge.log`, `nfr6-chrome.log`). Verktøyets sammendrag (`oppsummering-msedge.json`, `oppsummering-chrome.json`) er lagt i `docs/testplan/nfr6-maling-2026-12-11/`.
