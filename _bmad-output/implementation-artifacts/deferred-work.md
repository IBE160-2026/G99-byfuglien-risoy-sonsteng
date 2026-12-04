# Utsatt arbeid
- source_spec: `_bmad-output/implementation-artifacts/spec-3-7a-atomisk-fullforing-pa-serveren.md`
  summary: `strukturdetaljer` mister feltnavnet når det ukjente feltet heter `__proto__`.
  evidence: Prøvd i review 4.12: svaret er `{ indeks, felt: {} }`. Gjelder også `POST /api/activities` og fantes før storyen. Eier: den som neste gang endrer `server/http/validering.ts`.
- source_spec: `_bmad-output/implementation-artifacts/spec-3-7a-atomisk-fullforing-pa-serveren.md`
  summary: Filhodet i `shared/api.ts` sier at planen er uendret også ved `INTERNAL_ERROR`.
  evidence: Testen «feil etter vellykket rename» viser at aktivitetene kan være lagret. Eier: Elias.
- source_spec: `_bmad-output/implementation-artifacts/spec-3-7a-atomisk-fullforing-pa-serveren.md`
  summary: Meldingene fra `error-handler.ts` som når `/api/review/commit`, passer ikke for fullføringen: `INTERNAL_ERROR` ber brukeren prøve igjen (kan gi dobbel lagring), `STORE_WRITE_FAILED` sier at planen er uendret, 413 ber om en mindre endring, og ugyldig JSON ber om omlasting (gjennomgangen går tapt).
  evidence: 3.7b må bruke egne tekster og behandle `INTERNAL_ERROR` som ukjent utfall. Eiere: Sebastian (3.7b, ordlyd) og Elias (feilhåndtereren).
- source_spec: `_bmad-output/implementation-artifacts/spec-3-7a-atomisk-fullforing-pa-serveren.md`
  summary: Origin-kontrollen er ikke verifisert i en test på denne branchen (N7).
  evidence: PR #10 er ikke i `main`. Etter at #10 er merget, merges `main` inn og `it.todo` erstattes av testen før storyen settes til ferdig. Eier: Lars.
