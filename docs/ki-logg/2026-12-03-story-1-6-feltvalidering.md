# 2026-12-03 — Story 1.6: feltvalidering, feiloppsummering og merknadsgrense

- **Deltakere:** Lars Tellef Risøy
- **KI-verktøy:** Claude Code (Claude Sonnet 5.5) med `bmad-build`, én implementeringsagent og tre reviewunderagenter
- **Kontrollert av:** Lars Tellef Risøy, 2026-12-03, med presiseringene i det daterte tillegget nederst. Teksten over tillegget var ikke kontrollert da den ble skrevet.

## Oppgave

Implementere Story 1.6 etter den godkjente spesifikasjonen, oppå Story 1.5, med test først og review i tre lag. Ingen push eller merge uten klarsignal.

## Prompt (ordrett)

Prompt 1 er Lars sin. Prompt 2–6 sendte hovedøkten til underagenter. Faste instruksjonsfiler som promptene viser til, ligger i `.claude/skills/bmad-build/`.

### Prompt 1 (2026-12-03 13:03 UTC) – Fra Lars

````text
/bmad-build

Implementer Story 1.6 etter den godkjente spesifikasjonen `spec-1-6-feltvalidering-feiloppsummering-og-merknadsgrense.md` (ready-for-dev).

- Gjennomfør ordinær oppstartskontroll.
- Les siste sesjonslogg og relevante åpne punkter.
- Kontroller at arbeidsområdet er riktig, og at branchen bygger på oppdatert Story 1.5.
- Fortsett fra godkjent spesifikasjon uten å gjenta spesifikasjonsfasen.
- Følg G4 om TDD og gjennomfør nødvendige reviewlag.
- Bruk underagenter der det gir reell kvalitets- eller fremdriftsgevinst.
- Korriger avgrensede funn selvstendig.
- Behold den utvidede tekniske selvstendigheten fra tidligere arbeidsøkter.

Ferdigstill implementeringen, gjennomfør verifikasjon og klargjør KI-loggen for godkjenning.

Ikke push eller merge før jeg gir klarsignal.
````

### Prompt 2 (2026-12-03 13:04 UTC) – Fra hovedøkten til underagent: Implement story 1.6

````text
Read C:\IBE160 - Programmering med KI\worktrees\1-6-feltvalidering\_bmad-output\implementation-artifacts\spec-1-6-feltvalidering-feiloppsummering-og-merknadsgrense.md fully and implement it — the spec is the sole source of truth. Load every file listed in its frontmatter `context:` before you start.

When done, report what you changed, how you verified it, and anything left incomplete or risky.
````

### Prompt 3 (2026-12-03 13:35 UTC) – Fra hovedøkten til underagent: Blind Hunter review of 1.6

````text
Conduct a review of CONTENT.
Look for what's missing, not only what's wrong.
Compute your finding floor N from the diff file's size: N = min(floor(sqrt(kB) + 1), 10), where kB is the file's size in kilobytes. State the arithmetic in one line, then find at least N issues to fix or improve.
Output a Markdown list of findings only — no severity, priority, or ranking.
If the content is empty, stop and say so.
If you have zero findings, re-check and keep thinking; do not stop with an empty list.

CONTENT: the unified diff at `C:\Users\LARSTE~1\AppData\Local\Temp\claude\b8f7d7fe61e42241\63c331e5-345b-4125-9df5-406ddf5e460a\scratchpad\s16\review.diff`. Read that file — it is the content under review.

Do not invoke any skill, and do not spawn subagents of your own — you are the reviewer. Return your findings as text in your final message; do not route them through any findings-reporting tool the host may offer.
````

### Prompt 4 (2026-12-03 13:35 UTC) – Fra hovedøkten til underagent: Edge Case Hunter review of 1.6

````text
Read `C:\IBE160 - Programmering med KI\worktrees\1-6-feltvalidering\_bmad\render\bmad-build\1-6-feltvalidering-0aff7b61b053\7fde7f8e92ef73796090/review-prompts/edge-case-hunter.md` completely and follow it as your review instructions.

claims_file (leave unread until your instructions call for it): C:\IBE160 - Programmering med KI\worktrees\1-6-feltvalidering\_bmad-output\implementation-artifacts\spec-1-6-feltvalidering-feiloppsummering-og-merknadsgrense.md

Review content: the unified diff at `C:\Users\LARSTE~1\AppData\Local\Temp\claude\b8f7d7fe61e42241\63c331e5-345b-4125-9df5-406ddf5e460a\scratchpad\s16\review.diff`. Read that file — it is the content under review.

Do not invoke any skill, and do not spawn subagents of your own — you are the reviewer. If the instruction file is unreadable, report that exact failure and stop. Return your findings as text in your final message; do not route them through any findings-reporting tool the host may offer.
````

### Prompt 5 (2026-12-03 13:35 UTC) – Fra hovedøkten til underagent: Verification gap review of 1.6

````text
Read `C:\IBE160 - Programmering med KI\worktrees\1-6-feltvalidering\_bmad\render\bmad-build\1-6-feltvalidering-0aff7b61b053\7fde7f8e92ef73796090/review-prompts/verification-gap.md` completely and follow it as your review instructions.

Review content: the unified diff at `C:\Users\LARSTE~1\AppData\Local\Temp\claude\b8f7d7fe61e42241\63c331e5-345b-4125-9df5-406ddf5e460a\scratchpad\s16\review.diff`. Read that file — it is the content under review.

Do not invoke any skill, and do not spawn subagents of your own — you are the reviewer. If the instruction file is unreadable, report that exact failure and stop. Return your findings as text in your final message; do not route them through any findings-reporting tool the host may offer.
````

### Prompt 6 (2026-12-03 13:38 UTC) – Fra hovedøkten til underagent: Fix review findings in Story 1.6

````text
Review of your implementation found problems. Fix each one below with the smallest change that does the job.

Run only the tests that cover the files you edit — nothing wider. Full verification runs on my side after you return. Reply with what you changed.

- client/src/aktivitet/NyAktivitetModal.tsx — Esc on «Lagre», then Enter held on «Fortsett redigeringen»: focus returns to «Lagre» and the key repeat saves (reproduced in Edge) — a held Enter must not use «Lagre»/«Lagre likevel»; add a test that fails first.
- client/src/aktivitet/felter/Feltramme.tsx — pressing the field's own label, counter or message (reproduced in Edge) moves focus out of the control, so the field counts as left, shows «Må rettes» and closes an open date picker although the user stays in the field — a mouse press on a non-interactive part of the field group must not move focus, while clicking the label still focuses the control and controls, picker buttons and links work as before; note that the dialog around the group has tabindex; add tests that fail first.
- tests/client/NyAktivitetModal.test.tsx and tests/client/aktivitetsfelter.test.tsx — no test pins that deferred work waits past mouseup until the click is handled — assert immediately after fireEvent.mouseUp, before any timeout, that the message is still absent, the summary still present and the picker still open.
- tests/client/aktivitetsfelter.test.tsx (or a small test file for the hook) — the release signals «change» on a select, pointercancel, contextmenu and dragend are untested, as is that «change» on a text input does NOT release, and unmounting with a queued task — add those cases.
- tests/client/aktivitetsfelter.test.tsx — «datofeltet er ikke forlatt mellom tekst, datovelgerknapp og velger» clicks «Neste måned» as a fallback if the day button is missing — require the day button and assert that choosing it had effect.
````

## Hva KI leverte

- Feltmeldinger når et felt forlates, egen årsak for bare mellomrom, tegnteller på merknader (`shared/valider.ts`, `client/src/aktivitet/felter/`, `feltvisning.ts`).
- Feiloppsummering med lenker i skjemarekkefølge (`Feiloppsummering.tsx`/`.css`).
- «Forkaste endringene?» i samme modal, med egen tekst etter ukjent lagringsutfall (`NyAktivitetModal.tsx`, `Modal.tsx`).
- `client/src/felles/useEtterMuseslipp.ts` (utenfor oppgavelisten): oppdateringer som flytter innholdet venter til museklikket er ferdig.
- Nye og utvidede tester, status i `README.md`, spesifikasjon, `deferred-work.md` og sprintstatus (`review`).
- Lokale commits på `feat/1-6-feltvalidering`: `45d72ea` (storyen), deretter logg- og statuscommits. Ikke pushet eller merget da oppføringen ble skrevet.

## Hva vi endret og hvorfor

Etter review i tre lag:

- En holdt Enter på «Fortsett redigeringen» kunne lagre aktiviteten uten bevisst trykk. «Lagre»/«Lagre likevel» reagerer nå ikke på tastegjentakelse.
- Museklikk på eget felts etikett, melding eller teller talte som at feltet ble forlatt og lukket datovelgeren. Trykket flytter ikke lenger fokus ut av feltet. Følgen er at meldings- og tellertekst ikke kan markeres med mus.
- Tester skjerpet: at oppdateringer venter forbi museslippet, de øvrige slippsignalene, og en datovelgertest med et reserveklikk.
- Utsatt: utfall som avklares bak «Forkaste endringene?» blir kanskje ikke lest opp (prøves i Narrator); omlasting eller lukket fane spør ikke.
- Forkastet med begrunnelse i spesifikasjonens «Review Triage Log»: blant annet linjeskift i merknader ved holdt Enter (gjenskapt, vurdert som lav), modifikatortast midt i et museklikk, lenker uten reelt `href`-mål.

Gruppen har ikke gjort egne endringer i koden.

## Testing

- `npm test`: 742 tester grønne i 26 filer (utgangspunkt 620). `npm run typecheck` og `npm run build` uten feil. Kjørt av hovedøkten etter rettelsene.
- Test først: underagenten rapporterte at testene ble sett feile før implementering; ikke kontrollert av hovedøkten. Noen testkall ble justert til endelig signatur underveis, og testene for slippsignalene (etter review) låser atferd som allerede fantes.
- `tests/client/NyAktivitetModal.test.tsx` kjørt 10 ganger uten feil. Underagenten så under rettingen én gang to tester med to GET-kall der ett var ventet; ikke gjenskapt. Årsaken er ikke fastslått, og det står som åpent punkt.
- Hodeløs Edge, bygd app i demo-modus med fiktive data: underagenten prøvde klikk, fokus og Tab i bekreftelsen. Hovedøkten gjenskapte holdt Enter-lagring og etikettklikk før rettelsen og kontrollerte at de var borte etterpå.
- Ikke testet: kategorilistens egen liste med mus, Chrome, Windows Narrator, gråtoner og synlig fokus. De manuelle kontrollene i spesifikasjonen er ikke gjort. CI er ikke kjørt (ikke pushet).

## Kontroll og avvik (valgfri)

- Kontrollert av KI: oppgavene og I/O-matrisen mot diff og tester, og tre uavhengige reviewlag. Triagen er gjort i samme økt som styrte implementeringen; `bmad-code-review` i fersk økt gjenstår.
- De fire avvikene fra `epics.md`/UX i spesifikasjonen ble godkjent av Lars før implementering og gjenstår for `bmad-correct-course`.
- 1.6 bygger på umergede 1.5 og 1.3 (godkjent stabling) og merges etter dem.
- Ny [FORELØPIG] mikrotekst venter på Sebastian.
- Lars godkjente 3.12 rapportert implementering og rettelser og aksepterte de tekniske valgene og de mindre avviste funnene (se tillegget). `bmad-code-review`, PR-review fra et annet medlem og de manuelle kontrollene gjenstår.

## Tillegg: godkjenning av implementeringen (ordrett)

````text
Jeg godkjenner den rapporterte implementeringen og de gjennomførte rettelsene for Story 1.6.

Jeg aksepterer de dokumenterte tekniske valgene og de mindre avviste reviewfunnene.

Behold den observerte ustabiliteten i testene som et åpent punkt uten å konkludere om årsaken.

Kontroller at status i spesifikasjonen og sprintstatus er i samsvar med gjeldende BMAD-workflow og faktisk godkjenningsstatus.

Presenter den fullstendige KI-loggen med alle seks prompter ordrett før endelig godkjenning.

Deretter ønsker jeg å pushe Story 1.6 og opprette en stablet PR mot Story 1.5. Videre prioriteres spesifikasjon og implementering av Story 1.4.

Ikke gjenta allerede gjennomførte kontroller uten konkret grunn.

Behold den utvidede tekniske selvstendigheten.
````

## Tillegg 2026-12-03: senere hendelser og godkjenning

Tillegget er skrevet etter oppføringen over, som står uendret bortsett fra linjen «Kontrollert av».

- `bmad-code-review` ble senere gjennomført i en fersk økt av en KI-agent med fire reviewlag: sju rettelser, tre utsatte funn, resten avvist. Se [KI-loggen for den økten](2026-12-03-parallell-videreforing.md) og «Review Findings» i spesifikasjonen.
- Den observerte ustabiliteten (to GET-kall der ett var ventet) ble i den økten forklart og rettet: et skrivekall en test aldri besvarte, nådde klientfristen mens en senere test kjørte. Vist med en midlertidig probe; rettet i `tests/client/fakeApi.ts` (`ab8b2cb`).
- En annen test («henting feiler (nettverksbrudd)») feilet én gang under belastning. Den er ikke forklart og står som åpent punkt.
- Alle kontroller i økten og reviewen er utført av KI-agenter, også prøvene i hodeløs Edge. De manuelle kontrollene av et menneske er ikke gjort, og PR-review fra et annet gruppemedlem gjenstår. Sprintstatus er `review`.

Lars' godkjenning av reviewtriagen (ordrett, 2026-12-03 15:26 UTC):

````text
Jeg godkjenner reviewtriagen for Story 1.6, inkludert rettelsene, de avviste funnene og den begrunnede utsettelsen av de tre funnene som krever manuell verifikasjon. De utsatte funnene skal vurderes på nytt dersom de bekreftes.
````

Lars' godkjenning av KI-loggene (ordrett, 2026-12-03 15:40 UTC):

````text
## 1. Godkjenninger

Jeg godkjenner begge KI-loggene med følgende presiseringer:

- Registrer min faktiske godkjenning av reviewtriagen for Story 1.6.
- Dokumenter at den opprinnelige ustabiliteten i modaltesten senere ble forklart og rettet.
- Behold den andre ustabile testen som et åpent punkt.
- Bevar skillet mellom agentutførte kontroller og menneskelige kontroller.
- Bevar det faktiske hendelsesforløpet og tidligere godkjenningsstatus. Før senere beslutninger som daterte tillegg.

Oppdater og lagre KI-loggene, spesifikasjonen, sesjonsloggen og issues.md i samsvar med disse beslutningene.
````
