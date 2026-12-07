# UTKAST — ikke kontrollert. Flyttes til docs/ki-logg/ først når et gruppemedlem har godkjent det.

# 2026-12-07 — Ferdigstilling, review og integrasjon

- **Deltakere:** Elias Wahlquist Sønsteng
- **KI-verktøy:** Claude Code (Claude Sonnet 5.5), én tråd uten underagenter
- **Kontrollert av:**

## Oppgave

Rette review-funn på egne PR-er, gi teknisk review av Lars' PR-er, prøveintegrere før innlevering og merge godkjente PR-er.

## Prompter

**Prompt 1 (ordrett):**

````text
Jeg ønsker at du arbeider mest mulig selvstendig med ferdigstilling, review og integrasjon av Sambandet v1 frem mot innlevering.

1. Orientering
Les CLAUDE.md, AGENTS.md og relevante styringsdokumenter, story-spesifikasjoner og logger. Gjennomfør `git fetch` og kontroller faktisk status på GitHub (`gh pr list`, `gh pr view`, egne brancher, PR-er, reviews, CI og avhengigheter). Bruk faktisk GitHub-status som fasit dersom PR-numre eller tilstand avviker fra oversikten under.
Ikke bruk unødvendig tid på ny planlegging eller undersøkelser som allerede er gjennomført.

2. Prioriterte oppgaver
Review og integrasjon
- Gjennomgå Lars sine PR-er #18, #20 og #33 (og eventuelt #17 dersom åpen), hvor jeg er forespurt som reviewer.
- Gjennomgå øvrige review-klare PR-er der min kompetanse eller godkjenning kan bidra til fremdrift.
- Prioriter PR-er som blokkerer andre stories eller Sebastians klientimplementasjon.
- Gjennomfør nødvendige BMAD-reviews og tester. Klargjør konkrete anbefalinger for menneskelig godkjenning.
- Merge PR-er som allerede har nødvendige menneskelige godkjenninger, grønn CI og oppfyller Definition of Done. Jeg gir fullmakt til dette innenfor prosjektets arbeidsregler.
- Oppdater avhengige brancher og PR-baser etter merge der dette er nødvendig og innenfor mitt ansvarsområde.

Ferdigstill egne PR-er
Lars har publisert review-funn på #16, #32, #34 og #35. Les kommentarene og gjennomfør nødvendige rettelser.
- #16: Løs dokumentasjonskonflikten.
- #32: Løs merge-konflikt, base og gjenværende dokumentasjonskrav.
- #34: Avklar motstriden mellom AD-8 og epics.md. Forbered eventuell bmad-correct-course.
- #35: Rett ustabil Windows-test, ferdigstill KI-loggen, tilpass fasitinnleseren og håndter arkitekturavviket.
Lars har besluttet at eval-fasit v0.3 skal beholdes uendret. En fungerende prototype og patch er publisert på #35. Prototypen leste alle 91 aktiviteter uten feil, med 190 av 190 beståtte eval-tester. Gjenbruk løsningen der den er teknisk forsvarlig, og bevar fasitens faglige innhold og filhasher.

Ferdigstill Epic 4
- Ferdigstill gjenværende arbeid i Story 4.1–4.4 (inkludert oppfølging av PR-en for Story 4.3 på `feat/4-3-prompt-injection-herding`).
- Klargjør modelltesting og evalueringsverktøyet (uten live betalte API-kall).
- Fjern tekniske blokkeringer for Sebastians klientflyt 3.3b–3.8.
- Gjennomfør lokale prøveintegrasjoner og nødvendige tester.
Siste rapporterte prøveintegrasjon fra Lars har grønn typecheck og build, med 2169 av 2170 beståtte tester. Den ene feilende testen er knyttet til #35. Gjenbruk eksisterende resultater fremfor å gjenta arbeid.

3. Fullmakt og arbeidsform
Du har fullmakt til å implementere, rette feil, teste, gjennomføre KI-assistert review, løse konflikter, oppdatere KI-logg, committe og pushe på mine brancher, opprette PR-er, oppdatere PR-status, publisere tekniske kommentarer og merge allerede godkjente PR-er som oppfyller prosjektets krav.
Følg BMAD, TDD, Definition of Done og prosjektets arbeidsregler:
- Ikke push eller commit direkte på `main`, og ikke bruk destruktive Git-kommandoer (`reset --hard`, `push --force`).
- Ikke simuler menneskelig godkjenning, overskriv andres aktive brancher eller gjennomfør betalte modellkjøringer (`ANTHROPIC_API_KEY`) uten tillatelse.
- Ikke endre vedtatte krav, arkitektur, testmetodikk eller faglig eval-fasit uten nødvendig godkjenning.
- Kvoteøkonomi: Unngå tunge parallelle underagenter. Stopp kontrollert og lag overlevering dersom kontekstvinduet passerer 75 %.
- Ikke stopp for rutinemessige tekniske avklaringer. Dersom noe krever menneskelig beslutning, dokumenter det og fortsett med uavhengige oppgaver.

4. Fremdrift og kontinuitet
Arbeid sammenhengende så lenge det finnes nyttig arbeid innenfor mandatet og tilgjengelig KI-kapasitet (opp til 75 % kontekst).
Prioriter:
1. Fjerne blokkeringer for andre gruppemedlemmer.
2. Reviewe og merge ferdige PR-er.
3. Ferdigstille egne stories og review-rettelser.
4. Integrasjon og etterprøving.
5. Nødvendig dokumentasjon.

Gjennomfør `git fetch` ved naturlige overganger. Unngå dobbeltarbeid, kosmetiske forbedringer og unødvendige rapporter.
Hold KI-logg, sesjonslogg og gjenopptakelsesgrunnlag oppdatert. Ved context compaction eller nærmet kontekst-/forbruksgrense skal arbeidet kunne fortsette fra siste stoppunkt.
Avslutt med én kort rapport over gjennomført arbeid, mergede og oppdaterte PR-er, tester, gjenværende blokkeringer, nødvendige menneskelige beslutninger og eventuelle avvik.

Ikke stopp etter første oppgave eller orienteringen. Gå direkte videre til konkret arbeid.
Start nå.
````

**Prompt 2 (ordrett):**

````text
Vis meg en kort oppsummering (maks 3 linjer per PR) av review-funnene, teststatus og eventuelle forbehold for #18, #20 og #33 før jeg godkjenner merge.
````

**Prompt 3 (ordrett):**

````text
Jeg har nå godkjent #18, #20 og #33 på GitHub. Gjør følgende som avslutning på denne tråden før konteksten passerer 75 %:

1. Merge #18 og #33 (i den rekkefølgen) dersom CI fortsatt er grønn. Ikke rør Lars sin branch for #20.
2. Kontroller lokal `git status` slik at de to nye `sprint-change-proposal-*.md`-filene ikke blir liggende uavklart på `feat/4-3-prompt-injection-herding` (legg dem på riktig branch/PR eller dokumenter hvor de hører hjemme).
3. Vis meg KI-loggutkastet for denne økten her i chatten for godkjenning (ikke lagre i `docs/ki-logg/` før jeg godkjenner), og gi en kort sluttstatus for overlevering til neste tråd.
````

## Hva KI leverte

- Rettelser og synkronisering på #16, #32, #34, #35 og #37.
- Innleser for fasit v0.3 (8 tester) og commit og terskler i eval-rapporten.
- To correct course-forslag, ikke vedtatt.
- Tekniske kommentarer, ikke godkjenninger, på #16, #17, #18, #20, #23, #29, #32, #33, #34 og #35.
- En lokal prøveintegrasjon.
- Merge av #18 og #33 etter Elias' godkjenning på GitHub.

## Hva vi endret og hvorfor

Innleseren bygger på Lars' patch, med vern mot at uventede typer kaster, fordi Lars har besluttet at fasiten beholdes uendret. Rapporten viser commit og terskler fordi Lars ba om det før kjøringene til SM-3. Ingen krav, AD-er eller fasitverdier er endret.

## Testing

- Lokalt: #32 517/517, #34 562/562, #35 768/768, #37 591/591.
- Prøveintegrasjon: typecheck og build ok, `npm test` 2147/2147, uten #22 og #23 og før den siste rapportendringen i #35.
- CI grønn på #35 og #37 ved siste kontroll, og på #18 og #33 før merge.
- Ikke testet mot ekte modell, i nettleser, på Windows eller med de ekte fasitfilene.

## Kontroll og avvik

- Reviewene er gjort i én tråd, ikke med `bmad-code-review`.
- KI-loggtilleggene for 4.4 er lagret i `docs/ki-logg/` før kontroll, merket «Ikke kontrollert ennå»; reglene sier at de skulle vært godkjent først.
- Sebastian ble varslet med `@` i en kommentar på #34.
