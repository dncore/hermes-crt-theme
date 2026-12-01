// ==UserScript==
// @name         Hermes Dashboard — CRT Terminal Background
// @namespace    hermes-dashboard-crt-bg
// @version      1.2.0
// @description  Retro CRT monitor overlay for Hermes Agent dashboard — 4 phosphor themes, scanlines, curved corners, sidebar-integrated theme switcher, session title in the browser tab
// @author       dean
// @license      MIT
// @homepageURL  https://github.com/dncore/hermes-crt-theme
// @supportURL   https://github.com/dncore/hermes-crt-theme/issues
// @icon         https://cdn.jsdelivr.net/gh/dncore/hermes-crt-theme@master/icon-32.png
// @icon64       https://cdn.jsdelivr.net/gh/dncore/hermes-crt-theme@master/icon-64.png
// @match        http://127.0.0.1:*/chat*
// @include      http://*.local:*/chat*
// @grant        none
// @run-at       document-idle
// ==/UserScript==
//
// ╔══════════════════════════════════════════════════════════╗
// ║  CONFIGURATION                                           ║
// ║                                                          ║
// ║  1. Install in Tampermonkey / Violentmonkey              ║
// ║  2. Add your Hermes host with an @include line, e.g.     ║
// ║     @include http://192.168.1.100:*/chat*                ║
// ║     (http://*.local:*/chat* is already covered)          ║
// ║  3. (Optional) Adjust theme colors in THEMES object      ║
// ║  4. (Optional) Tweak CRT corner radius (CORNER variable) ║
// ╚══════════════════════════════════════════════════════════╝
(function () {
  "use strict";

  var STORAGE_KEY = "hermes-crt-theme";

  // ── CRT 曲角半径 ──
  var CORNER = "24px";

  // ── 浏览器标签页标题 ──
  // Hermes 把 session title 渲染在页面顶栏的 h1 中；监听它即可同时覆盖
  // “resume 时 REST 拉取标题” 和 “新会话 session.info 实时推送标题” 两条路径。
  // 设为 "" 可只显示 session title，不追加后缀。
  var TAB_TITLE_SUFFIX = " · Hermes";
  var BASE_TITLE = document.title;

  function isChatRoute() {
    return /(^|\/)chat\/?$/.test(window.location.pathname);
  }

  function syncTabTitle() {
    if (!isChatRoute()) {
      if (document.title !== BASE_TITLE) document.title = BASE_TITLE;
      return;
    }

    var heading = document.querySelector('header[role="banner"] h1');
    var sessionTitle =
      heading && heading.textContent
        ? heading.textContent.replace(/\s+/g, " ").trim()
        : "";
    var nextTitle = sessionTitle ? sessionTitle + TAB_TITLE_SUFFIX : BASE_TITLE;

    if (document.title !== nextTitle) document.title = nextTitle;
  }

  // ── 主题定义 ──
  var THEMES = {
    "crt-green": {
      label: "CRT Green",
      bg: "#041607",
      image:
        "repeating-linear-gradient(180deg,rgba(0,0,0,0) 0,rgba(0,0,0,.15) 50%,rgba(0,0,0,0) 100%)," +
        "radial-gradient(#11581E,#0A3D14)",
    },
    "dos-blue": {
      label: "DOS Blue",
      bg: "#00008B",
      image:
        "repeating-linear-gradient(180deg,rgba(0,0,0,0) 0,rgba(0,0,0,.15) 50%,rgba(0,0,0,0) 100%)," +
        "radial-gradient(#0000C4,#000066)",
    },
    "amber": {
      label: "Amber Terminal",
      bg: "#1a0f00",
      image:
        "repeating-linear-gradient(180deg,rgba(0,0,0,0) 0,rgba(0,0,0,.15) 50%,rgba(0,0,0,0) 100%)," +
        "radial-gradient(#FFB000,#4d2600)",
    },
    "mono": {
      label: "Monochrome",
      bg: "#0a0a0a",
      image:
        "repeating-linear-gradient(180deg,rgba(0,0,0,0) 0,rgba(0,0,0,.15) 50%,rgba(0,0,0,0) 100%)," +
        "radial-gradient(#cccccc,#1a1a1a)",
    },
  };

  function getSavedTheme() {
    var saved = localStorage.getItem(STORAGE_KEY);
    return THEMES[saved] ? saved : "crt-green";
  }

  function applyTheme(themeKey) {
    var overlay = document.getElementById("hermes-crt-overlay");
    if (!overlay) return;
    var theme = THEMES[themeKey] || THEMES["crt-green"];
    overlay.style.backgroundColor = theme.bg;
    overlay.style.backgroundImage = theme.image;
    localStorage.setItem(STORAGE_KEY, themeKey);

    var label = document.querySelector("#hermes-crt-switcher span");
    if (label && theme) label.textContent = theme.label;
  }

  function injectOverlay() {
    var xterm = document.querySelector(".xterm");
    if (!xterm) return;
    if (document.getElementById("hermes-crt-overlay")) return;
    var screen = xterm.querySelector(".xterm-screen");
    if (!screen) return;

    var overlay = document.createElement("div");
    overlay.id = "hermes-crt-overlay";
    overlay.style.cssText =
      "position:absolute;inset:0;pointer-events:none;z-index:10;" +
      "background-size:auto 4px,cover;" +
      "mix-blend-mode:screen;";
    screen.style.position = "relative";
    screen.appendChild(overlay);

    xterm.style.clipPath = "inset(0 round " + CORNER + ")";
    overlay.style.borderRadius = CORNER;
    overlay.style.boxShadow =
      "inset 0 0 120px 20px rgba(0,0,0,0.50)," +
      "inset 0 0 40px 10px rgba(0,0,0,0.30)";

    applyTheme(getSavedTheme());
  }

  // ── 全局 click 监听器只注册一次 ──
  var menuCloseListener = null;
  function ensureMenuCloseListener(menu) {
    if (menuCloseListener) return;
    menuCloseListener = function () {
      menu.style.display = "none";
    };
    document.addEventListener("click", menuCloseListener);
  }

  function injectThemeSwitcher() {
    if (document.getElementById("hermes-crt-switcher")) return;

    var sidebar = document.getElementById("app-sidebar");
    if (!sidebar) return;
    var lastChild = sidebar.lastElementChild;
    if (!lastChild) return;

    var row = document.createElement("div");
    row.id = "hermes-crt-switcher";
    row.className =
      "flex shrink-0 items-center justify-between gap-2 " +
      "px-5 py-2 border-t border-current/10";
    row.style.position = "relative";

    var label = document.createElement("span");
    label.className =
      "font-mono-ui text-xs tabular-nums tracking-[0.08em] text-text-tertiary";
    var currentKey = getSavedTheme();
    label.textContent = THEMES[currentKey] ? THEMES[currentKey].label : "CRT";

    var btn = document.createElement("button");
    btn.className =
      "group/action relative flex items-center gap-2 " +
      "font-sans text-xs tracking-[0.1em] whitespace-nowrap " +
      "transition-colors cursor-pointer " +
      "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-midground " +
      "text-text-secondary hover:text-midground " +
      "py-1 px-2 rounded";
    btn.textContent = "CRT THEME";

    var menu = document.createElement("div");
    menu.id = "hermes-crt-menu";
    menu.style.cssText =
      "position:absolute;bottom:100%;right:0;z-index:9999;" +
      "background:var(--color-background-base,#111);" +
      "border:1px solid var(--color-current,currentColor);" +
      "border-radius:6px;display:none;flex-direction:column;" +
      "overflow:hidden;min-width:160px;margin-bottom:4px;";

    Object.keys(THEMES).forEach(function (key) {
      var item = document.createElement("div");
      item.textContent = THEMES[key].label;
      item.style.cssText =
        "padding:8px 14px;color:var(--color-text-secondary,#aaa);" +
        "font-size:12px;cursor:pointer;white-space:nowrap;" +
        "font-family:var(--font-sans,sans-serif);";
      item.onmouseenter = function () {
        item.style.background = "var(--color-midground,rgba(255,255,255,0.1))";
        item.style.color = "var(--color-midground,#fff)";
      };
      item.onmouseleave = function () {
        item.style.background = "transparent";
        item.style.color = "var(--color-text-secondary,#aaa)";
      };
      item.onclick = function () {
        applyTheme(key);
        menu.style.display = "none";
      };
      menu.appendChild(item);
    });

    btn.onclick = function (e) {
      e.stopPropagation();
      menu.style.display = menu.style.display === "flex" ? "none" : "flex";
    };

    ensureMenuCloseListener(menu);

    row.appendChild(label);
    row.appendChild(btn);
    row.appendChild(menu);
    lastChild.appendChild(row);
  }

  function tryInject() {
    injectOverlay();
    injectThemeSwitcher();
    syncTabTitle();
  }

  setTimeout(tryInject, 800);

  var observerDebounce = null;
  new MutationObserver(function () {
    if (observerDebounce) return;
    observerDebounce = setTimeout(function () {
      observerDebounce = null;
      syncTabTitle();
      if (!document.getElementById("hermes-crt-overlay")) injectOverlay();
      if (!document.getElementById("hermes-crt-switcher")) injectThemeSwitcher();
    }, 200);
  }).observe(document.body, { childList: true, subtree: true });
})();
