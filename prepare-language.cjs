"use strict";

const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const frontend = path.join(process.cwd(), "frontend");

const read = name =>
  fs.readFileSync(path.join(frontend, name), "utf8");

function escapeHtml(value) {
  const replacements = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  };

  return String(value).replace(
    /[&<>"']/g,
    character => replacements[character]
  );
}

// Read a translation object without running the page application.
function literal(filename, name) {
  const source = read(filename);

  const match = new RegExp(
    "\\bconst\\s+" + name + "\\s*=\\s*\\{"
  ).exec(source);

  if (!match) {
    throw new Error(
      `Translation object missing: ${filename}: ${name}`
    );
  }

  const start = source.indexOf("{", match.index);

  for (
    let end = source.indexOf("}", start);
    end !== -1;
    end = source.indexOf("}", end + 1)
  ) {
    let script;

    try {
      script = new vm.Script(
        "(" + source.slice(start, end + 1) + ")"
      );
    } catch (error) {
      if (error.name === "SyntaxError") continue;
      throw error;
    }

    return script.runInNewContext(
      {},
      { timeout: 1000 }
    );
  }

  throw new Error(
    `Cannot read translation object: ${filename}`
  );
}

function bilingual(en, my) {
  return (
    `<span data-ms-copy="en" lang="en">` +
    escapeHtml(en) +
    `</span>` +
    `<span data-ms-copy="my" lang="my">` +
    escapeHtml(my) +
    `</span>`
  );
}

function pair(map, key, pairs = false) {
  const values = pairs
    ? map[key]
    : [map.en?.[key], map.my?.[key]];

  if (
    Array.isArray(values) &&
    values.length === 2 &&
    values.every(value => typeof value === "string")
  ) {
    return values;
  }

  return null;
}

// This small function is inserted directly into each HTML head.
function earlyLanguage() {
  const root = document.documentElement;

  let language = root.lang.startsWith("my")
    ? "my"
    : "en";

  try {
    const saved =
      localStorage.getItem("medisafe-language");

    if (saved === "en" || saved === "my") {
      language = saved;
    } else {
      localStorage.setItem(
        "medisafe-language",
        language
      );
    }
  } catch {
    // Continue without storage.
  }

  root.lang = language;
  root.classList.remove("ms-language-pending");

  window.MediSafeLanguage = {
    initial: language,

    // Compatibility with existing page scripts.
    ready() {}
  };
}

const earlyBlock = `
<!-- ms-static-language:start -->
<script>(${earlyLanguage.toString()})();</script>
<style>
  [data-ms-copy] {
    display: none !important;
  }

  html[lang^="en"] [data-ms-copy="en"],
  html[lang^="my"] [data-ms-copy="my"] {
    display: inline !important;
  }
</style>
<!-- ms-static-language:end -->
`;

const footer = literal(
  "footer.js",
  "translations"
);

const guide = literal(
  "safety-guide.js",
  "words"
);

const navigation = {
  "find-medicine.html": [
    "Find Medicine",
    "ဆေးရှာရန်"
  ],
  "my-medicines.html": [
    "My Medicine",
    "ကိုယ်ပိုင်ဆေးစာရင်း"
  ],
  "news.html": [
    "News",
    "သတင်းများ"
  ],
  "online-shop.html": [
    "Online Shop",
    "အွန်လိုင်းဆေးဆိုင်များ"
  ],
  "safety-guide.html": guide.nav,
  "about-help.html": [
    "About & Help",
    "အကြောင်းအရာနှင့် အကူအညီ"
  ]
};

const pages = [
  ["find-medicine", "translations", "data-i18n"],
  ["my-medicines", "translations", "data-i18n"],
  ["news", "TEXT", "data-i18n"],
  ["online-shop", "translations", "data-i18n"],
  ["safety-guide", "words", "data-guide-text"],
  ["about-help", "copy", "data-about"],
  ["login", "TEXT", "data-i18n"]
];

// Prepare and validate all pages before writing any changes.
const plans = pages.map(
  ([name, variable, attribute]) => {
    const filename = name + ".html";
    const original = read(filename);
    const text = literal(name + ".js", variable);

    let html = original;

    // Remove a previous generated block when running again.
    html = html.replace(
      /<!-- ms-static-language:start -->[\s\S]*?<!-- ms-static-language:end -->\s*/g,
      ""
    );

    // Remove the external language initializer.
    html = html.replace(
      /<script\b[^>]*\bsrc=["']\.\/language-init\.js(?:\?[^"']*)?["'][^>]*>\s*<\/script>\s*/gi,
      ""
    );

    // Remove the old inline full-page loading script.
    html = html.replace(
      /<script\b([^>]*)>([\s\S]*?)<\/script>/gi,
      (whole, attributes, code) => {
        if (
          !/\bsrc\s*=/i.test(attributes) &&
          code.includes("ms-language-pending")
        ) {
          return "";
        }

        return whole;
      }
    );

    // Remove old loading CSS while preserving other CSS.
    html = html.replace(
      /<style\b([^>]*)>([\s\S]*?)<\/style>/gi,
      (whole, attributes, css) => {
        if (!css.includes("ms-language-pending")) {
          return whole;
        }

        const cleaned = css.replace(
          /[^{}]*ms-language-pending[^{}]*\{[^{}]*\}/g,
          ""
        );

        return cleaned.trim()
          ? `<style${attributes}>${cleaned}</style>`
          : "";
      }
    );

    if (html.includes("ms-language-pending")) {
      throw new Error(
        `Old loading code remains: ${filename}`
      );
    }

    let translated = 0;

    const pattern =
      /<([a-z][\w:-]*)\b([^>]*\b(data-i18n|data-guide-text|data-about|data-footer-i18n)\s*=\s*["']([^"']+)["'][^>]*)>([\s\S]*?)<\/\1\s*>/gi;

    html = html.replace(
      pattern,
      (whole, tag, attributes, marker, key) => {
        if (
          ["option", "script", "style", "textarea"]
            .includes(tag.toLowerCase())
        ) {
          return whole;
        }

        // Keep the previously removed review paragraph empty.
        if (key === "reviewNote") {
          return `<${tag}${attributes}></${tag}>`;
        }

        let values = null;

        if (marker === "data-footer-i18n") {
          values = pair(footer, key);
        } else if (marker === "data-guide-text") {
          values = pair(guide, key, true);
        } else if (marker === attribute) {
          values = pair(text, key);
        }

        if (!values) return whole;

        translated++;

        return (
          `<${tag}${attributes}>` +
          bilingual(...values) +
          `</${tag}>`
        );
      }
    );

    // Prepare bilingual header navigation labels.
    html = html.replace(
      /<a\b([^>]*\bhref=["']([^"']+)["'][^>]*)>([\s\S]*?)<\/a\s*>/gi,
      (whole, attributes, href, content) => {
        const file = href
          .split(/[?#]/)[0]
          .split("/")
          .pop();

        const values = navigation[file];

        if (
          !values ||
          !/\btop-nav-link\b/.test(attributes)
        ) {
          return whole;
        }

        const label = content.indexOf("<span");

        if (label === -1) {
          throw new Error(
            `Navigation label missing: ${filename}: ${file}`
          );
        }

        return (
          `<a${attributes}>` +
          content.slice(0, label) +
          `<span>${bilingual(...values)}</span>` +
          `</a>`
        );
      }
    );

    // Prepare the sign-in label without changing its icon.
    html = html.replace(
      /(<a\b[^>]*class=["'][^"']*\bheader-signin\b[^"']*["'][^>]*>)([\s\S]*?)(<\/a>)/gi,
      (whole, opening, content, closing) => {
        const label = content.indexOf("<span");

        if (label === -1) return whole;

        return (
          opening +
          content.slice(0, label) +
          "<span>" +
          bilingual("Sign in", "အကောင့်ဝင်ရန်") +
          "</span>" +
          closing
        );
      }
    );

    html = html.replace(
      /(<meta\b[^>]*charset=["']UTF-8["'][^>]*>)/i,
      "$1\n" + earlyBlock
    );

    if (
      !html.includes("ms-static-language:start") ||
      translated === 0
    ) {
      throw new Error(
        `No translated HTML prepared: ${filename}`
      );
    }

    const documentCount =
      (html.match(/<!doctype\s+html/gi) || []).length;

    const headCount =
      (html.match(/<head\s*>/gi) || []).length;

    if (documentCount !== 1 || headCount !== 1) {
      throw new Error(
        `Invalid HTML structure: ${filename}`
      );
    }

    return {
      filename,
      original,
      html,
      translated
    };
  }
);

const stamp = new Date()
  .toISOString()
  .replace(/[:.]/g, "-");

// Back up all originals before applying changes.
for (const plan of plans) {
  fs.writeFileSync(
    path.join(
      frontend,
      plan.filename + ".backup-" + stamp
    ),
    plan.original,
    "utf8"
  );
}

for (const plan of plans) {
  fs.writeFileSync(
    path.join(frontend, plan.filename),
    plan.html,
    "utf8"
  );

  console.log(
    `Updated ${plan.filename}: ` +
    `${plan.translated} bilingual text blocks`
  );
}

console.log(
  "Done. Existing page scripts, authentication " +
  "and scanner logic were preserved."
);