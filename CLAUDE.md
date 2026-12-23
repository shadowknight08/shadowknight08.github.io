# CLAUDE.md

Personal portfolio of Anshul Jain, Software Engineer (Unity + AI). A static, single-page site with no framework, dependencies or build step.

## Run locally

```bash
python3 -m http.server 8000
```

There is no test suite. Check changes in a browser at desktop and phone widths.

## Files

- `index.html`: all page content, one `<section>` per topic.
- `css/tokens.css`: fonts, colours, type and spacing variables. `css/base.css`: shared base rules. `css/site.css`: everything else, and it imports the other two. Use the variables; keep colour values in `tokens.css`.
- `js/shuffle.js`: the Nomad Poker shuffle check.
- `js/site.js`: the netcode demo in the hero, the phone menu, the copy-email button, and forwarding of old `#/about` style links.
- `assets/`: images, self-hosted fonts and `Anshul_Jain_CV.pdf`. To update the CV, replace that file under the same name and update `index.html` to match.
- `about.html`, `resume.html`, `portfolio.html`, `contact.html`, `stumble-cars.html`, `portfolio-item-03.html`: redirects from the previous site's addresses. Keep them.

## Design

Built with the [Hallmark](https://github.com/nutlope/hallmark) skill, theme Arcade. Two inks carry meaning: ember (`--color-accent`) is you, now, and the primary action; acid (`--color-accent-2`) is the network's view, links and focus. Bungee is only for the name, the contact heading and figures. Game art keeps its own colours. The scanlines sit on the demo screens and the card table, never on text or cards.

## The netcode demo

A 60 Hz simulation records every tick. The server view is the recording half a ping ago. A client view is rebuilt from 20 snapshots a second that arrive another half ping later, some of them lost. Prediction draws the local tick; interpolation draws between snapshots with a 100 ms buffer. The two screens are stacked so lag shows as a sideways gap; the dashed outline marks where the other side has the player. It pauses off screen, and does not move by itself under `prefers-reduced-motion`.

## The shuffle check

`js/shuffle.js` follows Nomad Poker's coin-table protocol, `nomad-poker/shuffle/v1`, as shipped in its public client: SHA-256 commitment, SHA-256 counter stream, rejection sampling, Fisher-Yates, then a rebuild from the revealed seed. Keep the byte order, card order and burn positions as they are.

## Experience

Each job is a `<details>` row. The current job has the class `now`.

## Content rules

Facts come from the CV, or from the shipped games for technical detail. Nomad Poker's SOL tables run on Solana's test network; keep that stated until it changes. Do not add metrics, clients or testimonials that are not in it.

## Deployment

Pushing to `main` publishes to https://shadowknight08.github.io/ through GitHub Pages. There is no staging site. `assets/img/og.png` is a screenshot of the hero; retake it when the hero changes.
