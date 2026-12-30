# Add something of your own

Jokes, drawings, fixes and better Ukrainian or English are all welcome.

## An idea, no code

Open an [issue with a card idea](../../issues/new?template=card-idea.yml). A good one has a habit that many runners know,
a number that proves it, and a picture that is funny without the text.

## A card

1. Fork the repo and start a server: `python3 -m http.server 8000`.
2. Follow "Add a card" in [AGENTS.md](AGENTS.md). It takes three edits: a scene, its texts, and a form field if you need a new number.
3. Open `http://localhost:8000/check.html` and fix what it lists.
4. Send a pull request with a picture of the card. The page has a button that saves one.

If you do not write Ukrainian, send the English text and say so. Someone will help.

You can also give the repo to a coding agent. It will find the rules in `AGENTS.md` by itself.

## What gets in

- The joke is about a habit. Never about a body, weight, looks, age or speed.
- The card works for everyone who has the number, with any runner they pick.
- No logos of sports apps, no maps, no places where people live.
- No packages, no build step, nothing that sends what people type.
- No activity files and no real numbers of a person in the code.

Want a card that is only for you or your club? Keep it in [your own copy](README.md#your-own-copy-on-github-pages).

Your code goes in under the MIT license.
