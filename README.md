# Psych Nurse Companion

A phone reference for mental health nurses: what a symptom is, how sure the science is, what to say to the patient, what helps without medication, and what the medicines do.

**Prototype. Education only. Not endorsed by any health service.** It gives no advice about individual patients, contains no doses and stores no data.

- `PLAN.md`: scope, principles, evidence grades, pipeline and what has to happen before ward use
- `AUTHORING.md`: how a card is written and checked
- `cards/`: one file per symptom; `cards/paranoia.json` is the standard
- `REVIEW.md`: open clinical decisions
- `index.html`: the app; `deck.html`: the printable bedside cards (44 cards, 22 pairs). Both built by `node build.mjs`

Written with Claude (AI). Sources are listed on every card with how far each was checked.
