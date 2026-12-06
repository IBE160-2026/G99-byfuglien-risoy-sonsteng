# Manuell kontroll: Story 1.3, 1.5 og 1.6

Samlet sjekkliste over de manuelle kontrollene under «Verification» i de tre spesifikasjonene, så de kan tas i én gjennomgang. Spesifikasjonene gjelder ved motstrid. Sebastians vilkår for godkjenning (kommentarer 4.12 på PR #13, #14 og #17): Edge og Chrome, fokusring, Narrator, skalering og projektor; for PR #17 særlig del C, D4–D7 og E2. Ingenting her er kontrollert før resultatet er notert. Agentutførte nettleserprøver teller ikke.

## Oppsett

Branchen `feat/1-6-feltvalidering` inneholder alle tre storyene. PowerShell, med en midlertidig planfil så ingen ekte data berøres:

```powershell
cd "C:\IBE160 - Programmering med KI\worktrees\1-6-feltvalidering"
$env:DATA_FILE = "$env:TEMP\sambandet-kontroll.json"
npm run demo
```

Åpne http://127.0.0.1:3000. Chrome må oppdateres først (installert versjon 83 starter ikke). Lukk PowerShell-vinduet etterpå, så `DATA_FILE` ikke blir stående.

**Kontrollert av / dato:** Lars Tellef Risøy, 2026-12-06 (manuelt). Automatiserte kontroller er merket «automatisk» under og er ikke manuelle kontroller.  
**Commit** (`git rev-parse --short HEAD`): `78f1fee`  
**Edge-versjon / Chrome-versjon:** 158.0.4370.61 / 158.0.8127.108. Windows 11 26H2, build 26300.9974. `innerHeight` 834 px (målt med utviklerverktøyet åpent).

## A. Årshjulet (1.3)

| # | Gjør | Forventet | Edge | Chrome |
|---|---|---|---|---|
| A1 | Maksimert vindu, 1920 × 1080 ved 100 % (noter `innerHeight` i konsollen) | Tolv like sektorer, januar øverst, sterke linjer, ingen overlapp, hele hjulet uten rulling | | |
| A2 | Samme ved 125 % skalering | Ingen overlapp, lik tekststørrelse (rulling er foreløpig akseptert: vurder om den fortsatt er det) | | |
| A3 | Tab inn i hjulet, piltaster rundt, Home, End | Hele fokusringen synlig på alle tolv, ingen rektangulær ramme, siden ruller ikke | | |
| A4 | Klikk på en måned med mus | Ingen fokusring | | |
| A5 | Se på årvelgeren; bytt til et tomt år | Valgt år tydelig markert, nabotall vises, melding om tomt år | | |
| A6 | DevTools › Rendering › emuler «achromatopsia» | Valgt år og månedene forstås i gråtoner | | |
| A7 | Stopp appen, skriv `ikke json` i planfilen, start igjen; stopp deretter serveren og last siden på nytt | Forståelig melding, ikke et hjul med nuller | | |
| A8 | Kalenderårbytte | Under 1 s (uformelt; formell NFR-6-måling i 3.10) | | |

## B. «Ny aktivitet»: modal, datovelger og lagring (1.5)

| # | Gjør | Forventet | Edge | Chrome |
|---|---|---|---|---|
| B1 | Hele flyten med bare tastatur, også datovelgeren | Tab går årvelger → «Ny aktivitet»; fokusring alltid synlig; lagring virker | | |
| B2 | Prøv å nå bakgrunnen med mus og Tab mens modalen er åpen | Ikke mulig | | |
| B3 | Stopp serveren, fyll ut og «Lagre» (bare tastatur) | Meldingen øverst får fokus med synlig markering og er i synsfeltet; Tab går til «Tittel» | | |
| B4 | I samme tilstand: prøv å endre felter, kategorilisten og datovelgeren | Ingenting kan endres; synlig sperret også i gråtoner | | |
| B5 | Start serveren, «Hent planen på nytt» | Avklaring uten ny lagring | | |
| B6 | Gjør planfilen skrivebeskyttet (`Set-ItemProperty $env:DATA_FILE IsReadOnly $true`) og «Lagre»; opphev etterpå (oppskriften er ikke prøvd) | «Lagringsforsøket mislyktes. Prøv igjen.»; ingen påstand om at ingenting er lagret | | |
| B7 | Gi ukjent utfall, lukk skjemaet, start serveren, åpne «Ny aktivitet» på nytt | Nytt skjema uten gammel melding; en senere bekreftet feil sier bare noe om det nye forsøket | | |
| B8 | 125 % skalering, med meldingsstripen vist | Rulling vurderes (foreløpig akseptert) | | |

## C. Feltvalidering og forkasting (1.6)

| # | Gjør | Forventet | Edge | Chrome |
|---|---|---|---|---|
| C1 | Bare tastatur: la felt stå tomme, «Lagre», følg lenkene | Synlig fokus på lenker; fokus til riktig felt | | |
| C2 | «Avbryt» i endret skjema, Tab rundt | Bare de to knappene nås, ikke det skjulte skjemaet | | |
| C3 | Mus: fra tomt «Tittel», klikk «Lagre», «Avbryt», en lenke og et annet felt | Klikket virker første gang | | |
| C4 | Mus: samme med åpen datovelger | Klikket virker første gang | | |
| C5 | Mus: velg i kategorilistens egen liste, også rett fra et felt som får melding | Valget virker første gang | | |
| C6 | Gråtoner | Feilrammer og oppsummering forstås | | |
| C7 | Lim inn over 5 000 tegn i merknader | Teller og melding stemmer, teksten forkortes ikke | | |

## D. Windows Narrator (Edge)

| # | Gjør | Forventet | Resultat |
|---|---|---|---|
| D1 | Piltaster i hjulet | Månedens navn og antall leses | |
| D2 | Lagre en aktivitet; deretter lagring med stoppet server | Meldingsstripe, lagringsfeil, «Lagrer …» og årsaken ved utilgjengelige knapper leses | |
| D3 | Les lagringsfeilen på nytt etter at fokus er flyttet | Mulig, uten forstyrrende dobbel opplesing | |
| D3b | Meldingsstripen etter lagring, også med «Gå til ‹år›» (review PR #14, A2 og Sebastians punkt 4) | Teksten leses; knappenavnene gjentas ikke unødvendig | |
| D4 | Forlat et tomt felt; skriv i merknader | Feltmelding og teller leses ved feltet, ikke per tastetrykk | |
| D5 | «Avbryt» i endret skjema | Spørsmålet eller konsekvensen og knappen leses | |
| D6 | Utsatt funn: trykk Enter i et tomt «Tittel» | Brukeren får vite at lagringen stoppet. Stille = funnet bekreftes | |
| D7 | Utsatt funn: gi ukjent utfall (stopp serveren før «Lagre»), trykk «Avbryt» mens planen hentes, vent på svaret, «Fortsett redigeringen». Går hentingen for fort, legg inn forsinkelse i DevTools › Network (oppskriften er ikke prøvd) | Det nye utfallet øverst kan oppfattes | |

## E. Øvrig

| # | Gjør | Forventet | Resultat |
|---|---|---|---|
| E1 | Projektor eller storskjerm [VALIDERES] | Hjul og skjema lesbare | |
| E3 | Klikk en måned i hjulet med mus, deretter Tab og Shift+Tab (review PR #13, A2) | Klikket flytter tabulatorstoppet uten synlig ring; vurder om det er akseptabelt | |
| E2 | Utsatt funn, Safari på Mac (AD-12), hvis tilgjengelig: sett fokus i «Startdato», klikk velgerknappen med mus | Datovelgeren blir stående åpen. Lukkes den straks, bekreftes funnet | |

## Avvik funnet

…

## Resultater 2026-12-06 (Lars Tellef Risøy, commit `78f1fee`)

Resultatene er rapportert av Lars i chatten og ført av Claude Code. Kolonnen «Art» skiller **M** (manuell kontroll, utført av Lars) fra **A** (automatisk, Playwright i Edge og Chrome 158, B25-type; erstatter ikke manuell kontroll av visuelle, subjektive og skjermleserbaserte deler, og er ikke Sebastians vilkår om menneskelig kontroll). Detaljer og rådata: `nattarbeid-2026-12-05/40-manuell-kontrollprosedyre.md` og `e2e/kjoring-blokk2/`.

| Punkt | Art | Nettleser | Resultat |
|---|---|---|---|
| A1, A3, A5, A6 (hjul, fokusring, årvelger, gråtoner) | M | Edge | Bestått, ingen avvik |
| A2, B8 (125 %) | M | Edge | Bestått, ingen avvik. Rulling ved 125 % er akseptabel (bekreftet av Lars 2026-12-06) |
| A4, E3 (museklikk på måned) | M | Edge | Bestått, ingen avvik. Tabulatorrekkefølgen og fokusflyten etter museklikk er akseptabel (bekreftet av Lars 2026-12-06; Elias A2 lukkes som akseptert) |
| B1, B2 (tastatur, modal) | M | Edge | Bestått, ingen avvik |
| B3, B4 (visuell: fokus på meldingen, synlig sperre også i gråtoner) | M | Edge | Bestått |
| B3, B4 (funksjonelt: fokus, synsfelt, `readOnly`/`aria-disabled`) | A | Edge, Chrome | Verifisert |
| B5, B6, B7 | A | Edge, Chrome | Verifisert (antall uendret; «Lagringsforsøket mislyktes. Prøv igjen.»; ingen gammel melding). Ikke manuelt utført |
| C1, C3, C7 | A | Edge, Chrome | Verifisert. Ikke manuelt utført |
| C2 (Avbryt, Tab rundt) | M | Edge | Bestått, ingen avvik |
| C4, C5 (mus, første klikk, datovelger og kategoriliste) | M | Edge, Chrome | Bestått |
| C6 (gråtoner) | M | Edge | Bestått (del av gråtonekontrollen) |
| Chrome: hjul og fokusring, tastatur ny aktivitet, gråtoner og 125 % | M | Chrome | Alle bestått (M3) |
| A7 (skadet planfil) | A (B25, A7a) | Edge, Chrome | Verifisert funksjonelt; ordlyd er Sebastians [FORELØPIG] |
| A8 (årbytte under 1 s) | A (NFR-6-måling) | Edge, Chrome | Under 1 s; formell NFR-6 er ikke gjort |
| D1 | M | Edge, Narrator | Bestått |
| D2 (meldingsstripe etter lagring) | M | Edge, Narrator | **Bestått med merknad:** bekreftelsen leses automatisk, men med noe forsinkelse når annen opplesing pågår. Rettelsen `d6e211a` virker |
| D3b (knappenavn i stripen, «Gå til ‹år›») | M | Edge, Narrator | Bestått |
| D3 (lagringsfeil ved stoppet server, «Lagrer …», årsak; les på nytt) | M | Edge, Narrator | **AVVIK N4:** ved mislykket lagring leser Narrator «Årshjul – arbeidstittel» fra bakgrunnen selv om skjemaet er åpent. Selve feilmeldingen ble lest etter at sidetittelen var lest (bekreftet av Lars), så AC «kan nås med skjermleser» er oppfylt. Ført som utsatt funn, oppfølging i Story 3.10 |
| D4, D5, D6 (Enter i tomt «Tittel»: beskjed om at lagringen stoppet), D7 delvis | M | Edge, Narrator | D4 (N5), D5 (N6) og D6 (N7) bestått |
| D7 (Avbryt under henting, «Fortsett redigeringen») | M | Edge, Narrator | **AVVIK N8:** ved gjenoppretting går Narrator tilbake til bakgrunnen i stedet for skjemaet |
| E1 projektor | – | – | **Ikke utført.** Om projektorkravet må oppfylles før Approve, avklares med Sebastian |
| E2 Safari | – | – | **Ikke utført** (Mac ikke tilgjengelig). Dokumentert som ikke utført |

## Avvik funnet

- **N4 / D3:** Narrator leser sidetittelen «Årshjul – arbeidstittel» fra bakgrunnen ved mislykket lagring, med skjemaet åpent. Berører 1.5 (lagringsfeil «kan nås med skjermleser», UX-DR9 fokus holdes inne, NFR-7).
- **N8 / D7:** Narrator går tilbake til bakgrunnen ved gjenoppretting etter «Fortsett redigeringen». Berører 1.6 (UX-DR9, NFR-7).
- **Beslutning (Lars 2026-12-06):** N4 og N8 føres som utsatte funn og følges opp i Story 3.10, siden ingen obligatoriske akseptansekriterier brytes (N4: feilmeldingen ble lest). Ingen kodeendring nå. Se `deferred-work.md`. Diagnose: DOM-fokus holdes inne i dialogen gjennom hele sekvensen (automatisk diagnose, ikke Narrator).
- **Automatiske kontroller:** beholdes som dokumentert verifikasjon, adskilt fra de manuelle. Sebastians aksept av dette avklares separat.
