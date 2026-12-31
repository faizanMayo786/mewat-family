# The family record

`index.js` lists the families. Each family has one file in `families/`, named after the oldest ancestor known when it was started. If an older one is found later, the file keeps its name and the tree simply starts higher.

| Field | Meaning |
|---|---|
| `id` | short and unique across **all** families; never changed once published, because links use it |
| `name` | `{ en, ur }`; left out for someone known to exist but not yet named |
| `sex` | `m` or `f` |
| `parent` | id of one parent (the one through whom the person was recorded); none for the oldest ancestor |
| `spouseOf` | id of the husband or wife |
| `late` | `true` only when the family has said so |
| `clan` | got or pal, **only** when that family's own people have said it |
| `facts` | short lines: `{ k: 'work'/'study'/'place'/'service', en, ur }` |
| `story`, `confirm` | `{ en, ur }`; `confirm` is something a relative should check |

A person may have both `parent` and `spouseOf`. That is how two families join: she stays in her
father's file with `spouseOf` pointing at her husband in the other file, and both files list each other in `links`.
Nobody is ever written down twice.

This repository is public. **Never put phone numbers or addresses of living people here.**
