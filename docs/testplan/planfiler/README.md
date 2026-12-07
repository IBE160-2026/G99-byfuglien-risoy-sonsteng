# Fiktive planfiler for manuell kontroll

Alt innhold her er oppdiktet (C-1). Filene har det lagrede planformatet (`schemaVersion` 1) og brukes i de manuelle kontrollene av Story 1.4. Alle aktivitetene ligger i **mars 2026**.

| Fil | Innhold i mars 2026 | Ventet i sektoren |
| --- | --- | --- |
| `FIKTIV-20-aktiviteter-sju-kategorier.json` | 20 aktiviteter: U 4, M 4, Ø 3, F 3, P 2, L 2, E 2 | «20», «U 4», «M 4», «+12 øvrige aktiviteter» |
| `FIKTIV-tresifrede-tall.json` | 325 aktiviteter: U 120, M 105, Ø 100 | «325», «U 120», «M 105», «+100 øvrige aktiviteter» |

## Starte appen med en av filene

Start alltid mot en **kopi** utenfor repoet: appen skriver til filen i `DATA_FILE` når du lagrer. Framgangsmåten verken leser eller endrer `data/`, og `npm run demo` leser aldri `.env`. Kjør kommandoene fra roten av repoet.

PowerShell:

```powershell
$kopi = Join-Path $env:TEMP 'sambandet-fiktiv-plan.json'
Copy-Item docs/testplan/planfiler/FIKTIV-20-aktiviteter-sju-kategorier.json $kopi
$env:DATA_FILE = $kopi
npm run demo
# Når du er ferdig (Ctrl+C), så variabelen ikke blir hengende i vinduet:
Remove-Item Env:DATA_FILE
```

Bash (også Git Bash):

```sh
mappe="$(mktemp -d)"
cp docs/testplan/planfiler/FIKTIV-20-aktiviteter-sju-kategorier.json "$mappe/plan.json"
DATA_FILE="$mappe/plan.json" npm run demo
```

Bytt filnavnet for å prøve tresifrede tall. Åpne <http://127.0.0.1:3000>, velg kalenderåret 2026 og se på mars. Planfilens sti skrives i terminalen ved oppstart; kontroller at den er kopien. Er porten opptatt, sett også `PORT`, for eksempel `PORT=3001`.
