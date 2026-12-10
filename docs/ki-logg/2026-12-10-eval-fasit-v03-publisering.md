# 2026-12-10 — Publisering av eval-fasit v0.3 (PR #59)

- **Deltakere:** Lars Tellef Risøy
- **KI-verktøy:** Claude Code (Claude Sonnet 5.5)
- **Kontrollert av:** Lars Tellef Risøy, 2026-12-10 (godkjent med to presiseringer: prompt 1 merket som utdrag; PR-beskrivelsen rettet om teksthasher)

## Oppgave
Publisere den faglig godkjente fasit v0.3 etter frysing av `system.v2.md`, og klargjøre den for Elias' live eval.

## Prompt (ordrett)
**1.** (ordrett utdrag: de to siste setningene i meldingen; resten av meldingen, med prioriteringene for oppgaven, er ikke gjengitt)
> Start med eval-fasit v0.3. Ingen betalte modellkjøringer uten særskilt godkjenning.

**2.**
> Jeg beslutter følgende:
>
> 1. Behold dagens skåringsregel for C15, inkludert falsk sikkerhet.
> 2. Jeg aksepterer begrensningen ved separat skåring av startdato og sluttdato. C15 kontrolleres særskilt etter live eval, og eventuelle misvisende resultater dokumenteres separat uten å endre den automatiske skåringen.
> 3. Jeg gir endelig faglig godkjenning av fasit v0.3 uten ytterligere innholdsendringer.
>
> Behold også anbefalingene for utledede datoer og D24. Dokumenter de kjente begrensningene kort i kontrollgrunnlaget.
>
> Jeg autoriserer kjøring av publiser-fasit.ps1, validering av hasher, --sjekk-fasit, commit, push og opprettelse av egen PR dersom alle publiseringsvilkår er oppfylt.
>
> Klargjør KI-loggen for min kontroll. Ikke gjennomfør betalte modellkjøringer eller ytterligere faglig gjennomgang av fasiten.

**3.**
> Ja, varsle Elias på #59. Oppgi valideringsresultatet, mine faglige beslutninger om skåring og de kjente begrensningene. Be ham gjennomføre nødvendig review og Approve.
>
> Sørg for at begrensningene ved C15 og D24 videreføres til den endelige evalrapporten i repoet.
>
> Jeg autoriserer merge av #59 når alle kvalitetsporter er oppfylt, inkludert menneskelig kontroll av KI-loggen.
>
> Vis meg nå KI-loggutkastet for fasitpubliseringen. Klargjør samtidig Bys KI-loggpakke for samlet menneskelig kontroll.
>
> Ikke gjennomfør flere fasitkontroller, modellkall eller venteløkker.

## Hva KI leverte
- Kontrollerte at `system.v2.md` på `main` har den frosne blob-hashen `fa4554ea`.
- Leste hva `npm run eval` faktisk gjør (`scripts/eval/feltvurdering.ts`, `fasit.ts`) og la fram anbefalinger per spørsmål fra Elias for Lars.
- Skrev `KJENTE-BEGRENSNINGER.md` (utenfor repoet, ved fasitfilene i `nattarbeid-2026-12-05\eval-isolert\godkjent\v0.3\`); fasitfilene er ikke endret.
- Kjørte `publiser-fasit.ps1`: hashkontroll av de fire godkjente filene, LF-normalisering, `npm ci`, `npm run eval -- --sjekk-fasit` og lokal commit `1ad8ecb`.
- Pushet `docs/eval-fasit-v03` og opprettet PR #59 med filhasher, godkjenningsgrunnlag og kjente begrensninger.
- Etter Lars' tredje melding: la `testdata/eval/KJENTE-BEGRENSNINGER.md` inn i #59, slik at begrensningene følger repoet og skal videreføres til evalrapporten i `eval-rapporter/`; skrev kommentar til Elias på #59 med valideringsresultat, Lars' beslutninger og begrensningene.

## Hva vi endret og hvorfor
Lars besluttet: behold C15-skåringen (inkl. falsk sikkerhet), godta separat skåring av start og slutt, behold `ingen` som datotype og D24-regelen, endelig faglig godkjenning uten innholdsendring. Ingen manuelle kodeendringer; ingen endring i fasitinnholdet.

## Testing
- `npm run eval -- --sjekk-fasit`: «4 fasitfiler er i orden.» (lokalt, ingen nøkkel, ingen modellkall).
- SHA-256 av de fire filene i commiten samsvarer med de godkjente LF-hasjene (`d3d49ef7…`, `91dbde3d…`, `5154a989…`, `f48a1985…`).
- CI på PR #59 (`Typesjekk, test og bygg`, Node 24 og 26) er avlest fra GitHub etter pushen av `KJENTE-BEGRENSNINGER.md`: grønn. Dette er CI-status lest fra GitHub, ikke noe KI-en selv kjørte. Typecheck, `npm test` og `npm run build` er ikke kjørt lokalt i denne økten (bare datafiler og én markdown-fil er endret).
- Ingen live eval er kjørt, ingen modellkall, ingen betalte kjøringer.

## Kontroll og avvik
- Fasiten er KI-assistert, menneskelig godkjent referansefasit, ikke uavhengig av KI.
- Elias' skåringsspørsmål ble besvart av Lars, ikke av Elias, etter Lars' fagansvar for testplanen og fasiten. Elias har ikke bekreftet svarene.
- Approve fra annet gruppemedlem (Elias) er ikke gitt; kommentar er lagt på #59.
- Faglig sluttgodkjenning av v0.3 er gitt av Lars i melding 2 (2026-12-10). Loggen er kontrollert og godkjent av Lars 2026-12-10.
- Loggen ligger i #59 sammen med fasiten, slik at fasit og prosessdokumentasjon merges samlet. Elias' Approve må gjelde endelig head.
