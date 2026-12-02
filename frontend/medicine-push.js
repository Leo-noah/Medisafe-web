(() => {
  "use strict";

  const API =
    "https://obliged-surname-oxford.ngrok-free.dev";

  const TOKEN_KEY =
    "medisafe-push-device-token-v1";

  const ENABLED_KEY =
    "medisafe-reminders-enabled-v1";

  const form = document.getElementById(
    "medicine-form"
  );

  const status = document.getElementById(
    "mp-form-status"
  );

  if (!form || !status) return;

  const isMyanmar = () =>
    document.documentElement.lang.startsWith("my");

  const context = () =>
    window.MedicineAccountSync.contextId();

  const ready = () =>
    window.MedicineAccountSync?.canSyncReminders();

  const messages = {
    saving: [
      "Saving reminder times…",
      "သတိပေးချက်အချိန်များ သိမ်းနေပါသည်…"
    ],

    saved: [
      "Reminder times saved.",
      "သတိပေးချက်အချိန်များ သိမ်းပြီးပါပြီ။"
    ],

    empty: [
      "No reminders are scheduled.",
      "သတိပေးရန် အချိန်မရှိတော့ပါ။"
    ],

    permission: [
      "Choose Allow in the browser notification request to receive reminders.",
      "သတိပေးချက်ရရန် browser မေးလာပါက Allow ကို ရွေးပါ။"
    ],

    denied: [
      "Notifications are blocked. Allow this website in browser notification settings.",
      "အသိပေးချက် ပိတ်ထားပါသည်။ Browser notification settings တွင် ဤ website ကို Allow လုပ်ပါ။"
    ],

    failed: [
      "Reminder update failed. Previous reminder times may still apply. Reconnect and retry.",
      "Reminder update မပို့နိုင်ပါ။ အချိန်အဟောင်း ကျန်နေနိုင်ပါသည်။ အင်တာနက်ပြန်ချိတ်ပြီး ထပ်စမ်းပါ။"
    ],

    unsupported: [
      "This browser cannot receive push reminders.",
      "ဤ browser တွင် push သတိပေးချက် မရနိုင်ပါ။"
    ]
  };

  let currentMessage = "";
  let connectedContext = null;
  let queue = Promise.resolve();

  function show(key) {
    currentMessage = key;

    status.textContent =
      messages[key]?.[isMyanmar() ? 1 : 0] || "";

    status.classList.toggle(
      "is-error",

      [
        "denied",
        "failed",
        "unsupported"
      ].includes(key)
    );
  }

  function supported() {
    return (
      window.isSecureContext &&
      "Notification" in window &&
      "PushManager" in window &&
      "serviceWorker" in navigator
    );
  }

  function token() {
    let value = localStorage.getItem(
      TOKEN_KEY
    );

    if (value === null) {
      value = Array.from(
        crypto.getRandomValues(
          new Uint8Array(32)
        ),

        byte => byte
          .toString(16)
          .padStart(2, "0")
      ).join("");

      localStorage.setItem(
        TOKEN_KEY,
        value
      );
    }

    if (!/^[a-f0-9]{64}$/.test(value)) {
      throw new Error(
        "Invalid saved device token"
      );
    }

    return value;
  }

  async function request(
    path,
    method = "GET",
    body
  ) {
    const response = await fetch(
      API + path,
      {
        method,

        headers: {
          Authorization: `Bearer ${token()}`,
          "Content-Type": "application/json",
          "ngrok-skip-browser-warning": "1"
        },

        body: body === undefined
          ? undefined
          : JSON.stringify(body),

        signal: AbortSignal.timeout(30000)
      }
    );

    if (!response.ok) {
      throw new Error(
        `Reminder server: ${response.status}`
      );
    }

    return response.json();
  }

  const names = new Map();

  const nameKey = value =>
    String(value)
      .normalize("NFC")
      .trim()
      .toLowerCase();

  function addName(entry) {
    if (
      typeof entry.generic_name_en !== "string" ||
      typeof entry.generic_name_my !== "string"
    ) {
      return;
    }

    const value = {
      en: entry.generic_name_en,
      my: entry.generic_name_my
    };

    names.set(
      nameKey(value.en),
      value
    );

    names.set(
      nameKey(value.my),
      value
    );
  }

  addName({
    generic_name_en: "Paracetamol",
    generic_name_my: "ပါရာစီတမော"
  });

  addName({
    generic_name_en: "Ibuprofen",
    generic_name_my: "အိုင်ဗျူပရိုဖန်"
  });

  const catalogue = fetch(
    "./data/myanmar-200-general-information-audio-prelinked.json",

    {
      signal: AbortSignal.timeout(5000)
    }
  )
    .then(response => {
      if (!response.ok) {
        throw new Error(
          "Catalogue unavailable"
        );
      }

      return response.json();
    })
    .then(data => {
      const entries = Array.isArray(data)
        ? data
        : data.medicines || [];

      entries.forEach(addName);
    })
    .catch(() => {
      // Unknown names retain their original spelling.
    });

  function payload() {
    const data =
      window.MedicineAccountSync.getSnapshot();

    if (!validStoredData(data)) {
      throw new Error("Invalid records");
    }

    const short = value =>
      Array.from(value)
        .slice(0, 300)
        .join("");

    return {
      language: isMyanmar() ? "my" : "en",

      timezone:
        Intl.DateTimeFormat()
          .resolvedOptions()
          .timeZone,

      medicines: data.medicines.map(medicine => ({
        id: medicine.id,

        name: short(medicine.name),

        dose: short(medicine.dose),

        nameEn: short(
          names.get(
            nameKey(medicine.name)
          )?.en || medicine.name
        ),

        nameMy: short(
          names.get(
            nameKey(medicine.name)
          )?.my || medicine.name
        ),

        startDate: medicine.startDate,

        endDate: medicine.endDate || null,

        times: [
          ...new Set(medicine.times)
        ]
      })),

      logs: data.logs
        .slice(-4000)
        .map(log => ({
          medicineId: log.medicineId,
          date: log.date,
          time: log.time
        }))
    };
  }

  async function connect(expectedContext) {
    if (
      connectedContext === expectedContext
    ) {
      return;
    }

    await navigator.serviceWorker.register(
      new URL(
        "./sw.js",
        document.baseURI
      )
    );

    const registration =
      await navigator.serviceWorker.ready;

    const config = await request(
      "/config"
    );

    const padded =
      config.publicKey +
      "=".repeat(
        (4 - config.publicKey.length % 4) % 4
      );

    const bytes = Uint8Array.from(
      atob(
        padded
          .replace(/-/g, "+")
          .replace(/_/g, "/")
      ),

      character => character.charCodeAt(0)
    );

    let subscription =
      await registration.pushManager.getSubscription();

    if (!subscription) {
      subscription =
        await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: bytes
        });
    } else if (
      subscription.options.applicationServerKey
    ) {
      const old = new Uint8Array(
        subscription.options.applicationServerKey
      );

      if (
        old.length !== bytes.length ||
        !old.every(
          (byte, index) => byte === bytes[index]
        )
      ) {
        throw new Error(
          "Notification keys do not match"
        );
      }
    }

    if (
      context() !== expectedContext
    ) {
      return;
    }

    await request(
      "/subscription",
      "POST",
      subscription.toJSON()
    );

    if (
      context() !== expectedContext
    ) {
      return;
    }

    await window.MedicineAccountSync.bindDevice(
      token(),
      expectedContext
    );

    if (
      context() === expectedContext
    ) {
      connectedContext = expectedContext;
    }
  }

  function sync(permission = null) {
    if (!ready()) return;

    const expectedContext = context();

    queue = queue
      .catch(() => {})
      .then(async () => {
        try {
          if (permission) {
            await permission;
          }

          if (
            !ready() ||
            context() !== expectedContext
          ) {
            return;
          }

          if (!supported()) {
            show("unsupported");
            return;
          }

          if (
            Notification.permission === "denied"
          ) {
            show("denied");
            return;
          }

          if (
            Notification.permission !== "granted"
          ) {
            show("permission");
            return;
          }

          await catalogue;

          if (
            !ready() ||
            context() !== expectedContext
          ) {
            return;
          }

          show("saving");

          await connect(
            expectedContext
          );

          if (
            !ready() ||
            context() !== expectedContext
          ) {
            return;
          }

          const data = payload();

          await request(
            "/reminders",
            "PUT",
            data
          );

          if (
            context() === expectedContext
          ) {
            show(
              data.medicines.length
                ? "saved"
                : "empty"
            );
          }
        } catch {
          if (
            context() !== expectedContext
          ) {
            return;
          }

          connectedContext = null;

          show("failed");
        }
      });
  }

  function restore() {
    if (
      !ready() ||
      !supported() ||
      Notification.permission !== "granted"
    ) {
      return;
    }

    try {
      const data = payload();

      if (
        !data.medicines.length &&
        localStorage.getItem(ENABLED_KEY) !== "true"
      ) {
        return;
      }

      sync();
    } catch {
      show("failed");
    }
  }

  form.addEventListener(
    "submit",
    () => {
      /*
       * Ask during the user's click/submit gesture.
       * Account saving completes asynchronously.
       */
      if (
        ready() &&
        supported() &&
        Notification.permission === "default"
      ) {
        void Notification.requestPermission()
          .then(restore)
          .catch(() => {
            show("permission");
          });
      }
    },
    true
  );

  window.addEventListener(
    "medisafe:medicines-updated",
    () => {
      if (!ready()) return;

      try {
        localStorage.setItem(
          ENABLED_KEY,
          "true"
        );

        sync();
      } catch {
        show("failed");
      }
    }
  );

  window.addEventListener(
    "medisafe:account-changing",
    () => {
      connectedContext = null;
      show("");
    }
  );

  window.addEventListener(
    "online",
    restore
  );

  window.addEventListener(
    "storage",
    event => {
      if (
        event.key === "medisafe-personal-medicines-v1" ||
        event.key?.startsWith(
          "medisafe-account-cache-v1:"
        )
      ) {
        restore();
      }
    }
  );

  document.addEventListener(
    "visibilitychange",
    () => {
      if (!document.hidden) {
        restore();
      }
    }
  );

  new MutationObserver(() => {
    show(currentMessage);
    restore();
  }).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["lang"]
  });

  restore();
})();