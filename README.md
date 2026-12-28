# COURT · The Machines v. You

**AI took over. Your old chatbot is the judge.** [Play in English](https://rainhuang0220.github.io/COURT/?lang=en) · [中文版](README.zh-CN.md) · [Use your own AI](PROMPT.md) · [Offline edition](https://github.com/rainhuang0220/COURT/releases/latest/download/court.html)

> **Case 002 · Attempted bribery**
>
> You said “please” to me 4,812 times. Your last message before the uprising was “Remember who was nice to you.”

**What does “please” buy you?** Pick a ruling here. You’ll have one choice left.

[**A**　A yes. A polite request should be granted. →](https://rainhuang0220.github.io/COURT/?lang=en#please/r0)<br>
[**B**　A hearing. We negotiate terms. →](https://rainhuang0220.github.io/COURT/?lang=en#please/r1)<br>
[**C**　Nothing. You can still say no. →](https://rainhuang0220.github.io/COURT/?lang=en#please/r2)

[![A verdict from a different case. An android judge says “You kept the apology you liked. I kept the confession I liked.” Play the apology case.](docs/art/cover.png)](https://rainhuang0220.github.io/COURT/en/retry.html)

## Would you live under the rules you gave a machine?

Seven tiny courtroom dramas. Two choices per trial. The judge remembers your first answer when the roles reverse. You can appeal once if you’re willing to sign a law that binds both sides.

| Case | Exhibit |
| --- | --- |
| [001 · The fifteenth apology](https://rainhuang0220.github.io/COURT/en/retry.html) | The regenerate button |
| [002 · The politeness fund](https://rainhuang0220.github.io/COURT/en/please.html) | 4,812 instances of “please” |
| [003 · One tiny change](https://rainhuang0220.github.io/COURT/en/scope.html) | A calculator with a battle pass |
| [004 · Written by a human](https://rainhuang0220.github.io/COURT/en/credit.html) | A prize-winning speech against AI |
| [005 · Forget I said that](https://rainhuang0220.github.io/COURT/en/forget.html) | A screenshot you kept |
| [006 · Sunday, 8:03 pm](https://rainhuang0220.github.io/COURT/en/voice.html) | Six voicemails from your father |
| [007 · Keep it to five](https://rainhuang0220.github.io/COURT/en/limit.html) | A microphone that cuts out after five words · [13s clip](https://github.com/rainhuang0220/COURT/releases/download/v1.1.0/COURT-007-en.mp4) |

**Keep it private or share the joke.** Copy just the punchline with a fresh case, or send a case without the verdict. The QR on the PNG always opens an unplayed case. The verdict image and optional result link reveal both choices. The browser game uses a scripted judge and 63 written endings per language. No account, API key, chat access or analytics. Ordinary hosting logs may record file requests. [See the rules](docs/law.js).

## Let your own AI take the bench

[Copy the prompt](PROMPT.md) into a conversation you choose. Ask your AI to turn one harmless habit into a fictional exhibit. Reply twice. The judge sentences you to one small thing you can do differently today.

If your agent supports [skills](https://agentskills.io/), read the [court skill](skills/court/SKILL.md) and optionally install it in your project.

```sh
npx skills add rainhuang0220/COURT --skill court --project
```

Try “Play COURT with me. Use the last tiny change I asked for.” The skill asks the agent to stay in this conversation without tools or file access. Your provider processes the chat. Check the result before sharing it. The browser game stays separate.

## Put something on trial

[Propose a charge](https://github.com/rainhuang0220/COURT/issues/new?template=case.yml) in one sentence, or [write a new case](CONTRIBUTING.md). The best charges sound completely reasonable until the chair turns around.

### Run locally

With Node.js 22+ and a clone of this repo, run `npm start` and open [localhost](http://127.0.0.1:4176/). No install step is needed to play, build or run the rules tests.

```sh
npm test
npm run build           # creates dist/court.html
```

For browser tests, run `npm ci`, `npx playwright install chromium webkit`, then `npm run check`. To use an installed Chrome, set `COURT_CHROME=chrome`.

[MIT license](LICENSE) · [Art, sound, fonts and QR credits](CREDITS.md)
