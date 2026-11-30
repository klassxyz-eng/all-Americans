(function () {
  var STORAGE_KEY = "theme";
  var DARK_CLASS = "dark";
  var READY_CLASS = "theme-ready";
  var TRANSITION_CLASS = "theme-transition";

  function getStoredTheme() {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch (e) {
      return null;
    }
  }

  function getSystemTheme() {
    try {
      return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
    } catch (e) {
      return "light";
    }
  }

  function getCurrentTheme() {
    return document.body.classList.contains(DARK_CLASS) ? "dark" : "light";
  }

  function updateToggle(theme) {
    var btn = document.getElementById("theme-toggle");
    if (!btn) return;

    var isDark = theme === "dark";
    btn.setAttribute("aria-pressed", isDark ? "true" : "false");
    btn.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
  }

  function applyTheme(theme, persist) {
    document.body.classList.toggle(DARK_CLASS, theme === "dark");

    if (persist) {
      try {
        localStorage.setItem(STORAGE_KEY, theme);
      } catch (e) {
        // no-op
      }
    }

    updateToggle(theme);
  }

  function applyThemeWithTransition(theme) {
    document.body.classList.add(TRANSITION_CLASS);
    applyTheme(theme, true);

    window.setTimeout(function () {
      document.body.classList.remove(TRANSITION_CLASS);
    }, 300);
  }

  function init() {
    var stored = getStoredTheme();
    var initial = stored === "dark" || stored === "light" ? stored : getSystemTheme();

    applyTheme(initial, false);

    try {
      requestAnimationFrame(function () {
        document.body.classList.add(READY_CLASS);
      });
    } catch (e) {
      document.body.classList.add(READY_CLASS);
    }

    document.addEventListener("DOMContentLoaded", function () {
      updateToggle(getCurrentTheme());

      var btn = document.getElementById("theme-toggle");
      if (!btn) return;

      btn.addEventListener("click", function () {
        var next = getCurrentTheme() === "dark" ? "light" : "dark";
        applyThemeWithTransition(next);
      });
    });
  }

  if (document.readyState === "loading") {
    init();
  } else {
    init();
  }
})();
