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
- `js/site.js`: the netcode demo in the hero, the copy-email button, and forwarding of old `#/about` style links.
- `assets/`: images, self-hosted fonts and `Anshul_Jain_CV.pdf`. To update the CV, replace that file under the same name and update `index.html` to match.
- `about.html`, `resume.html`, `portfolio.html`, `contact.html`, `stumble-cars.html`, `portfolio-item-03.html`: redirects from the previous site's addresses. Keep them.

## The netcode demo

A 60 Hz simulation records every tick. The server view is the recording half a ping ago. A client view is rebuilt from 20 snapshots a second that arrive another half ping later, some of them lost. Prediction draws the local tick; interpolation draws between snapshots with a 100 ms buffer. It pauses off screen, and does not move by itself under `prefers-reduced-motion`.

## Content rules

Facts come from the CV. Do not add metrics, clients or testimonials that are not in it.

## Deployment

Pushing to `main` publishes to https://shadowknight08.github.io/ through GitHub Pages. There is no staging site.
