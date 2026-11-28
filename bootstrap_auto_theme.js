/*!
 * MADE BY CLAUDE

 * bootstrap_auto_theme.js
 * Plug-and-play light/dark toggle for Bootstrap 5.3+
 *
 * 1. Put this in <head> (without defer/async, to avoid a flash of the wrong theme):
 *      <script src="bootstrap_auto_theme.js"></script>
 *
 * 2. Add a button anywhere:
 *      <button bootstrap_auto_theme="theme-toggle" class="btn border"></button>
 *
 * Optional, to use your own images:
 *      <button bootstrap_auto_theme="theme-toggle" class="btn">
 *        <img bootstrap_auto_theme="sun"  src="sun.png"  alt="" width="20">
 *        <img bootstrap_auto_theme="moon" src="moon.png" alt="" width="20">
 *      </button>
 */
(function () {
  'use strict';

  // Safe even if the script is included twice
  if (window.__bootstrapAutoTheme) return;
  window.__bootstrapAutoTheme = true;

  var ATTR = 'bootstrap_auto_theme';
  var TOGGLE = '[' + ATTR + '="theme-toggle"]';
  var SUN = '[' + ATTR + '="sun"]';
  var MOON = '[' + ATTR + '="moon"]';
  var STORAGE_KEY = 'bootstrap_auto_theme';
  var systemDark = window.matchMedia('(prefers-color-scheme: dark)');

  function svg(theme, shapes) {
    return '<svg data-bat-icon="' + theme + '" xmlns="http://www.w3.org/2000/svg" ' +
      'width="1.25em" height="1.25em" viewBox="0 0 24 24" fill="none" ' +
      'stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ' +
      'aria-hidden="true" focusable="false" ' +
      'style="pointer-events:none;vertical-align:-0.25em">' + shapes + '</svg>';
  }

  // Built-in icons: sun = light theme is on, moon = dark theme is on
  var ICONS = {
    light: svg('light',
      '<circle cx="12" cy="12" r="4"/>' +
      '<path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4' +
      'M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
    dark: svg('dark',
      '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>')
  };

  // localStorage can throw (blocked storage, some private modes)
  function readSaved() {
    try {
      var value = localStorage.getItem(STORAGE_KEY);
      return value === 'light' || value === 'dark' ? value : null;
    } catch (e) {
      return null;
    }
  }

  function save(theme) {
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch (e) { /* the toggle still works, it just is not remembered */ }
  }

  // null means "follow the device setting"
  var chosen = readSaved();

  function currentTheme() {
    return chosen || (systemDark.matches ? 'dark' : 'light');
  }

  function show(elements, visible) {
    elements.forEach(function (el) {
      if (visible) el.style.removeProperty('display');
      else el.style.setProperty('display', 'none', 'important');
    });
  }

  function renderButton(button) {
    var theme = currentTheme();

    // Stops the button from submitting a form it happens to be inside
    if (button.tagName === 'BUTTON' && !button.hasAttribute('type')) {
      button.setAttribute('type', 'button');
    }

    var suns = button.querySelectorAll(SUN);
    var moons = button.querySelectorAll(MOON);

    if (suns.length || moons.length) {
      // Your own images
      show(suns, theme === 'light');
      show(moons, theme === 'dark');
    } else if (!button.querySelector('[data-bat-icon="' + theme + '"]')) {
      // Built-in icon (replaces whatever is inside the button)
      button.innerHTML = ICONS[theme];
    }

    // Accessible label, unless you wrote your own
    var ours = button.hasAttribute('data-bat-label');
    if (ours || (!button.hasAttribute('aria-label') && !button.hasAttribute('title'))) {
      var label = theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';
      button.setAttribute('aria-label', label);
      button.setAttribute('title', label);
      button.setAttribute('data-bat-label', '');
    }
  }

  function applyTheme() {
    document.documentElement.setAttribute('data-bs-theme', currentTheme());
    document.querySelectorAll(TOGGLE).forEach(renderButton);
  }

  // One listener on the document, so buttons added later also work
  document.addEventListener('click', function (event) {
    var button = event.target.closest && event.target.closest(TOGGLE);
    if (!button) return;

    event.preventDefault();
    chosen = currentTheme() === 'dark' ? 'light' : 'dark';
    save(chosen);
    applyTheme();
  });

  // Follow the device setting until the user picks a theme
  systemDark.addEventListener('change', function () {
    if (!chosen) applyTheme();
  });

  // Keep other open tabs in sync
  window.addEventListener('storage', function (event) {
    if (event.key === STORAGE_KEY || event.key === null) {
      chosen = readSaved();
      applyTheme();
    }
  });

  function start() {
    applyTheme();

    // Draw icons on buttons that are added after page load (AJAX, htmx, etc.)
    new MutationObserver(function (mutations) {
      mutations.forEach(function (mutation) {
        mutation.addedNodes.forEach(function (node) {
          if (node.nodeType !== 1) return;
          if (node.matches(TOGGLE)) renderButton(node);
          node.querySelectorAll(TOGGLE).forEach(renderButton);
        });
      });
    }).observe(document.documentElement, { childList: true, subtree: true });
  }

  // Set the theme right away, before the page is painted
  applyTheme();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();