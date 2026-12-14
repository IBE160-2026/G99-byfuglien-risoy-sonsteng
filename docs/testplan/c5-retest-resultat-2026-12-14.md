# C-5: retest 14.12.2026

Meldt av Elias Wahlquist Sønsteng med skrivetillatelse, videreformidlet av Lars Tellef Risøy. Ført av KI. Godkjent av Lars 14.12.2026. Forsøk 1 (`c5-resultat-2026-12-13.md`) beholdes uendret som ikke oppfylt.

| Felt | Verdi |
| --- | --- |
| Deltaker | Samme eksterne person som i forsøk 1 (læringseffekt) |
| Gjennomføring | Selvstendig, ved hjelp av README |
| Resultat | 9/9 steg bestått |
| Tidsbruk | 12 minutter (forsøk 1: 20 minutter) |
| Miljø | Ren klone, Windows 11, Chrome, Node.js 26.7.0 |
| Eksakt commit (SHA) | Ikke avklart |
| API-konfigurasjon på maskinen | Ikke avklart |

**Begrensninger:** deltakeren kjente oppgaven fra forsøk 1, så tidsforbedringen og selvstendigheten kan ikke tilskrives README alene. Uten SHA kan resultatet ikke knyttes til en bestemt versjon.

## Etterfølgende observatøropplysninger (Elias, 14.12.2026)

Tillegg. Tabellen og begrensningene over er uendret. Opplysningene under er gitt i ettertid av Elias Wahlquist Sønsteng, som var observatør, og er ført av KI uten at de er etterprøvd mot andre kilder. Ingen testbevis er lagt til.

| Opplysning | Kilde |
| --- | --- |
| Deltakeren brukte bare README, uten tilleggsinstruksjoner | Elias, i ettertid |
| Testen ble ikke gjennomført på Windows-maskinen som senere ble undersøkt | Elias, i ettertid |

**Fortsatt uavklart (ikke rekonstruert):** eksakt testet SHA og API-konfigurasjonen på maskinen. Planlagt commit var `4087dc5`, men det er ikke bekreftet at den ble testet, og den skal ikke leses som testet versjon.

### Vurdering mot etterprøvingen i PRD C-5 (KI-forslag til Lars)

PRD-kravet er at en person utenfor gruppen kloner repoet, følger README og gjennomfører kjerneflyten i demo-modus (opplasting, gjennomgang, godkjenning, fullføring, visning i årshjulet).

- **Dokumentert og tilstrekkelig for kravet:** ekstern deltaker, ren klone, 9/9 steg, demo-modus, Lars' godkjenning 14.12. Elias' tillegg om at bare README ble brukt dekker kravet «følger README».
- **Ikke avgjørende for kravet:** SHA. Den svekker sporbarheten til en bestemt versjon, ikke at kjerneflyten ble gjennomført fra README. API-konfigurasjon: demo-modus leser ikke `.env` (FR-18), så en nøkkel på maskinen påvirker ikke demo-flyten.
- **Forbehold som beholdes:** samme deltaker som i forsøk 1 (læringseffekt, som testplanen §5 vil føre som begrensning), og at testet versjon ikke kan knyttes til en SHA.
- **Konklusjon:** «Oppfylt med forbehold» står. Ny test er ikke nødvendig for kravet. Det er Lars' avgjørelse; godkjenningen hans er ikke endret.
