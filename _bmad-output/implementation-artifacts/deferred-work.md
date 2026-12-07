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

- source_spec: `_bmad-output/implementation-artifacts/spec-4-2-tidsgrense-nytt-forsok-og-feilmeldinger-ved-analyse.md`
  summary: F6-kriteriene i Story 4.2 gjenstår: tilstanden for feilet analyse ved `ANALYSIS_TIMEOUT`, «Prøv igjen» og «Lukk»/Esc med fokusretur, og at klientens ventetid (`ANALYSIS_CLIENT_WAIT_MS`) gir samme tilstand (valgt av Elias 2026-12-05).
  evidence: F6 bygges i Story 3.3b, som ikke er startet. Tas i egen PR etter 3.3b; Story 4.2 står `in-progress` til da.

- source_spec: `_bmad-output/implementation-artifacts/spec-4-2-tidsgrense-nytt-forsok-og-feilmeldinger-ved-analyse.md`
  summary: Kobler klienten fra under en analyse, avbrytes ikke analysen, så sperren holdes til fristen, og et nytt forsøk kan sende et betalt kall som ingen får svaret på (low).
  evidence: `server/http/analyze.ts` har siden 3.3a sendt et signal som aldri avbrytes; kjernen støtter allerede avbrudd fra kalleren. Vurderes sammen med F6 i Story 3.3b.
