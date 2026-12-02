(() => {
  "use strict";

  const API_BASE = "http://127.0.0.1:8002";

  const CATALOGUE =
    "./data/myanmar-200-general-information-audio-prelinked.json";

  function start() {
    const input = document.getElementById("medicine-photo");
    const preview = document.getElementById("photo-preview");
    const panel = document.getElementById("photo-preview-panel");
    const search = document.getElementById("search");
    const information = document.getElementById("medicine-dialog");

    if (
      !input ||
      !preview ||
      !panel ||
      !search ||
      !information ||
      document.getElementById("ms-scan-controls")
    ) {
      return;
    }

    function node(tag, className, text) {
      const element = document.createElement(tag);

      if (className) element.className = className;
      if (text !== undefined) element.textContent = text;

      return element;
    }

    const isMyanmar = () =>
      document.documentElement.lang.startsWith("my");

    const tr = (en, my) => isMyanmar() ? my : en;

    const normalise = value =>
      String(value || "")
        .normalize("NFC")
        .trim()
        .toLowerCase();

    // Link this known salt name to general information only.
    // Preserve the original OCR name and strength.
    const genericName = value =>
      normalise(value) === "atorvastatin calcium"
        ? "atorvastatin"
        : normalise(value);

    let file = null;
    let ready = false;
    let busy = false;
    let result = null;
    let controller = null;
    let version = 0;
    let error = "";
    let medicines = [];
    let context = null;
    let openingFromScan = false;

    const controls = node("div", "ms-scan-controls");
    controls.id = "ms-scan-controls";

    const scanButton = node("button", "ms-scan-button");
    scanButton.type = "button";

    const status = node("p", "ms-scan-status");
    status.setAttribute("role", "status");

    controls.append(scanButton, status);
    (panel.querySelector("div") || panel).append(controls);

    const results = node("section", "ms-scan-results");
    results.hidden = true;
    panel.after(results);

    const contextPanel = node("section", "ms-scan-context");
    contextPanel.hidden = true;
    information.before(contextPanel);

    document.body.classList.add("ms-scanner-addon-enabled");
    document.addEventListener("medisafe:close-scan-result", () => {
  result = null;
  context = null;
  error = "";

  render();
  renderContext();
});

    function renderContext() {
      contextPanel.replaceChildren();
      contextPanel.hidden = !context;

      if (!context) return;

      contextPanel.append(
        node(
          "h3",
          "",
          tr(
            "Your scanned label",
            "သင် scan လုပ်ထားသော ဆေးအညွှန်း"
          )
        )
      );

      context.readings.forEach(reading => {
        const item = node("div", "ms-scan-reading");

        item.append(
          node("strong", "", reading.ingredient)
        );

        const conflict =
          reading.status === "strength_conflict";

        const choices = Array.isArray(
          reading.strength_candidates
        )
          ? reading.strength_candidates
          : [];

        const strength = conflict
          ? tr(
              "Different readings: ",
              "ကွဲနေသော ပမာဏများ: "
            ) + choices.join(" / ")
          : reading.strength ||
            tr(
              "Strength not read",
              "ပါဝင်ပမာဏ မဖတ်ရပါ"
            );

        item.append(
          node("p", "ms-scan-strength", String(strength))
        );

        contextPanel.append(item);
      });

      contextPanel.append(
        node(
          "p",
          "",
          tr(
            "Check the original label to confirm the ingredient, strength and whether it is per tablet, capsule or measured volume. This reading does not determine your prescribed dose.",
            "ဆေးအမည်၊ ပါဝင်ပမာဏနှင့် တစ်ပြား၊ တစ်တောင့် သို့မဟုတ် သတ်မှတ်အရည်ပမာဏအတွက် ဖြစ်ကြောင်း မူရင်းအညွှန်းနှင့် တိုက်စစ်ပါ။ ဤဖတ်ရလဒ်က သင့်အတွက် သောက်ပမာဏကို မသတ်မှတ်ပါ။"
          )
        )
      );

      contextPanel.append(
        node(
          "p",
          "ms-scan-note",
          tr(
            "The original general information follows below. Any catalogue strengths or dose tables are examples, not a match to your scanned product.",
            "အောက်တွင် မူလအထွေထွေအချက်အလက်ကို ဖတ်နိုင်ပါသည်။ Catalogue ပါ strength နှင့် ပမာဏဇယားများသည် ဥပမာများသာဖြစ်ပြီး scan လုပ်ထားသော product နှင့် အတည်မချိတ်ထားပါ။"
          )
        )
      );
    }

    function openOriginalInformation(medicine, readings) {
      openingFromScan = true;

      try {
        // Use the existing search without changing its code.
        search.value = medicine.generic_name_en;
        search.focus();

        search.dispatchEvent(
          new Event("input", { bubbles: true })
        );

        const names = [
          medicine.generic_name_en,
          medicine.generic_name_my
        ].map(normalise);

        const options = [
          ...document.querySelectorAll(
            '#medicine-suggestions button[role="option"]'
          )
        ];

        const option = options.find(button =>
          names.includes(
            normalise(
              button.querySelector(".suggestion-primary")
                ?.textContent
            )
          )
        );

        if (!option) {
          error = tr(
            "Medicine list is still loading. Retry Read information.",
            "ဆေးစာရင်း ဖတ်နေဆဲဖြစ်နိုင်ပါသည်။ အချက်အလက်ဖတ်မည်ကို ထပ်နှိပ်ပါ။"
          );

          render();
          return;
        }

        // The original page opens its original information panel.
        option.click();

        context = {
          readings: readings.map(reading => ({ ...reading }))
        };

        renderContext();

        contextPanel.scrollIntoView({
          behavior: "auto",
          block: "start"
        });
      } finally {
        openingFromScan = false;
      }
    }

    function informationChoices() {
      const choices = new Map();

      if (!result) return choices;

      function remember(match, readings) {
        const medicine = medicines.find(
          item => item.catalogue_key === match?.key
        );

        if (!medicine) return;

        const existing = choices.get(medicine.catalogue_key);

        if (existing) {
          existing.readings.push(...readings);
        } else {
          choices.set(medicine.catalogue_key, {
            medicine,
            readings: [...readings]
          });
        }
      }

      const combinations = result.combination_catalog_matches;

      if (
        Array.isArray(combinations) &&
        combinations.length
      ) {
        combinations.forEach(match =>
          remember(match, result.candidates)
        );
      } else {
        result.candidates.forEach(reading => {
          if (Array.isArray(reading.catalog_matches)) {
            reading.catalog_matches.forEach(match =>
              remember(match, [reading])
            );
          }

          // Exact lookup; no broad salt-name removal.
          const medicine = medicines.find(
            item =>
              genericName(item.generic_name_en) ===
              genericName(reading.ingredient)
          );

          if (
            medicine &&
            !choices.has(medicine.catalogue_key)
          ) {
            remember(
              { key: medicine.catalogue_key },
              [reading]
            );
          }
        });
      }

      return choices;
    }

    function render() {
      scanButton.textContent = busy
        ? tr("Scanning…", "ပုံဖတ်နေပါသည်…")
        : tr("Scan medicine photo", "ဆေးပုံကို စစ်မည်");

      scanButton.disabled = !ready || busy;

      status.textContent = busy
        ? tr(
            "Reading the label. Please wait…",
            "ဆေးအညွှန်းကို ဖတ်နေပါသည်…"
          )
        : error;

      status.hidden = !status.textContent;

      results.replaceChildren();
      results.hidden = !result;

      if (!result) return;

      results.append(
        node(
          "h2",
          "",
          tr("Photo scan result", "ဆေးပုံဖတ်ရလဒ်")
        )
      );

      results.append(
        node(
          "p",
          "ms-scan-note",
          tr(
            "Compare these readings with the actual label before using the information.",
            "အချက်အလက် မသုံးမီ ဖတ်ရလဒ်ကို မူရင်းဆေးအညွှန်းနှင့် တိုက်စစ်ပါ။"
          )
        )
      );

      if (!result.candidates.length) {
        results.append(
          node(
            "p",
            "",
            tr(
              "No known ingredient found. Try a clearer photo or search manually.",
              "ပါဝင်ဆေးအမည် မတွေ့ပါ။ ပုံရှင်းရှင်း ပြန်ရိုက်ပါ သို့မဟုတ် ကိုယ်တိုင်ရှာပါ။"
            )
          )
        );
      }

      if (result.status === "needs_review") {
        results.append(
          node(
            "p",
            "ms-scan-note",
            tr(
              "Readings differ. Check the label before selecting a result.",
              "ဖတ်ရလဒ်များ ကွဲနေပါသည်။ ရလဒ်မရွေးမီ အညွှန်းနှင့် တိုက်စစ်ပါ။"
            )
          )
        );
      }

      result.candidates.slice(0, 20).forEach(reading => {
        const row = node("div", "ms-scan-reading");

        row.append(
          node("strong", "", String(reading.ingredient || ""))
        );

        const strength =
          reading.status === "strength_conflict"
            ? tr(
                "Different readings: ",
                "ကွဲနေသော ပမာဏများ: "
              ) + (reading.strength_candidates || []).join(" / ")
            : reading.strength ||
              tr(
                "Strength not read",
                "ပါဝင်ပမာဏ မဖတ်ရပါ"
              );

        row.append(
          node("p", "ms-scan-strength", String(strength))
        );

        results.append(row);
      });

      const choices = informationChoices();

      choices.forEach(({ medicine, readings }) => {
        const name = isMyanmar()
          ? medicine.generic_name_my || medicine.generic_name_en
          : medicine.generic_name_en;

        const read = node(
          "button",
          "ms-scan-button",
          tr(
            "Read information: ",
            "အချက်အလက်ဖတ်မည်: "
          ) + name
        );

        read.type = "button";

        read.addEventListener("click", () => {
          openOriginalInformation(medicine, readings);
        });

        results.append(read);
      });

      if (result.candidates.length && !choices.size) {
        results.append(
          node(
            "p",
            "",
            tr(
              "Matching general information is unavailable. Search the ingredient manually.",
              "ကိုက်ညီသော အထွေထွေအချက်အလက် မရပါ။ ဆေးအမည်ကို ကိုယ်တိုင်ရှာပါ။"
            )
          )
        );
      }

      renderContext();
    }

    function reset() {
      version++;
      controller?.abort();
      controller = null;

      file = null;
      ready = false;
      busy = false;
      result = null;
      error = "";
      context = null;

      render();
      renderContext();
    }

    // Capture the file before the original preview resets the input.
    input.addEventListener(
      "change",
      () => {
        const selected = input.files?.[0];
        if (!selected) return;

        reset();

        const allowed = [
          "image/jpeg",
          "image/png",
          "image/webp"
        ];

        if (
          !allowed.includes(selected.type) ||
          !selected.size ||
          selected.size > 8 * 1024 * 1024
        ) {
          return;
        }

        file = selected;
      },
      true
    );

    preview.addEventListener("load", () => {
      ready = !!file;
      render();
    });

    preview.addEventListener("error", reset);

    document.getElementById("remove-photo")
      ?.addEventListener("click", reset);

    scanButton.addEventListener("click", async () => {
      if (!file || !ready || busy) return;

      const current = ++version;

      controller = new AbortController();
      const requestController = controller;

      const timer = setTimeout(
        () => requestController.abort(),
        180000
      );

      busy = true;
      error = "";
      result = null;
      context = null;

      render();
      renderContext();

      try {
        const data = new FormData();
        data.append("file", file, file.name);

        const response = await fetch(
          `${API_BASE.replace(/\/$/, "")}/scan-hybrid`,
          {
            method: "POST",
            body: data,
            signal: requestController.signal
          }
        );

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const payload = await response.json();

        if (!payload || !Array.isArray(payload.candidates)) {
          throw new Error("Invalid scanner response");
        }

        if (current === version) {
          result = payload;
        }
      } catch (failure) {
        if (current === version) {
          error = tr(
            "Scan failed. Check the scanner server and retry. ",
            "ပုံဖတ်မရပါ။ Scanner server ကို စစ်ပြီး ထပ်စမ်းပါ။ "
          ) + failure.message;
        }
      } finally {
        clearTimeout(timer);

        if (current === version) {
          busy = false;
          controller = null;
          render();
        }
      }
    });

    // Manual searches show the original information without scan context.
    document.addEventListener(
      "input",
      event => {
        if (event.target === search && !openingFromScan) {
          context = null;
          renderContext();
        }
      },
      true
    );

    document.addEventListener(
      "click",
      event => {
        if (
          !openingFromScan &&
          event.target instanceof Element &&
          event.target.closest(
            ".medicine-name-button, .medicine-suggestion, #close-dialog"
          )
        ) {
          context = null;
          renderContext();
        }
      },
      true
    );

    new MutationObserver(() => {
      render();
      renderContext();
    }).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["lang"]
    });

    const catalogueController = new AbortController();

    const catalogueTimer = setTimeout(
      () => catalogueController.abort(),
      15000
    );

    fetch(CATALOGUE, {
      signal: catalogueController.signal
    })
      .then(response => {
        if (!response.ok) {
          throw new Error("Catalogue unavailable");
        }

        return response.json();
      })
      .then(data => {
        medicines = Array.isArray(data)
          ? data
          : data.medicines || [];

        render();
      })
      .catch(() => {})
      .finally(() => clearTimeout(catalogueTimer));

    render();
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