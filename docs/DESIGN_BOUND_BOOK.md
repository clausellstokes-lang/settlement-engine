# The bound book: how formal a surface is, and how a picture meets the page

The whole site should look as if it were bound in one volume. This file holds the few rules for that which are also declared as
data in `src/design/boundBook.js`. Everything else about the look stands in [`BRAND_AND_STYLE.md`](BRAND_AND_STYLE.md): the
colours, the three steps of paper, the lines, the torn edges, the times and what may move. Where the two differ, the guide is
right.

## 1 The frame sets the tone of the sentence

The more formal a surface looks, the more formal the words on it have to be. An ornate card with "Severity 45%" in it promises one
thing and says another. `SURFACE_REGISTERS` names four surfaces.

| Surface | What it is | Lowest tone of its words | Small labels on it |
|---|---|---|---|
| `chrome` | The frame: head, foot, menus, bars | A label | Anything, figures included |
| `parchment` | An ordinary page | A plain sentence | Anything, figures included |
| `manuscript` | A card that looks like a page of a chronicle | The voice of a chronicle | A word, a date or a state. An exact figure only as a note under the mouse |
| `ceremonial` | A solemn page, a rare thing | The most formal voice | As on `manuscript` |

A state is given as a word ("Grave"), a time as a date in the world of the settlement.

## 2 How a picture meets the page

`SEAM_KINDS` names four ways, and `ARTWORK_SURFACE_MANIFEST` says which one each place with a picture uses. A new place with a
picture gets a row there.

| Name | What it is |
|---|---|
| `letterbox` | The picture lies between two hard bands, like the scene at the head of the home page. |
| `feather` | The picture fades into the page. |
| `plate` | The picture stands in the text with straight edges. |
| `edge` | A torn edge. The list still calls this one unused. The sheets of the site have a torn edge all the same; it is made in `src/design/paperEdge.js` and described in the guide, section 5. |

## 3 Steps of paper

`PARCHMENT_STEPS` in `src/design/tokens.js` holds three tones: the page, a card, a card inside a card. There is no fourth. A shadow is not
a step: paper on paper throws none. Contrast is worked out on the tone the words stand on, not on the page.

## 4 Movement

`MOTION` in `src/design/tokens.js` holds four names: `none` for most things, `settle` for a part that comes to rest once, `reveal` for a
solemn page, `scrub` for a film that follows the scrolling. Each names what stands there for a reader who asked for less movement. The guide,
section 10, has the times and the movements of ink.

## 5 What stays as it is

- The first letter of a name where a person has no picture.
- The line in italics at the foot of the site.
- Titles and lines in the slant of Lora.
- The paintings themselves.
- The muted gold.

## 6 What holds the rules

- `tests/design/boundBookSubstrate.test.js` holds the names, the steps of paper and their contrast, and that every place in the two lists is
  still there.
- `npm run audit:bound-book` counts where a colour of paper or a movement is still written by hand. It reports and stops nothing.
- `tests/docs/brandAndStyle.test.js` holds the values in the guide.
