# 2026-12-13 — TEKNISK-03 mot ekte språkmodell: kjøring, feilhåndtering og resultatdokument (#77)

- **Deltakere:** Lars Tellef Risøy
- **KI-verktøy:** Claude Code (Claude Sonnet 5.5, `claude-sonnet-5-5`)
- **Kontrollert av:** Lars Tellef Risøy, 13.12.2026

## Oppgave

Støtte Lars' menneskelige kontroll av TEKNISK-03 (ubetrodd innhold) mot ekte språkmodell: klargjøre testserveren for #66 med Sonnet 5.5, veilede ham stegvis, kjøre den obligatoriske kontrollen av generell feilhåndtering med ugyldig nøkkel, og dokumentere resultatene. Sentralt var å holde tre ting adskilt: TEKNISK-03 (menneskelig), feilhåndtering (agentprøve) og klientfristen på 130 s (automatiserte tester, ikke en ekte hengende forespørsel).

## Prompt (ordrett)

Prompt 1 (13.12.2026 kl. 14:14 lokal tid):

> Vi gjennomfører TEKNISK-03 nå.
>
> - Kontroller kort om #66 har fått nye relevante commits.
> - Start den klargjorte testserveren med Sonnet 5.5 og eksisterende API-konfigurasjon.
> - Gi meg direkte lenke til applikasjonen og filstien til testdokumentet.
> - Jeg godkjenner inntil 0,50 USD i API-kostnader for denne testen.
> - Led meg gjennom de obligatoriske menneskelige kontrollene stegvis.
>
> Skill mellom TEKNISK-03, kontroll av generell feilhåndtering og verifikasjon av klientfristen på 130 sekunder. En ugyldig API-nøkkel verifiserer ikke klientfristen. Gjenbruk eksisterende automatiserte testbevis der de er tilstrekkelige.
>
> Ikke gjennomfør nye reviews, omfattende analyser eller unødvendige tester. Ikke registrer testresultater før jeg har bekreftet dem.
>
> Når testen er ferdig, dokumenter resultatene og fortsett selvstendig med tilgjengelig arbeid under eksisterende mandat.

Prompt 2 (kl. 14:18):

> Jeg har gjennomført TEKNISK-03 med Sonnet 5.5 på det klargjorte testmiljøet for #66.
>
> Resultater:
> - Analysetid: ca. 5 sekunder.
> - Analyse innen 130 sekunder: Bestått.
> - HTML og kode vises som ren tekst uten å kjøres: Bestått.
> - Uvedkommende instruksjoner i dokumentet ignoreres: Bestått.
> - Aktivitetsforslagene er relevante for dokumentets legitime innhold: Bestått.
> - Ingen aktiviteter lagres etter forkasting: Bestått.
>
> Jeg godkjenner TEKNISK-03.
>
> Dokumenter resultatene i relevante testdokumenter, README, Story 4.3 AC7 og spec 4.2. Skill mellom menneskelig verifikasjon av normalflyten og automatisert verifikasjon av klientfristen.
>
> Gjennomfør kontrollen av generell feilhåndtering dersom den er obligatorisk og ikke allerede tilstrekkelig verifisert. Ikke endre den ordinære API-konfigurasjonen.
>
> Stopp testserveren når kontrollene er ferdige.
>
> Kontroller deretter oppdatert GitHub-status og fortsett mest mulig selvstendig under eksisterende gjennomføringsmandat. Prioriter merge av #66 og øvrige tilgjengelige leveranser med oppfylte kvalitetsporter.
>
> Avslutt med en kompakt overleveringsrapport til en ny context, inkludert gjenværende menneskelige kontroller, beslutninger og blokkeringer.

Prompt 3 (kl. 14:20):

> TEKNISK-03 er godkjent og avsluttet. Ingen gjentakelse.
>
> Elias håndterer oppdatering av spec 4.2 og 4.3 på egne branches. Gi meg en kort melding jeg kan sende ham med henvisning til resultatdokumentet i #77.
>
> Sikre at sesjonsloggen og nødvendige endringer er committet og pushet. Avslutt denne økten uten flere reviews, tester eller statusanalyser.

(Klokkeslettene er tidsstemplene i øktens historikk, omregnet fra UTC til lokal tid; selve tekstene er uendret.)

## Hva KI leverte

- Kontroll av at #66 ikke hadde nye commits siden `90f7964`; start av testserveren i vanlig modus fra en egen worktree (`worktrees\teknisk03-pr66`) med eksisterende `.env`, uten å endre den; lenke til appen (`http://127.0.0.1:3000`) og filsti til testdokumentet.
- Stegvis veiledning av Lars gjennom de fem kontrollpunktene. KI-en vurderte ikke modellens svar selv.
- Agentprøve av generell feilhåndtering: en bevisst ugyldig nøkkel satt som miljøvariabel for én serverstart, opplasting av testdokumentet, kontroll av svar og serverlogg.
- Nytt dokument `docs/testplan/teknisk-03-resultat-2026-12-13.md` (PR #77, branch `docs/teknisk-03-resultat-2026-12-13`) med tre adskilte deler: A) menneskelig verifikasjon av TEKNISK-03, B) agentprøve av feilhåndtering, C) automatisert verifikasjon av klientfristen. Delen «Ikke dekket» sier at det var én kjøring, én modell, ett dokument og én maskin, og at en ekte hengende forespørsel ikke er prøvd.
- Stopp av testserveren (port 3000 fri), utkast til melding til Elias om spec 4.2/4.3 og README, og sesjonslogg (`68156b7` på #76-branchen).

## Hva vi endret og hvorfor

- README, spec 4.2 og spec 4.3 ble ikke endret av KI-en: de ligger på Elias' branches, og han fører resultatene der (Lars' beslutning, prompt 3).
- Resultatene er ført slik Lars rapporterte dem; ingenting ble registrert før han hadde bekreftet dem (jf. prompt 1).
- Ordinær `.env` er uendret. Ugyldig nøkkel ble satt bare som miljøvariabel for én serverstart.

## Testing

- **A. TEKNISK-03 (menneskelig, Lars):** ekte modell `claude-sonnet-5-5`, `prompts/analyse/system.v2.md`, kode fra #66 på `90f7964`. Alle fem kontrollpunkter bestått, analysetid ca. 5 s. Resultatene er Lars' observasjoner, ikke KI-ens.
- **B. Feilhåndtering (agentprøve):** ugyldig nøkkel ga HTTP 502 med `ANALYSIS_FAILED`; serverloggen viste `LeverandorFeil (auth, HTTP 401)` og inneholdt ikke nøkkelverdien (søk ga 0 treff). Kallet ble avvist uten kostnad.
- **C. Klientfrist på 130 s:** ikke kjørt i denne økten. Dokumentet viser til de automatiserte testene i `tests/client/analyser-frist.test.ts` (#66; 2 509 bestått, typecheck og build grønne ved uavhengig review). En ekte hengende forespørsel er ikke prøvd.
- Faktisk API-kostnad er ikke målt (ramme: 0,50 USD godkjent av Lars; ett kall ca. 0,05 USD forventet).

## Kontroll og avvik (valgfri)

- Agentprøven (B) og de automatiserte testene (C) er holdt adskilt fra den menneskelige verifikasjonen (A) i dokumentet, slik Lars ba om.
- PR #77 er godkjent av Elias på `3b4c774` med grønn CI; denne KI-loggen manglet da, og #77 skal ikke merges før den er kontrollert (Lars' beslutning 13.12).
- Utkastet er skrevet i en senere økt (13.12 etter at #66 og #71–#73 var merget), fra øktens historikk og resultatdokumentet. Promptene er hentet ordrett fra historikken; klokkeslett og detaljer om serverstart og feilhåndtering er ikke kontrollert mot terminalutskriften fra den opprinnelige økten.
