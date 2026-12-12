# Writing a card

Read `cards/paranoia.json` first. It is the standard for structure, depth and voice. Read `PLAN.md` for why the rules exist.

## Who reads this

A mental health nurse on shift, on a phone, with about ninety seconds. They are clinically capable and not a neuroscientist. They want to understand the patient in front of them and know what to do or say next.

## Order of work

1. **Research first.** Find the best current evidence for the mechanism, the non-drug approaches and the medicines. Prefer meta-analyses, large trials and current Australian guidance (the 2026 Australian and New Zealand schizophrenia guideline, Queensland Health guidelines, RANZCP).
2. **Retrieve every source.** Look each paper up on PubMed and read at least the abstract. Never cite from memory. Record the DOI and PubMed ID.
3. **Then write.** If the evidence does not support a claim you wanted to make, change the claim.
4. **Run `node build.mjs`.** It checks the card. Fix every error.

## Rules

- **No doses, no drug choice, no titration.** Describe what a class of medicine does for this symptom and what to watch for. Point to the Queensland guideline for anything procedural.
- **Nothing patient-specific.** No "if the patient is X, do Y" logic beyond the "get help now" prompts.
- **Grade every mechanism step, every "what helps" item and every medicine item.** Use the grades in `PLAN.md`. When evidence comes from a different population or country, say so in `caveat` and set `region` on the reference.
- **Numbers go in `detail`,** not in the main text. Give sample sizes in plain words ("150 patients"). Take every number from the source you retrieved.
- **Do not overclaim.** There is no separate "what we do not know" section; the grade on each step carries the uncertainty, so grade honestly.
- **Every card has a `changeable` section** and every patient script ends on what helps. A mechanism with no way out reads as a life sentence.
- **Anything a patient hears or reads is said plainly, with no hedging.** No "we think", "may", "it is believed". Unwell people need certainty. Get it by choosing a claim that is true as stated, not by overstating the science: "your brain's alarm is turned up too high" describes the state and is true; "science knows your dopamine is high" is not. The dopamine detail and its grade stay on the nurse's side.
- **Never mark a claim sourced unless the source you retrieved supports it.** If you cannot find a source, set the grade to `unsourced`. That is a correct outcome; an invented or stretched citation is not.
- **Quote nothing at length.** Paraphrase. At most a few words in quotation marks from any source.

## Voice

- Second person, present tense, short sentences. Australian spelling.
- Plain words: "restless", then the term in brackets once if the nurse will see it in the notes: "(akathisia)".
- No acronyms unless spelled out on first use in that card.
- Scripts must sound like a person talking. Read them aloud.
- Warm about the patient, direct with the nurse. No lecturing.
- Titles describe what the nurse sees ("Can't stop talking"), with the clinical term in the subtitle or search terms.

## Fields

| Field | Notes |
|---|---|
| `id`, `group`, `title`, `subtitle` | Must match `cards/_index.json` |
| `search_terms` | Words a nurse would type, including lay words and the clinical term |
| `summary` | Two or three sentences. Ends on the fact that it changes |
| `looks_like` | Four to seven observable behaviours |
| `escalate` | Shown as "Signs that may indicate an escalation; inform a senior". Ungraded; flagged for clinician review |
| `mechanism.steps` | Three to six steps from brain to experience. Each has `head`, `body`, `grade`, `refs`, optional `detail` |
| `changeable` | Headed "This is a temporary state only". Why this state shifts. Graded and referenced |
| `say` | `short` (ten seconds), `longer` (thirty seconds), `if_asked` (hard questions), `avoid` (with `why`) |
| `helps` | Five to eight things a nurse can do this shift. Graded. `caveat` when evidence is borrowed |
| `medicines` | `intro`, then `items` with `head`, `does`, `watch`, `grade`, `refs`, optional `detail` and `caveat` |
| `consider` | What else it could be. Always ask whether it might be true |
| `refs` | Keyed by short id. `cite`, `doi` or `url`, `pmid`, `checked` (`abstract`, `full text`, or `title and scope only`), optional `region` and `note` |
| `deck` | The bedside pair. See below |
| `meta` | Version, date, author, check and review status |

## The bedside pair (`deck`)

Each symptom has two printed A6 cards. The nurse reads theirs, then hands the other to the patient.

**`deck.nurse`**: `see` (three behaviours), `say` (the ten-second script), `do` (four or five actions, one line each), `signs` (three or four escalation signs). Everything on it must already be in the full card.

**`deck.patient`**: `title`, `front` (three or four short paragraphs), `helps_title`, `helps` (four to six lines), `close` (one line).

- 150 words at most. Short sentences. Words a twelve-year-old knows.
- Title it from the inside: what it feels like, never the clinical term ("Feeling unsafe or watched", not "Paranoia").
- Do not require the person to agree they are ill. Say what the experience is like, and say flatly that it is real, well known and common.
- No "we", "us" or "science". To a frightened person each is a faceless other. Say "your nurse".
- One picture in words that carries the idea (here, an alarm turned up too high). Use the same picture on the nurse card.
- End the front on it getting better. End the back on something true and steadying. Promise nothing you cannot guarantee ("our job is to keep you safe", not "you are safe").
- No medicine names, no diagnosis names, nothing that reads as an instruction to accept treatment.
- Everything under "what can help" must be something the person can do themselves, or ask for, today.

## Checking someone else's card

You are the independent check. You did not write it and should not trust it.

1. For each reference: retrieve it yourself. Confirm it exists and the citation is right.
2. For each claim that cites it: does the source say that? In that population? With those numbers?
3. Is each grade earned? Downgrade freely.
4. Is anything a dose, a drug choice or patient-specific? Remove it.
5. Does any script promise something, overclaim, or end without hope?
6. Fix what you can. List what you changed and what you could not resolve at the end of your report.
