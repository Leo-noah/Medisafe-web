(() => {
  "use strict";

  if (window.MedicineAccountSync) return;

  const API =
    "https://obliged-surname-oxford.ngrok-free.dev";

  const GUEST_KEY =
    "medisafe-personal-medicines-v1";

  const SDK =
    "https://www.gstatic.com/firebasejs/13.4.0";

  const CONFIG = {
    apiKey: "AIzaSyClfq1ihThvpzGFquNB91-23W-nLPoxe3M",
    authDomain: "medisafe-58366.firebaseapp.com",
    projectId: "medisafe-58366",
    appId: "1:1073227216867:web:413861d81a3bc26a00d2d6"
  };

  const empty = () => ({
    medicines: [],
    logs: []
  });

  const clone = value =>
    JSON.parse(JSON.stringify(value));

  let user = null;
  let known = false;
  let ready = false;
  let busy = false;
  let polling = false;

  let revision = 0;
  let current = empty();
  let epoch = 0;
  let submitted = false;

  let sdkPromise = null;
  let unsubscribe = null;

  let card;
  let status;
  let retry;
  let importButton;
  let guestButton;

  let statusKey = "loading";

  const context = () =>
    !known
      ? "loading"
      : user
        ? user.uid
        : "guest";

  const cacheKey = () =>
    user
      ? `medisafe-account-cache-v1:${user.uid}`
      : GUEST_KEY;

  const isMyanmar = () =>
    document.documentElement.lang.startsWith("my");

  const words = {
    loading: [
      "Checking your account…",
      "အကောင့် စစ်နေပါသည်…"
    ],

    connecting: [
      "Loading your account records…",
      "အကောင့်ဆေးစာရင်း ရယူနေပါသည်…"
    ],

    guest: [
      "Guest mode: saved in this browser only.",
      "အကောင့်မဝင်ထားပါ။ ဤ browser တွင်သာ သိမ်းပါသည်။"
    ],

    synced: [
      "Account records synced. Other signed-in devices update while connected.",
      "အကောင့်မှတ်တမ်း sync ပြီးပါပြီ။ ချိတ်ဆက်ထားသော အခြား device များတွင်လည်း ပြောင်းလဲပါမည်။"
    ],

    saving: [
      "Saving to your account…",
      "အကောင့်ထဲ သိမ်းနေပါသည်…"
    ],

    offline: [
      "Account sync is unavailable. Reconnect and retry. Account changes have not been saved.",
      "အကောင့် sync မရပါ။ အင်တာနက်ပြန်ချိတ်ပြီး ထပ်စမ်းပါ။ အကောင့်ပြောင်းလဲမှုကို မသိမ်းရသေးပါ။"
    ],

    conflict: [
      "This record changed on another device. The latest list is shown; check it and try again.",
      "ဤမှတ်တမ်းကို အခြား device မှ ပြောင်းထားပါသည်။ နောက်ဆုံးစာရင်းကို စစ်ပြီး ထပ်လုပ်ပါ။"
    ],

    damaged: [
      "Saved records could not be read. They have not been overwritten.",
      "သိမ်းထားသောမှတ်တမ်းကို မဖတ်ရပါ။ အစားမထိုးထားပါ။"
    ],

    rejected: [
      "The server rejected this change. Check the records: up to 200 medicines, 4000 taken records and 4000 characters per note are supported.",
      "ပြောင်းလဲမှုကို server က လက်မခံပါ။ ဆေး ၂၀၀၊ သောက်ပြီးမှတ်တမ်း ၄၀၀၀ နှင့် မှတ်စုတစ်ခုလျှင် စာလုံး ၄၀၀၀ အထိသာ လက်ခံပါသည်။ မှတ်တမ်းကို စစ်ပါ။"
    ]
  };

  function message(key) {
    statusKey = key;

    if (status) {
      status.textContent =
        words[key][isMyanmar() ? 1 : 0];
    }

    const notice = document.querySelector(
      ".storage-notice"
    );

    if (notice && known) {
      notice.textContent = user
        ? (
            isMyanmar()
              ? "အကောင့်ဆေးစာရင်းကို server တွင် သိမ်းပြီး အကောင့်တူသော device များနှင့် sync လုပ်ပါသည်။"
              : "Account records are stored on the server and synced with devices using this account."
          )
        : words.guest[isMyanmar() ? 1 : 0];
    }

    if (retry) {
      retry.hidden = ![
        "offline",
        "damaged"
      ].includes(key);

      retry.textContent = isMyanmar()
        ? "ပြန်ချိတ်မည်"
        : "Retry connection";
    }

    if (guestButton) {
      guestButton.hidden =
        known || key !== "offline";

      guestButton.textContent = isMyanmar()
        ? "အကောင့်မဝင်ဘဲ ဆက်သုံးမည်"
        : "Continue as guest";
    }

    if (importButton) {
      let raw = null;
      let imported = null;
      let hasGuest = false;

      try {
        raw = localStorage.getItem(GUEST_KEY);

        hasGuest = !!JSON.parse(
          raw || "null"
        )?.medicines?.length;

        imported = user && localStorage.getItem(
          `medisafe-imported-guest:${user.uid}`
        );
      } catch {
        // Keep the import button hidden for unreadable data.
      }

      importButton.hidden =
        !user ||
        !ready ||
        !hasGuest ||
        imported === raw;

      importButton.disabled = busy;

      importButton.textContent = isMyanmar()
        ? "Guest ဆေးစာရင်းကို အကောင့်သို့ ကူးမည်"
        : "Copy guest list to this account";
    }
  }

  function lock(value) {
    const form = document.getElementById(
      "medicine-form"
    );

    const list = document.getElementById(
      "medicine-list"
    );

    if (form) form.inert = value;
    if (list) list.inert = value;
  }

  function valid(data) {
    return (
      typeof validStoredData === "function" &&
      validStoredData(data)
    );
  }

  function publish(data, persistCache = true) {
    if (!valid(data)) {
      throw new Error("Invalid account records");
    }

    current = clone(data);

    // Reuse the existing medicine page's state and rendering.
    state = clone(data);
    dataReadable = true;

    if (persistCache) {
      try {
        localStorage.setItem(
          cacheKey(),
          JSON.stringify(data)
        );
      } catch {
        // Server-confirmed data can still be displayed.
      }
    }

    renderList();

    window.dispatchEvent(
      new Event("medisafe:medicines-updated")
    );
  }

  async function request(
    path,
    method = "GET",
    body,
    identity = user,
    extraHeaders = {}
  ) {
    if (!identity) {
      throw new Error("Google sign-in required");
    }

    const token = await identity.getIdToken();

    const controller = new AbortController();

    const timeout = setTimeout(
      () => controller.abort(),
      20000
    );

    try {
      const response = await fetch(API + path, {
        method,

        signal: controller.signal,

        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          "ngrok-skip-browser-warning": "1",
          ...extraHeaders
        },

        body: body === undefined
          ? undefined
          : JSON.stringify(body)
      });

      const payload = await response.json();

      if (
        response.status === 409 &&
        payload.current
      ) {
        return {
          conflict: payload.current
        };
      }

      if (!response.ok) {
        const error = new Error(
          `Account request failed: ${response.status}`
        );

        error.status = response.status;

        throw error;
      }

      return payload;
    } finally {
      clearTimeout(timeout);
    }
  }

  function equal(a, b) {
    return JSON.stringify(a) === JSON.stringify(b);
  }

  const logKey = log =>
    JSON.stringify([
      log.medicineId,
      log.date,
      log.time
    ]);

  /*
   * Merge changes against the latest server state.
   * Conflicting edits to the same record are not overwritten.
   */
  function mergeChanges(base, desired, latest) {
    function mergeList(before, after, remote, key) {
      const old = new Map(
        before.map(item => [key(item), item])
      );

      const next = new Map(
        after.map(item => [key(item), item])
      );

      const result = new Map(
        remote.map(item => [key(item), item])
      );

      const changedKeys = new Set([
        ...old.keys(),
        ...next.keys()
      ]);

      for (const id of changedKeys) {
        const a = old.get(id);
        const b = next.get(id);
        const c = result.get(id);

        if (equal(a, b)) continue;

        // Two devices marking the same dose taken are equivalent.
        if (
          key === logKey &&
          a === undefined &&
          b !== undefined &&
          c !== undefined
        ) {
          continue;
        }

        if (
          !equal(c, a) &&
          !equal(c, b)
        ) {
          throw new Error("conflict");
        }

        if (b === undefined) {
          result.delete(id);
        } else {
          result.set(id, b);
        }
      }

      return [...result.values()];
    }

    const medicines = mergeList(
      base.medicines,
      desired.medicines,
      latest.medicines,
      item => item.id
    );

    const logs = mergeList(
      base.logs,
      desired.logs,
      latest.logs,
      logKey
    );

    const medicineIds = new Set(
      medicines.map(item => item.id)
    );

    return {
      medicines,

      logs: logs.filter(
        log => medicineIds.has(log.medicineId)
      )
    };
  }

  async function saveAccount(
    desired,
    formSave = false,
    importedGuest = null
  ) {
    const identity = user;
    const version = epoch;

    const base = clone(current);

    let remote = {
      revision,
      data: clone(current)
    };

    busy = true;

    lock(true);
    message("saving");

    try {
      let result;

      for (let attempt = 0; attempt < 4; attempt++) {
        if (version !== epoch) return;

        const merged = mergeChanges(
          base,
          desired,
          remote.data
        );

        result = await request(
          "/account/state",
          "PUT",
          {
            revision: remote.revision,
            data: merged
          },
          identity
        );

        if (!result.conflict) break;

        remote = result.conflict;
        result = null;
      }

      if (version !== epoch) return;

      if (!result) {
        throw new Error("conflict");
      }

      revision = result.revision;
      ready = true;

      publish(result.data);

      if (
        formSave ||
        (
          editingId &&
          !current.medicines.some(
            item => item.id === editingId
          )
        )
      ) {
        resetForm();
      }

      if (importedGuest) {
        try {
          localStorage.setItem(
            `medisafe-imported-guest:${identity.uid}`,
            importedGuest
          );
        } catch {
          // The cloud save has already succeeded.
        }
      }

      showStatus();
      message("synced");
    } catch (error) {
      if (version !== epoch) return;

      if (error.message === "conflict") {
        revision = remote.revision;

        publish(remote.data);

        message("conflict");
      } else {
        message(
          [400, 413, 422].includes(error.status)
            ? "rejected"
            : "offline"
        );
      }
    } finally {
      if (version === epoch) {
        busy = false;

        lock(false);
        message(statusKey);
      }
    }
  }

  function persist(nextState) {
    if (
      !ready ||
      busy ||
      !valid(nextState)
    ) {
      if (!busy) message("offline");

      return false;
    }

    if (user) {
      void saveAccount(
        clone(nextState),
        submitted
      );

      // The async path renders after server confirmation.
      return false;
    }

    try {
      localStorage.setItem(
        GUEST_KEY,
        JSON.stringify(nextState)
      );

      publish(nextState, false);

      message("guest");

      return true;
    } catch {
      showStatus(
        "storageError",
        "error"
      );

      return false;
    }
  }

  async function refresh() {
    if (
      !known ||
      !user ||
      busy ||
      polling ||
      document.hidden
    ) {
      return;
    }

    const identity = user;
    const version = epoch;

    polling = true;

    try {
      const result = await request(
        "/account/state",
        "GET",
        undefined,
        identity
      );

      if (
        version !== epoch ||
        busy ||
        result.revision < revision
      ) {
        return;
      }

      if (!valid(result.data)) {
        throw new Error("Invalid account data");
      }

      const changed =
        !ready ||
        result.revision !== revision;

      revision = result.revision;
      ready = true;

      if (changed) {
        publish(result.data);
      }

      if (!busy) message("synced");
    } catch {
      if (
        version === epoch &&
        !busy
      ) {
        message("offline");
      }
    } finally {
      polling = false;
    }
  }

  async function switchIdentity(nextUser) {
    if (
      known &&
      user?.uid === nextUser?.uid
    ) {
      return;
    }

    const previousUid = user?.uid;

    epoch++;

    user = nextUser;
    known = true;
    ready = false;
    busy = false;

    if (
      previousUid &&
      previousUid !== user?.uid
    ) {
      try {
        localStorage.removeItem(
          `medisafe-account-cache-v1:${previousUid}`
        );
      } catch {
        // Account access still requires Firebase authentication.
      }
    }

    revision = 0;
    current = empty();

    window.dispatchEvent(
      new Event("medisafe:account-changing")
    );

    state = empty();
    dataReadable = true;

    resetForm();
    renderList();

    try {
      const saved = localStorage.getItem(
        cacheKey()
      );

      const local = saved
        ? JSON.parse(saved)
        : empty();

      if (!valid(local)) {
        throw new Error("Invalid saved data");
      }

      if (!user) ready = true;

      publish(local, false);

      message(
        user
          ? "connecting"
          : "guest"
      );
    } catch {
      dataReadable = false;
      message("damaged");
    }

    lock(false);

    document.documentElement.classList.remove(
      "ms-account-loading"
    );

    if (user) {
      await refresh();
    }
  }

  async function bootstrap() {
    message("loading");
    lock(true);

    try {
      if (!sdkPromise) {
        sdkPromise = Promise.all([
          import(`${SDK}/firebase-app.js`),
          import(`${SDK}/firebase-auth.js`)
        ]).catch(error => {
          sdkPromise = null;
          throw error;
        });
      }

      const [appSDK, authSDK] = await sdkPromise;

      const app =
        appSDK.getApps().find(
          item =>
            item.options.projectId === CONFIG.projectId
        ) ||
        appSDK.initializeApp(CONFIG);

      const auth = authSDK.getAuth(app);

      await auth.authStateReady();

      unsubscribe?.();

      unsubscribe = authSDK.onAuthStateChanged(
        auth,

        next => {
          void switchIdentity(next);
        },

        () => {
          message("offline");
        }
      );
    } catch {
      message("offline");
    }
  }

  window.MedicineAccountSync = {
    loadState() {},

    persist,

    isAccountMode: () =>
      known && user !== null,

    getSnapshot: () =>
      clone(current),

    contextId: context,

    canSyncReminders: () =>
      known && ready,

    async bindDevice(token, expectedContext) {
      if (
        expectedContext !== context() ||
        !ready
      ) {
        throw new Error("Account changed");
      }

      if (!user) {
        const response = await fetch(
          API + "/account/device/guest",
          {
            method: "POST",

            headers: {
              Authorization: `Bearer ${token}`,
              "ngrok-skip-browser-warning": "1"
            },

            signal: AbortSignal.timeout(20000)
          }
        );

        if (!response.ok) {
          throw new Error("Guest device update failed");
        }

        return;
      }

      await request(
        "/account/device",
        "POST",
        {
          language: isMyanmar() ? "my" : "en",

          timezone:
            Intl.DateTimeFormat()
              .resolvedOptions()
              .timeZone
        },
        user,
        {
          "X-Device-Token": token
        }
      );
    }
  };

  const style = document.createElement("style");

  style.textContent = `
    .ms-account-loading main.page {
      visibility: hidden;
    }

    .ms-sync-card {
      width: min(1120px, calc(100% - 32px));
      margin: 20px auto;
      padding: 16px 20px;

      border: 1px solid #cce2d5;
      border-radius: 12px;

      background: #e8f5ed;
      color: #104b3c;
      line-height: 1.9;
    }

    .ms-sync-card p {
      margin: 0;
    }

    .ms-sync-card button {
      min-height: 44px;
      margin: 10px 10px 0 0;
      padding: 10px 14px;

      border: 1px solid #99bfa9;
      border-radius: 9px;

      background: white;
      color: #146c54;
      font: inherit;
      cursor: pointer;
    }

    .ms-sync-card [hidden] {
      display: none !important;
    }
  `;

  document.head.append(style);

  document.documentElement.classList.add(
    "ms-account-loading"
  );

  function init() {
    const form = document.getElementById(
      "medicine-form"
    );

    if (!form) return;

    card = document.createElement("section");
    card.className = "ms-sync-card";

    status = document.createElement("p");

    status.setAttribute(
      "role",
      "status"
    );

    status.setAttribute(
      "aria-live",
      "polite"
    );

    retry = document.createElement("button");
    retry.type = "button";
    retry.hidden = true;

    importButton = document.createElement("button");
    importButton.type = "button";
    importButton.hidden = true;

    guestButton = document.createElement("button");
    guestButton.type = "button";
    guestButton.hidden = true;

    guestButton.addEventListener("click", () => {
      void switchIdentity(null);
    });

    card.append(
      status,
      retry,
      importButton,
      guestButton
    );

    const pageHeading = document.querySelector(
  "main.page .page-heading"
);

if (pageHeading) {
  pageHeading.after(card);
}

    form.addEventListener(
      "submit",
      () => {
        submitted = true;

        queueMicrotask(() => {
          submitted = false;
        });
      },
      true
    );

    retry.addEventListener("click", () => {
      if (!known) {
        void bootstrap();
      } else if (user) {
        void refresh();
      }
    });

    importButton.addEventListener("click", () => {
      if (
        !user ||
        !ready ||
        busy
      ) {
        return;
      }

      const accepted = confirm(
        isMyanmar()
          ? "ဤ browser ရှိ guest ဆေးစာရင်း၊ မှတ်စုနှင့် သောက်ပြီးမှတ်တမ်းကို လက်ရှိ Google အကောင့်သို့ ကူးမလား။ Guest မူရင်းစာရင်းကို မဖျက်ပါ။"
          : "Copy this browser's guest medicines, notes and taken records to this Google account? The original guest list will remain."
      );

      if (!accepted) return;

      try {
        const raw = localStorage.getItem(
          GUEST_KEY
        );

        const guest = JSON.parse(raw);

        if (!valid(guest)) {
          throw new Error("Invalid guest data");
        }

        const ids = new Map(
          guest.medicines.map(item => [
            item.id,
            crypto.randomUUID()
          ])
        );

        const desired = {
          medicines: [
            ...current.medicines,

            ...guest.medicines.map(item => ({
              ...item,
              id: ids.get(item.id)
            }))
          ],

          logs: [
            ...current.logs,

            ...guest.logs.map(log => ({
              ...log,
              medicineId: ids.get(log.medicineId)
            }))
          ]
        };

        void saveAccount(
          desired,
          false,
          raw
        );
      } catch {
        message("damaged");
      }
    });

    window.addEventListener("online", () => {
      void refresh();
    });

    document.addEventListener(
      "visibilitychange",
      () => {
        if (!document.hidden) {
          void refresh();
        }
      }
    );

    new MutationObserver(() => {
      message(statusKey);
    }).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["lang"]
    });

    setInterval(() => {
      void refresh();
    }, 5000);

    void bootstrap();
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      init,
      { once: true }
    );
  } else {
    init();
  }
})();