(() => {
  "use strict";

  const root = document.documentElement;

  let language = root.lang.startsWith("my")
    ? "my"
    : "en";

  try {
    const saved =
      localStorage.getItem("medisafe-language");

    if (saved === "en" || saved === "my") {
      language = saved;
    }
  } catch {
    // Continue using the document language.
  }

  root.lang = language;

  // Remove the previous full-page loading state.
  root.classList.remove("ms-language-pending");

  delete root.dataset.msLanguageMessage;
  delete root.dataset.languageMessage;

  // Keep compatibility with existing page scripts.
  // Page visibility no longer depends on this call.
  window.MediSafeLanguage = {
    initial: language,

    ready(appliedLanguage) {
      if (
        appliedLanguage === "en" ||
        appliedLanguage === "my"
      ) {
        root.lang = appliedLanguage;
      }
    }
  };
})();