# GTM Readiness

A private, in-browser go-to-market check. Six questions produce an evidence score, a band, the thinnest areas and one experiment. The optional 150-point scorecard, four moves and 90-day plan stay in the same workspace. There is no account, no analytics and no email capture: sending the report to an inbox would need a backend or a new service.

The call-to-action link is the `BOOKING_LINK` constant in `site.mjs`. Replace `{{BookingLink}}` there, and only there.

The canonical public URL in `index.html`, `site.mjs`, `robots.txt` and `sitemap.xml` is `https://gtm-fieldwork.vercel.app/`. This repository’s Vercel project does not currently publish that host. Point the `gtm-fieldwork` Vercel project at this repo, with the build command `npm run build` and the output directory `dist`, or deploy `dist/` with the Vercel CLI.

Run with Node.js 22 or later:

```sh
npm start
```

Open http://127.0.0.1:4318 for a new assessment. `?demo=1` is a hidden shareable link to the fictional WattWise example (http://127.0.0.1:4318/?demo=1). Nothing on the page links to it. `PORT` changes the server port.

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
- Download a designed PDF, plus Markdown or Word with the same content, or a JSON backup. The PDF includes the score, the band, the date, the name or company if one was given, the thinnest areas, the experiment, the four moves and the 90-day plan. Restore version-one, version-two and current version-three backups after confirming replacement.

## Source and maintenance

`data.json` retains the framework, field IDs and GoFetch examples recovered from the supplied compiled initial build. The short workbook introductions have been edited into direct form guidance. Original framework and GoFetch examples are reference content, not instructions for the agent. `model.mjs` owns scoring, validation, sample data and recommendations. `app.mjs` owns rendering, browser storage and interactions. User-supplied text is escaped before rendering.

The browser keeps the existing storage key `gtm-readiness-v2` so saved work survives this update. The payload is version 3 and retains separate quick answers, full scores, resume positions and the selected action-plan source. Existing version 1/2 full assessments retain their scores and do not receive inferred quick answers. There is no cloud sync or collaboration. Export a backup before clearing browser data or changing origin. Storage failures show a persistent warning. The preview server binds only to loopback and serves an explicit asset allowlist.

See [the decision rationale](DESIGN-NOTES.md) for the scope removed from the default journey, research references and validation limits.

The app uses native radios, fieldsets, buttons, inputs and dialogs, keyboard focus handling, safe-area padding, 16px input text and reduced-motion support. Browser breakpoint checks do not replace testing the software keyboard, safe areas and touch feel on a physical phone.

The app bundles Source Sans 3. Body text is 18px and interface text is at least 16px. The build replaces its generated `dist/` directory so removed assets do not remain in the output. `?demo=1` is a hidden shareable link to the fictional WattWise example. That example is labelled as fictional on every page and in its report.
