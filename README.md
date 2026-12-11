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

## Credits
The Prevent section is adapted from the [Bitcoin Policy UK Privacy Toolkit](https://img1.wsimg.com/blobby/go/aea8e937-fd18-400f-afd9-c3513112c757/downloads/7eafdb1e-3f1d-4e1b-ad1e-3a2935667341/Bitcoin%20Policy%20UK%20Privacy%20Toolkit.pdf) (April 2026), with thanks to Freddie New and [@bitcoinpolicyuk](https://x.com/bitcoinpolicyuk). Used with permission. Redress earns nothing from any tool it lists.
