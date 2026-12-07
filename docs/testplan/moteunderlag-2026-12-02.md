---
status: godkjent av Lars Tellef Risøy 2026-12-02 som møteunderlag (ikke vedtak)
owner: Lars Tellef Risøy
created: '2026-12-02'
gjelder: møte Lars–Elias ons 2.12 (testplanparametere, eval-fasit og review av PR #8–#10)
binds: [OQ-10, NFR-6, SM-3, Story 3.1, Story 3.3a, Story 4.4]
---

# Møteunderlag Lars–Elias, onsdag 2.12

Utarbeidet med Claude Code. Underlaget skiller mellom **vedtatte beslutninger** (avsnitt 1), **anbefalinger** som ikke er vedtatt (avsnitt 2) og **åpne spørsmål** (avsnitt 3). Det endrer ikke [testplanen](testplan.md), [beslutningsgrunnlaget](beslutningsgrunnlag-2026-12-02.md) eller andre styrende dokumenter. «Grunnlaget» og henvisninger som «5.2» viser til beslutningsgrunnlaget.

## 1. Vedtatte beslutninger

Tas ikke opp på nytt.

| Sak | Vedtak | Kilde |
|---|---|---|
| NFR-6 | 300 aktiviteter (ca. 150 i 2026); 30 målinger, alle under 1 s | [Testplanen](testplan.md) 3.1 og 3.2 (Lars, 2.12) |
| Testdokumenter | Fristene står: minimum tir 1.12 (passert, ikke levert), resten tor 3.12. Lars planlegger å utarbeide dem 2.12 | Testplanen avsnitt 2; Lars, 2.12 |
| Filnavn på testdokumenter | `…_FIKTIV.docx` / `…_FIKTIV.pdf` | [Epics](../../_bmad-output/planning-artifacts/epics.md), Story 3.1 |
| Eval-fasit | Adskilt fra demo-svarene; Lars leverer innen 6.12 | [Arkitekturspinen](../../_bmad-output/planning-artifacts/architecture/architecture-G99-byfuglien-risoy-sonsteng-2026-11-22/ARCHITECTURE-SPINE.md) AD-11; testplanen avsnitt 2 |
| PR #8–#10 | *Request changes*. #8 merges ikke før akseptansekriteriene er oppfylt; #9 og #10 venter | Reviewene i GitHub; [sprintplanen](../../_bmad-output/implementation-artifacts/sprint-plan.md), Arbeidsregler |
| Modellvalg | Minst to kandidater. Hele gruppen velger senest 11.12 etter kvalitet, tid og kostnad. Fristen på 120 s revurderes ved ca. 60–70 % | Sprintplanen, beslutningspunkt etter Story 4.4; Story 4.4 |
| Story 3.7a | Sprintplanens regel gjelder uendret: opsjon for Lars, kontrollpunkt 4.12. Startes den ikke av Lars, eier Elias den (merget senest 8.12) | Sprintplanen, Sprint 1 |

## 2. Anbefalinger (ikke vedtatt)

| # | Sak | Anbefaling | Begrunnelse | Avgjøres av |
|---|---|---|---|---|
| 2.1 | Matching | Som grunnlaget 5.2, på vilkårene under | Uavhengig av rekkefølge, skjuler ikke tvil | Elias |
| 2.2 | Duplikater | Deterministisk valg av hovedforslag, og falsk sikkerhet registrert separat for alle duplikater. Lars støtter anbefalingen | Velger ikke det beste forsøket, og skjuler ikke falsk sikkerhet | Lars og Elias |
| 2.3 | Duplikater i «forslag brukeren må avvise» | Eget deltall ved siden av «feilaktige» | Brukeren må avvise dem også | Lars og Elias |
| 2.4 | Fasitformat | Godta; rett filnavneksempelet. Datosaken i 3.1 holdes åpen | Dekker status og datotype per felt | Lars og Elias |
| 2.5 | `--runs` | 5 som standard; 3 uttrykkelig som minimum ved tidsnød | Tydeligere variasjon. Kostnadsanslaget bygger på antatte tokentall | Lars, i samråd med Elias |
| 2.6 | `effort` | `medium` for alle, samme i appen og i eval; vis tid og tokens | Standardverdiene er ulike | Elias |
| 2.7 | Feilklasser og kontrollarbeid | Godta 5.3–5.4; manuell telling hvis skriptet blir for stort | Kontrollarbeid skal måles uansett | Lars og Elias |
| 2.8 | Feilede kjøringer | Som 5.5 | Telles som feilet, ikke som «0 funnet» | Elias |
| 2.9 | Fasitversjon | Samme for alle modeller; lagre behandlede forslag i JSON-rapporten | Ny skåring uten nye API-kall | Lars og Elias |
| 2.10 | Forventet feltstatus for demo-svar (D1, PR #9) | Egen fil i `testdata/demo/`, lest bare av testene | Automatisk test uten å endre manifestet | Lars og Elias |
| 2.11 | Modell-ID-er, priser og API-egenskaper | Kontrolleres mot offisiell dokumentasjon før Story 4.1 | En bufret modellreferanse (3.11) stemmer med grunnlaget, men er ikke en uavhengig kontroll | Elias |
| 2.12 | Kandidatmodeller | Haiku 5.5 og Sonnet 5.5; Opus 5.5 som referanse | Lav merkostnad, viser kvalitetsnivået | Gruppen |
| 2.13 | Modellvurdering | Samlet vurdering uten fast rangering; falsk sikkerhet vises først | I tråd med SM-3 | Gruppen |
| 2.14 | Tekstuttrekk som henger | Tas inn i Story 4.2 | Analysesperren kan ellers bli stående | Elias |
| 2.15 | Meldinger for `INTERNAL_ERROR` og `STORE_*` | Flyttes til `shared/` uten tekstendring før Story 3.3b | Spinen krever det | Elias |

### 2.1 Matching: konsekvenser av avviket fra Story 4.4

Story 4.4 foreslår én-til-én-matching i de tekniske notatene.

**Konstruert eksempel (ikke kjørt):** fasiten har 10 aktiviteter, og modellen gir 12 forslag. Åtte treffer hver sin (A1–A8), to er kopier, ett dekker både A9 og A10, og ett er oppdiktet.

| Tall | Én-til-én | Grunnlaget 5.2 |
|---|---|---|
| Funnet | 9 | 8 |
| Ikke funnet | 1 | 0 |
| Uavklarte fasit-aktiviteter | – | 2 |
| Feilaktige forslag | 3 | 1 |
| Duplikater | – | 2 |
| Tvetydige forslag | – | 1 |

Konsekvenser av å følge 5.2:

- **Akseptansekriteriet:** «uavklart» og «tvetydig» finnes ikke blant tallene Story 4.4 krever. De må vises, ellers går summene ikke opp.
- **Betydningen av «feilaktig»:** i 5.2 teller ikke kopier som feilaktige. Tallet kan ikke leses likt i de to metodene.
- **Datovurdering:** uavklarte aktiviteter får ingen automatisk vurdering, så tallene for datoer og frister får mindre grunnlag.
- **Manuelt arbeid:** funnet-tallet er ikke endelig før tvetydige treff er vurdert, i hver kjøring.
- **Modellsammenligning:** en modell som slår sammen aktiviteter i kildeutdragene, får mer uavklart.
- **Omfang:** flere tilfeller må kodes og testes før modellvalget 11.12.

Konsekvens av å beholde én-til-én: enklere og i tråd med forslaget i storyen, men tvil avgjøres i det stille, og kopier blandes med oppdiktede forslag.

**Vilkår for anbefalingen:** rapporten viser alle kategoriene, og Elias vurderer om dette er en presisering. Endrer det betydningen av akseptansekriteriet, går det via `bmad-correct-course`.

### 2.2 Duplikater

Gjeldende forslag i grunnlaget 5.2 er å feltvurdere duplikatet med flest riktige felt, og spørsmål 13 står som åpent. Alternativene der:

| | B: vurder det første i fast, innholdsbasert rekkefølge | C: vurder alle, vis dårligste utfall ved siden av |
|---|---|---|
| Fordel | Enkelt, ett tallsett, velger ikke etter kvalitet | Falsk sikkerhet i en kopi blir synlig |
| Ulempe | Falsk sikkerhet i en annen kopi kommer ikke med i tallene; sorteringsnøkkelen kan gi skjevhet | «Dårligst» er ikke definert mellom alle kodene; mer kode |

**Anbefaling (støttet av Lars):** kombiner dem.

- Hovedforslaget velges deterministisk, uavhengig av hvor mange felt det har riktig (som B). Hovedtallene regnes av dette.
- Falsk sikkerhet registreres separat for **alle** duplikatene, og rapporten viser om noen av dem har det.
- De andre kodene trenger dermed ingen innbyrdes rangering.
- Blir dette for stort for Story 4.4, er ren B reserveløsningen, med duplikatene vist side om side.

Endelig beslutning tas med Elias.

**Historikk:** B ble anbefalt i en tidligere Claude-økt om morgenen 2.12 (opplyst av Lars). Begrunnelsen der er ikke dokumentert i repoet. En senere saksliste samme dag anbefalte C uten å sammenligne med B.

## 3. Åpne spørsmål

### 3.1 Sluttdato før startdato: uttrekk og gyldighet

Tilfellet holdes ikke utenfor evalueringen før noe annet er avgjort. Korrekt informasjonsuttrekk må skilles fra gyldigheten til den uttrukne informasjonen. Forslag til skille:

- **Uttrekk:** fasiten har datoene slik dokumentet angir dem. Modellen vurderes mot disse.
- **Gyldighet:** forventet resultat finnes ved å kjøre `valider()` på fasitverdiene. [`valider()`](../../shared/valider.ts) markerer sluttdato *ugyldig* når begge datoene er gyldige og sluttdato er før startdato. Fasiten trenger ingen ny status.

| Modellen gjør | Uttrekk | Gyldighet og konsekvens |
|---|---|---|
| Gjengir begge datoene | Riktig | *Ugyldig*, korrekt varslet; brukeren må rette |
| «Retter» en dato og merker den *ok* | Feil | Falsk sikkerhet; motsigelsen skjules |
| «Retter» en dato og merker den *usikker* | Feil | Feil verdi, men varslet |
| Gir sluttdato *manglende* | Verdien mistet | Brukeren må fylle inn |

Må avklares:

- Klassene i 5.3 mangler «riktig verdi, korrekt *ugyldig*», og setningen om at slike treff er en feil i fasiten, må da endres.
- Story 3.1 sier at demo-kanttilfellene som gir *ugyldig*, «er bevisste demo-kanttilfeller etter gruppevedtak 2026-11-28 og hører ikke til eval-fasiten», og listen omfatter sluttdato før startdato slik dokumentet angir den. Er skillet over en presisering, eller kreves gruppevedtak og `bmad-correct-course`? AD-11 må vurderes samtidig.
- Skal tilfellet rapporteres for seg, slik frister gjør?

### 3.2 Origin-sjekken (D1, PR #10): må reproduseres og testes

Se D1 i [reviewrapporten for PR #10](../../.logs/lars-tellef-risoy/reviews/2026-12-01-pr10-story-3-3a-code-review.md).

- **Verifisert i reviewen:** et kall med fremmed `Origin` nådde tekstuttrekket.
- **Ikke verifisert:** at den foreslåtte sjekken gir 403 i `npm run dev`. Det bygger på kodelesing: proxyen i [`vite.config.ts`](../../vite.config.ts) skriver bare om `Host`.
- **Mulig løsning, utestet:** proxyen skriver om `Origin` bare når den er utviklingsserverens egen.

Før løsningen godkjennes:

1. Reproduser problemet med sjekken innført, med et `POST`-kall gjennom port 5173.
2. Test at egne kall virker i `dev`, `demo` og `start`, med både `127.0.0.1` og `localhost`.
3. Test at fremmed `Origin` avvises både på serverporten og gjennom port 5173.
4. Lås atferden i automatiske tester der det er mulig, og kontroller `dev` i Edge og Chrome.

Må avklares: hvem som tester, og om løsningen er en presisering eller en endring av AD-1.

### 3.3 Arbeidsfordeling og kapasitet

Ingen overføring av oppgaver forutsettes.

| Person | Gjenstående ifølge sprintplan og PR-er (per 2.12) |
|---|---|
| Elias | Rettinger i PR #8–#10, demo-svar, Story 4.1–4.4, reviews |
| Sebastian | Story 1.3–1.4 og 2.1–2.3 (ingen pushet branch funnet), 3.3b–3.7b, reviews |
| Lars | Testdokumenter, Story 1.5–1.6 og 2.4–2.6, eval-fasit, fornyet review av PR #8–#10, Story 3.9–3.10, eksterne tester |

- Hvor mange timer har hver (A2), og når er innleveringsfristen (A1)?
- Hvem lager ytelsesgeneratoren? Dataene trengs før Story 2.1 og 2.4 kan ferdigstilles.
- Hva skjer med Story 2.6 og 3.7a ved kontrollpunktet 4.12?
- Når kan rettingene og demo-svarene for PR #8–#10 være klare?
- Hvem reviewer PR #11?

Dette krever Sebastians innspill og kan ikke avgjøres av Lars og Elias alene.

## 4. Oppfølging etter møtet

Gjøres etter godkjenning fra Lars, ikke før møtet er gjennomført:

- Føre vedtakene inn i testplanen (avsnitt 2, 3 og 7) og opprette PR for `planning/lars-testplan`.
- Etter håndteringen av PR #11: rette `epics.md` og `sprint-plan.md`, som fortsatt omtaler testmengden for NFR-6 som forslag.
