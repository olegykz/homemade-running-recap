# Homemade running recap

Put in your running year and get a deck of animated cards that makes fun of it. English and Ukrainian.

**[Make your recap](https://olegykz.github.io/homemade-running-recap/)**

![Three cards from the sample deck](preview.png)

## What it does

- Every field is optional. A card without its number stays out of the deck.
- The jokes follow the numbers. Pay for Strava and The Freeloader becomes The Sponsor.
- Pick a man or a woman, then skin, hair, beard, shirt and shoes. In Ukrainian the card names follow the choice.
- Save a card as a picture or a 10 second MP4, or the whole deck as one video. All are 1080 x 1920, ready for Stories and Reels.
- Save the whole recap as one big picture: the pack, the totals, the QR code and all cards, in the language of the page.
- Leave out the cards you do not want in the deck video and the big picture.
- Fill the form from a Strava archive, `activities.csv`, FIT files or a zip of FIT files.

## Your data

Files are read in the browser. The page has no server and sends nothing you enter.
GPS positions from FIT files are used in memory to measure two distances, then dropped.
Your numbers are saved in the storage of your own browser.
The font comes from Google Fonts.

The page counts how many recaps were made. When you add three numbers of your own or load a file, it sends one +1 to
[GoatCounter](https://www.goatcounter.com), once per browser. Your numbers and your name are not sent.
The page also asks GoatCounter for the total. Local copies are not counted.

## Run it

There is no build step. Open `index.html`, or start a server:

```bash
python3 -m http.server 8000
```

## Change it

| File | What is inside |
|---|---|
| `texts.js` | The cards: texts in both languages, and the data each card needs |
| `deck.js` | The scenes and the card frame |
| `cast.js` | The runner and the snail |
| `back.js` | The back of the pack, the QR code, and the addresses of the page and the repo |
| `poster.js` | The whole recap in one picture |
| `read.js` | Reading CSV, FIT and zip files |
| `save.js` | Saving PNG and MP4. Needs a browser with WebCodecs and H.264 |
| `app.js` | The form and the preview |

To add a card or send an idea, see [CONTRIBUTING.md](CONTRIBUTING.md). The details, also for coding agents, are in
[AGENTS.md](AGENTS.md). `check.html` draws every card with many sets of numbers and lists problems.

`index.html?step=N&card=night&lang=uk` draws one frame, N/30 seconds into the loop. It is meant for making videos.
Add `&sample` to use the sample numbers and leave your own draft aside.

## Your own copy on GitHub Pages

It is free and needs no tools. Everything happens on the GitHub site.

1. Press **Fork** at the top of this repo.
2. In your fork open `back.js`, press the pencil and change the line with `window.Site`:

   ```js
   window.Site={lang:'',page:'https://YOUR-NAME.github.io/homemade-running-recap/',repo:'https://github.com/YOUR-NAME/homemade-running-recap',count:''};
   ```

   | Setting | What it does |
   |---|---|
   | `lang` | Optional. The first language of the page: `'en'` or `'uk'`. Empty follows the browser of the visitor |
   | `page` | The address of your page, with `/` at the end. The QR code leads there |
   | `repo` | The link to the code |
   | `count` | Your own [GoatCounter](https://www.goatcounter.com) address. Empty turns the counter off |

3. Open **Settings**, then **Pages**. Under **Build and deployment** choose **Deploy from a branch**, then `main` and `/ (root)`,
   and press **Save**.
4. Wait a minute or two and open `https://YOUR-NAME.github.io/homemade-running-recap/`.

If you rename the repo, the last part of the address changes too. Update `page` and `repo`.
For the picture that shows up when people share your link, change `og:image` in `index.html` in the same way.

A visitor can always switch the language, and the page remembers it. To send a link in one language, add `?lang=en` or `?lang=uk`.

To use the counter, sign up at GoatCounter, put your address into `count`, and turn on
"Allow adding visitor counts on your website" in its settings.

## Jokes

Laugh at habits. Never at a body, weight or looks. The last story card stays kind.

This is a parody made for fun. It is not connected with Strava. Code is under the MIT license.
