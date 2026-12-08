# 2026-12-07 — Review av Story 4.3 (ubetrodd innhold og prompt injection)

- **Deltakere:** Elias Wahlquist Sønsteng
- **KI-verktøy:** Claude Code (Claude Sonnet 5.5)
- **Kontrollert av:** Elias Wahlquist Sønsteng (godkjent 2026-12-07)

## Oppgave

Uavhengig code review og ferdigstilling av Story 4.3, med push og PR mot `feat/4-2-tidsgrense-retry`.

## Prompt (ordrett)

> Gjør en uavhengig code review og ferdigstilling av Story 4.3 på branchen `feat/4-3-prompt-injection-herding` mot base-branchen `feat/4-2-tidsgrense-retry`.
>
> Regler for økten:
> - Ikke bruk parallelle underagenter.
> - Ikke gjør endringer på `main`, ingen destruktive Git-kommandoer og ingen betalte API-kall (`ANTHROPIC_API_KEY`).
>
> Oppgaver:
> 1. Les `spec-4-3-robusthet-mot-ubetrodd-innhold-og-prompt-injection.md` og gå gjennom hele diffen (`git diff feat/4-2-tidsgrense-retry..HEAD`).
> 2. Kjør `npm test`, typecheck og build, og kontroller at testene reelt dekker prompt injection, ubetrodd innhold, HTML-sanitering og grensetilfeller uten å bryte kontrakter fra 4.1/4.2.
> 3. Dersom du finner kritiske feil eller mangler som bryter spec/DoD: rett dem med TDD, verifiser grønne tester/build, og oppdater nødvendig KI-logg/sesjonslogg.
> 4. Push `feat/4-3-prompt-injection-herding` til origin og opprett PR mot `feat/4-2-tidsgrense-retry` (med mindre et funn krever en arkitektur- eller menneskelig beslutning først).
> 5. Avslutt med en kort oppsummering av review-funn, eventuelle rettelser og PR-lenke/status.

## Hva KI leverte

Review uten kodeendringer. Resultatene er ført i specen (avsnittet «Review») og `deferred-work.md`, med sesjonslogg og PR #37.

## Hva vi endret og hvorfor

Utkastet ble godkjent uten endringer. Reviewen førte ikke til kodeendringer.

## Testing

- `npm run typecheck`, `npm test` (591 av 591) og `npm run build`: ok.
- Mutasjonstest i en kopi: 8 av 9 brudd i serverkoden fanget; `innerHTML` i `client/` fanget.
- Prøvemerge med Story 4.4 i en kopi: konflikt bare i `issues.md`; typesjekk ok, 786 av 786.
- Målt behandling av store råsvar og uttrekk av store `.docx`-filer.
- Ikke kjørt mot ekte språkmodell, og testdokumentet er ikke åpnet i Word.

## Kontroll og avvik

To mindre testsvakheter, ikke rettet. Grense for utpakket dokumentstørrelse er ikke løst og trenger en beslutning.
