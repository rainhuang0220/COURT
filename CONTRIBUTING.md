# Working on COURT

The game starts with one message to the player’s own AI. Preserve that simplicity. Judge a small event the assistant can genuinely remember. Keep the player’s private information out of the judgment. Let each assistant choose what to say.

- The short message and the content of `agent.md` live in [judge.js](docs/judge.js). Run `npm run readme` to regenerate the attachment, skill and prompt page. If the short message changes, update both READMEs.
- [judgment.js](docs/judgment.js) draws the verdict in the browser. A URL fragment contains just a language, the outcome, a memory and a closing line. Keep user text out of network requests, storage and markup. A shared QR must open the start page.
- Use fictional examples for public contributions. Never submit a chat export or private verdict.

## Check your changes

Use Node.js 22 or later. Run `npm start` and open [localhost](http://127.0.0.1:4176/). The site and `npm test` require no packages. For the full browser suite, run `npm ci`, `npx playwright install chromium webkit` and `npm run check`. Set `COURT_CHROME=chrome` to use installed Chrome.

The release contains `agent.md` and a standalone `court.html`. Run `npm run build` to create both in `dist/`. Open the HTML file and use **Have a poster link?** to save an AI judgment offline. Only the player’s own AI has access to their conversation.

## Archived two-choice game

The [English](play/cases.md) and [Chinese](play/cases.zh-CN.md) case files remain available for existing links. The standalone archive builds as `dist/classic.html`.

Start with [one sentence](https://github.com/rainhuang0220/COURT/issues/new?template=case.yml). English or Chinese works. A public issue is visible to everyone. Invent the details and omit chat logs, names and identifying information.

## The two-choice test

1. Show one ordinary habit in a ridiculous amount of detail. A time, a number or an object helps.
2. Give the player a rule to set. Each option should sound defensible.
3. Put the same player on the receiving end of that rule. Keep the stakes comparable.
4. Read the verdict without the preceding screens. Can a stranger understand the joke? Can a player point to the choice that caused it?

In [case 007](https://rainhuang0220.github.io/COURT/en/limit.html), the human enforces a five-word limit. The first five words of their appeal are “With the greatest possible respect.”

## Add it to the game

Append a unique lowercase ID to `docket` in [law.js](docs/law.js) and append an object to [cases.js](docs/cases.js). Keep published IDs and choice indices stable. Use plain text, never HTML. Include both languages, with natural wording in each. Filings in either language can be discussed before translation.

- `exhibit`, `law` and `rules` form the first screen. `turn`, `final` and `rights` form the second.
- `headline` is the question on the invitation image. Use a line break where Chinese text should wrap. Write `confession` and `reversal` in the first person. Together they should explain the case to someone who sees only the verdict. Each gets one line on the poster, at most 44 English or 21 Chinese characters.
- End the poster with `invitation`, one short question a stranger can answer without opening the game. Keep it to 34 English or 15 Chinese characters.
- Keep `rules`, `rights` and `labels` in the same logical order. The person with power decides at index 0, a shared process at 1, the affected party at 2. Display positions vary.
- Write nine short `orders` in the following order. Aim for 105 English characters or 42 Chinese characters each. The computation is `3 * rule + plea`.

| Rule for the machine ∖ defense requested | Authority | Shared process | Affected party |
| --- | --- | --- | --- |
| Authority | Guilty under own rule | Double standard | Double standard |
| Shared process | Pardoned | Acquitted | Double standard |
| Affected party | Pardoned | Pardoned | Dismissed |

- The appeal uses `record`, `question` and three `pleas`. Each plea pairs an excuse with the judge’s reply. The last choice sets one rule for both parties.
- Add a case link to both archived case tables. Run `npm run cards -- yourcaseid` to generate static invitations. Use a system with Chinese fonts, then check both previews. Run `npm run check`. Scan the verdict image on a phone and verify it leads to the blank case.
- The first trial in each archived case list and the [playable Markdown files](play/en/scope.md) come from [the same case data](docs/cases.js). Run `npm run readme` after writing or changing a case. Link both its web and Markdown editions in the case tables.

The matrix is a dramatic convention for this fictional court. It offers no legal or psychological assessment.
