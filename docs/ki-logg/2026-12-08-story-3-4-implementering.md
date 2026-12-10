# 2026-12-08 — Story 3.4: Gjennomgå forslag med kildeutdrag (implementering)

- **Deltakere:** Sebastian Byfuglien
- **KI-verktøy:** Claude Code (Claude Opus 5.5) med BMAD-workflowen `bmad-build` og subagenter
- **Kontrollert av:** Lars Tellef Risøy, 2026-12-10

## Oppgave

Implementere Story 3.4 etter den godkjente specen. F7 skal vise forslagene med felter, feltstatus og kildeutdrag, slik at troppssjefen kan kontrollere hvert forslag mot dokumentet. Alt er skrivebeskyttet, og arbeidet skulle gjøres med TDD og faktisk RED. Etterpå skulle så mye som forsvarlig av UX- og tilgjengelighetskontrollen automatiseres i en ekte nettleser.

## Prompt (ordrett)

1.
> /bmad-build 3-4-gjennomgå-forslag-med-kildeutdrag
>
> Implementer Story 3.4 i henhold til godkjent spec på feat/3-4-kildeutdrag.
>
> Bruk subagenter som anbefalt av workflowen.
>
> Følg obligatoriske checkpoints og TDD. Kontroller faktisk RED før funksjonell implementering.
>
> Automatiser verifikasjon så langt som mulig. Begrens manuelle kontroller til de avtalte UX- og tilgjengelighetskontrollene.
>
> Gjenbruk eksisterende komponenter og testbevis. Ikke utvid omfanget eller gjenåpne godkjente beslutninger.
>
> Kjør tester i PowerShell.
>
> Ingen push, formell Approve eller merge.
>
> Stopp ved neste obligatoriske menneskelige beslutningspunkt. Minimer tokenbruk.

2.
> Implementeringen og de rapporterte testresultatene tas til etterretning.
>
> ## Avklaring av reviewfunn
>
> Jeg godkjente ordlyden «(tittel mangler)» som endelig under UX-avklaringene før CHECKPOINT 1.
>
> Undersøk hvorfor reviewen har lagt til [FORELØPIG]. Dersom dette er i strid med min dokumenterte beslutning, korriger merkingen gjennom riktig prosess. Ikke gjenåpne UX-beslutningen uten faglig grunn.
>
> ## Verifikasjon
>
> Gjenbruk tilnærmingen med automatisert nettleserverifikasjon fra 3.3b.
>
> Gjennomfør så langt det er forsvarlig automatisk:
>
> - Layout ved 1366 og 1920 CSS-piksler.
> - Lange filnavn, titler og kildeutdrag.
> - Fargen på «Aktiv».
> - Gråtonevisning med skjermbilder.
> - Enter og Space i forslagslisten i en ekte nettleser.
> - Fokus ved aktivering, skjuling og gjenåpning av oversikten.
> - At planen forblir uendret.
>
> Kontroller at TEKNISK-03-verifikasjonen dekker alle relevante felt, merknader og kildeutdrag, ikke bare de seks aktivitetsfeltene.
>
> Ikke etabler et nytt omfattende testframework.
>
> Jeg gjennomfører nødvendige visuelle vurderinger og Narrator. Bevar eventuelle eksplisitte manuelle krav i specen.
>
> Samle skjermbilder og resultater slik at jeg kan gjennomføre én kort, samlet UX-vurdering.
>
> ## Dokumentasjon
>
> Bevar KI-loggutkastet utenfor repoet frem til min gjennomgang og uavhengig kontroll.
>
> Bevar faktisk RED–GREEN-dokumentasjon og Review Triage Log.
>
> Ikke fremstille reviewen i byggeøkten som erstatning for uavhengig bmad-code-review i fersk context.
>
> Story 3.4 skal fortsatt stå som review.
>
> Ingen push, formell Approve eller merge uten mandat.
>
> Prioriter ferdigstilling av 3.4 og rask overgang til 3.5. Minimer tokenbruk.

3.
> Som UX-ansvarlig fastsetter jeg følgende fire beslutninger som endelige per 08.12.2026:
>
> - Overskrift: «Gjennomgang – ‹filnavn›».
> - Manglende tittel: «(tittel mangler)».
> - «Vis alle forslag (M)» plasseres i toppfeltet.
> - Fokus blir i listen ved aktivering av forslag.
>
> Dokumenter beslutningene i UX-.memlog.md og fjern relevante [FORELØPIG]-markeringer. Bevar historikken i den frosne specen og referer til den nye beslutningen.
>
> Dette er en formalisering av tidligere UX-valg, ikke en endring av funksjonaliteten.
>
> Jeg aksepterer den rapporterte automatiserte nettleserverifikasjonen, inkludert begrensningen knyttet til eksisterende demo-server på port 3000.
>
> Oppdater KI-loggutkastet med de faktiske promptene og denne beslutningen.
>
> Ikke gjenta allerede gjennomførte tester uten konkret behov.
>
> Behold status review. Ingen push eller merge.

4.
> Jeg godkjenner den visuelle UX-verifikasjonen av Story 3.4 etter gjennomgang av alle tolv skjermbildene med bistand fra ChatGPT.
>
> Layout, lesbarhet, gråtoner, statusmarkeringer, lange tekster og skjult forslagsoversikt godkjennes. Ingen ytterligere visuelle endringer kreves.
>
> Dokumenter godkjenningen i testbeviset og KI-loggutkastet.
>
> Narrator gjenstår. Behold status review.

5.
> Jeg godkjenner den visuelle UX-verifikasjonen og Narrator-kontrollen for Story 3.4. Alle seks manuelle kontrollpunkter for Narrator er kontrollert og godkjent.
>
> Oppdater testbeviset, specen, sesjonsloggen og KI-loggutkastet med mine faktiske observasjoner og godkjenning. Ikke konstruer ordrette skjermleserutsagn.
>
> Ingen ytterligere manuell testing eller kosmetiske endringer.
>
> Commit dokumentasjonen lokalt. Behold status review. Ingen push eller merge.
>
> Avslutt økten.

6. (Ny, fersk økt: uavhengig code review)
> /bmad-code-review Gjennomfør uavhengig bmad-code-review av Story 3.4.
>
> Branch: feat/3-4-kildeutdrag.
> Forventet HEAD: 8c41670.
> Utgangspunkt for storyens diff: 159bb36.
>
> Følg CLAUDE.md, AGENTS.md og obligatorisk review-workflow.
>
> Kontroller særlig:
> - Alle akseptansekriterier mot faktisk implementering.
> - Begrunnelsene for de 17 avviste funnene fra implementeringsreviewen.
> - TDD, testkvalitet og bevart regresjonsdekning.
> - Sikker rendring av ubetrodd innhold.
> - Tilstandshåndtering og at planen forblir uendret.
> - Grunnlaget for videre implementering av 3.5.
>
> Bruk uavhengige reviewere i henhold til workflowen, inkludert Acceptance Auditor.
>
> Gjenbruk dokumenterte manuelle testbevis. Ikke gjenta manuell testing uten konkret begrunnelse.
>
> Kjør typecheck, test og build i PowerShell.
>
> Presenter kun reelle funn med evidens, alvorlighetsgrad og anbefalt behandling.
>
> Stopp før rettelser og triagebeslutninger. Ingen push, Approve, merge eller endring av sprint-status.
>
> Minimer tokenbruk.

7.
> Jeg beslutter følgende triage for Story 3.4:
>
> D1 – PATCH, alternativ B.
> Følg akseptansekriteriet og benytt samme årsakstekster som F4. Gjenbruk eksisterende konvertering og validering der det er mulig. Bevar opprinnelige feltverdier og feltstatuser. Skriv en regresjonstest som faktisk feiler før rettelsen.
>
> D2 – DEFER til Story 3.5.
> Dokumenter under Åpne punkter og i deferred-work.md. Avklar med Elias før CHECKPOINT 1 godkjennes for 3.5:
> - ISO-format kontra redigerbart visningsformat.
> - Én autoritativ kilde for redigerbare feltverdier.
> - Validering og konsistente årsakstekster.
> - Markering av felt endret av bruker.
> - Fokusmål etter godkjenning og avvisning.
>
> Ikke implementer disse endringene i 3.4.
>
> P1 – PATCH.
> Test alle tre behandlingstilstandene, korrekt tilordning til hvert forslag og telleren «Godkjent 1 · Avvist 1 · Ubehandlet 1».
>
> Kontroller også at testen fanger feilaktig ombytting av behandlingstilstandene.
>
> P2 – PATCH.
> Oppdater testprosedyren for fremtidig regresjonstesting. Bevar den historiske dokumentasjonen av hva som faktisk ble testet og godkjent i 3.3b.
>
> Korriger de faktiske feilene i begrunnelsene for tidligere funn #8 og #15. Bevar reviewhistorikken.
>
> De øvrige 24 funnene kan avvises med dokumentert begrunnelse. For tilgjengelighetsfunnene skal du kontrollere at ingen eksplisitte akseptansekriterier brytes. Narrator-godkjenning alene er ikke grunnlag for å avvise et konkret teknisk tilgjengelighetsbrudd.
>
> ## Verifikasjon
>
> Kjør relevante regresjonstester, typecheck, full testkjøring og build i PowerShell etter rettelsene.
>
> Ikke gjenta manuell verifikasjon med mindre rettelsene påvirker det som tidligere ble godkjent.
>
> ## Dokumentasjon
>
> Ferdigstill Review Triage Log, sesjonslogg og nødvendige prosjektartefakter.
>
> Bekreft at specens done-status er workflowens implementeringsstatus, mens sprint-status review beholdes frem til Definition of Done er oppfylt.
>
> Oppdater KI-loggutkastet utenfor repoet med denne reviewen, mine triagebeslutninger og rettelsene.
>
> Ikke marker KI-loggen som kontrollert av et gruppemedlem.
>
> Commit rettelsene lokalt.
>
> Ingen push, Approve, merge eller overgang til done i sprint-status.
>
> Presenter kort sluttrapport med commits, testresultater og eventuelle gjenstående blokkeringer.
>
> Minimer tokenbruk.

8.
> Jeg godkjenner de rapporterte reviewrettelsene for Story 3.4.
>
> Åpne KI-loggutkastet i ../G99-review-notes/ki-logg-utkast-2026-12-08-story-3-4-implementering.md.
>
> Fyll inn følgende under «Hva vi endret og hvorfor»: [teksten står ordrett under «Hva vi endret og hvorfor»]
>
> Behold loggen som utkast utenfor repoet frem til et gruppemedlem har kontrollert den.
>
> Ingen ytterligere review eller testing av 3.4 uten konkret begrunnelse.
>
> Behold sprint-status review.
>
> Ingen push, Approve eller merge.
>
> Avslutt økten.

## Hva KI leverte

- F7 med tre soner: forslagsoversikt (ett tabulatorstopp med piltaster og «Skjul»), aktivt forslag (`<dl>` med feltstatus og årsak fra `valider()`) og kildeutdrag (kort med verifiseringstekst). Telleren og «Vis alle forslag (M)» står i toppfeltet.
  - Nye filer i `client/src/analyse/`: `Forslagsoversikt`, `AktivtForslag`, `Kildeutdragskort`, `Gjennomgangsteller`, `gjennomgangstilstand`, `gjennomgangsberegning` og `Gjennomgang.css`.
  - Endret: `Gjennomgang.tsx` og `App.tsx`.
- `visDato`, `visKategori`, `INGEN_MERKNADER` og `TITTEL_MANGLER` er flyttet til `client/src/felles/feltverdi.ts`.
- Tester: `Gjennomgang.test.tsx`, `gjennomgangsberegning.test.ts` og `gjennomgangstilstand.test.ts`. `AnalyseF6.test.tsx` er tilpasset, og TEKNISK-03 kjøres nå gjennom `server/core/forslag.ts`.
- Engangsskriptet `docs/testplan/3-4/f7.mjs` kjører headless Edge via CDP, som i 3.3b. Det lager skjermbilder og `resultat.json`.

## Hva vi endret og hvorfor

Jeg besluttet å videreutvikle eksisterende F7 og beholde Story 3.4 samlet. Fire UX-beslutninger og en målrettet spec-review presiserte brukerflyten og rettet åtte mangler før implementeringen.

Jeg stilte krav om faktisk RED før implementering, gjenbruk av eksisterende komponenter og sikker rendring av ubetrodd innhold.

Jeg prioriterte automatisert nettleserverifikasjon og gjennomførte en KI-assistert vurdering av tolv skjermbilder samt egen Narrator-kontroll. Brukeropplevelsen ble godkjent uten ytterligere kosmetiske endringer.

Etter uavhengig code review besluttet jeg å rette valideringsteksten slik at F7 følger samme akseptansekriterium som F4, styrke testdekningen for behandlingstilstand og oppdatere regresjonsprosedyren uten å endre historiske testbevis.

Jeg utsatte arkitekturavklaringen om redigerbare feltverdier til Story 3.5, fordi den ikke utgjør en funksjonsfeil i 3.4.

Jeg godkjente de rapporterte rettelsene etter at alle 2335 tester, typecheck og build var grønne.

## Testing

- RED: 12 av 14 og 36 av 36 nye tester feilet mot en tom stub og den gamle F7.
- GREEN etter implementeringen og byggeøktens review-rettelser (på `8c41670`, før den uavhengige code reviewen), kjørt i PowerShell: `npm run typecheck` grønt, `npm test` 85 filer / 2333 tester grønt, `npm run build` grønt. *[Presisering 10.12, mekanisk: 2335 tester er tallet etter patchene fra den uavhengige code reviewen, se avsnittet «Uavhengig code review i fersk økt». Tallene er ikke motstridende; kilde: spec 3.4 Review Triage Log (2333 på `8c41670`) og sesjonslogg `997-…` (2335).]*
- Nettleser (headless Edge, automatisk) ved 1366 og 1920 px:
  - Ingen overflyt med lange filnavn, titler og utdrag.
  - «Aktiv» bruker ikke fokusfargen.
  - Enter, Space og piltaster virker, og listen er ett tabulatorstopp.
  - Fokus er riktig ved aktivering, skjuling og gjenåpning.
  - Planen er uendret.
  - Det er tatt skjermbilder i gråtoner.
- Visuell UX-verifikasjon: godkjent av Sebastian 2026-12-08, med bistand fra ChatGPT, etter gjennomgang av alle tolv skjermbildene. Godkjent er layout, lesbarhet, gråtoner, statusmarkeringer, lange tekster og skjult forslagsoversikt. Ingen visuelle endringer kreves.
- Narrator i Edge: godkjent av Sebastian 2026-12-08. Alle seks manuelle kontrollpunktene ble kontrollert og godkjent, og ordrette skjermleserutsagn er ikke gjengitt.

## Kontroll og avvik

- **Review i byggeøkten:** Tre KI-reviewere i byggeøkten (Blind Hunter, Edge Case Hunter og Verification Gap) ga 20 funn.
  - Tre ble rettet: tilstandsfunksjonene manglet enhetstester, TEKNISK-03 sjekket ikke dato og kategori, og «(tittel mangler)» ble merket [FORELØPIG].
  - 17 ble avvist med begrunnelse i specens Review Triage Log.
  - Dette er ikke en uavhengig code review. `bmad-code-review` i fersk økt gjensto på tidspunktet for byggeøkten; den ble senere gjennomført og er dokumentert i avsnittet «Uavhengig code review i fersk økt» nedenfor.
- **[FORELØPIG]-merkingen:** Sebastian mener ordlyden «(tittel mangler)» ble godkjent som endelig før CHECKPOINT 1. I specen står Beslutninger likevel som «ordlyd [FORELØPIG]», så merkingen fulgte det som er dokumentert. Sebastian fastsatte deretter, som UX-ansvarlig, alle fire valgene som endelige per 2026-12-08: h1, «(tittel mangler)», «Vis alle forslag (M)» i toppfeltet og fokus i listen ved aktivering. Beslutningen er ført i UX-`.memlog.md`, og [FORELØPIG]-markørene er fjernet i koden. Den frosne specen er bevart og viser til beslutningen. Funksjonaliteten er uendret, og testene er ikke kjørt på nytt fordi endringen bare gjelder kommentarer.
- **Nettleserverifikasjonen** er akseptert av Sebastian, inkludert at den kjørte mot en demo-server som allerede var startet på port 3000.

## Uavhengig code review i fersk økt (prompt 6 og 7)

- **Review:** `bmad-code-review` med fire uavhengige KI-reviewere (Blind Hunter, Edge Case Hunter, Verification Gap og Acceptance Auditor) mot `159bb36..8c41670`. Ingen blokkerende brudd på akseptansekriteriene. F7 er skrivebeskyttet, ubetrodd tekst vises som ren tekst, og planen endres ikke.
- **De 17 avviste funnene fra byggeøkten:** Konklusjonene holder. Begrunnelsene for #8 (feil linjehenvisning, og «trimmer» er upresist) og #15 (feil kilde for 1366 px) hadde faktiske feil. De er korrigert i specen, og den opprinnelige teksten er bevart.
- **Sebastians triage:**
  - D1: PATCH, alternativ B. Årsaksteksten for ugyldig dato skal være den samme som i F4.
  - D2: DEFER til 3.5. Ført i «Åpne punkter» nr. 14 i `epics.md` og i `deferred-work.md`, og skal avklares med Elias før CHECKPOINT 1 for 3.5.
  - P1 og P2: PATCH.
  - De øvrige funnene er avvist med begrunnelse. Tilgjengelighetsfunnene er vurdert teknisk mot NFR-7, UX-DR32, UX-DR39 og WCAG 1.3.1/2.4.1, ikke bare mot Narrator-godkjenningen.
- **Rettelser:**
  - `feltarsak` viser datoene med `visDato` og validerer med visningsformatet, som i F4. Feltverdiene og feltstatusene er uendret.
  - Ny test for «Godkjent», «Avvist» og telleren.
  - Merknad for regresjonstesting i prosedyren for 3.3b.
  - Review Triage Log, iterasjon 2, i specen.
- **TDD:** Regresjonstesten for D1 feilet av riktig grunn før rettelsen. For P1 viste en mutasjonskontroll at testen feiler når «Godkjent» og «Avvist» byttes om, og når plassene i telleren byttes om.
- **Testing (PowerShell):** `npm run typecheck` grønt, `npm test` 85 filer / 2335 tester grønt og `npm run build` grønt. Manuell verifikasjon er ikke gjentatt, fordi demo-svarene ikke har ugyldige datoer og de godkjente skjermbildene derfor er uendret.
- **Status:** `done` i specen er workflowens implementeringsstatus. Storyen står `review` i sprint-status til definisjonen av ferdig er oppfylt.
