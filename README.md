# Hermes CRT Theme

<img src="icon-128.png" width="64" alt="CRT terminal icon">

Tampermonkey userscript that adds a retro CRT monitor overlay to the [Hermes Agent](https://github.com/NousResearch/hermes-agent) dashboard terminal.

![Screenshot](preview.png)

## Features

- **4 retro CRT color themes** — Green phosphor, DOS blue, amber terminal, monochrome
- **Rounded CRT corners** — `clip-path` simulated tube curvature with edge vignette
- **Sidebar integration** — theme switcher button styled to match Hermes UI, nested in the `#app-sidebar` footer
- **Scanline overlay** — `repeating-linear-gradient` simulated horizontal scanlines via `mix-blend-mode: screen`
- **Persistent preference** — selected theme saved to `localStorage`
- **Session title in the tab** — the browser tab mirrors the live Hermes session title (on resume, rename, and when the title is generated at turn end)
- **Script icon** — `@icon` / `@icon64` point at `icon-32.png` / `icon-64.png`, so the script shows a CRT glyph in the Tampermonkey dashboard instead of a blank tile

## Installation

1. Install [Tampermonkey](https://www.tampermonkey.net/) or [Violentmonkey](https://violentmonkey.github.io/)
2. Open [`hermes-crt-theme.user.js`](./hermes-crt-theme.user.js) and click **Raw** → Tampermonkey will prompt to install
3. Add your Hermes host with an `@include` line (e.g. `// @include http://192.168.1.100:*/chat*`); `http://*.local:*/chat*` is already covered

## Configuration

Edit the Tampermonkey script after installation:

```javascript
// @include lines — add your Hermes dashboard URL
// @include http://your-hermes-host:9119/chat*

// CORNER  — CRT corner radius (default: 24px)
var CORNER = "24px";

// TAB_TITLE_SUFFIX — appended to the session title in the browser tab.
// Set to "" to show only the session title.
var TAB_TITLE_SUFFIX = " · Hermes";

// THEMES — add or modify color themes
var THEMES = { ... };
```

### Icon

`icon-32.png`, `icon-64.png` and `icon-128.png` are generated from `tools/make-icon.py`:

```bash
python3 tools/make-icon.py   # needs Pillow
```

The userscript loads them from jsDelivr (`cdn.jsdelivr.net/gh/dncore/hermes-crt-theme@master`), so a change to the icon only reaches installed copies when the script version is bumped.

## Compatibility

- Hermes Agent dashboard (tested on v0.19.0)
- Any browser with Tampermonkey/Violentmonkey support
- Requires Hermes to use `#app-sidebar` for the theme switcher (falls back gracefully if absent)

## License

MIT
