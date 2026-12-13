# 2026-12-09–11 — NFR-6: automatisk analyse av Performance-spor (#52) og metodekalibrering

*Samlet logg for #52. Del 1 er gjenbrukt fra parallellcontextens utkast (`parallellarbeid-2026-12-09\2026-12-09-nfr6-sporanalyse.md`, uendret i sak); del 2 og tillegget er lagt til av denne contexten. Kontrollert av Lars Tellef Risøy 11.12.2026 (faglig innhold godkjent med avgrensede rettelser, innarbeidet). Metodekalibreringen og den tekniske verifikasjonen (tørrkjøring) er gjennomført; formell NFR-6-verifikasjon er ikke gjennomført.*

- **Deltakere:** Lars Tellef Risøy
- **KI-verktøy:** Claude Code, Claude Sonnet 5.5 (to contexter)
- **Kontrollert av:** Lars Tellef Risøy (11.12.2026)

## Oppgave
Forenkle NFR-6-kalibreringen ved automatisk analyse av Performance-opptak fra Edge og Chrome, uten å endre kravene og uten å erstatte menneskelig kalibrering, og kalibrere metoden mot manuelle målinger.

## Del 1: Parallellcontexten (09.12), gjenbrukt

### Prompter (utdrag og sammendrag, merket)
*Sammendrag av innholdet (ikke ordrett):* punkt 3 i økten ba om å forenkle NFR-6-kalibreringen ved automatisk analyse av opptak, bevare kravene og skille automatisk fra menneskelig kontroll. Ordrette utdrag (merket […]):
«# Parallell arbeidsøkt 09.12 – Produktintegrasjon og sluttesting» (punkt 3: forenkle NFR-6-kalibreringen ved automatisk analyse av Performance-opptak, bevar kravene, skill automatisk fra menneskelig kontroll) […]. «Tilleggsbeslutninger fra forrige arbeidsøkt»: godkjenner PR for NFR-6; kalibreringskravene for Edge og Chrome beholdes, avviket mellom Event Timing og hovedmålet må undersøkes før metoden godkjennes […].

*Merknad:* promptene i del 1 er tydelig merkede utdrag og sammendrag; det er akseptert av Lars (11.12).

### Hva KI leverte
- `scripts/nfr6/analyser-spor.ts` (analysator), `maal-spor.mjs` (opptaker), README og enhetstester (`tests/server/nfr6-sporanalyse.test.ts`). Formatet ble kartlagt fra et ekte CDP-spor i Edge.
- 15 spor i Edge og 15 i Chrome mot integrert bygg (`1425485`), 09.12.
- Avvik: kontrollmålet leste bare `pointerdown` (12 ms) mens oppdateringen utløses av `click` (64 ms). Rettet til lengste Event Timing i interaksjonen (`44c4fd1`). Én testfeil (feil forventet ramme) skyldtes testen og ble rettet. BOM fra PowerShell fjernet.
- axe-funnene på månedsnavn og vannrett rulling ved 200 % ble vurdert mot NFR-7, PRD og spec 1.3 uten kodeendring; Lars har akseptert dem som dokumenterte kjente begrensninger.

### Ikke gjort (del 1)
Ingen ny nettleserkjøring etter rettingen; ingen manuell kalibrering; kun Edge 158 og Chrome 159 på én maskin; foreløpige resultater, ikke formell NFR-6-måling.

*Merknad (avklart):* del 1 oppgir 8 tester og første PR-beskrivelse 7; begge stemte for hver sin commit. Antallet per commit står under «Testtall».

## Del 2: Kalibreringsarbeid 10.12 (denne contexten)

### Prompter (ordrett, utdrag av relevante meldinger)
**a.** Etter at Lars hadde målt N1 i Edge:
> N1 – Edge: 336,30 ms (Pointer/INP).
> - Input delay: 248 ms
> - Processing duration: 49 ms
> - Presentation delay: 39 ms
> Dette er under kravet på 1 000 ms. Vi må imidlertid bekrefte at den ferdige årsvisningen er tegnet innen denne tiden.

**b.**
> N1 Edge: INP 336,30 ms. Rammen ved 7,02 s viser fortsatt 2026. Neste ramme ved 7,06 s, med varighet 16,67 ms, viser ferdig 2027 med antall og kategorier.
>
> Beregn kalibreringsverdien ut fra dette, og gå videre til N2 dersom målegrunnlaget er tilstrekkelig.

**c.**
> N2 Edge: INP 105,53 ms (49 ms input delay, 29 ms processing, 28 ms presentation). Mars 2026 med aktivitetsblokker vises omtrent ved slutten av Pointer-interaksjonen. Rammen kan ikke velges for nøyaktig avlesning.
>
> Registrer måleusikkerheten og gå videre til N3 dersom grunnlaget er tilstrekkelig.

**d.**
> N3 – Edge, overgang fra mars 2026 til årsvisning.
> - Interaction duration: 80,68 ms. - Input delay: 7 ms. - Processing duration: 31 ms. - Presentation delay: 43 ms. - Interaction ID: 5544.
> - Overgangen til årsvisning er synlig i Frames, men jeg har ikke bekreftet at hele hjulet er ferdig tegnet i første ramme.
>
> Registrer resultatet som metodekalibrering, ikke formell NFR-6-verifikasjon.

**e.**
> Før jeg gjennomfører ytterligere sju manuelle kalibreringsmålinger, ønsker jeg at du vurderer om dette faktisk er nødvendig.
>
> Formålet med #52 er blant annet å effektivisere målearbeidet.
>
> Bruk de eksisterende N1–N3-målingene og tilgjengelige Performance-spor til å undersøke:
> - Om den automatiske målemetoden kan valideres mot disse.
> - Om de resterende kalibreringsmålingene kan automatiseres.
> - Hvilke ytterligere menneskelige kontroller som er strengt nødvendige etter vedtatt testplan.
> - Om avviket mellom 12 og 58 ms kan forklares og dokumenteres nå.
>
> Ikke endre vedtatte krav eller målemetode uten min godkjenning.
>
> Ikke behandle anslåtte rammetillegg som målte verdier.
>
> Målet er å redusere manuelt arbeid uten å svekke testvaliditeten. Ikke start de 30 formelle målingene ennå.

**f.**
> Du overtar ansvaret for KI-loggen knyttet til #52. […] Gjenbruk utkastet og suppler med faktisk gjennomført kalibreringsarbeid, mine beslutninger og eventuelle metodeavvik. Unngå duplisering. Klargjør én samlet KI-logg for min menneskelige kontroll når metodekalibreringen er ferdig.

**g.**
> Jeg beslutter at vi går videre med automatisert NFR-6-måling, forutsatt at metodekalibreringen gir tilstrekkelig grunnlag. […] Jeg aksepterer at de 30 formelle målingene automatiseres dersom metoden valideres. Kravet på 1 000 ms, testmengden, nettleserne, scenarioene og antallet formelle målinger skal være uendret. Dokumenter metodeendringen, kalibreringsgrunnlaget og eventuelle begrensninger i testplanen og KI-loggen for #52. […] Ikke start formell NFR-6-verifikasjon før det samlede produktet er på main.

**h.**
> Jeg godkjenner at startpunktet endres fra pointerdown til click, siden det er click som utløser oppdateringen. Du har nå ansvaret for #52 og tilhørende KI-logg. Høyre context skal ikke gjøre endringer der. […] Dokumenter forskjellen mellom manuelle opptak uten DOM-merker og automatiske opptak med DOM-merker. Ikke fremstille samsvar i rammetid som bevis på at hele brukergrensesnittet er ferdig tegnet.

**i.**
> Jeg har nå gjennomført begge Chrome-kontrollene med emulert visningsstørrelse 1920 × 1080 og uten struping. N2: INP 224 ms. Event click: 101,12 ms. […] N5: INP 95 ms. Interaction duration: 94,54 ms. Input delay: 1 ms. Processing duration: 43 ms. Presentation delay: 50 ms. […] Screenshots var aktivert under begge opptakene. Jeg har ikke manuelt bekreftet at hele brukergrensesnittet var ferdig tegnet i første ramme. […]

**j.**
> Jeg godkjenner prinsippet om automatisert NFR-6-verifikasjon på følgende vilkår: […] Første måling etter sidelasting inkluderes. Sluttbetingelsene for N1–N5 samsvarer med testplanens kriterier for ferdig tegnet brukergrensesnitt. Begrensningene ved manuelle opptak uten DOM-merker dokumenteres. Ingen anslåtte verdier presenteres som faktiske målinger. […] N2-verdien 101,12 ms var avlest fra «Event: click» under Main i Chrome DevTools. Den skal ikke likestilles med Event Timing på 224,26 ms. […]

**j2.**
> Jeg beslutter at sluttbetingelsene for NFR-6 forsterkes nå, før #52 godkjennes og merges. […] Kontroller at sluttbetingelsene faktisk fanger riktig og komplett målvisning, og ikke bare tilstedeværelsen av enkelte DOM-elementer. En manglende sluttbetingelse skal ikke kunne gi et bestått måleresultat. Presiser også: Chrome N2 på 224 ms er samlet interaksjonstid, ikke input delay. DevTools-skjermbilder som årsak til senere PrePaint er en hypotese. Testmengden på 300 fiktive aktiviteter beholdes eksplisitt. Oppdater begrensning 5 etter gjennomførte rettelser. […]

(Utdrag merket […]; meldingen om å pause NFR-6 og «Resterende menneskelig NFR-6-kalibrering utsettes» fra nattmandatet er ikke gjengitt her.)

### Hva KI leverte
- Startet kalibreringsappen (`worktrees\integrasjon-0912`, `1425485`, demo, 300 fiktive aktiviteter) og ledet Lars gjennom N1–N3 i Edge. Appen ble stoppet av Claude Code på grunn av lite minne etter N1 og startet på nytt etter ønske.
- Førte resultatene i `NFR6-KALIBRERING-RESULTATER.md` med INP, fordeling og ramme. Rammetillegg på inntil ca. 57 ms er anslag fra N1 og er merket som anslag, ikke målt.
- Gjenanalyserte Chrome N5-sporene 13–15 med den rettede analysatoren (uten ny nettleserkjøring): hovedmål 60,9/58,4/43,8 ms mot Event Timing 66,0/63,7/48,5 ms (4,7–5,3 ms forskjell).
- Sammenlignet de manuelle N1–N3 med de 15 automatiske Edge-sporene fra 09.12.

### Resultater (kalibrering, ikke formell NFR-6-verifikasjon)
| ID | Manuelt, Edge (INP) | Automatisk, Edge (09.12, 3 spor) |
| --- | --- | --- |
| N1 | 336,3 ms (input delay 248 ms) | 24,6–43 ms |
| N2 | 105,5 ms | 52,3–156,6 ms |
| N3 | 80,7 ms | 39,2–57,9 ms |

Alle verdier ligger under 1 000 ms. (Tabellen gjelder Edge; Chrome N2 og N5 står i kalibreringstabellen under.)

### Beslutninger og metodeavvik
- Lars: kalibreringen holdes som metodekalibrering, ikke formell verifikasjon; rammetillegg behandles ikke som målt; ingen endring av målekrav eller målemetode uten hans godkjenning; de 30 formelle målingene startes ikke ennå; ytterligere sju manuelle målinger gjennomføres ikke før nødvendigheten er vurdert.
- Avvik: N1 manuelt er uforklart høyere (input delay 248 ms); hypotese (kald første handling) er ikke verifisert. N3 manuelt er 23 ms over øvre automatiske verdi. INP er ikke det samme som tid til siste ramme (testplan §3.2).
- Appen ble stoppet av minnepress og startet på nytt etter ønske. Kodeendringer i #52 er beskrevet under «Endringer i #52».
- Lars godkjente (melding j) prinsippet om automatisert NFR-6-verifikasjon på vilkår: uendret krav på 1 000 ms, testmengde, nettlesere, scenarioer og antall; første måling etter sidelasting inkluderes; sluttbetingelsene samsvarer med testplanens kriterier; begrensningene ved manuelle opptak uten DOM-merker dokumenteres; ingen anslåtte verdier presenteres som målinger. Lars vurderte kalibreringsgrunnlaget som tilstrekkelig og ønsket ingen flere manuelle opptak. Vilkåret om sluttbetingelser er oppfylt etter forsterkningen (se «Sluttbetingelser»).

### Endringer i #52 (denne contexten)
- `scripts/nfr6/analyser-spor.ts`: start ved `click` (innen 1 s etter `pointerdown`), ellers første inndata; `keydown` for tastetrykk. TDD: 4 av 10 tester røde, så 10/10 grønne; typecheck grønn (`06e9ccf`). README utvidet med startpunkt, forskjellen mellom opptak med og uten DOM-merker, kalibreringsgrunnlag og begrensninger. README om sluttbetingelser (`919fd51`, utvidet i `5e49a99`). Sluttbetingelser, tester og tørrkjøring i `5e49a99`. Merge av `main` (`2a65dc8`) for å løse konflikt i `.logs/lars-tellef-risoy/issues.md` (begge sider beholdt). Verifisert mot de 30 eksisterende sporene (09.12) før nye kjøringer: 2–7 ms lavere, alle langt under 1 s.
- Testplan §3.2: forslag til tillegg om automatisert måling (uendrede krav), kalibreringsgrunnlag og begrensninger, committet lokalt i `docs/sesjonslogger-fra-36` (`6b0e805`), ikke pushet; følger neste dokumentasjons-PR.

### Kalibrering mot Lars' manuelle opptak (analysator `06e9ccf`)
| Opptak | Lars' avlesning | Slutten av presentert ramme (relativt til pointerdown) | Klikkstart + Event Timing | Verktøyets tid |
| --- | --- | --- | --- | --- |
| Edge N3 | INP 80,7 ms | 164,8 ms | 84,1 + 80,678 = 164,78 | 357,1 ms (fallback tok med et senere PrePaint) |
| Chrome N5 | INP 95 ms (94,54) | 159,0 ms | 64,5 + 94,537 = 159,04 | 92,6 ms (diff 1,9 ms fra Event Timing; start ved click-dispatch) |
| Chrome N2 | INP 224 ms | 258,7 ms | 34,4 + 224,26 = 258,66 | FEIL: «ingen presentert ramme etter siste endring» (et PrePaint ved 276,8 ms etter siste presenterte ramme; en `Screenshot`-hendelse ved 248,6 ms og Screenshots var på; at skjermbildene forårsaket det sene PrePaint er en hypotese, ikke verifisert) |

Samsvaret gjelder rammen som presenterer oppdateringen, ikke at hele brukergrensesnittet er ferdig tegnet. Chrome N2 og Edge N3 viser at fallbacken uten DOM-merker er skjør med «Screenshots» på. De automatiske kjøringene bruker DOM-merker og en forsterket sluttbetingelse per scenario (`sluttbetingelser.mjs`, se under) og er ikke berørt. Manuelle første handlinger etter sidelasting viste høy input delay (Edge N1 248 ms; Chrome N2: 224 ms er samlet interaksjonstid, ikke input delay), som de automatiske kjøringene ikke gjenskaper; testplanen krever at første måling føres.

**Merk om Chrome N2:** «Event: click» på 101,12 ms avlest under Main i DevTools er en annen måling enn Event Timing for `click` (224,26 ms; slutten av rammen samsvarer med Event Timing). De er ikke likestilt og er ikke brukt som sammenligningsgrunnlag; Lars' INP-avlesning 224 ms stemmer med Event Timing.

**Testtall (avklart mot commits og kjøring; endelig antall 11.12: 11 tester for sporanalysen og 4 for sluttbetingelsene, talt i filene):** 7 tester i `af56f96` og `646eab7` (PR-beskrivelsen); 8 etter `44c4fd1` (lengste Event Timing); 10 etter `06e9ccf` (startpunkt ved click); 11 etter `7a799a2` (start ved klikkets Event Timing-tidsstempel). Sluttbetingelsene har 4 egne tester (`nfr6-sluttbetingelser.test.ts`). KI-ens lokale kjøring av testfilen på `06e9ccf` ga 10/10; typecheck grønn. Det oppgitte «2203/2203» i PR-beskrivelsen gjaldt hele suiten for den første versjonen og er ikke kjørt på nytt lokalt; CI kjører hele suiten.

**Sluttbetingelser (forsterket 10.12 etter Lars' beslutning j2):** `maal-spor.mjs` sjekket først bare delvis det testplan §3.2 krever (N1, N3, N4 sjekket ikke antall, kategorier eller aktiviteter; N5 krevde ≥ 5 `dd` mens detaljene har 6). Ny modul `scripts/nfr6/sluttbetingelser.mjs` regner forventet innhold ut fra planfilen og krever hele målvisningen: N1/N3 alle 12 månedsknapper med år, antall og kategorifordeling; N2/N4 overskrift, tabelltittel, antall ukerader og dagceller og hver aktivitet som blokk eller i «+N flere» på en dag den dekker; N5 seks felt i rekkefølge, ingen tomme verdier, riktig tittel og ansvarsområde. Uoppfylt betingelse gir feil (timeout 10 s), aldri et resultat. Betingelsene kontrollerer DOM-innhold, ikke at pikslene er tegnet. Fire tester i `tests/client/nfr6-sluttbetingelser.test.ts` (også negative tilfeller: feil år, antall, kategori, manglende knapp, manglende aktivitet, feil overskrift, færre rader, tomt felt, tittel, ingen modal), 4/4 grønne; typecheck grønn.
**Tørrkjøring (teknisk verifikasjon, ikke formell NFR-6):** 15/15 spor i Edge 158 og 15/15 i Chrome 159 mot bygget `1425485` og 300 fiktive aktiviteter. Første forsøk stoppet i N3 i begge nettlesere fordi den valgte måneden har prefikset «Valgt: » i aria-label; betingelsen ble rettet og testen utvidet. Det viser at feil betingelse gir stopp, ikke bestått. Tørrkjøringens tider er ikke rapportert som målinger.

**Klikkets input delay (avklart 10.12 etter Lars' spørsmål):** start ved `click`-dispatch utelot klikkets egen input delay. I sporene fra tørrkjøringen lå dispatchen 2,3–12,1 ms etter klikkets tidsstempel (Event Timing); i Lars' manuelle Chrome N5 1,96 ms. Holdetiden mellom `pointerdown` og `click` er ikke input delay og regnes fortsatt ikke med. Rettet (`7a799a2`, test først): start ved Event Timing for `click` når den ligger rett før dispatchen, ellers dispatch. Gjenanalyse av Chrome N5: 94,5 ms mot Event Timing 94,537 (før 92,6); tørrkjøring Edge og Chrome 15/15 med ca. 0,3 ms avvik fra Event Timing. Ingen nye manuelle opptak.
**«+N flere» (N2/N4):** betingelsen godtar en aktivitet uten blokk hvis en «+N flere»-knapp finnes på en dag den dekker. Den verifiserer at overflyt finnes, ikke at akkurat den aktiviteten ligger bak knappen; det er en dokumentert svakhet, ikke utbedret. **N4:** forrige måned over årsskiftet manglet. Etter Lars' presisering 10.12 (natt) består N4 av neste over årsskiftet (des 2026 → jan 2027), forrige over årsskiftet (jan 2027 → des 2026) og ett ordinært månedsskifte (des → nov 2026), `b3ee6d8`; tørrkjøring 15/15 i Edge og Chrome, ikke formelle målinger.
**Nattmandat (Lars):** «+N flere»-begrensningen er akseptert; fullstendig aktivitetsinnhold dekkes av funksjonstestene, og begrensningen skal fremgå av resultatvurderingen. NFR-6-metoden er godkjent med forutsetningene; endelig dokumentasjonskontroll gjøres av Lars. Kjøreinstruks for de 30 målingene er lagt i README (`7070eb2`).
**Vurdering:** Rammedeteksjonen er validert mot tre manuelle opptak i to nettlesere. Det er tilstrekkelig til å automatisere de 30 målingene, forutsatt Lars' godkjenning av metodeteksten og at første måling etter sidelasting føres. Ingen ytterligere manuelle opptak er identifisert som nødvendige.

### Hva vi endret og hvorfor (Lars' beslutninger)
- **Automatisert måling i stedet for manuell (g, j):** for å redusere manuelt arbeid uten å endre krav, testmengde, nettlesere, scenarioer eller antall; forutsatt kalibrering mot manuelle opptak, som Lars vurderte som tilstrekkelig.
- **Start ved click, ikke pointerdown (h):** click utløser oppdateringen, og holdetiden er ikke systemets ventetid. Presisert etter Lars' spørsmål til klikkets Event Timing-tidsstempel, slik at input delay regnes med.
- **Forsterkede sluttbetingelser (j2):** de var for svake til å sikre at målvisningen er ferdig; en manglende betingelse skal ikke gi bestått.
- **Dokumentert begrensning (h):** rammesamsvar er ikke bevis for ferdig tegnet UI; fallback uten DOM-merker er upålitelig; første måling etter sidelasting føres.
- **Testplan §3.2 og kapittel 3 (nå):** metodeteksten, parametertabellen og revisjonsdato oppdatert; alle krav og parametere beholdt.

### Åpne punkter (status 11.12, etter Lars' kontroll)
*Opprinnelig liste per 10.12 med senere presiseringer i «Tillegg 11.12».*
1. (Løst) Edge N3 analysert; Chrome N2 og N5 analysert.
2. (Løst 11.12) Lars har godkjent metodeteksten i testplan §3.2 med presiseringer; testplanendringen ligger i #60.
3. (Løst) CI på #52 på gjeldende head er grønn; Elias' uavhengige Approve gjenstår.
3b. (Løst) «+N flere»-svakheten er akseptert av Lars; skal nevnes i resultatvurderingen.
4. (Løst) Sluttbetingelsene N1–N5 forsterket og tørrkjørt.
5. Åpent: de 30 formelle målingene kjøres først på samlet kode på `main`; formell NFR-6-verifikasjon er ikke gjennomført.
6. (Løst) Del 1-promptene er merket utdrag/sammendrag (akseptert av Lars).
7. (Løst) Testtall avklart: 11 tester for sporanalysen og 4 for sluttbetingelsene.

## Tillegg 11.12 (synkronisering og N4-presisering)
- Lars autoriserte (11.12) at `main` (`33d4b66`, inkl. #58) flettes inn i #52 og #60. #52: flettet som `2ef9c6e`; eneste konflikt i `.logs/lars-tellef-risoy/issues.md`, begge sider beholdt. Måleverktøy og tester (`scripts/nfr6/`, `nfr6-sluttbetingelser.test.ts`, `nfr6-sporanalyse.test.ts`) er uendret mot forrige head `7070eb2` (kontrollert med `git diff`). #60: flettet uten konflikt.
- **N4-presisering (Lars, 11.12):** testplan §3.2, tabellraden for N4, harmonisert med den vedtatte metoden: neste måned over årsskiftet (des 2026 → jan 2027), forrige måned over årsskiftet (jan 2027 → des 2026) og ett ordinært månedsskifte (des → nov 2026). Dokumentasjonspresisering, ikke metodeendring; begrensning 5 og README i #52 hadde allerede denne ordlyden. Commit `984bfb1` i #60.
- Testplan-commiten (`6b0e805`) er pushet i #60 sammen med N4-raden (`984bfb1`).
- PR-beskrivelsen for #52 er oppdatert 11.12 (Lars' autorisasjon): 11 tester i `nfr6-sporanalyse.test.ts` og 4 i `nfr6-sluttbetingelser.test.ts` (talt i filene); «ikke kalibrert» er fjernet; metodekalibrering (gjennomført), teknisk verifikasjon (tørrkjøring 15/15 i begge nettlesere, gjennomført) og formell NFR-6-verifikasjon (ikke gjennomført) er skilt. CI på `2ef9c6e` var grønn 11.12.
- **Kontroll og godkjenning (Lars, 11.12):**
  - Testplan §3.2 er godkjent med presiseringer: automatisert måling er vedtatt metode for de 30 formelle NFR-6-målingene; manuell måling i ytelsesfanen brukes til kalibrering og kontroll ved avvik og erstatter ikke de formelle automatiserte målingene; skillet mellom det overordnede ytelseskravet og operasjonaliseringen (DOM-betingelser og rammetidsmåling) beholdes; alle dokumenterte begrensninger beholdes, inkludert at de automatiserte kjøringene ikke har gjenskapt den høye input delay som ble observert manuelt. Ingen ytterligere endring av målemetoden er godkjent. Presiseringene er committet i #60 (`8bd6b44`).
  - Loggens faglige innhold er godkjent med rettelser: kravet om å hente ordrette del 1-prompter er fjernet (utdrag og sammendrag er akseptert), åpne punkter er oppdatert, endelig testantall er 11 + 4, datoen er 09.–11.12, og historiske opplysninger er beholdt med senere presiseringer. Formell NFR-6-verifikasjon er fortsatt ikke gjennomført, og ingen formelle målinger er registrert.
  - Loggen er registrert med Lars som «Kontrollert av».
