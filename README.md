# VeeJay — Independent poetry journal

A reader-first literary archive and private writing studio, built with native HTML, CSS and JavaScript for GitHub Pages.

## Run locally
Serve the repository with `python -m http.server 8000` and open http://localhost:8000. ES modules require HTTP rather than opening index.html directly.

## Publishing
Edit js/poems.data.js to publish an approved poem with a unique id, title, date, collection, tags and full content. Placeholder entries are hidden. Never put private drafts into this public file without approval.

## Private studio
Drafts, saved private poems, theme preferences and reading lists use browser localStorage. They are not synchronized or publicly published. Download text backups before clearing browser data. PNG export uses native canvas in square, portrait and story dimensions.

## Release checks
- Open every route on desktop and mobile; check keyboard navigation and both themes.
- Save a draft, reload, save privately, and confirm it appears in the private archive only.
- Publish an approved test poem locally; verify search, sorting, collections, bookmarks and random discovery.
- Export all three PNG sizes; verify line breaks and long-poem handling.
- Check browser console and GitHub Pages deployment before merging.
