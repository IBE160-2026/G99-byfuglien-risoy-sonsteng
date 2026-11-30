# Felles brief for story-subagents (Sambandet, BMAD v6 Steg 3)

Du skriver stories for ÉN epic i BMAD-workflowen `bmad-create-epics-and-stories` (Steg 3) for studentprosjektet «Sambandet» (IBE160). Du skal IKKE implementere kode, og du skal IKKE endre noen filer i repoet. Du skriver bare én Markdown-fil til stien du får oppgitt.

## Les først (repo: /Users/eliassonsteng/G99-byfuglien-risoy-sonsteng, branch epics/elias-epics-stories)

1. `_bmad-output/planning-artifacts/epics.md` – kravinventar (FR, NFR, AR, UX-DR), FR Coverage Map, Epic List og planlagt story-oversikt. DETTE ER STYRENDE.
2. Relevante deler av:
   - PRD: `_bmad-output/planning-artifacts/prds/prd-G99-byfuglien-risoy-sonsteng-2026-10-19/prd.md` (§4 testbare konsekvenser, §2.3 edge cases)
   - Arkitektur: `_bmad-output/planning-artifacts/architecture/architecture-G99-byfuglien-risoy-sonsteng-2026-11-22/ARCHITECTURE-SPINE.md`
   - UX: `_bmad-output/planning-artifacts/ux-designs/ux-G99-byfuglien-risoy-sonsteng-2026-11-02/EXPERIENCE.md` og `DESIGN.md`
   - Les gjerne `.claude/skills/bmad-create-epics-and-stories/steps/step-03-create-stories.md` for BMAD-reglene.

## Format (følg nøyaktig, på norsk bokmål)

```
## Epic {N}: {tittel fra Epic List}

{epic-mål, 1–3 setninger, kan kopieres fra Epic List}

### Story {N}.{M}: {tittel fra story-oversikten}

As a troppssjef,            <- behold engelske nøkkelord As a / I want / So that
I want {evne},
So that {verdi}.

**Krav:** FR-x, NFR-y, AR-z, UX-DRn   <- sporbarhet, bare ID-er som faktisk dekkes
**Avhenger av:** Story N.M, ...        <- bare TIDLIGERE stories (eller «Ingen»)

**Acceptance Criteria:**

**Given** ...
**When** ...
**Then** ...
**And** ...

(flere AC-blokker, adskilt med blank linje)

**Tekniske notater:** korte punkter med filer/moduler, AD-referanser og hvilke automatiske tester som skal finnes (Vitest, uten API-nøkkel).
```

For Story 1.1 og andre stories uten sluttbruker kan «As a» være «As a utvikler i gruppen» eller «As a sensor», men hold det til et minimum.

## Regler

- Akseptansekriteriene skal være konkrete og testbare (Given/When/Then), dekke normal bruk, grenseverdier, ugyldig input og feilscenarioer. Bruk PRD-ens testbare konsekvenser og testeksempler (f.eks. ISO-uker 29.12.2025 = uke 1 (2026), 31.12.2026 og 02.01.2027 = uke 53 (2026); aktivitet 30.12.2026–02.01.2027).
- Bruk eksakte tekster fra UX Voice and Tone der de finnes (vedtatt ordlyd). Ikke finn på ny produktfunksjonalitet.
- Ingen fremoverhenvisninger: en story kan bare bygge på tidligere stories (i egen eller tidligere epics). Skriv ikke «virker når Story X.Y er ferdig» for en senere story.
- Lag bare de datastrukturer/moduler storyen trenger (ingen «lag alt i shared/ på forhånd»).
- Hver story skal kunne fullføres av én dev-agent i én økt. Er en planlagt story åpenbart for stor, kan du dele den i to (N.Ma/N.Mb er IKKE lov – renummerer fortløpende og forklar det i «Merknader til hovedagenten»). Ikke slå sammen stories uten grunn.
- Scope er låst til PRD §8.1. Utenfor v1: ukevisning, dagsvisning med tidsluker, separat oppgavestyring, flerbruker/innlogging, OCR, dra-og-slipp, «godkjenn alle», angrefunksjon, duplikatkontroll, kategorifarger.
- Arkitekturreglene (AD-1–AD-17) er bindende. Bruk konstanter fra AD-12 (f.eks. MAX_NOTE_CHARS = 5 000) og feilkoder fra Consistency Conventions.
- ÅPNE PUNKTER SOM DU IKKE SKAL AVGJØRE (skriv dem som avhengighet/merknad der relevant): (a) konkret modell (`ANTHROPIC_MODEL`) velges av gruppen etter `npm run eval`; (b) UX Finalize og Sebastians F4-teller (5 000 tegn) er ikke formelt ferdig – bruk AD-12-verdien, men merk at UX-ordlyd kan justeres; (c) testplan med testmengder (OQ-9/OQ-10) har ingen eier – ytelses- og brukertestmengder refererer til testplanen; (d) demo-modus-ordlyden er [FORELØPIG]; (e) arkitekturen venter gruppevedtak.
- Skriv bare din egen epic. Ikke skriv kravinventar eller andre epics.

## Leveranse

Skriv filen til stien du får, og avslutt med en seksjon:

```
<!-- MERKNADER TIL HOVEDAGENTEN (fjernes ved sammenstilling) -->
- avvik fra planlagt story-oversikt, og hvorfor
- krav/UX-DR fra din epic-liste som du IKKE fikk dekket
- uklarheter eller motstrid du fant i PRD/UX/arkitektur
```

Svar til slutt kort (maks 10 linjer) med antall stories og eventuelle merknader.
