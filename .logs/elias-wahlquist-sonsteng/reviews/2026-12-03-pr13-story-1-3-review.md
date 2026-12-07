# Review av PR #13 – Story 1.3: Årshjul og kalenderår
- **PR:** #13 `feat/1-3-arshjul` → `main`, head `dcdfc13`, CI grønn (Node 24 og 26), mergebar, inneholder `main` (`bbf94b6`)
- **Reviewer:** Elias Wahlquist Sønsteng, med Claude Code i fersk kontekst (ikke involvert i implementeringen)
- **Dato:** 2026-12-03
- **Metode:** `bmad-code-review` med fire uavhengige lag (blind hunter, edge case hunter, verification gap, acceptance auditor) mot kodediffen `origin/main...dcdfc13` (`client/`, `shared/`, `server/`, `tests/`). Spec, KI-logger og `deferred-work.md` er lest av meg. Triagen er gjort av meg, med verifisering i koden.
- **Spec:** `spec-1-3-arshjul-antall-per-maned-og-kalenderar.md`; AC: Story 1.3 i `epics.md`

## Resultat

Ingen brudd på akseptansekriteriene eller spec-begrensningene. Verification gap-laget fant ingen hull: endret atferd er dekket av tester som kjører i vanlig `npm test`. Ingen kodefunn er mergeblokkerende.

Denne reviewen dekker også prosessavviket i PR-en (triagen i forrige `bmad-code-review` ble gjort i samme kontekst som implementeringen): dette er en review i fersk kontekst av et annet gruppemedlem.

## Mergeblokkerende (port, ikke kodefeil)

- **M1. Manuelle kontroller er ikke notert.** `AGENTS.md` › Story-syklus: AC skal være verifisert «manuelt med resultat notert». Listen «Manual checks (av Lars)» i spec-en er åpen: Edge og Chrome ved 100 % og 125 %, fokusring, gråtoner, skadet planfil, projektor, Narrator, årbytte under 1 s. Agentens headless-kontroller er nyttige, men erstatter dem ikke (spec-en sier det selv). Ikke-automatiserbare AC-er som «valgt-markering tydelig forskjellig fra en primærknapp» og «sterke sektorlinjer» er bare verifisert på denne måten.
- **M2. Godkjenning fra et annet gruppemedlem** (denne reviewen, når M1 er på plass).

## Anbefalt

- **A1. Mergekonflikt med Epic 3-kjeden.** `feat/1-3-arshjul` har konflikt med `feat/3-1-demo-modus` (og dermed #9 og #10) i `client/src/App.tsx`, `App.css`, `tests/client/App.test.tsx`, `sprint-status.yaml` og `deferred-work.md`. Begge legger noe i toppfeltet (årvelger her, demo-merket i 3.1). Den som merger sist, må integrere begge endringssettene manuelt og kjøre klienttestene, ikke velge én side. Avtal rekkefølgen før merge.
- **A2. Klikk på en måned flytter tabulatorstoppet i nettleseren.** `<g tabIndex={-1}>` får fokus ved museklikk, og `onFocus` kaller `onTabulatormaned`. Testen «klikk, Enter og mellomrom endrer ingenting» består bare fordi `fireEvent.click` ikke flytter fokus. AC-en sier at klikk ikke åpner noe, og det holder. Men testen beskriver mer enn den beviser. Enten aksepter og dokumenter at klikk flytter stoppet (ingen ring vises), eller hindre fokus ved `mousedown`. [`client/src/arshjul/Arshjul.tsx:172-173`, `tests/client/Arshjul.test.tsx`]

## Kan utsettes

- **U1. Fast toppfelthøyde i hjulets størrelsesregel** (`TOPPFELT_OG_MARG = 109`). Allerede ført i `deferred-work.md`; PR #14 erstatter regelen med måling av hvor hjulet faktisk starter.
- **U2. Spec-status `done` mens `sprint-status.yaml` sier `review`** og PR-en ikke er godkjent. Etter `AGENTS.md` er storyen ferdig først etter PR-godkjenning og noterte manuelle kontroller. Bør synkes når storyen faktisk er ferdig.
- **U3. Kalenderårvelgeren har ingen grense,** mens `bererAr`/`bererManed` bare dekker år 0000–9999. Spec-en sier «ingen grense» og 1999/2100 er testet; år utenfor 0–9999 er ikke realistisk bruk.

## Avvist (med begrunnelse)

- false: `tabulatormaned` utenfor 1–12 gjør hjulet uoppnåelig – verdien kommer bare fra egen tilstand og fokus på en av de tolv månedene.
- false: `Arshjul` krasjer ved serverrendering (`useSyncExternalStore` uten `getServerSnapshot`) – appen serverrenderes aldri; testen som bruker `renderToString`, rendrer ikke hjulet.
- low: ugyldige datoer i håndredigert planfil teller feil – allerede ført i `deferred-work.md`.
- low: ugyldig `klokke` gir `NaN` som år – klokken er bare injisert i tester.
- low: `:has()` uten `@supports`-reserve – avgjort i forrige triage; Edge og Chrome støtter det.
- low: henting avbrytes ikke ved avmontering – `App` avmonteres ikke i appen.
- low: `cache: 'no-store'` testes ikke; `aria-current="page"` og `<nav>`; konstanter for tekstplassering; manglende punktum i «Ingen aktiviteter er lagt inn i ‹år›»; duplisert testoppsett; skjør regex i AD-5-testen; serverteksten for `STORE_CORRUPT` låst i servertest – ingen merkbar skade for brukeren, eller avgjort i forrige triage.

## Konklusjon (forslag)

**Approve når M1 er notert.** Ingen kodeendringer kreves. A1 avtales før merge; A2 kan tas i en senere PR.
