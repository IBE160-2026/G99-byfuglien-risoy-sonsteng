# 2026-12-08 — Merge av #37 og grense for .docx

- **Deltakere:** Lars Tellef Risøy
- **KI-verktøy:** Claude Code (Claude Sonnet 5.5), med to underagenter som reviewere
- **Kontrollert av:** Lars Tellef Risøy, 2026-12-09 (godkjent med presiseringer; KI-kvalitetskontroll 2026-12-08, se nederst)

## Oppgave
Merge #37, følge opp reviewfunnene fra 4.3, rette `.docx`-minneproblemet og klargjøre videre integrasjon.

## Prompt (ordrett)

Hele meldingene, hentet fra transkriptet (erstatter utdragene i førsteutkastet).

**1.**

> Viderefør Sambandet v1 semi-autonomt mot innlevering.
>
> Les først `C:\IBE160 - Programmering med KI\nattarbeid-2026-12-08\90-OVERLEVERING.md` og verifiser faktisk Git/GitHub-status. Gjenbruk tidligere arbeid og testbevis.
>
> Jeg er på jobb og følger opp periodevis.
>
> Prioriter:
> 1. Oppfølging av DOCX-minneproblemet og reviewfunnene fra Story 4.3.
> 2. Integrasjon av godkjente PR-er etter faktiske avhengigheter.
> 3. Konflikter, CI-feil og reviewfunn på egne PR-er.
> 4. Klargjøring av eval-fasit, KI-logger og manuell kontrollpakke.
> 5. Oppfølging av kjerneflyten 3.3b–3.8 og resterende innleveringskrav.
>
> #37 avventer min formelle GitHub-godkjenning. Ikke merge før denne er registrert. Følg deretter den vedtatte prosedyren for frysing og oppfølgings-PR.
>
> Alle eksisterende fullmakter, arbeidsregler og BMAD-kvalitetsporter gjelder.
>
> Arbeid kvote- og minneøkonomisk. Parker oppgaver som krever min deltakelse, og fortsett med annet produktivt arbeid. Samle beslutninger og manuelle kontrollpunkter i én prioritert liste.
>
> Oppdater fremdriftsloggen ved naturlige checkpoints. Unngå dobbeltarbeid og ny omfattende kartlegging.
>
> Start direkte med høyest prioriterte tilgjengelige oppgave.

**2.**

> # Videreføring – Sambandet v1
>
> ## Nye beslutninger
>
> #37 er nå formelt godkjent av meg på GitHub. Begge CI-kontrollene er grønne, og det er ingen merge-konflikter.
>
> Tidligere vedtatt merge-unntak gjelder fortsatt. Story 4.3 skal ikke settes til done før alle ferdig-kriteriene er oppfylt.
>
> ## Prioriteringer
>
> 1. **#37:** Verifiser head og min GitHub-godkjenning, gjennomfør merge, dokumenter frysing av system.v2.md med hash, kommenter på #35 og #37, og opprett oppfølgings-PR for reviewfunnene.
>
> 2. **DOCX-robusthet:** Fullfør pågående bmad-build med byte- og tagggrense. Begrunn grensene ut fra målingene og kravene. Gjennomfør nødvendige grensetester, regresjonstesting og uavhengig review. Kontroller at ordinære dokumenter fortsatt fungerer, og at avviste dokumenter håndteres korrekt uten å endre planen. Unngå ytterligere ressurskrevende reproduksjon dersom eksisterende målinger er tilstrekkelige.
>
> 3. **Integrasjon:** Hent fersk GitHub-status. Integrer godkjente PR-er etter faktiske avhengigheter og håndter konflikter, CI-feil og reviewfunn på egne PR-er.
>
> 4. **Eval-fasit v0.3:** Klargjør publisering etter bekreftet frysing. Avvent min faglige sluttgodkjenning og nødvendige eval-avklaringer. Ingen betalte modellkjøringer.
>
> 5. **Ferdigstilling:** Følg opp 3.3b–3.8, resterende BMAD-checkpoints, KI-logger, UX-etterkontroller og systemverifikasjon.
>
> ## Arbeidsform
>
> Jeg er fortsatt på jobb og følger opp periodevis. Arbeid semi-autonomt innenfor eksisterende fullmakter.
>
> Følg CLAUDE.md, AGENTS.md, BMAD og vedtatte prosjektartefakter. Gjenbruk eksisterende arbeid og testbevis.
>
> Parker oppgaver som krever min deltakelse, og fortsett med tilgjengelig arbeid. Samle alle manuelle kontroller og beslutninger i én prioritert liste.
>
> Jeg tar ordinære prosjekt- og UX-beslutninger og informerer gruppen selv. Behold obligatoriske gruppevedtak og uavhengige PR-godkjenninger som kvalitetsporter.
>
> Arbeid kvote- og minneøkonomisk. Ingen destruktive operasjoner, sletting av artefakter, direkte push til main eller endring av andres brancher.
>
> Oppdater `C:\IBE160 - Programmering med KI\nattarbeid-2026-12-08\90-OVERLEVERING.md` med faktisk status, beslutninger, testbevis og gjenstående arbeid.
>
> Ved høyt kontekstforbruk eller ressursbegrensninger: avslutt kontrollert med oppdatert overlevering og et kort oppstartsprompt for ny context.
>
> Fortsett direkte. Prioriter å frigjøre avhengigheter og ferdigstille produktet fremfor ytterligere finpussing.

**3.**

> Avslutt denne arbeidsøkten kontrollert.
>
> Oppdater eksisterende overlevering med kun endringer siden siste oppdatering, gjeldende PR-status, konkrete blokkeringer og gjenstående manuelle oppgaver.
>
> Identifiser eventuelle uferdige implementasjonsoppgaver innenfor mitt ansvarsområde som kan gjennomføres uavhengig av Elias og Sebastian.
>
> Bevar lokale commits, worktrees, testbevis og KI-loggutkast.
>
> Ikke start nye oppgaver, kjør nye tester eller gjennomfør ytterligere reviews. Ikke generer en ny omfattende rapport.
>
> Avslutt med en kort status over:
> - Hva som er ferdigstilt.
> - Hva jeg kan arbeide videre med selvstendig.
> - Hva som avventer Elias og Sebastian.
> - Hva jeg må gjøre manuelt.
>
> Vi fortsetter i ny context med en mer målrettet og kvoteøkonomisk arbeidsstrategi.

## Hva KI leverte
- Merget #37 (`fe98a1a`), verifiserte frysingen og kommenterte #35 og #37.
- #43: reviewfunnene fra 4.3, README-punktene og status `in-progress`.
- #44: tre grenser for utpakket `.docx`-innhold med tester, spec og `jszip` som direkte avhengighet.
- Oppdaterte `integrasjon/base-3-3b`.

## Hva vi endret og hvorfor
KI endret eget forslag to ganger etter uavhengig review: 50 MiB alene hindret ikke minnekrasj (taggrense lagt til), og attributter og entiteter omgikk taggrensen (tredje grense). Lars godkjente GitHub-reviewen av #37 og ga merge-unntaket; ingen manuelle kodeendringer er dokumentert.

## Endelige .docx-grenser (på `main`, `shared/grenser.ts`)

| Grense | Verdi | Begrunnelse |
| --- | --- | --- |
| `MAX_DOCX_UNPACKED_BYTES` | 50 MiB utpakket | Stopper store utpakkede filer før tekstuttrekk. Alene hindret den ikke minnekrasj, derfor to grenser til. |
| `MAX_DOCX_TAGS` | 300 000 `<`-byte | mammoths minne vokser med antall XML-elementer: 300 000 ga ca. 460 MiB (målt 2026-12-08). Dokumentene i `testdata/` har under 25 000. |
| `MAX_DOCX_MARKUP` | 1 000 000 `=`-, `&`- og blankbyte | Attributter og entiteter koster minne uten `<` og omgikk taggrensen. Dokumentene i `testdata/` har høyst ca. 150 000. |

Alle tre avviser med `DOCUMENT_UNREADABLE`, uten å endre planen. `jszip` er lagt til som direkte avhengighet i `package.json` (#44).

**Godkjenningsgrunnlag:** Elias godtok grenseverdiene og `jszip` i sin GitHub-godkjenning av #44 (merget `8ce6b88`). Det er den eneste menneskelige godkjenningen av verdiene; Lars godkjente ikke verdiene selv, bare #37 og merge-unntaket.

## Testing
#43: typecheck, 853/853, build. #44: typecheck, 861/861, build. Fellesbasen: 2241/2241 ved andre kjøring (ett tidsavbrudd under last i første). CI grønn på #43 og #44. 

**Målt:** minnebruk på små genererte filer, inkludert ca. 460 MiB ved 300 000 tagger (2026-12-08).
**Ekstrapolert, ikke prøvd:** verste tilfelle når alle tre grensene nås samtidig, og minnebruk ved attributt- og entitetsgrensen. Disse verdiene er ikke målt.
**Tidsavbrudd:** i første kjøring av fellesbasen feilet én test på tidsavbrudd under last; andre kjøring ga 2241/2241. Årsaken er ikke undersøkt videre.

Alt over er lokale kjøringer og CI. Ingen manuell kontroll i økten.

## Kontroll og avvik

- #37 ble merget gjennom et uttrykkelig godkjent unntak; Story 4.3 er ikke `done`, og `bmad-build` ble ikke brukt for 4.3.
- Reviewene av `.docx`-grensen var uavhengige KI-underagenter, ikke full BMAD-review (`bmad-code-review` med menneskelig checkpoint).
- **Merge-unntak for #37:** merget etter Lars' GitHub-godkjenning og uttrykkelig unntak fra vanlig prosedyre.
- **Gjenstår for 4.3 (ikke `done`):** `bmad-build`/`bmad-code-review` etter reglene, og alle ferdig-kriteriene i AGENTS.md. Status er `in-progress`.

## Oppfølging 2026-12-08

- #43 og #44 er godkjent av Elias og merget (#44 `8ce6b88`, #43 `2866cc6`). Elias godtok grenseverdiene og `jszip` i godkjenningen av #44.

## Menneskelig kontroll 2026-12-09

Lars Tellef Risøy kontrollerte og godkjente loggen 2026-12-09 med de fem presiseringene over (grenseverdier og godkjenningsgrunnlag, tidsavbruddet, målt mot ekstrapolert, merge-unntaket og 4.3-kravene, KI-review mot BMAD-review).

## KI-kvalitetskontroll 2026-12-08

Utført av Claude (Claude Sonnet 5.5), ikke av et menneske. Utdragene er erstattet av de tre fullstendige meldingene fra transkriptet.

