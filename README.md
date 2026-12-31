# Mewat Family

A 3D family tree in the browser. It starts from Khairati Khan of Shikarpur and is meant to grow back to older roots and out to the wider community.

- **Look around:** drag to turn, pinch or scroll to zoom, tap a name to open that person. A golden vine shows their line down to the root.
- **Follow the generations:** each generation sits on its own arc and each family branch has its own colour. The numbered buttons pick out one generation; a yellow +N on a name means that many children are waiting to be opened.
- **Add someone:** tap a plus on a leaf, or a dashed "Add name" leaf. The form asks one thing at a time.
- **List view, search, English and Urdu** are always one tap away.

## How additions reach everyone

The site is static, so a visitor's additions are kept in their own browser. "Send to family" makes a link that carries them. To publish them, open the link, check the people, and copy them into `js/data.js`.

## Privacy

The repository and the site are public. Do not put phone numbers or addresses of living people in `js/data.js`. The page asks search engines not to index it.

## Editing

No build step. All family details are in `js/data.js`; the comment at the top explains each field.

```
npm start     # open the site locally
npm test      # check the record and the add/send logic
```

`vendor/three.js` is three.js 0.188.0 bundled from `vendor/three.entry.js` with esbuild. Fonts are Alegreya Sans and Noto Nastaliq Urdu (OFL).

## Hosting

GitHub Pages: Settings > Pages > Deploy from a branch, root folder.
