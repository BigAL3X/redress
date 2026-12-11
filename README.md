# Redress

Private data breach response kit. Static site, no backend, no analytics.

## Deploy
Drag this folder onto Netlify (Sites > Add new site > Deploy manually), or push it to a GitHub repo linked to Netlify. `netlify.toml` sets a strict Content Security Policy: the page can only talk to itself and Google Fonts.

## Add a new breach
Edit `breaches.json`. Copy the template block, fill it in, set `"hidden": false`, deploy. Installed copies pick it up next time they're online. No code change needed.

Data type keys for `leaked`: name, dob, ni, contact, address, balances, bank, id, pw.
Get the privacy email from the company's ICO register entry: https://ico.org.uk/ESDWebPages/Search

## Updating
Bump `VERSION` in `sw.js` on every deploy so installed copies refresh.

## Links
Deep links open a preset view: `#hargreaves-lansdown`, `#other`, `#decoder`, `#sweep`, `#casefile`.
