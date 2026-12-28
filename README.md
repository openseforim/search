# Open Seforim: search in all the works

The page <https://openseforim.org/search/>: one search in all the works of [Open Seforim](https://openseforim.org/), in the original and in English. It runs in the browser, without a server.

- `scripts/build_index.py` makes the index from the `search.json` of each work (made by the work's own build). The index is cut into small files; one question reads about 0.4 MB of them. The first lines of the script describe the files and the rules for the words: Hebrew prefixes, full and short spelling, English stems, names by their sound.
- `site/library.js` is the search, with the same rules. A change of a rule goes into both files. `PAIRS` in it joins names that no rule can join (Rambam, Maimonides): add a line when a search fails.
- `site/page.js`, `index.html`, `search.css`: the page.
- `test/`: three sets of questions with the right passages as regular expressions. `queries-c.json` was written by an agent that did not see the search; do not tune the search on it.
- `.github/workflows/build.yml` builds the index from the live works and publishes the page, each day and after each push. The index is not in git.

Local preview: build the index (`py -3.13 -I scripts/build_index.py <folder with <slug>.json> <works.json> site/index`), then `openseforim-site/tools/serve_all.py`, and open `/search/`.

The texts in the index have the licenses of the works: CC BY-SA 4.0 for the texts and translations of Open Seforim. The code: MIT.
