# Deferred work

- source_spec: `_bmad-output/implementation-artifacts/spec-3-1-demo-modus-med-fiktive-testdokumenter-og-demo-svar.md`
  summary: Manglende eller ugyldig `manifest.json` eller svarfil i demo-modus gir rå ENOENT/SyntaxError/ZodError fra demo-adapteren i stedet for en tydelig feil (antatt medium, ikke verifisert).
  evidence: Avgjøres i Story 3.3a når pipelinen mapper adapterfeil; sjekk hva `POST /api/analyze` svarer når manifestet mangler.
- source_spec: `_bmad-output/implementation-artifacts/spec-3-1-demo-modus-med-fiktive-testdokumenter-og-demo-svar.md`
  summary: `TextExtractor.trekkUt` tar ikke `AbortSignal`, så et tungt PDF-uttrekk kan ikke avbrytes innenfor analysefristen (antatt medium, ikke verifisert).
  evidence: Avgjøres i Story 3.3a: mål uttrekkstid for en stor PDF under `MAX_FILE_BYTES` mot 120 s-fristen (AD-12).
- source_spec: `_bmad-output/implementation-artifacts/spec-3-1-demo-modus-med-fiktive-testdokumenter-og-demo-svar.md`
  summary: `sammenligningsnokkel` normaliserer ikke nullbredde-tegn, myk bindestrek eller ligaturer som pdf.js kan gi, så hash og FR-28-verifisering kan feile for PDF (antatt medium, ikke verifisert).
  evidence: Avgjøres når Lars' PDF-er hashes: sammenlign uttrukket tekst fra .docx og PDF av samme innhold. Endring krever `bmad-correct-course` (spinens Tekstnormalisering).
