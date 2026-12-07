# Review av PR #14 – Story 1.5: Opprette aktivitet i skjema
- **PR:** #14 `feat/1-5-opprette-aktivitet` → `feat/1-3-arshjul` (stablet), head `6645425`, CI grønn, mergebar mot basen
- **Reviewer:** Elias Wahlquist Sønsteng, med Claude Code i fersk kontekst
- **Dato:** 2026-12-03
- **Metode:** `bmad-code-review` med fire uavhengige lag mot kodediffen **mot den faktiske basen** `feat/1-3-arshjul...6645425` (`client/`, `shared/`, `server/`, `tests/`; 29 kildefiler, +1708 −70, pluss tester). Endringer fra 1.3 er dermed ikke med. Spec, KI-logger og sesjonslogger er lest av meg; triagen er min, med verifisering i koden.
- **Spec:** `spec-1-5-opprette-aktivitet-i-skjema.md`; AC: Story 1.5 i `epics.md`

## Resultat

Ingen brudd på akseptansekriteriene eller på radene i I/O-matrisen. Verification gap-laget fant ingen hull: hver gren i `lagringsutfall`, `NyAktivitetModal`, `usePlan`, `valider` (visningsformat), `Modal` og `Meldingsstripe` har tester som kjører, og ingen assertions er svekket (bare `HENTE_FRIST_MS` → `KLIENT_FRIST_MS`).

## Mergeblokkerende (porter, ikke kodefeil)

- **M1. PR #13 må merges først,** så byttes basen til `main` og CI kjøres på nytt (står i PR-beskrivelsen).
- **M2. Manuelle kontroller er ikke notert** (spec › «Manual checks (del B)»: Chrome, Narrator, utseende og fokusring, rulling ved skalering og med meldingsstripen). Krav etter `AGENTS.md` › Story-syklus.
- **M3. Godkjenning fra et annet gruppemedlem.**

## Anbefalt

- **A1. Et nytt skjema kan si «Ingen endringer er lagret» selv om et tidligere kall fortsatt kan bli lagret.** Advarselen om ukjent utfall bor i én modalinstans (`harUkjentForsok`). Lukker brukeren ved ukjent utfall (tillatt etter matrisen), åpner skjemaet igjen og får en bekreftet feil, vises `TEKST.mislyktes`. Det motsier komponentens egen regel («Never claim that nothing is saved») og meldingen «et kall uten svar kan bli lagret senere». Spec-en avgrenser regelen til «samme skjema», og Lars har akseptert restrisikoen, så dette er ikke et AC-brudd. *Forslag:* endre [FORELØPIG]-teksten til noe som bare gjelder dette forsøket, f.eks. «Lagringen mislyktes. Dette forsøket er ikke lagret. Prøv igjen.» Én linje; Sebastian (UX) og Lars avgjør. [`client/src/aktivitet/NyAktivitetModal.tsx:21, 238`]
- **A2. Meldingsstripen leser opp «Lukk» og «Gå til ‹år›» i hver kunngjøring.** `aria-live="polite"` ligger på ytterste `div` og omfatter knappene. Flytt `aria-live` til et element som alltid finnes og bare holder teksten. Kontrolleres uansett i Narrator-kontrollen. [`client/src/felles/Meldingsstripe.tsx:18`]
- **A3. Mergekonflikter med Epic 3-kjeden og Lars' testplan-branch.** Mot `feat/3-3a-analyse-api` (og #8/#9): `App.tsx`, `App.css`, `App.test.tsx`, `shared/grenser.ts` (`KLIENT_FRIST_MS` mot `MAX_FILE_BYTES`/`MAX_TEXT_CHARS`; begge skal beholdes), `sprint-status.yaml`, `deferred-work.md`. Mot `planning/lars-testplan`: `.logs/lars-tellef-risoy/issues.md` (behold begge sider, som PR-en sier). Integrer manuelt og kjør alle tester etter merge.
- **A4. Noe ny mikrotekst i datovelgeren er ikke merket [FORELØPIG]:** ukedagsforkortelser og lange navn, månedsoverskriften og etiketten på dagknappene (`‹dag›. ‹måned› ‹år›`). Spec-en krever merking av ny mikrotekst. [`client/src/aktivitet/felter/Datovelger.tsx`]

## Kan utsettes

- **U1. 413 viser «Prøv igjen» uten årsak,** og et nytt forsøk gir samme svar. Spec-en fastsetter meldingen («413 gir ingen servermelding»), og grensen for tittel er åpent punkt 9. Tas når punkt 9 avgjøres.
- **U2. Toppmeldingen er både `role="status"` og fokusmål,** og kan leses to ganger. Avgjøres i Narrator-kontrollen.
- **U3. Datoinntasting godtar bare `dd.mm.åååå`** (ikke `1.3.2026`), og datovelgeren mangler Home/End/PageUp/PageDown. AC3 krever bare piltaster, Enter og Esc. Kandidat til 1.6 eller senere forbedring.
- **U4. Låste tekstfelt bruker `readonly`, ikke `aria-disabled`,** mot ordlyden i spec-ens «Always». Valget er begrunnet i Design Notes, og `aria-describedby` til synlig årsak er på plass. Bør presiseres i spec-en ved neste `bmad-correct-course`.

## Avvist (med begrunnelse)

- false: datovelgeren starter alltid på inneværende måned – AC3 krever nettopp det, «også når feltet har tekst».
- false: `useDiameter` kan gå i løkke (React #185) – målingen tar toppen av området over hjulet, som ikke avhenger av diameteren, og `scrollbar-gutter: stable` (global.css) hindrer at rullefeltet endrer bredden i Edge og Chrome.
- low: lukking mens planen hentes etter ukjent utfall gir ingen melding om at aktiviteten ble lagret – fastsatt i matrisen (rad «Avbryt/Esc ved ukjent utfall»), avgjort i forrige triage.
- low: `VALIDATION_FAILED` uten `message` gir tom toppmelding – serveren sender alltid `{ code, message }` (AD-17).
- low: feltfeil får verken fokus eller opplesing – feiloppsummeringen hører til Story 1.6 (spec › Never).
- low: `key={avsnitt}` kan kollidere; resize-lytteren kobles på nytt ved hver rendering; `inert` regnes ut én gang; kategorilisten kan åpnes med berøring; datovelgeren kan blas forbi år 9999; feltnavn mangler i én valideringsårsak; rå pikselverdier for rammebredder (global.css gjør det samme) – ingen merkbar skade i en skrivebordsapp for Edge/Chrome.

## Konklusjon (forslag)

**Approve når M1–M2 er oppfylt.** Ingen kodeendringer er påkrevd for merge. A1–A4 er små og kan tas av Lars i denne PR-en eller i 1.6.
