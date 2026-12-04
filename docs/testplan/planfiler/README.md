# Fiktive planfiler for manuell kontroll

Alt innhold her er oppdiktet (C-1). Filene har det lagrede planformatet (`schemaVersion` 1).

## Story 1.4

Disse to filene brukes i de manuelle kontrollene av Story 1.4. Alle aktivitetene ligger i **mars 2026**.

| Fil | Innhold i mars 2026 | Ventet i sektoren |
| --- | --- | --- |
| `FIKTIV-20-aktiviteter-sju-kategorier.json` | 20 aktiviteter: U 4, M 4, Ø 3, F 3, P 2, L 2, E 2 | «20», «U 4», «M 4», «+12 øvrige aktiviteter» |
| `FIKTIV-tresifrede-tall.json` | 325 aktiviteter: U 120, M 105, Ø 100 | «325», «U 120», «M 105», «+100 øvrige aktiviteter» |

## Testmengde for NFR-6 (forslag)

`FIKTIV-nfr6-300-aktiviteter.json` er et forslag til testmengden i [testplanen](../testplan.md) avsnitt 3.1, der generator og filplassering ennå ikke er avgjort. Fila gjør ingen ytelsesmåling; målingen (avsnitt 3.2) er ikke utført.

| Krav i avsnitt 3.1 | I fila |
| --- | --- |
| 300 aktiviteter i 2025–2027, ca. 150 i 2026 | 75 starter i 2025, 150 i 2026 og 75 i 2027 (78 berører 2027) |
| Mars 2026 som i Story 1.4 | 20 aktiviteter: U 4, M 4, Ø 3, F 3, P 2, L 2, E 2 |
| En dag med minst 8 aktiviteter | 17.06.2026 har 11 |
| Flerdagsaktiviteter over månedsskifte og årsskifte | 12 over månedsskifte innenfor et år, 3 over årsskiftet 2026/2027 |
| Alle ni kategoriene | I hvert av de tre årene |
| Merknader nær 5 000 tegn | Seks med 4 910–5 000 tegn, for eksempel aktiviteten med start 01.03.2026 (5 000) |

Fila lages av `generate-nfr6-plan.ts`, uten tilfeldige tall eller klokke. Endre generatoren, ikke JSON-fila, og lag den på nytt fra roten av repoet:

```sh
node --import tsx docs/testplan/planfiler/generate-nfr6-plan.ts
```

`tests/server/nfr6-testdata.test.ts` kontrollerer kravene og at fila er lik det generatoren lager.

Start appen mot en kopi som vist under, med dette filnavnet. Testplanen angir `npm run build` og deretter `npm start`; merk at `npm start` leser `.env` hvis den finnes (en `DATA_FILE` satt i terminalvinduet går foran verdien der), mens `npm run demo` aldri leser den.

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

Bytt filnavnet for å prøve tresifrede tall eller testmengden for NFR-6. Åpne <http://127.0.0.1:3000>, velg kalenderåret 2026 og se på mars. Planfilens sti skrives i terminalen ved oppstart; kontroller at den er kopien. Er porten opptatt, sett også `PORT`, for eksempel `PORT=3001`.
