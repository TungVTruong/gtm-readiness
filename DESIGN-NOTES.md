# A shorter path to a useful decision

The founder’s immediate job is to choose the next useful customer experiment. A comprehensive score is one possible input, rather than a prerequisite for acting. This version removes 24 questions from the default journey: six decisions instead of 30 ratings. That is 80% fewer questions, not a measured claim about time saved or completion rate.

| Before | After | Why |
| --- | --- | --- |
| Five criteria and six numeric choices on each category page | One concrete question, three situation descriptions and “I’m not sure” | Reduce simultaneous reading and avoid asking people to interpret an abstract scale |
| Thirty answers required for any recommendations | Six answers produce a suggested next experiment | Remove comprehensive diagnosis as a gate to initial value |
| Navigation, evidence notes, scoring help and workbook links during assessment | Back, Continue and Save and exit | Keep the current decision in focus |
| Three equally prominent actions | One first action, up to two more disclosed on request | Give the result a clear starting point |
| Owner and date equally prominent | Date visible; delegation optional | Help turn the next action into a concrete commitment without adding an unnecessary field |
| Reports include every blank workbook field | Reports include written workbook notes | Remove empty work from the handover |

## What the short check covers

1. Customer demand: have people made a concrete commitment?
2. A reason to choose the offer: do buyers see a meaningful difference?
3. Reaching buyers: is there a source of relevant conversations?
4. Delivery: has a customer received the promised outcome?
5. Price: has a buyer committed at the proposed price?
6. Execution: is the next customer test dated and owned?

These are product judgements about a useful first triage. Six questions do not replace market sizing, unit economics, skill coverage or all other dimensions in the original instrument. The full scorecard remains available for that detail. No reliability, predictive validity or readiness-band equivalence is claimed for the short check.

## Decision architecture

The answers describe observable situations rather than confidence, optimism or founder identity. No personal response is preselected. “I’m not sure” stays an explicit unknown, contributes to completed answers and may recommend a clarifying experiment; it is never converted to a zero in the full scorecard. Selecting a radio saves the response but does not automatically advance, so arrow-key navigation remains predictable and a person can reconsider before continuing.

Progress reflects saved answers. There are no fabricated head starts, streaks, countdowns or success animations for picking stronger answers. Questions, scores and action completion remain separate. Completing an action does not upgrade an answer or score. The six-question plan and full-scorecard plan identify their source and can be selected explicitly when both are available.

Recommendations are deterministic and inspectable in `model.mjs`. Known missing work is addressed first, unknowns next and early evidence after that. Ties favour customer and revenue evidence using the existing action order. These are transparent product heuristics, not a learned or scientifically validated optimal ranking.

## Research used

- [GOV.UK Design System: Question pages](https://design-system.service.gov.uk/patterns/question-pages/) recommends starting with one question per page to support focus and comprehension. It also recognises cases where related questions should be grouped.
- [Nielsen Norman Group: Progressive Disclosure](https://www.nngroup.com/articles/progressive-disclosure/) supports showing essential functionality first and making deeper functionality available on request. It cautions against fragmenting a task into excessive navigation.
- [Misuraca et al.: On the advantages and disadvantages of choice](https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2024.1290359/full) discusses how choice complexity, task difficulty, uncertainty and goals moderate choice overload. Fewer options alone do not guarantee better decisions.

## Validation and next measurement

Automated checks cover original scoring bands, unchanged legacy scores, quick-answer validation, unknowns, action provenance, backup migration, action completion and resumable progress. Browser checks cover the fresh six-question flow, no preselection, explicit continuation, save-and-resume, result disclosure and responsive layouts.

These checks establish functional behaviour, not a behavioural outcome. A useful next study would ask founders to complete the original and shorter journeys, measuring completion, time to first useful action, interpretation of answers, and whether they can explain and schedule the recommended experiment. Watch for false reassurance, important commercial risks missed by the short check and frustration from one-question navigation. Test real phones for keyboard, safe-area and touch behaviour.

## Review against the supplied AI Design Slop Indicators

All 12 supplied images were reviewed. Pages 2–11 contain the relevant design examples; the cover and social follow prompt were treated as reference content. These examples informed an editorial review rather than a judgement about who made a design.

| Pattern in the reference | Change in this app |
| --- | --- |
| Display serif treatment | Use Source Sans 3 for headings, copy and controls; remove the unused display font and preload |
| Repeated eyebrow labels | Remove the labels above page and action headings; keep normal-case context only for form stages and score interpretation |
| Outlined containers around every item | Present answer options and result summaries as open rows; retain the selected answer background, left accent and native radio |
| Rounded icon tiles | Remove category icon tiles and the decorative workspace initial; retain navigation and action icons where they identify controls |
| Decorative section numbering | Remove padded action ranks; retain real question counts and workbook topic numbers |
| Repeated dividers | Remove rules between expandable sections and card-like groups; use spacing to group content |
| Pills above headings | Render status and timing as plain text, without capsule backgrounds |
| Dense dashboard decoration | Remove the sidebar slogan, brand tagline and repeated workspace label |
| Two-tone headings and elaborate diagrams | Neither was needed; headings use one colour and no diagrams were added |

Copy now names the task: “Check your go-to-market readiness”, “Recommended action” and “GTM workbook”. Promotional fragments such as “Find the gap. Make your next move.” have been removed. Workbook introductions describe what to enter. The original example facts, questions, field IDs, scoring bands and saved-answer structure remain intact.

The requested letter-spacing is `0.05em` throughout, including headings, labels, buttons and inputs. A single token controls it, with no selector-specific tracking overrides. Browser checks confirmed the computed spacing relative to each element’s font size, no horizontal overflow at 320, 390, 768 and 1440 pixels, functional radio keyboard navigation and the unchanged sample full score of 104/150. The 18 model checks still pass.

Editable fields retain their borders and controls retain visible keyboard focus. Selection, progress and incomplete scores still have explicit states. These distinctions help someone use the assessment and were kept during the visual simplification.
