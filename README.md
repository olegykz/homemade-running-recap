# Homemade running recap

Put in your running year and get a deck of animated cards that makes fun of it. English and Ukrainian.

**[Make your recap](https://olegykz.github.io/homemade-running-recap/)**

![Three cards from the sample deck](preview.png)

## What it does

- Every field is optional. A card without its number stays out of the deck.
- The jokes follow the numbers. Pay for Strava and The Freeloader becomes The Sponsor.
- Pick a man or a woman, then skin, hair, beard, shirt and shoes. In Ukrainian the card names follow the choice.
- Save a card as a picture or a 10 second MP4, or the whole deck as one video. All are 1080 x 1920, ready for Stories and Reels.
- Leave out the cards you do not want in the deck video.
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
| `read.js` | Reading CSV, FIT and zip files |
| `save.js` | Saving PNG and MP4. Needs a browser with WebCodecs and H.264 |
| `app.js` | The form and the preview |

To add a card, draw a scene in `deck.js` and add an entry to `CARDS` in `texts.js`.
A scene is a function of time over a 10 second loop.

In a fork, change the addresses at the top of `back.js`. The QR code follows them.
Set `count` to your own GoatCounter address, or to an empty string to turn the counter off.

`index.html?step=N&card=night&lang=uk` draws one frame, N/30 seconds into the loop. It is meant for making videos.

## Jokes

Laugh at habits. Never at a body, weight or looks. The last story card stays kind.

This is a parody made for fun. It is not connected with Strava. Code is under the MIT license.
