(() => {
  "use strict";

  function start() {
    const hero = document.querySelector(".hero");
    const copy = hero?.querySelector(".hero-copy");
    const photo = hero?.querySelector(".photo-card");
    const preview = document.getElementById("photo-preview-panel");
    const input = document.getElementById("medicine-photo");
    const results = document.querySelector(".ms-scan-results");
    const controls = document.getElementById("ms-scan-controls");

    if (
      !hero ||
      !copy ||
      !photo ||
      !preview ||
      !input ||
      !results ||
      !controls ||
      hero.classList.contains("ms-interactive-hero")
    ) {
      return;
    }

    // Keep the heading independent of the changing column widths.
    const intro = document.createElement("div");
    intro.className = "ms-hero-intro";

    [".eyebrow", "h1", ".hero-description"].forEach(selector => {
      const item = copy.querySelector(selector);
      if (item) intro.append(item);
    });

    const photoHeader = document.createElement("div");
    photoHeader.className = "ms-photo-header";

    [
      ".photo-icon",
      "h2",
      ":scope > p:not(.photo-note)"
    ].forEach(selector => {
      const item = photo.querySelector(selector);
      if (item) photoHeader.append(item);
    });

    photo.prepend(photoHeader);

    // Move the existing preview, preserving all its event listeners.
    // The scan result remains in its original location.
    photo.append(preview);

    const actions = document.createElement("div");
    actions.className = "ms-hero-actions";

    copy.classList.add("ms-search-pane");
    actions.append(copy, photo);

    hero.append(intro, actions);
    hero.classList.add("ms-interactive-hero");

    let hovered = "";

    function updateMode() {
      const focused = photo.contains(document.activeElement);

      const photoActive =
        hovered === "photo" ||
        (hovered !== "search" && focused);

      actions.classList.toggle(
        "ms-photo-active",
        photoActive
      );
    }

    const finePointer = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    );

    [
      [copy, "search"],
      [photo, "photo"]
    ].forEach(([pane, name]) => {
      pane.addEventListener("pointerenter", () => {
        if (!finePointer.matches) return;

        hovered = name;
        updateMode();
      });

      pane.addEventListener("pointerleave", () => {
        if (hovered === name) hovered = "";
        updateMode();
      });
    });

    actions.addEventListener("focusin", updateMode);

    actions.addEventListener("focusout", () => {
      queueMicrotask(updateMode);
    });

    function updatePreview() {
      photo.classList.toggle(
        "ms-photo-ready",
        !preview.hidden
      );
    }

    new MutationObserver(updatePreview).observe(preview, {
      attributes: true,
      attributeFilter: ["hidden"]
    });

    updatePreview();

    // Scroll only after a newly requested scan returns.
    let awaitingResult = false;

    controls.addEventListener(
      "click",
      event => {
        if (!(event.target instanceof Element)) return;

        const button = event.target.closest(".ms-scan-button");

        if (button && !button.disabled) {
          awaitingResult = true;
        }
      },
      true
    );

    input.addEventListener(
      "change",
      () => {
        awaitingResult = false;
      },
      true
    );

    document.getElementById("remove-photo")
      ?.addEventListener("click", () => {
        awaitingResult = false;
      });

    new MutationObserver(() => {
      if (
        !awaitingResult ||
        results.hidden ||
        !results.children.length
      ) {
        return;
      }

      awaitingResult = false;

      requestAnimationFrame(() => {
        const headerHeight =
          document.querySelector(".site-header")
            ?.getBoundingClientRect().height || 0;

        results.style.scrollMarginTop =
          `${headerHeight + 20}px`;

        const heading = results.querySelector("h2");

        if (heading) {
          heading.tabIndex = -1;
          heading.focus({ preventScroll: true });
        }

        const reducedMotion = window.matchMedia(
          "(prefers-reduced-motion: reduce)"
        ).matches;

        results.scrollIntoView({
          behavior: reducedMotion ? "auto" : "smooth",
          block: "start"
        });
      });
    }).observe(results, {
      childList: true,
      attributes: true,
      attributeFilter: ["hidden"]
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      start,
      { once: true }
    );
  } else {
    start();
  }
})();
(() => {
  "use strict";

  function polishScanner() {
    const hero = document.querySelector(".ms-interactive-hero");
    const controls = document.getElementById("ms-scan-controls");
    const remove = document.getElementById("remove-photo");
    const results = document.querySelector(".ms-scan-results");

    if (
      !hero ||
      !controls ||
      !remove ||
      !results ||
      hero.classList.contains("ms-scanner-polished")
    ) {
      return;
    }

    hero.classList.add("ms-scanner-polished");

    // Place Remove photo next to Scan.
    // Preserve its existing removal behaviour.
    controls.prepend(remove);
    remove.classList.add("ms-remove-photo");

    function addCloseButton() {
      if (results.hidden) return;

      let close = results.querySelector(".ms-result-close");

      if (!close) {
        close = document.createElement("button");
        close.type = "button";
        close.className = "ms-result-close";

        close.addEventListener("click", () => {
  document.dispatchEvent(
    new Event("medisafe:close-scan-result")
  );

  requestAnimationFrame(() => {
    const photoBox = document.querySelector(
      ".ms-interactive-hero .photo-card"
    );

    if (!photoBox) return;

    const headerHeight =
      document.querySelector(".site-header")
        ?.getBoundingClientRect().height || 0;

    photoBox.style.scrollMarginTop =
      `${headerHeight + 20}px`;

    const heading = photoBox.querySelector(
      ".ms-photo-header h2"
    );

    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }

    photoBox.scrollIntoView({
      behavior: window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches ? "auto" : "smooth",
      block: "start"
    });
  });
});

        results.prepend(close);
      }

      close.textContent =
        document.documentElement.lang.startsWith("my")
          ? "ပိတ်မည် ×"
          : "Close ×";
    }

    new MutationObserver(addCloseButton).observe(results, {
      childList: true,
      attributes: true,
      attributeFilter: ["hidden"]
    });

    new MutationObserver(addCloseButton).observe(
      document.documentElement,
      {
        attributes: true,
        attributeFilter: ["lang"]
      }
    );

    addCloseButton();
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      polishScanner,
      { once: true }
    );
  } else {
    polishScanner();
  }
})();
(() => {
  function decorateMedicines() {
    const hero = document.querySelector(".ms-interactive-hero");

    if (!hero || hero.querySelector(".ms-medicine-art")) {
      return;
    }

    const drawings = {
      bottle: `
        <rect x="24" y="8" width="32" height="13" rx="3"/>
        <rect x="28" y="21" width="24" height="8" rx="2"/>
        <rect x="17" y="29" width="46" height="58" rx="11"/>
        <rect x="22" y="45" width="36" height="27" rx="5"
          fill="currentColor" fill-opacity=".18"/>
        <path d="M40 50v17M32 58h16
                 M31 12v5M40 12v5M49 12v5"/>
      `,

      tablet: `
        <circle cx="40" cy="48" r="27"/>
        <path d="M23 65l34-34M25 29c5-5 10-7 16-7"/>
      `,

      blister: `
        <rect x="17" y="9" width="46" height="78" rx="8"/>
        <ellipse cx="31" cy="29" rx="7" ry="11"/>
        <ellipse cx="49" cy="29" rx="7" ry="11"/>
        <ellipse cx="31" cy="64" rx="7" ry="11"/>
        <ellipse cx="49" cy="64" rx="7" ry="11"/>
      `
    };

    Object.entries(drawings).forEach(([name, drawing]) => {
      const art = document.createElement("span");

      art.className = `ms-medicine-art ms-art-${name}`;
      art.setAttribute("aria-hidden", "true");

      art.innerHTML = `
        <svg
          viewBox="0 0 80 96"
          fill="none"
          stroke="currentColor"
          stroke-width="2.5"
          stroke-linecap="round"
          stroke-linejoin="round"
          focusable="false"
        >
          ${drawing}
        </svg>
      `;

      hero.append(art);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      decorateMedicines,
      { once: true }
    );
  } else {
    decorateMedicines();
  }
})();
(() => {
  function addMedicineGroups() {
    const hero = document.querySelector(".ms-interactive-hero");
    const photo = hero?.querySelector(".photo-card");

    if (
      !hero ||
      !photo ||
      hero.classList.contains("ms-decoration-groups")
    ) {
      return;
    }

    const drawings = {
      bottle: `
        <rect x="24" y="8" width="32" height="13" rx="3"/>
        <rect x="28" y="21" width="24" height="8" rx="2"/>
        <rect x="17" y="29" width="46" height="58" rx="11"/>
        <rect x="22" y="45" width="36" height="27" rx="5"
          fill="currentColor" fill-opacity=".16"/>
        <path d="M40 50v17M32 58h16"/>
      `,

      blister: `
        <rect x="17" y="9" width="46" height="78" rx="8"/>
        <ellipse cx="31" cy="29" rx="7" ry="11"/>
        <ellipse cx="49" cy="29" rx="7" ry="11"/>
        <ellipse cx="31" cy="64" rx="7" ry="11"/>
        <ellipse cx="49" cy="64" rx="7" ry="11"/>
      `,

      capsule: `
        <g transform="rotate(30 40 48)">
          <rect x="23" y="12" width="34" height="72" rx="17"/>
          <path d="M23 48h34v19a17 17 0 0 1-34 0z"
            fill="currentColor" fill-opacity=".18"/>
          <path d="M23 48h34M32 26v10"/>
        </g>
      `
    };

    function createGroup(className) {
      const box = document.createElement("div");
      box.className = className;
      box.setAttribute("aria-hidden", "true");

      Object.entries(drawings).forEach(([name, drawing]) => {
        const icon = document.createElement("span");
        icon.className = `ms-group-icon ms-group-${name}`;

        icon.innerHTML = `
          <svg
            viewBox="0 0 80 96"
            fill="none"
            stroke="currentColor"
            stroke-width="2.5"
            stroke-linecap="round"
            stroke-linejoin="round"
            focusable="false"
          >
            ${drawing}
          </svg>
        `;

        box.append(icon);
      });

      return box;
    }

    photo.append(
      createGroup("ms-upload-decoration")
    );

    hero.append(
      createGroup("ms-corner-cluster ms-corner-top"),
      createGroup("ms-corner-cluster ms-corner-bottom")
    );

    hero.classList.add("ms-decoration-groups");
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      addMedicineGroups,
      { once: true }
    );
  } else {
    addMedicineGroups();
  }
})();
(() => {
  function refreshArtwork() {
    const hero = document.querySelector(".ms-decoration-groups");
    if (!hero) return;

    const drawings = {
      bottle: `
        <rect x="23" y="8" width="34" height="14" rx="4"
          fill="currentColor" fill-opacity=".2"/>
        <path d="M29 22v7h22v-7"/>
        <rect x="17" y="29" width="46" height="58" rx="12"/>
        <rect x="22" y="45" width="36" height="28" rx="6"
          fill="currentColor" fill-opacity=".12"/>
        <path d="M40 50v17M32 58h16
                 M30 12v6M40 12v6M50 12v6"/>
      `,

      blister: `
        <rect x="15" y="8" width="50" height="80" rx="9"/>
        <path d="M20 15h40M20 81h40"/>
        <rect x="23" y="23" width="12" height="21" rx="6"
          fill="currentColor" fill-opacity=".15"/>
        <rect x="45" y="23" width="12" height="21" rx="6"/>
        <rect x="23" y="54" width="12" height="21" rx="6"/>
        <rect x="45" y="54" width="12" height="21" rx="6"
          fill="currentColor" fill-opacity=".15"/>
      `,

      capsule: `
        <g transform="rotate(30 40 48)">
          <rect x="23" y="12" width="34" height="72" rx="17"/>
          <path d="M23 48h34v19a17 17 0 0 1-34 0z"
            fill="currentColor" fill-opacity=".25"/>
          <path d="M23 48h34M32 25v12"/>
        </g>
      `,

      tube: `
        <path d="M19 12h42l-5 61H24z"/>
        <path d="M20 20h40M26 73h28v14H26z
                 M32 77v6M40 77v6M48 77v6"/>
        <circle cx="40" cy="44" r="11"
          fill="currentColor" fill-opacity=".14"/>
        <path d="M40 38v12M34 44h12"/>
      `,

      tablet: `
        <ellipse cx="40" cy="51" rx="29" ry="26"
          fill="currentColor" fill-opacity=".12"/>
        <path d="M18 67l44-32
                 M24 32c6-5 13-7 20-6
                 M15 63c8 18 39 25 52 1"/>
      `,

      dropper: `
        <rect x="30" y="8" width="20" height="19" rx="8"
          fill="currentColor" fill-opacity=".18"/>
        <rect x="25" y="27" width="30" height="12" rx="3"/>
        <rect x="18" y="39" width="44" height="48" rx="10"/>
        <path d="M40 49s-10 12-10 18a10 10 0 0 0 20 0
                 c0-6-10-18-10-18z"
          fill="currentColor" fill-opacity=".15"/>
      `
    };

    function fillGroup(selector, names) {
      const group = hero.querySelector(selector);
      if (!group) return;

      group.replaceChildren();

      names.forEach(name => {
        const icon = document.createElement("span");
        icon.className = `ms-group-icon ms-group-${name}`;

        icon.innerHTML = `
          <svg
            viewBox="0 0 80 96"
            fill="none"
            stroke="currentColor"
            stroke-width="2.2"
            stroke-linecap="round"
            stroke-linejoin="round"
            focusable="false"
          >
            ${drawings[name]}
          </svg>
        `;

        group.append(icon);
      });
    }

    fillGroup(
      ".ms-corner-top",
      ["bottle", "capsule", "blister"]
    );

    fillGroup(
      ".ms-corner-bottom",
      ["tube", "tablet", "dropper"]
    );

    fillGroup(
      ".ms-upload-decoration",
      ["bottle", "blister", "capsule"]
    );
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      refreshArtwork,
      { once: true }
    );
  } else {
    refreshArtwork();
  }
})();