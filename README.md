# Dåsepriser

Installable price page (Danish). Static files, no server.

To update prices: save the artifact's `index.html` somewhere, run
`node tools/build.mjs <that file>`, and commit the new `index.html`.
Never edit `index.html` by hand; the build replaces it.

`stores.json` holds the branch addresses used by "Find butik" (`finder.js`).
Source: Overture Maps Foundation, places theme, release 2026-12-16.0
(https://docs.overturemaps.org/attribution/). It covers Denmark and
Germany north of 53.3° N, and does not update by itself.
