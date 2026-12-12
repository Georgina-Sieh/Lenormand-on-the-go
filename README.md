# Lenormand on the Go

A free Lenormand reading app with a storybook look, using the French school meanings for all 36 cards. It runs entirely in the browser: no account, no server, no API keys.

## Use it

Open `index.html` in a browser, or visit the GitHub Pages link for this repo. Everything you do (readings, journal books, notes) saves in your own browser on your own device. Nobody else can see it, including the person who made the app.

- **Spreads:** pick a book from the shelf, or use Quick pick in the top corner. Nine spreads, from 3 cards to the 12 card Year ahead.
- **Draw for me** shuffles and deals. **I drew my own** lets you tap the cards you pulled from a real deck.
- **Copy for Claude** copies the reading in a format ready to paste into a chat for an interpretation.
- **Journal:** keep readings in books, add dated notes, export a book as Markdown or your whole library as a backup file.
- **Cards:** every card's meaning, combinations and your own notes.

To move your readings to another device, use Export library on the Journal page, then Restore from a backup on the other device.

## Card art

Cards load from `cards/1.svg` to `cards/36.svg`, plus `cards/back.svg`. Replace any file with your own art under the same name and the app picks it up.

## Editing

The page is built from `src/shell.html`, `src/app.js`, `meanings.md` and `data/lenormand-nuance.json`. After editing, run `python3 tools/build.py` to rebuild `index.html`. `python3 tools/make_cards.py` recreates missing placeholder cards.
