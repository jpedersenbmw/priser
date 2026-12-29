// Turns the price page (the Claude artifact's index.html) into the app's index.html.
// Usage: node tools/build.mjs <artifact.html>
import { readFileSync, writeFileSync } from 'node:fs';
const src = process.argv[2];
if (!src) { console.error('Usage: node tools/build.mjs <artifact.html>'); process.exit(1) }
let h = readFileSync(src, 'utf8');
const swap = (what, re, to) => {
  const n = (h.match(new RegExp(re.source, re.flags + 'g')) || []).length;
  if (n !== 1) throw new Error(`${what}: expected 1 match, found ${n}. index.html was not changed.`);
  h = h.replace(re, () => to);
};
swap('viewport', /<meta name="viewport"[^>]*>/, `<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#04103f">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Ydrik">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icon-192.png">
<link rel="apple-touch-icon" href="icon-180.png">`);
swap('Google Fonts link', /<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com[^>]*>/, '<link rel="stylesheet" href="app.css">');
swap('title', /<title>[^<]*<\/title>/, '<title>Ydrik</title>');
swap('search note', /<meta name="claude:search"[^>]*>\n?/, '');
swap('end of page', /<\/body>/, '<script src="app.js"></script><script src="finder.js"></script></body>');
writeFileSync(new URL('../index.html', import.meta.url), h);
console.log('index.html updated');
