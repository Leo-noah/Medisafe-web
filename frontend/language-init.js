(() => {
  "use strict";

  const root = document.documentElement;

  let saved = null;

  try {
    const value =
      localStorage.getItem("medisafe-language");

    if (value === "en" || value === "my") {
      saved = value;
    }
  } catch {
    // The page can work without browser storage.
  }

  const initial =
    saved || (root.lang.startsWith("my") ? "my" : "en");

  root.lang = initial;

  const style = document.createElement("style");

  style.textContent = `
    html.ms-language-pending body,
    html.ms-language-pending body * {
      visibility: hidden !important;
    }

    html.ms-language-pending::after {
      content: attr(data-ms-language-message);
      position: fixed;
      inset: 0;
      display: grid;
      place-items: center;
      padding: 24px;
      background: #f3f9f5;
      color: #104b3c;
      font: 16px/1.8 sans-serif;
      text-align: center;
    }
  `;

  document.head.append(style);

  root.dataset.msLanguageMessage =
    initial === "my" ? "ခဏစောင့်ပါ…" : "Loading…";

  root.classList.add("ms-language-pending");

  let translated = false;
  let documentReady =
    document.readyState === "complete";

  function reveal() {
    if (!translated || !documentReady) return;

    requestAnimationFrame(() => {
      root.classList.remove("ms-language-pending");
      delete root.dataset.msLanguageMessage;
    });
  }

  window.MediSafeLanguage = {
    initial,

    ready(appliedLanguage) {
      if (translated) return;

      if (
        appliedLanguage !== "en" &&
        appliedLanguage !== "my"
      ) {
        return;
      }

      if (saved && appliedLanguage !== saved) {
        return;
      }

      translated = true;
      reveal();
    }
  };

  document.addEventListener(
    "DOMContentLoaded",
    () => {
      documentReady = true;
      reveal();
    },
    { once: true }
  );

  window.addEventListener(
    "load",
    () => {
      if (translated) return;

      root.dataset.msLanguageMessage =
        initial === "my"
          ? "စာမျက်နှာဖွင့်မရပါ။ ပြန်ဖွင့်ကြည့်ပါ။"
          : "Unable to load this page. Please reload.";

      console.error(
        "Page translation did not report readiness."
      );
    },
    { once: true }
  );
})();