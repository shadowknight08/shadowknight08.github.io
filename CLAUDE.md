# CLAUDE.md

Personal portfolio of Anshul Jain, Software Engineer (Unity + AI). A static, single-page site with no framework, dependencies or build step.

## Run locally

```bash
python3 -m http.server 8000
```

There is no test suite. Check changes in a browser at desktop and phone widths.

## Files

- `index.html`: all page content, one `<section>` per topic.
- `css/site.css`: all styles. The palette and display font are variables in `:root`.
- `js/shuffle.js`: the Nomad Poker shuffle check.
- `js/site.js`: the netcode demo in the hero, the copy-email button, and forwarding of old `#/about` style links.
- `assets/`: images, self-hosted fonts and `Anshul_Jain_CV.pdf`. To update the CV, replace that file under the same name and update `index.html` to match.
- `about.html`, `resume.html`, `portfolio.html`, `contact.html`, `stumble-cars.html`, `portfolio-item-03.html`: redirects from the previous site's addresses. Keep them.

## The netcode demo

A 60 Hz simulation records every tick. The server view is the recording half a ping ago. A client view is rebuilt from 20 snapshots a second that arrive another half ping later, some of them lost. Prediction draws the local tick; interpolation draws between snapshots with a 100 ms buffer. It pauses off screen, and does not move by itself under `prefers-reduced-motion`.

## The shuffle check

`js/shuffle.js` follows Nomad Poker's coin-table protocol, `nomad-poker/shuffle/v1`, as shipped in its public client: SHA-256 commitment, SHA-256 counter stream, rejection sampling, Fisher-Yates, then a rebuild from the revealed seed. Keep the byte order, card order and burn positions as they are.

## Layout

The colour bands (yellow, white, purple, pink, cyan, ink) are the look; keep them. Below the hero, each section has its own layout. Avoid boxed cards, icon or bullet decoration, and repeated equal grids. The AI section is a flow chart on a drawn notepad: Lilita One for box titles, Patrick Hand for the notes, thick ink outlines. Each job is a `<details>` row, and the current one has the class `now`.

## Content rules

Facts come from the CV, or from the shipped games for technical detail. Nomad Poker's SOL tables run on Solana's test network; keep that stated until it changes. Do not add metrics, clients or testimonials that are not in it.

## Deployment

Pushing to `main` publishes to https://shadowknight08.github.io/ through GitHub Pages. There is no staging site.
