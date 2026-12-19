# Redress

Private data breach response kit. Static site, no backend, no analytics.

## Deploy
Drag this folder onto Netlify (Sites > Add new site > Deploy manually), or push it to a GitHub repo linked to Netlify. `netlify.toml` sets a strict Content Security Policy: the page can only talk to its own site. Fonts are self-hosted in `fonts/`, so nothing loads from anywhere else.

## Add a new breach
Each Monday the "Redress breach watch" scheduled task sends ready-made entries. To add them, open `breaches.json`, put the cursor on a new line straight after the opening `[`, paste the block, then commit and push. The app sorts breaches by date itself. For an update, replace the existing object with the same `id`.

Data type keys for `leaked`: name, dob, ni, nat, natid, health, contact, address, balances, booking, bank, id, pw, handle.

Optional `sector` says what kind of firm it is, so the companion site Price of Me can match breaches to the kinds of firm people tick. Use one of: crypto, bank, investment, payments, mobile, energy, car, airline, travel, gambling, letting, employer, health, age, public, insurance, gym, retail, online. Redress itself ignores it.

Optional `noAsk` switches questions off by default for new letters to that company, for example `"noAsk": ["transfer"]` for firms that hold no money. Saved cases are never changed.
Get the privacy email from the company's privacy policy or ICO register entry: https://ico.org.uk/ESDWebPages/Search
The `example-breach-template` entry at the end is hidden and shows every field.

## Code
`index.html` is markup only, `styles.css` holds all the CSS and `app.js` all the code. There is still no build step. The Content Security Policy allows scripts and styles from the site itself only, so never add inline `<script>` or `<style>` blocks, `style="..."` or `onclick="..."` attributes, or `el.style` changes. Use a class in `styles.css` instead. Company names never go in the page title.

## Updating
Bump `VERSION` in `sw.js` on every deploy so installed copies refresh, and add any new file to `CORE` in `sw.js`.

## Links
Deep links open a preset view: `#hargreaves-lansdown`, `#other`, `#cases`, `#decoder`, `#sweep`, `#casefile`, `#privacy`, `#install`, or any library `id` such as `#eve-online`.

## Credits
The Prevent section is adapted from the [Bitcoin Policy UK Privacy Toolkit](https://img1.wsimg.com/blobby/go/aea8e937-fd18-400f-afd9-c3513112c757/downloads/7eafdb1e-3f1d-4e1b-ad1e-3a2935667341/Bitcoin%20Policy%20UK%20Privacy%20Toolkit.pdf) (April 2026), with thanks to Freddie New and [@bitcoinpolicyuk](https://x.com/bitcoinpolicyuk). Used with permission. Redress earns nothing from any tool it lists.

## Privacy
Redress has no server, account, cookies or analytics, and loads no third-party scripts or fonts (fonts are self-hosted in `fonts/`). `netlify.toml` sets a Content Security Policy that blocks connections to any other server. The in-app privacy policy is at `#privacy`, install instructions at `#install`.
