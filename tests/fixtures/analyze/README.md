# Fixtures: svar fra POST /api/analyze (demo-modus, FIKTIV)

Ett `AnalyzeResponse` (shared/api.ts) per støttet testdokument, til bruk i klienttester for opplasting og gjennomgang (Story 3.3b–3.7b). `teknisk-02` har ingen forslag (FR-19).

`tests/server/kjerneflyt-reise.test.ts` kontrollerer at filene er like det serveren svarer. Lag dem på nytt med `OPPDATER_FIXTURES=1`.
