# Selvstendig implementeringsøkt: Story 1.3 og 1.5 del B

## 2026-12-03 kl. 00:48 — Lars Tellef Risøy

### Oppgave
Få mest mulig reell implementering gjennomført mens Lars var borte, innenfor vedtatte krav og obligatoriske godkjenningspunkter. Lars overtok Story 1.3 og avgjorde underveis de sju åpne spørsmålene i den.

### Plan
- Avgrenset omprioritering av sprintplanen.
- Story 1.3, deretter 1.5 del B, etter `bmad-build` med test først og review i tre lag.
- Neste stories fram til spesifikasjonsgodkjenningen (CHECKPOINT 1).

### Resultat
- `planning/sprint-reprioritering` (`d9520cf`), pushet, utkast til PR #12.
- `feat/1-5-opprette-aktivitet`: `main` merget inn og pushet (`5d3fb09`); review av del A.
- Story 1.3 implementert på `feat/1-3-arshjul` (`2a56c67`): 319 tester, typecheck og build grønne. Sprintstatus `review`.
- Story 1.5 del B implementert på `feat/1-5-opprette-aktivitet` (`3f708ba`, 1.3 merget inn): 616 tester, typecheck og build grønne. Sprintstatus `review`. De fire mutasjonene fra reviewen ga feilende tester.
- Spesifikasjonsutkast: 1.6 (`ceeb9bf`) og 2.1 (`fe0e1b0`), status `draft`.
- Manuelle kontroller er ikke gjort. Prøver i headless Edge ble gjort av underagenter og er ikke verifisert av hovedøkten.
- Tre utkastagenter og ett reviewlag stoppet på bruksgrensen.
- Story 3.7a, testdokumentene og PR #8–#10 er ikke rørt.
- Lukkede punkter: eierskap til 3.7a (Lars beholder), antakelsene mot 1.3, «Lagre likevel» etter *uavklart*, og implementeringen av 1.5 del B.
- Oppfølging samme dag kl. 07:45: Lars aksepterte 1.5 del B oppå umerget 1.3 som prosessavvik; 1.3 merges før 1.5. Testantallet i 1.5-spesifikasjonen rettet til 616 (`89e3e8a`). Samlet avviksliste i utkastene til 1.6 (`34906af`) og 2.1 (`17c8ac7`).
- KI-loggutkastet bygget på nytt med alle brukerprompter (8) og underagentprompter (18) uten kutt, og med push- og godkjenningsstatus. Ikke godkjent.
- Pushet i økten: `planning/sprint-reprioritering` (`d9520cf`, 2.12 kl. 21:55, PR #12 som utkast) og `feat/1-5-opprette-aktivitet` (`5d3fb09`, kl. 21:56), etter arbeidsoppdraget, ikke godkjent enkeltvis. Ingen push etter det. Ingen tester kjørt i oppfølgingen.

### Åpne punkter
- Godkjenne KI-loggen for økten (utkast: `C:/IBE160 - Programmering med KI/ki-logg-utkast/2026-12-02-selvstendig-implementeringsokt.md`); deretter kan den lagres i `docs/ki-logg/`.
- Lese oppgavene tilføyd før del B i 1.5-spesifikasjonen og den nye egenskapen `startHenting`; ikke omfattet av godkjenningen av prosessavviket.
- Godkjenne spesifikasjonen for Story 1.6 (`feat/1-6-feltvalidering`, `34906af`) før implementering, inkludert avvikene i spesifikasjonens avviksliste.
- Godkjenne spesifikasjonen for Story 2.1 (`feat/2-1-manedsvisning`, `17c8ac7`) før implementering, inkludert avvikene i spesifikasjonens avviksliste.
- Implementering av 1.6 eller 2.1 før 1.3 og 1.5 er merget krever egen godkjenning av ny stabling.
- Story 1.4 har epic-kontekst, men ingen spesifikasjon.
- Manuelle kontroller for 1.3 (listen under «Verification» i spesifikasjonen): Edge og Chrome ved 1920 × 1080 og 125 %, fokusring, tastatur, gråtoner, Narrator, projektor, skadet planfil og stoppet server, NFR-6.
- Manuelle kontroller for 1.5 (listen under «Verification» i spesifikasjonen): tastatur, fokus i modal og datovelger, lagringsfeil, sperrede felt, bakgrunnen, Narrator.
- `bmad-code-review` i fersk økt for 1.3 og 1.5, deretter PR (1.5 stablet på 1.3) med et annet gruppemedlem som reviewer.
- Avgjøre avviste reviewfunn i 1.5: smalt vindu der planen kan vises uten en nylig lagret aktivitet; uriktig «lagret» ved lik aktivitet fra annen fane; intet duplikatvarsel når nytt forsøk lykkes etter ukjent utfall; lukking ved ukjent utfall etterlater intet spor; 413 viser bare «Prøv igjen»; årstall som 0026 godtas.
- Hjulet ruller ved 125 % skalering (1536 × 750) på grunn av nedre grense 720 px, og med meldingsstripen vist ruller vindu lavere enn om lag 923 px; vurderes i manuell kontroll.
- Sebastian: informeres om grensesnittene mellom 1.3 og 1.5 og godkjenner [FORELØPIG] mikrotekst i 1.3 og 1.5 del B.
- `bmad-correct-course`: `DESIGN.md` («Mar») og `epics.md` åpent punkt 9 (piltaster desember–januar); se `deferred-work.md`.
- Elias: lagringen godtar planfiler med ugyldige eller omvendte datoer (`deferred-work.md`).
- PR #12 (omprioriteringen) er utkast og venter på review.
