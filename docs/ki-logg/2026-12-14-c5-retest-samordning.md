# 2026-12-14 — C-5 retest: samordning av dokumentasjon

- **Deltakere:** Elias Wahlquist Sønsteng
- **KI-verktøy:** Claude Code (Claude Sonnet 5.5)
- **Kontrollert av:** Elias Wahlquist Sønsteng godkjente loggutkastet 14.12.2026 etter gjennomlesning. Uavhengig kontroll: Lars Tellef Risøy 14.12.2026, se «Uavhengig kontroll og godkjenning» nederst.

## Oppgave

Samordne C-5-dokumentasjonen etter retest 14.12 slik at C-5 vurderes mot alle opprinnelige akseptansekriterier i Story 3.9 (ekstern person, maskin uten gruppens nøkler, ren klone, bare README, kjerneflyten i demo-modus), ikke bare som en dokumentasjonsendring. Avklare det som sto som «ikke avklart», uten å føre antakelser som fakta.

## Prompt (ordrett)

Prompt 1:

> Intensjonen er at C-5 skal være gyldig etter samtlige opprinnelige akseptansekriterier, ikke bare vurdert som oppfylt gjennom en dokumentasjonsendring.
> ChatGPT har kontrollert Story 3.9, testplanens avsnitt 4 og SM-2-krysslisten direkte mot main.
> Story 3.9 krever uttrykkelig en ekstern person på en maskin uten gruppens nøkler, ren klone, kun README og gjennomføring av kjerneflyten i demo-modus.
> Jeg aksepterer at eksakt SHA ikke er kjent, dersom dette beholdes som en dokumentert begrensning. Ikke bruk mer ressurser på å lete etter commit.
> Før vi ferdigstiller commit 1a84c85:
>
> 1. Identifiser det konkrete grunnlaget for at retesten ble gjennomført i demo-modus.
> 2. Avklar om maskinen var uten gruppens API-nøkler. At demo-modus ikke leser .env, er teknisk støtteinformasjon, men ikke i seg selv bevis på at maskinen var uten gruppens nøkler.
> 3. Still eventuelle nødvendige spørsmål til meg eller testpersonen for å bekrefte disse forholdene. Ikke registrer antakelser som fakta.
> 4. Samordne også hovedoversikten docs/etterproving/c5-demo-fra-ren-klone.md, som fortsatt sier at C-5 ikke er bestått og at retest gjenstår.
> 5. Legg frem endelig kravvurdering for Lars til menneskelig godkjenning.
>
> Bevar tidligere testresultater, læringseffekten og begrensningen knyttet til manglende SHA.
> Dersom alle opprinnelige akseptansekriterier kan bekreftes, ferdigstiller vi dokumentasjonen og åpner PR.
> Ingen ny programmering, omfattende testing eller generell validering. Prioriter lavt tokenforbruk og korrekt avslutning.

Prompt 2:

> Jeg bekrefter følgende opplysninger om C-5-retesten 14.12.2026, basert på egen kjennskap til gjennomføringen og etterfølgende samtale med testpersonen:
>
> * Applikasjonen ble kjørt i demo-modus.
> * Testpersonen benyttet egen maskin, uten gruppens API-nøkler eller tilhørende API-konfigurasjon.
> * Testpersonen gjennomførte alle ni steg selvstendig, kun ved hjelp av README og uten tilleggsinstrukser.
> * Samlet tidsbruk var 12 minutter.
>
> Opplysningene bekreftes av Elias Wahlquist Sønsteng i ettertid, etter samtale med testpersonen. Før dette som etterfølgende bekreftelse, ikke som samtidige tekniske målinger.
> Eksakt SHA er fortsatt ukjent. Behold dette og læringseffekten fra første forsøk som dokumenterte metodiske begrensninger.
> Samordne nå C-5-resultatdokumentet, hovedoversikten, testplanen og SM-2-krysslisten. Vurder samtlige opprinnelige akseptansekriterier og klargjør dokumentasjons-PR med endelig kravvurdering for Lars' godkjenning.
> Bevar historikken fra første forsøk. Ikke endre akseptansekriteriene eller igangsett ytterligere testing og programmering uten konkret behov.
> Målet er å ferdigstille C-5 på en faglig og metodisk forsvarlig måte med minimalt tokenforbruk.

Prompt 3:

> Godt. Ferdigstill nå C-5 innenfor gjeldende prosjektregler.
>
> * Utarbeid utkast til KI-logg og sesjonslogg i samsvar med AGENTS.md og docs/ki-logg/README.md.
> * Dokumenter hele arbeidsøkten, etterfølgende menneskelige bekreftelser, gjennomførte dokumentasjonsendringer og gjenværende metodiske begrensninger.
> * Dokumenter at ingen nye programvaretester eller kodeendringer er gjennomført.
> * Presenter loggutkastene for min kontroll før de lagres.
> * Klargjør deretter én samlet dokumentasjons-PR med kravvurderingen til Lars for endelig faglig godkjenning.
> * Kontroller at dokumentasjonen er konsistent, uten å starte en ny omfattende valideringsrunde.
>
> Behold tidligere testresultater og forbehold. Ikke registrer godkjenninger før de faktisk er gitt.
> Ingen ytterligere programmering eller testing. Prioriter korrekt avslutning og minimalt tokenforbruk.

Prompt 4 (utdrag; originalteksten er ikke gjengitt i sin helhet, og utelatt del er ikke rekonstruert):

> Jeg godkjenner loggutkastene etter gjennomlesning. Lagre og commit KI-loggen og sesjonsloggen, push branchen og opprett én samlet PR mot main. [...] Ikke merge før Lars har godkjent og CI er grønn.

## Hva KI leverte

- Fant at dokumentene ikke belegget demo-modus og nøkkelfrihet for retesten (utledet fra «9/9 steg»; API-konfigurasjon «ikke avklart») og stilte spørsmål i stedet for å anta.
- Etter Elias' bekreftelse: oppdaterte `docs/testplan/c5-retest-resultat-2026-12-14.md` (ettertidsbekreftelse og kravvurdering per kriterium), `docs/etterproving/c5-demo-fra-ren-klone.md`, `docs/testplan/testplan.md` (§4) og `docs/testplan/sm2-kryssliste.md`. Commit `0a2ddbd`.
- Utkast til denne loggen og sesjonsloggen.

## Hva vi endret og hvorfor

- Formuleringen i `1a84c85` om at API-konfigurasjon «ikke avgjør kravet» fordi demo-modus ikke leser `.env`, ble fjernet: det er ikke bevis for en maskin uten nøkler.
- Statusen er foreslått som «oppfylt med forbehold», ikke endelig bestått.
- Beholdt: forsøk 1 som ikke oppfylt, læringseffekten (samme deltaker), ukjent SHA (`4087dc5` er ikke bekreftet testet).

## Testing

Ikke testet. Ingen programvaretester er kjørt og ingen kode er endret; kun dokumentasjon. Konsistens mellom dokumentene er kontrollert ved gjennomlesing, ikke ved automatisk validering.

## Kontroll og avvik

- Demo-modus, egen maskin uten gruppens nøkler, bare README og 12 minutter er bekreftet av Elias i ettertid etter samtale med testpersonen. Dette er ikke samtidige målinger og er ikke etterprøvd mot andre kilder.
- Gjenværende metodiske begrensninger: læringseffekt (samme deltaker som i forsøk 1), ukjent SHA, ettertidsbekreftelse, én deltaker.
- Lars' godkjenning av kravvurderingen var ikke gitt da loggen ble skrevet; den er registrert nederst.

## Uavhengig kontroll og godkjenning

Lars Tellef Risøy (annet gruppemedlem enn Elias) har 14.12.2026 gjennomgått KI-loggen og uttrykkelig godkjent den og kravvurderingen av C-5: «Jeg har gjennomgått KI-loggen og godkjenner den, samt kravvurderingen av C-5 som oppfylt med dokumenterte metodiske forbehold.»

Godkjenningen er meddelt av Elias og ført av KI. Dokumentene oppdatert i etterkant: `c5-retest-resultat-2026-12-14.md`, `c5-demo-fra-ren-klone.md`, `testplan.md` (§4) og `sm2-kryssliste.md`. Ingen programvaretester er kjørt og ingen kode er endret; testresultater, metodiske forbehold og historiske avvik er bevart. SM-2: 43 oppfylt, 5 delvis, 0 ikke oppfylt. Lars' formelle PR-godkjenning og merge gjenstår.
