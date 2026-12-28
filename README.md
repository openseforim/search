# Open Seforim: search in all the works

The page <https://openseforim.org/search/>: one search in all the works of [Open Seforim](https://openseforim.org/), in the original and in English. It runs in the browser, without a server.

- `scripts/build_index.py` makes the index from the `search.json` of each work (made by the work's own build). The index is cut into small files; one question reads about 0.4 MB of them. The first lines of the script describe the files and the rules for the words: Hebrew prefixes, full and short spelling, English stems, names by their sound.
- `site/library.js` is the search, with the same rules. A change of a rule goes into both files. `PAIRS` in it joins names that no rule can join (Rambam, Maimonides): add a line when a search fails.
- `site/page.js`, `index.html`, `search.css`: the page. `site/show.js`: the words around a found place, and what the reader's page needs to mark them.
- **The search panel inside a work** (`assets/os.js` of the site) uses the same index: it imports `/search/library.js` and `/search/show.js` and asks `search(q, { only: slug })`. So keep these names, `few`, `read`, `excerpt`, `toFind` and the fields of the result, or change `os.js` too, and publish this repository first. "Also inside words" in the panel does not use the index: it loads the work's own `search.json` and compares letter by letter.
- **A work can be newer than the index** (made once a day). The passage IDs never change, so a hit still opens at the right place; new words are found by "Also inside words" until the next build. When a work is not in the index, or the index does not load, the panel takes that way by itself. To have the index at once, start the workflow `build` by hand.
- `test/`: three sets of questions with the right passages as regular expressions. `queries-c.json` was written by an agent that did not see the search; do not tune the search on it.
- `.github/workflows/build.yml` builds the index from the live works and publishes the page, each day and after each push. The index is not in git.

Local preview: build the index (`py -3.13 -I scripts/build_index.py <folder with <slug>.json> <works.json> site/index`), then `openseforim-site/tools/serve_all.py`, and open `/search/`.

The texts in the index have the licenses of the works: CC BY-SA 4.0 for the texts and translations of Open Seforim. The code: MIT.
