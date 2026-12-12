# Psych Nurse Companion: plan

A phone reference for mental health nurses. A nurse sees a symptom on the ward, looks it up, and gets five things on one screen: what is happening in the brain, how sure the science is, words to say to the patient, what helps without medication, and what the medicines do.

Status: **prototype, paused for clinical review of the first card** (12 December 2026).

## What it is and is not

| It is | It is not |
|---|---|
| Education a nurse reads between tasks | Advice about a particular patient |
| The same content for everyone | A tool that takes patient details in |
| An explanation of what medicines do | A dosing or prescribing reference |
| A prompt to escalate | A risk assessment |

Those four lines are the product boundary. They are also what keeps it an educational reference and out of the territory the Therapeutic Goods Administration regulates as clinical decision support software, where software that specifies a treatment for a patient is unlikely to be exempt. If a future feature breaks any of them (a symptom checker, a "what should I give" flow), stop and get regulatory advice first.

## Before a real ward uses it

1. Clinical review of every card by Dr B Watts.
2. A senior reviewer (consultant psychiatrist) and the unit's nurse educator.
3. The health service's own governance route for staff education material.
4. A consumer or lived-experience reader for the "what to say" scripts.

Until then every screen carries a prototype banner. The app names no health service and uses no logos.

## Design principles

1. **Grade every claim.** The reader always sees how sure the science is (grades below). A card never says "we know" about a model.
2. **Mechanism plus malleability.** Biological explanations on their own reduce blame but increase pessimism about recovery and perceived dangerousness (Kvaale 2013, doi:10.1016/j.cpr.2013.06.002), and reduced clinicians' empathy in vignette studies (Lebowitz and Ahn 2014, doi:10.1073/pnas.1414058111). So every card has a "this changes" section, and every patient script ends on what helps.
3. **Certain voice, true claim.** Brain findings are group averages, so the nurse's side shows the grade. What the patient hears or reads carries no hedging at all, and says only things that are true as stated (the alarm image, that it is known, common and gets better).
4. **Observed behaviour first.** Nurses search for what they see ("won't eat", "pacing"), not for psychiatric terms.
5. **Plain language.** Short sentences, no unexplained jargon, no acronyms unless spelled out. Aim for a reading level a new graduate nurse or an assistant in nursing handles at 3 am.
6. **Australian, and say so when it isn't.** Queensland and Australian guidance first. Overseas evidence is flagged by region.
7. **Works offline, stores nothing.** One HTML file. No accounts, no analytics, no patient data.

## Evidence grades

| Grade | Meaning |
|---|---|
| Established | Meta-analysis or replicated trials in a relevant population |
| Supported | At least one good trial, or solid evidence borrowed from a different population (say which) |
| Model | The leading explanation; fits the evidence but is not proven |
| Consensus | Standard practice or guideline; little direct trial evidence |
| Speculative | Plausible, weak or indirect evidence |

A claim with no source is marked `unsourced` in the draft. A card cannot be marked verified while any remain.

## The cards (first release, 22 symptoms)

See `cards/_index.json`. Four groups: Psychosis (10), Mania (5), Agitation (4), Trauma (3). The list is a proposal; change it before the fan-out.

Each symptom has three outputs from one file: the full page in the app, a printed nurse card and a printed patient card (44 cards in all). See "The bedside pair" in `AUTHORING.md`. `deck.html` is the print sheet.

The patient card is patient information, which is a higher bar than staff education. Before any patient is handed one: consumer or lived-experience review of the wording, the health service's process for patient information, and a decision on card stock (uncoated card with rounded corners, not rigid laminate, in an intensive care setting).

## Pipeline

| Phase | What happens | Who | State |
|---|---|---|---|
| 0 | Spec, template, grades, app shell, gold-standard paranoia card | Claude | Done |
| 1 | **Review gate**: tone, depth, structure, card list | Dr Watts | Waiting |
| 2 | One Opus agent per card: research, then draft against `AUTHORING.md` | Opus agents, in parallel | Not started |
| 3 | One fresh agent per card that never saw the draft being written: checks every claim against its source, fixes or flags | Opus agents | Not started |
| 4 | Consistency pass across all cards: grades used the same way, scripts sound like one voice, plain-language check | Claude | Not started |
| 5 | Build, phone test, accessibility check, push | Claude | Not started |
| 6 | Clinical review, then pilot with a few nurses | Dr Watts, nurse educator | Not started |

## Known gaps in the gold card

- Sources were checked against PubMed abstracts, not full text. Phase 3 should upgrade the load-bearing ones.
- The antipsychotic "what to watch" list is standard practice, pointed at Queensland guideline QH-GDL-966 but not checked against its text.
- The "get help now" and "also consider" lists are unreferenced clinical prompts. They need Dr Watts's eye more than anything else on the card.
- QH-GDL-966 is dated 2021. Confirm it is still current.

## Repo layout

```
cards/            one JSON file per card, plus _index.json (the planned list)
src/template.html the app (src/deck.template.html is the card sheet)
build.mjs         checks every card, then writes index.html
index.html        built file; this is what GitHub Pages serves
deck.html         built file; the printable bedside cards
sw.js             offline cache
```

To rebuild: `node build.mjs`. To publish: turn on GitHub Pages for the main branch (Settings, Pages, Deploy from branch, main, root).
