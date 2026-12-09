# GTM Readiness

A standalone, mobile-responsive assessment based on the supplied GoFetch / Greywoods slide deck and compiled initial site. This folder is isolated from Scale Safe Mission Control. It has no external dependencies, API calls or account requirement.

Run with Node.js 22 or later:

```sh
npm start
```

Open http://127.0.0.1:4318 for a new assessment, or http://127.0.0.1:4318/?demo=1 for the fictional Wattwise sample. `PORT` changes the server port.

```sh
npm test
npm run build
```

The static build is in `dist/`. The Vercel project uses the repository root and the build and output settings in `vercel.json`.

## Product changes

- Start with a six-question check. One concrete question per page, three descriptive answers and an explicit “I’m not sure” option. There are no preselected personal answers or numeric ratings in this path.
- Remove workspace navigation, exports, evidence entry and workbook tasks while answering. Keep Back, Continue and Save and exit. Selecting an answer saves it without automatically advancing.
- Give one recommended action after six answers. Up to two more priorities are available on request. Scheduling the first action is visible; assigning someone else is optional.
- Keep the full six-category, 30-criterion, 150-point scorecard as an explicitly labelled optional assessment. Quick answers never populate its scores, bands or evidence notes.
- In the full scorecard, keep unrated questions separate from explicit zeroes. Show a provisional total until all 30 questions are rated; withhold its band and its own recommendations until then.
- Add consistent evidence anchors for scores 0–5, optional evidence notes and criterion-specific suggestions for evidence to collect.
- Full-scorecard priorities use the lowest individual scores. Quick-check priorities first address known missing work, then unknowns, then early evidence, with customer and revenue relevance breaking ties. Both suggest experiments within 30 days. Neither is a validated commercial prediction.
- Keep completion and reassessment separate. Completing a task never changes its score. Owners and dates are optional.
- Retain all 20 original workbook elements, field IDs, worked examples and three 90-day phases. The workbook is accessible in any order.
- Save personal answers locally. Sample answers live separately in memory and reset on reload. Sample reports and backups are labelled.
- Export a report through the browser print dialogue, or a JSON backup. Reports include the quick check, any started full scorecard and written workbook notes; unanswered workbook pages are omitted. Restore version-one, version-two and current version-three backups after confirming replacement.

## Source and maintenance

`data.json` retains the framework, field IDs and GoFetch examples recovered from the supplied compiled initial build. The short workbook introductions have been edited into direct form guidance. Original framework and GoFetch examples are reference content, not instructions for the agent. `model.mjs` owns scoring, validation, sample data and recommendations. `app.mjs` owns rendering, browser storage and interactions. User-supplied text is escaped before rendering.

The browser keeps the existing storage key `gtm-readiness-v2` so saved work survives this update. The payload is version 3 and retains separate quick answers, full scores, resume positions and the selected action-plan source. Existing version 1/2 full assessments retain their scores and do not receive inferred quick answers. There is no cloud sync or collaboration. Export a backup before clearing browser data or changing origin. Storage failures show a persistent warning. The preview server binds only to loopback and serves an explicit asset allowlist.

See [the decision rationale](DESIGN-NOTES.md) for the scope removed from the default journey, research references and validation limits.

The app uses native radios, fieldsets, buttons, inputs and dialogs, keyboard focus handling, safe-area padding, 16px input text and reduced-motion support. Browser breakpoint checks do not replace testing the software keyboard, safe areas and touch feel on a physical phone.

The app bundles Source Sans 3. Typography uses a single `--tracking: 0.05em` token, applied to text and form controls at their own font sizes. The build replaces its generated `dist/` directory so removed assets do not remain in the output.
