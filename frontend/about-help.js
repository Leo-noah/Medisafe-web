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

        intro:
          "Learn how to use MediSafe, understand your medicine records, and find help when something does not work.",

        skip: "Skip to content",
        usageLink: "How to use",
        dataLink: "Records & privacy",
        helpLink: "Get help",

        notice:
          "You can use MediSafe's core features without an account. Google sign-in is optional.",

        aboutTitle: "What MediSafe helps you do",

        aboutIntro:
          "Explore medicine information in English or Myanmar and organise the schedule you have already been instructed to follow.",

        open: "Open page",

        usageTitle: "How to use MediSafe",

        dataTitle: "Medicine records & privacy",

        dataIntro:
          "These details apply to guests and signed-in users. Signing in does not move your medicine list into a separate Google-account record.",

        columnItem: "Information",
        columnUse: "Where it goes and how it is used",

        retention:
          "Browser records remain until you delete them or clear this website's browser data. The reminder service has no user-facing automatic deletion period for saved device subscriptions and schedules. Logging out or clearing browser data does not delete those server records.",

        deleteTitle: "Removing records and stopping reminders",

        deleteNote:
          "Do not clear browser data before a reminder update has succeeded: it can remove the device connection information while an older schedule remains on the server. Blocking notifications hides alerts on that device; it does not delete server records.",

        faqTitle: "Common questions",

        supportTitle: "Need more help?",

        supportIntro:
          "When asking the MediSafe team for technical help, describe the feature, what you expected, and what happened. A screenshot can help after you hide names, emails and medicine details.",

        supportNote:
          "For questions about which medicine to take or what dose is suitable, bring the original medicine label to a doctor or pharmacist.",

        boundary:
          "MediSafe provides general information and organisation tools. It does not diagnose a condition, prescribe treatment or calculate a personal dose.",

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
              "Open My Medicine. Enter the medicine name, instructed amount, dates and scheduled times.",
              "Press Save medicine. If you want reminders, allow this website's notification request.",
              "Check the message below the form: browser saving and sending reminders to the server are separate steps.",
              "After taking a dose, press its Mark taken button. Use Mark all taken only after taking every dose in that group.",
              "Save changes and Delete also update reminder times when the server connection succeeds."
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
            "Medicine list",
            "Medicine names, amounts, dates, times, personal notes and taken records are stored in this browser for this website address. Other people using the same browser profile can access this list."
          ],

          [
            "Reminder service",
            "When notifications are allowed and a reminder sync succeeds, medicine IDs, names, bilingual names when available, amounts, dates, times, taken dates/times, language and time zone are sent to the reminder server. Personal notes are not included in that reminder payload."
          ],

          [
            "Device connection",
            "A browser-specific identifier and notification delivery details connect this browser to the reminder service. The server keeps this connection, schedules and delivery records. These are associated with the browser, rather than your Google account."
          ],

          [
            "Google sign-in",
            "Google sign-in uses Firebase Authentication. When account sync succeeds, medicine lists, personal notes and taken records are saved to the account server. Connected devices using the same account receive updates. Guest records remain in this browser unless you choose to import them."
          ],

          [
            "Medicine photos",
            "Pressing Scan sends the chosen image to the configured scanner backend. The current scan handlers process the image without a permanent photo-archive feature. Upload processing may use temporary buffers or files; hosting and logging retention are not specified here."
          ],

          [
            "Preferences & external services",
            "Language and saved-shop preferences are stored in this browser. Google services handle sign-in and push delivery; external news and shop links open other websites with their own data practices."
          ]
        ],

        removal: [
          "Open My Medicine in the same browser and at the same website address where you saved the records.",

          "Use Delete on each medicine you want to remove and confirm. Its related local taken records are removed too.",

          "Keep an internet connection and check the reminder status below the form. After deleting all medicines, wait for the message confirming that no reminders are scheduled.",

          "If sending the update fails, reconnect, reload My Medicine and check that the latest reminder update succeeds. An older server schedule may still apply until then.",

          "If you also want to remove local preferences and the saved sign-in session, use browser settings to clear this website's site data after the reminder update is confirmed. This is separate from deleting server data."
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
            "Yes, when both devices use the same Google account and account sync succeeds. Keep both devices connected and check the sync status in My Medicine. Guest records remain separate until you choose to import them."
          ],

          [
            "refresh",
            "Will records remain after a refresh?",
            "Normally yes, in the same browser profile and website address. localhost, 127.0.0.1 and the public website have separate storage. Another device, private browsing or cleared site data can show a different or empty list."
          ],

          [
            "logout",
            "Does logging out delete records or stop reminders?",
            "No. Logging out ends the Google session but leaves this browser's medicine list and previously saved server reminders. Another account in the same browser can still access that list."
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

        intro:
          "MediSafe အသုံးပြုနည်း၊ ဆေးမှတ်တမ်းသိမ်းဆည်းပုံနှင့် အခက်အခဲရှိချိန် စစ်ဆေးရမည့်အချက်များကို လေ့လာပါ။",

        skip: "အကြောင်းအရာသို့ သွားမည်",
        usageLink: "အသုံးပြုနည်း",
        dataLink: "ဆေးမှတ်တမ်းနှင့် ကိုယ်ရေးအချက်အလက်",
        helpLink: "အကူအညီ",

        notice:
          "MediSafe ၏ အဓိကလုပ်ဆောင်ချက်များကို အကောင့်မဝင်ဘဲ သုံးနိုင်ပါသည်။ Google အကောင့်ဝင်ခြင်းသည် ရွေးချယ်နိုင်သောလုပ်ဆောင်ချက် ဖြစ်ပါသည်။",

        aboutTitle: "MediSafe က ဘာကူညီပေးသလဲ။",

        aboutIntro:
          "ဆေးဝါးအချက်အလက်ကို English သို့မဟုတ် မြန်မာဘာသာဖြင့် လေ့လာပြီး ညွှန်ကြားထားပြီးသော ဆေးသောက်အစီအစဉ်ကို စနစ်တကျ မှတ်တမ်းတင်နိုင်ပါသည်။",

        open: "စာမျက်နှာဖွင့်မည်",

        usageTitle: "အသုံးပြုနည်း",

        dataTitle: "ဆေးမှတ်တမ်းနှင့် ကိုယ်ရေးအချက်အလက်",

        dataIntro:
          "ဤအချက်များသည် အကောင့်ရှိသူ၊ မရှိသူ နှစ်မျိုးလုံးနှင့် သက်ဆိုင်ပါသည်။ အကောင့်ဝင်ခြင်းက ဆေးစာရင်းကို Google အကောင့်သီးသန့်မှတ်တမ်းအဖြစ် မပြောင်းပေးပါ။",

        columnItem: "အချက်အလက်",
        columnUse: "ဘယ်မှာသိမ်းပြီး ဘာအတွက်သုံးသလဲ။",

        retention:
          "Browser မှတ်တမ်းများသည် ကိုယ်တိုင်ဖျက်ခြင်း သို့မဟုတ် ဤ website ၏ browser data ကို ရှင်းခြင်းမပြုမီ ဆက်ရှိနေပါသည်။ Server တွင် သိမ်းထားသော device ချိတ်ဆက်မှုနှင့် အချိန်စာရင်းအတွက် user အား ဖော်ပြထားသည့် အလိုအလျောက်ဖျက်ကာလ မရှိသေးပါ။ Logout သို့မဟုတ် browser data ရှင်းခြင်းက server မှတ်တမ်းများကို မဖျက်ပါ။",

        deleteTitle: "မှတ်တမ်းဖျက်ခြင်းနှင့် သတိပေးချက်ရပ်ခြင်း",

        deleteNote:
          "Reminder update အောင်မြင်ကြောင်း မစစ်ရသေးမီ browser data ကို မရှင်းသင့်ပါ။ Device ချိတ်ဆက်အချက်အလက် ပျောက်သွားသော်လည်း server မှ အချိန်အဟောင်း ကျန်နေနိုင်ပါသည်။ Notification ကို Block လုပ်ခြင်းက ထို device တွင် အသိပေးချက် မပြစေခြင်းသာဖြစ်ပြီး server ဒေတာကို မဖျက်ပါ။",

        faqTitle: "အများဆုံးမေးသော မေးခွန်းများ",

        supportTitle: "အကူအညီ ထပ်လိုပါသလား။",

        supportIntro:
          "နည်းပညာအခက်အခဲအတွက် MediSafe အဖွဲ့ကို မေးရာတွင် သုံးနေသောလုပ်ဆောင်ချက်၊ မျှော်လင့်ထားသည့်အရာနှင့် တကယ်ဖြစ်သွားသည့်အရာကို ရှင်းပြပါ။ Screenshot ပေးမည်ဆိုပါက အမည်၊ email နှင့် ဆေးအချက်အလက်ကို အရင်ဖုံးပါ။",

        supportNote:
          "မည်သည့်ဆေး သို့မဟုတ် ပမာဏက သင့်လျော်သလဲဆိုသည့်မေးခွန်းအတွက် မူရင်းဆေးအညွှန်းနှင့်အတူ ဆရာဝန် သို့မဟုတ် ဆေးဝါးပညာရှင်ကို မေးပါ။",

        boundary:
          "MediSafe သည် အထွေထွေအချက်အလက်နှင့် မှတ်တမ်းစီမံကိရိယာများကို ပေးပါသည်။ ရောဂါသတ်မှတ်ခြင်း၊ ဆေးညွှန်းပေးခြင်း သို့မဟုတ် တစ်ဦးချင်းသောက်ပမာဏ တွက်ပေးခြင်း မပြုပါ။",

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
              "ကိုယ်ပိုင်ဆေးစာရင်းကို ဖွင့်ပြီး ဆေးအမည်၊ ညွှန်ကြားထားသောပမာဏ၊ ရက်နှင့် အချိန်ကို ဖြည့်ပါ။",
              "ဆေးစာရင်း သိမ်းမည်ကို နှိပ်ပါ။ သတိပေးချက်လိုပါက browser က မေးသည့်အခါ Allow လုပ်ပါ။",
              "ဖောင်အောက်ရှိ အခြေအနေစာကို စစ်ပါ။ Browser တွင် သိမ်းခြင်းနှင့် reminder ကို server ဆီပို့ခြင်းသည် သီးခြားအဆင့်များ ဖြစ်ပါသည်။",
              "အမှန်တကယ်သောက်ပြီးမှ ထိုတစ်ကြိမ်စာ၏ သောက်ပြီးမှတ်မည်ကို နှိပ်ပါ။ အုပ်စုထဲက ဆေးအားလုံးသောက်ပြီးမှ အားလုံးသောက်ပြီးမှတ်မည်ကို သုံးပါ။",
              "ပြင်ဆင်ချက်သိမ်းခြင်းနှင့် ဖျက်ခြင်းကလည်း server ချိတ်ဆက်မှုအောင်မြင်ပါက reminder အချိန်စာရင်းကို ပြင်ပေးပါသည်။"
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
            "ကိုယ်ပိုင်ဆေးစာရင်း",
            "ဆေးအမည်၊ ပမာဏ၊ ရက်၊ အချိန်၊ ကိုယ်ပိုင်မှတ်စုနှင့် သောက်ပြီးမှတ်တမ်းကို ဤ website လိပ်စာအတွက် ဤ browser တွင် သိမ်းပါသည်။ တူညီသော browser profile ကို သုံးသူများက ထိုစာရင်းကို ကြည့်နိုင်ပါသည်။"
          ],

          [
            "သတိပေးချက် server",
            "Notification ခွင့်ပြုပြီး reminder sync အောင်မြင်ပါက ဆေး ID၊ ဆေးအမည်၊ ရရှိနိုင်သော နှစ်ဘာသာအမည်၊ ပမာဏ၊ ရက်၊ အချိန်၊ သောက်ပြီးရက်/အချိန်၊ ဘာသာစကားနှင့် time zone ကို server ဆီပို့ပါသည်။ ကိုယ်ပိုင်မှတ်စုကို ထို reminder အချက်အလက်ထဲတွင် မပို့ပါ။"
          ],

          [
            "Device ချိတ်ဆက်မှု",
            "Browser သီးသန့်ခွဲခြားချက်နှင့် notification ပို့ဆောင်ရန်အချက်အလက်များဖြင့် reminder ဝန်ဆောင်မှုကို ချိတ်ဆက်ပါသည်။ Server တွင် ထိုချိတ်ဆက်မှု၊ အချိန်စာရင်းနှင့် ပို့ဆောင်မှုမှတ်တမ်းများကို ထားပါသည်။ Google အကောင့်အစား browser နှင့် ဆက်စပ်ထားပါသည်။"
          ],

          [
            "Google အကောင့်ဝင်ခြင်း",
            "Google login အတွက် Firebase Authentication ကို သုံးပါသည်။ Account sync အောင်မြင်ပါက ဆေးစာရင်း၊ ကိုယ်ပိုင်မှတ်စုနှင့် သောက်ပြီးမှတ်တမ်းများကို အကောင့် server တွင် သိမ်းပါသည်။ အကောင့်တူသော device များ အင်တာနက်ချိတ်ထားစဉ် ပြောင်းလဲမှုများကို ရရှိပါမည်။ အကောင့်မဝင်ဘဲ သိမ်းထားသောစာရင်းသည် လက်ရှိ browser တွင်သာ ရှိပြီး မိမိက ကူးထည့်ရန် ရွေးချယ်မှသာ အကောင့်ထဲသို့ ရောက်ပါသည်။"
          ],

          [
            "ရွေးထားသောဆေးပုံ",
            "စစ်မည်ကို နှိပ်လျှင် ပုံကို သတ်မှတ်ထားသော scanner backend ဆီပို့ပါသည်။ လက်ရှိ scan handler များတွင် ပုံကို အမြဲတမ်းမှတ်တမ်းတင်သိမ်းဆည်းသောလုပ်ဆောင်ချက် မပါပါ။ Upload စစ်ဆေးမှုတွင် ယာယီ buffer သို့မဟုတ် ဖိုင် သုံးနိုင်ပြီး hosting/logging သိမ်းဆည်းကာလကို ဤနေရာတွင် မသတ်မှတ်ထားပါ။"
          ],

          [
            "နှစ်သက်ရာရွေးချယ်မှုနှင့် ပြင်ပဝန်ဆောင်မှု",
            "ဘာသာစကားနှင့် မှတ်ထားသောဆေးဆိုင်ရွေးချယ်မှုကို browser တွင် သိမ်းပါသည်။ Google ဝန်ဆောင်မှုများက login နှင့် push ပို့ဆောင်မှုကို ဆောင်ရွက်ပြီး သတင်း/ဆေးဆိုင် link များက ကိုယ်ပိုင်ဒေတာလုပ်ထုံးလုပ်နည်းရှိသော ပြင်ပ website များကို ဖွင့်ပါသည်။"
          ]
        ],

        removal: [
          "မှတ်တမ်းသိမ်းခဲ့သော browser နှင့် website လိပ်စာတူတူတွင် ကိုယ်ပိုင်ဆေးစာရင်းကို ဖွင့်ပါ။",

          "ဖယ်လိုသောဆေးတစ်ခုစီ၏ ဖျက်မည်ကို နှိပ်ပြီး အတည်ပြုပါ။ ထိုဆေးနှင့်ဆိုင်သော local သောက်ပြီးမှတ်တမ်းများလည်း ဖယ်ရှားပါသည်။",

          "အင်တာနက်ရှိနေစေပြီး ဖောင်အောက်ရှိ reminder အခြေအနေကို စစ်ပါ။ ဆေးအားလုံးဖျက်ပြီးပါက သတိပေးရန်အချိန်မရှိတော့ကြောင်း အတည်ပြုစာပေါ်သည်အထိ စောင့်ပါ။",

          "Update မပို့နိုင်လျှင် အင်တာနက်ပြန်ချိတ်၊ ကိုယ်ပိုင်ဆေးစာရင်းကို ပြန်ဖွင့်ပြီး နောက်ဆုံး reminder update အောင်မြင်ကြောင်း စစ်ပါ။ ထိုအချိန်မတိုင်မီ server အချိန်အဟောင်း ဆက်ကျန်နေနိုင်ပါသည်။",

          "Local ရွေးချယ်မှုနှင့် သိမ်းထားသော login session ကိုပါ ဖယ်လိုလျှင် reminder update အောင်မြင်ပြီးမှ browser settings တွင် ဤ website ၏ site data ကို ရှင်းပါ။ ၎င်းသည် server ဒေတာဖျက်ခြင်းနှင့် သီးခြားဖြစ်ပါသည်။"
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
            "Google အကောင့်တူပြီး account sync အောင်မြင်ပါက စာရင်းတူပါမည်။ Device နှစ်ခုလုံး အင်တာနက်ချိတ်ထားပြီး ကိုယ်ပိုင်ဆေးစာရင်းရှိ sync အခြေအနေကို စစ်ပါ။ အကောင့်မဝင်ဘဲ သိမ်းထားသောစာရင်းကို ကူးထည့်ရန် မရွေးချယ်ရသေးလျှင် သီးခြားရှိနေပါမည်။"
          ],

          [
            "refresh",
            "Refresh လုပ်ရင် မှတ်တမ်းကျန်မလား။",
            "ပုံမှန်အားဖြင့် browser profile နှင့် website လိပ်စာတူလျှင် ကျန်ပါသည်။ localhost၊ 127.0.0.1 နှင့် public website တို့၏ storage သီးခြားဖြစ်ပါသည်။ အခြား device၊ private browsing သို့မဟုတ် site data ရှင်းထားခြင်းကြောင့် စာရင်းကွဲခြင်း သို့မဟုတ် အလွတ်ဖြစ်ခြင်း ရှိနိုင်ပါသည်။"
          ],

          [
            "logout",
            "Logout လုပ်ရင် ဆေးစာရင်းဖျက်ပြီး reminder ရပ်မလား။",
            "မရပ်ပါ။ Logout က Google session ကို အဆုံးသတ်သော်လည်း ဤ browser ၏ဆေးစာရင်းနှင့် ပို့ထားပြီးသော server reminder ကို ချန်ထားပါသည်။ တူညီသော browser တွင် အခြားအကောင့်ဝင်သူကလည်း ထိုစာရင်းကို ကြည့်နိုင်ပါသည်။"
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

    function make(tag, className = "", value) {
      const element = document.createElement(tag);

      if (className) {
        element.className = className;
      }

      if (value !== undefined) {
        element.textContent = value;
      }

      return element;
    }

    function createLink(label, file) {
      const element = make("a", "ah-link", label);

      element.href = `./${file}`;

      return element;
    }

    function createSection(id, title) {
      const element = make("section", "ah-section");

      element.id = id;

      const heading = make("h2", "", title);

      heading.id = `${id}-title`;

      element.setAttribute(
        "aria-labelledby",
        heading.id
      );

      element.append(heading);

      return element;
    }

    function render() {
      const openDetails = new Set(
        Array.from(
          root.querySelectorAll("details[open]"),
          element => element.dataset.key
        )
      );

      const content = copy[language];

      document.documentElement.lang = language;

      document.title =
        `${content.title} | MediSafe`;

      document.querySelectorAll("[data-about]")
        .forEach(element => {
          const value = content[element.dataset.about];

          if (typeof value === "string") {
            element.textContent = value;
          }
        });

      document.querySelectorAll("[data-language]")
        .forEach(button => {
          button.setAttribute(
            "aria-pressed",
            String(button.dataset.language === language)
          );
        });

      const fragment = document.createDocumentFragment();

      /*
       * About / feature cards.
       */
      const about = createSection(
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
          createLink(content.open, file)
        );

        cards.append(card);
      });

      about.append(cards);

      /*
       * How to use.
       */
      const usage = createSection(
        "how-to-use",
        content.usageTitle
      );

      const usageList = make("div", "ah-accordions");

      content.usage.forEach(([id, title, steps, file]) => {
        const detail = make("details", "ah-detail");

        detail.dataset.key = `usage-${id}`;

        detail.open = openDetails.has(
          detail.dataset.key
        );

        const answer = make("div", "ah-answer");
        const list = make("ol");

        steps.forEach(step => {
          list.append(make("li", "", step));
        });

        answer.append(
          list,
          createLink(content.open, file)
        );

        detail.append(
          make("summary", "", title),
          answer
        );

        usageList.append(detail);
      });

      usage.append(usageList);

      /*
       * Records and privacy.
       */
      const data = createSection(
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
      ].forEach(value => {
        const cell = make("th", "", value);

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

      /*
       * Removing records.
       */
      const removal = createSection(
        "remove-records",
        content.deleteTitle
      );

      const removalList = make("ol");

      content.removal.forEach(step => {
        removalList.append(
          make("li", "", step)
        );
      });

      removal.append(
        removalList,
        make("p", "ah-small-note", content.deleteNote),
        createLink(content.open, "my-medicines.html")
      );

      /*
       * Frequently asked questions.
       */
      const faq = createSection(
        "help",
        content.faqTitle
      );

      const faqList = make("div", "ah-accordions");

      content.faqs.forEach(([id, title, explanation]) => {
        const detail = make("details", "ah-detail");

        detail.dataset.key = `faq-${id}`;

        detail.open = openDetails.has(
          detail.dataset.key
        );

        const answer = make("div", "ah-answer");

        answer.append(
          make("p", "", explanation)
        );

        detail.append(
          make("summary", "", title),
          answer
        );

        faqList.append(detail);
      });

      faq.append(faqList);

      /*
       * Help guidance.
       */
      const support = createSection(
        "support",
        content.supportTitle
      );

      support.classList.add("ah-support");

      support.append(
        make("p", "", content.supportIntro),
        make("p", "ah-small-note", content.supportNote)
      );

      fragment.append(
        about,
        usage,
        data,
        removal,
        faq,
        support
      );

      root.replaceChildren(fragment);
      window.MediSafeLanguage?.ready(language);
    }

    function setLanguage(nextLanguage) {
      if (
        (nextLanguage !== "my" && nextLanguage !== "en") ||
        nextLanguage === language
      ) {
        return;
      }

      language = nextLanguage;

      try {
        localStorage.setItem(
          "medisafe-language",
          language
        );
      } catch {
        // Language changes still work for this page.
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