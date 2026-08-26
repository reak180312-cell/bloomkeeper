# Glow Up

A daily personal-growth journal. Two tasks a day, XP, streaks with grace days,
and a character you dress with what you earn.

Open it here: https://reak180312-cell.github.io/bloomkeeper/

Everything you do stays in your own browser. There is no account, no server and
no sync: your streak, XP, wardrobe and journal pages live in that device's local
storage only.

## Files

- `index.html` - the whole app, standalone. This is what GitHub Pages serves.
- `app.html` - the source fragment. Edit this one.
- `build.sh` - wraps `app.html` into `index.html` with the icon and web-app tags.
- `tools/make-icons.js` - regenerates the icon set from the Glow Up wordmark.
- `manifest.json` - lets the page install to a home screen as a real app.

## Working on it

```bash
bash build.sh              # rebuild index.html after editing app.html
node tools/make-icons.js   # regenerate icons after a brand change
```
