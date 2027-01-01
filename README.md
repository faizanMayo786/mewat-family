# Mewat Family

A 3D family tree in the browser. It starts from Khairati Khan of Shikarpur and is meant to grow back to older roots and out to the wider community.

- **Look around:** drag to turn, pinch or scroll to zoom, tap a name to open that person. A golden vine shows their line down to the root.
- **Follow the generations:** each generation sits on its own arc and each family branch has its own colour. The numbered buttons pick out one generation; a yellow +N on a name means that many children are waiting to be opened.
- **One family or many:** the name under the title opens the list of families. Any person can also be shown as the root of their own smaller tree (`?family=<id>`), and a marriage joins two families without writing anyone twice.
- **How are we related?** Say once who you are, and every card says what that person is to you, in English or Urdu.
- **Add someone:** tap a plus on a leaf, or a dashed "Add name" leaf. The form asks one thing at a time. "Start your family's tree" begins a new family.
- **List view, search, English and Urdu** are always one tap away.

## How additions reach everyone

1. A visitor presses "Add and send". The entry stays in their browser and a copy goes to the family's database (Firebase project `mewat-family`, free plan) with the status `pending`. If there is no internet it is sent on a later visit, and a WhatsApp link is offered instead.
2. The owner looks at it in the [Firebase console](https://console.firebase.google.com/project/mewat-family/firestore/databases/-default-/data) under `entries`. Who sent it, and any phone number, is under `private` with the same id.
3. To accept it, change `status` from `pending` to `approved`. The website shows it to everyone from the next time the page is opened. To decline it, write `declined`.
4. Now and then `node tools/apply.mjs` writes approved entries into the files in `data/`, and they are pushed.

Nobody can edit the tree. The rules in `tools/firestore.rules` let a visitor hand something in and nothing else: no changing, no deleting, no approving, and no reading of anything that is not approved. After changing that file, paste it in the console under Rules and publish. A sender who takes something back leaves a note under `withdrawn`.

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
| `js/inbox.js` | sending entries, and reading approved ones |
| `js/main.js`, `js/i18n.js` | everything you tap, and its wording |

```
npm start     # open the site locally
npm test      # check the record and the logic
```

`vendor/three.js` is three.js 0.188.0 bundled from `vendor/three.entry.js` with esbuild. Fonts are Alegreya Sans, Rozha One and Noto Nastaliq Urdu (OFL).

## Hosting

GitHub Pages: Settings > Pages > Deploy from a branch, root folder.
