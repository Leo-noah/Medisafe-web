(() => {
  "use strict";

  const root = document.documentElement;
  let language = root.lang.startsWith("my") ? "my" : "en";

  try {
    const saved = localStorage.getItem("medisafe-language");

    if (saved === "en" || saved === "my") {
      language = saved;
    } else {
      localStorage.setItem("medisafe-language", language);
    }
  } catch {
    // Continue without browser storage.
  }

  root.lang = language;
  root.classList.remove("ms-language-pending");

  window.MediSafeLanguage = {
    initial: language,
    ready() {}
  };
})();