# SM-2: kryssliste krav → story → verifikasjon

Testplanen avsnitt 8. Generert 2026-12-08 fra `epics.md`, `sprint-status.yaml` og testfilene, regenerert 2026-12-11, og **fylt ut 2026-12-13**. Sluttføres 13.–15.12.

> **Status: KI-utfylt, foreløpig vurdering som venter på menneskelig kontroll.** Resultatene er satt av en KI-agent (Claude Code) på grunnlag av kode, testfiler, testresultater og førte kontroller. Ingen rad er kontrollert eller signert av et gruppemedlem, og ingenting her er en godkjenning. Kolonnen «Kontrollert av, dato» fylles ut av et menneske.

## 1. Grunnlag

- **Vurdert versjon:** lokal, foreløpig integrasjon `1f4ba84` (ikke pushet). Den består av `main` `adf6149` og PR #61 (`5373148`), #67 (`0976f52`), #66 (`90f7964`), #62 (`03ad890`), #69 (`037482e`), #70 (`3a77fef`), #65 (`0ac0753`), #72 (`55036f4`), #71 (`eb84318`), #30 (`a87110a`), #31 (`afe9591`), #64 (`ccce1d4`, Story 3.11, draft) og #51 (`2ad7282`). **Dette er ikke `main`.**
- **Automatiske tester:** typecheck, build og full testsuite er grønne på `1f4ba84` (99 filer, 2600 tester, ingen feilet eller hoppet over; lokal kjøring, ikke CI). Alle testtilfeller sitert under står som `passed` i resultatfilen fra kjøringen. Kjente belastningsavhengige tidsavbrudd er beskrevet i `story-3-11-gjennomforing.md` kap. 11.
- **Menneskelige kontroller** det vises til, er gjort på eldre bygg (`e2ae060` 10.12, `e6c4614` 11.12, Story 3.11-branchen 12.12). Bygget står i hver rad der det betyr noe.
- **Metode:** første utfylling leste testtilfellene på navnenivå mot konsekvensene i PRD-en. I andrekontrollen 13.12 (avsnitt 7) leste en annen KI-agent innholdet i de fleste siterte testene; ikke alle, og ingen test er prøvd ved å ødelegge koden.
- **Oppdatert 13.12.2026:** #62 (squash `7f88252`), #31 (`cab21f2`) og #69 (`e425aaa`) er merget til `main`. I vurdert versjon over er de dermed ikke lenger «ikke på `main`»; 3.10* gjelder fortsatt bare til en ny integrasjon er vurdert. Elias' Safari-stikkprøve (#71) er ikke merget.
- **Merge-status:** stories merket `*` i tabellen er helt eller delvis ikke på `main` (3.9 i #30, 3.10 i #31, 3.11 i #64; 4.2s klientfrist i #66). «Merget» betyr ikke formelt `done`: i `sprint-status.yaml` står 1.4, 2.1–2.4, 2.6, 3.7b og 4.1 som `review`, og 3.9–3.11, 4.3 og 4.4 som `in-progress`.

## 2. Resultatverdier

| Verdi | Betydning |
| --- | --- |
| **Oppfylt (automatisk)** | Konsekvensene i PRD-en er dekket av navngitte automatiske tester eller en teknisk kontroll som er gjort. Gjelder `1f4ba84` i jsdom/node, ikke en menneskelig observasjon i nettleser. |
| **Oppfylt (auto + menneske)** | Som over, og den delen som krever observasjon er ført av et gruppemedlem på kode som ikke er endret siden. |
| **Delvis** | Noe er verifisert, men en del av kravet mangler test eller kontroll, eller beviset er gjort før en senere endring. |
| **Krever menneske** | Det avgjørende beviset er en menneskelig kontroll som ikke er gjort eller ført. |
| **Ikke verifisert** | Intet bevis funnet. |
| **Avvik** | Kontroll viser at kravet ikke er oppfylt. |

## 3. Oversikt

| Krav | Kort beskrivelse (PRD) | Stories (`*` = ikke merget) | Resultat (KI 13.12, foreløpig) | Kontrollert av, dato |
| --- | --- | --- | --- | --- |
| FR-1 | Opprette aktivitet med tittel, start, slutt, kategori, ansvarsområde og valgfrie merknader | 1.2, 1.5 | Oppfylt (automatisk) | |
| FR-2 | Blokkere lagring og godkjenning ved manglende/ugyldig felt, brutt datoregel eller for lang merknad | 1.2, 1.5, 1.6, 2.5, 3.5, 3.11* | Oppfylt (automatisk) | |
| FR-3 | Åpne aktivitet fra års- og månedsvisningen og se alle feltene | 2.4 | Oppfylt (automatisk) | |
| FR-4 | Redigere alle felt og lagre | 2.5 | Oppfylt (automatisk) | |
| FR-5 | Slette etter bekreftelse | 2.6 | Oppfylt (automatisk) | |
| FR-6 | Valgfrie merknader over flere avsnitt med øvre tegngrense, aldri forkortet automatisk | 1.2, 1.5, 1.6, 2.4, 2.5, 3.5, 3.11* | Oppfylt (automatisk) | |
| FR-7 | Varig lokal lagring, også etter omstart | 1.2, 1.5, 3.6, 3.7a | Oppfylt (automatisk) | |
| FR-8 | Sirkulært, interaktivt årshjul med 12 måneder | 1.3, 1.5, 2.5, 2.6, 3.7b | Oppfylt (automatisk) | |
| FR-9 | Inneværende år ved oppstart, fritt valg av kalenderår | 1.3, 3.7b | Oppfylt (automatisk) | |
| FR-10 | Zoom til måned og tilbake, navigasjon mellom måneder, ISO-uker | 2.1, 2.2 | Oppfylt (automatisk) | |
| FR-11 | Flerdagsaktivitet vises i alle berørte perioder, lagres én gang | 1.3, 2.2, 2.5, 2.6 | Oppfylt (automatisk) | |
| FR-12 | Fast visuell identitet per kategori, gjenkjennelig uten farge | 1.4, 2.2, 2.3, 2.4, 3.11* | Oppfylt (auto + menneske) | |
| FR-13 | Lesbar årsvisning med mange aktiviteter i én måned, alle kan åpnes | 1.4, 2.2, 2.3 | Delvis | |
| FR-14 | Tydelig tom tilstand | 1.3, 2.1 | Oppfylt (automatisk) | |
| FR-15 | Laste opp ett dokument om gangen, .docx eller tekstbasert PDF | 3.3a, 3.3b, 3.6, 3.8 | Oppfylt (automatisk) | |
| FR-16 | Dokument og dokumenttekst lagres ikke permanent | 3.3a, 3.7b | Oppfylt (automatisk) | |
| FR-17 | Aktivitetsforslag med alle felt og feltstatus | 3.2, 3.11*, 4.1, 4.4 | Oppfylt (automatisk) | |
| FR-18 | Demo-modus uten nøkkel og språkmodell | 3.1, 3.3a, 3.3b | Oppfylt (automatisk) | |
| FR-19 | Melding når ingen aktiviteter finnes, planen uendret | 3.2, 3.3a, 3.3b | Oppfylt (automatisk) | |
| FR-20 | Forståelig feil ved analyse, uten automatisk demo-modus, planen uendret | 3.3a, 3.3b, 4.1, 4.2* | Oppfylt (automatisk) på kandidat; Avvik på `main`, se §9 | |
| FR-21 | Alle forslag vises med alle felt, datoer med årstall og tydelig feltstatus | 3.4, 3.11* | Delvis | |
| FR-22 | Redigere og komplettere forslag fram til fullføring | 3.5, 3.11* | Oppfylt (automatisk) | |
| FR-23 | Individuell godkjenning med blokkering ved feil | 3.5, 3.7a, 3.7b, 3.11* | Oppfylt (automatisk) | |
| FR-24 | Avvise forslag, kan omgjøres | 3.5, 3.7b, 3.8, 3.11* | Oppfylt (automatisk) | |
| FR-25 | Ingen KI-aktivitet i planen uten godkjenning og fullføring | 3.7a, 3.7b, 3.11*, 4.3 | Oppfylt (automatisk) | |
| FR-26 | Fullføring sperret ved ubehandlede; atomisk lagring; forkasting | 3.6, 3.7a, 3.7b, 3.8, 3.11* | Oppfylt (automatisk) | |
| FR-27 | Kildeutdrag vises sammen med forslaget | 3.2, 3.4 | Oppfylt (automatisk) | |
| FR-28 | Hvert kildeutdrag verifiseres mot dokumentteksten | 3.2, 3.4, 4.3 | Oppfylt (automatisk) | |
| FR-29 | Manglende/uverifisert kildeutdrag blokkerer ikke og lagres ikke | 3.4, 3.5, 3.7b, 3.8 | Oppfylt (automatisk) | |
| FR-30 | Demo-modus har kildeutdrag som finnes i testdokumentet | 3.1, 3.2, 3.4 | Oppfylt (automatisk) | |
| NFR-1 | Konsistent og atomisk lagring | 1.2, 1.5, 2.5, 2.6, 3.7a, 3.7b | Oppfylt (automatisk) | |
| NFR-2 | Robusthet ved feil | 1.2, 3.3a, 4.1, 4.2* | Oppfylt (automatisk) | |
| NFR-3 | Analysen henger ikke (tidsgrense) | 4.2*, 4.4 | Oppfylt (automatisk) | |
| NFR-4 | Forståelige feil- og valideringsmeldinger | 1.2, 1.3, 1.5, 1.6, 2.5, 2.6, 3.3a, 3.3b, 3.5, 3.7a, 3.7b, 4.2* | Delvis | |
| NFR-5 | Synlig fremdrift under analyse | 3.3b | Oppfylt (auto + menneske) | |
| NFR-6 | Navigasjon under 1 s (foreløpig mål) | 1.3, 2.1, 2.4 | Delvis | |
| NFR-7 | Grunnleggende tilgjengelighet i kjerneflyten | 1.1, 1.3–1.6, 2.1–2.6, 3.3b–3.6, 3.8, 3.10*, 3.11* | Oppfylt (auto + menneske) | |
| NFR-8 | PC og storskjerm/projektor; dokumenterte nettlesere | 1.1, 3.9*, 3.10* | Delvis | |
| NFR-9 | Ubetrodd innhold | 2.2–2.4, 3.2–3.4, 4.1, 4.3 | Oppfylt (auto + menneske) | |
| NFR-10 | Automatiske tester av sentrale regler uten API-nøkkel | 1.2, 2.1, 2.2, 3.1–3.3a, 3.7a, 4.1–4.3 | Oppfylt (automatisk) | |
| C-1 | Bare fiktive dokumenter og testdata | 3.1, 3.9*, 4.3, 4.4 | Oppfylt (auto + menneske) | |
| C-2 | Én ekstern språkmodell, valg begrunnet i arkitekturen | 4.1, 4.4 | Oppfylt (automatisk) | |
| C-3 | Bare dokumenttekst, kategorikontekst og instruksjoner sendes | 3.1, 3.3a, 4.1, 4.3 | Oppfylt (automatisk) | |
| C-4 | Hemmeligheter utenfor Git | 1.1, 3.9*, 4.1, 4.4 | Oppfylt (automatisk) | |
| C-5 | Kjørbar lokalt etter README; ekstern person gjennomfører kjerneflyten | 3.1, 3.9* | Oppfylt (menneske), med forbehold, se §10.24 | |
| C-6 | Lokal enkeltbrukerløsning uten innlogging | 1.1 | Oppfylt (automatisk) | |
| C-7 | Dokument, tekst og kildeutdrag lagres ikke | 3.3a, 3.7a, 3.7b | Oppfylt (automatisk) | |
| C-8 | Brukergrensesnitt på norsk bokmål | 1.1 | Krever menneske | |

**Sum før oppdateringen i §9 (vurdert `1f4ba84`):** Oppfylt (automatisk) 35, Oppfylt (auto + menneske) 1, Delvis 9, Krever menneske 2, Ikke verifisert 0, Avvik 1 (FR-20). Tallet for avvik gjelder PRD-kravene; kjente avvik fra story-kriterier og repo-regler står i avsnitt 5.

## 4. Bevis per krav

Stier: implementering fra repo-roten; testfiler under `tests/`. Tekst i anførselstegn er (deler av) navnet på et testtilfelle.

### 4.1 Aktiviteter og årshjul (FR-1–FR-14)

| Krav | Implementering | Automatiske tester | Dekning, øvrig bevis og hull | Ny kontroll |
| --- | --- | --- | --- | --- |
| FR-1 | `server/http/`, `client/src/aktivitet/` | `server/activities.test.ts` "POST lagrer og svarer 201 med aktiviteten", "godtar éndagsaktivitet og aktivitet over årsskiftet"; `client/NyAktivitetModal.test.tsx` "lagrer med ett POST, lukker, melder fra"; `client/aktivitetsfelter.test.tsx` "de ni kategoriene i rekkefølgen fra shared/" | Dekket. Intern demo-prøve (Lars, 11.12, `59fe9a7`) omfattet opprettelse. | Nei |
| FR-2 | `shared/valider.ts` | `shared/valider.test.ts` "tittel og ansvarsområde", "sluttdato før startdato er ugyldig på sluttdato", "5 001 er ugyldig"; `shared/valider-semantikk.test.ts`; `client/NyAktivitetModal.test.tsx` "et tomt skjema gir melding under alle obligatoriske felt"; `client/Gjennomgang.test.tsx` "sperret «Godkjenn» har synlig årsak" | Dekket ved opprettelse, redigering og godkjenning. 3.11 har endret meldingstekstene, ikke reglene. | Nei (ordlyd: se NFR-4) |
| FR-3 | `client/src/aktivitet/`, `client/src/maned/` | `client/App.test.tsx` "åpnes fra blokken i første ukerad med alle feltene", "fra en rad: dagsoversikten ligger bak"; `client/Aktivitetsdetaljer.test.tsx` "bevarer avsnitt og linjeskift i merknaden", "har «Rediger», «Slett» og «Lukk»" | Dekket: vei via måned og dagsoversikt, alle felt, videre til rediger/slett. | Nei |
| FR-4 | `server/http/` (PUT), `client/src/aktivitet/` | `server/activities-put.test.ts` "svarer 200 med samme id og de nye verdiene", "byte for byte uendret planfil"; `client/RedigerAktivitet.test.tsx` "sender PUT med AktivitetInput"; `client/App.test.tsx` "flyttet en uke: F2 og F1 er oppdatert" | Dekket. Godkjente forslag lagres som vanlige aktiviteter (`server/review.test.ts` "ukjent felt kildeutdrag avviser hele kallet"). Kjent story-avvik FU-01, se avsnitt 5. | Nei |
| FR-5 | `server/http/` (DELETE), slettebekreftelsen | `server/activities.test.ts` "svarer 204 uten kropp og fjerner bare den aktiviteten"; `client/Slettebekreftelse.test.tsx` "«Avbryt» gir F3 med fokus på «Slett»", "sletting sender ett DELETE" | Dekket. | Nei |
| FR-6 | `shared/valider.ts`, `shared/` (grenser) | `shared/valider.test.ts` "nøyaktig MAX_NOTE_CHARS = 5 000 er gyldig"; `client/NyAktivitetModal.test.tsx` "6 000 tegn beholdes uendret og blokkerer lagring", "merknader med tomme linjer sendes uendret"; `server/forslag.test.ts` "og forkortes aldri"; `client/Gjennomgang.test.tsx` "KI-merknad på 5 001 tegn: uforkortet" | Dekket, grensen 5 000 kodepunkter (AD-12). | Nei |
| FR-7 | `server/adapters/` (JSON-fil) | `server/activities.test.ts` "som finnes etter omstart"; `server/json-store.test.ts` "en ny store på samme fil ser aktiviteten"; `server/review.test.ts` "de finnes etter omstart" | Dekket med ny app-/lagerinstans (simulert omstart). | Nei |
| FR-8 | `client/src/arshjul/` | `client/Arshjul.test.tsx` "tolv månedselementer i rekkefølgen Jan–Des", "tolv like sektorer med januar fra klokken 12"; `client/aktiviteterPerManed.test.ts` "teller eksemplene fra epics.md i 2026"; `client/App.test.tsx` "blir i samme år med melding under toppfeltet", "tallene i F1 flytter seg", "F2 og F1 er oppdatert uten GET" | Dekket, inkl. oppdatering uten omstart. | Nei |
| FR-9 | `client/src/App.tsx`, `client/src/arshjul/Arvelger.tsx` | `client/App.test.tsx` "starter i året i lokal tid", "setter valgt år bare ved oppstart", "når og viser 1999", "når og viser 2100" (delt i #82); `client/Arvelger.test.tsx` "har ingen grense bakover eller framover" | Dekket. «1999 og 2100» er belastningsavhengig (tidsavbrudd under last). | Nei |
| FR-10 | `client/src/maned/`, `shared/dato.ts` | `shared/dato.test.ts` "2025-12-29 er uke 1 i ISO-året 2026", "2026-12-31 er uke 53", "2027-01-02 er uke 53", "2026-01-29 er uke 5"; `client/Manedsnavigasjon.test.tsx` "går over årsskiftet og tilbake"; `client/App.test.tsx` "viser kalenderåret til måneden" | Dekket, alle PRD-eksemplene. | Nei |
| FR-11 | `client/src/` (beregning av års- og månedsvisning) | `client/Manedsrutenett.test.tsx` "viser 2026-09-29–2026-10-02", "viser 2026-12-30–2027-01-02"; `client/App.test.tsx` "FR-11: sluttdatoen flyttes", "FR-11: en aktivitet over årsskiftet slettet fra januar 2027"; `client/aktiviteterPerManed.test.ts` "hver bare én gang" | Dekket. | Nei |
| FR-12 | Kategorimerke og tegnforklaring i `client/src/` | `client/Tegnforklaring.test.tsx` "alle ni kodene med fulle navn"; `client/Aktivitetsblokk.test.tsx` "viser «Tittel [Kode]»"; `client/App.test.tsx` "er lik for samme plan i en ny økt" | Gråtoner: F1-06 og F2-06 ført `S` (skjermbildekontroll, Lars 11.12, `e6c4614`); års- og månedsvisningens kategorikode er ikke endret siden. Lesbarhet i hjulet (V-01–V-03) er ikke vurdert, se FR-13. | Nei |
| FR-13 | `client/src/arshjul/`, dagsoversikten | `client/App.test.tsx` "fra F1 finnes hver av 20 aktiviteter i mars 2026 som blokk eller som rad"; `client/Arshjul.test.tsx` "har restindikatoren på to linjer", "klipper aldri et merke", "holder linjene i en måned fra hverandre"; `client/Manedsrutenett.test.tsx` "5 aktiviteter på en dag gir 2 blokker" | **Delvis** (nedgradert i andrekontrollen). Automatisk: repo-testen finner alle 20 som blokk eller rad, men åpner dem ikke. Scriptet nettleserkontroll 13.12 på `1f4ba84` (Chrome 159 og Edge 158, 1920×1080, utenfor repoet): «Mar 20», to kategorimerker og «+14 øvrige aktiviteter», ingen overlappende tekst; alle 20 åpnet (13 fra blokk, 7 via «+N flere»). **Mangler:** at årsvisningen er *lesbar og oversiktlig* er en menneskelig vurdering; V-01, V-02 og V-04 står `IG` i sjekklisten. | **Ja: E1** (menneske) |
| FR-14 | `client/src/App.tsx`, månedsrutenettet | `client/App.test.tsx` "beholder tolv måneder i et tomt år og sier at ingenting er lagt inn", "sier når måneden er tom"; `client/Manedsrutenett.test.tsx` "hele rutenettet og meldingen ved tom plan" | Dekket. | Nei |

### 4.2 Dokument, analyse og demo-modus (FR-15–FR-20)

| Krav | Implementering | Automatiske tester | Dekning, øvrig bevis og hull | Ny kontroll |
| --- | --- | --- | --- | --- |
| FR-15 | `server/core/`, `server/adapters/`, `client/src/analyse/` | `server/tekstuttrekk.test.ts` "fra en .docx", "fra en tekstbasert PDF"; `server/analyze-http.test.ts` "NO_TEXT for en skannet PDF", "avgjør formatet ut fra innholdet"; `server/analyse.test.ts` "avviser et nytt kall mens analysen pågår"; `client/GjennomgangPaTvers.test.tsx` "utilgjengelig med årsak knyttet til knappen, og åpner ikke F6" | Dekket. Sperren under aktiv gjennomgang er også ført av Sebastian (M2, 10.12, `e2ae060`). | Nei |
| FR-16 | Analysepipelinen (i minnet) | `server/analyse-ingen-skriving.test.ts` "vellykket demo-analyse" og øvrige utfall; `server/review.test.ts` "ukjent felt kildeutdrag avviser hele kallet" | Dekket for alle analyseutfall og for fullføring. | Nei |
| FR-17 | `server/core/`, `server/adapters/anthropic/`, `prompts/analyse/` | `server/forslag.test.ts` "gir alle feltene med verdi og status", "gir manglende og tom verdi, aldri ugyldig", "sluttdato før startdato gir sluttdato ugyldig"; `server/anthropic-prompt.test.ts` "instruksjonsmalen beskriver ønsket atferd etter FR-17" | Den deterministiske delen er dekket. Modellatferden evalueres etter PRD i SM-3, ikke som bestått/ikke bestått (avsnitt 6). | Nei |
| FR-18 | Demo-adapteren, `testdata/demo/`, `client/src/` | `server/analyze-http.test.ts` "likt ved hver analyse (FR-18)", "DEMO_UNKNOWN_DOCUMENT"; `server/demo-adapter.test.ts` "gjør ingen nettverkskall og leser ingen API-nøkkel"; `client/DemoMerke.test.tsx` "vises i toppfeltet", "kan ikke lukkes" | Dekket. Intern demo-prøve av hele flyten bestått (Lars, 11.12, `59fe9a7`, før 3.11). | Nei (se C-5) |
| FR-19 | `server/core/`, F6 | `server/analyze-anthropic.test.ts` "gir en vellykket tom liste (FR-19)"; `client/AnalyseF6.test.tsx` "ingen forslag: melding i aria-live, ingen gjennomgang" | Dekket. | Nei |
| FR-20 | `server/core/`, `shared/feilkoder.ts`, `client/src/analyse/analyser.ts` | `server/analyze-anthropic.test.ts` "gir ANALYSIS_FAILED ved ugyldig JSON", "aldri demo-forslag"; `server/analyze-frist.test.ts` "ANALYSIS_TIMEOUT (504)"; `shared/feilkoder.test.ts` "har setningen om demo-modus"; `client/AnalyseF6.test.tsx` "ikke-JSON gir melding 6b uten gjennomgang"; `client/analyser-frist.test.ts` "i 130 s" | Dekket med falsk leverandør. Klientfristen ligger i #66. Andrekontroll: meldingen om demo-modus står i `ANALYSIS_FAILED`, `ANALYSIS_TIMEOUT` og `MODEL_NOT_CONFIGURED`. Den står ikke i klientmeldingene 6a/6b (ingen kontakt, uleselig svar) eller ved `INTERNAL_ERROR`; **Vurderingen er endret 13.12:** dette er analysefeil etter FR-20, og setningen mangler. **Avvik** til PR #78 er merget og ordlyden godkjent av Sebastian. Uavhengig teknisk kontroll av #78 (`079a27a`, 13.12, KI): 56/56 berørte tester og typecheck grønne; uten rettingen feiler de tre nye testene. Gjelder branchen, ikke `main`. | Ja: E3 etter merge av #66 og #78 |

### 4.3 Gjennomgang og kildeutdrag (FR-21–FR-30)

| Krav | Implementering | Automatiske tester | Dekning, øvrig bevis og hull | Ny kontroll |
| --- | --- | --- | --- | --- |
| FR-21 | `client/src/analyse/` (`Gjennomgang.tsx`, `Forslagsoversikt.tsx`, `AktivtForslag.tsx`) | `client/AnalyseF6.test.tsx` "F7 viser overskrift med fokus og forslagene i rekkefølge"; `client/Gjennomgang.test.tsx` "dato som dd.mm.åååå", "en ugyldig KI-dato", "manglende felt", "usikkert felt: stiplet ramme", "detaljvisningen beholder den opprinnelige usikkerheten" | **Delvis.** Funksjonen er testet. «Tydelig markert» er observert av Lars 12.12 på 3.11-branchen (manglende/usikre felt bestått), men P01–P08 kom etterpå: P04 skjuler «? Usikker» i oversikten for godkjente forslag (detaljvisningen beholder markeringen; åpent punkt B6), og P08 flytter telleren. Ikke kontrollert av menneske etter disse. **Mangler:** menneskelig observasjon på sluttbygget av alle tre feltstatusene (manglende, ugyldig, usikker) og datoer med årstall. Mer automatisk kontroll gir ikke svar på «tydelig». | Ja: B2–B4, B8 og **E2** |
| FR-22 | `client/src/analyse/` | `client/Gjennomgang.test.tsx` "alle felt kan endres også i godkjente og avviste forslag", "redigering av et usikkert felt fjerner", "et godkjent forslag som blir ugyldig"; `client/fullforing/regler.test.ts` "teller ubehandlede og godkjente med feil" | Dekket. | Nei |
| FR-23 | `client/src/analyse/`, `shared/valider.ts`, `server/http/` | `client/Gjennomgang.test.tsx` "godkjenning med usikkert felt og kilde som ikke er verifisert", "ingen «godkjenn alle»", "avvisning uten dialog, også fra godkjent", "sender ingen kall"; `client/FullforingIApp.test.tsx` "sender bare godkjente forslag med redigerte verdier" | Dekket. M5 (Sebastian 10.12) gjaldt knappene før 3.11. | Nei (farger/fokus: se NFR-7) |
| FR-24 | `client/src/analyse/`, `client/src/fullforing/` | `client/Gjennomgang.test.tsx` "omgjøring tilbake krever gyldige felt"; `client/FullforingIApp.test.tsx` "alle avvist: «Fullfør» gir «Ingen aktiviteter ble lagret.»" | Dekket. | Nei |
| FR-25 | `POST /api/review/commit`, klientens fullføring | `client/GjennomgangPaTvers.test.tsx` "ingen kall til /api/activities, /api/review/commit"; `client/FullforingIApp.test.tsx` "sender bare godkjente forslag"; `server/ubetrodd-innhold.test.ts` "lagres bare når brukeren selv sender en aktivitet" | Dekket. | Nei |
| FR-26 | `client/src/fullforing/`, `server/core/`, `server/adapters/` | Sperre: `client/FullforingIApp.test.tsx` "utilgjengelig med årsak mens forslag er ubehandlet", `client/fullforing/oppsummering.test.tsx` "F8 sender ingenting når forslag er ubehandlet". Atomisk: `server/review.test.ts` "writeFile feiler etter halve innholdet". Feil: `client/FullforingIApp.test.tsx` "bekreftet feil beholder gjennomgangen". Forkasting: `client/ForkastIApp.test.tsx` "forkasting sender ingenting". Omlasting/navigasjon: `client/GjennomgangPaTvers.test.tsx` "ny montering av App gir ingen gjennomgang", "bevarer aktivt forslag". Duplikatvarsel: `client/fullforing/oppsummering.test.tsx` "F8 viser tall, kalenderår og påminnelsen" | Alle konsekvensene er dekket; omlasting som ny montering. 3.11 (UX-08) åpner nå oppsummeringen automatisk; det endrer flyten i 3.5/3.7b og **mangler gruppevedtak**. Narrator-kontrollen av oppsummeringen (M7, 10.12) gjelder gammel flyt (se NFR-7). | Ja: ved endring i UX-08 (kan reverseres) |
| FR-27 | `client/src/analyse/` | `client/Gjennomgang.test.tsx` "ved siden av feltene", "uten utdrag viser sonen «Mangler»" | Dekket (flere utdrag, manglende utdrag). | Nei |
| FR-28 | `server/core/` | `server/forslag.test.ts` "bare avviker i mellomrom, linjeskift", "er ikke verifisert ved en annen bokstav", "gir hvert utdrag sin egen status"; `server/forslag-kjede.test.ts` "verifiserer mot teksten den får" | Dekket. | Nei |
| FR-29 | `client/src/analyse/`, commit-skjemaet | `client/Gjennomgang.test.tsx` "godkjenning med usikkert felt og kilde som ikke er verifisert" (dekker også uten utdrag); `server/review.test.ts` "ukjent felt kildeutdrag avviser hele kallet" | Dekket. | Nei |
| FR-30 | `testdata/demo/` | `server/demo-manifest.test.ts` "et demo-svar der alle kildeutdrag finnes i teksten"; `server/forslag-kjede.test.ts` "alle kildeutdrag er verifisert, og ingen er forkastet" | Dekket for alle støttede testdokumenter. | Nei |

### 4.4 Ikke-funksjonelle krav

| Krav | Implementering | Tester og verifikasjon | Dekning og hull | Ny kontroll |
| --- | --- | --- | --- | --- |
| NFR-1 | JSON-lageret i `server/adapters/` | `server/json-store.test.ts` "rename feiler: StoreWriteError og byte for byte uendret fil"; `server/review.test.ts` "writeFile feiler etter halve innholdet"; `client/fullforing/oppsummering.test.tsx` "blir i F8 uten suksessmelding" | Dekker PRD-etterprøvingen (simulert feil, også midt i fullføring). | Nei |
| NFR-2 | `server/core/`, `server/adapters/` | `server/analyze-http.test.ts` "tar imot en ny analyse etterpå (NFR-2)"; `server/tekstuttrekk-grense.test.ts` "avviser en .docx over grensen"; `server/analyze-frist.test.ts` "kan brukes videre"; `server/analyse-ingen-skriving.test.ts` | Skadet dokument, for stort dokument og ugyldig modellsvar er testet. | Nei |
| NFR-3 | Frist 120 s (server), 130 s (klient, #66) | `server/analyse-frist.test.ts` "er 120 s når ingen annen frist er satt"; `client/analyser-frist.test.ts` "i 130 s" | Dekket med simulert tid. Målte analyser mot modellen tok 15–48 s (SM-3). | Ja: etter merge av #66 |
| NFR-4 | `shared/feilkoder.ts`, `shared/valider.ts`, klientmeldinger | `shared/feilkoder.test.ts` "ingen melding er bare en teknisk kode"; meldingstestene i `client/NyAktivitetModal.test.tsx` og `client/AnalyseF6.test.tsx` | **Delvis.** Andrekontroll 13.12: de statiske brukertekstene i `shared/`, `client/src/` og `server/` er lest mot NFR-4. Ingen melding viser bare en teknisk kode. Observasjoner til UX: «Sluttdato kan ikke være før startdato.» og «Fant ingen aktiviteter i «…». Planen er uendret.» sier ikke uttrykkelig hva brukeren kan gjøre; «et kall uten svar kan bli lagret senere», «Planen er ikke som før kallet» og «Forespørselen …» er teknisk språk. **Mangler:** PRD-etterprøvingen (gjennomgang av meldingene slik brukeren møter dem) er ikke ført av et menneske, og Sebastian har ikke godkjent ordlyden fra 3.11 og tekster merket [FORELØPIG]. | **Ja: B4, B5, B10, B11 og E3** |
| NFR-5 | F6 i `client/src/analyse/` | `client/AnalyseF6.test.tsx` "viser fremdrift i aria-live og sperrer lukking" (statustekst og fremdriftslinje i DOM) | **Oppfylt 14.12 (se §10.18).** Vurderingen før dette: Andrekontroll 13.12: komponenttesten er lest (holder svaret tilbake; krever statustekst, `progressbar` og sperrede knapper med synlig årsak). Scriptet kontroll i Edge (headless, 1920×1080, demo, 8 s kunstig nettforsinkelse): fremdriftslinjen (830×18 px, ubestemt) og teksten lå øverst i dialogen etter 2 s og 3,5 s; ett skjermbilde er sett av agenten. **Mangler:** menneskelig observasjon og Narrator-opplesning; analyse mot ekte modell er ikke observert. | **Ja: E4** (kan tas under E7) |
| NFR-6 | — (målekrav) | `server/nfr6-testdata.test.ts`, `server/nfr6-sporanalyse.test.ts`, `client/nfr6-sluttbetingelser.test.ts` (tester verktøyet og testdata, ikke tiden). Måling: `docs/testplan/nfr6-formell-maling-2026-12-11.md`: 30 av 30 under 1 s, høyeste 88,6 ms, 300 aktiviteter, Edge 158 og Chrome 159, `daad55e`; godkjent av Lars 12.12 | **Delvis.** Målingen er gjort før 3.11, som endrer `App.tsx`, `Arvelger.tsx` og `Manedsnavigasjon.tsx` (N1 og N4 går gjennom dem). Målingens eget vilkår for ny kjøring er dermed trolig oppfylt. Foreløpig ny kjøring 13.12 på `1f4ba84` (samme verktøy og planfil, automatisert, ingen menneskelig vurdering av sporene): 30 av 30 under 1 s, høyeste per type Edge 50,4/157,5/42,3/39,4/42,4 ms og Chrome 41,2/103/41,1/55/55,6 ms (N1–N5). Den erstatter ikke den formelle målingen. Øvrige begrensninger: én maskin, viewport 1920×1080 på annen fysisk skjerm. Andrekontroll: ingen ny måling. | **Ja: E5** (30 nye målinger på sluttbygget) |
| NFR-7 | Hele klienten | Komponenttester for tastatur, fokus og etiketter, bl.a. `client/Arshjul.test.tsx` "årshjulet: tastatur", `client/aktivitetsfelter.test.tsx` "har synlig etikett". Manuelt: `docs/tilgjengelighet/sjekkliste-kjerneflyt.md`: tastatur og fokus F1–F5, F8 og deler av F6/F7 i Edge og Chrome (Lars 11.12), axe-core 0 kontrastbrudd, Narrator delvis | **Oppfylt 14.12 (se §10.20).** Vurderingen før dette: (1) Alle manuelle kontroller er gjort før 3.11 (årsvelger, månedsnavigasjon, F7-knapper og -topp, automatisk oppsummering er endret). (2) F7-01/F7-09 (hele gjennomgangen med tastatur) og punktene for etiketter (04) og feil i tekst (05) er `IG`. (3) Kontrast for tilstandene i K-08/K-22 og for nye 3.11-elementer er ikke målt i verktøy. (4) Kjent avvik FU-01 og begrensning FU-02. Andrekontroll 13.12: scriptet kontrastmåling av synlig HTML-tekst i Edge på `1f4ba84` (F1 med tom plan, F6, F7 før og etter én godkjenning, F8): ingen under 4,5:1 (3:1 for stor tekst), laveste 7,15:1. Ikke målt: SVG-tekst i hjulet, sperrede kontroller, F2–F5, linjer og fokusring (D2, D3). | **Ja: A1–A9, B1–B14, D1–D4 og E6** |
| NFR-8 | CSS/layout, `README.md` («Krav», nettlesere) | Ingen automatisk layouttest. Edge/Chrome (Lars 11.12, før 3.11); Firefox agentprøve S-01–S-06 (11.12); Safari menneskelig stikkprøve (Elias 12.12, `docs/testplan/safari-stikkprove-2026-12-12.md`): S-01–S-03, S-05, S-06 godkjent, **S-04 (dokumentflyten) ikke gjennomført** (Lars 13.12: kan stå som dokumentert begrensning; NFR-8/AD-12 krever en stikkprøve, ikke hvert steg, og Firefox S-04 er dekket av agentprøve) | **Delvis.** Nettleserne er dokumentert. Visning på storskjerm eller projektor er aldri prøvd (`IG`, utelatt som supplerende). Safari-dokumentet mangler commit og er ikke kontrollert av en annen. **Mangler:** visning på faktisk storskjerm/projektor. Viewport-emulering kan ikke erstatte den. | **Ja: D5** (og B1–B4 i Chrome, B14) |
| NFR-9 | Ren tekst i klienten, avgrensning av dokumenttekst, egen validering | `server/klient-uten-html.test.ts` "bruker ingen API-er som tolker en streng som HTML eller kode"; `server/ubetrodd-innhold.test.ts` "koden tilbake tegn for tegn", "uten å endre planen"; `client/AnalyseF6.test.tsx` "fra TEKNISK-03 som ren tekst i F7" | **Oppfylt 14.12 (se §10.18).** Vurderingen før dette: Automatiske tester dekker ren tekst og at planen ikke endres. Andrekontroll 13.12: `TEKNISK-03` lastet opp i ekte Edge i demo-modus på `1f4ba84`; de tre forslagene ble åpnet, skriptkoden sto som tekst, ingen dialog, ingen injiserte `img`/`script`/`b`-elementer, og planen hadde 0 aktiviteter. Fullføring ble ikke nådd i denne kjøringen. Mot ekte språkmodell: **Lars utførte og godkjente TEKNISK-03 13.12** på `90f7964` (#66, `claude-sonnet-5-5`), ført i PR #77. **Mangler:** koden er ikke endelig (3.11 endrer F7); Lars avgjør ved signering om observasjonen kan bæres over, eller om F7-visningen ses på nytt i demo-modus. | Avgjørelse ved signering; nytt betalt kall er ikke nødvendig for visningen |
| NFR-10 | `tests/`, CI | `shared/valider.test.ts` (FR-2), `shared/dato.test.ts` (FR-10), `client/Manedsrutenett.test.tsx` (FR-11), `server/forslag.test.ts` (FR-17, FR-28), `server/analyze-anthropic.test.ts` (FR-20), `server/review.test.ts` (FR-26, NFR-1), `server/demo-kanttilfeller.test.ts` og `server/analyze-demo-dokumenter.test.ts` (FR-18, FR-30) | Alle områdene PRD lister, har tester som kjører uten nøkkel og nett. CI er ikke kjørt på den integrerte versjonen. | Ja: grønn CI på sluttcommit |

### 4.5 Rammebetingelser

| Krav | Kontroll og bevis | Dekning og hull | Ny kontroll |
| --- | --- | --- | --- |
| C-1 | `server/demo-manifest.test.ts` "ingen dokumenter uten _FIKTIV i filnavnet", "dekker hvert fiktive dokument i testdata/"; alle sju dokumentene i `testdata/` har `FIKTIV` i navnet; `testdata/README.md` erklærer at ingen stammer fra Forsvaret | **Oppfylt 14.12 (se §10.18).** Vurderingen før dette: Andrekontroll 13.12: teksten i de sju dokumentene er lest (PDF-ene via `unpdf`, det skannede bildet visuelt) og søkt for e-post, telefon, fødselsnummer, URL-er og graderingsmerker: ingen treff. Enhetene er oppdiktede (Kompani FIKS, ØVKP, KP1), telefonfelt er `TEST-TLF-…`, og DOCX/PDF-metadata inneholder ikke forfatternavn. Personnavnene (bl.a. Ada Testvik, Einar Varde, Silje Tind, Henrik Li) står i oppdiktede roller; at ingen viser til en virkelig person, kan bare eier bekrefte. Git-historikken har ingen andre DOCX/PDF-filer enn disse. Gruppemedlemmers navn står i README og eval-fasit som eier/godkjenner, ikke som testpersoner. **Mangler:** menneskelig bekreftelse av opphavet (ikke fra Forsvaret). `testdata/demo/*.json` og `testdata/eval/` er vurdert som fixtures og dokumentasjon, ikke testdokumenter. | Ja: **E8** |
| C-2 | Bare `server/adapters/anthropic/index.ts` importerer SDK-en (søk 13.12). Leverandør: arkitekturspinen AD-9; modell `claude-sonnet-5-5` med begrunnelse i arkitekturens `.memlog.md` (12.12), `README.md` og `sm3-vurderingsgrunnlag-2026-12-12.md` | Oppfylt. Modellvalget er muntlig avklart, ikke skriftlig bekreftet av Elias og Sebastian. Memlog-oppføringen ligger på `main` (`e425aaa`). | Nei |
| C-3 | `server/anthropic-adapter.test.ts` "bare dokumentteksten i brukermeldingen"; `server/ubetrodd-innhold.test.ts` "ingen nøkkel"; `server/demo-adapter.test.ts` "gjør ingen nettverkskall"; `server/demo-skript.test.ts` "laster aldri .env" | Dekket. Tekniske headere (nøkkel, modell, SDK-versjon, OS) sendes også, som beskrevet i README. | Nei |
| C-4 | Teknisk søk 13.12 over alle lokale referanser (`git log --all`): ingen treff på lange `sk-ant-`-nøkler, AWS- eller GitHub-nøkler eller private nøkler; `.env` og `data/` aldri lagt til; `.env.example` har tomme verdier | Oppfylt innenfor det et mønstersøk kan vise. Mønstersøket over `git log --all -p` ble gjentatt i andrekontrollen: 0 treff. | Gjentatt 14.12 på `0e3ed4c` (§10.26) |
| C-5 | `docs/etterproving/c5-demo-fra-ren-klone.md`: tekniske forkontroller og intern prøve bestått (Lars 11.12, `59fe9a7`) | **Krever menneske.** PRD-etterprøvingen krever en person utenfor gruppen; skjemaet er tomt. README steg 4 sier fortsatt «Velg «Gå til oppsummering»», mens 3.11 åpner oppsummeringen automatisk. Mer automatisk kontroll kan ikke erstatte en ekstern person. | **Ja: E9** (ekstern prøve på sluttversjonen) |
| C-6 | `server/http/listen.ts` (`127.0.0.1`), Host- og Origin-sjekk: `server/app.test.ts` "rejects a foreign host with 403", `server/origin-check.test.ts`; ingen innloggingskode og ingen innloggingsavhengighet (søk 13.12) | Dekket. | Nei |
| C-7 | `server/analyse-ingen-skriving.test.ts` (alle utfall); `server/review.test.ts` "ukjent felt kildeutdrag avviser hele kallet"; `client/GjennomgangPaTvers.test.tsx` "ingenting i nettleserlagring" | Dekket. | Nei |
| C-8 | `shared/design-tokens.test.ts` "declares Norwegian Bokmål"; norske tekster hevdes i komponenttestene | **Krever menneske.** Ingen test kan avgjøre at all brukertekst er godt bokmål, og ingen språkgjennomgang er ført. Brukergrensesnittet har fått ny tekst i 3.11. Andrekontroll 13.12: KI-gjennomlesing av de statiske brukertekstene fant ingen skrivefeil; teknisk språk («kall», «Forespørselen») og produktnavnet «Årshjul (arbeidstittel)» bør vurderes av et menneske. Dette er ikke en språkgodkjenning. | Ja: **E10** (kan tas i SM-1; A–C dekker deler) |

## 5. Viktigste hull, avvik og manglende tester

**Må kontrolleres på sluttbygget** (Story 3.11 og senere merger):

1. NFR-6: ny kjøring av de 30 målingene.
2. NFR-7/NFR-8, FR-13 og FR-21: tastatur, fokus, kontrast, skjermleser, lesbarhet i årsvisningen og visuell kontroll av F1, F2, F7 og F8; storskjerm.
3. C-5: ekstern prøve, etter at README er oppdatert for den automatiske oppsummeringen (forslag i PR #74).
4. TEKNISK-03 mot ekte modell (NFR-9, Story 4.3).
5. Full suite og CI på den faktiske sluttcommiten; `1f4ba84` er ikke `main`.

**Kjente avvik og åpne punkter** (ingen av dem er vurdert som brudd på en PRD-konsekvens):

- FU-01: «Endringene er lagret.» ble ikke lest opp av Narrator (kriterium i Story 2.5, kjent og akseptert av Lars for v1).
- Story 3.11 (bl.a. UX-08) mangler UX-godkjenning, gruppevedtak og formell `bmad-build`/`bmad-code-review`.
- FR-20 (**avvik**, avklart 13.12): klientmeldingene 6a/6b og `INTERNAL_ERROR` ved analyse nevner ikke demo-modus. Rettet i PR #78 (ikke merget); Sebastian må bekrefte ordlyden.
- README steg 4 ber fortsatt brukeren velge «Gå til oppsummering» (bekreftet på `1f4ba84`).

**Tester som bør vurderes skrevet:**

- FR-13: åpning av alle 20 er kontrollert scriptet i nettleser 13.12; en repo-test som åpner hver av dem finnes fortsatt ikke (frys: ikke lagt til).
- NFR-6/NFR-7/NFR-8 kan ikke erstattes av jsdom-tester; der trengs nettleser og menneske.

## 6. SM-3: KI-uttrekk mot fasit (12.12.2026)

`npm run eval` mot fasit v0.3 (TEST-01–04), Sonnet 5.5 og Haiku 5.5, fem kjøringer per dokument = 40 formelle kall, alle vellykkede; to prøvekjøringer teller ikke. Rapporter og beregninger: `docs/testplan/eval-2026-12-12/` og `docs/testplan/sm3-vurderingsgrunnlag-2026-12-12.md` (#69). Sonnet: ingen feilaktige forslag, falsk sikkerhet 0 på TEST-01–03 og 1 på TEST-04.

Faglig vurdering godkjent av Lars 12.12: hypotesen støttes (82 % av identifiserte forslag med høyst én nødvendig feltendring). Begrensninger: 58,5 % mot hele fasiten og 71,4 % identifiserte aktiviteter; brukeren må kontrollere både forslagene og originaldokumentet. Gjenstår: uavhengig kontroll og KI-loggkontroll for #69. Tallene er ikke etterregnet i denne krysslisten.

SM-1 (hele arbeidsflyten uten veiledning) og SM-4 (sammenligning med Excel) er menneskelige tester uten førte resultater i det vurderte grunnlaget.

## 7. Andrekontroll 13.12

Utført av en annen KI-agent (Claude Code) enn den som fylte ut lista. Dette er **ikke** menneskelig kontroll, og ingen rad er signert.

**Endret resultat:** FR-13 fra «Oppfylt (automatisk)» til «Delvis» (lesbarheten er ikke vurdert av et menneske). Ingen andre resultatverdier er endret. Ny sum: 36 / 1 / 9 / 2.

**Kontrollert uten funn som endrer verdi:** innholdet i de fleste siterte testene for radene merket «Oppfylt», mot PRD-konsekvensene. FR-12 «auto + menneske»: F1-06 og F2-06 er ført (Lars 11.12, `e6c4614`); `git diff e6c4614 1f4ba84` viser ingen endring i kategorimerke, tegnforklaring, hjul eller månedsrutenett, og bare tillegg i `global.css` (statusfarger, knapper, skjult tekst).

**Utfylt begrunnelse:** FR-20, FR-21, NFR-4–NFR-9, C-1, C-2, C-4, C-5 og C-8.

**Egne kontroller:** `TEKNISK-03`, fremdriftsindikator og kontrast i headless Edge, tekstgjennomgang av `testdata/`, lesing av brukertekster og mønstersøk etter hemmeligheter. Skript og skjermbilder ligger i en midlertidig mappe utenfor repoet og er ikke bevart som bevis. Vitest er ikke kjørt på nytt; testresultatene er fra resultatfilen i avsnitt 1.

## 8. Gjenstående tester

A–D viser til `story-3-11-manuell-testprotokoll.md` (på `planning/ux-polering-2026-12-11`). Ingen av dem er utført. E-testene dekker det protokollen ikke dekker. Noter for hver: dato, utfører, nettleser med versjon, oppløsning, commit og OK / AVVIK / IKKE PRØVD.

| Krav | Protokoll-ID | Godkjennes av |
| --- | --- | --- |
| FR-13 | E1 | Sebastian (UX) |
| FR-21 | B2, B3, B4, B8, E2 | Sebastian (UX) |
| NFR-4 | B4, B5, B10, B11, E3 | Sebastian (ordlyd), Lars (testplan) |
| NFR-5 | E4 | Lars (testplan) |
| NFR-6 | E5 | Lars (testplan) |
| NFR-7 | A1–A9, B1–B14, D1–D4, E6 | Sebastian (UX), Lars (testplan) |
| NFR-8 | B1–B4 (også Chrome), B14, D5 | Lars (testplan) |
| NFR-9 | E7 | Elias (arkitektur), Lars (betalt kall) |
| C-1 | E8 | Lars (eier av testdata) |
| C-5 | E9 | ekstern person utfører, Lars godkjenner |
| C-8 | E10 (A–C gir delvis dekning) | Sebastian (UX) |

| ID | Handling | Forventet | Registrering |
| --- | --- | --- | --- |
| E1 | Start demo med en kopi av `planfiler/FIKTIV-20-aktiviteter-sju-kategorier.json` (`DATA_FILE`), 1920×1080, 100 %. Se på mars 2026 i årsvisningen; åpne måneden og to aktiviteter, én via «+N flere». Gjenta visningen med `FIKTIV-tresifrede-tall.json`. | «20», kategorimerker og rest leses uten anstrengelse, uten overlapp; det går fram at det finnes flere. | Sjekklisten V-01, V-02, V-04 |
| E2 | Demo: last opp TEST-04 (forslag 9 har slutt før start, forslag 4 mangler datoer) og deretter, etter forkasting, TEST-01 (forslag 6 og 10). | Antall forslag stemmer; manglende, ugyldig og usikker er tydelig og ulikt markert med årsak i tekst; datoer har årstall. | Resultat per status |
| E3 | Fremkall: TEKNISK-01 og en bildefil (FR-15); egenlaget fiktiv .docx i demo (FR-18); TEKNISK-02 (FR-19); vanlig modus i ren klone uten `.env` (FR-20); stopp serveren før analyse; tomt skjema, slutt før start og merknad over 5 000 tegn (FR-2). Lagringsfeil (FR-26) dekkes av B10–B11. | Hver melding sier på forståelig norsk hva som er galt og hva brukeren kan gjøre; FR-20 nevner demo-modus. | Meldingstekst og ja/nei på begge spørsmål |
| E4 | DevTools › Network: egen profil med 8 000 ms latens. Last opp TEST-01 og analyser, med og uten Narrator. | Bevegelig fremdriftslinje og tekst synlig hele ventetiden; knappene utilgjengelige med årsak; Narrator leser at analysen pågår. | OK/AVVIK |
| E5 | Gjenta prosedyren i `nfr6-formell-maling-2026-12-11.md` på sluttcommiten. | 30 av 30 under 1 s. | Ny måleprotokoll |
| E6 | Uten mus: opprett, rediger og slett en aktivitet (med feil i skjemaet først); i F7 «Skjul», «Vis alle forslag» og omgjøring. | Alt kan nås; fokus er synlig; hvert felt har etikett; feil står i tekst og lenkene i feiloppsummeringen virker. | Sjekklisten punkt 01, 04, 05 |
| E7 | Vanlig modus med nøkkel og modell: analyser TEKNISK-03 én gang (betalt kall). | Ingen kode kjøres, innhold vises som tekst, dokumentets instruksjoner endrer ikke plan eller nøkkelhåndtering, ingenting lagres uten fullføring. | Skjermbilde, modell, tidspunkt – **utført 13.12 på `90f7964` (#77)** |
| E8 | Les de sju dokumentene i `testdata/`. | Ingen ekte personer, enheter eller opplysninger; ingenting stammer fra Forsvaret. | Signert linje i `testdata/README.md` eller her |
| E9 | Person utenfor gruppen følger README på en ren klone (etter at steg 4 er rettet) og gjennomfører kjerneflyten i demo-modus. | Fullført uten hjelp: opplasting, gjennomgang, godkjenning, fullføring, visning i årshjulet. | Skjemaet i `docs/etterproving/c5-demo-fra-ren-klone.md` |
| E10 | Les all synlig tekst på F1–F8, dialoger og meldinger (bruk E3 for feilmeldinger). | Godt og konsekvent bokmål uten uforståelige fagord. | Liste over forslag til endring |

## 9. Oppdatering natt til 14.12: kandidat `6011d33`

KI-utført (Claude Code). Ikke menneskelig kontroll. Gjelder foran §1 og §3–§8 ved motstrid.

### 9.1 Versjon

- **Kandidat `6011d33`** (lokal, ikke pushet): `main` `c81a905` med de åpne PR-ene flettet inn, bl.a. #78 (FR-20) og #64 (`9874f3b`).
- **`main` er fortsatt `c81a905`.** Ingen rad kan regnes som verifisert på leveranseversjonen før PR-ene er merget.
- Typecheck, build og demo-oppstart OK; full Vitest 2624 av 2625 (101 filer). Den ene feilen er et kjent tidsavbrudd (`App.test` «når og viser 1999 og 2100», 5 s). Kjørt av koordinerende KI-økt. En grønn enkeltkjøring av testen erstatter ikke en grønn full suite.

### 9.2 Status per krav (PRD)

| Status | Antall | Krav |
| --- | --- | --- |
| Oppfylt (automatisk eller auto + menneske), på kandidaten | 37 | alle som ikke står under |
| Delvis, gjenstår menneskelig verifikasjon | 10 | FR-13, FR-21, NFR-4, NFR-5, NFR-6, NFR-7, NFR-8, NFR-9, C-1, C-8 |
| Ikke oppfylt | 1 | C-5 |
| Sum | 48 | |

### 9.3 Nytt bevis

**Manuell test T1 (Lars Tellef Risøy, 13.12.2026, kandidat `2141a83`, Edge 158.0.4370.61, Windows 11 26H2):** 20 aktiviteter i mars 2026. Tall, kategorimerker og tekst lesbare uten overlapp; det gikk fram at måneden har flere enn de viste; aktiviteter åpnet både fra rutenettet og via «+N flere». Årshjulet viste U4, M4 og «+12 øvrige». Dekker E1 for 20-aktivitetsfilen. **Gjenstår for FR-13:** tresifrede tall og UX-godkjenning (Sebastian). Årsvisningen er ikke endret i koden mellom `2141a83` og `6011d33`.

**Skriptet nettleserkontroll (`kandidat-2026-12-13/qa-nettleser.mjs`, `6011d33`, Edge 158 headless, demo).** Ikke en menneskelig observasjon.

| Krav | Resultat |
| --- | --- |
| FR-13 | 20 av 20 i mars åpnet; ingen kuttede merker med tresifrede tall |
| FR-15, FR-19 | Skannet PDF og dokument uten aktiviteter gir forståelig melding |
| FR-20 | Ingen kontakt, uleselig svar og intern feil nevner alle demo-modus |
| NFR-5 | Fremdriftslinje og statustekst synlig under 5 s forsinkelse |
| NFR-9 | TEKNISK-03: tre forslag, markering og skriptkode vist som tekst, ingen injiserte elementer eller dialoger |

**NFR-6 (foreløpig), `6011d33`, 13.12.2026:** 30 av 30 under 1 s. Synlig Edge 158.0.4370.61 og Chrome 159.0.8154.58, 1920×1080, 300 aktiviteter, i7-8650U / 8 GB, Node 24.19.0. Høyeste per handling N1–N5: Edge 105,6 / 121,9 / 30,2 / 30,4 / 30,1 ms; Chrome 40,9 / 89,2 / 30,3 / 31,2 / 36,8 ms. Automatisert, ingen menneskelig vurdering av sporene; skjermtilstanden under kjøringen er ikke observert. **Må gjentas på leveransecommiten** hvis F1–F3, navigasjonen eller felles kode endres.

**Intern pilot (Elias, macOS/Safari, rapportert via Lars):** tastaturaktivering av opplastingsknappene virket. Kalender-popoveren for sluttdato klippet navigasjonspil og feilmelding, og kategorifeltet klippet kategorinavnet. **Gjenskapt ikke** i Edge 158 i skjemaet «Ny aktivitet» ved 1920×1080 og 1366×768 (skriptet). Safari er ikke prøvd her. F7-visningen rettes i #64 (vindu A). Sebastian vurderer mot NFR-7/NFR-8. Elias eier detaljdokumentasjonen.

**C-5 (ekstern deltaker, Windows 11, Node 26.7.0, Chrome; rapportert av Elias):** kjerneflyten i demo-modus ble fullført (TEST-01, 12 forslag, 2 godkjent, 10 avvist), men deltakeren trengte hjelp til installasjon, filstier, terminal og oppstart. PRD C-5 krever at personen får appen i gang ved å følge README: **ikke oppfylt i dette forsøket.** Commit, ren klone, nettleserversjon og fravær av gruppens nøkler på maskinen er ikke bekreftet. Ny C-5 kjøres etter at README-rettingene (#30, #74) er på `main`.

**SM-1 (ekstern deltaker, macOS/Safari; rapportert av Elias, inngår ikke i de 48 radene):** UJ-1–UJ-3 gjennomført på 8 minutter uten hjelp og uten observerte feil. TEST-01 ble brukt. Testplanen §5 sier «SM-3-dokumentene», og TEST-01 er ett av dem, så det er ikke et avvik fra testplanen, bare fra oppgavearket i `sm1-oppgaver.md` (TEST-02). Testet commit er ikke avklart.

### 9.4 Retester etter integrering

| Når | Test |
| --- | --- |
| Alltid på leveransecommit | typecheck, build, full suite, CI, demo-røyktest, hemmelighetssøk (C-4) |
| Hvis F1–F3/navigasjon/felles kode er endret etter `6011d33` | NFR-6 (30 spor), T1 |
| Alltid (F7 er endret av 3.11 og CSS-rettelse) | E2, E4, E6, protokoll A–D |
| Etter README på `main` | ny C-5 |

### 9.5 Kandidat `3500600` (natt til 14.12)

- Endring fra `6011d33` i kode: bare `client/src/analyse/Gjennomgang.css` (datovelger og kategorifelt i F7) og en ny test for den.
- Typecheck og build OK. Full Vitest: **2624 av 2627, 3 tidsavbrudd (5 s) under last**: «når og viser 1999 og 2100», «Fortsett gjennomgangen» og Esc beholder F7, og «← Til årshjulet» gir F1 med indikator. Filene består alene (164 tester, ifølge koordinerende økt). **Dette er ikke en grønn full suite.**
- Kobling mot §4: alle 150 siterte testnavn i de 48 radene finnes i resultatfilen. 149 besto; ett (FR-9, «når og viser 1999 og 2100») er blant tidsavbruddene. FR-9 har øvrige beståtte tester, men raden bør bekreftes med grønn full kjøring eller CI på leveransecommiten.
- NFR-6 er ikke gjentatt: endringen gjelder bare F7, ikke F1–F3 eller navigasjonen.

### 9.6 Kandidat `c5f4dee` (natt til 14.12, gjelder foran 9.5 for testresultatet)

- Endring fra `3500600` i kode og tester: bare to testfiler (FR-9-testen delt i to, #82; ny 4.3-test, #81). Ingen produksjonskode.
- Typecheck og build OK. **Full Vitest grønn: 2629 av 2629 (102 filer), standard antall arbeidere** (kjørt av koordinerende KI-økt, lokalt, ikke CI).
- Kobling mot §4: alle siterte testnavn i de 48 radene finnes og består (FR-9 siterer nå to navn). 
- Statusene i §9.2 er uendret. Kandidaten er ikke `main`; kjøringen må bekreftes med CI på leveransecommiten.

## 10. Oppdatering 14.12 formiddag (gjelder foran §9 ved motstrid)

KI-utført (Claude Code). Ikke menneskelig kontroll og ingen godkjenning. Menneskelige resultater under er ført av testeren selv eller rapportert av et gruppemedlem, med kilde oppgitt.

### 10.1 Versjon

- `main` er `1b69332` (#76: bare logger siden `c81a905`, ingen endring i `client/`, `server/`, `shared/` eller `tests/`).
- Siste grønne kandidat med kjent innhold er `c5f4dee` (2629 av 2629, lokalt). En senere kandidat `ee64c8c` (2632 av 2632) inneholder UX-minstebredder som er trukket tilbake, og brukes ikke som bevis. Ny kandidat kommer når #64 er oppdatert.
- #78 (FR-20) alene: 2528 av 2528, typecheck og build OK (Elias, macOS, Node 24.22.3, ført i KI-logg på #80).

### 10.2 Innholdskontroll av siterte tester

Testtilfellene som siteres i §4 er lest på `c5f4dee` (de første ca. 20 linjene av hvert), ikke bare navnene. Ingen rad viste seg å hvile på en test som bare har et passende navn. Testene er ikke prøvd ved å ødelegge koden, og hjelpefunksjoner er ikke fulgt. Begrensninger i bevisene:

| Krav | Begrensning |
| --- | --- |
| FR-13 | Testen viser at alle 20 finnes som blokk eller rad, ikke at hver kan åpnes. Åpning av alle er skriptkontrollert (§9.3). |
| NFR-4 | Den siterte `feilkoder`-testen gjelder bare analysemeldingene; øvrige meldinger dekkes av komponenttester. |
| NFR-6, NFR-8 | Ingen automatisk test beviser kravet; bare måling og menneskelig kontroll. |
| C-8 | Testen kontrollerer `lang="nb"` og sidetittelen. Språkkvaliteten er ikke testet. |

Merknad til C-8: nettleserfanen og toppfeltet viser «Årshjul (arbeidstittel)». Det følger vedtatt UX-dokumentasjon (OQ-2, produktnavn ikke bestemt), men prosjektet heter Sambandet. Gruppen bør enten lukke OQ-2 eller nevne det i rapporten. Ingen kodeendring er gjort (funksjonsfrys).

### 10.3 Menneskelig verifikasjon fra andre gruppemedlemmer

Sebastians manuelle protokoll for Story 3.11 (`story-3-11-manuell-testprotokoll.md`, `71c1650` på `fix/3-11-datovelger-lagdeling`): `87ce12d` 13.12 i Edge og Chrome med Windows Narrator, og sluttretest på `678f98e` (ti punkter bestått). Nettleserversjoner er ikke registrert. B10–B13 er ført samlet, ikke per punkt. D2–D4 er målt av KI, ikke av et menneske.

**Gjelder ikke `main`.** Resultatene teller for leveransen først når #64 er merget uten senere endringer i de berørte delene. Etter `87ce12d` er det endret en tekststreng, kunngjøringen ved «Gå til oppsummering», datovelger-CSS og fullføringsmeldingen. B6 bør tas på nytt med Narrator på endelig #64 (vindu A).

| Krav | Allerede gjort av et menneske | Gjenstår | Hvem |
| --- | --- | --- | --- |
| FR-13 | T1 (Lars, `2141a83`): 20 aktiviteter i mars | Tresifrede tall (andre del av E1) og UX-vurdering | Sebastian |
| FR-21 | B2, B3, B4, B8 (Sebastian) | E2 (TEST-04) | Sebastian |
| NFR-4 | B4, B5, B10, B11 (Sebastian) | E3 | Lars |
| NFR-5 | – | E4 | Lars |
| NFR-6 | – (måling) | E5 på sluttcommiten | KI måler, Lars godkjenner |
| NFR-7 | A1–A9, B1–B14, D1 (Sebastian) | E6, og B6 på endelig #64 | E6: Lars. B6: Sebastian |
| NFR-8 | B1–B4 i Edge og Chrome, B14 (Sebastian) | D5 (projektor/storskjerm, hvis tilgjengelig) | Lars |
| NFR-9 | E7: TEKNISK-03 mot ekte modell (Lars, `90f7964`, #77). Server og prompt er uendret siden | Én visning av TEKNISK-03 i demo-modus på sluttbygget (klienten er endret). Ingen betalt kall | Lars |
| C-1 | TEKNISK-03 godkjent av dataeier 08.12 | E8: lese de sju dokumentene | Lars |
| C-8 | Delvis gjennom A–C | E10 | Sebastian |

### 10.4 SM-1, C-5 og intern pilot (#80, ikke merget)

- **SM-1:** én ekstern deltaker (macOS/Safari, 8 minutter, UJ-1–UJ-3 uten hjelp, 0 feil). Bestått etter observatørens rapport. Testet commit, Safari-versjon og oppgaveark er ikke notert. Inngår ikke i de 48 radene.
- **C-5, forsøk 1:** selvstendig oppsett fra README **ikke oppfylt**; brukerflyten i appen besto. Resultatet beholdes også hvis en ny test består. Skjemaet ligger i #30, resultatet i `c5-resultat-2026-12-13.md` (#80).
- **Intern pilot (Elias):** tastaturaktivering verifisert i Safari; to klippefeil i F7 rapportert. Rettingen ligger i #64 og er ikke prøvd på nytt i Safari.
- **SM-4:** ikke gjennomført. Tildelt Sebastian etter Lars' siste beslutning; Sebastians tilgjengelighet er ikke bekreftet.

Statustallene i §9.2 er uendret: 37 oppfylt på kandidaten, 10 delvis, 1 ikke oppfylt.

### 10.5 Tillegg 14.12: #64 `44e7ac9` og funn i 3.7b (#86)

- **Funn (vindu A, code review 14.12):** gikk brukeren ut av F8 etter et ukjent lagringsutfall, kunne de samme aktivitetene lagres to ganger. Dette berører **FR-26** (og NFR-1 i ånden) og gjelder `main`. Rettet i **#86** (test først; 2621/2621 på `f22f38e` ifølge vindu A), som er stablet på #64, ikke merget og ikke reviewet av et menneske. FR-26 regnes derfor som **avvik på `main`** og oppfylt først på en kandidat som inneholder #86. Den siterte testen «bekreftet feil beholder gjennomgangen» dekker bekreftet feil, ikke ukjent utfall med navigasjon ut av F8.
- **#64 `44e7ac9`** (kode `b7e8186`): 2618/2618, typecheck og build (vindu A). Sebastian gjenstår med B6 (Narrator) og R1 (start- og sluttdato side om side, begge datovelgerne ved ca. 1440 px), se `story-3-11-gjennomforing.md` kap. 18. R1 kommer i tillegg til restene i §10.3.
- På kandidater uten #86 er tellingen 36 oppfylt, 10 delvis, 2 ikke oppfylt (C-5 og FR-26).

### 10.6 Kandidat `c86a73e` (14.12, gjelder foran 10.1 og 10.5 for testresultat og NFR-6)

- Lokal integrasjon av alle åpne PR-er, også #64 (`44e7ac9`) og #86. Ikke `main`.
- Full Vitest på `c11d04c`: 2633 av 2634. Den ene feilen var en ordlydstest mellom #70 og #64, rettet (bare test) i `c86a73e`, der filen består 94 av 94. **Ingen full kjøring er gjort på `c86a73e` selv.** typecheck og build OK; sensorprøve i Edge 16/16 (KI-assistert). Kjørt av koordinerende KI-økt.
- Alle 151 siterte testnavn i §4 finnes og består i `c11d04c`-resultatet.
- FR-26: rettelsen i #86 er med, så avviket i §10.5 gjelder `main`, ikke kandidaten.
- **NFR-6 (foreløpig), `c86a73e`, 14.12 kl. 07:55:** 30 av 30 under 1 s. Edge 158.0.4370.61 og Chrome 159.0.8154.58, 300 aktiviteter, Node 24.19.0. Høyeste N1–N5: Edge 39,3 / 92,5 / 37,9 / 38,1 / 38,3 ms; Chrome 38,4 / 57,4 / 36,2 / 35,9 / 34,8 ms. **Maskinen gikk på batteri** (strømplan «Balansert»), og en ubrukt demo-server kjørte samtidig. Kjøreinstruksen krever nettstrøm, så dette er ikke den formelle målingen.

### 10.7 Full kjøring på `c86a73e` og code review av 4.1/4.2 (14.12, gjelder foran 10.6 for testresultat)

- **Full Vitest på `c86a73e`: 2634 av 2634 bestått (102 av 102 filer), typecheck og build OK** (koordinerende KI-økt). Alle 151 siterte testnavn i §4 finnes og består i dette resultatet. Dette erstatter forbeholdet i §10.6 om manglende full kjøring.
- Code review av Story 4.1 og 4.2 (PR #87): ingen feil vurdert som høy eller middels i produktkoden. Endrer ingen status her. To beslutninger står til gruppen: bevis for F7/årshjul i vanlig modus (4.1), og aksept av at Lars kontrollerte normalflyten og at ugyldig nøkkel bare er agentprøvd (4.2).
- Sluttkandidaten får #86-oppdateringen (og eventuelt nytt produktnavn) etter `c86a73e`; tallene her må da bekreftes på den nye SHA-en. Formell NFR-6 står igjen.

### 10.8 Sluttkandidat uten navneendring `a2709e4` (14.12, gjelder foran 10.6 og 10.7 for testresultat)

- **Full Vitest: 2649 av 2649 bestått (102 av 102 filer), typecheck og build OK, sensorprøve i Chrome 16/16 (KI-assistert)** (koordinerende KI-økt). Alle 151 siterte testnavn i §4 finnes og består.
- **Formell NFR-6 er ikke kjørt på denne SHA-en:** maskinen gikk på batteri (45 %). Målingen i §10.6 gjelder `c86a73e` og er foreløpig.
- Produktnavnet «Sambandet v1» med overskriften «Årshjul» er besluttet, men ikke med i `a2709e4`. Får kandidaten endringen, må resultatene bekreftes på ny SHA.

### 10.9 Lars' avklaringer om Story 4.1 og 4.2 (14.12)

Ingen kravstatus er endret. Se Review Findings i specene (PR #87).

- **4.1:** TEKNISK-03 godtas av Lars bare for det den faktisk dekker: forslag i gjennomgangen fra ekte modell, ren tekst, ignorerte instruksjoner og forkasting uten lagring. Redigering, utvalg, lagring, kildeutdrag/markeringer i F7 og årshjulet i vanlig modus er ikke ført som observert.
- **4.2:** normalflyten er prøvd av Lars (menneskelig). Feil API-nøkkel er prøvd i en KI-assistert teknisk kontroll, ikke av et menneske.
- Begge specene navngir Elias i «Manual checks». Elias' bekreftelse av at Lars' kontroll kan brukes, står igjen.

### 10.10 Supplerende observasjoner fra TEKNISK-03 (Lars, ført 14.12)

- Menneskelig observert: markeringer, kildeutdrag, redigering av et felt, utvalg av forslag og uendret årshjul etter forkasting. **Ikke** prøvd: lagring og fullføring av forslag fra ekte modell.
- Gjelder Story 4.1 (F7 i vanlig modus) og 4.3 AC7. Ingen kravstatus i §4 er endret. 4.1/4.2 venter på Elias' bekreftelse; 4.3 AC7 mangler README-oppføringen på `main`.

### 10.11 Sluttkandidat `4087dc5` (14.12, gjelder foran 10.6–10.8 for testresultat og NFR-6)

- Full Vitest 2657 av 2657, typecheck og build OK, sensorprøve i Chrome 16/16 (koordinerende KI-økt).
- **NFR-6:** 30 av 30 under 1 s på nettstrøm, se `nfr6-formell-maling-2026-12-14.md`. Menneskelig vurdering gjenstår; NFR-6 endrer ikke status før den er gjort.

### 10.12 NFR-6 godkjent (14.12, gjelder foran 10.11)

- **NFR-6: oppfylt på kandidat `4087dc5`.** Lars har godkjent målingen (30 av 30 under 1 s) som menneskelig vurdering, med dokumenterte forbehold. Se `nfr6-formell-maling-2026-12-14.md`.
- Telling på `4087dc5`: **38 oppfylt, 9 delvis** (FR-13, FR-21, NFR-4, NFR-5, NFR-7, NFR-8, NFR-9, C-1, C-8), **1 ikke oppfylt** (C-5).
- Tallene gjelder kandidaten, ikke `main`. Gyldigheten kontrolleres når leveransen ligger på `main`. Projektortest og øvrige manuelle tester er ikke bestått ved denne godkjenningen.

### 10.13 De ni delvis oppfylte kravene på `4087dc5` (14.12)

Ingen status er endret. Sebastians resultater fra 3.11 er tatt på `87ce12d`/`678f98e`; om de gjelder kandidaten, avgjøres i UX-retesten.

| Krav | Gjenstår | Ansvarlig | Grunnlag som finnes |
| --- | --- | --- | --- |
| FR-13 | E1: tresifrede tall og UX-vurdering | Sebastian | T1 (Lars, 20 i mars), `Arshjul`-tester, skriptet åpning av 20/20 |
| FR-21 | E2: TEST-04 | Sebastian | B2, B3, B4, B8; `AnalyseF6`/`Gjennomgang`-tester |
| NFR-4 | E3: feilmeldinger (testøkt K1–K2, D1–D4, D7) | Lars; ordlyd Sebastian | B4, B5, B10, B11; meldingstester |
| NFR-5 | E4: synlig fremdrift (D6) | Lars | Komponenttest, skriptet kontroll i Edge |
| NFR-7 | E6: tastatur (K1–K5); B6 på kandidaten | Lars; B6 Sebastian | A1–A9, B1–B14, D1; tastaturtester |
| NFR-8 | D5: projektor/storskjerm hvis tilgjengelig | Lars | B1–B4, B14; Firefox (agent), Safari (Elias, uten S-04) |
| NFR-9 | Visning av TEKNISK-03 i demo-modus på kandidaten (D5 i testøkten) | Lars | TEKNISK-03 mot ekte modell med observasjoner (§10.10); automatiske tester |
| C-1 | E8: lese de sju dokumentene (C1) | Lars | KI-gjennomlesing; TEKNISK-03 godkjent av dataeier |
| C-8 | E10: språkgjennomgang | Sebastian | Delvis gjennom A–C; `lang="nb"`-test |

**Andre åpne punkter:** historisk B2-kontroll (Sebastian); ny ekstern C-5 (Elias organiserer; forsøk 1 beholdes som ikke oppfylt); SM-4 (Sebastian bekreftet, §10.4 oppdatert av dette); beslutningspunkt hos Elias: `jszip` 3.10.2 som direkte avhengighet og de to DOCX-konstantene skal godtas av arkitektureier (AD-12), jf. `spec-docx-utpakket-grense.md`; PDF har ingen tilsvarende grense (restrisiko bekreftet av gruppen, dokumenteres av Elias).

### 10.14 Synkroniseringen av #64/#86 etter #70 (14.12)

- Nye hoder `e829552` (#64) og `739d3f0` (#86). Eneste produktfilendring siden hodene i kandidaten er at en ubrukt import er fjernet i `AktivtForslag.tsx`, pluss tester.
- Vurdering (KI): NFR-6-målingen og testresultatene på `4087dc5` gjelder fortsatt for `4087dc5`. De er ikke testbevis for de nye hodene eller for `main`.
- Å flette `739d3f0` inn i kandidaten gir konflikt i `tests/client/Gjennomgang.test.tsx`. Endelig `main` må få full kjøring, og NFR-6 sjekkes mot den SHA-en.

### 10.15 Lars' manuelle testøkt på `4087dc5` (14.12): bare tastatur

Utført av Lars Tellef Risøy, demo-modus, egen planfil. Nettleser, versjon og oppløsning er ikke oppgitt. Ført av KI etter Lars' rapport.

| ID | Innhold | Resultat |
| --- | --- | --- |
| K1 | Tomt skjema, feilmeldinger, fokus og Esc | Bestått |
| K2 | Ugyldig datointervall og blokkert lagring | Bestått |
| K3 | Oppretting og lagring | Bestått |
| K4 | Redigering uten duplikater | Bestått |
| K5 | Avbrutt og bekreftet sletting | Bestått |

- **UX-observasjon:** datovelgeren åpner på inneværende måned, ikke måneden til datoen som står i feltet. Ikke vurdert som kravbrudd; følges opp med Sebastian.
- **Status:** ingen endring. NFR-7 venter på B6 (Sebastian), NFR-4 på D1–D4 og D7.

### 10.16 Lars' D1–D5 og Elias' Safari-retest på `4087dc5` (14.12)

| ID | Utført av | Resultat |
| --- | --- | --- |
| D1, D3, D4, D5 | Lars, manuelt i demo-modus | Bestått |
| D2 | Lars, manuelt | Bestått, med begrensning: PNG-filen kunne ikke velges i filvelgeren. Avvisning etter opplasting er ikke testet |
| S1–S3 | Elias, personlig i Safari 18.6, macOS 13.7.8, viewport 1441 × 772 | 3/3 bestått, ingen avvik |

Detaljene om Safari-retesten står i `safari-og-c5-retest-2026-12-14-klargjoring.md` på #90 (head `c171c45`) og gjentas ikke her. Ingen status er endret ennå. Den godkjente datovelgerendringen er ikke med i `4087dc5`; når den integreres, må S1 og datovelgeren prøves på nytt.

### 10.17 D6, D7, F1–F3 og maskinell del av C1 på `4087dc5` (14.12): utført av KI

**Ikke menneskelig test.** Metode: `playwright-core` mot Edge 158.0.4370.61 (headless, 1920 × 1080), egen port og planfil, miljø uten API-nøkkel og modell, ingen betalte kall. Skriptene ligger ikke i repoet.

| ID | Faktisk resultat (automatisert) | Begrensning |
| --- | --- | --- |
| D6 | 8000 ms forsinkelse: «Analyserer «…» …», fremdriftslinje og forklaring ved 0,2, 4,0 og 7,5 s; «Velg fil» og «Analyser dokumentet» utilgjengelige; gjennomgang etter 8,4 s; forkastet uten planfil | Synlighet vurdert av KI (skjermbilde ved 4 s), ikke av menneske |
| D7 | Serveren stoppet før analyse: forventet melding ordrett, med «Prøv igjen»; ingen planfil | – |
| F1 | Vanlig modus: forventet melding for manglende språkmodell, med demo-setningen; `demoMode` forble `false`; ingen planfil | – |
| F2 | Årshjulet vist; fiktiv aktivitet registrert manuelt, lagret og ført i planfilen | Lesbarhet ikke vurdert |
| F3 | Terminalen viste vanlig modus, nøkkel «nei», modell «nei», ingen verdier. Loggen har også «Serverfeil ved POST /api/analyze: ModelNotConfiguredError» | Ordlyden «Serverfeil» for manglende oppsett er en mindre observasjon |
| C1 (delvis) | Ingen treff på e-post, telefonnummer eller fødselsnummer i tekstlaget. Alle fire `.docx` har FIKTIV i topptekst, TEST-02 og TEST-04 i teksten | TEKNISK-01 har ikke tekstlag. Navn, enheter og opphav må leses av menneske |

Ingen status er endret.

### 10.18 Lars' avsluttende manuelle resultater på `4087dc5` og statusendring (14.12)

Miljø: Microsoft Edge 158.0.4370.61 (64-bit), Chromium 158.0.8127.108, Windows 11 26H2 build 26300.9974. Fysisk skjermoppløsning 3000 × 2000, Windows-skalering 200 % (tillagt 14.12). Nettleserzoom og eksakt viewport er ikke bekreftet. Rapportert av Lars, ført av KI.

| ID | Resultat |
| --- | --- |
| D6 | Bestått manuelt: fremdriftsindikatoren fungerer som forventet |
| C1 | Bestått: alle sju testdokumentene personlig gjennomgått, ingen avvik |
| P1 | Prøvd på ekstern skjerm, fungerer. Projektor ikke tilgjengelig |

| Krav | Ny status | Grunnlag |
| --- | --- | --- |
| NFR-5 | Oppfylt | Komponenttest, D6 automatisert (§10.17) og manuelt |
| NFR-9 | Oppfylt | Automatiske tester, TEKNISK-03 mot ekte modell (§10.10) og D5 manuelt i demo-modus |
| C-1 | Oppfylt | Merking i filnavn og tekst (§10.17), «ingen fra Forsvaret» bekreftet ved C1 av eier av testdata |
| NFR-8 | Fortsatt delvis | Ekstern skjerm prøvd; visning på projektor er ikke verifisert |

**Sum nå:** 41 oppfylt, 6 delvis (FR-13, FR-21, NFR-4, NFR-7, NFR-8, C-8), 1 ikke oppfylt (C-5).

### 10.19 Sluttkandidat `31581b5` (14.12 kl. 19): kjørt av KI

- **Typecheck og build:** grønne.
- **Tester:** 102 filer, 2664/2664 med `--maxWorkers=2`. Tre tidligere kjøringer var ikke grønne: to med standardoppsett og en med 4 arbeidere ga 1–2 tidsavbrudd på 5 s under last, i ulike tester. Tidsgrensen er ikke endret.
- **NFR-6:** 30 av 30 under 1 s, samme metode, datasett og låsefil som 14.12 kl. 15.49. Nettstrøm, 0,9 GB ledig minne, andre programmer åpne. Høyest N1–N5: Edge 158.0.4370.61 56,7 / 82,1 / 31,7 / 32,5 / 35,0 ms; Chrome 159.0.8154.58 31,4 / 48,6 / 31,7 / 31,8 / 31,3 ms. **Godkjent av Lars Tellef Risøy 14.12.2026**, som også aksepterer testkjøringen med to arbeidere som gyldig testbevis, med de tidligere tidsavbruddene dokumentert.
- **Manuelle resultater** i §10.15–10.18 gjelder `4087dc5`. Kandidaten har senere endringer i navn, ordlyd og gjennomgang.

### 10.20 Sluttstatus 14.12 kveld (gjelder foran alle tidligere delsummer)

**Versjon:** sluttkandidat `31581b5`; samle-PR #94 (`b664396`) har identisk produktkode. Endelig `main` må verifiseres.

**Sebastians UX-retest på `4087dc5`** (#93, `ux-retest-resultat-2026-12-14.md`): B2, B6 (4/4 i Narrator) og U2–U4 bestått; U1 visuelt bestått (antall POST ikke målt); R1 delvis (viewport rundt 1440 px gjenstår). Ordlyd T1–T7 og to primærknapper i F7 godkjent skriftlig på #64.

**Kravstatus:** 42 oppfylt, 5 delvis, 1 ikke oppfylt. NFR-7 er satt til oppfylt: tastaturtestene (§10.15) og B6 var det som gjensto.

| Krav | Status | Begrensning |
| --- | --- | --- |
| FR-13 | Delvis | Tresifrede tall og UX-vurdering (E1) ikke rapportert |
| FR-21 | Delvis | TEST-04 (E2) ikke rapportert |
| NFR-4 | Delvis | Lars' feilmeldingstester er bestått; samlet ordlydsvurdering er ikke ført |
| NFR-8 | Delvis | Projektor ikke prøvd |
| C-8 | Delvis | Samlet språkgjennomgang (E10) ikke rapportert |
| C-5 | Ikke oppfylt | Forsøk 1 trengte teknisk hjelp; nytt forsøk på `main` ikke utført |

**SM-4** (#93, `sm4-resultat-2026-12-14.md`): gjennomført internt med metodeavvik (deltakeren er gruppemedlem og kjente systemet; ingen uavhengig observatør). Foreløpig KI-assistert telling, ikke menneskelig kontrollert: Excel 13:54, 8 manglende, 9 feil felt; Sambandet 05:19, 5 manglende, 2 overflødige, 2 feil felt. Ulike dokumenter og én deltaker; resultatet viser ikke en generell effekt.

**Storyer som ikke er `done` i `sprint-status.yaml`** (ikke endret for hånd): `review`: 2.3, 2.6, 3.3b, 3.5, 3.8. `in-progress`: 3.9, 3.10, 3.11, 4.3.

**Faktiske prosessavvik:**
- Story 3.11 ble kodet før spesifikasjonen var godkjent.
- Status for 3.7b ble endret direkte, uten dokumentert BMAD-workflow (`0976f52`).
- PR #61 ble godkjent før KI-loggen var kontrollert.
- Flere code reviews har KI-triage uten menneskelige bekreftelser; kodeendringene i #89 hadde ikke menneskelig review da de ble loggført.
- `c692b5f` ble pushet etter en testkjøring med to tidsavbrudd.
- Full testkjøring med standardoppsett gir tidsavbrudd under last på testmaskinen; grønn med to arbeidere (§10.19).

**Tillegg 14.12.2026 (statusavstemming):** listen over gjelder tidspunktet den ble skrevet. På dokumentasjonsbranchen er alle 29 stories `done`, med unntak og begrensninger i `statusavstemming-2026-12-14.md`. Gjelder `main` først etter godkjent PR og grønn CI. Gjeldende kravregnskap står i §10.25.

### 10.21 Elias' målrettede Safari-retest på `31581b5` (14.12 kl. 19.32)

Safari 18.6, macOS 13.7.8. Elias prøvde datovelgeren, også i gjennomgangsvisningen med TEST-01: bestått målrettet manuell stikkprøve, ingen avvik og ingen anbefalte rettinger. Meddelt av Lars, ført av KI. Resultatet gjenbrukes på sluttversjonen så lenge `client/` og `shared/` er uendret (samle-PR #94 `b664396` har identisk produktkode). Manuell retest av datovelgeren i Edge eller Chrome, navnet og meldingstekstene på `31581b5` er ikke dekket av dette.

### 10.22 Lars' avsluttende beslutninger (14.12 kveld)

Lars Tellef Risøy har godkjent produktfrys, de dokumenterte ikke-kritiske restavvikene, SM-4 med metodebegrensningene og kontrollert feiltelling, og en begrenset sluttverifikasjon. NFR-4 og NFR-8 står som **delvis oppfylt**. C-5 står som **ikke oppfylt** hvis ny test ikke lar seg gjennomføre. Godkjenningen av SM-4 erstatter merknaden i §10.20 om at tellingen ikke er menneskelig kontrollert. FR-13, FR-21 og C-8 er fortsatt delvis. Sum: 42 oppfylt, 5 delvis, 1 ikke oppfylt.

### 10.23 SM-4 avsluttet (14.12)

Lars Tellef Risøy har godkjent SM-4 som gjennomført og evaluert: tidsbruken var 61,8 % lavere og antall registrerte feil 47,1 % lavere med Sambandet (§10.20, `sm4-resultat-2026-12-14.md`). Lars aksepterer metodebegrensningene, den skjønnsmessige matchingen og at opptellingen ikke er uavhengig etterprøvd mot råfilene. KI har kontrollert at summene stemmer med fasiten og tellereglene. Resultatet støtter hypotesen om kortere tidsbruk uten flere feil **i denne testen**, og skal ikke generaliseres utover testgrunnlaget. Ingen flere kontroller eller tester.

### 10.24 C-5 retest (14.12)

Se `c5-retest-resultat-2026-12-14.md`: ekstern person gjennomførte 9/9 steg selvstendig etter README på 12 minutter. **C-5 settes til oppfylt med forbehold:** samme deltaker som i forsøk 1 (læringseffekt) og eksakt SHA er ukjent. Demo-modus, egen maskin uten gruppens nøkler og bare README er bekreftet i ettertid av Elias etter samtale med testpersonen (ikke samtidige målinger). Forsøk 1 står som ikke oppfylt i historikken. Dette erstatter C-5-statusen i §10.20 og §10.22.

**Vurdering mot Story 3.9 (godkjent av Lars 14.12.2026):** ekstern person, ren klone, bare README, maskin uten gruppens nøkler og demo-modus er alle bekreftet, de tre siste i ettertid. Planlagt commit `4087dc5` er ikke bekreftet som testet. Se `c5-retest-resultat-2026-12-14.md`.

**Lars' godkjenning 14.12.2026:** «Jeg har gjennomgått KI-loggen og godkjenner den, samt kravvurderingen av C-5 som oppfylt med dokumenterte metodiske forbehold.» Menneskelig godkjent; forbeholdene og forsøk 1 er uendret.

**Sum nå:** 43 oppfylt, 5 delvis (FR-13, FR-21, NFR-4, NFR-8, C-8), 0 ikke oppfylt.

### 10.25 Code review av Story 3.10 (14.12.2026)

Lars har godtatt at etiketter og feiltekster (sjekklisten punkt 04 og 05) ikke er kontrollert separat per flate. Etter §2 er et krav **delvis** når en del av det mangler test eller kontroll. **NFR-7 settes derfor fra oppfylt til delvis**: manuell kontroll av etiketter og feiltekster finnes bare for deler (K1–K2, B3–B5), supplert av automatiske etikettester. FU-01 er fortsatt et kjent avvik fra Story 2.5 (aria-live). **Ny sum: 42 oppfylt, 6 delvis (FR-13, FR-21, NFR-4, NFR-7, NFR-8, C-8), 0 ikke oppfylt** (erstatter summen i §10.24).

Den eksterne skjermen i P1 var en vanlig PC-skjerm (Lars 14.12). Projektor og storskjerm er ikke prøvd.

### 10.26 Kontroll av ryddighet i repoet (kriterium 7) på `0e3ed4c` (14.12.2026): utført av KI

Utført av KI på oppdrag fra Lars Tellef Risøy. Ikke menneskelig kontroll; resultatet er ikke selvstendig verifisert av Lars.

**Metode:** søkene i `docs/etterproving/c5-demo-fra-ren-klone.md` (`git log -G` med merge-differ, `git grep` i sporede tekstfiler) etter `git fetch --all`; `git ls-files`; de to skjermbildene fra PR #97 (`51f8519`) sett gjennom.

**Omfang:** 1329 commits tilgjengelige på GitHub (brancher, tagger og PR-referanser), 129 commits som bare fantes lokalt, og 948 sporede filer.

**Resultat:**
- Ingen treff på lange `sk-ant-`-nøkler eller på OpenAI-, GitHub-, AWS-, Google- eller private nøkler. Treff på prefikset `sk-ant-` og på `ANTHROPIC_API_KEY=` er dokumentasjon, tomme verdier eller oppdiktede testverdier.
- Av `.env`-filer og `data/` er bare `.env.example` lagt til.
- Ingen sporede avhengigheter, byggeartefakter, lokale datafiler eller åpenbart irrelevante filer. `eval-rapporter/` har bare `.gitkeep`.
- Skjermbildene viser demo-modus med fiktive data. De er ikke lenket fra README og beholdes uendret.

**Begrensninger:** mønstersøk finner bare kjente nøkkelformer; fritekstpassord er ikke søkt etter. Mønstrene for andre leverandører enn Anthropic var ikke dokumentert fra før; standardformer er brukt. Innholdet i `.docx`, `.pdf` og bilder er ikke søkt. Ren klone er ikke gjentatt. Senere commits, inkludert den som fører denne kontrollen, er ikke dekket.
