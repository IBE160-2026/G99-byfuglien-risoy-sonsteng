# Review av PR #15 – Testgrunnlag til Story 3.1
- **PR:** #15 `planning/lars-testdata` → `main`, head `620f99e`, CI grønn (Node 24 og 26), mergebar uten konflikt
- **Reviewer:** Elias Wahlquist Sønsteng, med Claude Code (fersk kontekst, ikke involvert i å lage testgrunnlaget)
- **Dato:** 2026-12-03
- **Grunnlag:** PR-beskrivelsen, `testdata/README.md`, KI-loggen `docs/ki-logg/2026-12-03-klargjoring-testgrunnlag.md`, Story 3.1 i `epics.md`, `AGENTS.md` (C-1), selve filene

## Hva jeg kontrollerte selv

| Kontroll | Resultat |
|---|---|
| Seks filer, alle med `_FIKTIV` i filnavnet | Ja |
| AC 3.1: 3–4 SM-3-dokumenter, minst én .docx og én tekstbasert PDF | Ja: 2 .docx (TEST-01, TEST-03), 2 PDF (TEST-02, TEST-04) |
| AC 3.1: skannet PDF uten tekstlag | Ja: TEKNISK-01 gir 0 tegn med unpdf |
| AC 3.1: dokument uten aktiviteter | Ja: TEKNISK-02 |
| AC 3.1: dekningsmatrise i `testdata/README.md` | Ja, alle 15 kanttilfeller + tomt svar, med skille mellom dokumentdekning, demo-svar og testet |
| Merking i PDF-ene | «FIKTIV» på hver side i uttrekket: TEST-02 4/4, TEST-04 5/5 |
| Merking i .docx | Bare i topptekst (`header*.xml`), 0 forekomster i brødteksten. Topptekst referert i alle seksjoner |
| Metadata .docx | `creator`/`lastModifiedBy` tomme, ingen `rsid`, ingen kommentarer; `customXml` er bare Words tomme kildeliste |
| Metadata PDF | Ingen forfatter; Producer = Microsoft / MuPDF |
| Manuelle linjeskift (`<w:br/>`) | TEST-01: 34, TEST-03: 3 – stemmer med README |
| KI-logg | Følger malen, prompter gjengitt, kontrollert av Lars, beskriver bare kjørte tester |

## Funn

### Beslutning (Story 3.1-eier, Elias) – avgjort 2026-12-03

**B1. Fiktiv-merking bare i topptekst i .docx – oppfyller det «i selve teksten»?**
AC i Story 3.1 og `AGENTS.md` (C-1: «merket `FIKTIV` i filnavn og tekst») sier tekst. Lars' merkestandard legger merket kun i gjennomgående topptekst, som `mammoth` ikke leser. Formålet med C-1 (tydelig fiktivt, ikke fra Forsvaret) er oppfylt visuelt på hver side, og merket står i filnavnet. Etter `AGENTS.md` › Motsetninger mellom artefakter skal dette ikke velges stille.
*Beslutning:* topptekst godtas som presisering, kombinert med separat merkekontroll i manifesttesten. Presiseringen føres i specen og KI-loggen for Story 3.1 når PR #8 oppdateres.
*Bakgrunn:* godta topptekst som en **presisering** av AC (story-eier avgjør; føres i Story 3.1-specen og `.memlog.md`), med den separate merkekontrollen Lars foreslår (README avsnitt 2) implementert i manifesttesten i PR #8. Begrunnelse: realismen i SM-3-dokumentene er et reelt hensyn, og kontrollen blir strengere enn i dag. Alternativet (merkelinje i brødteksten) endrer dokumenter Lars har godkjent og hashene.

### Mergeblokkerende

Ingen (B1 er avgjort). PR-en endrer ingen kode eller tester, og `main` forblir grønn fordi manifesttesten ennå bare finnes på `feat/3-1-demo-modus`.

### Anbefalt (kan gjøres etter merge)

- **A1. Merge-rekkefølge:** merge #15 før #8. Når #8 synkes mot `main`, blir manifesttesten rød til TEST-01–04 og TEKNISK-02 er ført i manifestet, TEKNISK-01 i `UNNTAK`, og merkekontrollen er avklart. Dette er arbeid i PR #8, ikke i #15.
- **A2. Linjeskift i .docx avklares før hashene låses** (README avsnitt 2, punkt 1). En retting i uttrekket (f.eks. `convertToHtml`/`<w:br/>` → `\n`) endrer teksten og dermed hasher og kildeankre (AD-11). Hører hjemme i PR #8.
- **A3. Avvik A (årsskiftet):** TEST-02 har 28.12.2026–08.01.2027, AC sier 30.12.2026–02.01.2027. Jeg er enig med Lars i at AC bør presiseres via `bmad-correct-course` («en aktivitet over årsskiftet slik dokumentet angir den»), siden kildeutdraget ellers ikke stemmer.
- **A4. Statuskolonnene i dekningsmatrisen** («Ikke laget», «Nei») blir utdatert når demo-svarene kommer. Den som lager demo-svarene (PR #8) bør oppdatere kolonnene i samme PR.

### Kan utsettes

- **U1. Avvik B (TEST-04, 02.–01.06.2027 i eval-fasiten):** avklares med Lars når fasitformatet låses (Story 4.4). Faglig begrunnet; berører ikke denne PR-en.
- **U2. Eval-fasitens format, granularitet og matching:** Lars eier; ikke del av #15.

## Konklusjon

**Approve.** Ingen endringer kreves i PR-en. PR #15 bør merges før PR #8 (se A1).
