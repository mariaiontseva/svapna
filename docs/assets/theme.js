(() => {
  const root = document.documentElement;
  const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
  const key = "svapna-theme";
  let preference;
  try {
    preference = localStorage.getItem(key);
  } catch {}

  function applyTheme() {
    const dark = preference ? preference === "dark" : systemTheme.matches;
    root.dataset.theme = dark ? "dark" : "light";
    document.querySelector(".theme-switch")?.setAttribute("aria-pressed", dark);
  }

  applyTheme();
  systemTheme.addEventListener("change", applyTheme);
  document.addEventListener("DOMContentLoaded", () => {
    const themeButton = document.querySelector(".theme-switch");
    if (!themeButton) return;
    applyTheme();
    themeButton.hidden = false;
    themeButton.addEventListener("click", () => {
      preference = root.dataset.theme === "dark" ? "light" : "dark";
      try {
        localStorage.setItem(key, preference);
      } catch {}
      applyTheme();
    });
  });
})();
