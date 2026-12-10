# Sprint Change Proposal 2026-12-08: ordlyden i `DEMO_UNKNOWN_DOCUMENT` og `ANALYSIS_BUSY`

- **Status:** Revisjon 1 (Sebastian 2026-12-08: `ANALYSIS_BUSY` og «Åpne punkter» nr. 5 tatt med). Godkjent av Sebastian Byfuglien 2026-12-08. Endringene i punkt 4 er ført i `epics.md`.
- **Utløser:** Innarbeiding av godkjent ordlyd i Story 3.3b (`fc30d68`), 2026-12-08. Avviket ble funnet av KI-agenten (Claude Code) og meldt til Sebastian.
- **Modus:** batch, avgrenset til ett kulepunkt i Story 3.3a. Utarbeidet av KI-agent (Claude Code); `checklist.md` er vurdert samlet, ikke punkt for punkt.
- **Godkjennes av:** Sebastian Byfuglien (UX-ansvarlig; presisering av [FORELØPIG] ordlyd innenfor vedtatte rammer)

## 1. Problem

| Kilde | Tekst |
|---|---|
| `epics.md` › Story 3.3a, feilmeldingene | `DEMO_UNKNOWN_DOCUMENT`: melding om at dokumentet ikke er et støttet testdokument i demo-modus, **at ingen forslag er laget** og at planen er uendret [FORELØPIG] |
| Godkjent ordlyd (Sebastian 2026-12-06, spec 3.3b › Design Notes nr. 1) | «Dokumentet støttes ikke i demo-modus. Planen er uendret. Velg et av de fiktive testdokumentene i mappen «testdata».» |
| `shared/feilkoder.ts` (`fc30d68`) | Som godkjent ordlyd |

Den godkjente meldingen sier ikke med ord at ingen forslag er laget. Selve atferden er uendret: serveren gir ingen forslag, og F6 viser ingen gjennomgang.

## 2. Konsekvensanalyse

| Område | Vurdering |
|---|---|
| Epic og stories | Ett kulepunkt i Story 3.3a. Det funksjonelle kravet står fortsatt i Story 3.1 (`epics.md`: «adapteren feiler med `DEMO_UNKNOWN_DOCUMENT`, og ingen forslag returneres») og i Story 3.3b (ingen forslag vises, ingen gjennomgang blir aktiv, planen er uendret) |
| PRD | Ingen endring. FR-18 krever at et dokument som ikke støttes gir en tydelig melding, ingen forslag og uendret plan; atferden oppfyller dette |
| UX (`EXPERIENCE.md` F6) | Ingen endring; den sier «tydelig melding, ingen forslag, planen uendret» om atferden, ikke ordlyden |
| Arkitektur | Ingen endring (AD-11 uendret) |
| Kode og tester | Ingen. `tests/shared/feilkoder.test.ts` låser allerede den godkjente teksten; `AnalyseF6.test.tsx` og servertestene dekker at ingen forslag gis |

## 3. Valgt løsning

Direkte justering: kriteriet presiseres til den godkjente teksten. Kravet om at ingen forslag opprettes beholdes som eget, eksplisitt ledd, slik at det ikke forsvinner med ordlyden.

## 4. Foreslått endring

**Story 3.3a – Analyse-API med tydelige avvisninger, akseptansekriteriet «en feil i analysen», kulepunktet for `DEMO_UNKNOWN_DOCUMENT`**

GAMMEL:
```
- `DEMO_UNKNOWN_DOCUMENT`: melding om at dokumentet ikke er et støttet testdokument i demo-modus, at ingen forslag er laget og at planen er uendret [FORELØPIG]
```

NY:
```
- `DEMO_UNKNOWN_DOCUMENT`: «Dokumentet støttes ikke i demo-modus. Planen er uendret. Velg et av de fiktive testdokumentene i mappen «testdata».» (godkjent av Sebastian 2026-12-06, Story 3.3b); svaret inneholder ingen forslag
```

Begrunnelse: ordlyden er godkjent av UX-ansvarlig, og [FORELØPIG] fjernes for denne meldingen. «Svaret inneholder ingen forslag» bevarer det funksjonelle kravet i samme kriterium.

**Story 3.3a, samme akseptansekriterium, kulepunktet for `ANALYSIS_BUSY`** (revisjon 1, Sebastian 2026-12-08)

GAMMEL:
```
- `ANALYSIS_BUSY`: melding om at en annen analyse pågår, og at brukeren kan prøve igjen [FORELØPIG]
```

NY:
```
- `ANALYSIS_BUSY`: «En annen analyse pågår. Vent til den er ferdig, og velg «Prøv igjen». Planen er uendret.» (godkjent av Sebastian 2026-12-06, Story 3.3b)
```

Begrunnelse: ordlyden ble godkjent sammen med `DEMO_UNKNOWN_DOCUMENT` 2026-12-06 og står i `shared/feilkoder.ts`; kriteriets innhold (annen analyse pågår, brukeren kan prøve igjen) er bevart.

**«Åpne punkter» nr. 5** (revisjon 1)

GAMMEL (utdrag):
```
Meldinger uten vedtatt tekst er fortsatt [FORELØPIG]: bl.a. `DEMO_UNKNOWN_DOCUMENT`, `ANALYSIS_BUSY`, `ANALYSIS_TIMEOUT`, … er flyttet fra 3.3a til 3.3b (2026-12-05).
```

NY (utdrag):
```
Meldinger uten vedtatt tekst er fortsatt [FORELØPIG]: bl.a. `ANALYSIS_TIMEOUT`, … er flyttet fra 3.3a til 3.3b (2026-12-05). `DEMO_UNKNOWN_DOCUMENT` og `ANALYSIS_BUSY` er godkjent av Sebastian 2026-12-06 og ført i 3.3a (correct course 2026-12-08).
```

Øvrige meldinger i punktet (`ANALYSIS_TIMEOUT`, `MODEL_NOT_CONFIGURED`, ukjent lagringsutfall, tom måned) og punktets eier er uendret.

## 5. Overlevering

- **Omfang:** liten (Minor). Dokumentasjon av beslutninger som allerede er fattet; ingen nye funksjonelle krav. Tre linjer i `epics.md` (3.3a: to kulepunkter; «Åpne punkter» nr. 5).
- **Utenfor omfang (ikke endret):** alt annet i `epics.md`, PRD, UX og arkitektur.
- **Suksesskriterium:** `epics.md` og `shared/feilkoder.ts` sier det samme om `DEMO_UNKNOWN_DOCUMENT` og `ANALYSIS_BUSY`; kravet om ingen forslag står fortsatt eksplisitt i 3.1, 3.3a og 3.3b; «Åpne punkter» nr. 5 regner ikke lenger de to som foreløpige.
