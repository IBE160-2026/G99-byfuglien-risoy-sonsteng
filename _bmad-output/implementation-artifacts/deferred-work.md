# Deferred work

- source_spec: `_bmad-output/implementation-artifacts/spec-3-1-demo-modus-med-fiktive-testdokumenter-og-demo-svar.md`
  summary: Manglende eller ugyldig `manifest.json` eller svarfil i demo-modus gir rå ENOENT/SyntaxError/ZodError fra demo-adapteren i stedet for en tydelig feil (antatt medium, ikke verifisert).
  evidence: Avgjøres i Story 3.3a når pipelinen mapper adapterfeil; sjekk hva `POST /api/analyze` svarer når manifestet mangler.
- source_spec: `_bmad-output/implementation-artifacts/spec-3-1-demo-modus-med-fiktive-testdokumenter-og-demo-svar.md`
  summary: `TextExtractor.trekkUt` tar ikke `AbortSignal`, så et tungt PDF-uttrekk kan ikke avbrytes innenfor analysefristen (antatt medium, ikke verifisert).
  evidence: Avgjøres i Story 3.3a: mål uttrekkstid for en stor PDF under `MAX_FILE_BYTES` mot 120 s-fristen (AD-12).
  status: Delvis håndtert i Story 4.2 (2026-12-05): fristen gir `ANALYSIS_TIMEOUT` også under uttrekket, og sperren holdes til uttrekket er ferdig. Uttrekket kan fortsatt ikke avbrytes, synkront regnearbeid utsetter tidtakeren, og uttrekkstid for en stor PDF er ikke målt.
- source_spec: `_bmad-output/implementation-artifacts/spec-3-1-demo-modus-med-fiktive-testdokumenter-og-demo-svar.md`
  summary: `sammenligningsnokkel` normaliserer ikke nullbredde-tegn, myk bindestrek eller ligaturer som pdf.js kan gi, så hash og FR-28-verifisering kan feile for PDF (antatt medium, ikke verifisert).
  evidence: Avgjøres når Lars' PDF-er hashes: sammenlign uttrukket tekst fra .docx og PDF av samme innhold. Endring krever `bmad-correct-course` (spinens Tekstnormalisering).

- source_spec: `_bmad-output/implementation-artifacts/spec-3-2-aktivitetsforslag-med-feltstatus-og-verifiserte-kildeutdrag.md`
  summary: Grense for antall forslag, antall kildeutdrag og lengde på verdier i et ubetrodd råsvar (medium, ikke verifisert).
  evidence: `behandleSvar` har ingen grense; verifiseringen er O(utdrag × tekstlengde). Avgjøres i Story 4.3 (robusthet mot ubetrodd innhold) sammen med `max_tokens` i Epic 4.
  status: Målt i review av Story 4.3 (2026-12-07): `behandleSvar` brukte under 0,4 s på 200 forslag, med 1 eller 20 utdrag hver, mot en tekst på `MAX_TEXT_CHARS`. Ingen grense er innført; beslutningen står åpen.
- source_spec: `_bmad-output/implementation-artifacts/spec-3-2-aktivitetsforslag-med-feltstatus-og-verifiserte-kildeutdrag.md`
  summary: Feltstatus og kildeutdrag for ekte demo-svar kontrolleres mot dekningsmatrisen når Lars' testdokumenter er i manifestet (medium, ikke verifisert).
  evidence: Manifestet er tomt; testen i `tests/server/forslag-kjede.test.ts` står som `it.todo` og låser kildeutdragene når oppføringer kommer, men feltstatusene må også sjekkes mot dekningsmatrisen.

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
  evidence: `server/http/analyze.ts` sender et signal som aldri avbrytes. Gjennomgangen mener SDK-ens egen tidsgrense stopper ved svarhodene (ikke kontrollert); 4.2 må prøve at fristen også dekker lesing av svaret.
  status: Håndtert i Story 4.2 (2026-12-05): kjernen har egen frist, og en test med ekte SDK mot en lokal server viser at avbruddet også stopper lesingen av svarkroppen.

- source_spec: `_bmad-output/implementation-artifacts/spec-4-2-tidsgrense-nytt-forsok-og-feilmeldinger-ved-analyse.md`
  summary: F6-kriteriene i Story 4.2 gjenstår: tilstanden for feilet analyse ved `ANALYSIS_TIMEOUT`, «Prøv igjen» og «Lukk»/Esc med fokusretur, og at klientens ventetid (`ANALYSIS_CLIENT_WAIT_MS`) gir samme tilstand (valgt av Elias 2026-12-05).
  evidence: F6 bygges i Story 3.3b, som ikke er startet. Tas i egen PR etter 3.3b; Story 4.2 står `in-progress` til da.

- source_spec: `_bmad-output/implementation-artifacts/spec-4-2-tidsgrense-nytt-forsok-og-feilmeldinger-ved-analyse.md`
  summary: Kobler klienten fra under en analyse, avbrytes ikke analysen, så sperren holdes til fristen, og et nytt forsøk kan sende et betalt kall som ingen får svaret på (low).
  evidence: `server/http/analyze.ts` har siden 3.3a sendt et signal som aldri avbrytes; kjernen støtter allerede avbrudd fra kalleren. Vurderes sammen med F6 i Story 3.3b.

