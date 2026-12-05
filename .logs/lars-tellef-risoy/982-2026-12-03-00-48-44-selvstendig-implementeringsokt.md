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

- Lars besluttet 3.12: restrisikoene ved ukjent utfall og rulling (foreløpig) akseptert; `startHenting` og samordningen 1.3/1.5 godkjent; spesifikasjon 1.6 godkjent (`ready-for-dev`); 2.1 støttet, men venter på arkitekturavklaring med Elias; stabling av 1.6 og 2.1 godkjent. Arbeidsrekkefølge: KI-logg, PR 1.3, PR 1.5 stablet, manuelle kontroller og `bmad-code-review`, 1.6, spesifikasjon 1.4, 2.1.

- 3.12: Lars godkjente KI-loggen, aksepterte nattens push og godkjente rettelsesoppgavene fra review av 1.5 del A. Loggen lagret på 1.3-branchen (`56c0dad`) og merget inn i 1.5 (`ebcda43`); godkjenningen notert i 1.5-spesifikasjonen (`af5e723`).
- Verifisert før push: 319 (1.3) og 616 (1.5) tester, typecheck og build grønne.
- Pushet og opprettet utkast til PR #13 (1.3 mot `main`) og PR #14 (1.5 mot `feat/1-3-arshjul`). CI grønn på Node 24 og 26 for begge. Ingenting merget.
- Neste: `bmad-code-review` i fersk kontekst for #13, deretter #14.

- 3.12, `bmad-code-review` av PR #13 og #14: fire reviewlag per PR. Første forsøk stoppet på bruksgrensen uten resultater; alle ble gjenopptatt ett om gangen. Triagen er gjort i samme økt som implementerte, ikke i fersk økt.
- PR #13: ingen feil i produksjonskoden; testrettelser (`b96af69`), 320 tester grønne.
- PR #14: ett alvorlig funn – hele appen ble blank i smale vinduer med lagringsmeldingen vist (React-feil #185, gjenskapt i Edge). Rettet i `4182eb0` etter merge av 1.3 (`7976c59`); 620 tester, typecheck og build grønne; nettlesersveip av 1152 størrelser uten feil.
- Agentutførte nettleserkontroller i Edge 158 er ført i begge spesifikasjonene. Rettelsene er ikke pushet; de venter på godkjent KI-logg.

- 3.12: Lars godkjente KI-loggen, rettelsene og triagen, og aksepterte triage i samme kontekst. Loggen lagret på 1.3 (`dcdfc13`) og merget inn i 1.5 (`fbc45e3`). Språkkonvensjonen ført til neste `bmad-correct-course`. Deretter push, ny CI, PR-ene ut av utkast og review fra Sebastian (#13 før #14).

- 3.12: pushet `dcdfc13` (1.3) og `6645425` (1.5); CI grønn på Node 24 og 26. PR #13 og #14 tatt ut av utkast, Sebastian bedt om review (#13 først). `feat/1-6-feltvalidering` oppdatert fra 1.5, 620 tester, typecheck og build grønne; klar for `bmad-build`. Ingenting merget til `main`.

- 3.12 ettermiddag, `bmad-build` for Story 1.6 på `feat/1-6-feltvalidering` (utgangspunkt `24d8ba3`): implementert av underagent med test først, review i tre lag (Blind Hunter, Edge Case Hunter, Verification Gap). Rettet etter review: holdt Enter kunne lagre uten bevisst trykk, museklikk på etikett/melding/teller talte som forlatt felt, svake og manglende tester. To funn utsatt (`deferred-work.md`), resten forkastet med begrunnelse i spesifikasjonens «Review Triage Log».
- Verifisert: 742 tester (utgangspunkt 620), typecheck og build grønne; begge atferdsfeilene gjenskapt før og kontrollert etter rettelsen i hodeløs Edge. Lokal commit `45d72ea`, sprintstatus `review`. Ikke pushet.
- Lukket punkt: `tellTegn`-tilpasningen før 1.6 (verifisert i `shared/tekst.ts`, PR #7).
- 3.12: Lars godkjente implementeringen og rettelsene for 1.6 og aksepterte de tekniske valgene og de avviste funnene. Status kontrollert: spesifikasjon `done` (bmad-build fullført), sprintstatus `review`. Full KI-logg lagt fram for endelig godkjenning; push og stablet PR deretter, så Story 1.4.

### Åpne punkter
- Chrome kunne ikke kontrolleres: installert versjon (83) starter ikke; oppdater Chrome før de manuelle kontrollene.
- Filnavn og identifikatorer på norsk mot spinens språkregel; avklares med `bmad-correct-course`.
- Lese oppgavene tilføyd før del B i 1.5-spesifikasjonen og den nye egenskapen `startHenting`; ikke omfattet av godkjenningen av prosessavviket.
- Story 1.4 har epic-kontekst, men ingen spesifikasjon.
- Manuelle kontroller for 1.3 (listen under «Verification» i spesifikasjonen): Edge og Chrome ved 1920 × 1080 og 125 %, fokusring, tastatur, gråtoner, Narrator, projektor, skadet planfil og stoppet server, NFR-6.
- Manuelle kontroller for 1.5 (listen under «Verification» i spesifikasjonen): tastatur, fokus i modal og datovelger, lagringsfeil, sperrede felt, bakgrunnen, Narrator.
- `bmad-code-review` i fersk økt for 1.3 og 1.5, deretter PR (1.5 stablet på 1.3) med et annet gruppemedlem som reviewer.
- Hjulet ruller ved 125 % skalering (1536 × 750) på grunn av nedre grense 720 px, og med meldingsstripen vist ruller vindu lavere enn om lag 923 px; vurderes i manuell kontroll.
- Sebastian: informeres om grensesnittene mellom 1.3 og 1.5 og godkjenner [FORELØPIG] mikrotekst i 1.3 og 1.5 del B.
- `bmad-correct-course`: `DESIGN.md` («Mar») og `epics.md` åpent punkt 9 (piltaster desember–januar); se `deferred-work.md`.
- Elias: lagringen godtar planfiler med ugyldige eller omvendte datoer (`deferred-work.md`).
- PR #12 (omprioriteringen) er utkast og venter på review.
- Avklare med Elias at 2.1 regner ISO-uker med heltall i stedet for `date-fns`, før implementering.
- Manuelle kontroller for 1.6 (listen under «Verification» i spesifikasjonen): tastatur og mus i Edge og Chrome, også kategorilistens egen liste med mus, gråtoner og Narrator.
- KI-loggen for 1.6 skal godkjennes; push og PR for `feat/1-6-feltvalidering` venter på klarsignal, og 1.6 merges etter 1.3 og 1.5.
- `bmad-code-review` av 1.6 i fersk økt, helst av et annet gruppemedlem.
- Sebastian: godkjenne [FORELØPIG] mikrotekst i 1.6 (listen under «Design Notes»).
- `bmad-correct-course`: de fire godkjente avvikene i 1.6-spesifikasjonen mot `epics.md` og UX.
- Utsatt fra review av 1.6: utfall avklart bak «Forkaste endringene?» (prøves i Narrator) og omlasting/lukket fane uten spørsmål.
- Observert ustabilitet i `NyAktivitetModal.test.tsx` (to GET-kall der ett var ventet, sett én gang 3.12, ikke gjenskapt); årsak ikke fastslått.
