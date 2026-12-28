# Write a case

Start with [one sentence](https://github.com/rainhuang0220/COURT/issues/new?template=case.yml). English or Chinese works. A public issue is visible to everyone. Invent the details and omit chat logs, names and identifying information.

## The two-choice test

1. Show one ordinary habit in a ridiculous amount of detail. A time, a number or an object helps.
2. Give the player a rule to set. Each option should sound defensible.
3. Put the same player on the receiving end of that rule. Keep the stakes comparable.
4. Read the verdict without the preceding screens. Can a stranger understand the joke? Can a player point to the choice that caused it?

Example premise for a new case — the human enforces a five-word limit on the AI. The judge grants the defendant five words to explain a complicated mistake.

## Add it to the game

Append a unique lowercase ID to `docket` in [law.js](docs/law.js) and append an object to [cases.js](docs/cases.js). Keep published IDs and choice indices stable. Use plain text, never HTML. Include both languages, with natural wording in each. Filings in either language can be discussed before translation.

- `exhibit`, `law` and `rules` form the first screen. `turn`, `final` and `rights` form the second.
- Keep `rules`, `rights` and `labels` in the same logical order. The person with power decides at index 0, a shared process at 1, the affected party at 2. Display positions vary.
- Write nine short `orders` in the following order. Aim for 105 English characters or 42 Chinese characters each. The computation is `3 * rule + plea`.

| Rule for the machine ∖ defense requested | Authority | Shared process | Affected party |
| --- | --- | --- | --- |
| Authority | Guilty under own rule | Double standard | Double standard |
| Shared process | Pardoned | Acquitted | Double standard |
| Affected party | Pardoned | Pardoned | Dismissed |

- The appeal uses `record`, `question` and three `pleas`. Each plea pairs an excuse with the judge’s reply. The last choice sets one rule for both parties.
- Add a case link to both READMEs. Run `npm run check` after following the [setup instructions](README.md#run-locally). Check the verdict image on a phone. Scan the code and verify it leads to the blank case.

The matrix is a dramatic convention for this fictional court. It offers no legal or psychological assessment.
