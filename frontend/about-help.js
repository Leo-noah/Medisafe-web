(() => {
  "use strict";

  function init() {
    const root = document.getElementById("about-content");

    if (!root || root.dataset.ready === "true") {
      return;
    }

    root.dataset.ready = "true";

    let language = document.documentElement.lang.startsWith("my")
      ? "my"
      : "en";

    try {
      const saved = localStorage.getItem("medisafe-language");

      if (saved === "my" || saved === "en") {
        language = saved;
      }
    } catch {
      // The page works without browser storage.
    }

    const copy = {
      en: {
        title: "About MediSafe & Help",
        intro: "Learn how to use MediSafe, understand your medicine records, and find help when something does not work.",
        skip: "Skip to content",
        usageLink: "How to use",
        dataLink: "Records & privacy",
        helpLink: "Get help",
        notice: "You can use MediSafe's core features without an account. Google sign-in is optional.",
        aboutTitle: "What MediSafe helps you do",
        aboutIntro: "Explore medicine information in English or Myanmar and organise the schedule you have already been instructed to follow.",
        open: "Open page",
        usageTitle: "How to use MediSafe",
        dataTitle: "Medicine records & privacy",

        dataIntro: "Guest records stay in this browser. When account sync succeeds, signed-in records are stored on the MediSafe server under your Google account identity and can update across connected devices using the same account.",

        columnItem: "Information",
        columnUse: "Where it goes and how it is used",

        retention: "Guest records remain until you delete them or clear this website's browser data. Account records remain on the server after logout or clearing browser data. The current app does not provide automatic account-data expiry or a complete account-deletion control. Removing medicines updates the active records; it does not promise deletion of all server delivery history.",

        deleteTitle: "Removing records and stopping reminders",

        deleteNote: "Do not rely on logout, closing the page or clearing browser data to cancel reminders. First confirm that the relevant medicine deletion or schedule update has reached the server. An alert already delivered or in transit may still appear.",

        faqTitle: "Common questions",
        supportTitle: "Need more help?",

        supportIntro: "When asking the MediSafe team for technical help, describe the feature, what you expected, and what happened. A screenshot can help after you hide names, emails and medicine details.",

        supportNote: "For questions about which medicine to take or what dose is suitable, bring the original medicine label to a doctor or pharmacist.",

        boundary: "MediSafe provides general information and organisation tools. It does not diagnose a condition, prescribe treatment or calculate a personal dose.",

        features: [
          [
            "Find medicine information",
            "Search the catalogue, read information and listen to the available English or Myanmar recordings.",
            "find-medicine.html"
          ],
          [
            "Read a medicine photo",
            "Upload a clear label photo to read possible ingredients and strengths. Compare the result with the original package.",
            "find-medicine.html"
          ],
          [
            "Organise your medicines",
            "Save your existing instructions, dates and times, then mark a scheduled dose taken after taking it.",
            "my-medicines.html"
          ],
          [
            "Explore the Safety Guide",
            "Browse 50 predefined questions, search answers and follow related questions. Listen to the available recordings.",
            "safety-guide.html"
          ]
        ],

        usage: [
          [
            "find",
            "Search by medicine name",
            [
              "Open Find Medicine.",
              "Type an English or Myanmar medicine name and select a matching entry.",
              "Read the information. Use Listen if you prefer the available recording."
            ],
            "find-medicine.html"
          ],
          [
            "photo",
            "Scan a medicine photo",
            [
              "Choose a clear photo where the label text is readable.",
              "Press the scan button and wait for the result. The scanner service must be reachable from your device.",
              "Compare every ingredient and strength with the original label. Ask a pharmacist if the result is unclear or different."
            ],
            "find-medicine.html"
          ],
          [
            "schedule",
            "Save and record a scheduled dose",
            [
              "Open My Medicine and enter the medicine name, instructed amount, dates and scheduled times.",
              "Choose Save medicine. In guest mode, records are saved in this browser. When signed in, wait for the account sync confirmation.",
              "If you want reminders, allow notification permission and check the reminder connection status. Account saving and notification delivery are separate steps.",
              "After taking a dose, choose Mark taken. Use Mark all taken only after taking every dose in that group.",
              "Edits, deletions and taken updates reach other devices after successful account sync. Remaining reminders are updated when the server receives the changes."
            ],
            "my-medicines.html"
          ],
          [
            "guide",
            "Use the Safety Guide",
            [
              "Choose a topic or search for a keyword.",
              "Open a question to read its answer. Other questions appear in a scrollable list.",
              "Use Listen or choose a related question. Opening another topic resets the previous topic; open answers close after three minutes."
            ],
            "safety-guide.html"
          ]
        ],

        privacy: [
          [
            "Guest medicine records",
            "Without sign-in, medicine names, amounts, dates, times, personal notes and taken records are saved in this browser for this website origin. Other people using the same browser profile may access guest records."
          ],
          [
            "Signed-in medicine records",
            "After Google sign-in and successful account sync, medicine lists, personal notes and taken records are stored on the MediSafe server under the authenticated account. Devices using that account receive updates while connected. Check the sync status before assuming an edit has been saved."
          ],
          [
            "Guest import and browser cache",
            "Guest records are separate and are not automatically merged into an account. They are copied only when you choose the import action and the save succeeds. A browser cache helps display account records; cached data alone does not confirm that new edits reached the server."
          ],
          [
            "Google sign-in",
            "Firebase Authentication handles Google sign-in. The header displays your account name and photo and uses a display cache. The backend verifies the Firebase sign-in token to identify the account. Signing out does not delete the Google account or the medicine records saved on the MediSafe server."
          ],
          [
            "Reminder service and device connection",
            "When notification permission is granted and reminder sync succeeds, the server stores this browser's notification subscription, schedules, medicine names, recorded amounts and taken status. A signed-in device can be linked to its account for reminder updates. Personal notes are included in account storage but are not included in reminder payloads or notification text."
          ],
          [
            "Medicine photos",
            "Pressing Scan sends the selected image to the configured scanner backend. The app has no user-facing permanent photo archive. Processing may use temporary buffers or files; hosting and logging retention depend on the scanner deployment."
          ],
          [
            "Preferences and external services",
            "Language and saved-shop preferences are stored in this browser. Google services handle authentication and push delivery. External news and pharmacy links open websites with their own privacy practices."
          ]
        ],

        removal: [
          "Open My Medicine. For account records, sign into the correct Google account and wait for account sync to succeed. For guest records, use the browser and website origin where they were saved.",
          "Choose Delete for each medicine you want to remove and confirm. The medicine and its related taken records are removed from the current list when the save succeeds.",
          "For signed-in records, wait for the account sync confirmation. The updated account list is shared with connected devices using the same account. Guest deletion affects this browser's guest list.",
          "If reminders were connected, check that the latest reminder update succeeds. If the connection fails, reconnect and verify the current list and server status before assuming reminders have stopped.",
          "Clearing browser data removes local preferences, guest records and cached information but does not delete server account records. Logout is separate from record deletion. The current app does not provide complete account-data deletion."
        ],

        faqs: [
          [
            "guest",
            "Do I need an account?",
            "No. Medicine search, photo scanning, the Safety Guide and local medicine records do not require Google sign-in. Reminders need browser permission and a working reminder service, rather than a Google login."
          ],
          [
            "sync",
            "Will Google login sync my phone and laptop?",
            "Yes, when both devices use the same Google account and account sync succeeds. Keep them connected and check My Medicine's sync status. Existing guest records remain separate until you choose to import them."
          ],
          [
            "refresh",
            "Will records remain after a refresh?",
            "Guest records normally remain in the same browser and website origin. Signed-in records can be loaded again from the account server after successful authentication and sync. Localhost and the public website have separate browser storage and login sessions."
          ],
          [
            "logout",
            "Does logging out delete records or stop reminders?",
            "Logout ends the Google session and My Medicine returns to the guest context. It does not delete account records from the server or copy them into another account. Do not rely on logout to cancel reminders; verify the relevant schedule update while connected."
          ],
          [
            "notifications",
            "Why did a reminder not arrive?",
            "Check this website's notification permission, device notification settings, internet connection and the save status in My Medicine. The reminder backend and its connection must be running. Delivery can be delayed or suppressed by the browser or device."
          ],
          [
            "repeats",
            "How do the three reminders work?",
            "The server is configured to schedule up to three reminders: at the dose time, one minute later and two minutes later. A successfully synced Mark taken update excludes that dose from remaining reminders. An alert already delivered or in transit may still appear."
          ],
          [
            "power",
            "Will my powered-off laptop show a notification?",
            "No notification can be displayed on a powered-off device. If the laptop also hosts the reminder backend, shutting it down stops that backend from sending reminders to other devices too."
          ],
          [
            "audio",
            "Why does Listen not play?",
            "Check volume, mute settings and the network connection. The generated audio files and their index must be included with the website. If a Safety Guide answer changes, its audio must be regenerated to match."
          ],
          [
            "scan",
            "Why does the photo scan fail?",
            "Use a clear supported image and check that the scanner service is available. If it runs only on a developer's laptop, it must be made reachable from the device using the website. Search by name if scanning is unavailable."
          ],
          [
            "lock",
            "Can the medicine name appear on my lock screen?",
            "Yes. Reminder notifications include medicine names and amounts. Check your device's notification-preview and lock-screen settings if you prefer to hide that content."
          ]
        ]
      },

      my: {
        title: "MediSafe အကြောင်းနှင့် အကူအညီ",
        intro: "MediSafe အသုံးပြုနည်း၊ ဆေးမှတ်တမ်းသိမ်းဆည်းပုံနှင့် အခက်အခဲရှိချိန် စစ်ဆေးရမည့်အချက်များကို လေ့လာပါ။",
        skip: "အကြောင်းအရာသို့ သွားမည်",
        usageLink: "အသုံးပြုနည်း",
        dataLink: "ဆေးမှတ်တမ်းနှင့် ကိုယ်ရေးအချက်အလက်",
        helpLink: "အကူအညီ",
        notice: "MediSafe ၏ အဓိကလုပ်ဆောင်ချက်များကို အကောင့်မဝင်ဘဲ သုံးနိုင်ပါသည်။ Google အကောင့်ဝင်ခြင်းသည် ရွေးချယ်နိုင်သောလုပ်ဆောင်ချက် ဖြစ်ပါသည်။",
        aboutTitle: "MediSafe က ဘာကူညီပေးသလဲ။",
        aboutIntro: "ဆေးဝါးအချက်အလက်ကို English သို့မဟုတ် မြန်မာဘာသာဖြင့် လေ့လာပြီး ညွှန်ကြားထားပြီးသော ဆေးသောက်အစီအစဉ်ကို စနစ်တကျ မှတ်တမ်းတင်နိုင်ပါသည်။",
        open: "စာမျက်နှာဖွင့်မည်",
        usageTitle: "အသုံးပြုနည်း",
        dataTitle: "ဆေးမှတ်တမ်းနှင့် ကိုယ်ရေးအချက်အလက်",

        dataIntro: "အကောင့်မဝင်ဘဲ သိမ်းထားသောမှတ်တမ်းသည် လက်ရှိ browser တွင်သာ ရှိပါသည်။ အကောင့်ဝင်ပြီး sync အောင်မြင်ပါက မှတ်တမ်းများကို Google အကောင့်အထောက်အထားအလိုက် MediSafe server တွင် သိမ်းပြီး အကောင့်တူသော ချိတ်ဆက်ထားသည့် device များကြား ပြောင်းလဲမှုများကို ရရှိနိုင်ပါသည်။",

        columnItem: "အချက်အလက်",
        columnUse: "ဘယ်မှာသိမ်းပြီး ဘာအတွက်သုံးသလဲ။",

        retention: "Guest မှတ်တမ်းသည် မိမိဖျက်ခြင်း သို့မဟုတ် browser data ရှင်းခြင်းအထိ ကျန်ပါသည်။ Logout လုပ်ခြင်းနှင့် browser data ရှင်းခြင်းက server ပေါ်ရှိ account မှတ်တမ်းကို မဖျက်ပါ။ လက်ရှိ app တွင် account ဒေတာကို အချိန်သတ်မှတ်၍ အလိုအလျောက်ဖျက်ခြင်းနှင့် အကောင့်ဒေတာအားလုံးဖျက်ရန် ခလုတ် မပါသေးပါ။ ဆေးဖျက်ခြင်းသည် လက်ရှိစာရင်းကို ပြင်ဆင်ခြင်းဖြစ်ပြီး server ပို့ဆောင်မှုမှတ်တမ်းအားလုံး ပျက်သွားကြောင်း မဆိုလိုပါ။",

        deleteTitle: "မှတ်တမ်းဖျက်ခြင်းနှင့် သတိပေးချက်ရပ်ခြင်း",

        deleteNote: "Logout လုပ်ခြင်း၊ page ပိတ်ခြင်း သို့မဟုတ် browser data ရှင်းခြင်းကို reminder ပယ်ဖျက်ခြင်းအဖြစ် မယူဆပါနှင့်။ ဆေးဖျက်ခြင်း သို့မဟုတ် အချိန်စာရင်းပြောင်းခြင်းကို server က လက်ခံပြီးကြောင်း အရင်စစ်ပါ။ ပို့ပြီးသား သို့မဟုတ် လမ်းတွင်ရှိနေသော alert တစ်ခုက ဆက်ပေါ်လာနိုင်ပါသည်။",

        faqTitle: "အများဆုံးမေးသော မေးခွန်းများ",
        supportTitle: "အကူအညီ ထပ်လိုပါသလား။",

        supportIntro: "နည်းပညာအခက်အခဲအတွက် MediSafe အဖွဲ့ကို မေးရာတွင် သုံးနေသောလုပ်ဆောင်ချက်၊ မျှော်လင့်ထားသည့်အရာနှင့် တကယ်ဖြစ်သွားသည့်အရာကို ရှင်းပြပါ။ Screenshot ပေးမည်ဆိုပါက အမည်၊ email နှင့် ဆေးအချက်အလက်ကို အရင်ဖုံးပါ။",

        supportNote: "မည်သည့်ဆေး သို့မဟုတ် ပမာဏက သင့်လျော်သလဲဆိုသည့်မေးခွန်းအတွက် မူရင်းဆေးအညွှန်းနှင့်အတူ ဆရာဝန် သို့မဟုတ် ဆေးဝါးပညာရှင်ကို မေးပါ။",

        boundary: "MediSafe သည် အထွေထွေအချက်အလက်နှင့် မှတ်တမ်းစီမံကိရိယာများကို ပေးပါသည်။ ရောဂါသတ်မှတ်ခြင်း၊ ဆေးညွှန်းပေးခြင်း သို့မဟုတ် တစ်ဦးချင်းသောက်ပမာဏ တွက်ပေးခြင်း မပြုပါ။",

        features: [
          [
            "ဆေးအကြောင်း လေ့လာရန်",
            "ဆေးစာရင်းထဲတွင် ရှာဖွေပြီး အချက်အလက်ဖတ်ရန်နှင့် ရရှိနိုင်သော English/မြန်မာ အသံဖိုင်များ နားထောင်ရန်။",
            "find-medicine.html"
          ],
          [
            "ဆေးပုံမှ စာဖတ်ရန်",
            "ရှင်းလင်းသော အညွှန်းပုံမှ ဖြစ်နိုင်သော ပါဝင်ပစ္စည်းနှင့် strength ကို ဖတ်ပြီး မူရင်းဘူးနှင့် တိုက်စစ်ရန်။",
            "find-medicine.html"
          ],
          [
            "ဆေးသောက်အစီအစဉ် မှတ်ရန်",
            "ညွှန်ကြားထားသောပမာဏ၊ ရက်နှင့် အချိန်ကို သိမ်းပြီး အမှန်တကယ်သောက်ပြီးမှ တစ်ကြိမ်စာကို သောက်ပြီးမှတ်ရန်။",
            "my-medicines.html"
          ],
          [
            "ဆေးဝါးလမ်းညွှန် လေ့လာရန်",
            "ကြိုရေးထားသော မေးခွန်း ၅၀ ကို ရှာဖတ်ရန်၊ ဆက်စပ်မေးခွန်းများကို ကြည့်ရန်နှင့် ရရှိနိုင်သော အသံဖိုင် နားထောင်ရန်။",
            "safety-guide.html"
          ]
        ],

        usage: [
          [
            "find",
            "ဆေးအမည်ဖြင့် ရှာနည်း",
            [
              "ဆေးရှာရန် စာမျက်နှာကို ဖွင့်ပါ။",
              "English သို့မဟုတ် မြန်မာဆေးအမည်ရိုက်ပြီး ကိုက်ညီသောဆေးကို ရွေးပါ။",
              "အချက်အလက်ကို ဖတ်ပါ။ အသံဖိုင်နားထောင်လိုပါက နားထောင်မည်ကို နှိပ်ပါ။"
            ],
            "find-medicine.html"
          ],
          [
            "photo",
            "ဆေးပုံ စစ်နည်း",
            [
              "အညွှန်းစာသား ရှင်းလင်းစွာမြင်ရသောပုံကို ရွေးပါ။",
              "စစ်မည်ကို နှိပ်ပြီး ရလဒ်ကို စောင့်ပါ။ သင့် device မှ scanner ဝန်ဆောင်မှုကို ချိတ်ဆက်နိုင်ရန် လိုပါသည်။",
              "ဖတ်ရသော ပါဝင်ပစ္စည်းနှင့် strength တစ်ခုစီကို မူရင်းအညွှန်းနှင့် တိုက်စစ်ပါ။ မရှင်းလင်း သို့မဟုတ် မကိုက်ညီလျှင် ဆေးဝါးပညာရှင်ကို မေးပါ။"
            ],
            "find-medicine.html"
          ],
          [
            "schedule",
            "ဆေးစာရင်းသိမ်းပြီး သောက်ပြီးမှတ်နည်း",
            [
              "ကိုယ်ပိုင်ဆေးစာရင်းကို ဖွင့်ပြီး ဆေးအမည်၊ ညွှန်ကြားထားသောပမာဏ၊ ရက်နှင့် အချိန်များ ဖြည့်ပါ။",
              "ဆေးသိမ်းမည်ကို နှိပ်ပါ။ Guest mode တွင် ဤ browser ၌ သိမ်းပါသည်။ အကောင့်ဝင်ထားပါက account sync အတည်ပြုချက်ကို စောင့်ပါ။",
              "Reminder လိုပါက notification permission ပေးပြီး reminder ချိတ်ဆက်မှုကို စစ်ပါ။ Account သိမ်းခြင်းနှင့် notification ပို့ဆောင်ခြင်းသည် သီးခြားအဆင့်များ ဖြစ်ပါသည်။",
              "ဆေးသောက်ပြီးမှ သောက်ပြီးခလုတ်ကို နှိပ်ပါ။ အုပ်စုထဲရှိ ဆေးအားလုံး သောက်ပြီးမှသာ အားလုံးသောက်ပြီးခလုတ်ကို အသုံးပြုပါ။",
              "Account sync အောင်မြင်ပြီးမှ ပြင်ဆင်ချက်၊ ဖျက်ခြင်းနှင့် သောက်ပြီးမှတ်တမ်းကို အခြား device များ ရရှိပါမည်။ Server က ပြောင်းလဲမှုကို ရရှိသည့်အခါ ကျန် reminder များကို ပြင်ဆင်ပါသည်။"
            ],
            "my-medicines.html"
          ],
          [
            "guide",
            "ဆေးဝါးလမ်းညွှန် သုံးနည်း",
            [
              "ခေါင်းစဉ်ကို ရွေးပါ သို့မဟုတ် စကားလုံးဖြင့် ရှာပါ။",
              "မေးခွန်းကို နှိပ်ပြီး အဖြေဖတ်ပါ။ အခြားမေးခွန်းများကို အတွင်း scrollbar ဖြင့် ကြည့်နိုင်ပါသည်။",
              "အသံနားထောင်ပါ သို့မဟုတ် ဆက်စပ်မေးခွန်းကို ရွေးပါ။ အခြား topic ကို ဖွင့်လျှင် အရင် topic ပြန်ပိတ်ပြီး ဖွင့်ထားသောအဖြေသည် ၃ မိနစ်အကြာ ပိတ်ပါသည်။"
            ],
            "safety-guide.html"
          ]
        ],

        privacy: [
          [
            "အကောင့်မဝင်ဘဲ သိမ်းထားသောမှတ်တမ်း",
            "ဆေးအမည်၊ ပမာဏ၊ ရက်၊ အချိန်၊ ကိုယ်ပိုင်မှတ်စုနှင့် သောက်ပြီးမှတ်တမ်းကို လက်ရှိ website လိပ်စာအတွက် ဤ browser တွင် သိမ်းပါသည်။ Browser profile တူတူသုံးသူများက guest မှတ်တမ်းကို ကြည့်နိုင်ပါသည်။"
          ],
          [
            "အကောင့်ဝင်ထားသော ဆေးမှတ်တမ်း",
            "Google အကောင့်ဝင်ပြီး account sync အောင်မြင်ပါက ဆေးစာရင်း၊ ကိုယ်ပိုင်မှတ်စုနှင့် သောက်ပြီးမှတ်တမ်းကို သက်ဆိုင်ရာအကောင့်အလိုက် MediSafe server တွင် သိမ်းပါသည်။ အကောင့်တူသော device များ ချိတ်ဆက်ထားစဉ် ပြောင်းလဲမှုများ ရရှိပါမည်။ ပြင်ဆင်ချက်သိမ်းပြီးဟု မယူဆမီ sync အခြေအနေကို စစ်ပါ။"
          ],
          [
            "Guest စာရင်းကူးထည့်ခြင်းနှင့် browser cache",
            "Guest စာရင်းသည် သီးခြားဖြစ်ပြီး အကောင့်ထဲ အလိုအလျောက် မပေါင်းပါ။ မိမိက ကူးထည့်ရန် ရွေးချယ်ပြီး save အောင်မြင်မှသာ ကူးပါသည်။ Account မှတ်တမ်းကို မြန်မြန်ပြရန် browser cache ထားပါသည်။ Cache တွင် ပေါ်နေခြင်းတစ်ခုတည်းက ပြင်ဆင်ချက်အသစ် server သို့ရောက်ပြီးကြောင်း မဆိုလိုပါ။"
          ],
          [
            "Google အကောင့်ဝင်ခြင်း",
            "Firebase Authentication ဖြင့် Google အကောင့်ဝင်ပါသည်။ Header တွင် အကောင့်အမည်နှင့်ပုံကို ပြပြီး display cache ကို အသုံးပြုပါသည်။ Backend က Firebase sign-in token ကို စစ်ပြီး အကောင့်ကို ခွဲခြားပါသည်။ Logout လုပ်ခြင်းက Google အကောင့်နှင့် MediSafe server တွင် သိမ်းထားသော ဆေးမှတ်တမ်းကို မဖျက်ပါ။"
          ],
          [
            "Reminder ဝန်ဆောင်မှုနှင့် device ချိတ်ဆက်မှု",
            "Notification ခွင့်ပြုပြီး reminder sync အောင်မြင်ပါက browser ၏ notification subscription၊ အချိန်စာရင်း၊ ဆေးအမည်၊ မှတ်တမ်းတင်ထားသောပမာဏနှင့် သောက်ပြီးအခြေအနေကို server တွင် သိမ်းပါသည်။ အကောင့်ဝင်ထားသော device ကို reminder update များအတွက် အကောင့်နှင့် ချိတ်ဆက်နိုင်ပါသည်။ ကိုယ်ပိုင်မှတ်စုကို account မှတ်တမ်းတွင် သိမ်းသော်လည်း reminder payload နှင့် notification စာသားတွင် မထည့်ပါ။"
          ],
          [
            "ရွေးထားသောဆေးပုံ",
            "Scan နှိပ်သည့်အခါ ရွေးထားသောပုံကို သတ်မှတ်ထားသော scanner backend ဆီ ပို့ပါသည်။ App တွင် အသုံးပြုသူအတွက် အမြဲတမ်းပုံသိမ်းထားသော archive မပါပါ။ စစ်ဆေးနေစဉ် ယာယီ buffer သို့မဟုတ် ဖိုင် အသုံးပြုနိုင်ပြီး hosting နှင့် log သိမ်းဆည်းမှုသည် scanner deployment ပေါ် မူတည်ပါသည်။"
          ],
          [
            "ရွေးချယ်မှုများနှင့် ပြင်ပဝန်ဆောင်မှု",
            "ဘာသာစကားနှင့် မှတ်ထားသောဆေးဆိုင် ရွေးချယ်မှုများကို browser တွင် သိမ်းပါသည်။ Google ဝန်ဆောင်မှုများက authentication နှင့် push ပို့ဆောင်မှုကို ဆောင်ရွက်ပါသည်။ ပြင်ပသတင်းနှင့် ဆေးဆိုင်လင့်ခ်များတွင် သက်ဆိုင်ရာ website ၏ privacy စည်းမျဉ်းများ ရှိပါသည်။"
          ]
        ],

        removal: [
          "ကိုယ်ပိုင်ဆေးစာရင်းကို ဖွင့်ပါ။ Account မှတ်တမ်းအတွက် မှန်ကန်သော Google အကောင့်ဝင်ပြီး sync အောင်မြင်သည်အထိ စောင့်ပါ။ Guest မှတ်တမ်းအတွက် မူလသိမ်းထားသော browser နှင့် website လိပ်စာကို အသုံးပြုပါ။",
          "ဖယ်လိုသောဆေးတစ်ခုစီ၏ ဖျက်မည်ကို နှိပ်ပြီး အတည်ပြုပါ။ Save အောင်မြင်သည့်အခါ ထိုဆေးနှင့်ဆိုင်သော သောက်ပြီးမှတ်တမ်းကိုပါ လက်ရှိစာရင်းမှ ဖယ်ပါသည်။",
          "အကောင့်ဝင်ထားပါက account sync အတည်ပြုချက်ကို စောင့်ပါ။ ပြင်ဆင်ထားသောစာရင်းကို အကောင့်တူပြီး ချိတ်ဆက်ထားသော device များလည်း ရရှိပါမည်။ Guest စာရင်းဖျက်ခြင်းက ဤ browser ၏ guest စာရင်းကိုသာ သက်ရောက်ပါသည်။",
          "Reminder ချိတ်ထားပါက နောက်ဆုံး reminder update အောင်မြင်ကြောင်း စစ်ပါ။ ချိတ်မရပါက ပြန်ချိတ်ပြီး လက်ရှိစာရင်းနှင့် server အခြေအနေကို စစ်ပြီးမှ reminder ရပ်ပြီဟု ယူဆပါ။",
          "Browser data ရှင်းခြင်းက local ရွေးချယ်မှု၊ guest မှတ်တမ်းနှင့် cache ကို ဖယ်ရှားသော်လည်း server account မှတ်တမ်းကို မဖျက်ပါ။ Logout နှင့် မှတ်တမ်းဖျက်ခြင်းသည် သီးခြားဖြစ်ပါသည်။ လက်ရှိ app တွင် account ဒေတာအားလုံးကို ဖျက်ရန် လုပ်ဆောင်ချက် မပါသေးပါ။"
        ],

        faqs: [
          [
            "guest",
            "အကောင့် မဖြစ်မနေလိုသလား။",
            "မလိုပါ။ ဆေးရှာခြင်း၊ ပုံစစ်ခြင်း၊ ဆေးဝါးလမ်းညွှန်နှင့် local ဆေးမှတ်တမ်းကို Google အကောင့်မဝင်ဘဲ သုံးနိုင်ပါသည်။ Reminder အတွက် Google login အစား browser permission နှင့် အလုပ်လုပ်နေသော reminder ဝန်ဆောင်မှု လိုပါသည်။"
          ],
          [
            "sync",
            "Google အကောင့်တူရင် ဖုန်းနဲ့ laptop စာရင်းတူမလား။",
            "Google အကောင့်တူပြီး account sync အောင်မြင်ပါက စာရင်းတူပါမည်။ Device များကို အင်တာနက်ချိတ်ထားပြီး ကိုယ်ပိုင်ဆေးစာရင်းရှိ sync အခြေအနေကို စစ်ပါ။ Guest မှတ်တမ်းများကို မိမိက ကူးထည့်ရန် မရွေးချယ်ရသေးလျှင် သီးခြားရှိနေပါမည်။"
          ],
          [
            "refresh",
            "Refresh လုပ်ရင် မှတ်တမ်းကျန်မလား။",
            "Guest မှတ်တမ်းသည် ပုံမှန်အားဖြင့် browser နှင့် website လိပ်စာတူလျှင် ကျန်ပါသည်။ အကောင့်ဝင်ပြီး authentication နှင့် sync အောင်မြင်ပါက account server မှ မှတ်တမ်းကို ပြန်ရနိုင်ပါသည်။ Localhost နှင့် public website တို့၏ browser storage နှင့် login session သည် သီးခြားဖြစ်ပါသည်။"
          ],
          [
            "logout",
            "Logout လုပ်ရင် ဆေးစာရင်းဖျက်ပြီး reminder ရပ်မလား။",
            "Logout က Google session ကို အဆုံးသတ်ပြီး ကိုယ်ပိုင်ဆေးစာရင်းကို guest context သို့ ပြောင်းပါသည်။ Server မှ account မှတ်တမ်းကို မဖျက်သလို အခြားအကောင့်သို့လည်း မကူးပါ။ Logout ကို reminder ပယ်ဖျက်ခြင်းအဖြစ် မယူဆဘဲ ချိတ်ဆက်ထားစဉ် သက်ဆိုင်ရာအချိန်စာရင်း update ကို စစ်ပါ။"
          ],
          [
            "notifications",
            "Notification မဝင်ရင် ဘာစစ်ရမလဲ။",
            "Website notification permission၊ device notification settings၊ အင်တာနက်နှင့် ကိုယ်ပိုင်ဆေးစာရင်း၏ သိမ်းပြီးအခြေအနေကို စစ်ပါ။ Reminder backend နှင့် ချိတ်ဆက်မှု အလုပ်လုပ်နေရပါမည်။ Browser သို့မဟုတ် device ကြောင့် ပို့ဆောင်မှု နောက်ကျခြင်း၊ မပြခြင်း ဖြစ်နိုင်ပါသည်။"
          ],
          [
            "repeats",
            "သတိပေးချက် ၃ ကြိမ်က ဘယ်လိုအလုပ်လုပ်သလဲ။",
            "Server က သတ်မှတ်ဆေးသောက်ချိန်၊ နောက် ၁ မိနစ်နှင့် ၂ မိနစ်တွင် စုစုပေါင်း ၃ ကြိမ်အထိ စီစဉ်ပါသည်။ သောက်ပြီးမှတ်ခြင်းကို server ဆီ အောင်မြင်စွာပို့ပြီးပါက ထိုတစ်ကြိမ်စာကို ကျန်သတိပေးချက်မှ ဖယ်ပါသည်။ ပို့ပြီးသား သို့မဟုတ် လမ်းတွင်ရှိနေသော alert တစ်ခုက ဆက်ပေါ်လာနိုင်ပါသည်။"
          ],
          [
            "power",
            "Laptop ပိတ်ထားလျှင် notification ပြမလား။",
            "ပိတ်ထားသော device တွင် notification မပြနိုင်ပါ။ ထို laptop ပေါ်တွင် reminder backend ကိုပါ ဖွင့်ထားခြင်းဖြစ်လျှင် laptop ပိတ်ခြင်းက အခြား device များဆီပို့မည့် backend ကိုပါ ရပ်စေပါသည်။"
          ],
          [
            "audio",
            "နားထောင်မည် နှိပ်လည်း အသံမထွက်ရင် ဘာလုပ်ရမလဲ။",
            "Volume၊ mute နှင့် အင်တာနက်ကို စစ်ပါ။ ထုတ်ထားသော အသံဖိုင်နှင့် index ကို website နှင့်အတူ ထည့်ထားရပါမည်။ Safety Guide အဖြေစာသား ပြောင်းလဲလျှင် ကိုက်ညီသောအသံဖိုင်ကို ပြန်ထုတ်ရပါမည်။"
          ],
          [
            "scan",
            "ဆေးပုံ စစ်မရတာ ဘာကြောင့်လဲ။",
            "ပံ့ပိုးသောပုံအမျိုးအစားနှင့် ရှင်းလင်းသောပုံကို သုံးပြီး scanner ဝန်ဆောင်မှု အလုပ်လုပ်မှုကို စစ်ပါ။ Developer laptop ပေါ်တွင်သာ ဖွင့်ထားပါက website သုံးနေသော device မှ ချိတ်ဆက်နိုင်အောင် လုပ်ထားရပါမည်။ ပုံစစ်မရချိန် ဆေးအမည်ဖြင့် ရှာနိုင်ပါသည်။"
          ],
          [
            "lock",
            "Lock screen မှာ ဆေးအမည် ပေါ်နိုင်သလား။",
            "ပေါ်နိုင်ပါသည်။ Reminder notification တွင် ဆေးအမည်နှင့် ပမာဏ ပါဝင်ပါသည်။ မပြလိုပါက device ၏ notification preview နှင့် lock-screen settings ကို စစ်ပါ။"
          ]
        ]
      }
    };

    function make(tag, className = "", text) {
      const element = document.createElement(tag);

      if (className) {
        element.className = className;
      }

      if (text !== undefined) {
        element.textContent = text;
      }

      return element;
    }

    function link(label, file) {
      const element = make("a", "ah-link", label);
      element.href = `./${file}`;
      return element;
    }

    function section(id, title) {
      const element = make("section", "ah-section");
      const heading = make("h2", "", title);

      element.id = id;
      heading.id = `ah-${id}-title`;

      element.setAttribute(
        "aria-labelledby",
        heading.id
      );

      element.append(heading);

      return element;
    }

    function render() {
      const open = new Set(
        Array.from(
          root.querySelectorAll("details[open]"),
          node => node.dataset.key
        )
      );

      const content = copy[language];

      document.documentElement.lang = language;
      document.title = `${content.title} | MediSafe`;

      document
        .querySelectorAll("[data-about]")
        .forEach(element => {
          const text = content[element.dataset.about];

          if (typeof text === "string") {
            element.textContent = text;
          }
        });

      document
        .querySelectorAll("[data-language]")
        .forEach(button => {
          button.setAttribute(
            "aria-pressed",
            String(button.dataset.language === language)
          );
        });

      function accordions(
        entries,
        prefix,
        steps = false
      ) {
        const list = make("div", "ah-accordions");

        entries.forEach(([id, title, body, file]) => {
          const detail = make("details", "ah-detail");

          detail.dataset.key = `${prefix}-${id}`;
          detail.open = open.has(detail.dataset.key);

          const answer = make("div", "ah-answer");

          if (steps) {
            const ordered = make("ol");

            body.forEach(text => {
              ordered.append(make("li", "", text));
            });

            answer.append(
              ordered,
              link(content.open, file)
            );
          } else {
            answer.append(make("p", "", body));
          }

          detail.append(
            make("summary", "", title),
            answer
          );

          list.append(detail);
        });

        return list;
      }

      const about = section(
        "about",
        content.aboutTitle
      );

      about.append(
        make("p", "", content.aboutIntro)
      );

      const cards = make("div", "ah-cards");

      content.features.forEach(([title, body, file]) => {
        const card = make("article", "ah-card");

        card.append(
          make("h3", "", title),
          make("p", "", body),
          link(content.open, file)
        );

        cards.append(card);
      });

      about.append(cards);

      const usage = section(
        "how-to-use",
        content.usageTitle
      );

      usage.append(
        accordions(content.usage, "usage", true)
      );

      const data = section(
        "records-privacy",
        content.dataTitle
      );

      data.append(
        make("p", "", content.dataIntro)
      );

      const wrapper = make("div", "ah-table-wrap");
      const table = make("table", "ah-table");
      const head = make("thead");
      const headerRow = make("tr");

      [
        content.columnItem,
        content.columnUse
      ].forEach(text => {
        const cell = make("th", "", text);

        cell.scope = "col";
        headerRow.append(cell);
      });

      head.append(headerRow);

      const body = make("tbody");

      content.privacy.forEach(([title, explanation]) => {
        const row = make("tr");
        const heading = make("th", "", title);

        heading.scope = "row";

        row.append(
          heading,
          make("td", "", explanation)
        );

        body.append(row);
      });

      table.append(head, body);
      wrapper.append(table);

      data.append(
        wrapper,
        make("p", "ah-small-note", content.retention)
      );

      const removal = section(
        "remove-records",
        content.deleteTitle
      );

      const removalList = make("ol");

      content.removal.forEach(text => {
        removalList.append(make("li", "", text));
      });

      removal.append(
        removalList,
        make("p", "ah-small-note", content.deleteNote),
        link(content.open, "my-medicines.html")
      );

      const faq = section(
        "help",
        content.faqTitle
      );

      faq.append(
        accordions(content.faqs, "faq")
      );

      const support = section(
        "support",
        content.supportTitle
      );

      support.classList.add("ah-support");

      support.append(
        make("p", "", content.supportIntro),
        make("p", "ah-small-note", content.supportNote)
      );

      root.replaceChildren(
        about,
        usage,
        data,
        removal,
        faq,
        support
      );

      window.MediSafeLanguage?.ready(language);
    }

    function setLanguage(next) {
      if (
        (next !== "en" && next !== "my") ||
        next === language
      ) {
        return;
      }

      language = next;

      try {
        localStorage.setItem(
          "medisafe-language",
          language
        );
      } catch {
        // Language switching works without storage.
      }

      render();
    }

    document.addEventListener("click", event => {
      if (!(event.target instanceof Element)) {
        return;
      }

      const button = event.target.closest(
        "button[data-language]"
      );

      if (button) {
        setLanguage(button.dataset.language);
      }
    });

    window.addEventListener("storage", event => {
      if (event.key === "medisafe-language") {
        setLanguage(event.newValue);
      }
    });

    render();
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