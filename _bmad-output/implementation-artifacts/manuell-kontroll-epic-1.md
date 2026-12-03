# Manuell kontroll: Story 1.3, 1.5 og 1.6

Samlet sjekkliste over de manuelle kontrollene under «Verification» i de tre spesifikasjonene, så de kan tas i én gjennomgang. Spesifikasjonene gjelder ved motstrid. Ingenting her er kontrollert før resultatet er notert. Agentutførte nettleserprøver teller ikke.

## Oppsett

Branchen `feat/1-6-feltvalidering` inneholder alle tre storyene. PowerShell, med en midlertidig planfil så ingen ekte data berøres:

```powershell
cd "C:\IBE160 - Programmering med KI\worktrees\1-6-feltvalidering"
$env:DATA_FILE = "$env:TEMP\sambandet-kontroll.json"
npm run demo
```

Åpne http://127.0.0.1:3000. Chrome må oppdateres først (installert versjon 83 starter ikke). Lukk PowerShell-vinduet etterpå, så `DATA_FILE` ikke blir stående.

**Kontrollert av / dato:** …  
**Commit** (`git rev-parse --short HEAD`): …  
**Edge-versjon / Chrome-versjon:** …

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
| D4 | Forlat et tomt felt; skriv i merknader | Feltmelding og teller leses ved feltet, ikke per tastetrykk | |
| D5 | «Avbryt» i endret skjema | Spørsmålet eller konsekvensen og knappen leses | |
| D6 | Utsatt funn: trykk Enter i et tomt «Tittel» | Brukeren får vite at lagringen stoppet. Stille = funnet bekreftes | |
| D7 | Utsatt funn: gi ukjent utfall (stopp serveren før «Lagre»), trykk «Avbryt» mens planen hentes, vent på svaret, «Fortsett redigeringen». Går hentingen for fort, legg inn forsinkelse i DevTools › Network (oppskriften er ikke prøvd) | Det nye utfallet øverst kan oppfattes | |

## E. Øvrig

| # | Gjør | Forventet | Resultat |
|---|---|---|---|
| E1 | Projektor eller storskjerm [VALIDERES] | Hjul og skjema lesbare | |
| E2 | Utsatt funn, Safari på Mac (AD-12), hvis tilgjengelig: sett fokus i «Startdato», klikk velgerknappen med mus | Datovelgeren blir stående åpen. Lukkes den straks, bekreftes funnet | |

## Avvik funnet

…
