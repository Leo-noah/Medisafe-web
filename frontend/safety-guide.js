(() => {
  "use strict";

  function init() {
    const root = document.getElementById("guide-topics");

    if (!root || root.dataset.guideInitialized === "true") {
      return;
    }

    root.dataset.guideInitialized = "true";

    const LANGUAGE_KEY = "medisafe-language";
    const AUTO_CLOSE_MS = 3 * 60 * 1000;

    /*
     * Open states use stable IDs.
     * Language switching preserves the existing countdown.
     * No generated answers or personal dose calculations.
     */

    const sources = {
      label: [
        "FDA · Drug Facts label",
        "https://www.fda.gov/drugs/understanding-over-counter-medicines/over-counter-drug-facts-label"
      ],

      otc: [
        "FDA · Understanding OTC medicines",
        "https://www.fda.gov/drugs/understanding-over-counter-medicines/over-counter-medicines-whats-right-you"
      ],

      generic: [
        "FDA · Generic medicines",
        "https://www.fda.gov/drugs/generic-drugs/generic-drugs-questions-answers"
      ],

      pharmacist: [
        "FDA · Talking with your pharmacist",
        "https://www.fda.gov/drugs/information-consumers-and-patients-drugs/stop-learn-go-tips-talking-your-pharmacist-learn-how-use-medicines-safely"
      ],

      interactions: [
        "FDA · Drug interactions",
        "https://www.fda.gov/drugs/resources-drugs/drug-interactions-what-you-should-know"
      ],

      multiple: [
        "MedlinePlus · Taking multiple medicines",
        "https://medlineplus.gov/ency/patientinstructions/000883.htm"
      ],

      older: [
        "FDA · Medicine safety for older adults",
        "https://www.fda.gov/consumers/consumer-updates/5-medication-safety-tips-older-adults"
      ],

      safety: [
        "CDC · Medication safety",
        "https://www.cdc.gov/medication-safety/about/index.html"
      ],

      caregiver: [
        "MedlinePlus · Caregiving and medicines",
        "https://medlineplus.gov/ency/patientinstructions/000952.htm"
      ],

      liquid: [
        "MedlinePlus · Liquid medicines",
        "https://medlineplus.gov/ency/article/002209.htm"
      ],

      splitting: [
        "FDA · Tablet splitting",
        "https://www.fda.gov/drugs/buying-using-medicine-safely/tablet-splitting"
      ],

      crushing: [
        "NHS SPS · Crushing tablets and opening capsules",
        "https://sps.nhs.uk/articles/checking-if-tablets-can-be-crushed-or-capsules-opened/"
      ],

      swallowing: [
        "NHS · Problems swallowing pills",
        "https://www.nhs.uk/conditions/problems-swallowing-pills/"
      ],

      missed: [
        "NHS SPS · Missed or delayed doses",
        "https://sps.nhs.uk/articles/advising-on-missed-or-delayed-doses-of-medicines/"
      ],

      children: [
        "American Academy of Pediatrics · Children's medicines",
        "https://www.healthychildren.org/English/safety-prevention/at-home/medication-safety/Pages/Choosing-Over-the-Counter-Medicines-for-Your-Child.aspx"
      ],

      expiry: [
        "FDA · Expired medicines",
        "https://www.fda.gov/drugs/safe-disposal-medicines/dont-be-tempted-use-expired-medicines"
      ],

      storage: [
        "MedlinePlus · Storing medicines",
        "https://medlineplus.gov/ency/patientinstructions/000534.htm"
      ],

      homeStorage: [
        "NHS · Storing medicines at home",
        "https://www.ulh.nhs.uk/patients/patient-information-library/storing-medicines-at-home/"
      ],

      storageAdvice: [
        "NHS · Medicine storage advice",
        "https://www.kentcht.nhs.uk/leaflet/how-to-store-your-medication/"
      ],

      refrigeration: [
        "NHS · Refrigerated homecare medicines",
        "https://www.southtees.nhs.uk/resources/homecare-medicines-service/"
      ],

      disposal: [
        "FDA · Disposing of unused medicines",
        "https://www.fda.gov/drugs/safe-disposal-medicines/disposal-unused-medicines-what-you-should-know"
      ]
    };

    function question(id, enQuestion, myQuestion, enAnswer, myAnswer, source) {
      return {
        id,
        question: [enQuestion, myQuestion],
        answer: [enAnswer.trim(), myAnswer.trim()],
        source
      };
    }

    const topics = [
      {
        id: "labels",

        title: [
          "Read a medicine label",
          "ဆေးအညွှန်းဖတ်နည်း"
        ],

        description: [
          "17 questions about medicine names, ingredients, instructions and precautions.",
          "ဆေးအမည်၊ ပါဝင်ပစ္စည်း၊ ညွှန်ကြားချက်နှင့် သတိပြုရန်ဆိုင်ရာ မေးခွန်း ၁၇ ခု။"
        ],

        questions: [
          // 1
          question(
            "L01",
            "What does the medicine name tell me?",
            "ဆေးအမည်က ဘာကို ဖော်ပြသလဲ။",

            `The name helps identify the product, but a brand name and an active ingredient name are not always the same. Read the ingredient, strength and dosage form alongside the name.

            When comparing products, compare these details together. A familiar name alone does not confirm that two packages contain the same medicine.`,

            `ဆေးအမည်က ဆေးကို ခွဲသိရန် ကူညီပေးသော်လည်း brand အမည်နှင့် ပါဝင်ဆေးပစ္စည်းအမည် တူချင်မှတူပါမည်။ အမည်နှင့်အတူ ပါဝင်ပစ္စည်း၊ strength နှင့် ဆေးပုံစံကိုပါ ကြည့်ပါ။

            ဆေးနှစ်မျိုးကို နှိုင်းယှဉ်ရာတွင် ထိုအချက်များကို တွဲစစ်ပါ။ ရင်းနှီးသောအမည်တူနေခြင်းတစ်ခုတည်းဖြင့် ဆေးတူသည်ဟု မသတ်မှတ်ပါနှင့်။`,
            "generic"
          ),

          // 2
          question(
            "L02",
            "What is an active ingredient?",
            "Active ingredient ဆိုတာ ဘာလဲ။",

            `An active ingredient is the substance that produces the medicine's intended therapeutic effect. A product may contain one active ingredient or several.

            Read the ingredient name and its amount together. This helps you understand the label without mistaking the brand name for the actual medicinal substance.`,
            
            `Active ingredient ဆိုတာ ဆေး၏ ရည်ရွယ်ထားသော အာနိသင်ကို ပေးသော ပါဝင်ဆေးပစ္စည်းဖြစ်ပါသည်။ ဆေးတစ်မျိုးတွင် တစ်မျိုးတည်း သို့မဟုတ် အများအပြား ပါနိုင်ပါသည်။

            ပါဝင်ပစ္စည်းအမည်နှင့် ပမာဏကို တွဲဖတ်ပါ။ Brand အမည်ကို ပါဝင်ဆေးပစ္စည်းအမည်ဟု မှားယူခြင်းကို ရှောင်နိုင်ပါသည်။`,
            "label"
          ),

          // 3
          question(
            "L03",
            "What are Directions and Warnings?",
            "Directions နဲ့ Warnings ဆိုတာ ဘာလဲ။",

            `Directions describe how much, how often and how long to use the medicine. Warnings describe precautions, situations where it should not be used, and when professional advice is needed.

            Read both sections before use. Knowing what a medicine is used for does not replace checking its instructions and warnings.`,

            `Directions က အသုံးပြုပမာဏ၊ အကြိမ်ရေနှင့် သုံးစွဲရမည့်ကာလကို ဖော်ပြပါသည်။ Warnings က သတိပြုရန်၊ မသုံးသင့်သည့်အခြေအနေနှင့် ပညာရှင်ဆီ မေးရန်လိုသည့်အချက်များကို ဖော်ပြပါသည်။

            ဆေးမသုံးမီ နှစ်ပိုင်းလုံး ဖတ်ပါ။ ဆေး၏အသုံးဝင်ပုံကို သိထားခြင်းတစ်ခုတည်းနှင့် အသုံးပြုညွှန်ကြားချက်ကို အစားမထိုးနိုင်ပါ။`,
            "label"
          ),

          // 4
          question(
            "L04",
            "Does the same brand always contain the same ingredients?",
            "Brand တူရင် ပါဝင်ပစ္စည်း အမြဲတူသလား။",

            `No. Products sold under the same brand family can contain different ingredients or combinations. A similar box or name does not guarantee an identical formula.

            Check the exact product every time you buy it. Compare the active ingredients instead of assuming that a product is the same as one you used before.`,

            `အမြဲမတူပါ။ Brand တူသောဆေးများတွင် ပါဝင်ဆေးပစ္စည်း သို့မဟုတ် ပေါင်းစပ်ထားသည့်ပုံစံ ကွဲနိုင်ပါသည်။ ဘူးခွံနှင့် အမည်ဆင်တူခြင်းက ပါဝင်ပစ္စည်းတူသည်ဟု အာမမခံပါ။

            ဝယ်ယူသည့်အကြိမ်တိုင်း သုံးမည့်ဆေးအတိအကျကို စစ်ပါ။ အရင်သုံးဖူးသည့်ဆေးနှင့် တူမည်ဟု မယူဆဘဲ ပါဝင်ပစ္စည်းစာရင်းကို နှိုင်းယှဉ်ပါ။`,
            "otc"
          ),

          // 5
          question(
            "L05",
            "What are inactive ingredients?",
            "Inactive ingredients ဆိုတာ ဘာလဲ။",

            `Inactive ingredients support the product's formulation rather than providing its main therapeutic effect. Different manufacturers may use different inactive ingredients.

            Two products can therefore have the same active ingredient but different supporting ingredients. If a particular ingredient concerns you, show both labels to a pharmacist before changing products.`,

            `Inactive ingredients ဆိုတာ အဓိကဆေးအာနိသင်ပေးရန် မဟုတ်ဘဲ ဆေးဖော်စပ်မှုတွင် အသုံးပြုထားသော ပစ္စည်းများဖြစ်ပါသည်။ ထုတ်လုပ်သူအလိုက် ကွဲနိုင်ပါသည်။

            ပါဝင်ဆေးပစ္စည်းတူသော်လည်း ထောက်ပံ့ပစ္စည်းများ ကွဲနိုင်ပါသည်။ ပစ္စည်းတစ်ခုနှင့်ပတ်သက်၍ စိုးရိမ်ပါက ဆေးပြောင်းမသုံးမီ အညွှန်းနှစ်ခုလုံးကို ဆေးဝါးပညာရှင်ဆီ ပြပါ။`,
            "generic"
          ),

          // 6
          question(
            "L06",
            "What do Purpose and Uses mean?",
            "Purpose နဲ့ Uses က ဘာကွာသလဲ။",

            `Purpose describes the medicine's action or category. Uses lists the symptoms or conditions the product is intended to treat or prevent.

            These sections explain the product's role. They should be read with Directions and Warnings, rather than treated as permission to use the medicine in every situation.`,
            
            `Purpose က ဆေး၏အာနိသင်အမျိုးအစား သို့မဟုတ် ဆေးအုပ်စုကို ဖော်ပြပါသည်။ Uses က ကုသရန် သို့မဟုတ် ကာကွယ်ရန် ရည်ရွယ်ထားသော လက္ခဏာနှင့် အခြေအနေများကို ဖော်ပြပါသည်။

            ထိုအပိုင်းများက ဆေး၏ရည်ရွယ်ချက်ကို ရှင်းပြခြင်းဖြစ်ပါသည်။ အခြေအနေတိုင်းတွင် သုံးနိုင်သည်ဟု မယူဆဘဲ Directions နှင့် Warnings ကိုပါ တွဲဖတ်ပါ။`,
            "label"
          ),

          // 7
          question(
            "L07",
            "What is the difference between OTC and prescription medicine?",
            "OTC ဆေးနဲ့ ဆေးညွှန်းလိုတဲ့ဆေး ဘာကွာသလဲ။",

            `OTC means a medicine can be obtained without a prescription under the applicable local rules. Prescription medicines require prescribing oversight. Availability can differ between countries.

            OTC does not mean risk-free. Read the exact product's label, use it as directed, and ask a professional when you are unsure.`,
            
            `OTC ဆိုတာ သက်ဆိုင်ရာဒေသစည်းမျဉ်းအရ ဆေးညွှန်းမလိုဘဲ ဝယ်ယူနိုင်သောဆေးကို ဆိုလိုပါသည်။ ဆေးညွှန်းလိုသောဆေးကို ပညာရှင်၏ညွှန်ကြားမှုဖြင့် သုံးရပါသည်။ နိုင်ငံအလိုက် သတ်မှတ်ချက် ကွဲနိုင်ပါသည်။

            OTC ဖြစ်ခြင်းက အန္တရာယ်မရှိဟု မဆိုလိုပါ။ အညွှန်းကို ဖတ်ပြီး ညွှန်ကြားချက်အတိုင်းသုံးပါ။ မသေချာလျှင် ပညာရှင်ကို မေးပါ။`,
            "otc"
          ),

          // 8
          question(
            "L08",
            "What is a medicine interaction?",
            "ဆေးအပြန်အလှန်သက်ရောက်မှု ဆိုတာ ဘာလဲ။",

            `An interaction occurs when another medicine, food, drink or health condition changes a medicine's effects or risks. Different interactions can require different precautions.

            Tell your pharmacist what you already use and what conditions you have. A list of names alone is less useful than including the strength and how you take each product.`,
            
            `တခြားဆေး၊ အစားအစာ၊ သောက်စရာ သို့မဟုတ် ရောဂါအခြေအနေတစ်ခုကြောင့် ဆေး၏အာနိသင်နှင့် အန္တရာယ် ပြောင်းလဲနိုင်ခြင်းကို အပြန်အလှန်သက်ရောက်မှုဟု ခေါ်ပါသည်။

            လက်ရှိသုံးနေသောဆေးနှင့် ရောဂါအခြေအနေများကို ဆေးဝါးပညာရှင်အား ပြောပါ။ ဆေးအမည်အပြင် strength နှင့် သုံးစွဲပုံကိုပါ ထည့်ပြောပါက ပိုရှင်းလင်းပါသည်။`,
            "interactions"
          ),

          // 9
          question(
            "L09",
            "Should I include vitamins and herbal products in my medicine list?",
            "ဗီတာမင်နဲ့ တိုင်းရင်းဆေးပစ္စည်းတွေကို ဆေးစာရင်းထဲ ထည့်ရမလား။",

            `Yes. A useful medicine list includes prescription medicines, OTC products, vitamins, supplements and herbal products. These can matter when a professional reviews interactions and duplicate treatments.

            Keep the list current and show it when a new medicine is added. Include products used occasionally, not only those taken every day.`,
            
            `ထည့်သင့်ပါသည်။ ဆေးစာရင်းတွင် ဆေးညွှန်းပါဆေး၊ OTC ဆေး၊ ဗီတာမင်၊ ဖြည့်စွက်စာနှင့် ဆေးဖက်ဝင်အပင်ထွက်ပစ္စည်းတို့ ပါဝင်သင့်ပါသည်။ အပြန်အလှန်သက်ရောက်မှုနှင့် ထပ်တူဆေးသုံးခြင်းကို စစ်ရာတွင် အရေးပါပါသည်။

            စာရင်းကို လက်ရှိအခြေအနေနှင့် ကိုက်ညီအောင် ပြင်ထားပြီး ဆေးအသစ်ထည့်သည့်အခါ ပြပါ။ နေ့စဉ်သုံးသည့်ဆေးသာမက တစ်ခါတစ်ရံသုံးသည့်ဆေးကိုပါ ထည့်ပါ။`,
            "multiple"
          ),

          // 10
          question(
            "L10",
            "What should I ask during pregnancy or breastfeeding?",
            "ကိုယ်ဝန်ရှိချိန်နဲ့ နို့တိုက်ချိန် ဘာမေးသင့်သလဲ။",

            `Tell the pharmacist or prescriber if you are pregnant, planning pregnancy or breastfeeding. Give the exact medicine name and explain why you want to use it.

            Ask whether that product is suitable for your situation. Do not rely on another person's experience or a general website answer to make the decision.`,
            
            `ကိုယ်ဝန်ရှိနေခြင်း၊ ကိုယ်ဝန်စီစဉ်နေခြင်း သို့မဟုတ် နို့တိုက်နေခြင်းကို ဆေးဝါးပညာရှင် သို့မဟုတ် ဆေးညွှန်းပေးသူအား ပြောပါ။ ဆေးအမည်အတိအကျနှင့် သုံးလိုသည့်အကြောင်းကိုလည်း ပြောပါ။

            သင့်အခြေအနေအတွက် ထိုဆေးသင့်လျော်မှုကို မေးပါ။ အခြားသူ၏အတွေ့အကြုံ သို့မဟုတ် website အထွေထွေအဖြေကိုသာ အခြေခံ၍ မဆုံးဖြတ်ပါနှင့်။`,
            "pharmacist"
          ),

          // 11
          question(
            "L11",
            "What should I tell a pharmacist about a previous reaction?",
            "အရင်က ဆေးမတည့်ဖူးရင် ဘာတွေ ပြောပြသင့်သလဲ။",

            `Give the medicine or product name and describe what happened, rather than only saying that it did not suit you. Mention symptoms such as a rash, swelling or stomach upset.

            This detail helps a professional assess the history. If the name is uncertain, bring the package or your previous records.`,
            
            `ဆေးမတည့်ဟုသာ မပြောဘဲ ဆေးအမည်နှင့် ဖြစ်ပျက်ခဲ့သည့်လက္ခဏာကို ဖော်ပြပါ။ အဖုထွက်ခြင်း၊ ဖောင်းရောင်ခြင်း သို့မဟုတ် ဗိုက်မအီမသာဖြစ်ခြင်းကဲ့သို့ အချက်များကို ပြောပါ။

            အသေးစိတ်အချက်များက ပညာရှင်စစ်ဆေးရာတွင် ကူညီပါသည်။ ဆေးအမည်မသေချာလျှင် မူရင်းဘူး သို့မဟုတ် အရင်မှတ်တမ်းကို ယူသွားပါ။`,
            "pharmacist"
          ),

          // 12
          question(
            "L12",
            "Why should older adults review their medicines regularly?",
            "အသက်ကြီးသူတွေ ဆေးစာရင်းကို ဘာကြောင့် ပြန်စစ်သင့်သလဲ။",

            `Age-related changes and the use of several medicines can affect medicine safety. Regular reviews help a professional check whether the current treatment and instructions remain appropriate.

            Bring an updated list and mention new symptoms or practical difficulties. Do not change several medicines yourself while waiting for a review.`,
            
            `အသက်အရွယ်ဆိုင်ရာ ပြောင်းလဲမှုနှင့် ဆေးအများအပြား သုံးစွဲခြင်းက ဆေးအသုံးပြုမှုဘေးကင်းရေးကို သက်ရောက်စေနိုင်ပါသည်။ ပုံမှန်ပြန်စစ်ခြင်းက လက်ရှိကုသမှုနှင့် ညွှန်ကြားချက် သင့်လျော်မှုကို စစ်နိုင်စေပါသည်။

            လက်ရှိဆေးစာရင်းကို ယူသွားပြီး လက္ခဏာအသစ်နှင့် သုံးစွဲရခက်သည့်အချက်များကို ပြောပါ။ ပြန်စစ်ရန်စောင့်နေစဉ် မိမိဘာသာ ဆေးများကို မပြောင်းပါနှင့်။`,
            "older"
          ),

          // 13
          question(
            "L13",
            "What if the label is too small to read?",
            "အညွှန်းစာလုံးသေးလို့ မဖတ်နိုင်ရင် ဘာလုပ်ရမလဲ။",

            `Read the label in good light and use your glasses if needed. If you still cannot read or understand it, ask a pharmacist before taking the medicine.

            Do not fill in missing words from memory. You can show the exact package and ask for an explanation you can read and follow.`,
            
            `အလင်းရောင်ကောင်းသောနေရာတွင် ဖတ်ပြီး လိုအပ်ပါက မျက်မှန်သုံးပါ။ မဖတ်နိုင် သို့မဟုတ် မနားလည်သေးလျှင် ဆေးမသောက်မီ ဆေးဝါးပညာရှင်ကို မေးပါ။

            မဖတ်ရသောစကားလုံးကို မှတ်ဉာဏ်ဖြင့် မဖြည့်ပါနှင့်။ မူရင်းဘူးကိုပြပြီး မိမိဖတ်နိုင်၊ လိုက်နာနိုင်သည့် ရှင်းလင်းချက်ကို တောင်းပါ။`,
            "safety"
          ),

          // 14
          question(
            "L14",
            "What if the label differs from what I was told?",
            "အညွှန်းနဲ့ ပြောထားတဲ့ညွှန်ကြားချက် မတူရင် ဘာလုပ်ရမလဲ။",

            `If the printed instructions differ from the advice you received, contact the dispensing pharmacy or prescriber for clarification. Do not choose an instruction simply because it seems easier.

            Explain exactly which wording differs and show the label. Ask for the confirmed instructions to be made clear before following an uncertain change.`,
            
            `ပုံနှိပ်ထားသောညွှန်ကြားချက်နှင့် ပြောထားသည့်အချက် မတူပါက ဆေးထုတ်ပေးသောဆေးဆိုင် သို့မဟုတ် ဆေးညွှန်းပေးသူကို ဆက်သွယ်မေးပါ။ လွယ်ကူမည်ထင်သည့်အချက်ကို မိမိဘာသာ မရွေးပါနှင့်။

            မတူနေသည့်စာသားကို တိတိကျကျပြောပြီး အညွှန်းကိုပြပါ။ မသေချာသော ပြောင်းလဲမှုကို မလိုက်နာမီ အတည်ပြုထားသော ညွှန်ကြားချက်ကို ရှင်းလင်းစွာ ရယူပါ။`,
            "storageAdvice"
          ),

          // 15
          question(
            "L15",
            "Should I check the label each time I take medicine?",
            "ဆေးသောက်တိုင်း အညွှန်းပြန်စစ်သင့်သလား။",

            `Checking the label helps you follow the intended instructions rather than relying only on the appearance of a tablet or bottle. Make sure the product and directions are the ones you intend to use.

            Take time to read in good light. If the instructions are unclear, resolve the question before taking the medicine.`,
            
            `အညွှန်းကို ပြန်စစ်ခြင်းက ဆေးပြား သို့မဟုတ် ဘူးပုံစံကိုသာ မမှီခိုဘဲ ညွှန်ကြားချက်အတိုင်း သုံးနိုင်ရန် ကူညီပါသည်။ မိမိသုံးမည့်ဆေးနှင့် ညွှန်ကြားချက် မှန်ကန်မှုကို စစ်ပါ။

            အလင်းရောင်ကောင်းသောနေရာတွင် အချိန်ယူဖတ်ပါ။ ညွှန်ကြားချက် မရှင်းလျှင် ဆေးမသောက်မီ မေးမြန်းရှင်းလင်းပါ။`,
            "safety"
          ),

          // 16
          question(
            "L16",
            "How can a caregiver help with medicine instructions?",
            "ပြုစုစောင့်ရှောက်သူက ဆေးညွှန်ကြားချက်ကို ဘယ်လိုကူညီနိုင်သလဲ။",

            `A caregiver can keep an updated medicine list, attend appointments and write down new instructions. Both the person taking medicine and the caregiver should understand the agreed plan.

            Confirm which medicines are regular and which are used only when needed. Bring questions and the original containers to the next review.`,
            
            `ပြုစုစောင့်ရှောက်သူက လက်ရှိဆေးစာရင်းကို ထိန်းထားခြင်း၊ ချိန်းဆိုမှုတွင် လိုက်ပါခြင်းနှင့် ညွှန်ကြားချက်အသစ်ကို ရေးမှတ်ခြင်းဖြင့် ကူညီနိုင်ပါသည်။ ဆေးသောက်သူနှင့် စောင့်ရှောက်သူ နှစ်ဦးလုံး အစီအစဉ်ကို နားလည်သင့်ပါသည်။

            နေ့စဉ်သုံးရမည့်ဆေးနှင့် လိုအပ်မှသုံးရမည့်ဆေးကို အတည်ပြုပါ။ နောက်တစ်ကြိမ်ပြန်စစ်ရာတွင် မေးခွန်းများနှင့် မူရင်းဆေးဘူးများကို ယူသွားပါ။`,
            "caregiver"
          ),

          // 17
          question(
            "L17",
            "Can I rely only on MediSafe's photo scan?",
            "MediSafe ပုံဖတ်ရလဒ်တစ်ခုတည်းကို ယုံလို့ရသလား။",

            `No. The scan is a text-reading aid, not a confirmed medicine identification or a prescription. Blur, glare, small print and damaged packaging can produce missing or incorrect readings.

            Compare every detected ingredient and strength with the original label. If they disagree, use the package and a pharmacist's help to resolve the uncertainty.`,
            
            `မရပါ။ Scan က စာဖတ်ရန်ကူညီသည့်လုပ်ဆောင်ချက်ဖြစ်ပြီး အတည်ပြုထားသော ဆေးခွဲခြားမှု သို့မဟုတ် ဆေးညွှန်း မဟုတ်ပါ။ ပုံဝါးခြင်း၊ အလင်းပြန်ခြင်း၊ စာသေးခြင်းနှင့် ထုပ်ပိုးမှုပျက်စီးခြင်းကြောင့် မှားဖတ်နိုင်ပါသည်။

            ဖတ်ရသော ပါဝင်ပစ္စည်းနှင့် strength တစ်ခုစီကို မူရင်းအညွှန်းနှင့် တိုက်စစ်ပါ။ မကိုက်ညီလျှင် မူရင်းဘူးနှင့် ဆေးဝါးပညာရှင်၏အကူအညီဖြင့် ရှင်းလင်းပါ။`,
            null
          )
        ]
      },

      {
        id: "strength",

        title: [
          "Strength and dose",
          "Strength နှင့် သောက်ပမာဏ"
        ],

        description: [
          "17 questions about strengths, instructions, liquid measures and dose-related decisions.",
          "Strength၊ သောက်ပမာဏ၊ အရည်တိုင်းတာခြင်းနှင့် ညွှန်ကြားချက်ဆိုင်ရာ မေးခွန်း ၁၇ ခု။"
        ],

        questions: [
          // 18
          question(
            "S01",
            "What does strength mean?",
            "Strength ဆိုတာ ဘာလဲ။",

            `Strength describes how much active ingredient is present in a stated unit or quantity. It must be read together with the medicine's identity and dosage form.

            When comparing products, do not compare the number alone. A tablet and a liquid need their full label information to make the comparison meaningful.`,
            
            `Strength ဆိုတာ သတ်မှတ်ထားသော တစ်ယူနစ် သို့မဟုတ် ပမာဏအတွင်း ပါဝင်သော ဆေးပစ္စည်းပမာဏဖြစ်ပါသည်။ ဆေးအမည်နှင့် ဆေးပုံစံကိုပါ တွဲဖတ်ရပါသည်။

            ဆေးနှစ်မျိုးနှိုင်းယှဉ်ရာတွင် နံပါတ်တစ်ခုတည်းကို မကြည့်ပါနှင့်။ ဆေးပြားနှင့် ဆေးရည်ကို နှိုင်းယှဉ်မည်ဆိုပါက အညွှန်းအချက်အလက်အပြည့်အစုံ လိုပါသည်။`,
            "generic"
          ),

          // 19
          question(
            "S02",
            "What does dose mean?",
            "Dose ဆိုတာ ဘာလဲ။",

            `Dose is the amount you have been instructed to take on a particular occasion. Understanding the plan also requires knowing how often and how long to use the medicine.

            Ask the pharmacist to explain the amount and timing in practical terms. Repeat the instructions back if you are unsure that you understood them.`,
            
            `Dose ဆိုတာ တစ်ကြိမ်အသုံးပြုရန် ညွှန်ကြားထားသော ပမာဏဖြစ်ပါသည်။ အစီအစဉ်ကို နားလည်ရန် ဘယ်နှကြိမ်နှင့် ဘယ်နှရက်သုံးရမည်ကိုပါ သိရပါမည်။

            ပမာဏနှင့် အချိန်ကို လက်တွေ့လိုက်နာနိုင်သည့်ပုံစံဖြင့် ဆေးဝါးပညာရှင်အား ရှင်းပြခိုင်းပါ။ နားလည်မှုမသေချာလျှင် မိမိနားလည်ထားသည့်အတိုင်း ပြန်ပြော၍ အတည်ပြုပါ။`,
            "pharmacist"
          ),

          // 20
          question(
            "S03",
            "Does 500 mg tell me how many tablets to take?",
            "500 mg သိရင် ဘယ်နှပြားသောက်ရမလဲ သိပြီလား။",

            `No. The strength printed on a package is not, by itself, a personal dosing instruction. Your treatment plan must specify the amount and schedule appropriate to you.

            Follow the prescription or applicable directions. Do not increase or reduce the number of tablets simply because another product has a different strength.`,
            
            `မသိသေးပါ။ ဘူးပေါ်ရှိ strength တစ်ခုတည်းက သင့်အတွက် သောက်ရန်ညွှန်ကြားချက် မဟုတ်ပါ။ သင့်ကုသမှုအစီအစဉ်တွင် သင့်လျော်သော ပမာဏနှင့် အချိန်စာရင်း သတ်မှတ်ထားရပါမည်။

            ဆေးညွှန်း သို့မဟုတ် သက်ဆိုင်ရာညွှန်ကြားချက်ကို လိုက်နာပါ။ အခြားဆေးတစ်မျိုး၏ strength ကွဲနေသောကြောင့် မိမိဘာသာ ဆေးပြားအရေအတွက်ကို မတိုးမလျှော့ပါနှင့်။`,
            "older"
          ),

          // 21
          question(
            "S04",
            "How do I read a liquid medicine's measurement instructions?",
            "ဆေးရည်တိုင်းတာသည့် ညွှန်ကြားချက်ကို ဘယ်လိုဖတ်ရမလဲ။",

            `Check the prescribed volume and the units on the measuring device. The device markings must match the units used in your instructions.

            If the label and device use different units, ask a pharmacist to clarify them before measuring. Do not guess the correct line on a syringe or cup.`,
            
            `သောက်ရန်ညွှန်ကြားထားသော အရည်ပမာဏနှင့် တိုင်းကိရိယာပေါ်ရှိ ယူနစ်ကို စစ်ပါ။ ကိရိယာ၏ အမှတ်အသားနှင့် ညွှန်ကြားချက်၏ ယူနစ် ကိုက်ညီရပါမည်။

            အညွှန်းနှင့် ကိရိယာတွင် ယူနစ်မတူလျှင် မတိုင်းမီ ဆေးဝါးပညာရှင်ကို ရှင်းပြခိုင်းပါ။ Syringe သို့မဟုတ် ခွက်ပေါ်ရှိ လိုင်းကို မခန့်မှန်းပါနှင့်။`,
            "liquid"
          ),

          // 22
          question(
            "S05",
            "Can I use a kitchen spoon for liquid medicine?",
            "အိမ်သုံးဇွန်းနဲ့ ဆေးရည်တိုင်းလို့ရသလား။",

            `Use a suitable medicine-measuring device rather than an ordinary kitchen spoon. Household spoons are not a reliable way to measure a prescribed liquid amount.

            Use the supplied device or ask a pharmacist for an appropriate one. Check the markings carefully each time, especially when measuring a small volume.`,
            
            `အိမ်သုံးဇွန်းအစား ဆေးရည်တိုင်းရန် သင့်လျော်သောကိရိယာကို သုံးပါ။ အိမ်သုံးဇွန်းက ညွှန်ကြားထားသော အရည်ပမာဏကို ယုံကြည်စိတ်ချစွာ မတိုင်းပေးနိုင်ပါ။

            ပါလာသောကိရိယာကို သုံးပါ သို့မဟုတ် သင့်လျော်သည့်ကိရိယာကို ဆေးဝါးပညာရှင်ဆီ တောင်းပါ။ အထူးသဖြင့် ပမာဏနည်းနည်းတိုင်းရာတွင် အမှတ်အသားကို သေချာစစ်ပါ။`,
            "liquid"
          ),

          // 23
          question(
            "S06",
            "What if I cannot read the marks on the dosing cup or syringe?",
            "ဆေးတိုင်းခွက် သို့မဟုတ် syringe အမှတ်အသား မဖတ်ရရင် ဘာလုပ်ရမလဲ။",

            `Do not estimate the volume using faded or unreadable markings. Accurate liquid dosing depends on a device with clear measurements that match the instructions.

            Ask a pharmacist for a replacement or a demonstration. Keep the medicine and its measuring device together so that another product's device is not used by mistake.`,
            
            `ပျက်နေသော သို့မဟုတ် မဖတ်ရသော အမှတ်အသားကို ကြည့်၍ မခန့်မှန်းပါနှင့်။ ဆေးရည်ကို မှန်ကန်စွာတိုင်းရန် ညွှန်ကြားချက်နှင့် ကိုက်ညီသော ရှင်းလင်းသည့်အမှတ်အသား လိုပါသည်။

            ကိရိယာအစားထိုးရန် သို့မဟုတ် တိုင်းနည်းပြသရန် ဆေးဝါးပညာရှင်ကို မေးပါ။ အခြားဆေး၏ကိရိယာနှင့် မမှားစေရန် ဆေးနှင့် သက်ဆိုင်ရာကိရိယာကို တွဲထားပါ။`,
            "liquid"
          ),

          // 24
          question(
            "S07",
            "Can I split a tablet to change the dose?",
            "ပမာဏပြောင်းဖို့ ဆေးပြားကို ခွဲလို့ရသလား။",

            `Ask a pharmacist or prescriber before splitting a tablet. Not every tablet is suitable, and a visible line alone is not enough to decide that splitting is appropriate.

            Check the exact product's instructions. Do not assume that another manufacturer's tablet can be split merely because a previous version could be.`,
            
            `ဆေးပြားမခွဲမီ ဆေးဝါးပညာရှင် သို့မဟုတ် ဆေးညွှန်းပေးသူကို မေးပါ။ ဆေးပြားတိုင်း ခွဲရန်မသင့်ပါ။ အလယ်မျဉ်းရှိခြင်းတစ်ခုတည်းနှင့် ခွဲနိုင်သည်ဟု မဆုံးဖြတ်ပါနှင့်။

            သုံးမည့်ဆေးအတိအကျ၏ ညွှန်ကြားချက်ကို စစ်ပါ။ အရင်ထုတ်လုပ်သူ၏ဆေးကို ခွဲနိုင်ခဲ့သောကြောင့် အခြားထုတ်လုပ်သူ၏ဆေးကိုလည်း ခွဲနိုင်မည်ဟု မယူဆပါနှင့်။`,
            "splitting"
          ),

          // 25
          question(
            "S08",
            "Can I crush tablets or open capsules?",
            "ဆေးပြားကြိတ်ခြင်း၊ capsule ဖွင့်ခြင်း လုပ်လို့ရသလား။",

            `Some medicines lose important release or protective properties when crushed or opened. Modified-release and certain coated products need particular care.

            Ask a pharmacist to check the exact product before altering it. A medicine's name or appearance alone cannot establish whether crushing or opening is suitable.`,
            
            `အချို့ဆေးများကို ကြိတ်ခြင်း သို့မဟုတ် ဖွင့်ခြင်းကြောင့် ဆေးထွက်နှုန်းနှင့် အကာအကွယ်ဂုဏ်သတ္တိများ ပျက်စီးနိုင်ပါသည်။ Modified-release နှင့် အချို့အလွှာဖုံးဆေးများကို အထူးသတိပြုရပါမည်။

            ဆေးပုံစံမပြောင်းမီ သုံးမည့်ဆေးအတိအကျကို ဆေးဝါးပညာရှင်အား စစ်ခိုင်းပါ။ အမည် သို့မဟုတ် ပုံစံတစ်ခုတည်းဖြင့် ကြိတ်နိုင်၊ ဖွင့်နိုင်သည်ဟု မသတ်မှတ်နိုင်ပါ။`,
            "crushing"
          ),

          // 26
          question(
            "S09",
            "What if I have trouble swallowing pills?",
            "ဆေးပြားမျိုချရခက်ရင် ဘာလုပ်ရမလဲ။",

            `Tell a pharmacist about the difficulty. A suitable alternative formulation, such as a liquid or dissolvable product, may be available depending on the medicine.

            Do not crush or open the product without advice. If swallowing food or drink is also difficult, seek medical assessment rather than trying pill-swallowing techniques yourself.`,
            
            `မျိုချရခက်သည့်အခြေအနေကို ဆေးဝါးပညာရှင်အား ပြောပါ။ ဆေးအမျိုးအစားအလိုက် ဆေးရည် သို့မဟုတ် ပျော်ဝင်ဆေးကဲ့သို့ သင့်လျော်သော အခြားပုံစံ ရှိနိုင်ပါသည်။

            အကြံဉာဏ်မရဘဲ ဆေးကို မကြိတ်၊ မဖွင့်ပါနှင့်။ အစားအစာနှင့် ရေပါ မျိုချရခက်လျှင် မိမိဘာသာ မျိုချနည်းစမ်းမည့်အစား ဆေးဘက်ဆိုင်ရာစစ်ဆေးမှု ရယူပါ။`,
            "swallowing"
          ),

          // 27
          question(
            "S10",
            "What should I do if I miss a dose?",
            "ဆေးသောက်ဖို့ မေ့သွားရင် ဘာလုပ်ရမလဲ။",

            `Missed-dose advice depends on the medicine and how late the dose is. Check the patient leaflet or ask a pharmacist instead of applying one rule to every medicine.

            Do not automatically double the next dose. Some medicines need prompt specialist advice, so provide the exact name, usual schedule and time of the missed dose.`,
            
            `မေ့သောက်သွားသည့်အခါ လုပ်ရမည့်အရာက ဆေးအမျိုးအစားနှင့် နောက်ကျချိန်ပေါ် မူတည်ပါသည်။ ဆေးတိုင်းကို စည်းမျဉ်းတစ်မျိုးတည်း မသုံးဘဲ အညွှန်းစာရွက်ကို စစ်ပါ သို့မဟုတ် ဆေးဝါးပညာရှင်ကို မေးပါ။

            နောက်တစ်ကြိမ်ပမာဏကို မိမိဘာသာ နှစ်ဆမသောက်ပါနှင့်။ အချို့ဆေးများအတွက် အထူးပညာရှင်အကြံဉာဏ် အမြန်လိုနိုင်သဖြင့် ဆေးအမည်၊ ပုံမှန်အချိန်နှင့် မေ့သောက်ချိန်ကို တိတိကျကျ ပြောပါ။`,
            "missed"
          ),

          // 28
          question(
            "S11",
            "Can I take more if symptoms have not improved?",
            "မသက်သာသေးလို့ ပမာဏတိုးသောက်လို့ရသလား။",

            `Do not exceed the applicable instructions to try to obtain a stronger effect. More medicine can increase harm without giving the improvement you expect.

            Check the label's limits and advice about persistent symptoms. Ask a pharmacist or clinician when symptoms continue rather than changing the amount or frequency yourself.`,
            
            `ပိုသက်သာစေရန် ရည်ရွယ်ပြီး ညွှန်ကြားချက်ထက် မတိုးသောက်ပါနှင့်။ ဆေးပိုသောက်ခြင်းက မျှော်လင့်သည့်အကျိုးမရဘဲ အန္တရာယ်ပိုများစေနိုင်ပါသည်။

            အညွှန်းပါ ကန့်သတ်ချက်နှင့် လက္ခဏာဆက်ရှိလျှင် လုပ်ရမည့်အချက်ကို စစ်ပါ။ ပမာဏ သို့မဟုတ် အကြိမ်ရေကို မိမိဘာသာပြောင်းမည့်အစား ဆေးဝါးပညာရှင် သို့မဟုတ် ဆရာဝန်ကို မေးပါ။`,
            "otc"
          ),

          // 29
          question(
            "S12",
            "Can I estimate a child's dose from an adult dose?",
            "လူကြီးပမာဏကနေ ကလေးပမာဏ ခန့်မှန်းလို့ရသလား။",

            `Do not estimate by simply giving a fraction of an adult dose. Children's instructions depend on the exact product and can involve age or weight restrictions.

            Read the child-specific directions and use the correct measuring device. If the child is outside the stated instructions or you are unsure, ask a qualified professional.`,
            
            `လူကြီးပမာဏ၏ တစ်စိတ်တစ်ပိုင်းပေးခြင်းဖြင့် မခန့်မှန်းပါနှင့်။ ကလေးညွှန်ကြားချက်က ဆေးအတိအကျပေါ် မူတည်ပြီး အသက် သို့မဟုတ် ကိုယ်အလေးချိန်ကန့်သတ်ချက် ပါနိုင်ပါသည်။

            ကလေးအတွက် ညွှန်ကြားချက်ကို ဖတ်ပြီး မှန်ကန်သောတိုင်းကိရိယာကို သုံးပါ။ ညွှန်ကြားချက်တွင် ကလေး၏အခြေအနေ မပါလျှင် သို့မဟုတ် မသေချာလျှင် ပညာရှင်ကို မေးပါ။`,
            "children"
          ),

          // 30
          question(
            "S13",
            "Should I check food and alcohol instructions?",
            "အစားအစာနဲ့ အရက်ဆိုင်ရာ ညွှန်ကြားချက်ကို စစ်ရမလား။",

            `Yes. Food, drinks and alcohol can affect some medicines or their risks. Instructions are product-specific, so do not assume that all medicines can be taken in the same way.

            Read the label and ask a pharmacist about restrictions for your exact product. Mention your usual drinks and other medicines when asking.`,
            
            `စစ်သင့်ပါသည်။ အစားအစာ၊ သောက်စရာနှင့် အရက်က အချို့ဆေး၏ အာနိသင် သို့မဟုတ် အန္တရာယ်ကို သက်ရောက်စေနိုင်ပါသည်။ ဆေးအလိုက် ညွှန်ကြားချက်ကွဲသဖြင့် ဆေးအားလုံးကို တူညီစွာသုံးနိုင်မည်ဟု မယူဆပါနှင့်။

            အညွှန်းကို ဖတ်ပြီး သုံးမည့်ဆေးအတွက် ကန့်သတ်ချက်ကို ဆေးဝါးပညာရှင်အား မေးပါ။ ပုံမှန်သောက်သည့်အရာနှင့် အခြားဆေးများကိုပါ ပြောပါ။`,
            "interactions"
          ),

          // 31
          question(
            "S14",
            "Can I stop or change a prescribed medicine myself?",
            "ဆေးညွှန်းပါဆေးကို မိမိဘာသာ ရပ်ခြင်း၊ ပြောင်းခြင်း လုပ်လို့ရသလား။",

            `Discuss changes with the prescriber or pharmacist rather than stopping, restarting or changing the amount on your own. The appropriate plan depends on the medicine and why it was prescribed.

            Explain any side effects, cost concerns or practical problems. Ask for a clear revised plan if a change is needed.`,
            
            `မိမိဘာသာ ရပ်ခြင်း၊ ပြန်စခြင်း သို့မဟုတ် ပမာဏပြောင်းခြင်းအစား ဆေးညွှန်းပေးသူ သို့မဟုတ် ဆေးဝါးပညာရှင်နှင့် ဆွေးနွေးပါ။ သင့်လျော်သောအစီအစဉ်က ဆေးနှင့် သုံးစွဲရသည့်အကြောင်းပေါ် မူတည်ပါသည်။

            ဘေးထွက်လက္ခဏာ၊ ကုန်ကျစရိတ် သို့မဟုတ် သုံးစွဲရခက်သည့်အချက်ကို ရှင်းပြပါ။ ပြောင်းလဲရန်လိုလျှင် ညွှန်ကြားချက်အသစ်ကို ရှင်းလင်းစွာ ရယူပါ။`,
            "older"
          ),

          // 32
          question(
            "S15",
            "What does as needed or PRN mean?",
            "လိုအပ်မှသုံးရန် သို့မဟုတ် PRN ဆိုတာ ဘာလဲ။",

            `It means the medicine is intended for specified symptoms or situations rather than necessarily being taken on a fixed daily schedule. It still requires clear instructions.

            Confirm what symptom it is for, how much may be used, the minimum interval and any limit. A reminder app should not turn an as-needed instruction into automatic regular dosing.`,
            
            `သတ်မှတ်ထားသော လက္ခဏာ သို့မဟုတ် အခြေအနေရှိမှ သုံးရန်ဆိုလိုပြီး နေ့စဉ်အချိန်မှန်သောက်ရမည်ဟု မဆိုလိုပါ။ သို့သော် ရှင်းလင်းသောညွှန်ကြားချက် လိုပါသည်။

            ဘယ်လက္ခဏာအတွက်၊ ဘယ်လောက်သုံးရမည်၊ အနည်းဆုံးဘယ်လောက်ခြားရမည်နှင့် ကန့်သတ်ချက်ကို အတည်ပြုပါ။ သတိပေး app ကြောင့် လိုအပ်မှသုံးရမည့်ဆေးကို ပုံမှန်သောက်ဆေးအဖြစ် မပြောင်းပါနှင့်။`,
            "caregiver"
          ),

          // 33
          question(
            "S16",
            "How should I record a changed medicine schedule?",
            "ဆေးသောက်အချိန်စာရင်း ပြောင်းလျှင် ဘယ်လိုမှတ်သင့်သလဲ။",

            `Write down the confirmed new instructions and make sure everyone helping with the medicines understands them. Distinguish the new plan from an old note or reminder.

            Update your records after the professional has confirmed the change. Recording a schedule helps organise care, but it does not itself authorise a treatment change.`,
            
            `အတည်ပြုထားသော ညွှန်ကြားချက်အသစ်ကို ရေးမှတ်ပြီး ဆေးသောက်ရာတွင် ကူညီသူအားလုံး နားလည်စေပါ။ အစီအစဉ်အသစ်နှင့် အရင်မှတ်စု သို့မဟုတ် သတိပေးချက်ဟောင်းကို ရှင်းလင်းစွာ ခွဲထားပါ။

            ပညာရှင်အတည်ပြုပြီးမှ မှတ်တမ်းကို ပြင်ပါ။ အချိန်စာရင်းမှတ်ခြင်းက စနစ်တကျဖြစ်ရန် ကူညီသော်လည်း ကုသမှုပြောင်းရန် ခွင့်ပြုချက်မဟုတ်ပါ။`,
            "caregiver"
          ),

          // 34
          question(
            "S17",
            "Does a repeated MediSafe reminder mean another dose?",
            "MediSafe သတိပေးချက် ထပ်ဝင်ရင် နောက်တစ်ကြိမ် ထပ်သောက်ရမလား။",

            `No. A repeated reminder can refer to the same scheduled dose. It is not a new prescription and does not increase the amount you should take.

            Check the scheduled time and your taken record before acting. Mark a dose taken only after taking it; the reminder system cannot independently verify that you swallowed the medicine.`,
            
            `မဟုတ်ပါ။ ထပ်ဝင်သောသတိပေးချက်က သတ်မှတ်ထားသော တစ်ကြိမ်စာကိုပင် ပြန်သတိပေးခြင်း ဖြစ်နိုင်ပါသည်။ ဆေးညွှန်းအသစ်မဟုတ်သဖြင့် သောက်ရမည့်ပမာဏ မတိုးပါ။

            ဆောင်ရွက်မီ သတ်မှတ်ချိန်နှင့် သောက်ပြီးမှတ်တမ်းကို စစ်ပါ။ အမှန်တကယ်သောက်ပြီးမှ သောက်ပြီးမှတ်ပါ။ စနစ်က သင်ဆေးမျိုချပြီးကြောင်း ကိုယ်တိုင်စစ်ဆေးအတည်မပြုနိုင်ပါ။`,
            null
          )
        ]
      },

      {
        id: "expiry",

        title: [
          "Expiry and storage",
          "ကုန်ဆုံးရက်နှင့် သိမ်းဆည်းခြင်း"
        ],

        description: [
          "16 questions about expiry dates, damaged medicines, storage and disposal.",
          "ကုန်ဆုံးရက်၊ ဆေးပျက်စီးမှု၊ သိမ်းဆည်းနည်းနှင့် စွန့်ပစ်ခြင်းဆိုင်ရာ မေးခွန်း ၁၆ ခု။"
        ],

        questions: [
          // 35
          question(
            "E01",
            "What is an expiry date?",
            "Expiry date ဆိုတာ ဘာလဲ။",

            `The expiry date marks the manufacturer's stated shelf life under the required storage conditions. It is an important part of deciding whether a medicine should still be used.

            Do not use medicine after expiry. Correct storage also matters: a date in the future does not guarantee that a badly stored product remains suitable.`,
            
            `Expiry date ဆိုတာ သတ်မှတ်ထားသော သိမ်းဆည်းအခြေအနေအောက်တွင် ထုတ်လုပ်သူဖော်ပြထားသည့် ဆေးသက်တမ်းကုန်ဆုံးရက်ဖြစ်ပါသည်။ ဆေးကို ဆက်သုံးသင့်မှု ဆုံးဖြတ်ရာတွင် အရေးပါပါသည်။

            သက်တမ်းကုန်ပြီးသောဆေးကို မသုံးပါနှင့်။ မှန်ကန်စွာသိမ်းခြင်းလည်း အရေးကြီးသဖြင့် ရက်မကုန်သေးခြင်းက မှားယွင်းစွာသိမ်းထားသောဆေး သင့်လျော်နေဆဲဟု အာမမခံပါ။`,
            "expiry"
          ),

          // 36
          question(
            "E02",
            "Where can I find EXP?",
            "EXP ရက်စွဲကို ဘယ်မှာရှာရမလဲ။",

            `Look on the label, bottle or outer carton. The date may be printed or stamped and may appear after EXP.

            Read the complete marking rather than a partial number. Keep the packaging available so that a pharmacist can help if the print is faint or the date is unclear.`,
            
            `အညွှန်း၊ ဆေးဘူး သို့မဟုတ် ဘူးခွံပေါ်တွင် ရှာပါ။ ရက်စွဲကို ပုံနှိပ်ထားခြင်း သို့မဟုတ် တံဆိပ်နှိပ်ထားခြင်း ဖြစ်နိုင်ပြီး EXP နောက်တွင် ပါနိုင်ပါသည်။

            နံပါတ်တစ်စိတ်တစ်ပိုင်းသာ မဖတ်ဘဲ အမှတ်အသားအပြည့်အစုံကို ကြည့်ပါ။ စာမှိန်ခြင်း သို့မဟုတ် ရက်စွဲမရှင်းခြင်းရှိပါက ဆေးဝါးပညာရှင် ကူညီနိုင်ရန် မူရင်းထုပ်ပိုးမှုကို ထိန်းထားပါ။`,
            "expiry"
          ),

          // 37
          question(
            "E03",
            "What should I do with expired or unwanted medicine?",
            "သက်တမ်းကုန် သို့မဟုတ် မသုံးတော့တဲ့ဆေးကို ဘယ်လိုလုပ်ရမလဲ။",

            `Keep it separate from medicines still in use and arrange suitable disposal. Local pharmacy or medicine-return options can differ between countries and communities.

            Ask a local pharmacist which service is available. Follow product-specific and local disposal instructions rather than assuming that a US disposal programme is available where you live.`,
            
            `လက်ရှိသုံးနေသောဆေးများနှင့် ခွဲထားပြီး သင့်လျော်စွာ စွန့်ပစ်ရန် စီစဉ်ပါ။ ဆေးပြန်လက်ခံသည့်ဝန်ဆောင်မှုက နိုင်ငံနှင့် ဒေသအလိုက် ကွဲနိုင်ပါသည်။

            မည်သည့်ဝန်ဆောင်မှုရှိသည်ကို ဒေသခံဆေးဝါးပညာရှင်ထံ မေးပါ။ အမေရိကန်ဝန်ဆောင်မှု မိမိဒေသတွင်လည်းရှိမည်ဟု မယူဆဘဲ ဆေးအလိုက်နှင့် ဒေသအလိုက် ညွှန်ကြားချက်ကို လိုက်နာပါ။`,
            "disposal"
          ),

          // 38
          question(
            "E04",
            "It looks normal after expiry. Can I still use it?",
            "ရက်ကျော်ပေမဲ့ ပုံမှန်လိုပဲရှိရင် သုံးလို့ရသလား။",

            `A normal appearance does not establish that an expired medicine remains safe or effective. Changes that matter are not always visible.

            Do not use its colour, smell or intact packaging as a reason to ignore the expiry date. Obtain a suitable replacement and ask about safe disposal of the expired supply.`,
            
            `ပုံမှန်ပုံစံရှိခြင်းက သက်တမ်းကုန်ဆေး ဘေးကင်းပြီး အာနိသင်ရှိနေဆဲဟု မသတ်မှတ်နိုင်ပါ။ အရေးပါသောပြောင်းလဲမှုများကို မျက်စိဖြင့် အမြဲမမြင်နိုင်ပါ။

            အရောင်၊ အနံ့ သို့မဟုတ် ဘူးခွံမပျက်ခြင်းကို အကြောင်းပြ၍ ကုန်ဆုံးရက်ကို မလျစ်လျူရှုပါနှင့်။ သင့်လျော်သောဆေးအသစ်ရယူပြီး ဆေးဟောင်းစွန့်ပစ်နည်းကို မေးပါ။`,
            "expiry"
          ),

          // 39
          question(
            "E05",
            "How do I find the correct storage instructions?",
            "မှန်ကန်တဲ့ သိမ်းဆည်းနည်းကို ဘယ်မှာကြည့်ရမလဲ။",

            `Read the storage information on the package, pharmacy label and accompanying leaflet. Do not assume that every medicine can be kept in the same place.

            If the wording is unclear, ask the pharmacy about the exact product. Keep the instructions with the medicine so that other household members can follow the same requirements.`,
            
            `ဘူးခွံ၊ ဆေးဆိုင်အညွှန်းနှင့် တွဲပါစာရွက်ရှိ သိမ်းဆည်းအချက်အလက်ကို ဖတ်ပါ။ ဆေးအားလုံးကို တစ်နေရာတည်းတွင် သိမ်းနိုင်မည်ဟု မယူဆပါနှင့်။

            စာသားမရှင်းလျှင် ဆေးအတိအကျအတွက် ဆေးဆိုင်ကို မေးပါ။ အိမ်သားများလည်း တူညီသောညွှန်ကြားချက်ကို လိုက်နာနိုင်ရန် အချက်အလက်ကို ဆေးနှင့်အတူ ထားပါ။`,
            "storageAdvice"
          ),

          // 40
          question(
            "E06",
            "Where should I keep medicines at home?",
            "အိမ်မှာ ဆေးကို ဘယ်မှာသိမ်းရမလဲ။",

            `Follow the product's storage requirements. Many medicines need protection from heat and moisture, but special requirements must be checked for the exact medicine.

            Choose a location that meets the label instructions and is inaccessible to children. A convenient location is not suitable if it exposes the medicine to damaging conditions.`,
            
            `ဆေး၏သိမ်းဆည်းညွှန်ကြားချက်ကို လိုက်နာပါ။ ဆေးအများအပြားကို အပူနှင့် အစိုဓာတ်မှ ကာကွယ်ရသော်လည်း အထူးလိုအပ်ချက်ကို ဆေးအတိအကျအလိုက် စစ်ရပါမည်။

            အညွှန်းနှင့်ကိုက်ညီပြီး ကလေးလက်လှမ်းမမီသောနေရာ ရွေးပါ။ လွယ်ကူသောနေရာဖြစ်သော်လည်း ဆေးပျက်စီးစေနိုင်သည့်အခြေအနေရှိပါက မသင့်လျော်ပါ။`,
            "storage"
          ),

          // 41
          question(
            "E07",
            "Is a bathroom cabinet suitable?",
            "ရေချိုးခန်းထဲက ဗီရိုမှာ ဆေးထားသင့်သလား။",

            `Bathroom heat and moisture can damage medicines, including tablets and capsules. A closed cabinet does not necessarily protect them from those conditions.

            Use a location that meets the product's storage instructions instead. Consider the environment around the storage place, not only whether the container is neatly arranged.`,
            
            `ရေချိုးခန်း၏ အပူနှင့် အစိုဓာတ်က ဆေးပြားနှင့် capsule အပါအဝင် ဆေးများကို ပျက်စီးစေနိုင်ပါသည်။ ဗီရိုပိတ်ထားခြင်းတစ်ခုတည်းနှင့် ထိုအခြေအနေများမှ မကာကွယ်နိုင်ပါ။

            ဆေး၏သိမ်းဆည်းညွှန်ကြားချက်နှင့် ကိုက်ညီသောနေရာကို သုံးပါ။ ဘူးများစနစ်တကျထားခြင်းသာမက ပတ်ဝန်းကျင်အခြေအနေကိုပါ စဉ်းစားပါ။`,
            "storage"
          ),

          // 42
          question(
            "E08",
            "Can heat, light and moisture damage medicine before expiry?",
            "ရက်မကုန်မီ အပူ၊ အလင်းနဲ့ အစိုဓာတ်ကြောင့် ဆေးပျက်နိုင်သလား။",

            `Yes. Unsuitable storage can damage medicines before their printed expiry date. The date assumes that required storage conditions have been maintained.

            Check where the medicine has been kept. If you suspect significant exposure or damage, ask a pharmacist instead of relying only on the date printed on the package.`,
            
            `ပျက်နိုင်ပါသည်။ မသင့်လျော်သောသိမ်းဆည်းမှုကြောင့် ပုံနှိပ်ထားသောရက်မကုန်မီ ဆေးပျက်စီးနိုင်ပါသည်။ ကုန်ဆုံးရက်က သတ်မှတ်ထားသောသိမ်းဆည်းမှုကို လိုက်နာထားခြင်းအပေါ် အခြေခံပါသည်။

            ဆေးကို ဘယ်နေရာတွင် ထားခဲ့သည်ကို စစ်ပါ။ ထိခိုက်မှု သို့မဟုတ် ပျက်စီးမှု သံသယရှိပါက ရက်စွဲကိုသာ မမှီခိုဘဲ ဆေးဝါးပညာရှင်ကို မေးပါ။`,
            "storage"
          ),

          // 43
          question(
            "E09",
            "What if tablets change colour, smell or texture?",
            "ဆေးပြားအရောင်၊ အနံ့၊ အသားအရည် ပြောင်းနေရင် ဘာလုပ်ရမလဲ။",

            `Do not use medicine showing damage or unexpected changes, even if it is not expired. Cracking, sticking together or unusual hardness or softness can also be warning signs.

            Keep the package for identification and ask a pharmacist. Do not try to repair or disguise the change before showing the product.`,
            
            `ရက်မကုန်သေးသော်လည်း ပျက်စီးမှု သို့မဟုတ် မမျှော်လင့်သောပြောင်းလဲမှုရှိသောဆေးကို မသုံးပါနှင့်။ ကွဲခြင်း၊ ကပ်နေခြင်း၊ ပုံမှန်မဟုတ်ဘဲ မာခြင်း သို့မဟုတ် ပျော့ခြင်းလည်း သတိပြုရန်အချက် ဖြစ်နိုင်ပါသည်။

            ဆေးခွဲသိနိုင်ရန် မူရင်းထုပ်ပိုးမှုကို ထိန်းထားပြီး ဆေးဝါးပညာရှင်ကို မေးပါ။ မပြမီ ပြန်ပြုပြင်ခြင်း သို့မဟုတ် ပြောင်းလဲမှုကို ဖုံးကွယ်ခြင်း မလုပ်ပါနှင့်။`,
            "homeStorage"
          ),

          // 44
          question(
            "E10",
            "Should I keep medicines in their original packaging?",
            "ဆေးကို မူရင်းထုပ်ပိုးမှုထဲမှာပဲ ထားသင့်သလား။",

            `Original packaging keeps important identification and storage information with the medicine. Some products also require specific containers or protection.

            Do not routinely remove medicines from their packets or transfer them into an unlabelled container. If a pill organiser is needed, ask a pharmacist whether the particular medicines are suitable.`,
            
            `မူရင်းထုပ်ပိုးမှုက ဆေးခွဲသိရန်နှင့် သိမ်းဆည်းရန် အရေးကြီးသည့်အချက်အလက်ကို ဆေးနှင့်အတူ ထိန်းထားပေးပါသည်။ အချို့ဆေးများတွင် အထူးဘူး သို့မဟုတ် အကာအကွယ် လိုပါသည်။

            မူရင်းကဒ်မှ ပုံမှန်ထုတ်ထားခြင်း သို့မဟုတ် အညွှန်းမပါသောဘူးသို့ ပြောင်းထည့်ခြင်း မလုပ်ပါနှင့်။ ဆေးခွဲဘူးလိုပါက သက်ဆိုင်ရာဆေးများ သင့်လျော်မှုကို ဆေးဝါးပညာရှင်ထံ မေးပါ။`,
            "homeStorage"
          ),

          // 45
          question(
            "E11",
            "Should every medicine go in the refrigerator?",
            "ဆေးအားလုံးကို ရေခဲသေတ္တာထဲ ထည့်ရမလား။",

            `No. Refrigeration is required only when the exact product's instructions specify it. Other medicines have different storage requirements.

            Read the label rather than assuming that colder is always better. Ask a pharmacist where to keep the product if the temperature instructions are unclear or difficult to maintain.`,
            
            `မလိုပါ။ သက်ဆိုင်ရာဆေး၏ညွှန်ကြားချက်တွင် ဖော်ပြမှသာ ရေခဲသေတ္တာထဲ သိမ်းရပါမည်။ အခြားဆေးများတွင် သိမ်းဆည်းလိုအပ်ချက် ကွဲပါသည်။

            အေးလေလေကောင်းလေလေဟု မယူဆဘဲ အညွှန်းကို ဖတ်ပါ။ အပူချိန်ညွှန်ကြားချက် မရှင်း သို့မဟုတ် ထိန်းသိမ်းရန်ခက်လျှင် သိမ်းရမည့်နေရာကို ဆေးဝါးပညာရှင်ထံ မေးပါ။`,
            "homeStorage"
          ),

          // 46
          question(
            "E12",
            "What if a refrigerated medicine was left out or the power failed?",
            "အအေးထားရတဲ့ဆေး အပြင်မှာကျန်ခဲ့ရင် သို့မဟုတ် မီးပျက်ရင် ဘာလုပ်ရမလဲ။",

            `Check the leaflet and contact the dispensing pharmacy or treating team. Whether the medicine can still be used depends on the exact product and its exposure.

            Record the medicine name, approximate time out of refrigeration and any known temperature information. Do not assume that putting it back in the refrigerator confirms it is suitable.`,
            
            `အညွှန်းစာရွက်ကို စစ်ပြီး ဆေးထုတ်ပေးသောဆေးဆိုင် သို့မဟုတ် ကုသရေးအဖွဲ့ကို ဆက်သွယ်ပါ။ ဆက်သုံးနိုင်မှုက ဆေးအတိအကျနှင့် ကြုံတွေ့ခဲ့သည့်အခြေအနေပေါ် မူတည်ပါသည်။

            ဆေးအမည်၊ အအေးပြင်ပတွင် ရှိခဲ့သည့်ခန့်မှန်းအချိန်နှင့် သိထားသောအပူချိန်ကို မှတ်ပါ။ ရေခဲသေတ္တာထဲ ပြန်ထည့်ခြင်းဖြင့် သင့်လျော်သွားပြီဟု မယူဆပါနှင့်။`,
            "refrigeration"
          ),

          // 47
          question(
            "E13",
            "How can I keep medicines away from children?",
            "ကလေးတွေ ဆေးမယူနိုင်အောင် ဘယ်လိုထားရမလဲ။",

            `Keep medicines where young children cannot see or reach them. Close the safety cap properly and return the product to its safe storage place after every use.

            Do not leave a dose on a table or bedside simply because it will be used soon. Safe storage is still needed between doses.`,
            
            `ကလေးမမြင်၊ လက်လှမ်းမမီရာတွင် ထားပါ။ လုံခြုံရေးအဖုံးကို မှန်ကန်စွာပိတ်ပြီး သုံးပြီးတိုင်း လုံခြုံသောနေရာသို့ ပြန်ထားပါ။

            မကြာမီသုံးမည်ဖြစ်သောကြောင့် စားပွဲ သို့မဟုတ် အိပ်ရာဘေးတွင် ဆေးတစ်ကြိမ်စာကို မချန်ထားပါနှင့်။ ဆေးသုံးချိန်များကြားတွင်လည်း လုံခြုံစွာ သိမ်းရန်လိုပါသည်။`,
            "safety"
          ),

          // 48
          question(
            "E14",
            "What if I cannot read the expiry date?",
            "ကုန်ဆုံးရက် မဖတ်ရရင် ဘာလုပ်ရမလဲ။",

            `Do not invent a date from a partially visible code. Keep the exact package and ask the pharmacy to help identify the product information.

            Explain which part is unclear and show all sides of the packaging. A general guide cannot confirm an unreadable date for an individual bottle or blister pack.`,
            
            `တစ်စိတ်တစ်ပိုင်းသာမြင်ရသော code မှ ရက်စွဲကို မခန့်မှန်းပါနှင့်။ မူရင်းထုပ်ပိုးမှုကို ထိန်းထားပြီး ဆေးအချက်အလက် ခွဲသိရန် ဆေးဆိုင်ကို မေးပါ။

            ဘယ်အပိုင်းမရှင်းသည်ကို ပြောပြီး ထုပ်ပိုးမှုဘက်အားလုံးကို ပြပါ။ အထွေထွေလမ်းညွှန်က ဆေးဘူး သို့မဟုတ် ဆေးကဒ်တစ်ခု၏ မဖတ်ရသောရက်စွဲကို အတည်မပြုနိုင်ပါ။`,
            "storageAdvice"
          ),

          // 49
          question(
            "E15",
            "Can I rewrite unclear storage instructions from memory?",
            "မရှင်းတဲ့ သိမ်းဆည်းညွှန်ကြားချက်ကို မှတ်မိသလို ပြန်ရေးလို့ရသလား။",

            `Ask the pharmacy to clarify the instructions rather than reconstructing them from memory or from another medicine's label. Similar-looking products may require different handling.

            Once the instructions are confirmed, keep a clear note with the original package. Make sure anyone helping you understands the same confirmed information.`,
            
            `မှတ်ဉာဏ် သို့မဟုတ် အခြားဆေး၏အညွှန်းမှ ပြန်တည်ဆောက်မည့်အစား ဆေးဆိုင်ကို ရှင်းပြခိုင်းပါ။ ပုံစံဆင်တူသောဆေးများတွင် ကိုင်တွယ်သိမ်းဆည်းနည်း ကွဲနိုင်ပါသည်။

            ညွှန်ကြားချက် အတည်ပြုပြီးလျှင် ရှင်းလင်းသောမှတ်စုကို မူရင်းထုပ်ပိုးမှုနှင့် တွဲထားပါ။ ကူညီသူများလည်း တူညီသောအတည်ပြုချက်ကို နားလည်စေပါ။`,
            "storageAdvice"
          ),

          // 50
          question(
            "E16",
            "Can I flush unwanted medicine down the toilet or sink?",
            "မသုံးတော့တဲ့ဆေးကို အိမ်သာ သို့မဟုတ် ရေဆင်းပေါက်ထဲ ပစ်လို့ရသလား။",

            `Do not make flushing your default disposal method. Disposal instructions can depend on the medicine and local arrangements; certain US exceptions do not create a universal rule.

            Ask a local pharmacist about the appropriate option. Keep unwanted medicine securely stored while you arrange disposal so that nobody takes it by mistake.`,
            
            `ရေဆင်းပေါက်ထဲပစ်ခြင်းကို ပုံမှန်စွန့်ပစ်နည်းအဖြစ် မသုံးပါနှင့်။ စွန့်ပစ်ညွှန်ကြားချက်က ဆေးနှင့် ဒေသအစီအစဉ်အပေါ် မူတည်ပါသည်။ အမေရိကန်၏ အချို့ခြွင်းချက်များကို နေရာတိုင်းအတွက် မသုံးနိုင်ပါ။

            သင့်လျော်သောနည်းကို ဒေသခံဆေးဝါးပညာရှင်အား မေးပါ။ စွန့်ပစ်ရန်စီစဉ်နေစဉ် အခြားသူမှားမသောက်စေရန် မသုံးတော့သောဆေးကို လုံခြုံစွာ ခွဲထားပါ။`,
            "disposal"
          )
        ]
      }
    ];

    /*
     * Verify the content count and unique question IDs.
     */
    const allQuestions = topics.flatMap(topic => topic.questions);
    const questionIds = new Set(allQuestions.map(item => item.id));

    if (
      allQuestions.length !== 50 ||
      questionIds.size !== 50
    ) {
      throw new Error(
        "The safety guide must contain exactly 50 unique questions."
      );
    }

    const words = {
      nav: [
        "Safety Guide",
        "ဆေးဝါးလမ်းညွှန်"
      ],

      title: [
        "Medicine Safety Guide",
        "ဆေးဝါးအသုံးပြုမှု လမ်းညွှန်"
      ],

      intro: [
        "Explore 50 questions with detailed explanations. Choose a topic and open the answer you need.",
        "မေးခွန်း ၅၀ နှင့် အသေးစိတ်ရှင်းလင်းချက်များကို လေ့လာပါ။ သိလိုသောခေါင်းစဉ်နှင့် မေးခွန်းကို ရွေးဖတ်ပါ။"
      ],

      labelsLink: [
        "Reading labels",
        "ဆေးအညွှန်းဖတ်နည်း"
      ],

      strengthLink: [
        "Strength and dose",
        "Strength နှင့် သောက်ပမာဏ"
      ],

      expiryLink: [
        "Expiry and storage",
        "ကုန်ဆုံးရက်နှင့် သိမ်းဆည်းခြင်း"
      ],

      note: [
        "General education, not personal prescribing advice. Follow your product label and professional instructions. Open answers close after three minutes; you can reopen them.",
        "အထွေထွေလေ့လာရန်ဖြစ်ပြီး တစ်ဦးချင်းဆေးညွှန်း မပေးပါ။ မူရင်းအညွှန်းနှင့် ပညာရှင်ညွှန်ကြားချက်ကို လိုက်နာပါ။ ဖွင့်ထားသောအဖြေသည် ၃ မိနစ်အကြာတွင် ပိတ်ပြီး ပြန်ဖွင့်ဖတ်နိုင်ပါသည်။"
      ],

      missing: [
        "Your question is not listed? Bring your medicine package, current medicine list and specific question to a pharmacist.",
        "သင့်မေးခွန်း မပါသေးပါက မူရင်းဆေးဘူး၊ လက်ရှိဆေးစာရင်းနှင့် မေးလိုသည့်အချက်ကို ဆေးဝါးပညာရှင်ဆီ ယူသွားပါ။"
      ],

      reviewNote: [
        "Sources checked 1 December 2026. Myanmar explanations are an educational draft and have not received professional medical translation review.",
        "ကိုးကားချက်များကို ၂၀၂၆ ဒီဇင်ဘာ ၁ ရက်တွင် စစ်ထားပါသည်။ မြန်မာရှင်းလင်းချက်များသည် ပညာရှင်စစ်ဆေးပြီးသော ဆေးပညာဘာသာပြန် မဟုတ်သေးပါ။"
      ],

      footer: [
        "Understand your medicines. Keep your daily routine organised.",
        "ဆေးဝါးအကြောင်း သိရှိပြီး နေ့စဉ်ဆေးသောက်အစီအစဉ်ကို စနစ်တကျ စီမံပါ။"
      ],

      backTop: [
        "Back to top ↑",
        "အပေါ်သို့ ပြန်သွားရန် ↑"
      ]
    };

    let language = document.documentElement.lang.startsWith("my")
      ? "my"
      : "en";

    try {
      const savedLanguage = localStorage.getItem(LANGUAGE_KEY);

      if (validLanguage(savedLanguage)) {
        language = savedLanguage;
      }
    } catch {
      // The page works without localStorage.
    }

    /*
     * Map:
     * key -> { topicId, kind, deadline }
     *
     * Examples:
     * q:L01
     * more:labels
     */
    const openStates = new Map();

    let timerId = null;

    // Avoid browser scroll anchoring fighting our position adjustment.
    root.style.overflowAnchor = "none";

    function validLanguage(value) {
      return value === "en" || value === "my";
    }

    function translate(pair) {
      return pair[language === "my" ? 1 : 0];
    }

    function make(tag, className, text) {
      const element = document.createElement(tag);

      if (className) {
        element.className = className;
      }

      if (text !== undefined) {
        element.textContent = text;
      }

      return element;
    }

    function formatNumber(value) {
      return new Intl.NumberFormat(
        language === "my" ? "my-MM" : "en-US"
      ).format(value);
    }

    function closeKey(key) {
      const state = openStates.get(key);

      if (!state) return;

      openStates.delete(key);

      if (state.kind === "more") {
        const topic = topics.find(
          item => item.id === state.topicId
        );

        if (topic) {
          topic.questions.slice(3).forEach(item => {
            openStates.delete(`q:${item.id}`);
          });
        }
      }
    }

    function resetTopic(topicId) {
      for (const [key, state] of Array.from(openStates)) {
        if (state.topicId === topicId) {
          openStates.delete(key);
        }
      }
    }

    function resetOtherTopics(topicId) {
      for (const topic of topics) {
        if (topic.id !== topicId) {
          resetTopic(topic.id);
        }
      }
    }

    function openKey(key, topicId, kind) {
      openStates.set(key, {
        topicId,
        kind,
        deadline: Date.now() + AUTO_CLOSE_MS
      });
    }

    function removeExpiredStates() {
      const now = Date.now();

      for (const [key, state] of Array.from(openStates)) {
        if (state.deadline <= now) {
          closeKey(key);
        }
      }
    }

    function applyOpenStates() {
      root.querySelectorAll("details[data-guide-key]")
        .forEach(details => {
          const shouldOpen = openStates.has(
            details.dataset.guideKey
          );

          /*
           * If an answer containing keyboard focus is
           * closing, return focus to its summary.
           */
          if (
            details.open &&
            !shouldOpen &&
            details.contains(document.activeElement)
          ) {
            details.querySelector(":scope > summary")
              ?.focus({ preventScroll: true });
          }

          if (details.open !== shouldOpen) {
            details.open = shouldOpen;
          }
        });
    }

    function scheduleNextClose() {
      clearTimeout(timerId);
      timerId = null;

      if (!openStates.size) return;

      const nextDeadline = Math.min(
        ...Array.from(
          openStates.values(),
          state => state.deadline
        )
      );

      timerId = setTimeout(() => {
        removeExpiredStates();
        applyOpenStates();
        scheduleNextClose();
      }, Math.max(1, nextDeadline - Date.now()));
    }

    function createQuestion(topic, item, index) {
      const details = make("details", "sg-question");
      const key = `q:${item.id}`;

      details.dataset.guideKey = key;
      details.dataset.qid = item.id;
      details.dataset.topicId = topic.id;
      details.dataset.kind = "question";

      details.open = openStates.has(key);

      const summary = make(
        "summary",
        "",
        translate(item.question)
      );

      summary.id = `question-${item.id}`;

      const answer = make("div", "sg-answer");

      answer.id = `answer-${item.id}`;

      summary.setAttribute("aria-controls", answer.id);

      const paragraphs = translate(item.answer)
        .split(/\n\s*\n/)
        .map(text => text.trim())
        .filter(Boolean);

      paragraphs.forEach((text, paragraphIndex) => {
        const paragraph = make("p", "", text);

        if (paragraphIndex > 0) {
          paragraph.style.marginTop = "12px";
        }

        answer.append(paragraph);
      });

      const source = sources[item.source];

      if (source) {
        const prefix = language === "my"
          ? "ကိုးကားချက်"
          : "Source";

        const link = make(
          "a",
          "sg-source",
          `${prefix}: ${source[0]}`
        );

        link.href = source[1];
        link.target = "_blank";
        link.rel = "noopener noreferrer";

        answer.append(link);
      }

      details.append(summary, answer);

      if (index >= 3) {
        details.dataset.extraQuestion = "true";
      }

      return details;
    }

    function render() {
      removeExpiredStates();

      let focusKey = null;

      const activeElement = document.activeElement;

      if (
        activeElement instanceof Element &&
        activeElement.matches("summary")
      ) {
        focusKey = activeElement.parentElement
          ?.dataset.guideKey || null;
      }

      document.documentElement.lang = language;

      document.title =
        `${translate(words.title)} | MediSafe`;

      document.querySelectorAll("[data-guide-text]")
        .forEach(element => {
          const text = words[element.dataset.guideText];

          if (text) {
            element.textContent = translate(text);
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

      topics.forEach((topic, topicIndex) => {
        const card = make("section", "sg-topic");
        const headingId = `${topic.id}-heading`;

        card.id = topic.id;
        card.setAttribute("aria-labelledby", headingId);

        const heading = make("div", "sg-topic-heading");

        const number = make(
          "span",
          "sg-number",
          formatNumber(topicIndex + 1)
        );

        number.setAttribute("aria-hidden", "true");

        const title = make(
          "h2",
          "",
          translate(topic.title)
        );

        title.id = headingId;

        heading.append(number, title);

        const description = make(
          "p",
          "sg-description",
          translate(topic.description)
        );

        const primary = make("div", "sg-primary");

        topic.questions.slice(0, 3)
          .forEach((item, index) => {
            primary.append(
              createQuestion(topic, item, index)
            );
          });

        const more = make("details", "sg-more");
        const moreKey = `more:${topic.id}`;

        more.dataset.guideKey = moreKey;
        more.dataset.more = topic.id;
        more.dataset.topicId = topic.id;
        more.dataset.kind = "more";

        more.open = openStates.has(moreKey);

        const count = formatNumber(
          topic.questions.length - 3
        );

        const moreLabel = language === "my"
          ? `အခြားမေးခွန်းများ (${count})`
          : `Other common questions (${count})`;

        const moreSummary = make(
          "summary",
          "",
          moreLabel
        );

        const extra = make("div", "sg-extra");

        topic.questions.slice(3)
          .forEach((item, index) => {
            extra.append(
              createQuestion(topic, item, index + 3)
            );
          });

        more.append(moreSummary, extra);

        card.append(
          heading,
          description,
          primary,
          more
        );

        fragment.append(card);
      });

      root.replaceChildren(fragment);

      if (focusKey) {
        const replacement = Array.from(
          root.querySelectorAll(
            "details[data-guide-key]"
          )
        ).find(
          details => details.dataset.guideKey === focusKey
        );

        replacement?.querySelector(":scope > summary")
          ?.focus({ preventScroll: true });
      }

      scheduleNextClose();
      window.MediSafeLanguage?.ready(language);
    }

    function changeLanguage(nextLanguage) {
      if (!validLanguage(nextLanguage)) return;

      if (nextLanguage === language) return;

      language = nextLanguage;

      try {
        localStorage.setItem(LANGUAGE_KEY, language);
      } catch {
        // Language switching works for the current page.
      }

      render();
    }

    /*
     * Native summary clicks also cover keyboard activation.
     * We manage the open state explicitly to keep timers
     * and language changes consistent.
     */
    root.addEventListener("click", event => {
      if (!(event.target instanceof Element)) return;

      const summary = event.target.closest("summary");

      if (!summary || !root.contains(summary)) return;

      const details = summary.parentElement;

      if (!(details instanceof HTMLDetailsElement)) return;

      const key = details.dataset.guideKey;
      const topicId = details.dataset.topicId;
      const kind = details.dataset.kind;

      if (!key || !topicId || !kind) return;

      event.preventDefault();

      removeExpiredStates();

      const wasOpen = openStates.has(key);
      const oldTop = summary.getBoundingClientRect().top;

      if (wasOpen) {
        closeKey(key);
      } else {
        /*
         * A different topic returns to its original,
         * collapsed state.
         */
        resetOtherTopics(topicId);

        openKey(key, topicId, kind);

        /*
         * Opening an extra question renews its parent's
         * three-minute timer. The question also gets its
         * own three-minute timer.
         */
        if (
          kind === "question" &&
          details.dataset.extraQuestion === "true"
        ) {
          openKey(
            `more:${topicId}`,
            topicId,
            "more"
          );
        }
      }

      applyOpenStates();

      /*
       * Preserve the clicked summary's screen position
       * when a topic above it has collapsed.
       */
      const newTop = summary.getBoundingClientRect().top;
      const adjustment = newTop - oldTop;

      if (Math.abs(adjustment) > 1) {
        window.scrollBy({
          top: adjustment,
          left: 0,
          behavior: "instant"
        });
      }

      scheduleNextClose();
    });

    document.addEventListener("click", event => {
      if (!(event.target instanceof Element)) return;

      const button = event.target.closest(
        "button[data-language]"
      );

      if (!button) return;

      changeLanguage(button.dataset.language);
    });

    window.addEventListener("storage", event => {
      if (
        event.key === LANGUAGE_KEY &&
        validLanguage(event.newValue)
      ) {
        changeLanguage(event.newValue);
      }
    });

    /*
     * Background tabs can delay timers.
     * Recheck deadlines when the page becomes visible.
     */
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) return;

      removeExpiredStates();
      applyOpenStates();
      scheduleNextClose();
    });

    window.addEventListener("pageshow", () => {
      removeExpiredStates();
      applyOpenStates();
      scheduleNextClose();
    });

    render();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, {
      once: true
    });
  } else {
    init();
  }
})();
(() => {
  "use strict";

  function initQuestionScrolling() {
    const root = document.getElementById("guide-topics");

    if (!root || root.dataset.questionScrolling === "true") {
      return;
    }

    root.dataset.questionScrolling = "true";

    let frameId = null;

    function updateListHeights() {
      root.querySelectorAll(".sg-more[open]").forEach(more => {
        const list = more.querySelector(".sg-extra");

        if (!list) return;

        const questions = Array.from(list.children).filter(
          element => element.matches("details.sg-question")
        );

        const firstFive = questions.slice(0, 5);

        if (!firstFive.length) return;

        const listStyle = getComputedStyle(list);

        const gap = parseFloat(listStyle.rowGap) || 0;

        let height =
          (parseFloat(listStyle.paddingTop) || 0) +
          (parseFloat(listStyle.paddingBottom) || 0);

        firstFive.forEach(question => {
          const summary = question.querySelector(
            ":scope > summary"
          );

          if (!summary) return;

          const questionStyle = getComputedStyle(question);

          height +=
            summary.getBoundingClientRect().height +
            (parseFloat(questionStyle.borderTopWidth) || 0) +
            (parseFloat(questionStyle.borderBottomWidth) || 0);
        });

        height += gap * Math.max(0, firstFive.length - 1);

        list.style.maxHeight = `${Math.ceil(height)}px`;

        list.tabIndex = 0;

        list.setAttribute(
          "aria-label",
          document.documentElement.lang.startsWith("my")
            ? "အခြားမေးခွန်းများ — အောက်သို့ရွှေ့ဖတ်ပါ"
            : "Other questions — scroll to read more"
        );
      });
    }

    function requestUpdate() {
      cancelAnimationFrame(frameId);

      frameId = requestAnimationFrame(updateListHeights);
    }

    root.addEventListener("toggle", event => {
      const details = event.target;

      if (!(details instanceof HTMLDetailsElement)) return;

      if (details.matches(".sg-more")) {
        const list = details.querySelector(".sg-extra");

        // Start from the first question when reopened.
        if (details.open && list) {
          list.scrollTop = 0;
        }
      }

      requestUpdate();
    }, true);

    // Recalculate after a language change redraws the guide.
    const observer = new MutationObserver(requestUpdate);

    observer.observe(root, {
      childList: true
    });

    window.addEventListener("resize", requestUpdate);

    if (document.fonts) {
      document.fonts.ready.then(requestUpdate);
    }

    requestUpdate();
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      initQuestionScrolling,
      { once: true }
    );
  } else {
    initQuestionScrolling();
  }
})();
(() => {
  "use strict";

  function init() {
    const root = document.getElementById("guide-topics");

    if (!root || root.dataset.guideTools === "true") {
      return;
    }

    root.dataset.guideTools = "true";

    /*
     * Additional styles are included here.
     * No additional CSS file is required.
     */
    const style = document.createElement("style");

    style.textContent = `
      .sgt-search {
        margin: 24px 0;
        padding: 22px;
        border: 1px solid #d7e7dd;
        border-radius: 18px;
        background: #ffffff;
      }

      .sgt-label {
        display: block;
        margin-bottom: 10px;
        color: #104b3c;
        font-size: 19px;
        font-weight: 700;
      }

      .sgt-row {
        display: flex;
        align-items: center;
        gap: 10px;
      }

      .sgt-input {
        width: 100%;
        min-width: 0;
        min-height: 50px;
        padding: 12px 14px;
        border: 1px solid #bcd8c8;
        border-radius: 11px;
        background: #ffffff;
        color: #20372f;
        font: inherit;
      }

      .sgt-button {
        min-height: 44px;
        padding: 9px 14px;
        border: 1px solid #bad7c7;
        border-radius: 10px;
        background: #edf7f1;
        color: #104b3c;
        font: inherit;
        font-size: 15px;
        cursor: pointer;
      }

      .sgt-button:hover {
        background: #dff0e6;
      }

      .sgt-button:focus-visible,
      .sgt-input:focus-visible {
        outline: 3px solid #6ccca5;
        outline-offset: 3px;
      }

      .sgt-help,
      .sgt-count,
      .sgt-status {
        margin: 10px 0 0;
        color: #60766a;
        font-size: 14px;
        line-height: 1.8;
      }

      .sgt-results {
        display: grid;
        gap: 8px;
        max-height: 350px;
        overflow-y: auto;
        overscroll-behavior: contain;
        margin-top: 12px;
        padding: 2px 6px 2px 2px;
        scrollbar-width: thin;
        scrollbar-color: #8abca5 #eef6f1;
      }

      .sgt-result {
        width: 100%;
        text-align: left;
        background: #f7fbf8;
      }

      .sgt-result small {
        display: block;
        margin-top: 4px;
        color: #60766a;
        font-weight: 400;
      }

      .sgt-empty {
        padding: 16px;
        border: 1px solid #d7e7dd;
        border-radius: 12px;
        background: #edf7f1;
        line-height: 1.9;
      }

      .sgt-answer-tools {
        margin-top: 18px;
        padding-top: 14px;
        border-top: 1px solid #d7e7dd;
      }

      .sgt-related-title {
        margin: 16px 0 8px;
        color: #104b3c;
        font-size: 15px;
        font-weight: 700;
      }

      .sgt-related {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }

      .sgt-related .sgt-button {
        text-align: left;
        font-size: 14px;
      }

      .sgt-audio[aria-pressed="true"] {
        border-color: #146c54;
        background: #146c54;
        color: #ffffff;
      }

      .sgt-search [hidden] {
        display: none !important;
      }

      @media (max-width: 600px) {
        .sgt-search {
          padding: 17px;
        }

        .sgt-row {
          align-items: stretch;
        }

        .sgt-button {
          padding: 9px 11px;
        }

        .sgt-related {
          display: grid;
        }
      }
    `;

    document.head.append(style);

    /*
     * Search panel.
     */
    const panel = document.createElement("section");

    panel.className = "sgt-search";

    panel.innerHTML = `
      <label class="sgt-label" for="sgt-query"></label>

      <div class="sgt-row">
        <input
          id="sgt-query"
          class="sgt-input"
          type="search"
          autocomplete="off"
          enterkeyhint="search"
          aria-controls="sgt-results"
          aria-describedby="sgt-help"
        >

        <button
          class="sgt-button sgt-clear"
          type="button"
          hidden
        ></button>
      </div>

      <p class="sgt-help" id="sgt-help"></p>

      <p
        class="sgt-count"
        role="status"
        aria-live="polite"
      ></p>

      <div
        class="sgt-results"
        id="sgt-results"
        hidden
      ></div>

      <p
        class="sgt-status"
        role="status"
        aria-live="polite"
      ></p>
    `;

    root.before(panel);

    const input = panel.querySelector("input");
    const clearButton = panel.querySelector(".sgt-clear");
    const results = panel.querySelector(".sgt-results");
    const count = panel.querySelector(".sgt-count");
    const status = panel.querySelector(".sgt-status");

    const synth = "speechSynthesis" in window
      ? window.speechSynthesis
      : null;

    const speechSupported =
      !!synth &&
      "SpeechSynthesisUtterance" in window;

    let records = [];
    let session = null;
    let speechVersion = 0;
    let inputTimer;

    /*
     * Common English / Myanmar keyword equivalents.
     * These support cross-language keyword searching.
     */
    const aliases = [
      ["strength", "ဆေးအား", "ပါဝင်ပမာဏ"],

      ["dose", "dosage", "သောက်ပမာဏ", "ပမာဏ"],

      [
        "expiry",
        "expired",
        "exp",
        "သက်တမ်း",
        "ကုန်ဆုံးရက်",
        "ရက်ကျော်"
      ],

      ["storage", "store", "သိမ်းဆည်း", "သိမ်းနည်း"],

      [
        "ingredient",
        "ingredients",
        "ပါဝင်ပစ္စည်း",
        "ပါဝင်ဆေးပစ္စည်း"
      ],

      ["child", "children", "ကလေး"],

      [
        "pregnancy",
        "pregnant",
        "breastfeeding",
        "ကိုယ်ဝန်",
        "နို့တိုက်"
      ],

      ["liquid", "ဆေးရည်"],

      ["missed", "forgot", "မေ့သောက်", "မေ့သွား"],

      ["allergy", "allergic", "reaction", "ဆေးမတည့်"],

      ["refrigerator", "fridge", "ရေခဲသေတ္တာ"],

      ["scan", "ocr", "စကင်", "ပုံဖတ်"],

      ["reminder", "notification", "သတိပေး"],

      ["split", "splitting", "ဆေးပြားခွဲ"],

      ["crush", "crushing", "ကြိတ်"],

      ["swallow", "swallowing", "မျိုချ"],

      ["dispose", "disposal", "စွန့်ပစ်"]
    ];

    /*
     * Related questions are connected by fixed topic groups.
     * These IDs match the 50-question guide.
     */
    const groups = [
      ["L01", "L02", "L04", "L05", "L06", "S01"],

      ["L03", "L07", "L13", "L14", "L15", "S02"],

      [
        "L08",
        "L09",
        "L10",
        "L11",
        "L12",
        "S13",
        "S14"
      ],

      ["L16", "S10", "S15", "S16", "S17"],

      ["L17", "S01", "S03", "S17"],

      [
        "S02",
        "S03",
        "S04",
        "S05",
        "S06",
        "S11",
        "S12"
      ],

      ["S07", "S08", "S09"],

      ["E01", "E02", "E03", "E04", "E14", "E16"],

      [
        "E05",
        "E06",
        "E07",
        "E08",
        "E09",
        "E10",
        "E15"
      ],

      ["E08", "E11", "E12"],

      ["S12", "E03", "E13", "E16"]
    ];

    function isMyanmar() {
      return document.documentElement.lang.startsWith("my");
    }

    function text(english, myanmar) {
      return isMyanmar() ? myanmar : english;
    }

    function normalize(value) {
      return value
        .normalize("NFKC")
        .toLowerCase()
        .replace(/[\u200B-\u200D\uFEFF]/g, "")
        .replace(/\s+/g, " ")
        .trim();
    }

    function make(tag, className, value) {
      const element = document.createElement(tag);

      element.className = className;

      if (value !== undefined) {
        element.textContent = value;
      }

      return element;
    }

    function button(label, className = "") {
      const element = make(
        "button",
        `sgt-button ${className}`,
        label
      );

      element.type = "button";

      return element;
    }

    function listenLabel() {
  return text(
    "Listen",
    "နားထောင်မည်"
  );
}
    /*
     * Audio controls.
     */
function stopSpeech() {
  speechVersion++;
  const previous = session;
  session = null;

  if (previous?.audio) {
    previous.audio.pause();
    previous.audio.removeAttribute("src");
    previous.audio.load();
  }

  if (previous && synth) synth.cancel();

  if (previous?.button.isConnected) {
    previous.button.textContent = listenLabel();
    previous.button.setAttribute("aria-pressed", "false");
  }
}


    function getVoice() {
      if (!speechSupported) return null;

      return synth.getVoices().find(voice => {
        const language = voice.lang
          .toLowerCase()
          .replace(/_/g, "-");

        if (isMyanmar()) {
          return (
            language === "my" ||
            language.startsWith("my-")
          );
        }

        return (
          language === "en" ||
          language.startsWith("en-")
        );
      }) || null;
    }

let safetyAudioIndexPromise = null;

function loadSafetyAudioIndex() {
  if (!safetyAudioIndexPromise) {
    const url = new URL("./audio/safety-guide/audio-index.json", location.href);
    safetyAudioIndexPromise = fetch(url, { cache: "no-cache" })
      .then(async response => {
        if (!response.ok) throw new Error("Audio index unavailable");
        const index = await response.json();
        if (index.version !== 1 || !index.tracks) {
          throw new Error("Invalid audio index");
        }
        return { index, url };
      })
      .catch(error => {
        safetyAudioIndexPromise = null;
        throw error;
      });
  }
  return safetyAudioIndexPromise;
}

// Preload metadata only; MP3 files load when the user presses Listen.
loadSafetyAudioIndex().catch(() => {});

async function readAnswer(record, readButton) {
  if (session?.id === record.id) {
    stopSpeech();
    status.textContent = text("Audio stopped.", "အသံဖတ်ခြင်း ရပ်ထားပါသည်။");
    return;
  }

  stopSpeech();
  const version = speechVersion;
  const language = isMyanmar() ? "my" : "en";
  session = { id: record.id, button: readButton, audio: null };
  readButton.textContent = text("Stop audio", "အသံရပ်မည်");
  readButton.setAttribute("aria-pressed", "true");
  status.textContent = text("Loading audio…", "အသံဖိုင် ဖွင့်နေပါသည်…");

  try {
    const { index, url } = await loadSafetyAudioIndex();
    if (version !== speechVersion || !session) return;

    const track = index.tracks[`${record.id}:${language}`];
    const currentText = `${record.title}\n\n${record.answer}`
      .replace(/\s+/gu, " ").trim();
    const expectedVoice = language === "my"
      ? "my-MM-NilarNeural" : "en-US-JennyNeural";

    if (
      !track || !track.file || track.text !== currentText ||
      track.voice !== expectedVoice || track.rate !== "-10%"
    ) {
      throw new Error("Audio missing or outdated");
    }

    const audio = new Audio(new URL(track.file, url).href);
    session.audio = audio;

    audio.addEventListener("ended", () => {
      if (version !== speechVersion) return;
      stopSpeech();
      status.textContent = text("Reading finished.", "အသံဖတ်ပြီးပါပြီ။");
    }, { once: true });

    audio.addEventListener("error", () => {
      if (version !== speechVersion) return;
      stopSpeech();
      status.textContent = text(
        "The MP3 could not be loaded. Check that the generated audio folder was uploaded.",
        "MP3 ဖိုင်ကို ဖွင့်၍မရပါ။ ထုတ်ထားသော audio folder ကို website နှင့်အတူ ထည့်ထားကြောင်း စစ်ပါ။"
      );
    }, { once: true });

    await audio.play();
    if (version !== speechVersion) return;
    status.textContent = text("Playing the selected answer.", "ရွေးထားသောအဖြေကို အသံဖတ်နေပါသည်။");
  } catch (error) {
    if (version !== speechVersion) return;
    stopSpeech();
    status.textContent = error.name === "NotAllowedError"
      ? text("Press Listen again to start playback.", "နားထောင်မည်ကို ပြန်နှိပ်ပါ။")
      : text(
        "Audio is missing or does not match this answer. Generate the safety-guide audio again.",
        "အသံဖိုင်မရှိသေးပါ သို့မဟုတ် လက်ရှိအဖြေနှင့် မကိုက်ညီပါ။ Safety Guide အသံဖိုင်များကို ပြန်ထုတ်ပါ။"
      );
  }
}

    /*
     * Find three related questions.
     */
    function relatedTo(record) {
      return records
        .filter(item => item.id !== record.id)
        .map(item => {
          const sharedGroups = groups.filter(group => {
            return (
              group.includes(record.id) &&
              group.includes(item.id)
            );
          }).length;

          const sameTopic =
            item.topicId === record.topicId ? 1 : 0;

          return {
            item,
            score: sharedGroups * 10 + sameTopic
          };
        })
        .filter(result => result.score > 0)
        .sort((a, b) => {
          return (
            b.score - a.score ||
            a.item.order - b.item.order
          );
        })
        .slice(0, 3)
        .map(result => result.item);
    }

    /*
     * Read questions from the existing rendered guide.
     * The original 50-question dataset stays unchanged.
     */
    function rebuild() {
      stopSpeech();

      status.textContent = "";

      records = Array.from(
        root.querySelectorAll("details.sg-question")
      ).map((details, order) => {
        const summary = details.querySelector(
          ":scope > summary"
        );

        const answerBox = details.querySelector(
          ":scope > .sg-answer"
        );

        const topic = details.closest(".sg-topic");

        const answer = Array.from(
          answerBox.querySelectorAll(":scope > p")
        )
          .map(paragraph => paragraph.textContent.trim())
          .join("\n\n");

        return {
          id: details.dataset.qid || String(order),
          details,
          summary,
          answerBox,
          order,

          title: summary.textContent.trim(),

          answer,

          topicId: topic.id,

          topicTitle: topic
            .querySelector("h2")
            .textContent
            .trim(),

          haystack: normalize(
            `${summary.textContent} ${answer}`
          )
        };
      });

      /*
       * Add audio and related questions under each answer.
       */
      records.forEach(record => {
        record.answerBox
          .querySelector(".sgt-answer-tools")
          ?.remove();

        const tools = make(
          "div",
          "sgt-answer-tools"
        );

        const audio = button(
          listenLabel(),
          "sgt-audio"
        );

        audio.dataset.sgtRead = record.id;

        audio.setAttribute(
          "aria-pressed",
          "false"
        );

        tools.append(audio);

        tools.append(
          make(
            "h3",
            "sgt-related-title",
            text(
              "Related questions",
              "ဆက်စပ်မေးခွန်းများ"
            )
          )
        );

        const related = make(
          "div",
          "sgt-related"
        );

        relatedTo(record).forEach(item => {
          const link = button(item.title);

          link.dataset.sgtOpen = item.id;

          related.append(link);
        });

        tools.append(related);

        record.answerBox.append(tools);
      });

      /*
       * Translate the search panel.
       */
      panel.querySelector("label").textContent = text(
        "Search the questions",
        "မေးခွန်းရှာရန်"
      );

      input.placeholder = text(
        "Try: expiry, dose, children…",
        "ဥပမာ — သက်တမ်း၊ ပမာဏ၊ ကလေး…"
      );

      clearButton.textContent = text(
        "Clear",
        "ရှင်းမည်"
      );

      panel.querySelector(".sgt-help").textContent = text(
        "Search the existing questions and answers. Audio uses the same Jenny and Nilar recordings as Find Medicine.",

        "ရှိပြီးသား မေးခွန်းနှင့်အဖြေများထဲတွင် ရှာပေးပါသည်။ အသံသည် Find Medicine နှင့် တူညီသော Jenny နှင့် Nilar အသံဖိုင်များကို အသုံးပြုပါသည်။"
      );

      search();
    }

    /*
     * Search matching.
     */
    function termMatches(record, term) {
      if (record.haystack.includes(term)) {
        return true;
      }

      return aliases.some(group => {
        const queryMatchesGroup = group.some(
          word => normalize(word) === term
        );

        const recordMatchesGroup = group.some(
          word => record.haystack.includes(normalize(word))
        );

        return (
          queryMatchesGroup &&
          recordMatchesGroup
        );
      });
    }

    function search() {
      const query = normalize(input.value);

      results.replaceChildren();

      results.hidden = !query;
      clearButton.hidden = !input.value;

      if (!query) {
        count.textContent = "";
        return;
      }

      const terms = query
        .split(" ")
        .filter(Boolean);

      const found = records
        .filter(record => {
          return terms.every(
            term => termMatches(record, term)
          );
        })
        .sort((a, b) => {
          const aTitleMatch = Number(
            normalize(a.title).includes(query)
          );

          const bTitleMatch = Number(
            normalize(b.title).includes(query)
          );

          return (
            bTitleMatch - aTitleMatch ||
            a.order - b.order
          );
        });

      const formattedCount = new Intl.NumberFormat(
        isMyanmar() ? "my-MM" : "en-US"
      ).format(found.length);

      count.textContent = text(
        `${formattedCount} matching questions`,
        `ကိုက်ညီသော မေးခွန်း ${formattedCount} ခု တွေ့ပါသည်။`
      );

      /*
       * No matching question.
       */
      if (!found.length) {
        results.append(
          make(
            "div",
            "sgt-empty",
            text(
              "No matching question was found. Try a shorter keyword. If your question is still unanswered, bring the medicine package and your medicine list to a pharmacist. This guide cannot decide a personal treatment or dose.",

              "ကိုက်ညီသောမေးခွန်း မတွေ့ပါ။ စကားလုံးတိုဖြင့် ပြန်ရှာပါ။ မေးလိုသည့်အချက် မပါသေးလျှင် မူရင်းဆေးဘူးနှင့် လက်ရှိဆေးစာရင်းကို ယူပြီး ဆေးဝါးပညာရှင်အား မေးပါ။ ဤလမ်းညွှန်က တစ်ဦးချင်းကုသမှု သို့မဟုတ် သောက်ပမာဏကို မဆုံးဖြတ်ပေးပါ။"
            )
          )
        );

        return;
      }

      /*
       * Matching results.
       */
      found.forEach(record => {
        const result = button(
          record.title,
          "sgt-result"
        );

        result.dataset.sgtOpen = record.id;

        result.append(
          make(
            "small",
            "",
            record.topicTitle
          )
        );

        results.append(result);
      });

      results.scrollTop = 0;
    }

    /*
     * Open the original question using the existing
     * guide's summary click handlers.
     *
     * This preserves topic reset and auto-close timers.
     */
    function openQuestion(id) {
      const record = records.find(
        item => item.id === id
      );

      if (!record) return;

      stopSpeech();

      const more = record.details.parentElement.closest(
        "details.sg-more"
      );

      if (more && !more.open) {
        more.querySelector(":scope > summary").click();
      }

      if (!record.details.open) {
        record.summary.click();
      }

      requestAnimationFrame(() => {
        const header = document.querySelector(
          ".site-header"
        );

        const offset =
          (header?.getBoundingClientRect().height || 0) +
          18;

        record.summary.style.scrollMarginTop =
          `${offset}px`;

        record.summary.scrollIntoView({
          block: "start",
          behavior: "instant"
        });

        record.summary.focus({
          preventScroll: true
        });
      });
    }

    /*
     * Search input events.
     */
    input.addEventListener("input", event => {
      clearTimeout(inputTimer);

      if (!event.isComposing) {
        inputTimer = setTimeout(search, 150);
      }
    });

    input.addEventListener(
      "compositionend",
      search
    );

    clearButton.addEventListener("click", () => {
      clearTimeout(inputTimer);

      input.value = "";

      search();

      input.focus();
    });

    /*
     * Search result and related-question navigation.
     */
    function handleOpen(event) {
      if (!(event.target instanceof Element)) {
        return;
      }

      const target = event.target.closest(
        "button[data-sgt-open]"
      );

      if (target) {
        openQuestion(target.dataset.sgtOpen);
      }
    }

    panel.addEventListener(
      "click",
      handleOpen
    );

    root.addEventListener("click", event => {
      handleOpen(event);

      if (!(event.target instanceof Element)) {
        return;
      }

      const target = event.target.closest(
        "button[data-sgt-read]"
      );

      if (!target) return;

      const record = records.find(
        item => item.id === target.dataset.sgtRead
      );

      if (record) {
        readAnswer(record, target);
      }
    });

    /*
     * Stop audio when its answer or parent list closes.
     * This also handles the three-minute auto-close.
     */
    root.addEventListener("toggle", () => {
      if (!session) return;

      const record = records.find(
        item => item.id === session.id
      );

      const more = record?.details.parentElement.closest(
        "details.sg-more"
      );

      if (
        !record ||
        !record.details.open ||
        (more && !more.open)
      ) {
        stopSpeech();

        status.textContent = text(
          "Audio stopped because the answer closed.",
          "အဖြေပိတ်သွားသောကြောင့် အသံဖတ်ခြင်း ရပ်ထားပါသည်။"
        );
      }
    }, true);

    /*
     * Rebuild after the original guide changes language.
     * Only direct root changes are observed to avoid loops.
     */
    const observer = new MutationObserver(rebuild);

    observer.observe(root, {
      childList: true
    });

    if (speechSupported) {
      synth.addEventListener("voiceschanged", () => {
        synth.getVoices();
      });
    }

    window.addEventListener(
      "pagehide",
      stopSpeech
    );

    rebuild();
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
(() => {
  "use strict";

  function initAudioLayout() {
    const root = document.getElementById("guide-topics");

    if (!root || root.dataset.questionAudioReady === "true") {
      return;
    }

    root.dataset.questionAudioReady = "true";

    function updateSizes() {
      root.querySelectorAll(".sg-question").forEach(question => {
        const summary = question.querySelector(
          ":scope > summary"
        );

        const audio = question.querySelector(
          ":scope > .sg-audio-toolbar .sgt-audio"
        );

        if (!summary || !audio) return;

        const buttonWidth = Math.ceil(
          audio.getBoundingClientRect().width
        );

        const reservedSpace = `${buttonWidth + 34}px`;

        if (
          question.style.getPropertyValue("--sg-audio-space")
          !== reservedSpace
        ) {
          question.style.setProperty(
            "--sg-audio-space",
            reservedSpace
          );
        }

        const center = `${
          summary.getBoundingClientRect().height / 2
        }px`;

        if (
          question.style.getPropertyValue("--sg-audio-center")
          !== center
        ) {
          question.style.setProperty(
            "--sg-audio-center",
            center
          );
        }
      });
    }

    const resizeObserver = "ResizeObserver" in window
      ? new ResizeObserver(updateSizes)
      : null;

    function updateAudioLayout() {
      resizeObserver?.disconnect();

      root.querySelectorAll(".sg-question").forEach(question => {
        const summary = question.querySelector(
          ":scope > summary"
        );

        const audioButton = question.querySelector(
          ".sgt-audio"
        );

        if (!summary || !audioButton) return;

        let toolbar = question.querySelector(
          ":scope > .sg-audio-toolbar"
        );

        if (!toolbar) {
          toolbar = document.createElement("div");
          toolbar.className = "sg-audio-toolbar";
        }

        // Move the existing audio button beside the summary.
        // Keep it outside <summary> to avoid nested controls.
        if (toolbar.firstElementChild !== audioButton) {
          toolbar.replaceChildren(audioButton);
        }

        if (toolbar.parentElement !== question) {
          summary.after(toolbar);
        }

        resizeObserver?.observe(summary);
        resizeObserver?.observe(audioButton);
      });

      updateSizes();
    }

    /*
     * Clicking Listen also opens the question.
     * The existing audio player handles playback.
     */
    root.addEventListener("click", event => {
      if (!(event.target instanceof Element)) return;

      const button = event.target.closest(".sgt-audio");

      if (!button) return;

      const question = button.closest(".sg-question");

      if (question && !question.open) {
        question.querySelector(":scope > summary")?.click();
      }
    }, true);

    const observer = new MutationObserver(() => {
      queueMicrotask(updateAudioLayout);
    });

    observer.observe(root, {
      childList: true
    });

    window.addEventListener("resize", updateSizes);

    updateAudioLayout();
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      initAudioLayout,
      { once: true }
    );
  } else {
    initAudioLayout();
  }
})();