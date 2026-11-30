# VeeJay

VeeJay is an independent poetry journal with a reading archive and a private writing studio. It uses native HTML, CSS and JavaScript and runs on GitHub Pages without a build step.

## Run locally

From the repository root, run `python3 -m http.server 3000` and open `http://localhost:3000/`. The JavaScript modules need an HTTP server.

## Publish a poem

Add an approved poem to `js/poems.data.js` with a unique `id`, a title, an ISO date, a collection, tags and the full text. Keep the line breaks and indentation in the text. Entries with blank content or a single `...` placeholder stay out of the public archive.

## Use the studio

The studio autosaves the current draft in this browser. Saving a private poem files it in the private archive. Open it again to revise it. Drafts, saved poems, themes and reading lists belong to the current browser profile and site address. Download text copies before clearing browser data or moving to another browser. The studio previews the selected square, portrait or story PNG using the same layout as the downloaded image.

## Deploy to GitHub Pages

The production site serves the root of `main`. Merge the reviewed redesign into `main` to trigger the existing Pages deployment. When GitHub reports the deployment is complete, verify the [production journal](https://jurpiity-j.github.io/VeeJay_PoetryWeb/) and refresh a direct link such as `#/editor` or `#/library`.

For release checks, open Home, Archive, Collections and Studio in both themes at phone and desktop widths. Check draft recovery after reload, private saving and revision, focus mode, the reading list, and all three image exports. Keep any browser-test fixtures out of the published data file.

Instrument Serif is distributed under the [SIL Open Font License](assets/fonts/OFL-Instrument-Serif.txt). The calla lily cover is generated artwork.
