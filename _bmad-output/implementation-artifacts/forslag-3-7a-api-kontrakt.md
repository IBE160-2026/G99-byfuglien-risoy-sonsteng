# Forslag til API-kontrakt for Story 3.7a

Til Elias (arkitektur) og Sebastian (3.7b). Fra Lars, utarbeidet av KI-agent 2026-12-03. **Ikke avtalt.** Svar ønskes til kontrollpunktet fre 4.12, siden 3.7a skal være merget senest tir 8.12 og 3.7b bygger på den.

## Bakgrunn

`POST /api/review/commit` lagrer alle godkjente forslag i én operasjon: enten alle eller ingen (FR-26, `epics.md` Story 3.7a). Gitt av storyen: kroppen er det strenge objektet `{ "aktiviteter": AktivitetInput[] }`, ukjente felt avvises, og en tom liste gir tom liste uten skriving. Ikke gitt: formen på suksessvaret og på `details` ved valideringsfeil.

## Forslag

```json
200 { "aktiviteter": [ { "id": "…", "tittel": "…", "ansvarsomrade": "…", "startdato": "…", "sluttdato": "…", "kategori": "…", "merknader": "" } ] }

400 { "code": "VALIDATION_FAILED", "message": "…", "details": { "aktiviteter": [
      { "indeks": 1, "felt": { "sluttdato": { "status": "ugyldig", "arsak": "sluttdato er før startdato" } } } ] } }
```

- `aktiviteter` i svaret er bare de nye, i innsendt rekkefølge.
- `indeks` er posisjonen i innsendt liste, fra 0. Bare aktiviteter med feil, stigende. `felt` har samme form som i dagens `FeltfeilDetaljer`.
- Feil form på selve kroppen gir `details: { "aktiviteter": [] }`.
- Øvrige feil som ellers: 400/413 `VALIDATION_FAILED` for uleselig eller for stor kropp (da uten `details`), 500 `STORE_CORRUPT` og `STORE_WRITE_FAILED` (planen uendret), 500 `INTERNAL_ERROR` (ukjent utfall: planen kan være lagret).

## Valgene

| Spørsmål | Anbefalt | Andre muligheter |
|---|---|---|
| `details` | **A** liste med `{ indeks, felt }`: typet, og 3.7b kan gjenbruke feltvisningen per forslag | B objekt med indeks som nøkkel (tekstnøkler som må sorteres) · C flate nøkler som `aktiviteter.1.sluttdato` (klienten må tolke strenger) |
| Suksessvar | **A** `200` med `{ aktiviteter }`: samme form som `GET`, naturlig også for tom liste | B `201` med samme kropp (likt enkeltoppretting) · C ren liste (kan ikke utvides) |

## Følger

- **3.7b:** `client/src/lagring/lagringsutfall.ts` (fra Story 1.5) tolker i dag bare `{ felt }`. 3.7b må utvide modulen for å få med feilene per aktivitet, og må behandle 413 uten `details`.
- **Elias:** nye skjemaer legges mellom `FeltfeilDetaljer` og `FeilSvar` i `shared/api.ts`, og én rute i `server/http/app.ts`. Ventet konflikt med PR #9/#10: filhodet i `shared/api.ts` og importblokken i `app.ts`. Origin-sjekken i PR #10 dekker ruten.
- **Elias:** filhodet i `shared/api.ts` sier at planen er uendret også ved `INTERNAL_ERROR`. Det holder ikke for en feil etter at planen er skrevet (spinen, «Tapt svar»). 3.7a endrer ikke linjen.
- Grensen på 1 MB per forespørsel beholdes (beregnet: om lag 1 370 aktiviteter med 500 tegn merknad, 50 i verste fall).

## Beslutning

2026-12-04: Lars Tellef Risøy har godkjent alternativ A for begge (CHECKPOINT 1 for Story 3.7a). Forhåndsbekreftelse fra Elias og Sebastian er ikke lenger en forutsetning; de informeres, og konkrete konflikter koordineres.

## Svar

- Elias: `details` … / suksessvar …
- Sebastian: `details` … / suksessvar …
