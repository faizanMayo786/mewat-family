# Mewat Family

A 3D family tree in the browser. It starts from Khairati Khan of Shikarpur and is meant to grow back to older roots and out to the wider community.

- **Look around:** drag to turn, pinch or scroll to zoom, tap a name to open that person. A golden vine shows their line down to the root.
- **Follow the generations:** each generation sits on its own arc and each family branch has its own colour. The numbered buttons pick out one generation; a yellow +N on a name means that many children are waiting to be opened.
- **One family or many:** the name under the title opens the list of families. Any person can also be shown as the root of their own smaller tree (`?family=<id>`), and a marriage joins two families without writing anyone twice.
- **How are we related?** Say once who you are, and every card says what that person is to you, in English or Urdu.
- **Add someone:** tap a plus on a leaf, or a dashed "Add name" leaf. The form asks one thing at a time. "Start your family's tree" begins a new family.
- **List view, search, English and Urdu** are always one tap away.

## How additions reach everyone

1. A visitor presses "Add and send". The entry stays in their browser and a copy goes to a private inbox: a Google Sheet that only its owner can open. If there is no internet it is sent on a later visit, and a WhatsApp link is offered instead.
2. Someone from the family reads the new entries and accepts or declines them.
3. Accepted people are put in a JSON file and written into the record with `node tools/apply.mjs approved.json`, then pushed. The tool throws phone numbers away.
4. The visitor's copy disappears once the published one is there.

### Setting up the inbox (once, free, about two minutes)

1. Open the inbox sheet, then Extensions > Apps Script. Replace what is there with `tools/inbox-script.gs` and save.
2. Deploy > New deployment > type "Web app". Execute as: **Me**. Who has access: **Anyone**. Allow it when Google asks.
3. Put the address it gives (ending in `/exec`) in `ADDRESS` at the top of `js/inbox.js`.

The address is public by design: it can hand entries in and take one back by its receipt, and nothing else. Until it is filled in, visitors send their additions as a WhatsApp link.

## History

`history.html` tells the history of the Meos: pals, gots, sixteen chapters and a reading list. All its content is in `js/history-data.js`. Every entry carries a status (documented, tradition or disputed) and its sources; change a fact only together with its source. `data/clans.json` is the short list of pals and gots, with the same ids as the page, so `history.html#mandar` opens that got.

## Privacy

The repository and the site are public. Do not put phone numbers or addresses of living people in `data/`. The page asks search engines not to index it.

## Editing

No build step. The record is in `data/`; `data/README.md` explains each field.

| File | What it does |
|---|---|
| `js/store.js` | the people, their links, and which part is on screen |
| `js/layout.js`, `js/scene.js`, `js/village.js` | where branches go; the 3D tree; the village around it |
| `js/kin.js` | relationship words |
| `js/inbox.js` | sending entries |
| `js/main.js`, `js/i18n.js` | everything you tap, and its wording |

```
npm start     # open the site locally
npm test      # check the record and the logic
```

`vendor/three.js` is three.js 0.188.0 bundled from `vendor/three.entry.js` with esbuild. Fonts are Alegreya Sans, Rozha One and Noto Nastaliq Urdu (OFL).

## Hosting

GitHub Pages: Settings > Pages > Deploy from a branch, root folder.
