# Unbound Academy — fsociety // The Unbound Academy

A pure-static offensive-security curriculum SPA.

- **50 modules** · **150+ lessons** · **150+ written labs** (loaded from `data.js`)
- **50+ in-browser virtual practice labs** with a fake terminal, scripted targets
  (e.g. `megacorp.local`, `10.10.10.5`), objective tracking, command history.

## Files
- `index.html`  — entry point
- `style.css`   — base styles
- `practice.css` — practice / terminal styles
- `data.js`     — the original curriculum data
- `practice-labs.js` — 50+ virtual lab definitions
- `app.js`      — single-file SPA logic

## Host on GitHub Pages
1. Create a repo (or use an existing one).
2. Drop these files at the repo root (or in `/docs`).
3. Repo → Settings → Pages → Build from branch → `main` / root (or `/docs`).
4. Done. The site is fully static — no build step, no server.

## Use a Virtual Lab
1. Open the site, click **PRACTICE VIRTUAL LAB** (sidebar) or any lab card.
2. The terminal boots. Type `objectives`, then `help`, then start hacking.
3. Each lab listens for specific commands (e.g. `whois megacorp.local`,
   `nmap -sV 10.10.10.5`, `GetUserSPNs ...`). Matching commands print
   scripted output and tick off objectives.

## Disclaimer
All targets are simulated. Output is canned. Never run real attack tooling
against systems you do not own or have explicit written permission to test.
