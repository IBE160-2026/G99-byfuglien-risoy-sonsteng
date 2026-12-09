# Vedlegg til KI-logg 2026-12-04: prompter hovedøkten sendte til underagenter

Hentet maskinelt og ordrett fra øktens transkripsjon, uten kutt. Reviewlagene og implementeringsagentene sine egne rapporter gjengis ikke.

## 1. Ny underagent: Utkast spesifikasjon 2.2 og 2.3 (04.12 kl. 23.02)

````text
Du er en fork med ett avgrenset oppdrag: skriv spesifikasjonsutkast (status 'draft') for Story 2.2 og Story 2.3, etter .claude/skills/bmad-build/spec-template.md og samme form og knapphet som spec-2-1 (inkl. frozen-blokk, I/O-matrise, Code Map, oppgaver med TDD etter G4, automatiske mot manuelle kontroller, avvik, åpne spørsmål med anbefaling). Grunnlag: epics.md, EXPERIENCE.md, DESIGN.md, mockups, arkitekturspinen, spec-2-1 på feat/2-1-manedsvisning, klargjoring-epic-2.md. Godkjent grensesnitt: type ApneAktivitet = (id: string, utloser: HTMLElement) => void; App eier åpen aktivitet. Tidsfrist er viktig: lever 2.2 først, så raskt som mulig (mål ca. 6 minutter), deretter 2.3. Skriv KUN filene C:\Users\LARSTE~1\AppData\Local\Temp\claude\s\405168035923\scratchpad\specs\spec-2-2-utkast.md og spec-2-3-utkast.md. Ingen git-operasjoner som endrer noe, ingen kode, ingen commits, ikke spawn agenter, ikke spør brukeren. Rapporter kort: stier, åpne spørsmål med anbefaling, og avvik.
````

## 2. Ny underagent: Utkast spesifikasjon 2.4 til 2.6 (04.12 kl. 23.02)

````text
Du er en fork med ett avgrenset oppdrag: skriv spesifikasjonsutkast (status 'draft') for Story 2.4, deretter 2.5 og 2.6, etter .claude/skills/bmad-build/spec-template.md og samme form og knapphet som spec-2-1 (inkl. frozen-blokk, I/O-matrise, Code Map, oppgaver med TDD etter G4, automatiske mot manuelle kontroller, avvik, åpne spørsmål med anbefaling). Grunnlag: epics.md, EXPERIENCE.md, DESIGN.md, mockups, arkitekturspinen, klargjoring-epic-2.md på planning/epic-2-klargjoring, koden på feat/1-6-feltvalidering. Godkjent grensesnitt: type ApneAktivitet = (id: string, utloser: HTMLElement) => void; App eier åpen aktivitet og modaltilstand, én modal for F3–F5, eksisterende fokusmekanisme, retur til utløser eller dokumentert reservemål, aldri slettet element, stabile id-er som React-nøkler. Lagringsmeldinger etter Lars' beslutning 4.12: bekreftet feil «Lagringsforsøket mislyktes. Prøv igjen.», ukjent utfall «Aktiviteten kan være lagret. Kontroller planen før du prøver igjen.», advarselen om tidligere ukjent utfall beholdes ved senere bekreftet feil; serverens feltfeil flytter fokus til første feilfelt og beholder advarselen. Tidsfrist er viktig: lever 2.4 først (mål ca. 6 minutter), deretter 2.5 og 2.6. Skriv KUN filene C:\Users\LARSTE~1\AppData\Local\Temp\claude\s\405168035923\scratchpad\specs\spec-2-4-utkast.md, spec-2-5-utkast.md og spec-2-6-utkast.md. Ingen git-operasjoner som endrer noe, ingen kode, ingen commits, ikke spawn agenter, ikke spør brukeren. Rapporter kort: stier, åpne spørsmål med anbefaling, og avvik.
````

## 3. Ny underagent: Utkast spesifikasjon 3.9 og 3.10 (04.12 kl. 23.05)

````text
Du er en fork med ett avgrenset oppdrag: skriv spesifikasjonsutkast (status 'draft') for Story 3.9 og Story 3.10 etter .claude/skills/bmad-build/spec-template.md, knapt og i samme form som spec-3-7a (frozen-blokk, I/O-matrise der relevant, Code Map, oppgaver med TDD etter G4 der automatiserbart, automatiske mot manuelle kontroller, avvik, åpne spørsmål med anbefaling, avhengigheter og hva som kan gjøres før avhengighetene er merget). Grunnlag: epics.md, PRD, arkitekturspinen, EXPERIENCE.md, docs/testplan/testplan.md, sprintplanen, README.md, testdata/README.md. Tidsfrist er viktig: mål ca. 5 minutter, 3.9 først. Ikke lag eller endre faglig eval-fasit. Skriv KUN filene C:\Users\LARSTE~1\AppData\Local\Temp\claude\s\405168035923\scratchpad\specs\spec-3-9-utkast.md og spec-3-10-utkast.md. Ingen git-operasjoner som endrer noe, ingen kode, ingen commits, ikke spawn agenter, ikke spør brukeren. Rapporter kort: stier, åpne spørsmål med anbefaling, avvik og hva som kan gjøres i natt.
````

## 4. Ny underagent: Implementer Story 2.1 (04.12 kl. 23.17)

````text
Read C:\IBE160 - Programmering med KI\worktrees\2-1-manedsvisning\_bmad-output\implementation-artifacts\spec-2-1-zoome-til-manedsvisning-med-iso-uker.md fully and implement it — the spec is the sole source of truth. Load every file listed in its frontmatter `context:` before you start.

When done, report what you changed, how you verified it, and anything left incomplete or risky.

The project root ({project-root}) is the git worktree C:\IBE160 - Programmering med KI\worktrees\2-1-manedsvisning (branch feat/2-1-manedsvisning). Work only inside it; other worktrees of the same repository belong to other work. Do not commit or push.
````

## 5. Ny underagent: Implementer Story 3.7a (04.12 kl. 23.17)

````text
Read C:\IBE160-3-7a\_bmad-output\implementation-artifacts\spec-3-7a-atomisk-fullforing-pa-serveren.md fully and implement it — the spec is the sole source of truth. Load every file listed in its frontmatter `context:` before you start.

When done, report what you changed, how you verified it, and anything left incomplete or risky.

The project root ({project-root}) is the git worktree C:\IBE160-3-7a (branch feat/3-7a-atomisk-fullforing). Work only inside it; other worktrees of the same repository belong to other work. Do not commit or push.
````

## 6. Ny underagent: Implementer Story 1.4 (04.12 kl. 23.27)

````text
Read C:\IBE160 - Programmering med KI\worktrees\1-4-kategorifordeling\_bmad-output\implementation-artifacts\spec-1-4-kategorifordeling-og-tegnforklaring.md fully and implement it — the spec is the sole source of truth. Load every file listed in its frontmatter `context:` before you start.

When done, report what you changed, how you verified it, and anything left incomplete or risky.

The project root ({project-root}) is the git worktree C:\IBE160 - Programmering med KI\worktrees\1-4-kategorifordeling (branch feat/1-4-kategorifordeling). Work only inside it; other worktrees of the same repository belong to other work. Do not commit or push.
````

## 7. Ny underagent: Blind Hunter 3.7a (04.12 kl. 23.33)

````text
Conduct a review of CONTENT.
Look for what's missing, not only what's wrong.
Compute your finding floor N from the diff file's size: N = min(floor(sqrt(kB) + 1), 10), where kB is the file's size in kilobytes. State the arithmetic in one line, then find at least N issues to fix or improve.
Output a Markdown list of findings only — no severity, priority, or ranking.
If the content is empty, stop and say so.
If you have zero findings, re-check and keep thinking; do not stop with an empty list.

CONTENT: the unified diff at `C:\Users\LARSTE~1\AppData\Local\Temp\claude\s\405168035923\scratchpad\diff-3-7a.patch`. Read that file — it is the content under review.

Do not invoke any skill, and do not spawn subagents of your own — you are the reviewer. Return your findings as text in your final message; do not route them through any findings-reporting tool the host may offer.
````

## 8. Ny underagent: Edge Case Hunter 3.7a (04.12 kl. 23.33)

````text
Read `C:\IBE160 - Programmering med KI\worktrees\2-1-manedsvisning\_bmad\render\bmad-build\2-1-manedsvisning-f1436d973560\e0c3251d255dcbfcd00e/review-prompts/edge-case-hunter.md` completely and follow it as your review instructions.

claims_file (leave unread until your instructions call for it): C:\IBE160-3-7a\_bmad-output\implementation-artifacts\spec-3-7a-atomisk-fullforing-pa-serveren.md

Review content: the unified diff at `C:\Users\LARSTE~1\AppData\Local\Temp\claude\s\405168035923\scratchpad\diff-3-7a.patch`. Read that file — it is the content under review.

Do not invoke any skill, and do not spawn subagents of your own — you are the reviewer. If the instruction file is unreadable, report that exact failure and stop. Return your findings as text in your final message; do not route them through any findings-reporting tool the host may offer.
````

## 9. Ny underagent: Verification Gap review 3.7a (04.12 kl. 23.33)

````text
Read `C:\IBE160 - Programmering med KI\worktrees\2-1-manedsvisning\_bmad\render\bmad-build\2-1-manedsvisning-f1436d973560\e0c3251d255dcbfcd00e/review-prompts/verification-gap.md` completely and follow it as your review instructions.

Review content: the unified diff at `C:\Users\LARSTE~1\AppData\Local\Temp\claude\s\405168035923\scratchpad\diff-3-7a.patch`. Read that file — it is the content under review. The diff applies to the repository at C:\IBE160-3-7a (read only; do not modify any file there).

Do not invoke any skill, and do not spawn subagents of your own — you are the reviewer. If the instruction file is unreadable, report that exact failure and stop. Return your findings as text in your final message; do not route them through any findings-reporting tool the host may offer.
````

## 10. Melding til underagent a80cb4fcfce13c386 (04.12 kl. 23.35)

````text
Review of your implementation found problems. Fix each one below with the smallest change that does the job.

Run only the tests that cover the files you edit — nothing wider. Full verification runs on my side after you return. Reply with what you changed.

- server/http/review.ts — `Konvolutt` restates the top-level shape of `CommitRequest`, which nothing else uses, so a field added to the published schema would be rejected by the route with no type error — derive the envelope from `CommitRequest` (for example `CommitRequest.extend({ aktiviteter: z.array(z.unknown()) })`); it must still reject unknown top-level fields.
- shared/api.ts — the doc comment on `CommitRequest` says `details` is missing "when the body cannot be read as a JSON object or list", but a body that express.json() skips (text/plain, empty) gets 400 with `details: { aktiviteter: [] }` — reword so it says `details` is missing only when express.json() rejects the body (invalid JSON, or a top-level value that is not an object or list); a body not sent as JSON gives an empty list.
- tests/server/review.test.ts — the concurrency test sorts titles, so it never checks that each commit's activities stand together and in submitted order in the final plan — add an assertion that A1,A2, B1,B2 and C1,C2 are each adjacent and in that order.
````

## 11. Ny underagent: Blind Hunter 2.1 (04.12 kl. 23.47)

````text
Conduct a review of CONTENT.
Look for what's missing, not only what's wrong.
Compute your finding floor N from the diff file's size: N = min(floor(sqrt(kB) + 1), 10), where kB is the file's size in kilobytes. State the arithmetic in one line, then find at least N issues to fix or improve.
Output a Markdown list of findings only — no severity, priority, or ranking.
If the content is empty, stop and say so.
If you have zero findings, re-check and keep thinking; do not stop with an empty list.

CONTENT: the unified diff at `C:\Users\LARSTE~1\AppData\Local\Temp\claude\s\405168035923\scratchpad\diff-2-1.patch`. Read that file — it is the content under review.

Do not invoke any skill, and do not spawn subagents of your own — you are the reviewer. Return your findings as text in your final message; do not route them through any findings-reporting tool the host may offer.
````

## 12. Ny underagent: Edge Case Hunter 2.1 (04.12 kl. 23.47)

````text
Read `C:\IBE160 - Programmering med KI\worktrees\2-1-manedsvisning\_bmad\render\bmad-build\2-1-manedsvisning-f1436d973560\e0c3251d255dcbfcd00e/review-prompts/edge-case-hunter.md` completely and follow it as your review instructions.

claims_file (leave unread until your instructions call for it): C:\IBE160 - Programmering med KI\worktrees\2-1-manedsvisning\_bmad-output\implementation-artifacts\spec-2-1-zoome-til-manedsvisning-med-iso-uker.md

Review content: the unified diff at `C:\Users\LARSTE~1\AppData\Local\Temp\claude\s\405168035923\scratchpad\diff-2-1.patch`. Read that file — it is the content under review.

Do not invoke any skill, and do not spawn subagents of your own — you are the reviewer. If the instruction file is unreadable, report that exact failure and stop. Return your findings as text in your final message; do not route them through any findings-reporting tool the host may offer.
````

## 13. Ny underagent: Verification Gap review 2.1 (04.12 kl. 23.47)

````text
Read `C:\IBE160 - Programmering med KI\worktrees\2-1-manedsvisning\_bmad\render\bmad-build\2-1-manedsvisning-f1436d973560\e0c3251d255dcbfcd00e/review-prompts/verification-gap.md` completely and follow it as your review instructions.

Review content: the unified diff at `C:\Users\LARSTE~1\AppData\Local\Temp\claude\s\405168035923\scratchpad\diff-2-1.patch`. Read that file — it is the content under review. The diff applies to the repository at C:\IBE160 - Programmering med KI\worktrees\2-1-manedsvisning (read only; do not modify any file there and do not run its test suite).

Do not invoke any skill, and do not spawn subagents of your own — you are the reviewer. If the instruction file is unreadable, report that exact failure and stop. Return your findings as text in your final message; do not route them through any findings-reporting tool the host may offer.
````

## 14. Ny underagent: Blind Hunter 1.4 (04.12 kl. 23.49)

````text
Conduct a review of CONTENT.
Look for what's missing, not only what's wrong.
Compute your finding floor N from the diff file's size: N = min(floor(sqrt(kB) + 1), 10), where kB is the file's size in kilobytes. State the arithmetic in one line, then find at least N issues to fix or improve.
Output a Markdown list of findings only — no severity, priority, or ranking.
If the content is empty, stop and say so.
If you have zero findings, re-check and keep thinking; do not stop with an empty list.

CONTENT: the unified diff at `C:\Users\LARSTE~1\AppData\Local\Temp\claude\s\405168035923\scratchpad\diff-1-4.patch`. Read that file — it is the content under review.

Do not invoke any skill, and do not spawn subagents of your own — you are the reviewer. Return your findings as text in your final message; do not route them through any findings-reporting tool the host may offer.
````

## 15. Ny underagent: Edge Case Hunter 1.4 (04.12 kl. 23.49)

````text
Read `C:\IBE160 - Programmering med KI\worktrees\2-1-manedsvisning\_bmad\render\bmad-build\2-1-manedsvisning-f1436d973560\e0c3251d255dcbfcd00e/review-prompts/edge-case-hunter.md` completely and follow it as your review instructions.

claims_file (leave unread until your instructions call for it): C:\IBE160 - Programmering med KI\worktrees\1-4-kategorifordeling\_bmad-output\implementation-artifacts\spec-1-4-kategorifordeling-og-tegnforklaring.md

Review content: the unified diff at `C:\Users\LARSTE~1\AppData\Local\Temp\claude\s\405168035923\scratchpad\diff-1-4.patch`. Read that file — it is the content under review.

Do not invoke any skill, and do not spawn subagents of your own — you are the reviewer. If the instruction file is unreadable, report that exact failure and stop. Return your findings as text in your final message; do not route them through any findings-reporting tool the host may offer.
````

## 16. Ny underagent: Verification Gap review 1.4 (04.12 kl. 23.49)

````text
Read `C:\IBE160 - Programmering med KI\worktrees\2-1-manedsvisning\_bmad\render\bmad-build\2-1-manedsvisning-f1436d973560\e0c3251d255dcbfcd00e/review-prompts/verification-gap.md` completely and follow it as your review instructions.

Review content: the unified diff at `C:\Users\LARSTE~1\AppData\Local\Temp\claude\s\405168035923\scratchpad\diff-1-4.patch`. Read that file — it is the content under review. The diff applies to the repository at C:\IBE160 - Programmering med KI\worktrees\1-4-kategorifordeling (read only; do not modify any file there and do not run its test suite).

Do not invoke any skill, and do not spawn subagents of your own — you are the reviewer. If the instruction file is unreadable, report that exact failure and stop. Return your findings as text in your final message; do not route them through any findings-reporting tool the host may offer.
````

## 17. Melding til underagent a0653e9825e88bbb3 (04.12 kl. 23.50)

````text
Review of your implementation found problems. Fix each one below with the smallest change that does the job.

Run only the tests that cover the files you edit — nothing wider. Full verification runs on my side after you return. Reply with what you changed.

- client/src/App.tsx — the status regions in F1 (after returning from F2) and in F2 without a plan are created with their text already in them, because the `montert` flag lives in App and stays true, so a screen reader may not read it — make every such region mount empty and get its text after mount (for example one small local component with its own mount state, used in both places), and add tests that fail without it (both on return to F1 and in F2 without a plan).
- tests/client/Manedsrutenett.test.tsx — nothing fails if `montert &&` is removed from the empty-month status — add a `renderToString(<Manedsrutenett ar={2026} maned={3} aktiviteter={[]} />)` test asserting `[role="status"]` is present with empty text, like the one in App.test.tsx.
- client/src/maned/Manedsnavigasjon.css — the neighbour buttons and the title are sized by their text, so ▶, the next-month name, «Til årsvisning» and «Ny aktivitet» move sideways after each month change — give the three month slots a stable minimum width wide enough for «September 2026»; keep the header on one line at 1920 px.
- client/src/maned/Manedsnavigasjon.tsx — the shown month lacks `aria-current="page"`, which the F2 mock (key-f2-manedsvisning.html) has on the title — add it and assert it.
- client/src/maned/Manedsrutenett.css — the comment on the day-cell height promises room for the Story 2.2 blocks and that six weeks fit 1920 x 1080 — reword it to state only what holds now (the height is chosen so that six weeks with the empty-month text fit at 1920 x 960 in headless Edge; Story 2.2 decides row heights with blocks).
- client/src/aktivitet/felter/Datovelger.tsx — its own `ukerIManeden` duplicates `ukerIManed` in shared/dato.ts under a near-identical name — build the picker's rows from `ukerIManed` (days outside the month stay empty as today); the existing date picker tests must stay unchanged and green.
- tests/client/App.test.tsx — no test shows that after F2 → «Til årsvisning», «Ny aktivitet» opens the date pickers on today's month again, nor that returning from F2 with a load error behaves like the loading variant (focus on «Ny aktivitet») — add the two tests.
- README.md — the status sentence «Det, kategorifordeling, resten av …» is hard to read — rewrite it as a plain list starting «Visning av aktiviteter i rutenettet, …» and split the long first sentence.
````

## 18. Melding til underagent abe93920646d61161 (04.12 kl. 23.52)

````text
Review of your implementation found problems. Fix each one below with the smallest change that does the job.

Run only the tests that cover the files you edit — nothing wider. Full verification runs on my side after you return. Reply with what you changed.

- client/src/App.css — while the plan is loading or has failed there is no wheel, but its grid column and both column gaps remain, so the key stands past an empty column in wide windows and the content is off-centre and shifts when the plan arrives — remove the wheel's column when `.arshjul`'s wrapper is absent (for example with `.arsvisning:not(:has(.arsvisning__hjul))`) so text and key stand together; add a stylesheet assertion in the existing style.
- client/src/App.css — the breakpoints 1580 and 1440×900 were never measured at their edges — measure in headless Edge at 1440×900, 1579×1000 and 1580×1000, with and without the message strip; if there is horizontal scroll or overlap, adjust the breakpoint; add the width arithmetic to the comment. Report the numbers.
- tests/client/Arshjul.test.tsx — nothing fails if the badge line is moved onto the count (`LINJE.merker = -26`) or `MERKEFLATE` gets height or width 0 — at diameter 720 derive each line's vertical extent from the rendered y/height attributes and the line heights in global.css, assert no pairwise overlap, and assert the foreignObject is at least one badge high and wide enough for two three-digit badges.
- tests/client/App.test.tsx — nothing asserts that wheel and key sit in the wrappers the CSS targets, that the wheel spans both rows, or the breakpoint conditions — assert `.arsvisning__hjul` and `.arsvisning__tegnforklaring` are direct children of `.arsvisning` around the right elements, require `span 2` and the media conditions in the stylesheet test, and make that test look only inside the media query.
- client/src/arshjul/Arshjul.css — the badge area (foreignObject) clips overflow, so enlarged text could cut a code or number, which the spec says are never shortened — set `overflow: visible` on `.arshjul__merkeflate` and assert it.
- client/src/felles/Kategorimerke.css — the off-scale 6 px padding exists only for the wheel but every later surface would inherit it — give the shared badge a token padding (var(--space-2)) and put the tight padding on `.arshjul__merker .kategorimerke` (in Arshjul.css); adjust the style tests.
- client/src/arshjul/Arshjul.tsx and README.md — the new TEKSTRADIUS/LINJE/MERKEFLATE block splits the focus-ring constants (move it below them), the file header comment does not mention the category distribution, and the README omits «inntil» and «+N øvrige aktiviteter» — correct these.
- docs/testplan/data/ (new) — the manual check needs the sets «20 aktiviteter på sju kategorier» and «tresifrede tall» in the app, and there is no way to load them — add fictive plan files in the stored format (schemaVersion 1), with FIKTIV in the file names and in every title, plus a short README there saying how to start the app against a copy of a file with DATA_FILE (without reading or touching data/); add a test under tests/server/ that both files are read by the JSON plan store without error and give the stated counts.
````

## 19. Melding til underagent a0653e9825e88bbb3 (04.12 kl. 23.54)

````text
Review of your implementation found problems. Fix each one below with the smallest change that does the job.

Run only the tests that cover the files you edit — nothing wider. Full verification runs on my side after you return. Reply with what you changed.

- client/src/maned/Manedsnavigasjon.css — the new minimum widths make the top bar wrap to two lines at 1366 px in every month, where it mostly fit on one line before — apply the minimum widths only in wide windows (a min-width media query at which the bar still fits on one line), so narrower windows behave as before; adjust the CSS test and remeasure 1366 and 1920.
````

## 20. Ny underagent: Integrate Lars' story branches and explore (05.12 kl. 00.00)

````text
Repository work in Norwegian project (write docs and commit messages in Norwegian bokmål). Read AGENTS.md in the worktree first.

Worktree: C:\IBE160 - Programmering med KI\worktrees\integrasjon-natt (branch integrasjon/natt-2026-12-04, created from origin/feat/1-6-feltvalidering). Work ONLY inside this worktree (and the session scratchpad C:\Users\LARSTE~1\AppData\Local\Temp\claude\s\405168035923\scratchpad for scripts). Never push, never touch other branches or worktrees, never commit to main, no destructive git operations, no new dependencies. Never read or write a `data/` folder or `.env`.

Part 1 – integration. A merge of origin/feat/1-4-kategorifordeling is in progress with conflicts in README.md and sprint-status.yaml. Resolve it, commit, then merge origin/feat/2-1-manedsvisning, then origin/feat/3-7a-atomisk-fullforing (based on main). Resolution rules: keep the behaviour of BOTH sides (1.4: category badges, legend, grid layout, full distribution in each month's accessible name; 2.1: months are buttons, month view, «Valgt:» marking with text under the wheel that counts in the wheel size rule, header navigation; 1.6: validation, discard dialog, uncertain-save handling; 3.7a: review route). In sprint-status.yaml keep for each story the latest valid status (never lower one) and the newest last_updated. In deferred-work.md keep all entries. Do not resolve mechanically: where two behaviours genuinely contradict each other, do not invent a product decision — pick the smallest resolution that satisfies both specs and list the point as uncertain. Where tests from one side assert something the other side's approved behaviour changes (for example accessible names of wheel months now carrying both «Valgt: » and the distribution, or role img vs button), adapt the test and list each adaptation.
After each merge run `npm ci` if needed, `npm run typecheck`, `npm test`, `npm run build`; all must be green before committing the merge. Some long tests can exceed the 5 s timeout when the machine is loaded; if so, rerun and say so.

Part 2 – measure and explore the integrated build in headless Edge (the earlier agents used headless Edge driven by node scripts; look in the scratchpad for examples such as m14\measure.mjs). Run the server with a DATA_FILE in a temporary folder inside the scratchpad, never data/. Use the fictive plan files in docs/testplan/planfiler/ (copies). Check: (a) wheel with badges plus «Valgt:» text at 1920x1080, 1920x960, 1440x900, 1366x768: no overlap, no unexpected horizontal scroll, wheel size rule 720–900 px; (b) keyboard-only flows: F1 -> Enter on a month -> F2 -> previous/next across New Year -> «Til årsvisning» with focus on the marked month; «Ny aktivitet» from F1 and F2, validation errors, error summary links, discard dialog with Esc, successful save and the message strip link; (c) save failure: stop the server or make the plan file unwritable and verify the texts for confirmed failure and unknown outcome as far as you can provoke them; (d) browser console errors. Report every concrete defect with reproduction steps. Do NOT fix defects that belong to a single story branch — report them. Do not claim anything as manually verified; this is an automated agent test.

Finally write a short Norwegian report to C:\IBE160 - Programmering med KI\nattarbeid-2026-12-04\INTEGRASJON-NATT.md (conflicts, how each was resolved, test adaptations, uncertain points, verification numbers, Part 2 findings with what was and was not tested), and return the same summary.
````

## 21. Ny underagent: Reconcile Epic 2 spec drafts with code (05.12 kl. 00.27)

````text
Repository work in a Norwegian project (Norwegian bokmål in docs and commit messages). Task: reconcile five DRAFT specifications with code that now exists. No implementation of any kind.

Specs: C:\IBE160 - Programmering med KI\worktrees\epic-2-klargjoring\_bmad-output\implementation-artifacts\spec-2-2-*.md … spec-2-6-*.md (branch planning/epic-2-klargjoring). They were written before Story 2.1 and 1.4 were implemented. Actual code to compare against (read only): C:\IBE160 - Programmering med KI\worktrees\integrasjon-natt (branch integrasjon/natt-2026-12-04: 1.3–1.6 + 1.4 + 2.1 + 3.7a). Read AGENTS.md there, and the relevant story sections in _bmad-output/planning-artifacts/epics.md.

For each spec: update «Code Map», file paths, existing function/type/class names and statements such as «2.1 er ikke implementert» so they match the real code; point out where a spec task duplicates something that now exists (for example Kategorimerke from 1.4, felles/manednavn.ts from 2.1, shared/dato.ts functions, byggAktivitet/fullforing refactor from 3.7a for PUT/DELETE routes) and adjust the task to reuse it. Keep the frontmatter status 'draft'. Do NOT change anything inside <frozen-after-approval> blocks and do not change any approved decision (the «Avklart (Lars 2026-12-04)» blocks). If the real code makes a frozen statement wrong or reveals a new open decision, do not edit it; add it under a new heading «## Til CHECKPOINT 1» after «Spec Change Log», with a recommendation. Add one dated line (2026-12-05) in each Spec Change Log saying what was reconciled and that CHECKPOINT 1 still remains. Keep the specs concise; do not grow them beyond what is needed.

Commit on that branch (message in Norwegian, ending with the line: Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>) and push it (git push origin planning/epic-2-klargjoring). Do not open a PR, do not touch other branches or worktrees, no force push, never commit .env or data/.

Return a short Norwegian summary per spec: what changed, and every point under «Til CHECKPOINT 1».
````

## 22. Ny underagent: Prepare NFR-6 fictive test data (05.12 kl. 00.27)

````text
Repository work in a Norwegian project (Norwegian bokmål in docs, comments and commit messages; follow AGENTS.md). Task: prepare the fictive NFR-6 test data set that the test plan has decided but nobody has produced. This is test material owned by Lars (test plan owner); it is a PROPOSAL, delivered as a draft PR.

Setup: from C:\IBE160 - Programmering med KI\G99-byfuglien-risoy-sonsteng run git fetch, then create a new worktree C:\IBE160 - Programmering med KI\worktrees\nfr6-testdata on a new branch planning/nfr6-testdata based on origin/feat/1-4-kategorifordeling (it has docs/testplan/planfiler/ with README and a server test for those fictive plan files). npm ci there.

Requirements: read section 3.1 and 3.2 of the test plan on origin/planning/lars-testplan (git show origin/planning/lars-testplan:docs/testplan/testplan.md) — exact quantities: 300 activities spread over 2025–2027, about 150 in 2026; March 2026 with 20 activities distributed as in the Story 1.4 acceptance scenario in epics.md (check the exact distribution there and FR-13 in the PRD); at least one day with at least 8 activities; multi-day activities across a month boundary and across the year boundary 2026/2027; all nine categories; some notes close to 5000 characters (use the limits and tellTegn from shared/, never copy them). All data synthetic and obviously fictive: FIKTIV in the file name and in every title; no real unit names, persons, places of a sensitive kind, or real military documents (C-1).

Method, test first: write a test under tests/server/ that loads the file through the real JSON plan store and checks every requirement above plus that every activity passes the shared validation; see it fail; then write a small deterministic generator (no new dependencies, no randomness without a fixed seed, no Date/time zones for calendar dates — use shared/dato.ts) and commit both the generator and its generated JSON file in docs/testplan/planfiler/. The test should also verify the committed file equals the generator output. Extend the planfiler README briefly: how to regenerate, and how to start the app against a COPY via DATA_FILE (never read or write data/ or .env). Note that npm run typecheck must pass with whatever file type you choose for the generator.

Verify: npm test, npm run typecheck, npm run build all green. Check the app really loads a copy of the file in demo mode (start server with DATA_FILE pointing at a copy in C:\Users\LARSTE~1\AppData\Local\Temp\claude\s\405168035923\scratchpad\nfr6\, GET the plan API, stop the server). Do not claim any NFR-6 measurement; none is to be done.

Commit (end message with: Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>), push the new branch, and open a DRAFT PR with base feat/1-4-kategorifordeling. PR text in Norwegian: what it is, that the test plan says generator and location are not decided so this is a proposal for the test plan owner, merge order (#13, #14, #22 first), what was verified; end with: 🤖 Generated with [Claude Code](https://claude.com/claude-code). Do not edit the test plan itself, do not touch other branches or worktrees, no force push.

Return: file list, activity counts per year and category, test numbers, PR number.
````

## 23. Ny underagent: Trial integrate 3.3a and prepare Origin test (05.12 kl. 04.02)

````text
Repository work in a Norwegian project (Norwegian bokmål in docs; follow AGENTS.md). LOCAL TRIAL ONLY: nothing is committed to any existing branch and nothing is pushed.

Background: C:\IBE160 - Programmering med KI\nattarbeid-2026-12-04\INTEGRASJON-NOTATER.md describes an earlier trial of origin/feat/1-6 + origin/feat/3-3a-analyse-api (worktree C:\IBE160 - Programmering med KI\worktrees\proveintegrasjon, resolution patch proveintegrasjon-losning.patch). INTEGRASJON-NATT.md in the same folder describes the integration branch integrasjon/natt-2026-12-04 (worktree ...\worktrees\integrasjon-natt, ebeb9c8: Lars' 1.3–1.6, 1.4, 2.1, 3.7a). Story 3.7a (spec: C:\IBE160-3-7a\_bmad-output\implementation-artifacts\spec-3-7a-atomisk-fullforing-pa-serveren.md) still has open task N7: an Origin test for POST /api/review/commit, which needs Elias' PR #10 (feat/3-3a-analyse-api) merged to main.

Do this:
1. git fetch in C:\IBE160 - Programmering med KI\G99-byfuglien-risoy-sonsteng. Create a NEW detached worktree C:\IBE160 - Programmering med KI\worktrees\proveintegrasjon-2 at integrasjon/natt-2026-12-04, merge origin/main (if anything new) and then origin/feat/3-3a-analyse-api with --no-commit, resolve conflicts keeping the behaviour of both sides (demo badge + year selector in the header; client deadline + document limits; last valid status per story). Do not make product decisions; list uncertain points. npm ci, npm run typecheck, npm test, npm run build must be green; adapt only tests whose assumptions the other side legitimately changes, and list each adaptation. tests/server/demo-manifest.test.ts may fail because testdata documents are not in testdata/demo/manifest.json or its exception list; that is owned by Elias: confirm it and report, a temporary local workaround only to see the rest of the suite is fine.
2. Write the missing N7 Origin test for the commit route the way the 3.7a spec describes it (replace the it.todo), verify that it passes on the integrated code and that it FAILS if the Origin check is disabled (restore afterwards). Save the test change as a standalone patch C:\IBE160 - Programmering med KI\nattarbeid-2026-12-04\N7-origin-test.patch that applies to the 3.7a test file after #10 is in main; check with git apply --check against this trial tree's pre-change version of that file.
3. Start the integrated app in demo mode on a free port with DATA_FILE pointing at a fresh file under C:\Users\LARSTE~1\AppData\Local\Temp\claude\s\405168035923\scratchpad\integ2\ (never data/ or .env), call POST /api/analyze with one fictive demo document from testdata/ and then POST /api/review/commit with activities built from the answer; report whether the two stories' contracts fit together (field names, limits, error codes). Stop the server and make sure no process of yours keeps running.
4. Save the conflict resolution as C:\IBE160 - Programmering med KI\nattarbeid-2026-12-04\proveintegrasjon-2-losning.patch and write a short Norwegian report C:\IBE160 - Programmering med KI\nattarbeid-2026-12-04\INTEGRASJON-3-3A-v2.md. Remove nothing else. Return the same summary. Do not post comments on GitHub.
````
