# Dåsepriser

Installable price page (Danish). Static files, no server.

To update prices: save the artifact's `index.html` somewhere, run
`node tools/build.mjs <that file>`, and commit the new `index.html`.
Never edit `index.html` by hand; the build replaces it.
