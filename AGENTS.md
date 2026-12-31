# Guide for coding agents

This page turns a running year into a deck of funny animated cards. It is a parody of the recaps that sports apps make.
People also find this file useful. The short version for them is `CONTRIBUTING.md`.

## Ground rules

- Plain scripts and SVG. No build step, no packages, no frameworks.
- Everything runs in the browser. Never add a server, analytics or any request that carries what a person typed.
- GPS stays inside `read.js`. Only distances leave it. No maps, coordinates, street names or homes in cards, texts or tests.
- Never commit activity files. Sample numbers in `app.js` are made up, so keep them made up.
- Never draw the logo of a sports app or copy its layout.
- Keep the diff small. Do not reformat lines you did not change: the lines are long on purpose.
- A comment is for a trap that the code hides. Most changes need none.

## Files

| File | What is inside |
|---|---|
| `texts.js` | `CARDS`: what each card needs and says, in both languages |
| `deck.js` | `scenes`, card colours in `skin`, the order, the frame |
| `cast.js` | `Cast.runner`, `Cast.back`, `Cast.snail` |
| `app.js` | The form fields in `GROUPS`, the page, saving |
| `read.js` | Year totals from Strava CSV, FIT and zip |
| `save.js` | PNG and MP4 |
| `back.js` | `Site`: addresses, counter, first language. The QR code |
| `poster.js` | `Poster.card`: all cards in one picture, with totals and a title in both languages |
| `check.html` | Draws every card and the poster with many sets of numbers and lists problems |

They load as global scripts in the order given at the end of `index.html`.

## The joke

- One habit per card. The runner is serious and never knows it is funny. No winking.
- Laugh at habits. Never at body, weight, looks, age or speed.
- The card is loud and proud, the achievement is small. The number makes the joke, so the joke has to be true for that number.
- Every card has a text for its odd cases: zero, one, a lot. Leave the card out when it has nothing to say.
- The last story card, `ending`, is the kind one. No jokes there.
- One gag, readable in one second without the text.
- Write both languages. A joke may differ between them. Translate the idea, never word by word.
- Short words. Plain hyphens only, no long dashes.

## Add a card

**1. The data.** Skip this step if the form already has the number. Add a row to a group in `GROUPS` in `app.js`:

```js
['coffee','num','Runs that ended at a cafe','Забігів, що скінчились у кав’ярні','14']
```

It is `[id, kind, English label, Ukrainian label, made-up sample]`. Kinds: `num`, `pace` (`5:20`), `time` (`3:59`), `year`, `text`.
In `values` add the id to the list of whole numbers if it is a count. If it cannot be more than another field, add the pair
to the next list. If files have the number, fill it in `sum` in `read.js` under the same id.

**2. The scene.** Add a function at the end of `scenes` in `deck.js`, and its colours at the end of `skin`. Both must land at
the same index. That index is the scene number. Numbers are fixed names, so never move the old ones. Put the number where the
card should appear in `order`.

```js
(t,x)=>sky('#FFF0D0')+hills(t*36,'#E8B878',W)+road(t*128,'#D9A066')+man(200,.62,t*1.2)
```

```js
{col:'#8A5A2B',bg:'#CFE8D5',zig:'#BADBC2'}
```

`col` is the card, `bg` the page behind it, `zig` its pattern. `ink` is the text colour, white if left out.

**3. The texts.** Add an entry to `CARDS` in `texts.js`:

```js
{id:'coffee',scene:16,ask:'coffee',has:v=>v.coffee>0,
 en:(v,f)=>({name:'The Coffee Runner',line:'The finish line serves flat whites.',rare:['ROASTED','medium'],foot:'The run was a detour.',
  rows:[['Cafe finishes',f.num(v.coffee)],v.runs>0&&['All runs',f.num(v.runs)],['Pace','to the counter','negative split']]}),
 uk:(v,f)=>({...})},
```

- `ask` is the form field to open when the card is missing. `has` says when there is enough data.
- `v` has every field as a number, or `null` when it is empty. Check for `null` before you use a value.
- `rows` has up to three plates: two halves, then a wide one as `[label, value, side note]`. A falsy row is left out.
- `rare` is the sticker: a big word and a small line. `foot` is the line under the card.
- Any other key goes to the scene as `x`, for example the text on a sign.
- `f.num`, `f.km`, `f.m`, `f.pace`, `f.time` format numbers. `f.count(n, forms)` adds the word: two forms in English,
  four in Ukrainian (`['забіг','забіги','забігів','забігу']`). `f.g(man, woman)` picks the Ukrainian form for the chosen runner.

**4. The form.** If the card uses more fields than `ask`, add them to the map in the `focusin` listener in `app.js`,
so a click on the field shows the card.

## Scenes

A scene gets `t` from 0 to 10 seconds and returns SVG text. Same `t`, same picture: no `Math.random`, no clock, no state.

- **The loop closes.** The picture at 10 is the picture at 0. Whole numbers of steps, hills and road marks fit into 10 seconds.
  With `hills(t*36)`, `road(t*128)` and `man(..., t*1.2)` they do.
- **The picture at 8 seconds** is the one that people save. The gag and the runner have to be in it. If they cannot be,
  change `still` in `deck.js`.
- **The first frame** is the cover of the video. Never leave it empty.
- **The window** is x 24 to 336, y 84 to 286. The ground is at y 262 (`G`). The name plate covers the picture from y 269.
- The sticker covers x 30 to 180, y 100 to 160 from 4.4 seconds. The black tab covers x above 208, y below 108.
  Keep faces out of both.
- Instagram hides the top 13% and the bottom 18% of the screen.
- Text is 13 units or more. Text in a scene comes from `x`, in both languages. `T(..., {max})` shrinks it to fit.
- Flat colours, black outlines (`K`), no gradients, no blur, few objects.
- An `id` inside a scene has to be unique in the whole page.

Helpers in `deck.js`: `sky`, `hills`, `road`, `tree`, `house`, `shape`, `rect`, `plate`, `T`, `g`, and for time `ss` (smooth step),
`ease`, `back2` (a small overshoot), `wave`, `mod`, `track` (adds up a changing speed).

The poster uses the same picture at `still`. It cuts off the page of the card, which is the first full `rect` and the pattern right
after it. Keep these two first in every card.

## The runner

`man(x, size, stride, options, theme, flip, ground)` puts the runner with feet on the ground. `stride` counts full strides,
two steps each. Options: `walk` and `still` from 0 to 1, `lean` and `head` in degrees, `wide` for wide eyes, `arms` with
`armMix`, two pairs of upper and lower arm angles.

The person who uses the page picks the runner: man or woman, skin, hair, beard, shirt, shoes. So a scene never draws its own
runner and never assumes a beard, a ponytail or a colour. `me` has sweat drops, `dry` has none.

## Check your work

```bash
python3 -m http.server 8000
```

1. Open `http://localhost:8000/check.html`. It has to end with "No problems".
2. Pick your card there and look at the frames. Try both languages and both runners.
3. Open the page itself. Clear all, fill only the fields of your card, and see that it shows up.
4. Save the card as a picture and as a video.
5. Look at the browser console. It has to be empty.

The browser caches scripts. Reload without the cache after a change.

## Language

`Site.lang` in `back.js` sets the first language: `en`, `uk`, or empty to follow the browser. A choice made on the page is
remembered and wins. A link with `?lang=uk` wins over both.

A third language is a bigger change. `formats` and every card in `texts.js`, `UI`, `GROUPS` and `LOOKS` in `app.js` all know
only two. Open an issue before you start.

## Commits

Say why in a sentence or two. One card per pull request.
