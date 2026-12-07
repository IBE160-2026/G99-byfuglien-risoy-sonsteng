# Testplan – beslutninger om NFR-6

## 2026-12-02 kl. 08:08 — Lars Tellef Risøy

### Oppgave
Gå gjennom beslutningsgrunnlaget for testplan og evalueringsmetodikk før møtet med Elias, og dokumentere Lars' beslutninger om testmengde og målemetode for NFR-6.

### Plan
- Kontroll av [beslutningsgrunnlaget](../../docs/testplan/beslutningsgrunnlag-2026-12-02.md) mot testplanen og Story 3.1 og 4.4 i `epics.md`, og beslutningspunkter med anbefaling.
- Føre beslutningene inn i testplanen og beslutningsgrunnlaget. Øvrige punkter avventes.

### Resultat
- **Besluttet av Lars (spørsmål 1):** 300 aktiviteter fordelt på 2025–2027, ca. 150 i 2026, som bevisst valgt belastningsscenario. En tropp kan ha flere enn 150 aktiviteter i året. Den udokumenterte antakelsen om 80–150 er fjernet.
- **Besluttet av Lars (spørsmål 2):** fem navigasjonstyper × tre målinger × Edge og Chrome = 30 målinger, alle under 1 s, med dokumentert testmiljø og konkrete navigasjonstyper.
- `docs/testplan/testplan.md` v1.1: avsnitt 3 oppdatert, nye avsnitt 3.1 og 3.2. Belastningstilfellene fra anbefalingen er tatt med. Startkommandoen er skrevet for PowerShell.
- `docs/testplan/beslutningsgrunnlag-2026-12-02.md` v2.2: spørsmål 1 og 2 merket besluttet.
- Begge filene er ukommittert. Ingen tester eller målinger er kjørt.
- Funn i grunnlaget som ikke er rettet: filnavnmønsteret i fasiteksempelet, og at duplikater ikke er med i «forslag brukeren må avvise».

### Åpne punkter
- Spørsmål 3–14 i beslutningsgrunnlaget avklares med Elias og gruppen.
- Filnavnmønsteret i fasiteksempelet rettes før fasitformatet avtales og testdokumentene navngis.
- Avklare om duplikater skal regnes med i «forslag brukeren må avvise».
- Avgjøre hvem som lager ytelsestestdataene for NFR-6.
- Etter merge av PR #11: oppdatere `epics.md` (tabellen over åpne punkter, punkt 4).

#### Tillegg kl. 08:11 – godkjenning, commit og push
- Lars bekreftet at samtlige belastningstilfeller beholdes, og godkjente commit og push.
- Testplanfilene er committet i d2de0c1 og pushet på `planning/lars-testplan`.
- Oppdateringen av `epics.md` avventer håndteringen av PR #11. Behovet følges opp i `issues.md`.
- Øvrige beslutningspunkter avventer møtet med Elias.
