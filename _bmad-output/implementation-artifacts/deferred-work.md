# Deferred work

- source_spec: `_bmad-output/implementation-artifacts/spec-3-1-demo-modus-med-fiktive-testdokumenter-og-demo-svar.md`
  summary: Manglende eller ugyldig `manifest.json` eller svarfil i demo-modus gir rå ENOENT/SyntaxError/ZodError fra demo-adapteren i stedet for en tydelig feil (antatt medium, ikke verifisert).
  evidence: Avgjøres i Story 3.3a når pipelinen mapper adapterfeil; sjekk hva `POST /api/analyze` svarer når manifestet mangler.
  status: Avklart i Story 3.3a (presisering 5): manglende manifest gir `INTERNAL_ERROR` uten sti eller innhold i loggen.
- source_spec: `_bmad-output/implementation-artifacts/spec-3-1-demo-modus-med-fiktive-testdokumenter-og-demo-svar.md`
  summary: `TextExtractor.trekkUt` tar ikke `AbortSignal`, så et tungt PDF-uttrekk kan ikke avbrytes innenfor analysefristen (antatt medium, ikke verifisert).
  evidence: Avgjøres i Story 3.3a: mål uttrekkstid for en stor PDF under `MAX_FILE_BYTES` mot 120 s-fristen (AD-12).
  historikk: Delvis håndtert i Story 4.2 (2026-12-05): fristen gir `ANALYSIS_TIMEOUT` også under uttrekket, og sperren holdes til uttrekket er ferdig. Uttrekket kan fortsatt ikke avbrytes, synkront regnearbeid utsetter tidtakeren, og uttrekkstid for en stor PDF er ikke målt. Målingen følges opp i Story 4.3, sammen med W1 og zip-bombe-punktet (videreført 2026-12-05 ved avslutningen av 3.3a).
  status: **Vedtatt** akseptert restrisiko for v1. Foreslått av KI-agenten i Elias' økt 2026-12-11. Vedtatt av gruppen 2026-12-14: Lars (kommentar på #67 12.12 og gruppebekreftelse 14.12), Sebastian (B5–B7, kommentar på #67 13.12) og Elias (uttrykkelig godkjent 13.12; gjengitt av Lars 14.12 og bekreftet av Elias i mandat 14.12, ikke postet av ham i PR-en). Forutsetning: vedtatte krav brytes ikke. Aksepten gir ikke grunnlag for å innføre nye robusthetstiltak i v1. Begrunnelse: uttrekket kan ikke avbrytes (verken mammoth eller unpdf tar `AbortSignal`), men konsekvensen er avgrenset. Analysefristen på 120 s gir `ANALYSIS_TIMEOUT` også under uttrekket, leverandøren kalles aldri etter fristen, og planen røres ikke. Sperren (AD-8) holdes til uttrekket er ferdig, så ny analyse gir `ANALYSIS_BUSY` så lenge det varer. Tjeneren er lokal og brukes av én person (AD-8), så en hengende analyse rammer bare brukerens egen økt, og en omstart av appen løser det. Egen tråd eller prosess for uttrekket er utelukket i 4.2 og ville være ny funksjonalitet. Ingen kodeendring. Presisering (Lars): analysefristen (120 s, 130 s i klienten) garanterer ikke avbrudd av synkront arbeid, siden tidtakeren kan utsettes mens uttrekket kjører og verken mammoth eller unpdf tar `AbortSignal`; sperren (AD-8) og at leverandøren ikke kalles etter fristen avgrenser konsekvensen.
- source_spec: `_bmad-output/implementation-artifacts/spec-3-1-demo-modus-med-fiktive-testdokumenter-og-demo-svar.md`
  summary: `sammenligningsnokkel` normaliserer ikke nullbredde-tegn, myk bindestrek eller ligaturer som pdf.js kan gi, så hash og FR-28-verifisering kan feile for PDF (antatt medium, ikke verifisert).
  evidence: Avgjøres når Lars' PDF-er hashes: sammenlign uttrukket tekst fra .docx og PDF av samme innhold. Endring krever `bmad-correct-course` (spinens Tekstnormalisering).
  status: Åpen, ikke verifisert. Satt til oppfølging i Story 4.3 2026-12-05, som oppfyllelse av Lars' forutsetning for restrisikoen (valget av story er foreslått av KI-agenten).

- source_spec: `_bmad-output/implementation-artifacts/spec-3-2-aktivitetsforslag-med-feltstatus-og-verifiserte-kildeutdrag.md`
  summary: Grense for antall forslag, antall kildeutdrag og lengde på verdier i et ubetrodd råsvar (medium, ikke verifisert).
  evidence: `behandleSvar` har ingen grense; verifiseringen er O(utdrag × tekstlengde). Avgjøres i Story 4.3 (robusthet mot ubetrodd innhold) sammen med `max_tokens` i Epic 4.
  historikk: Målt i review av Story 4.3 (2026-12-07): `behandleSvar` brukte under 0,4 s på 200 forslag, med 1 eller 20 utdrag hver, mot en tekst på `MAX_TEXT_CHARS`. Ingen grense er innført; beslutningen står åpen.
  status: **Vedtatt**: ingen ekstra grense i `behandleSvar` i v1. Foreslått av KI-agenten i Elias' økt 2026-12-11. Vedtatt av gruppen 2026-12-14: Lars (kommentar på #67 12.12 og gruppebekreftelse 14.12), Sebastian (B5–B7, kommentar på #67 13.12) og Elias (uttrykkelig godkjent 13.12; gjengitt av Lars 14.12 og bekreftet av Elias i mandat 14.12, ikke postet av ham i PR-en). Forutsetning: vedtatte krav brytes ikke. Aksepten gir ikke grunnlag for å innføre nye robusthetstiltak i v1. Målt under 0,4 s på 200 forslag med opptil 20 utdrag hver mot en tekst på `MAX_TEXT_CHARS`. Råsvarets størrelse er allerede begrenset av `max_tokens` (`MAX_TOKENS` = 16 000 i `server/adapters/anthropic/index.ts`) og inputet av `MAX_TEXT_CHARS` (100 000 tegn) og `MAX_FILE_BYTES` (10 MiB). Svaret kommer fra en modell med fast tokentak, ikke fra en angriper med fri størrelse, og alle verdier og utdrag valideres og saneres uansett (Story 4.3). Foreslått som akseptert restrisiko for v1; tas opp på nytt hvis `max_tokens` økes vesentlig.
- source_spec: `_bmad-output/implementation-artifacts/spec-3-2-aktivitetsforslag-med-feltstatus-og-verifiserte-kildeutdrag.md`
  summary: Feltstatus og kildeutdrag for ekte demo-svar kontrolleres mot dekningsmatrisen når Lars' testdokumenter er i manifestet (medium, ikke verifisert).
  evidence: Manifestet er tomt; testen i `tests/server/forslag-kjede.test.ts` står som `it.todo` og låser kildeutdragene når oppføringer kommer, men feltstatusene må også sjekkes mot dekningsmatrisen.
  status: Lukket 2026-12-05: feltstatus testes mot `testdata/demo/forventet-feltstatus.json`, og en menneskelig stikkprøve med kildeutdrag er gjennomført (se specen for 3.2).

- source_spec: `_bmad-output/implementation-artifacts/spec-3-3a-analyse-api-med-tydelige-avvisninger.md`
  summary: En .docx/PDF under 10 MiB som pakker ut til svært mye tekst (zip-bombe) leses helt før `MAX_TEXT_CHARS` sjekkes, mens sperren holdes (medium, ikke verifisert).
  evidence: `TextExtractor.trekkUt` har ingen grense for utpakket størrelse. Avgjøres sammen med punktet om `AbortSignal` i uttrekket: mål minne og tid for et konstruert dokument mot 120 s-fristen i Epic 4 (Story 4.3).
  historikk: Målt i review av Story 4.3 (2026-12-07), ikke løst: en .docx på 104 KiB ga 20 millioner tegn, 5,8 s uttrekk og ca. 500 MiB økt minne. Større filer er ikke prøvd. En grense for utpakket størrelse krever en beslutning (grenseverdi og feilkode).
  status: `.docx`-delen lukket (`MAX_DOCX_UNPACKED_BYTES`, `MAX_DOCX_TAGS` og `MAX_DOCX_MARKUP` i `shared/grenser.ts`; se punktet om `spec-docx-utpakket-grense.md` under). PDF-delen er vedtatt akseptert som restrisiko for v1 (gruppen 2026-12-14; se under). DOCX-grensene og `jszip` 3.10.2 som direkte avhengighet er godtatt av arkitektureier (Elias) i review på #44, 2026-12-08.

- source_spec: `_bmad-output/implementation-artifacts/spec-3-3a-analyse-api-med-tydelige-avvisninger.md`
  summary: `DEMO_UNKNOWN_DOCUMENT` viser til testdokumentene «som er beskrevet i README», men README beskriver dem ikke ennå (re-review av PR #10, W2).
  evidence: Rettes i Story 3.9 (README) eller ved ny ordlyd i Story 3.3b.
  status: løst (kontrollert 14.12.2026): README beskriver testdokumentene og viser til `testdata/README.md`.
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
  status: Oppdatert 2026-12-14: den ekte modellen er siden brukt gjennom samme adapter (SM-3 2026-12-12, TEKNISK-03 2026-12-13). Den spesifikke kontrollen i «Manual checks» er ikke utført; gruppen avgjør om dette er tilstrekkelig (code review 2026-12-14).
- source_spec: `_bmad-output/implementation-artifacts/spec-4-1-analysere-dokument-med-anthropic-sprakmodellen.md`
  summary: Akseptansekriteriene «årshjulet virker» og «gjennomgangen i F7 virker som i demo-modus» kan ikke prøves ennå.
  evidence: Årshjulet (Story 1.3, PR #13) og opplasting med gjennomgang (Story 3.3b og 3.4) er ikke i `main`. Verifiseres manuelt når de er merget.
  status: Oppdatert 2026-12-14: Story 1.3, 3.3b og 3.4 er på `main`, så kriteriene kan prøves. Bevis i vanlig modus er ikke ført (code review 2026-12-14).
- source_spec: `_bmad-output/implementation-artifacts/spec-4-1-analysere-dokument-med-anthropic-sprakmodellen.md`
  summary: En avkuttet eller avvist modellrespons gir bare `ANALYSIS_FAILED`; `stop_reason` skiller ikke årsakene for mislykkede eval-kjøringer.
  evidence: Vurderes i Story 4.4 før kjøringene til SM-3.

- source_spec: `_bmad-output/implementation-artifacts/spec-3-3a-analyse-api-med-tydelige-avvisninger.md`
  summary: Ordlyden [FORELØPIG] for `DEMO_UNKNOWN_DOCUMENT`, `ANALYSIS_BUSY`, `MODEL_NOT_CONFIGURED` og de to 403-meldingene (`server/http/host-check.ts`, `server/http/origin-check.ts`) er ikke godkjent av Sebastian.
  evidence: Avgjøres i Story 3.3b (eget akseptansekriterium i `epics.md`), sammen med punktene om README-henvisningen og plasseringen av meldingstekster.
  status: Åpen, overført til Story 3.3b 2026-12-05. Elias Wahlquist Sønsteng og Sebastian Byfuglien har godkjent utsettelsen; meddelt av Lars Tellef Risøy 2026-12-05. Det er ikke funnet skriftlig godkjenning fra dem i PR #8–10.

## Story 3.7a (atomisk fullføring)

- source_spec: `_bmad-output/implementation-artifacts/spec-3-7a-atomisk-fullforing-pa-serveren.md`
  summary: `strukturdetaljer` mister feltnavnet når det ukjente feltet heter `__proto__`.
  evidence: Prøvd i review 4.12: svaret er `{ indeks, felt: {} }`. Gjelder også `POST /api/activities` og fantes før storyen. Eier: Lars (3.7a-eier; avgjort av Lars 2026-12-06 i code review): rettes i egen oppfølging (`Object.create(null)` og test på begge rutene) etter at `validering.ts`-konflikten mot 2.5/2.6 er løst.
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

## Samlet oppgave: validering av planfilen ved lesing (besluttet utsatt 2026-12-05)

- source_spec: `_bmad-output/implementation-artifacts/spec-1-4-kategorifordeling-og-tegnforklaring.md`
  summary: `json-store` godtar ved lesing ugyldige eller omvendte datoer, kategorier utenfor listen og dupliserte id-er, så en håndredigert planfil kan gi feil antall, skjulte aktiviteter eller feil oppslag (medium). Løses samlet på lagringsnivå, ikke i visningskomponentene.
  evidence: Review PR #13, #22 (M1), #25 og #27 (Sebastian). Foreslått løsning, støttet av Lars 2026-12-05: valider ved lesing med reglene i `shared/` og svar `STORE_CORRUPT` uten å overskrive filen; regresjonstest for hvert tilfelle. Presisering av AD-3 som avklares med Elias (arkitektur). Erstatter de enkeltvise punktene om dette. Ingen implementering nå. Bare håndredigerte filer rammes.

## Deferred from: bmad-build (2026-12-05) of spec-2-2-aktiviteter-i-manedsrutenettet.md

- source_spec: `_bmad-output/implementation-artifacts/spec-2-2-aktiviteter-i-manedsrutenettet.md`
  summary: Layout for blokker over flere dager (bredde, linjer, z-rekkefølge) har ingen utført test.
  evidence: jsdom gjør ingen layout; må kontrolleres manuelt i Edge og Chrome før 2.2 settes til `done`. Eier: Lars.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-2-aktiviteter-i-manedsrutenettet.md`
  summary: Skjermleser i tabellnavigasjon kan oppfatte dag 2 og utover av en flerdagsaktivitet som ledig.
  evidence: Uverifisert (middels hvis det stemmer): prøves med Narrator; ved funn avgjør Sebastian og Lars tekst eller struktur.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-2-aktiviteter-i-manedsrutenettet.md`
  summary: Aktiviteter med ugyldig eller omvendt periode i en håndredigert planfil telles i årshjulet, men vises ikke i rutenettet.
  evidence: `json-store` kontrollerer bare at datoene er strenger.

## Deferred from: bmad-build (2026-12-05) of spec-2-3-dagsoversikt.md

- source_spec: `_bmad-output/implementation-artifacts/spec-2-3-dagsoversikt.md`
  summary: FR-13-scenariet i testene avviker én dag fra F2-mocken for «Førstehjelpskurs».
  evidence: Rekkefølgen start, slutt, tittel gir ellers sen start 19.03 og bare tre aktiviteter uten blokk; presiseres i `epics.md` eller mocken ved neste correct-course.

## Deferred from: bmad-build (2026-12-05) of spec-2-4-apne-aktivitetsdetaljer.md

- source_spec: `_bmad-output/implementation-artifacts/spec-2-4-apne-aktivitetsdetaljer.md`
  summary: Fokusretur når den åpne aktiviteten flyttes til en annen dag (ny knapp i DOM).
  evidence: Gjelder fra 2.5: slå opp aktiviteten på nytt før reservefokus.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-4-apne-aktivitetsdetaljer.md`
  summary: Narrator kan lese bare «Aktivitetsdetaljer» ved åpning.
  evidence: Uverifisert; prøves manuelt. Eier: Lars.

## Deferred from: bmad-build review (2026-12-03) of spec-1-6-feltvalidering-feiloppsummering-og-merknadsgrense.md

- source_spec: `_bmad-output/implementation-artifacts/spec-1-6-feltvalidering-feiloppsummering-og-merknadsgrense.md`
  summary: Avklares lagringsutfallet mens «Forkaste endringene?» står, får meldingen øverst ikke fokus, og den blir kanskje ikke lest opp når skjemaet vises igjen (maybe-false; medium hvis det stemmer, ikke verifisert).
  evidence: Fokus kan ikke settes på skjult innhold. Avgjøres ved å prøve i Windows Narrator: «Avbryt» under henting, vent på svaret, «Fortsett redigeringen».

- source_spec: `_bmad-output/implementation-artifacts/spec-1-6-feltvalidering-feiloppsummering-og-merknadsgrense.md`
  summary: Omlasting, lukking av fanen og tilbakeknappen forkaster et endret eller uavklart skjema uten spørsmål (low).
  evidence: Ingen `beforeunload`-håndtering i klienten; slik også i 1.5. Story 1.6 gjelder «Avbryt» og Esc.

- source_spec: `_bmad-output/implementation-artifacts/spec-1-6-feltvalidering-feiloppsummering-og-merknadsgrense.md`
  summary: Observert ustabilitet i `tests/client/NyAktivitetModal.test.tsx` (løst 2026-12-03: ubesvarte skrivekall nådde klientfristen i en senere test; se «Review Findings» i spesifikasjonen).
  evidence: Sett én gang 2026-12-03 under retting etter review: to tester som bruker `lagreMedUkjentUtfall` (den nye «Lagre likevel»-testen for holdt Enter og «etter ukjent utfall (etter «ikke funnet»)») fikk to GET-kall der ett var ventet. Ikke gjenskapt i 10 kjøringer av filen eller i full kjøring (742 tester).

## Deferred from: code review (2026-12-03) of spec-1-6-feltvalidering-feiloppsummering-og-merknadsgrense.md

- source_spec: `_bmad-output/implementation-artifacts/spec-1-6-feltvalidering-feiloppsummering-og-merknadsgrense.md`
  summary: Enter i et første felt som selv har feil, flytter ikke fokus; skjermleser får kanskje ikke vite at lagringen stoppet (maybe-false; medium hvis det stemmer, ikke verifisert).
  evidence: `focus()` på elementet som alt har fokus gir ingen hendelse, og oppsummeringen har ingen `aria-live`. Prøves i Windows Narrator: Enter i tomt «Tittel».

- source_spec: `_bmad-output/implementation-artifacts/spec-1-6-feltvalidering-feiloppsummering-og-merknadsgrense.md`
  summary: Tillegg til punktet om utfall bak «Forkaste endringene?»: fokus kan gå tilbake til knappen som nå heter «Lagre likevel» (maybe-false; medium, ikke verifisert).
  evidence: Advarselen står synlig øverst. Skal fokus heller til meldingen, må matriseraden «Fortsette» forhandles på nytt.

- source_spec: `_bmad-output/implementation-artifacts/spec-1-6-feltvalidering-feiloppsummering-og-merknadsgrense.md`
  summary: I Safari kan datovelgeren lukkes straks etter museklikk på velgerknappen (maybe-false; medium hvis det stemmer, ikke verifisert).
  evidence: Safari gir ikke knapper fokus ved klikk; fokus går trolig til dialogen, og den utsatte lukkingen kjører etter klikket. Prøves i Safari-stikkprøven (AD-12). Mulig rettelse: gi knappen fokus ved `mousedown`.
- source_spec: `_bmad-output/implementation-artifacts/spec-1-3-arshjul-antall-per-maned-og-kalenderar.md`
  summary: Klikk på en måned med mus flytter hjulets tabulatorstopp, og testen med `fireEvent.click` fanger det ikke.
  evidence: Review PR #13 (Elias, A2). Ikke et AC-brudd; ingen synlig ring. Ansvar: Lars. Oppfølging: manuell kontroll E3; avgjøres sammen med Story 2.1, som gjør månedene aktiverbare.
- source_spec: `_bmad-output/implementation-artifacts/spec-1-5-opprette-aktivitet-i-skjema.md`
  summary: Meldingsstripens `aria-live` omfatter også knappene, så de kan leses opp i hver kunngjøring.
  evidence: Review PR #14 (Elias, A2; Sebastian, punkt 4). Ikke-blokkerende til bekreftet i Narrator (Lars 4.12: ingen spekulativ rettelse). Ansvar: Lars. Oppfølging: manuell kontroll D3b.
- source_spec: `_bmad-output/implementation-artifacts/spec-1-5-opprette-aktivitet-i-skjema.md`
  summary: Ukedagsnavn, månedsoverskrift og dagknappenes etikett i datovelgeren er ikke merket [FORELØPIG].
  evidence: Review PR #14 (Elias, A4). Bare merking av mikrotekst. Ansvar: Sebastian, i samlet gjennomgang av mikrotekst i 1.3–1.6.
- source_spec: `_bmad-output/implementation-artifacts/spec-1-5-opprette-aktivitet-i-skjema.md`
  summary: 413 viser «Lagringsforsøket mislyktes. Prøv igjen.» uten årsak, og et nytt forsøk gir samme svar.
  evidence: Review PR #14 (Elias, U1). Hører til åpent punkt 9 (grense for tittel). Ansvar: Lars, ved avklaring av punkt 9.
- source_spec: `_bmad-output/implementation-artifacts/spec-1-5-opprette-aktivitet-i-skjema.md`
  summary: Datoinntasting godtar bare `dd.mm.åååå`, og datovelgeren mangler Home/End/PageUp/PageDown.
  evidence: Review PR #14 (Elias, U3). AC krever bare piltaster, Enter og Esc. Ansvar: Lars; senere forbedring.
- source_spec: `_bmad-output/implementation-artifacts/spec-1-5-opprette-aktivitet-i-skjema.md`
  summary: Låste tekstfelt bruker `readonly`, ikke `aria-disabled` som spesifikasjonens ordlyd.
  evidence: Review PR #14 (Elias, U4). Valget er begrunnet i Design Notes. Ansvar: Lars; presiseres ved `bmad-correct-course`.

## Deferred from: bmad-build (2026-12-05) of spec-2-5-redigere-aktivitet.md

- source_spec: `_bmad-output/implementation-artifacts/spec-2-5-redigere-aktivitet.md`
  summary: «Aktiviteten kan være lagret» og uavklart-teksten passer dårlig ved redigering.
  evidence: Mikrotekst; Sebastian.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-5-redigere-aktivitet.md`
  summary: Forkasting under henting etter ukjent utfall, så ny redigering, kan overskrive et sent lagret forsøk.
  evidence: Ingen konfliktkontroll i v1.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-5-redigere-aktivitet.md`
  summary: Origin-test for `PUT /api/activities/:id` er `it.todo`.
  evidence: Må verifiseres før 2.5 settes til `done`; krever PR #10 i `main`. Eier: Lars.
  status: Lukket 2026-12-06: testen skrevet etter at `main` med PR #10 kom inn (se specen).
- source_spec: `_bmad-output/implementation-artifacts/spec-2-5-redigere-aktivitet.md`
  summary: «Endringene er lagret.» kan være utenfor synlig område når fokus går til «Rediger».
  evidence: Uverifisert; prøves i lavt vindu med lang merknad.
  status: Lukket 2026-12-06 (B21): bekreftelsen flyttet ned til knappene og rulles til synlig område; H5 (1366×600, Edge) viser meldingen innenfor vinduet. Se specen.

## Deferred from: bmad-build (2026-12-05) of spec-2-6-slette-aktivitet-med-bekreftelse.md

- source_spec: `_bmad-output/implementation-artifacts/spec-2-6-slette-aktivitet-med-bekreftelse.md`
  summary: Origin-test for `DELETE /api/activities/:id` er `it.todo`.
  evidence: Må verifiseres før 2.6 settes til `done`; krever PR #10 i `main`. Eier: Lars.
  status: Lukket 2026-12-06: testen skrevet etter at `main` med PR #10 kom inn (se specen).

- source_spec: `_bmad-output/implementation-artifacts/spec-2-6-slette-aktivitet-med-bekreftelse.md`
  summary: `epics.md` nevner en egen visning «slettefeil», og F5-wireframen har anførselstegn i slettemeldingen; koden følger matrisen og `epics.md`-ordlyden.
  evidence: Føres ved `bmad-correct-course`.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-6-slette-aktivitet-med-bekreftelse.md`
  summary: Bekreftes slettingen etter «Avbryt», kan fokus gå til dagsoversiktens overskrift selv om F3 ble åpnet fra rutenettet.
  evidence: Sjeldent forløp; vurderes ved manuell kontroll.

## Deferred from: PR review (2026-12-05) of spec-2-5-redigere-aktivitet.md

- source_spec: `_bmad-output/implementation-artifacts/spec-2-5-redigere-aktivitet.md`
  summary: Redigeres samme aktivitet i to faner, vinner siste lagring og overskriver den første uten varsel (medium; restrisiko akseptert for v1 av Lars 2026-12-05).
  evidence: Review PR #28 (Sebastian, M1). `oppdaterAktivitet` erstatter alle felt. Spinen («Samtidige faner»: ingen låsing eller synkronisering i v1) og spesifikasjonens «Never» utelukker versjons- og konfliktkontroll. Dekket av test i `tests/server/activities-put.test.ts`. Restrisikoen dokumenteres i README under Story 3.9.
## Samlet oppgave: validering av planfilen ved lesing (besluttet utsatt 2026-12-05)

- source_spec: `_bmad-output/implementation-artifacts/spec-1-4-kategorifordeling-og-tegnforklaring.md`
  summary: `json-store` godtar ved lesing ugyldige eller omvendte datoer, kategorier utenfor listen og dupliserte id-er, så en håndredigert planfil kan gi feil antall, skjulte aktiviteter eller feil oppslag (medium). Løses samlet på lagringsnivå, ikke i visningskomponentene.
  evidence: Review PR #13, #22 (M1), #25 og #27 (Sebastian). Foreslått løsning, støttet av Lars 2026-12-05: valider ved lesing med reglene i `shared/` og svar `STORE_CORRUPT` uten å overskrive filen; regresjonstest for hvert tilfelle. Presisering av AD-3 som avklares med Elias (arkitektur). Erstatter de enkeltvise punktene om dette. Ingen implementering nå. Bare håndredigerte filer rammes.

## Deferred from: manuell kontroll (2026-12-05) of spec-1-5-opprette-aktivitet-i-skjema.md

- source_spec: `_bmad-output/implementation-artifacts/spec-1-5-opprette-aktivitet-i-skjema.md`
  summary: Windows Narrator leste ikke meldingsstripen etter lagring (D2, tilgjengelighetsavvik; medium). Story 1.5 krever at meldingen annonseres via `aria-live` (`epics.md`).
  evidence: Manuell kontroll av Lars 2026-12-05 i Edge på `d3394eb`, gjentatt test: Narrator leste starten av nettsiden, med årshjulet og «Ny aktivitet», men ikke stripen. D3b (knappenavn i stripen) er ikke særskilt bekreftet. Årsaken er ikke undersøkt. Lars: ingen kodeendring nå; vurderes sammen med de øvrige tilgjengelighetsfunnene før endelig godkjenning. Ansvar: Lars.
  status: Rettet 2026-12-06 under mandat B9 (meldingen settes inn to animasjonsrammer etter at bakgrunnen er aktiv igjen; se specens Spec Change Log). Gjenstår: Narrator-kontroll i Edge og Chrome (D2 og D3b).

## Deferred from: code review (2026-12-06) of spec-2-5-redigere-aktivitet.md

- source_spec: `_bmad-output/implementation-artifacts/spec-2-5-redigere-aktivitet.md`
  summary: «Avbryt» lukker uten «Forkaste endringene?» når alle felt er tilbakestilt til startverdiene etter ukjent utfall, selv om det tidligere forsøket kan være lagret (low).
  evidence: Edge Case Hunter. Samme `erEndret`-regel som i 1.5 (`AktivitetSkjema.lukk`); ikke innført av 2.5.
## Deferred from: code review of spec-2-2-aktiviteter-i-manedsrutenettet.md (2026-12-06)

- source_spec: `_bmad-output/implementation-artifacts/spec-2-2-aktiviteter-i-manedsrutenettet.md`
  summary: Den samlede KI-loggen `docs/ki-logg/2026-12-05-implementering-2-2-til-2-6.md` sier «ucommittet» og «ingenting pushet» og dekker flere stories enn 2.2 (low, dokumentasjon).
  evidence: Funn fra Blind Hunter og Acceptance Auditor; commitene b3fd1f7 og 16bf8d4 er pushet. Må rettes av gruppemedlemmet som kontrollerer KI-loggen før landing.
## Deferred from: code review of spec-2-1-zoome-til-manedsvisning-med-iso-uker.md (2026-12-06)

- source_spec: `_bmad-output/implementation-artifacts/spec-2-1-zoome-til-manedsvisning-med-iso-uker.md`
  summary: De fire avvikene i 2.1 (heltalls-ISO-uker uten `date-fns`, `isoUke` gir `{ uke, ar }`, `ukerIManed`, tomt rutenett i tom måned) er godkjent av Lars 2026-12-04, men ikke ført i `epics.md` og arkitekturen (low).
  evidence: `epics.md` og senere stories nevner fortsatt `aar` og `ukerIMaaned`; rettes med `bmad-correct-course` før 2.2 bygger på funksjonene. Elias er bare informert; ingen bekreftelse registrert.

## Deferred from: code review of spec-2-3-dagsoversikt.md (2026-12-06, B24)

- source_spec: `_bmad-output/implementation-artifacts/spec-2-3-dagsoversikt.md`
  summary: Radens tilgjengelige navn i dagsoversikten («tittel, fullt kategorinavn, periode») har ikke den synlige koden «[U]» og skilletegnet «·» (WCAG 2.5.3 «label in name»; low–medium). Samme sak som blokkenes navn i 2.2 (`spec-2-2-aktiviteter-i-manedsrutenettet.md`, åpen decision-needed); ikke ført som egen oppføring for 2.2 her.
  evidence: Funn fra Blind Hunter og Acceptance Auditor. Lars besluttet 2026-12-06 (B19/B20) at tilgjengelige navn for blokker (2.2) og rader (2.3) avklares samlet med Sebastian (UX), særlig forholdet mellom synlig tekst, kategorikoder og WCAG 2.5.3, og at det ikke gjøres kodeendring før avklaringen. Navnet er [FORELØPIG]. Beslutningen regnes ikke som løst.
  status: Løst på `main` (kontrollert 2026-12-14): radnavnet bygger på de synlige linjene, med koden («tittel, periode · [U], kategorinavn», `cef12b2`), og blokknavnet i 2.2 begynner med «Tittel [kode]». Pilteksten «← forts.»/«forts. →» sies med ord. Ordlyden er fortsatt merket [FORELØPIG].



## Deferred from: manuell kontroll (2026-12-06) av spec-1-5-opprette-aktivitet-i-skjema.md (testcommit 78f1fee)

- source_spec: `_bmad-output/implementation-artifacts/spec-1-5-opprette-aktivitet-i-skjema.md`
  summary: N4 (D3): ved mislykket lagring leser Windows Narrator først sidetittelen «Årshjul – arbeidstittel» fra bakgrunnen, deretter feilmeldingen, selv om skjemaet er åpent (forstyrrende opplesing; lav til medium).
  evidence: Manuell kontroll av Lars 2026-12-06, Edge 158.0.4370.61, Narrator, commit `78f1fee`. Feilmeldingen ble lest, så AC «kan nås med tastatur og skjermleser» er oppfylt. Automatisk diagnose (Playwright, Edge): DOM-fokus er hele tiden inne i dialogen (`Lagre` → feilmeldingen), bakgrunnen er `inert`, fokus er aldri på `body`. Sannsynlig årsak er Narrators leseposisjon ved programmatisk fokusflytting; ikke bekreftet. Lars' beslutning 2026-12-06: ingen kodeendring nå.
  status: Utsatt. Følges opp i Story 3.10 (skjermlesersjekklisten). Ansvar: Lars.
- source_spec: `_bmad-output/implementation-artifacts/spec-1-5-opprette-aktivitet-i-skjema.md`
  summary: N2 (D2): lagringsbekreftelsen leses automatisk, men med noe forsinkelse når annen opplesing pågår.
  evidence: Manuell kontroll av Lars 2026-12-06 (Narrator, Edge). D2-rettelsen `d6e211a` virker. Antatt normal køoppførsel i Narrator; ingen handling.
  status: Notert, ingen handling.

## Deferred from: manuell kontroll (2026-12-06) av spec-1-6-feltvalidering (testcommit 78f1fee)

- source_spec: `_bmad-output/implementation-artifacts/spec-1-6-feltvalidering-feiloppsummering-og-merknadsgrense.md`
  summary: N8 (D7): etter «Avbryt» under henting og «Fortsett redigeringen» går Narrator tilbake til bakgrunnen i stedet for skjemaet (lav til medium).
  evidence: Manuell kontroll av Lars 2026-12-06, Edge 158, Narrator, `78f1fee`. Automatisk diagnose: DOM-fokus går «Hent planen på nytt» → meldingen → «Avbryt» → «Fortsett redigeringen» → «Avbryt», alt inne i dialogen. Antas å ha samme årsak som N4. Lars' beslutning 2026-12-06: ingen kodeendring nå.
  status: Utsatt. Følges opp i Story 3.10. Ansvar: Lars.

## Deferred from: code review (2026-12-07) of spec-2-1-zoome-til-manedsvisning-med-iso-uker

- source_spec: `_bmad-output/implementation-artifacts/spec-2-1-zoome-til-manedsvisning-med-iso-uker.md`
  summary: Navigasjonsknappene i månedsnavigasjonen har ingen hover-markering, så det vises ikke at pil og månedsnavn er én kontroll (lav).
  evidence: `client/src/maned/Manedsnavigasjon.css` har gjennomsiktig kant, bakgrunnsfarge og ingen `:hover`-regel. Fantes også med fire knapper; ny stil er et UX-valg.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-1-zoome-til-manedsvisning-med-iso-uker.md`
  summary: Mocken `key-f2-manedsvisning.html` viser fortsatt fire knapper uten åpent oppfølgingspunkt (lav).
  evidence: Spec Change Log og UX-memloggen 2026-12-07 sier at mocken ikke er endret. Spinene går foran mocken.

- source_spec: `_bmad-output/implementation-artifacts/spec-4-2-tidsgrense-nytt-forsok-og-feilmeldinger-ved-analyse.md`
  summary: F6-kriteriene i Story 4.2 gjenstår: tilstanden for feilet analyse ved `ANALYSIS_TIMEOUT`, «Prøv igjen» og «Lukk»/Esc med fokusretur, og at klientens ventetid (`ANALYSIS_CLIENT_WAIT_MS`) gir samme tilstand (valgt av Elias 2026-12-05).
  evidence: F6 bygges i Story 3.3b, som ikke er startet. Tas i egen PR etter 3.3b; Story 4.2 står `in-progress` til da.
  status: Oppdatert 2026-12-08 (Sebastian): 3.3b er implementert på `feat/3-3b-opplasting-og-f6` (status `review`; ingen PR ennå, branchen er stablet på #13 → #14 → #21). F6 viser i dag serverens `ANALYSIS_TIMEOUT`-melding med «Prøv igjen»; klientens ventetid og 4.2-kriteriene for F6 er fortsatt Elias' og gjenstår.
  oppdatering: 2026-12-14: klientfristen er levert i PR #66 (`tests/client/analyser-frist.test.ts`), og F6 viser samme tilstand som ved serverens tidsavbrudd.

- source_spec: `_bmad-output/implementation-artifacts/spec-4-2-tidsgrense-nytt-forsok-og-feilmeldinger-ved-analyse.md`
  summary: Kobler klienten fra under en analyse, avbrytes ikke analysen, så sperren holdes til fristen, og et nytt forsøk kan sende et betalt kall som ingen får svaret på (low).
  evidence: `server/http/analyze.ts` har siden 3.3a sendt et signal som aldri avbrytes; kjernen støtter allerede avbrudd fra kalleren. Vurderes sammen med F6 i Story 3.3b.
  historikk: Vurdert 2026-12-08 (Sebastian, 3.3b-eier): implementeres ikke i 3.3b. 3.3b forbyr serverendringer, klientfrist og avbryt-knapp, og F6 kan ikke lukkes under analysen, så ingen 3.3b-kriterier brytes. Anbefalt fulgt opp i Story 4.2 (Elias); ansvaret er ikke bekreftet av Elias ennå.
  status: Håndtert 2026-12-08 på serveren: `server/http/analyze.ts` avbryter analysen når tilkoblingen lukkes før svaret er sendt (`tests/server/analyze-frakobling.test.ts`). Et pågående tekstuttrekk kan fortsatt ikke avbrytes og holder sperren til det er ferdig (AD-8).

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

## Story 3.3b (opplasting og F6)

- source_spec: `_bmad-output/implementation-artifacts/spec-3-3b-laste-opp-dokument-og-se-analysen-i-f6.md`
  summary: Med F7 aktiv i F2 finnes to `h1` (månedsoverskriften i toppfeltet og «Gjennomgang av forslag»).
  evidence: `Manedsnavigasjon.tsx:52` ligger i toppfeltet, mens `Gjennomgang.tsx` rendrer `h1` i `main`. Midlertidig F7 uten vei ut; rettes sammen med navigasjon i 3.6.

## Dokumentasjonsoppfølging: godkjent mikrotekst som fortsatt er merket [FORELØPIG] (notert 2026-12-08)

- source_spec: `_bmad-output/implementation-artifacts/spec-3-3b-laste-opp-dokument-og-se-analysen-i-f6.md`
  summary: Godkjent ordlyd står fortsatt som [FORELØPIG] i `epics.md` og kodekommentarer: `MODEL_NOT_CONFIGURED` (godkjent uendret av Sebastian 2026-12-06, spec 3.3b › Godkjent ordlyd nr. 3; `epics.md` 3.3a og «Åpne punkter» nr. 5 sier [FORELØPIG, godkjennes av Sebastian]), de to 403-meldingene (godkjent 2026-12-06, nr. 4 og 5) og `ANALYSIS_TIMEOUT` (godkjent av Sebastian 2026-12-08 ifølge hans opplysning; `shared/feilkoder.ts` og `tests/shared/feilkoder.test.ts` sier fortsatt «godkjennes av Sebastian», og «Åpne punkter» nr. 5 regner den som foreløpig) (low).
  evidence: `DEMO_UNKNOWN_DOCUMENT` og `ANALYSIS_BUSY` er ført i `epics.md` med correct course 2026-12-08 (`sprint-change-proposal-2026-12-08-demo-unknown-ordlyd.md`). De øvrige tas i neste avgrensede `bmad-correct-course`; ingen endring i ordlyd eller atferd, bare merking. `ANALYSIS_TIMEOUT` hører til Story 4.2 (Elias).

## Deferred from: code review of spec-3-4-gjennomga-forslag-med-kildeutdrag.md (2026-12-08)

- source_spec: `_bmad-output/implementation-artifacts/spec-3-4-gjennomga-forslag-med-kildeutdrag.md`
  summary: Verdiformatet i `GjennomgangTilstand.forslag` (ISO) passer ikke uten videre til F4-feltene som 3.5 skal bruke; skrives tastet tekst inn i `forslag`, kan `feltarsak` gi en annen status enn den lagrede og vise «! Må rettes: Ugyldig» uten årsak (medium, gjelder 3.5).
  evidence: `client/src/analyse/gjennomgangstilstand.ts:18` lagrer ISO; `client/src/aktivitet/felter/Datofelt.tsx:20-21` holder teksten slik den er tastet. Avklares med Elias før CHECKPOINT 1 for 3.5: ISO kontra visningsformat, én autoritativ kilde for redigerbare verdier, validering og årsakstekster, markering av felt endret av bruker, fokusmål etter godkjenning/avvisning. Ført som «Åpne punkter» nr. 14 i `epics.md`. Beslutning: DEFER (Sebastian Byfuglien, 2026-12-08).

## Deferred from: code review of spec-4-3-robusthet-mot-ubetrodd-innhold-og-prompt-injection.md (2026-12-08)

- AC2 (F7), AC3, AC5, AC7 og rendringstesten i Story 4.3 gjenstår til 3.3b, 3.4, 3.7b og manuell kjøring mot ekte modell (medium).
- Grensene for råsvarets og utpakket dokuments størrelse har ingen eier eller frist; 104 KiB `.docx` ga ca. 500 MiB minnebruk (medium).

- source_spec: `_bmad-output/implementation-artifacts/spec-docx-utpakket-grense.md`
  summary: `.docx`-delen av zip-bombe-punktet fra 3.3a er håndtert; PDF har ingen tilsvarende minnegrense, og tekstuttrekket kan ikke avbrytes.
  evidence: `server/adapters/tekstuttrekk/index.ts` kontrollerer bare `.docx`; verken `unpdf` eller mammoth får et `AbortSignal`.
  status: **Vedtatt** akseptert restrisiko for v1. Foreslått av KI-agenten i Elias' økt 2026-12-11. Vedtatt av gruppen 2026-12-14: Lars (kommentar på #67 12.12 og gruppebekreftelse 14.12), Sebastian (B5–B7, kommentar på #67 13.12) og Elias (uttrykkelig godkjent 13.12; gjengitt av Lars 14.12 og bekreftet av Elias i mandat 14.12, ikke postet av ham i PR-en). Forutsetning: vedtatte krav brytes ikke. Aksepten gir ikke grunnlag for å innføre nye robusthetstiltak i v1. Eksisterende rammer for PDF: `MAX_FILE_BYTES` (10 MiB) avviser store filer straks, `MAX_TEXT_CHARS` (100 000 tegn) avviser for lang tekst etter uttrekket, analysefristen på 120 s gir `ANALYSIS_TIMEOUT`, og sperren hindrer parallelle analyser (AD-8). `.docx` er et zip-arkiv med kjent oppblåsingsrisiko og har derfor egne grenser for utpakket størrelse; en PDF har ikke samme utpakkingsmekanisme på filnivå, og det er ikke påvist en PDF under 10 MiB som gir uforholdsmessig minnebruk (ikke målt, bare resonnert). Restrisiko: en konstruert PDF kan gi mye tekst eller regnetid før `MAX_TEXT_CHARS` sjekkes. Konsekvensen er avgrenset til en lokal app med én bruker (feil og omstart, ingen datalekkasje, planen uendret). Måling av en konstruert PDF og en grense for den krever ny feilkode og ny story via `bmad-correct-course`; ikke gjort i v1. Presisering (Lars): fil- og tokenbegrensningene (`MAX_FILE_BYTES`, `MAX_TEXT_CHARS`, `max_tokens`) begrenser ikke nødvendigvis utpakket PDF-innhold eller arbeidet uttrekket gjør; en liten fil kan gi mye utpakket innhold, og tekstgrensen avviser først etter uttrekket.

## Deferred from: code review of spec-3-5-redigere-godkjenne-og-avvise-forslag.md (2026-12-09)

- source_spec: `_bmad-output/implementation-artifacts/spec-3-5-redigere-godkjenne-og-avvise-forslag.md`
  summary: Å velge en dato i datovelgeren i F7 (`ForslagsDatofelt`), at en åpen velger ikke følger med til neste forslag, og `kontroll` kontra `feil` i `Feltramme` har ingen egne tester (low).
  evidence: Datovelgeren er F4s og dekket der; F7 bruker `key={aktivt.id}`. Tas i 3.10 eller manuell kontroll.

## Deferred from: code review of spec-3-3b-laste-opp-dokument-og-se-analysen-i-f6.md (2026-12-09)

- source_spec: `_bmad-output/implementation-artifacts/spec-3-3b-laste-opp-dokument-og-se-analysen-i-f6.md`
  summary: `epic-3-context.md` er komprimert og sier at «Prøv igjen» bare er primær ved `ANALYSIS_FAILED`/`MODEL_NOT_CONFIGURED`. Det strider mot beslutning B i 3.3b. Konteksten mangler også at for stor fil avvises straks, «Analyserer «filnavn» …» i aria-live, at dokumentet aldri lagres i nettleseren, og WCAG 1.4.3 (low).
  evidence: Det er agentkontekst; `epics.md` styrer. Rettes ved neste kompilering av epic-3-konteksten.
- source_spec: `_bmad-output/implementation-artifacts/spec-3-3b-laste-opp-dokument-og-se-analysen-i-f6.md`
  summary: Under aktiv gjennomgang er «Last opp dokument» skjult (`App.tsx`, `gjennomgang === null && …`). UX-DR31 og AC-en i 3.6 krever at den er synlig, men utilgjengelig, med forklaring (low).
  evidence: 3.3b viser bare F7 uten vei ut. Overgangen fra skjult til utilgjengelig gjøres i 3.6.
- source_spec: `_bmad-output/implementation-artifacts/spec-3-3b-laste-opp-dokument-og-se-analysen-i-f6.md`
  summary: Kommentaren over `MODEL_NOT_CONFIGURED` i `shared/feilkoder.ts` sier fortsatt «[FORELØPIG, godkjennes av Sebastian]». I tillegg sier `deferred-work.md` (3.3b-punktet) fortsatt «ingen PR ennå» (low).
  evidence: Samles med «Dokumentasjonsoppfølging: godkjent mikrotekst som fortsatt er merket [FORELØPIG]» over.

## Deferred from: code review of spec-3-6-gjennomgangen-holdes-aktiv-pa-tvers-av-visninger.md (2026-12-09)

- source_spec: `_bmad-output/implementation-artifacts/spec-3-6-gjennomgangen-holdes-aktiv-pa-tvers-av-visninger.md`
  summary: Går brukeren fra F7 til F1 mens planen ikke er hentet (henter eller feil), finnes det ingen hjul som kan ta fokus, og fokus faller til `body` (low).
  evidence: `tilArsvisning` løser det med «Ny aktivitet», men den knappen finnes ikke i F7. Trenger en fokusvei, for eksempel «Gå til gjennomgangen». Tas i 3.10 (tastaturkontroll).
  status: løst i kode (kontrollert 14.12.2026): `tilArshjuletFraGjennomgang` i `client/src/App.tsx` gir «Ny aktivitet» fokus når hjulet mangler. Ikke testet separat for veien F7→F1; `FullforingIApp.test.tsx` dekker F8.


## Deferred from: bmad-build av spec-3-11-ux-polering-av-kjerneflyten.md (2026-12-13)

- source_spec: `_bmad-output/implementation-artifacts/spec-3-11-ux-polering-av-kjerneflyten.md`
  summary: `App.test.tsx › når og viser 1999 og 2100` går noen ganger ut på tid (5 s) i full kjøring, så `npm test` er ikke pålitelig grønn lokalt (medium).
  evidence: Sett på `daad55e` før Story 3.11 og i to fulle kjøringer 13.12; består alene og med `--testTimeout=30000`. Se `story-3-11-gjennomforing.md` kap. 7, 11 og 15.
- source_spec: `_bmad-output/implementation-artifacts/spec-3-11-ux-polering-av-kjerneflyten.md`
  summary: EXPERIENCE.md har fortsatt «? Kontroller:» og «! Må rettes: Ugyldig – …», og to beskrivelser av forslagsoversikten nevner ikke at godkjente forslag ikke viser «? Usikker» (medium).
  evidence: Koden følger UX-02 og P04. UX-ordlyd eies av Sebastian; motsetninger mellom artefakter rettes etter AGENTS.md, ikke stille i en story.


## Avklaring av de tre åpne punktene fra Story 4.3 (2026-12-11)

Gjort ved gjennomgang av `main` etter #58. Dette er en oversikt over faktisk status. **Ingen av de tre punktene er vedtatt:** de er forslag fra KI-agenten i Elias' økt, støttet av Lars 2026-12-12 (kommentar på #67) og Sebastian 2026-12-13 (B5–B7, kommentar på #67); Elias' bekreftelse gjenstår forutsatt gruppebekreftelse og at vedtatte krav ikke brytes. De regnes som vedtatt først når gruppen har bekreftet (arkitektur: Elias; Lars og Sebastian), og bekreftelsen føres i Story 4.3 med dato og navn. Forutsatt bekreftelse blokkerer ingen av dem at 4.3 settes til `done`; det som gjenstår for 4.3, er AC7 (manuell `TEKNISK-03` mot ekte modell).

- source_spec: `_bmad-output/implementation-artifacts/spec-4-3-robusthet-mot-ubetrodd-innhold-og-prompt-injection.md`
  summary: Grense for utpakket størrelse på `.docx` (zip-bombe).
  evidence: `spec-docx-utpakket-grense.md` er `done` og på `main`: `MAX_DOCX_UNPACKED_BYTES` (50 MiB), `MAX_DOCX_TAGS` (300 000) og `MAX_DOCX_MARKUP` i `shared/grenser.ts`, kontrollert i `server/adapters/tekstuttrekk/utpakket-grense.ts` med `DOCUMENT_UNREADABLE`. Testet i `tests/server/tekstuttrekk-grense.test.ts`.
  status: Løst for `.docx`. Restpunkt: PDF har ingen tilsvarende minnegrense (se punktet om `AbortSignal` under). Grenseverdiene er forslag fra specen; bekreftelse fra arkitektureier (Elias) er ikke ført.
- source_spec: `_bmad-output/implementation-artifacts/spec-3-2-aktivitetsforslag-med-feltstatus-og-verifiserte-kildeutdrag.md`
  summary: Grense for antall forslag, kildeutdrag og verdilengde i `behandleSvar`.
  evidence: Målt 2026-12-07: under 0,4 s på 200 forslag mot en tekst på `MAX_TEXT_CHARS`. Svarlengden er allerede begrenset av `max_tokens` i `server/adapters/anthropic/index.ts`.
  status: Vedtatt av gruppen 2026-12-14: ingen egen grense i v1, siden `max_tokens` setter taket og målt tid er lav; innføres en grense, krever den grenseverdi og feilkode via `bmad-correct-course`.
- source_spec: `_bmad-output/implementation-artifacts/spec-3-1-demo-modus-med-fiktive-testdokumenter-og-demo-svar.md`
  summary: `TextExtractor.trekkUt` tar ikke `AbortSignal`.
  evidence: `trekkUt(bytes, format)` i `server/core/ports.ts` har fortsatt ingen signal; verken `unpdf` eller mammoth får et. Fristen på 120 s gir likevel `ANALYSIS_TIMEOUT` også under uttrekket, og sperren holdes til uttrekket er ferdig (Story 4.2).
  status: Åpen; foreslått akseptert restrisiko i v1 (ikke vedtatt): et hengende uttrekk kan ikke avbrytes og krever omstart. Foreslått å la stå til etter v1; uttrekkstid for en stor PDF er ikke målt.
## Deferred from: bmad-build av spec-3-11-ux-polering-av-kjerneflyten.md (2026-12-13)

- source_spec: `_bmad-output/implementation-artifacts/spec-3-11-ux-polering-av-kjerneflyten.md`
  summary: `App.test.tsx › når og viser 1999 og 2100` går noen ganger ut på tid (5 s) i full kjøring, så `npm test` er ikke pålitelig grønn lokalt (medium).
  evidence: Sett på `daad55e` før Story 3.11 og i to fulle kjøringer 13.12; består alene og med `--testTimeout=30000`. Se `story-3-11-gjennomforing.md` kap. 7, 11 og 15.
- source_spec: `_bmad-output/implementation-artifacts/spec-3-11-ux-polering-av-kjerneflyten.md`
  summary: EXPERIENCE.md har fortsatt «? Kontroller:» og «! Må rettes: Ugyldig – …», og to beskrivelser av forslagsoversikten nevner ikke at godkjente forslag ikke viser «? Usikker» (medium).
  evidence: Koden følger UX-02 og P04. UX-ordlyd eies av Sebastian; motsetninger mellom artefakter rettes etter AGENTS.md, ikke stille i en story.


  status: Vedtatt av gruppen 2026-12-14 som akseptert restrisiko i v1: et hengende uttrekk kan ikke avbrytes og krever omstart. Står til etter v1; uttrekkstid for en stor PDF er ikke målt.

## Intern UX-observasjon fra Safari-gjennomgangen (2026-12-12): mulig v2-forbedring

**Skille:** dette er en *intern UX-observasjon* fra Elias under den interne Safari-stikkprøven (`docs/testplan/safari-stikkprove-2026-12-12.md`). Den er **ikke** et funn fra de eksterne brukertestene (SM-1, C-5, SM-4) og skal ikke føres sammen med dem. Funn fra de eksterne testene føres i sine egne dokumenter. Ingen brukertest har prøvd forslaget.

- source_spec: `docs/testplan/safari-stikkprove-2026-12-12.md`
  summary: Elias foreslår at topplinjen flyttes til en venstrestilt sidemeny med faner (Årshjul, Aktivitetsoversikt, Filoversikt) som mulig v2-forbedring (low, intern UX-observasjon).
  evidence: Observasjon under gjennomgangen i Safari 18.6 (macOS Ventura 13.7.8); ikke et testresultat og ikke knyttet til S-01–S-06. Funksjonsfrysen gjelder, og forslaget er ikke et krav i PRD eller `epics.md`. Merknad (KI-agent, ikke Elias): «Aktivitetsoversikt» og «Filoversikt» finnes ikke som egne visninger i v1 (F1–F8), og v1 lagrer ikke opplastede dokumenter, så en filoversikt forutsetter en egen beslutning om lagring av dokumenter. Vurderes av UX-ansvarlig (Sebastian) ved en eventuell v2; ingen endring i v1.
  status: Åpen, utsatt til v2.

## Deferred from: code review of spec-3-11-ux-polering-av-kjerneflyten (2026-12-13)

- **F8-meldingen ved automatisk åpning (medium, ikke verifisert):** `Oppsummering.tsx` fyller regionen i en `useEffect` rett etter montering. `App.tsx` (D2) bruker to animasjonsrammer fordi Narrator ellers ikke leste. Avgjøres med Narrator-kontroll (manuell testprotokoll).
- **UX-spinene henger etter (medium):** i tillegg til punktet over om EXPERIENCE.md: månedsnavigasjonen beskrives fortsatt med ◀/▶ (EXPERIENCE.md og DESIGN.md), telleren med gammel ordlyd, DESIGN.md foreskriver «! Må rettes:»/«? Kontroller:» og mangler rammen på fremdriftslinjen. Eier: Sebastian.
  status: Rettet 13.12 etter gruppevedtaket (EXPERIENCE.md og DESIGN.md samstemt med vedtatte kriterier). Gjelder også EXPERIENCE/P04-punktet fra bmad-build over.

## Deferred from: intern pilot, F7 ved 800 px (2026-12-13)

- Det lukkede kategorivalget kutter lange navn når F7 har tre soner ved ca. 800 px (sonen er 223 px). Listen viser hele navnet. En retting krever annet soneoppsett (low). Eier av vurderingen: Sebastian.



## Deferred from: code review of spec-4-1-analysere-dokument-med-anthropic-sprakmodellen.md (2026-12-14)

- source_spec: `_bmad-output/implementation-artifacts/spec-4-1-analysere-dokument-med-anthropic-sprakmodellen.md`
  summary: Instruksjonen har ingen regel for gjentakende aktiviteter, avlyste eller historiske datoer eller tabellrader delt over linjer (maybe-false; ikke målt).
  evidence: `prompts/analyse/`. En endring krever ny eval-kjøring, og nye betalte kjøringer er ikke godkjent.

## Interne UX-observasjoner fra intern pilot (2026-12-13): kjente begrensninger i v1

**Skille:** dette er *interne* observasjoner fra Elias' pilot i Safari på macOS 13.12 (`docs/testplan/intern-pilot-2026-12-13.md`). De er **ikke** funn fra de eksterne brukertestene (SM-1, C-5, SM-4) og er ikke ført sammen med dem. Funksjons- og designfrys gjelder: produktkoden er ikke endret. Ingen av dem er reprodusert eller undersøkt av KI-agenten; i hvilken visning de ble sett, og vindusbredden, er ikke notert.

- source_spec: `docs/testplan/intern-pilot-2026-12-13.md`
  summary: Kalender-popoveren (datovelgeren) under **Sluttdato** klippes mot høyre kant av midtkolonnen. Neste-måned-pilen og feilmeldingen «sluttdato er før startdato» blir delvis skjult (medium, intern observasjon).
  evidence: Rapportert av Elias 13.12 i Safari/macOS. Rettes ikke i denne PR-en (funksjonsfrys). **Kandidat-retting finnes i PR #64** (draft, commit `0a29262`, `client/src/analyse/Gjennomgang.css`; målt i Edge headless, ikke i Safari). Gruppen avgjør om den tas inn; Sebastian vurderer.
  status: Åpen; kandidat-retting i #64, ikke merget, ikke verifisert i Safari.
- source_spec: `docs/testplan/intern-pilot-2026-12-13.md`
  summary: Kategori-feltet klipper teksten «U – Utdanning og trening». Observert visning var «U – Utdanning og trenir» (low, intern observasjon).
  evidence: Rapportert av Elias 13.12 i Safari/macOS. Feltet er en innebygd `<select>` (`client/src/aktivitet/felter/Kategorifelt.tsx`). Samme kandidat-retting i PR #64 (`0a29262`); ved 800 px kuttes det lukkede valget fortsatt (sonen er 223 px), se #64s egen «Deferred from: intern pilot, F7 ved 800 px».
  status: Åpen; kandidat-retting i #64, ikke merget, ikke verifisert i Safari.

## Funn fra ekstern brukertest (2026-12-13): installasjonsterskel (C-5)

**Skille:** dette er et funn fra den *eksterne* C-5-testen med Deltaker 2 (`docs/testplan/c5-resultat-2026-12-13.md`), og er ikke ført sammen med de interne observasjonene over eller med SM-1 (som ga 0 funn).

- source_spec: `docs/testplan/c5-resultat-2026-12-13.md`
  summary: En ekstern deltaker uten erfaring med programmering og terminal trengte hjelp til det tekniske oppsettet (`npm ci` virket stillestående, vanskelig å finne prosjektmappen og testdokumentene på Windows, første analyse startet i vanlig modus uten modellkonfigurasjon) og opplevde README som vanskelig å lese. Etter korrekt oppstart med `npm run demo` gjennomførte deltakeren kjerneflyten selvstendig (medium: C-5-kravet «bare README» er ikke oppfylt).
  evidence: Elias' rapport og rånotat 13.12 (ikke et verifisert ordrett sitat). README-versjonen og om klonen var ren er ikke notert; `README.md` på `main` mangler `git clone` og filplassering, som #30 og #74 har. Ingen kodeendring under funksjonsfrysen. Forslag til README-forbedringer og om C-5 skal gjentas på sluttbygget står i resultatfilen, avsnitt 4, og avgjøres av Lars og gruppen.
  status: Åpen; avventer gruppebeslutning.
## Deferred from: code review of spec-4-1-analysere-dokument-med-anthropic-sprakmodellen.md (2026-12-14)

- source_spec: `_bmad-output/implementation-artifacts/spec-4-1-analysere-dokument-med-anthropic-sprakmodellen.md`
  summary: Instruksjonen har ingen regel for gjentakende aktiviteter, avlyste eller historiske datoer eller tabellrader delt over linjer (maybe-false; ikke målt).
  evidence: `prompts/analyse/`. En endring krever ny eval-kjøring, og nye betalte kjøringer er ikke godkjent.


