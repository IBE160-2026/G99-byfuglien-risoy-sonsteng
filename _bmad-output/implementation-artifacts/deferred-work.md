# Deferred work

- source_spec: `_bmad-output/implementation-artifacts/spec-3-1-demo-modus-med-fiktive-testdokumenter-og-demo-svar.md`
  summary: Manglende eller ugyldig `manifest.json` eller svarfil i demo-modus gir rå ENOENT/SyntaxError/ZodError fra demo-adapteren i stedet for en tydelig feil (antatt medium, ikke verifisert).
  evidence: Avgjøres i Story 3.3a når pipelinen mapper adapterfeil; sjekk hva `POST /api/analyze` svarer når manifestet mangler.
  status: Avklart i Story 3.3a (presisering 5): manglende manifest gir `INTERNAL_ERROR` uten sti eller innhold i loggen.
- source_spec: `_bmad-output/implementation-artifacts/spec-3-1-demo-modus-med-fiktive-testdokumenter-og-demo-svar.md`
  summary: `TextExtractor.trekkUt` tar ikke `AbortSignal`, så et tungt PDF-uttrekk kan ikke avbrytes innenfor analysefristen (antatt medium, ikke verifisert).
  evidence: Avgjøres i Story 3.3a: mål uttrekkstid for en stor PDF under `MAX_FILE_BYTES` mot 120 s-fristen (AD-12).
  status: Delvis håndtert i Story 4.2 (2026-12-05): fristen gir `ANALYSIS_TIMEOUT` også under uttrekket, og sperren holdes til uttrekket er ferdig. Uttrekket kan fortsatt ikke avbrytes, synkront regnearbeid utsetter tidtakeren, og uttrekkstid for en stor PDF er ikke målt. Målingen følges opp i Story 4.3, sammen med W1 og zip-bombe-punktet (videreført 2026-12-05 ved avslutningen av 3.3a).
- source_spec: `_bmad-output/implementation-artifacts/spec-3-1-demo-modus-med-fiktive-testdokumenter-og-demo-svar.md`
  summary: `sammenligningsnokkel` normaliserer ikke nullbredde-tegn, myk bindestrek eller ligaturer som pdf.js kan gi, så hash og FR-28-verifisering kan feile for PDF (antatt medium, ikke verifisert).
  evidence: Avgjøres når Lars' PDF-er hashes: sammenlign uttrukket tekst fra .docx og PDF av samme innhold. Endring krever `bmad-correct-course` (spinens Tekstnormalisering).
  status: Åpen, ikke verifisert. Satt til oppfølging i Story 4.3 2026-12-05, som oppfyllelse av Lars' forutsetning for restrisikoen (valget av story er foreslått av KI-agenten).

- source_spec: `_bmad-output/implementation-artifacts/spec-3-2-aktivitetsforslag-med-feltstatus-og-verifiserte-kildeutdrag.md`
  summary: Grense for antall forslag, antall kildeutdrag og lengde på verdier i et ubetrodd råsvar (medium, ikke verifisert).
  evidence: `behandleSvar` har ingen grense; verifiseringen er O(utdrag × tekstlengde). Avgjøres i Story 4.3 (robusthet mot ubetrodd innhold) sammen med `max_tokens` i Epic 4.
  status: Målt i review av Story 4.3 (2026-12-07): `behandleSvar` brukte under 0,4 s på 200 forslag, med 1 eller 20 utdrag hver, mot en tekst på `MAX_TEXT_CHARS`. Ingen grense er innført; beslutningen står åpen.
- source_spec: `_bmad-output/implementation-artifacts/spec-3-2-aktivitetsforslag-med-feltstatus-og-verifiserte-kildeutdrag.md`
  summary: Feltstatus og kildeutdrag for ekte demo-svar kontrolleres mot dekningsmatrisen når Lars' testdokumenter er i manifestet (medium, ikke verifisert).
  evidence: Manifestet er tomt; testen i `tests/server/forslag-kjede.test.ts` står som `it.todo` og låser kildeutdragene når oppføringer kommer, men feltstatusene må også sjekkes mot dekningsmatrisen.
  status: Lukket 2026-12-05: feltstatus testes mot `testdata/demo/forventet-feltstatus.json`, og en menneskelig stikkprøve med kildeutdrag er gjennomført (se specen for 3.2).

- source_spec: `_bmad-output/implementation-artifacts/spec-3-3a-analyse-api-med-tydelige-avvisninger.md`
  summary: En .docx/PDF under 10 MiB som pakker ut til svært mye tekst (zip-bombe) leses helt før `MAX_TEXT_CHARS` sjekkes, mens sperren holdes (medium, ikke verifisert).
  evidence: `TextExtractor.trekkUt` har ingen grense for utpakket størrelse. Avgjøres sammen med punktet om `AbortSignal` i uttrekket: mål minne og tid for et konstruert dokument mot 120 s-fristen i Epic 4 (Story 4.3).
  status: Målt i review av Story 4.3 (2026-12-07), ikke løst: en .docx på 104 KiB ga 20 millioner tegn, 5,8 s uttrekk og ca. 500 MiB økt minne. Større filer er ikke prøvd. En grense for utpakket størrelse krever en beslutning (grenseverdi og feilkode).

- source_spec: `_bmad-output/implementation-artifacts/spec-3-3a-analyse-api-med-tydelige-avvisninger.md`
  summary: `DEMO_UNKNOWN_DOCUMENT` viser til testdokumentene «som er beskrevet i README», men README beskriver dem ikke ennå (re-review av PR #10, W2).
  evidence: Rettes i Story 3.9 (README) eller ved ny ordlyd i Story 3.3b.
- source_spec: `_bmad-output/implementation-artifacts/spec-3-3a-analyse-api-med-tydelige-avvisninger.md`
  summary: Meldingene for `STORE_CORRUPT`, `STORE_WRITE_FAILED` og `INTERNAL_ERROR` ligger i serverens feilhåndterer, ikke i feilkodemodulen i `shared/` (re-review av PR #10, N3; spinen: én melding per kode i `shared/`).
  evidence: Avklares i Story 3.3b, der klienten skal bruke de samme tekstene.
- source_spec: `_bmad-output/implementation-artifacts/spec-3-3a-analyse-api-med-tydelige-avvisninger.md`
  summary: Et tekstuttrekk som henger, holder analysesperren uten frist (re-review av PR #10, W1).
  evidence: Story 4.2 innfører den samlede analysefristen og må også dekke uttrekket, uten å bryte regelen om én analyse om gangen.
  status: Håndtert i Story 4.2 (2026-12-05): brukeren får `ANALYSIS_TIMEOUT` ved fristen. Sperren holdes så lenge uttrekket arbeider, så et uttrekk som aldri blir ferdig, krever fortsatt omstart.
- source_spec: `_bmad-output/implementation-artifacts/spec-4-1-analysere-dokument-med-anthropic-sprakmodellen.md`
  summary: Kallet til språkmodellen har ingen frist før Story 4.2, så et kall eller en svarkropp som henger, holder analysesperren.
  evidence: `server/http/analyze.ts` sender et signal som aldri avbrytes. SDK-ens egen tidsgrense dekker bare `fetch` frem til svarhodene (kontrollert i review av PR #32, `client.js:791-802`); 4.2 må prøve at fristen også dekker lesing av svaret.
  status: Håndtert i Story 4.2 (2026-12-05): kjernen har egen frist, og en test med ekte SDK mot en lokal server viser at avbruddet også stopper lesingen av svarkroppen.
- source_spec: `_bmad-output/implementation-artifacts/spec-4-1-analysere-dokument-med-anthropic-sprakmodellen.md`
  summary: Manuell kontroll mot ekte språkmodell er ikke utført (ingen API-nøkkel). Bare et ekte kall viser om API-et godtar `output_config` (effort og JSON-skjema).
  evidence: Specen › Verification › Manual checks. Tas samlet før eval-kjøringen i Story 4.4 og føres der med dato, modell, instruksjonsversjon og utfall.
  status: Åpen, venter på nøkkel.
- source_spec: `_bmad-output/implementation-artifacts/spec-4-1-analysere-dokument-med-anthropic-sprakmodellen.md`
  summary: Akseptansekriteriene «årshjulet virker» og «gjennomgangen i F7 virker som i demo-modus» kan ikke prøves ennå.
  evidence: Årshjulet (Story 1.3, PR #13) og opplasting med gjennomgang (Story 3.3b og 3.4) er ikke i `main`. Verifiseres manuelt når de er merget.
  status: Åpen.
- source_spec: `_bmad-output/implementation-artifacts/spec-4-1-analysere-dokument-med-anthropic-sprakmodellen.md`
  summary: En avkuttet eller avvist modellrespons gir bare `ANALYSIS_FAILED`; `stop_reason` skiller ikke årsakene for mislykkede eval-kjøringer.
  evidence: Vurderes i Story 4.4 før kjøringene til SM-3.

- source_spec: `_bmad-output/implementation-artifacts/spec-3-3a-analyse-api-med-tydelige-avvisninger.md`
  summary: Ordlyden [FORELØPIG] for `DEMO_UNKNOWN_DOCUMENT`, `ANALYSIS_BUSY`, `MODEL_NOT_CONFIGURED` og de to 403-meldingene (`server/http/host-check.ts`, `server/http/origin-check.ts`) er ikke godkjent av Sebastian.
  evidence: Avgjøres i Story 3.3b (eget akseptansekriterium i `epics.md`), sammen med punktene om README-henvisningen og plasseringen av meldingstekster.
  status: Åpen, overført til Story 3.3b 2026-12-05. Elias Wahlquist Sønsteng og Sebastian Byfuglien har godkjent utsettelsen; meddelt av Lars Tellef Risøy 2026-12-05. Det er ikke funnet skriftlig godkjenning fra dem i PR #8–10.

## Story 1.3 (årshjulet)

- source_spec: `_bmad-output/implementation-artifacts/spec-1-3-arshjul-antall-per-maned-og-kalenderar.md`
  summary: Lagringen godtar planfiler med ugyldige eller omvendte datoer, som årshjulet teller feil uten melding (low).
  evidence: `server/adapters/json-store.ts` validerer med `Aktivitet`-skjemaet, der datoene er `z.string()`; bare håndredigerte filer rammes. Eier av lagringen: Elias.

- source_spec: `_bmad-output/implementation-artifacts/spec-1-3-arshjul-antall-per-maned-og-kalenderar.md`
  summary: Hjulstørrelsen regner med fast høyde på toppfelt og marg, og ingen automatisk test fanger at noe nytt skyver hjulet under vinduskanten (low).
  evidence: `TOPPFELT_OG_MARG` i `client/src/arshjul/Arshjul.tsx`; meldingsstripen i Story 1.5 del B legger til høyde. Kontrolleres manuelt ved 1920 × 1080. Oppdatering 2026-12-03: 1.5 del B måler nå hvor hjulet starter, så stripen og toppfeltet regnes med og konstanten `TOPPFELT_OG_MARG` er borte; `MARG_UNDER` og `STANDARD_OVER` gjentar fortsatt mål fra CSS, og selve layouten testes bare manuelt.

- source_spec: `_bmad-output/implementation-artifacts/spec-1-3-arshjul-antall-per-maned-og-kalenderar.md`
  summary: Fokusringens synlighet og at stilarket for hjulet er koblet til, kontrolleres bare som kildetekst (low).
  evidence: Sletting av `import './Arshjul.css'` består alle tester. Krever nettlesertest eller notert manuell kontroll før storyen er ferdig.

- source_spec: `_bmad-output/implementation-artifacts/spec-1-3-arshjul-antall-per-maned-og-kalenderar.md`
  summary: `epics.md` › Åpne punkter nr. 9 (piltaster fra desember til januar) og `DESIGN.md` › Typography («mar») er ikke rettet etter beslutningene 2026-12-02 (low).
  evidence: Lars besluttet sirkulær navigasjon og «Mar». Rettes med `bmad-correct-course`.

## Til neste avgrensede `bmad-correct-course` (notert 2026-12-03)

- source_spec: `_bmad-output/implementation-artifacts/spec-1-6-feltvalidering-feiloppsummering-og-merknadsgrense.md`
  summary: Presiser i `epics.md` Story 1.6 og `EXPERIENCE.md` at advarselen beholder fokus ved serverens feltfeil etter ukjent utfall, og at forkastingsspørsmålet da har egen tekst [FORELØPIG].
  evidence: Godkjent av Lars 2026-12-03. F4-mock og skisse avviker også i ordlyd for kategori, merknad og teller.

- source_spec: `_bmad-output/implementation-artifacts/spec-2-1-zoome-til-manedsvisning-med-iso-uker.md`
  summary: ISO-uker med heltall i stedet for `date-fns`, og navnene `isoUke`/`ukerIManed` med `ar`; gjelder `epics.md` Story 2.1 og arkitekturspinens teknologiliste.
  evidence: Lars støtter løsningen 2026-12-03. Arkitekturavviket avklares med Elias før implementering; ikke avklart ennå. Wireframe og mock avviker også (tom måned, navn på forrige måned).

- source_spec: `_bmad-output/implementation-artifacts/spec-1-5-opprette-aktivitet-i-skjema.md`
  summary: Aksepterte restrisikoer ved ukjent lagringsutfall (uriktig «lagret» ved lik aktivitet fra annen fane; mulig duplikat uten varsel) og stabling av 1.5 del B på umerget 1.3.
  evidence: Godkjent av Lars 2026-12-03. Ingen idempotensnøkkel og ingen endring i lagringsarkitekturen nå.

- source_spec: `_bmad-output/implementation-artifacts/spec-1-3-arshjul-antall-per-maned-og-kalenderar.md`
  summary: Rulling ved enkelte skjermstørrelser og skaleringer.
  evidence: Akseptert foreløpig av Lars 2026-12-03; vurderes ved manuell kontroll.

- source_spec: `_bmad-output/implementation-artifacts/spec-1-3-arshjul-antall-per-maned-og-kalenderar.md`
  summary: Språkkonvensjonen: nye filnavn og ikke-domeneidentifikatorer er på norsk, mens arkitekturspinen («Språk i kode») og `AGENTS.md` sier engelsk. Avklar om konvensjonen eller koden skal endres.
  evidence: Funn i `bmad-code-review` av PR #13; samme mønster på `main`. Lars ba 2026-12-03 om at det tas i neste avgrensede `bmad-correct-course`. Gjelder vedtatt arkitektur, så Elias (arkitektur) må være med.

## Deferred from: code review (2026-12-03) of spec-1-3-arshjul-antall-per-maned-og-kalenderar.md

- source_spec: `_bmad-output/implementation-artifacts/spec-1-3-arshjul-antall-per-maned-og-kalenderar.md`
  summary: Filnavn og ikke-domeneidentifikatorer er på norsk, mens arkitekturspinen («Språk i kode») og `AGENTS.md` sier engelsk (low).
  evidence: For eksempel `client/src/arshjul/`, `hentPlan.ts`, `statustekst`; samme mønster i `shared/dato.ts` på `main`. Konvensjonen eller koden avklares med `bmad-correct-course`; ingen omdøping i PR #13.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-1-zoome-til-manedsvisning-med-iso-uker.md`
  summary: Enkelte lange tester passerer tidvis fristen på 5 s når maskinen er belastet (`App` «1999 og 2100», `Arvelger` «ingen grense», servertesten med 20 samtidige `POST`).
  evidence: Observert 4.12 i flere fulle kjøringer, også på utgangspunktet uten 2.1; grønt ved ny kjøring og med lengre frist. Kan gjøre CI rød. Eier: Lars (klienttestene).


## Deferred from: manuell kontroll (2026-12-05) of spec-1-5-opprette-aktivitet-i-skjema.md

- source_spec: `_bmad-output/implementation-artifacts/spec-1-5-opprette-aktivitet-i-skjema.md`
  summary: Windows Narrator leste ikke meldingsstripen etter lagring (D2, tilgjengelighetsavvik; medium). Story 1.5 krever at meldingen annonseres via `aria-live` (`epics.md`).
  evidence: Manuell kontroll av Lars 2026-12-05 i Edge på `d3394eb`, gjentatt test: Narrator leste starten av nettsiden, med årshjulet og «Ny aktivitet», men ikke stripen. D3b (knappenavn i stripen) er ikke særskilt bekreftet. Årsaken er ikke undersøkt. Lars: ingen kodeendring nå; vurderes sammen med de øvrige tilgjengelighetsfunnene før endelig godkjenning. Ansvar: Lars.
  status: Rettet 2026-12-06 under mandat B9 (meldingen settes inn to animasjonsrammer etter at bakgrunnen er aktiv igjen; se specens Spec Change Log). Gjenstår: Narrator-kontroll i Edge og Chrome (D2 og D3b).

## Deferred from: code review of spec-2-1-zoome-til-manedsvisning-med-iso-uker.md (2026-12-06)

- source_spec: `_bmad-output/implementation-artifacts/spec-2-1-zoome-til-manedsvisning-med-iso-uker.md`
  summary: De fire avvikene i 2.1 (heltalls-ISO-uker uten `date-fns`, `isoUke` gir `{ uke, ar }`, `ukerIManed`, tomt rutenett i tom måned) er godkjent av Lars 2026-12-04, men ikke ført i `epics.md` og arkitekturen (low).
  evidence: `epics.md` og senere stories nevner fortsatt `aar` og `ukerIMaaned`; rettes med `bmad-correct-course` før 2.2 bygger på funksjonene. Elias er bare informert; ingen bekreftelse registrert.

- source_spec: `_bmad-output/implementation-artifacts/spec-3-3b-laste-opp-dokument-og-se-analysen-i-f6.md`
  summary: Med F7 aktiv i F2 finnes to `h1` (månedsoverskriften i toppfeltet og «Gjennomgang av forslag»).
  evidence: `Manedsnavigasjon.tsx:52` ligger i toppfeltet, mens `Gjennomgang.tsx` rendrer `h1` i `main`. Midlertidig F7 uten vei ut; rettes sammen med navigasjon i 3.6.

- source_spec: `_bmad-output/implementation-artifacts/spec-4-2-tidsgrense-nytt-forsok-og-feilmeldinger-ved-analyse.md`
  summary: F6-kriteriene i Story 4.2 gjenstår: tilstanden for feilet analyse ved `ANALYSIS_TIMEOUT`, «Prøv igjen» og «Lukk»/Esc med fokusretur, og at klientens ventetid (`ANALYSIS_CLIENT_WAIT_MS`) gir samme tilstand (valgt av Elias 2026-12-05).
  evidence: F6 bygges i Story 3.3b, som ikke er startet. Tas i egen PR etter 3.3b; Story 4.2 står `in-progress` til da.
  status: Oppdatert 2026-12-08 (Sebastian): 3.3b er implementert på `feat/3-3b-opplasting-og-f6` (status `review`; ingen PR ennå, branchen er stablet på #13 → #14 → #21). F6 viser i dag serverens `ANALYSIS_TIMEOUT`-melding med «Prøv igjen»; klientens ventetid og 4.2-kriteriene for F6 er fortsatt Elias' og gjenstår.

- source_spec: `_bmad-output/implementation-artifacts/spec-4-2-tidsgrense-nytt-forsok-og-feilmeldinger-ved-analyse.md`
  summary: Kobler klienten fra under en analyse, avbrytes ikke analysen, så sperren holdes til fristen, og et nytt forsøk kan sende et betalt kall som ingen får svaret på (low).
  evidence: `server/http/analyze.ts` har siden 3.3a sendt et signal som aldri avbrytes; kjernen støtter allerede avbrudd fra kalleren. Vurderes sammen med F6 i Story 3.3b.
  status: Vurdert 2026-12-08 (Sebastian, 3.3b-eier): implementeres ikke i 3.3b. 3.3b forbyr serverendringer, klientfrist og avbryt-knapp, og F6 kan ikke lukkes under analysen, så ingen 3.3b-kriterier brytes. Anbefalt fulgt opp i Story 4.2 (Elias); ansvaret er ikke bekreftet av Elias ennå.

## Deferred from: code review of spec-4-4-male-ki-kvalitet-mot-fasit-med-npm-run-eval.md (2026-12-07)

- Unntaket fra «bare `server/main.ts` kobler porter til adaptere» for `npm run eval` (Elias 2026-12-06) står bare i story-specen. Arkitekturspinen og AGENTS.md er uendret; rettelsen hører til `bmad-correct-course` (medium).

## Story 3.7a (atomisk fullføring)

- source_spec: `_bmad-output/implementation-artifacts/spec-3-7a-atomisk-fullforing-pa-serveren.md`
  summary: `strukturdetaljer` mister feltnavnet når det ukjente feltet heter `__proto__`.
  evidence: Prøvd i review 4.12: svaret er `{ indeks, felt: {} }`. Gjelder også `POST /api/activities` og fantes før storyen. Eier: Lars (3.7a-eier; avgjort av Lars 2026-12-06 i code review): rettes i egen oppfølging (`Object.create(null)` og test på begge rutene) etter at `validering.ts`-konflikten mot 2.5/2.6 er løst.
  status: Rettet 2026-12-07 (`fix/3-7a-proto-feltnavn`), med regresjonstest; venter på review.
- source_spec: `_bmad-output/implementation-artifacts/spec-3-7a-atomisk-fullforing-pa-serveren.md`
  summary: Filhodet i `shared/api.ts` sier at planen er uendret også ved `INTERNAL_ERROR`.
  evidence: Testen «feil etter vellykket rename» viser at aktivitetene kan være lagret. Eier: Elias.
  status: Lukket 2026-12-06: Elias rettet filhodet i 5779329 (2026-12-05), kommet inn med main-mergen; det står nå «500 INTERNAL_ERROR: unknown outcome; a change may have been saved». Verifisert i `shared/api.ts` på 062939a.
- source_spec: `_bmad-output/implementation-artifacts/spec-3-7a-atomisk-fullforing-pa-serveren.md`
  summary: Meldingene fra `error-handler.ts` som når `/api/review/commit`, passer ikke for fullføringen: `INTERNAL_ERROR` ber brukeren prøve igjen (kan gi dobbel lagring), `STORE_WRITE_FAILED` sier at planen er uendret, 413 ber om en mindre endring, og ugyldig JSON ber om omlasting (gjennomgangen går tapt).
  evidence: 3.7b må bruke egne tekster og behandle `INTERNAL_ERROR` som ukjent utfall. Dobbel lagring ved ukjent utfall dekkes av 3.7b-kriteriene i `epics.md`: ingen automatisk gjentakelse, sperret knapp mens kallet pågår og til planen er hentet, og sammenligning av planen (lagret / ikke funnet / uavklart). Kriteriene sier ikke hva klienten viser ved `VALIDATION_FAILED` uten `details` (413, ugyldig JSON, 403); det avgjøres i 3.7b av Sebastian, sammen med ordlyden. Eiere: Sebastian (3.7b, ordlyd) og Elias (feilhåndtereren).
- source_spec: `_bmad-output/implementation-artifacts/spec-3-7a-atomisk-fullforing-pa-serveren.md`
  summary: Origin-kontrollen er ikke verifisert i en test på denne branchen (N7).
  evidence: PR #10 er ikke i `main`. Etter at #10 er merget, merges `main` inn og `it.todo` erstattes av testen før storyen settes til ferdig. Eier: Lars.
  status: Lukket 2026-12-06: `main` merget inn og testen skrevet (se specen, N7).

## Dokumentasjonsoppfølging: godkjent mikrotekst som fortsatt er merket [FORELØPIG] (notert 2026-12-08)

- source_spec: `_bmad-output/implementation-artifacts/spec-3-3b-laste-opp-dokument-og-se-analysen-i-f6.md`
  summary: Godkjent ordlyd står fortsatt som [FORELØPIG] i `epics.md` og kodekommentarer: `MODEL_NOT_CONFIGURED` (godkjent uendret av Sebastian 2026-12-06, spec 3.3b › Godkjent ordlyd nr. 3; `epics.md` 3.3a og «Åpne punkter» nr. 5 sier [FORELØPIG, godkjennes av Sebastian]), de to 403-meldingene (godkjent 2026-12-06, nr. 4 og 5) og `ANALYSIS_TIMEOUT` (godkjent av Sebastian 2026-12-08 ifølge hans opplysning; `shared/feilkoder.ts` og `tests/shared/feilkoder.test.ts` sier fortsatt «godkjennes av Sebastian», og «Åpne punkter» nr. 5 regner den som foreløpig) (low).
  evidence: `DEMO_UNKNOWN_DOCUMENT` og `ANALYSIS_BUSY` er ført i `epics.md` med correct course 2026-12-08 (`sprint-change-proposal-2026-12-08-demo-unknown-ordlyd.md`). De øvrige tas i neste avgrensede `bmad-correct-course`; ingen endring i ordlyd eller atferd, bare merking. `ANALYSIS_TIMEOUT` hører til Story 4.2 (Elias).
