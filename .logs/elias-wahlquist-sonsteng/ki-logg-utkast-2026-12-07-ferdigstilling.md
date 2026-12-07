# UTKAST — ikke kontrollert. Flyttes til docs/ki-logg/ først når et gruppemedlem har godkjent det.

# 2026-12-07 — Ferdigstilling, review og integrasjon

- **Deltakere:** Elias Wahlquist Sønsteng
- **KI-verktøy:** Claude Code (Claude Sonnet 5.5), én tråd uten underagenter
- **Kontrollert av:**

## Oppgave

Rette review-funn på egne PR-er, gi teknisk review av Lars' PR-er og prøveintegrere før innlevering.

## Prompt (ordrett, utdrag)

> Jeg ønsker at du arbeider mest mulig selvstendig med ferdigstilling, review og integrasjon av Sambandet v1 frem mot innlevering.

Resten av prompten ga prioriteringer, fullmakt til å committe og pushe på egne brancher, kommentere og merge godkjente PR-er, og forbud mot betalte modellkall og simulert godkjenning. [Elias limer inn hele prompten før loggen lagres.]

## Hva KI leverte

Rettelser på #16, #32, #34, #35 og #37, fasit v0.3-innleser med 8 tester, to correct course-forslag (ikke vedtatt), tekniske kommentarer på ti PR-er og en prøveintegrasjon.

## Hva vi endret og hvorfor

Innleseren bygger på Lars' patch, med vern mot at uventede typer kaster. Ingen krav, AD-er eller fasitverdier er endret.

## Testing

Se sesjonsloggen 984: testtall per branch, 2147/2147 i prøveintegrasjonen og grønn CI. Ikke testet mot ekte modell, i nettleser, på Windows eller med de ekte fasitfilene.

## Kontroll og avvik

Reviewene er gjort i én tråd, ikke med `bmad-code-review`, og er ikke godkjenninger. KI-loggtilleggene for 4.4 er lagret i `docs/ki-logg/` før kontroll, merket «Ikke kontrollert ennå»; reglene sier at de skulle vært godkjent først.
