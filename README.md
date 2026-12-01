# Hermes CRT Theme

Tampermonkey userscript that adds a retro CRT monitor overlay to the [Hermes Agent](https://github.com/NousResearch/hermes-agent) dashboard terminal.

![Screenshot](preview.png)

## Features

- **4 retro CRT color themes** — Green phosphor, DOS blue, amber terminal, monochrome
- **Rounded CRT corners** — `clip-path` simulated tube curvature with edge vignette
- **Sidebar integration** — theme switcher button styled to match Hermes UI, nested in the `#app-sidebar` footer
- **Scanline overlay** — `repeating-linear-gradient` simulated horizontal scanlines via `mix-blend-mode: screen`
- **Persistent preference** — selected theme saved to `localStorage`
- **Session title in the tab** — the browser tab mirrors the live Hermes session title (on resume, rename, and when the title is generated at turn end)

## Installation

1. Install [Tampermonkey](https://www.tampermonkey.net/) or [Violentmonkey](https://violentmonkey.github.io/)
2. Open [`hermes-crt-theme.user.js`](./hermes-crt-theme.user.js) and click **Raw** → Tampermonkey will prompt to install
3. Edit the `@match` lines in the installed script to point to your Hermes host

## Configuration

Edit the Tampermonkey script after installation:

```javascript
// @match  lines — add your Hermes dashboard URL
// @match  http://your-hermes-host:9119/chat*

// CORNER  — CRT corner radius (default: 24px)
var CORNER = "24px";

// TAB_TITLE_SUFFIX — appended to the session title in the browser tab.
// Set to "" to show only the session title.
var TAB_TITLE_SUFFIX = " · Hermes";

// THEMES — add or modify color themes
var THEMES = { ... };
```

## Compatibility

- Hermes Agent dashboard (tested on v0.19.0)
- Any browser with Tampermonkey/Violentmonkey support
- Requires Hermes to use `#app-sidebar` for the theme switcher (falls back gracefully if absent)

## License

MIT
