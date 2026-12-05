# Rettinger etter code review av PR #8, #9 og #10

## 2026-12-02 kl. 13:13 — Elias

### Oppgave
Oppstartskontroll, undersøkelse av menneskelig godkjenning av specene for Story 3.1, 3.2 og 3.3a, og rettinger etter Lars' code review av PR #8–#10 (Request changes). Rettingsplanen og Origin-sjekken (403 med ren tekst) ble godkjent av Elias før endringene.

### Plan
- Les Lars' fulle reviewrapporter (`.logs/lars-tellef-risoy/reviews/` på `origin/planning/lars-testplan`) og kontroller funnene mot dagens kode.
- A: rettinger på `feat/3-1-demo-modus`. B: merge inn i `feat/3-2-…` og rett. C: merge inn i `feat/3-3a-analyse-api` og rett, inkludert Origin-sjekken. Test først eller kontroll med mutasjon.

### Resultat
- 3.1 (9e73c90, 6f04bae, c594256): dekningstester for manifestet (`tests/server/manifest-kontroll.ts`), `eval`-vakt uten hensyn til store/små bokstaver (mutasjon fanget), spec til `in-progress` med åpen oppgave for manifest og demo-svar, `epic-3-context.md` → `Promise<unknown>`, KI-logg med prompt 2 og godkjenningsforløp, tellTegn-loggen rettet etter Lars' D2.
- 3.2 (e715d90, b63f430): test for KI-*manglende* med ugyldig/motstridende verdi (mutasjon av `kiVerdi()` fanget), `kiStatus: KiStatus`, varig `it.todo` for feltstatus, spec til `in-progress`, KI-logg med prompt 2 og godkjenningsforløp.
- 3.3a (739d06e, eedc397, 1219bf3, 77287a0): testhull P1–P7 lukket (mutasjonene M1–M3 fanges nå), Origin-sjekk for `/api` i `server/http/origin-check.ts` med tester og omskriving av Origin i Vite-proxyen, AD-1-presisering i spinens `.memlog.md`, spec til `in-progress`, KI-logg med prompt 2 og godkjenningsforløp. Påstanden «(godkjent av Geiten)» er rettet med merknad om at den kom fra koordinator-Claude.
- Røyktest mot `npm run dev`: fremmed Origin gir 403, egen Origin og kall via Vite-proxyen slipper gjennom.
  - *Rettelse 2026-12-05:* 403 for fremmed Origin gjaldt bare kall direkte mot port 3000. Gjennom 5173 skrev proxyen om enhver Origin, så fremmede kall slapp gjennom (re-review av PR #10). Rettet og prøvd på nytt, se sesjonslogg 989.
- Tester etter rettingene: 3.1 233 grønne; 3.2 291 grønne + 2 todo; 3.3a 360 grønne + 2 todo. `npm run typecheck` og `npm run build` grønne på alle tre.
- KI-logg for økten: [docs/ki-logg/2026-12-02-rettinger-etter-review-pr8-10.md](../../docs/ki-logg/2026-12-02-rettinger-etter-review-pr8-10.md).

### Åpne punkter
- Lars: ny review av PR #8–#10.
- Format for `testdata/demo/forventet-feltstatus.json` avtales med Lars.
- Forslaget om G5 legges fram for gruppen.
- Elias og Lars avklarer om godkjenningsforløpet skal kalles prosessavvik.
- Manuell kontroll av Origin-sjekken i Chrome med `npm run dev`.
- Vurder å føre Origin-presiseringen inn i AD-1-teksten i spinen.
- Gjennomgå PR #11.
