// يبني صفحات الموقع في مجلد site/ من النصوص في content.js
// التشغيل: node src/build.js
import { writeFileSync, mkdirSync, copyFileSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { site, t } from "./content.js";

const SRC = dirname(fileURLToPath(import.meta.url));
/* صفحات الخدمات والأدلة (محتوى الديوان، يتحوّل بـ _source/tools/import-seo.py) */
const SEO = JSON.parse(readFileSync(join(SRC, "seo-pages.json"), "utf8"));
const ROOT = process.env.OUT || join(SRC, "..", ".."); // الموقع المنشور في جذر المستودع
const V = "100"; // رقم نسخة الملفات، غيّره بعد تعديل الستايل عشان المتصفح ما يستخدم القديم

/* التتبع: يشتغل بس إذا فيه معرّف GA4 في content.js، أو للمعاينة المحلية بـ TRACK_PREVIEW=1 */
const GA4 = String(site.ga4Id || "").trim();
if (GA4 && !/^G-[A-Z0-9]+$/.test(GA4)) throw new Error(`ga4Id غلط في content.js: "${GA4}" (لازم يكون مثل G-XXXXXXXXXX)`);
const TRACK = Boolean(GA4) || process.env.TRACK_PREVIEW === "1";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
// حماية المتصفح: GitHub Pages ما يسمح نضيف هيدرات، فنحط السياسة في <meta>.
// تسمح بس بملفات الموقع نفسه، وخريطة جوجل، وتحليلات جوجل (لو انفعلت)، وفورم دخول الفريق.
// أي مصدر خارجي جديد (سكربت، خط، iframe) لازم ينضاف هني وإلا المتصفح يمنعه.
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'" + (TRACK ? " https://www.googletagmanager.com" : ""),
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https:",
  "font-src 'self'",
  "connect-src 'self' https://cdgxcjopvtbzhskizpnl.supabase.co https://qissa-team.qissa-clearance.workers.dev" + (TRACK ? " https://www.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com" : ""),
  "frame-src https://www.google.com",
  "form-action 'self' https://qissa-team.qissa-clearance.workers.dev https://wa.me",
  "base-uri 'self'",
  "object-src 'none'",
  "upgrade-insecure-requests",
].join("; ");
const SECURITY_META = `<meta http-equiv="Content-Security-Policy" content="${CSP}">
<meta name="referrer" content="strict-origin-when-cross-origin">`;
const wa = (text) => `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;
const base = (L) => (L.lang === "ar" ? "" : "/en");
const SLUG = { renamed: "qissa-clearance" }; // اسم الرابط لو يختلف عن اسم الصفحة
const href = (L, page) => `${base(L)}/${page === "home" ? "" : (SLUG[page] || page) + "/"}`;
// بطاقات الجهات حول القاف: كل أيقونة توصل لقسم خدمتها في صفحة الخدمات
const SVC_BY_ICON = { doc: "moic", people: "labour", build: "labour", growth: "tamkeen", shield: "sio", shop: "municipality", health: "health" };
const svcLink = (L, ic) => (SVC_BY_ICON[ic] && svcPage(L, SVC_BY_ICON[ic])) || href(L, "services");

/* ---------- الأيقونات ---------- */
const I = {
  build: '<path d="M4 21V9l8-6 8 6v12"/><path d="M9 21v-6h6v6"/><path d="M4 21h16"/>',
  doc: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/><path d="M10 13h6M10 17h4"/>',
  people: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.6"/><path d="M16 14.2c2.8.3 5 2.6 5 5.8"/>',
  growth: '<path d="M3 20h18"/><path d="M5 16l5-5 4 3 6-7"/><path d="M15 7h5v5"/>',
  shield: '<path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
  shop: '<path d="M4 10v10h16V10"/><path d="M3 10l2-6h14l2 6"/><path d="M3 10c0 1.7 1.3 3 3 3s3-1.3 3-3c0 1.7 1.3 3 3 3s3-1.3 3-3c0 1.7 1.3 3 3 3s3-1.3 3-3"/><path d="M10 20v-4h4v4"/>',
  health: '<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M12 8v8M8 12h8"/>',
  receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="M8.5 15l2 2 4-4"/>',
  arrow: '<path d="M5 12h14"/><path d="M13 6l6 6-6 6"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 7l9 6 9-6"/>',
  user: `<circle cx="12" cy="8" r="4" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>`,
  lock: '<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  pin: '<path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>',
  insta: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h10"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9S14.5 18.3 12 21c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z"/>',
};
const icon = (n, cls = "ic") => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
const WA_ICON = `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" stroke="none" d="M12 2.2A9.7 9.7 0 0 0 3.6 16.8L2.3 21.7l5-1.3A9.7 9.7 0 1 0 12 2.2zm0 17.7a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 19.9zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8 1c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6.5-.1 1.4-.6 1.6-1.1.2-.6.2-1 .1-1.1l-.5-.3z"/></svg>`;

/* ---------- أجزاء مشتركة ---------- */
const head = (L, page, path, custom) => {
  const [title, desc] = custom ? [custom.title, custom.desc] : L.meta[page] || L.meta.home;
  const arUrl = `${site.domain}${path.ar}`, enUrl = `${site.domain}${path.en}`;
  const self = L.lang === "ar" ? arUrl : enUrl;
  const ld = page === "home" || page === "renamed" ? `<script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org", "@type": "ProfessionalService", "@id": `${site.domain}/#business`, identifier: { "@type": "PropertyValue", propertyID: "Bahrain CR", value: site.cr }, name: "Qissa Business Services", alternateName: ["قصة لخدمات الأعمال", "Qissa Clearance", "قصة للتخليص"],
    url: site.domain, logo: `${site.domain}/assets/img/qissa-logo.png`, image: `${site.domain}/assets/img/og-${L.lang}.png`,
    description: desc, areaServed: { "@type": "Country", name: "Bahrain" }, email: site.email,
    telephone: `+${site.whatsapp}`, knowsLanguage: ["ar", "en"], sameAs: [site.instagram, "https://www.linkedin.com/company/qissabusiness/", "https://maps.google.com/?cid=16254044247856478557", "https://www.bayt.com/en/company/qissa-clearance-2335036/"].filter(Boolean), foundingDate: "2018-02-01", founder: { "@type": "Person", name: "Husain Alaraibi", alternateName: "حسين العريبي", jobTitle: "CEO" }, hasMap: site.mapUrl, address: { "@type": "PostalAddress", streetAddress: "Office 51, Building 2791, Road 5764, Block 457", addressLocality: "Bu Quwah", addressCountry: "BH" }, geo: site.geo ? { "@type": "GeoCoordinates", latitude: site.geo[0], longitude: site.geo[1] } : undefined, openingHoursSpecification: [{ "@type": "OpeningHoursSpecification", dayOfWeek: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"], opens: "08:00", closes: "16:00" }],
  })}</script>` : "";
  return `<!doctype html>
<html lang="${L.lang}" dir="${L.dir}">
<head>
<meta charset="utf-8">
${SECURITY_META}
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="facebook-domain-verification" content="bu4xl1va00he8e9znrv9tfwa9g3wci">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#1E2A4A">
<link rel="canonical" href="${self}">
<link rel="alternate" hreflang="ar" href="${arUrl}">
<link rel="alternate" hreflang="en" href="${enUrl}">
<link rel="alternate" hreflang="x-default" href="${arUrl}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(L.brand)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${self}">
<meta property="og:image" content="${site.domain}/assets/img/og-${L.lang}.png">
<meta property="og:locale" content="${L.lang === "ar" ? "ar_BH" : "en_US"}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" href="/assets/img/favicon.png">
<link rel="apple-touch-icon" href="/assets/img/favicon.png">
<link rel="preload" href="/assets/fonts/hayyakum.ttf" as="font" type="font/ttf" crossorigin>
<link rel="stylesheet" href="/assets/css/style.css?v=${V}">
<script>document.documentElement.classList.add("js");setTimeout(function(){if(!window.__qissaReady)document.documentElement.classList.remove("js")},2500)</script>
${ld}${custom && custom.ld ? `<script type="application/ld+json">${custom.ld}</script>` : ""}
</head>
<body class="lang-${L.lang} page-${page}">
<a class="skip" href="#main">${L.lang === "ar" ? "انتقل للمحتوى" : "Skip to content"}</a>`;
};

const header = (L, page, path) => {
  const links = [["home", L.nav.home], ["services", L.nav.services], ["about", L.nav.about], ["contact", L.nav.contact]];
  const other = t[L.other];
  return `<header class="hdr" data-hdr>
  <div class="hdr__in wrap">
    <a class="logo" href="${href(L, "home")}" aria-label="${esc(L.brand)}">
      <img class="logo__q" src="/assets/img/qaf.png" alt="" width="22" height="48">
      <img class="logo__w" src="/assets/img/wordmark.png?v=3" alt="${esc(L.brand)}" width="204" height="46">
    </a>
    <nav class="nav" id="site-nav" data-nav aria-label="${L.lang === "ar" ? "القائمة" : "Main"}">
      ${links.map(([k, v]) => `<a href="${href(L, k)}"${k === page ? ' aria-current="page"' : ""}>${v}</a>`).join("")}
      <a class="nav__wa btn btn--yellow" href="${wa(L.waDefault)}" target="_blank" rel="noopener">${WA_ICON}<span>${L.cta.whatsapp}</span></a>
    </nav>
    <div class="hdr__tools">
      <a class="lang" data-lang-switch href="${L.lang === "ar" ? path.en : path.ar}" hreflang="${other.lang}" lang="${other.lang}" title="${other.otherLabel === "English" ? "" : ""}${L.otherLabel}">${icon("globe")}<span>${L.otherLabel}</span></a>
      <a class="lang signin" href="${L.lang === "ar" ? "" : "/en"}/join/#login" rel="nofollow">${icon("user")}<span>${L.lang === "ar" ? "تسجيل الدخول" : "Sign in"}</span></a>
      <a class="btn btn--yellow btn--sm hdr__cta" href="${wa(L.waDefault)}" target="_blank" rel="noopener">${WA_ICON}<span>${L.cta.whatsapp}</span></a>
      <button class="burger" data-burger aria-label="${L.menu}" aria-expanded="false" aria-controls="site-nav">${icon("menu", "ic ic--open")}${icon("close", "ic ic--close")}</button>
    </div>
  </div>
</header>`;
};

const band = (L) => `<section class="band" data-reveal>
  <div class="wrap band__in">
    <img class="band__q" src="/assets/img/qaf.png" alt="" aria-hidden="true">
    <div>
      <h2 class="display band__t">${L.band.title}</h2>
      <p class="band__s">${L.band.sub}</p>
    </div>
    <a class="btn btn--navy btn--lg" href="${wa(L.waDefault)}" target="_blank" rel="noopener">${WA_ICON}<span>${L.cta.whatsapp}</span></a>
  </div>
</section>`;

const footer = (L) => `<footer class="ftr">
  <div class="wrap ftr__grid">
    <div class="ftr__brand">
      <img class="ftr__logo" src="/assets/img/qissa-logo-s.png" alt="${esc(L.brand)}" width="120" height="150" loading="lazy">
      <p>${L.footer.about}</p>
      <p class="ftr__facts">${L.footer.facts}</p>
      <p class="ftr__facts">${L.footer.cr} <span dir="ltr">${site.cr}</span></p>
      <p class="ftr__former"><a href="${href(L, "renamed")}">${L.footer.formerly}</a></p>
    </div>
    <div>
      <h3>${L.footer.links}</h3>
      <a href="${href(L, "home")}">${L.nav.home}</a><a href="${href(L, "services")}">${L.nav.services}</a><a href="${href(L, "about")}">${L.nav.about}</a><a href="${href(L, "contact")}">${L.nav.contact}</a>
    </div>
    <div>
      <h3>${L.footer.servicesT}</h3>
      ${L.services.map((s) => `<a href="${svcPage(L, s.id) || href(L, "services") + "#" + s.id}">${s.title}</a>`).join("")}
      <a class="ftr__all" href="${href(L, "services")}">${L.footer.allServices} ${L.lang === "ar" ? "←" : "→"}</a>
    </div>
    <div>
      <h3>${L.footer.contactT}</h3>
      <a href="${wa(L.waDefault)}" target="_blank" rel="noopener">${L.contact.cards.whatsapp}</a>
      <a href="tel:+${site.whatsapp}" dir="ltr">${site.phoneDisplay}</a>
      <a href="mailto:${site.email}">${site.email}</a>
      <span class="ftr__hours">${L.contact.cards.hoursVal}</span>
      ${site.instagram ? `<a href="${site.instagram}" target="_blank" rel="noopener">${L.contact.cards.instagram}</a>` : ""}
      ${site.mapPlace ? `<a class="ftr__map" href="${site.mapPlace}" target="_blank" rel="noopener" aria-label="${esc(L.contact.cards.mapTitle)}">
        <iframe src="${site.mapEmbed.replace("hl=ar", "hl=" + L.lang).replace("z=16", "z=15")}" title="${esc(L.contact.cards.mapTitle)}" loading="lazy" tabindex="-1" aria-hidden="true"></iframe>
        <span class="ftr__mapcta">${icon("pin")}${L.lang === "ar" ? "افتح في خرائط جوجل" : "Open in Google Maps"}</span>
      </a>
      <a href="${site.mapPlace}" target="_blank" rel="noopener" class="ftr__addr">${L.contact.cards.address}</a>` : ""}
    </div>
  </div>
  <div class="wrap ftr__bottom">
    <p>© ${site.year} ${L.brand}. ${L.footer.rights}</p>
    <p class="ftr__legal"><a href="${href(L, "privacy")}">${L.footer.privacy}</a><a href="${href(L, "terms")}">${L.footer.terms}</a>${TRACK ? `<button type="button" class="ftr__cc" data-cc-open>${L.consent.settings}</button>` : ""}</p>
  </div>
</footer>
<a class="fab" href="${wa(L.waDefault)}" target="_blank" rel="noopener" aria-label="${L.cta.whatsapp}">${WA_ICON}</a>${TRACK ? consentBanner(L) : ""}`;

/* شريط الموافقة على الكوكيز: مخفي، وملف track.js يظهره إذا الزائر ما اختار */
const consentBanner = (L) => `
<section class="cc" data-cc-banner role="region" aria-label="${esc(L.consent.label)}" hidden>
  <b class="cc__t display">${L.consent.title}</b>
  <p>${L.consent.text} <a href="${href(L, "privacy")}">${L.consent.more}</a></p>
  <div class="cc__btns">
    <button type="button" class="btn btn--yellow" data-cc-choice="granted">${L.consent.accept}</button>
    <button type="button" class="btn btn--yellow" data-cc-choice="denied">${L.consent.reject}</button>
  </div>
</section>`;

const end = () => `<script src="/assets/js/gsap.min.js" defer></script>
<script src="/assets/js/ScrollTrigger.min.js" defer></script>
<script src="/assets/js/signin.js?v=${V}" defer></script>
<script src="/assets/js/main.js?v=${V}" defer></script>
${TRACK ? `<script src="/assets/js/track.js?v=${V}" data-ga4="${esc(GA4)}" defer></script>\n` : ""}</body>
</html>`;

const kicker = (s) => `<span class="kicker">${s}</span>`;
const WAVE = `<div class="wave" aria-hidden="true"><div class="wave__l w1"><svg viewBox="0 0 2880 120" preserveAspectRatio="none"><path d="M0 60 C 180 16, 540 104, 720 60 S 1260 104, 1440 60 S 1980 104, 2160 60 S 2700 104, 2880 60"/></svg></div><div class="wave__l w2"><svg viewBox="0 0 2880 120" preserveAspectRatio="none"><path d="M0 60 C 180 38, 540 82, 720 60 S 1260 82, 1440 60 S 1980 82, 2160 60 S 2700 82, 2880 60"/></svg></div><div class="wave__l w3"><svg viewBox="0 0 2880 120" preserveAspectRatio="none"><path d="M0 60 C 180 48, 540 72, 720 60 S 1260 72, 1440 60 S 1980 72, 2160 60 S 2700 72, 2880 60"/></svg></div></div>`;
const pageHero = (L, k, title, sub, compact, extra = "") => `<section class="phero${compact ? " phero--compact" : ""}">
  <div class="phero__bg" aria-hidden="true"><img src="/assets/img/qaf.png" alt=""></div>
  <div class="wrap phero__in">
    ${kicker(k)}
    <h1 class="display phero__t" data-split>${title}</h1>
    ${sub ? `<p class="phero__s" data-reveal>${sub}</p>` : ""}
    ${extra}
  </div>
</section>`;


/* ختم «مكتب محترف» مع لمعة تمر عليه (بدون رقم السجل بقرار حسين) */
const SEAL = `<span class="mseal" aria-hidden="true"><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="98" fill="none" stroke="#fdb515" stroke-opacity=".55" stroke-width="1.5"/><circle cx="100" cy="100" r="92" fill="#1f2a44"/><circle cx="100" cy="100" r="88" fill="none" stroke="#fdb515" stroke-width="7"/><circle cx="100" cy="100" r="76" fill="none" stroke="#fdb515" stroke-opacity=".7" stroke-width="1.2" stroke-dasharray="4 4"/><g fill="#fdb515">${[-2, -1, 0, 1, 2].map((k) => `<path transform="translate(${100 + k * 13} ${62 - (k === 0 ? 4 : Math.abs(k) === 1 ? 2.5 : 0)}) scale(.55)" d="M0-9 2.6-3 9-2.8 4-1 5.6 7 0 3 -5.6 7 -4 -1 -9-2.8 -2.6-3Z"/>`).join("")}</g><text x="100" y="108" text-anchor="middle" fill="#fff" font-size="24" font-weight="800" font-family="inherit">مكتب محترف</text><text x="100" y="132" text-anchor="middle" fill="#fdb515" font-size="8.6" font-weight="700" letter-spacing="2" font-family="inherit">PROFESSIONAL OFFICE</text></svg><span class="mseal__shine"></span></span>`;
const trustRow = (t, cr) => `<div class="trust" data-reveal>${SEAL}<p class="trust__t">${t}${cr ? `<span class="trust__cr">${cr} <span dir="ltr">${site.cr}</span></span>` : ""}</p></div>`;

/* ---------- قسم المؤسس ---------- */
const founderBlock = (L, dark) => `<section class="sec founder${dark ? " founder--dark" : ""}" id="founder">
  <img class="founder__wm" src="/assets/img/qaf.png" alt="" aria-hidden="true">
  <div class="wrap founder__in">
    <figure class="founder__ph" data-founder-ph>
      <span class="founder__block" aria-hidden="true"></span>
      <span class="founder__frame"><img src="/assets/img/founder.jpg" alt="${esc(L.founder.name)}${L.lang === "ar" ? "، " : ", "}${esc(L.founder.role)}" width="1050" height="1400" loading="lazy"></span>
      <figcaption class="founder__badge"><img src="/assets/img/qaf.png" alt="" aria-hidden="true"><span><b>${L.founder.name}</b><small>${L.founder.role}</small></span></figcaption>
    </figure>
    <div class="founder__tx">
      <span data-ftx>${kicker(L.founder.kicker)}</span>
      <h2 class="display founder__t" data-ftx>${L.founder.title}</h2>
      <span class="founder__qm" aria-hidden="true" data-ftx>“</span>
      ${L.founder.text.map((p) => `<p data-ftx>${p}</p>`).join("")}
      <div class="founder__sig" data-ftx><b class="display">${L.founder.name}</b><small>${L.founder.role}</small></div>
      <a class="founder__mail" data-ftx data-mail="${L.founder.email.join("|")}" href="${href(L, "contact")}">${icon("mail")}<span><b>${L.founder.contact}</b><small class="founder__addr">${L.founder.email[0]} [at] ${L.founder.email[1]}</small></span></a>
    </div>
  </div>
</section>`;


/* ---------- قسم تأسيس المشاريع ---------- */
const startupBlock = (L) => `<section class="startup" id="start">
  <div class="wrap">
    <div class="startup__in" data-reveal>
      <img class="startup__wm" src="/assets/img/qaf.png" alt="" aria-hidden="true">
      <div class="startup__copy">
        ${kicker(L.startup.kicker)}
        <h2 class="display startup__t">${L.startup.title}</h2>
        <p class="startup__lead">${L.startup.lead}</p>
        <a class="btn btn--navy btn--lg startup__cta" href="${wa(L.startup.wa)}" target="_blank" rel="noopener">${WA_ICON}<span>${L.startup.cta}</span></a>
        <small class="startup__note">${L.startup.note}</small>
      </div>
      <ol class="startup__steps">
        ${L.startup.points.map((p, i) => `<li><span>${String(i + 1).padStart(2, "0")}</span><p>${p}</p></li>`).join("")}
      </ol>
    </div>
  </div>
</section>`;

/* ---------- الصفحة الرئيسية ---------- */
const home = (L) => {
  const h = L.hero;
    return `
<section class="hero" data-hero>
  <div class="hero__grid" aria-hidden="true"></div>
  <div class="wrap hero__in">
    <div class="hero__copy">
      ${h.eyebrow ? kicker(h.eyebrow) : ""}
      ${h.cert ? `<span class="cert"><span class="cert__dot"></span><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/><path d="M8.5 12l2.5 2.5 4.5-5"/></svg>${h.cert}</span>` : ""}
      <h1 class="display hero__t">${h.title.map((l, i) => `<span class="line"><span class="line__in${i === h.highlight ? " hl" : ""}">${l}</span></span>`).join("")}</h1>
      <p class="hero__s">${h.sub}</p>
      <div class="hero__ctas">
        <a class="btn btn--yellow btn--lg" href="${wa(L.waDefault)}" target="_blank" rel="noopener">${WA_ICON}<span>${h.start || L.cta.start}</span></a>
        <a class="btn btn--ghost btn--lg" href="${href(L, "services")}"><span>${h.secondary || L.cta.services}</span>${icon("arrow", "ic ic--dir")}</a>
      </div>
    </div>
    <div class="hero__art" data-entities="${esc(JSON.stringify(L.entities.map(([ic, a, b]) => [I[ic], a, b, svcLink(L, ic)])))}">
      <div class="orbit orbit--1" aria-hidden="true"><div class="orbit__r"><i></i></div></div>
      <div class="orbit orbit--2" aria-hidden="true"><div class="orbit__r"><i></i><i></i></div></div>
      <div class="orbit orbit--3" aria-hidden="true"><div class="orbit__r"><i></i></div></div>
      <div class="hero__glow" aria-hidden="true"></div>
      <div class="hero__q" aria-hidden="true"><img src="/assets/img/qaf.png" alt="" width="480" height="1050"><span class="hero__shine"></span></div>
      ${L.entities.slice(0, 3).map(([ic, a, b], i) => `<a class="chip chip--${i + 1}" href="${svcLink(L, ic)}"><span class="chip__ic">${icon(ic)}</span><span><b>${a}</b><small>${b}</small></span></a>`).join("")}
    </div>
  </div>
  <div class="hero__scroll" aria-hidden="true"><span></span>${h.scroll}</div>
</section>

${WAVE}

${founderBlock(L, true)}

${startupBlock(L)}


<section class="sec" id="services">
  <div class="wrap">
    <div class="sec__head" data-reveal>
      ${kicker(L.servicesSec.kicker)}
      <h2 class="display sec__t">${L.servicesSec.title}</h2>
      <p class="sec__s">${L.servicesSec.sub}</p>
      <div class="paths">${L.servicesSec.paths.map(([t, h], i) => `<a class="btn ${i ? "btn--navy" : "btn--yellow"}" href="${h.includes("#") ? href(L, h.split("#")[0]) + "#" + h.split("#")[1] : href(L, h)}"><span>${t}</span>${icon("arrow", "ic ic--dir")}</a>`).join("")}</div>
    </div>
    <div class="cards">
      ${L.services.map((s, i) => `<a class="card${s.id === "retainer" ? " card--feature" : ""}" href="${svcPage(L, s.id) || href(L, "services") + "#" + s.id}" aria-label="${esc(s.title)}: ${esc(L.cta.more)}" data-reveal style="--d:${(i % 4) * 0.06}s">
        <span class="card__num">${String(i + 1).padStart(2, "0")}</span>
        <span class="card__ic">${icon(s.icon)}</span>
        <span class="card__tag">${s.tag}</span>
        <h3 class="card__t">${s.title}</h3>
        <p class="card__p">${s.short || s.lead}</p>
        <span class="card__more">${L.cta.more}${icon("arrow", "ic ic--dir")}</span>
      </a>`).join("")}
    </div>
  </div>
</section>

<section class="sec scen">
  <div class="wrap scen__head" data-reveal>
    <div>
      ${kicker(L.scenarios.kicker)}
      <h2 class="display sec__t">${L.scenarios.title}</h2>
    </div>
    <div class="scen__nav">
      <button class="rnd" data-scroll="-1" aria-label="prev">${icon("arrow", "ic ic--back")}</button>
      <button class="rnd" data-scroll="1" aria-label="next">${icon("arrow", "ic ic--dir")}</button>
    </div>
  </div>
  <div class="scen__track" data-track${L.scenarios.faqs ? " data-shuffle" : ""}>
    ${L.scenarios.faqs ? L.scenarios.faqs.map(([c, q, ans], i) => `<article class="scard scard--faq${i % 3 === 1 ? " scard--y" : i % 3 === 2 ? " scard--n" : ""}">
      <span class="scard__cat">${c}</span>
      <h3>${q}</h3>
      <p>${ans}</p>
      <a href="${wa(L.waDefault)}" target="_blank" rel="noopener" class="scard__cta">${L.cta.whatsapp}${icon("arrow", "ic ic--dir")}</a>
    </article>`).join("") : L.scenarios.items.map(([a, b, lk, msg], i) => `<article class="scard${i % 3 === 1 ? " scard--y" : i % 3 === 2 ? " scard--n" : ""}">
      <span class="scard__q">“</span>
      <h3>${a}</h3>
      <p>${b}</p>
      ${lk ? `<a href="${href(L, "services")}#${lk}" class="scard__link">${L.scenarios.linkLabel}${icon("arrow", "ic ic--dir")}</a>` : ""}
      <a href="${wa(msg || L.waDefault)}" target="_blank" rel="noopener" class="scard__cta">${L.cta.whatsapp}${icon("arrow", "ic ic--dir")}</a>
    </article>`).join("")}
  </div>
  ${L.scenarios.faqs ? `<script>(()=>{const t=document.querySelector("[data-shuffle]");if(!t)return;const c=[...t.children];for(let i=c.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[c[i],c[j]]=[c[j],c[i]]}c.forEach((e,i)=>{e.classList.remove("scard--y","scard--n");if(i%3===1)e.classList.add("scard--y");else if(i%3===2)e.classList.add("scard--n");t.appendChild(e)})})()</script>` : ""}
</section>

<section class="sec sec--navy process" id="process">
  <div class="wrap">
    <div class="sec__head" data-reveal>
      ${kicker(L.process.kicker)}
      <h2 class="display sec__t">${L.process.title}</h2>
    </div>
    <ol class="steps" data-steps>
      <span class="steps__line" aria-hidden="true"><span></span></span>
      ${L.process.steps.map(([a, b], i) => `<li class="step" data-reveal style="--d:${i * 0.1}s"><span class="step__n">${i + 1}</span><h3>${a}</h3><p>${b}</p></li>`).join("")}
    </ol>
  </div>
</section>


<section class="sec why">
  <div class="wrap why__in">
    <div class="why__lead" data-reveal>
      ${kicker(L.why.kicker)}
      <h2 class="display why__t">${L.why.title}</h2>
      <img class="why__q" src="/assets/img/qaf.png" alt="" aria-hidden="true">
    </div>
    <div class="why__list">
      ${L.why.items.map(([a, b], i) => `<div class="wi" data-reveal style="--d:${i * 0.08}s"><span class="wi__ic">${icon("check")}</span><div><h3>${a}</h3><p>${b}</p></div></div>`).join("")}
    </div>
  </div>
</section>

${faq(L)}
${band(L)}`;
};

const faq = (L, only) => `<section class="sec faq" id="faq">
  <div class="wrap faq__in">
    <div class="sec__head" data-reveal>
      ${kicker(L.faq.kicker)}
      <h2 class="display sec__t">${L.faq.title}</h2>
    </div>
    <div class="faq__list">
      ${L.faq.items.filter((_, i) => !only || only.includes(i)).map(([q, a]) => `<details class="qa" name="faq" data-reveal><summary><span>${q}</span><i>${icon("plus")}</i></summary><div class="qa__a"><p>${a}</p></div></details>`).join("")}
    </div>
  </div>
</section>`;

/* ---------- صفحة الخدمات ---------- */
const servicesPage = (L) => `
${pageHero(L, L.servicesPage.kicker, L.servicesPage.title, L.servicesPage.sub)}
<section class="svc wrap">
  <aside class="svc__nav" data-svcnav>
    ${L.services.map((s, i) => `<a href="#${s.id}"><span>${String(i + 1).padStart(2, "0")}</span>${s.title}</a>`).join("")}
  </aside>
  <div class="svc__list">
    ${L.services.map((s, i) => `<article class="svcb" id="${s.id}" data-reveal>
      <div class="svcb__head">
        <span class="card__ic">${icon(s.icon)}</span>
        <div><span class="card__tag">${s.tag}</span><h2 class="display">${s.title}</h2></div>
        <span class="svcb__n">${String(i + 1).padStart(2, "0")}</span>
      </div>
      <p class="svcb__lead">${s.lead}</p>
      <ul class="svcb__items">${s.items.map((it) => typeof it === "object" ? `<li class="svcb__group">${it.group}</li>` : `<li>${icon("check")}<span>${it}</span></li>`).join("")}</ul>
      <div class="svcb__ctas">
      ${svcPage(L, s.id) ? `<a class="btn btn--ghost-navy" href="${svcPage(L, s.id)}"><span>${L.lang === "ar" ? "التفاصيل" : "Details"}</span>${icon("arrow", "ic ic--dir")}</a>` : ""}
      ${s.id === "formation" ? `<a class="btn btn--yellow" href="${wa(L.startup.wa)}" target="_blank" rel="noopener">${WA_ICON}<span>${L.startup.cta}</span></a>` : `<a class="btn btn--navy" href="${wa(`${L.waDefault} (${s.title})`)}" target="_blank" rel="noopener">${WA_ICON}<span>${L.servicesPage.ask}</span></a>`}
      </div>
    </article>`).join("")}
  </div>
</section>
${band(L)}`;

/* ---------- من نحن ---------- */
const aboutPage = (L) => {
  const a = L.about;
  return `
${pageHero(L, a.kicker, a.title, a.lead, false, a.trust ? trustRow(a.trust, L.footer.cr) : "")}
<section class="sec">
  <div class="wrap mv">
    ${a.blocks.map(([h, p], i) => `<div class="mv__c${i ? " mv__c--y" : ""}" data-reveal style="--d:${i * 0.1}s"><span class="kicker">${h}</span><p class="display">${p}</p></div>`).join("")}
  </div>
</section>
<section class="sec sec--navy">
  <div class="wrap">
    <div class="sec__head" data-reveal><h2 class="display sec__t">${a.valuesTitle}</h2></div>
    <div class="vals">
      ${a.values.map(([h, p], i) => `<div class="val" data-reveal style="--d:${i * 0.08}s"><h3 class="display">${h}</h3><p>${p}</p></div>`).join("")}
    </div>
  </div>
</section>
<section class="sec name">
  <div class="wrap name__in">
    <img class="name__q" src="/assets/img/qaf.png" alt="" aria-hidden="true" data-reveal>
    <div data-reveal>
      ${kicker(a.nameTitle)}
      <p class="name__t display">${a.nameText}</p>
    </div>
  </div>
</section>
${band(L)}`;
};

/* ---------- تواصل معنا ---------- */
const contactPage = (L) => {
  const c = L.contact, f = c.form;
  const cards = [
    ["wa", c.cards.whatsapp, site.phoneDisplay, wa(L.waDefault)],
    ["phone", c.cards.phone, site.phoneDisplay, `tel:+${site.whatsapp}`],
    ["mail", c.cards.email, site.email, `mailto:${site.email}`],
  ];
  if (site.instagram) cards.push(["insta", c.cards.instagram, site.instagram.replace(/^https?:\/\/(www\.)?instagram\.com\//, "@").replace(/\/$/, ""), site.instagram]);
  return `
${pageHero(L, c.kicker, c.title, c.sub, true)}
<section class="sec">
  <div class="wrap contact">
    <form class="form" data-waform data-wa="${site.whatsapp}" data-intro="${esc(f.msgIntro)}" data-other="${esc(f.other)}" data-other-msg="${esc(f.otherMsg)}" data-other-wa="${esc(f.otherWa)}" data-msg="${esc(f.message)}" data-msg-required="${esc(f.msgRequired)}" data-phone-invalid="${esc(f.phoneInvalid)}" data-name-required="${esc(f.nameRequired)}">
      <div class="field"><label for="f-name">${f.name}</label><input id="f-name" name="name" autocomplete="name" required></div>
      <div class="field"><label for="f-phone">${f.phone}</label><input id="f-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" dir="ltr"></div>
      <div class="field field--full"><label for="f-svc">${f.service}</label>
        <select id="f-svc" name="service" required><option value="">${f.choose}</option>${L.services.map((s) => `<option data-id="${s.id}">${s.title}</option>`).join("")}<option data-id="other">${f.other}</option></select>
      </div>
      <div class="field field--full"><label for="f-msg" data-msg-label>${f.message}</label><textarea id="f-msg" name="message" rows="5" aria-describedby="f-hint"></textarea><small class="field__hint" id="f-hint">${f.hint}</small></div>
      <button class="btn btn--yellow btn--lg field--full" type="submit">${WA_ICON}<span>${f.send}</span></button>
    </form>
    <div class="ccards">
      ${cards.map(([ic, h, v, link], i) => {
        const inner = `<span class="ccard__ic">${ic === "wa" ? WA_ICON : icon(ic)}</span><span><small>${h}</small><b${/^[+@a-z0-9]/i.test(v) ? ' dir="ltr"' : ""}>${v}</b></span>`;
        return link ? `<a class="ccard" href="${link}"${link.startsWith("http") ? ' target="_blank" rel="noopener"' : ""} >${inner}</a>` : `<div class="ccard">${inner}</div>`;
      }).join("")}
    </div>
  </div>
</section>
${site.mapEmbed ? `<section class="sec sec--tight mapsec">
  <div class="wrap">
    <div class="mapbox" data-reveal>
      <iframe src="${site.mapEmbed.replace("hl=ar", "hl=" + L.lang)}" title="${esc(c.cards.mapTitle)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>
      <div class="mapcard">
        <span class="ccard__ic">${icon("pin")}</span>
        <div><b class="display">${c.cards.mapTitle}</b><p>${c.cards.address}</p><small><strong>${c.cards.hours}:</strong> ${c.cards.hoursVal}</small></div>
        <a class="btn btn--yellow" href="${site.mapUrl}" target="_blank" rel="noopener">${icon("arrow", "ic ic--dir")}<span>${c.cards.directions}</span></a>
      </div>
    </div>
  </div>
</section>` : ""}
${faq(L, [3, 4])}`;
};

/* ---------- سياسة الخصوصية ---------- */
const legalPage = (key) => (L) => {
  const p = L[key];
  const block = (b) => typeof b === "string" ? `<p>${b}</p>`
    : b.ul ? `<ul>${b.ul.map((li) => `<li>${li}</li>`).join("")}</ul>`
    : b.cc && TRACK ? `<button type="button" class="btn btn--navy legal__cc" data-cc-open>${b.cc}</button>` : "";
  return `
${pageHero(L, p.kicker, p.title, p.sub, true)}
<section class="legal-sec">
  <div class="wrap legal">
    <p class="legal__upd">${p.updated}</p>
    ${p.sections.filter((s) => !s.when || s.when === (TRACK ? "on" : "off")).map((s) => `<section class="legal__s" id="${s.id}">
      <h2 class="display">${s.h}</h2>
      ${s.body.map(block).join("\n      ")}
    </section>`).join("\n    ")}
  </div>
</section>`;
};

/* ---------- صفحة الاسم القديم: قصة للتخليص صارت قصة لخدمات الأعمال ---------- */
const renamedPage = (L) => {
  const r = L.renamed;
  return `
${pageHero(L, r.kicker, r.title, r.sub, true)}
<section class="legal-sec">
  <div class="wrap legal">
    ${r.body.map((b) => `<p>${b}</p>`).join("\n    ")}
    <div class="hero__ctas">
      <a class="btn btn--yellow btn--lg" href="${wa(L.waDefault)}" target="_blank" rel="noopener">${WA_ICON}<span>${L.cta.whatsapp}</span></a>
      <a class="btn btn--navy btn--lg" href="${href(L, "services")}">${r.services}</a>
    </div>
  </div>
</section>`;
};

const notFound = (L) => `<section class="phero phero--404"><div class="phero__bg" aria-hidden="true"><img src="/assets/img/qaf.png" alt=""></div><div class="wrap phero__in">
  <span class="kicker">404</span><h1 class="display phero__t">${L.notFound[0]}</h1><p class="phero__s">${L.notFound[1]}</p>
  <div class="hero__ctas"><a class="btn btn--yellow btn--lg" href="${href(L, "home")}">${L.notFound[2]}</a><a class="btn btn--ghost btn--lg" href="${wa(L.waDefault)}" target="_blank" rel="noopener">${WA_ICON}<span>${L.cta.whatsapp}</span></a></div>
</div></section>`;

/* ---------- صفحات الخدمات المفصّلة والأدلة ---------- */
const SVC_SLUG = { formation: "company-formation", moic: "commercial-registration", labour: "work-permits", tamkeen: "tamkeen-support", sio: "social-insurance", municipality: "municipality-licensing", health: "health-approvals", vat: "vat-registration", retainer: "company-file-management" };
function svcPage(L, id) { return SVC_SLUG[id] ? `${base(L)}/services/${SVC_SLUG[id]}/` : ""; }
const seoFind = (path) => SEO.find((p) => p.path === path);
const seoTwin = (p) => SEO.find((q) => q !== p && q.kind === p.kind && q.file === p.file);
const guidesOf = (lang) => SEO.filter((p) => p.kind === "guide" && p.lang === lang);
const linkCards = (items) => `<div class="rel">${items.map(([t, u]) => `<a class="rel__a" href="${u}"><span>${t}</span>${icon("arrow", "ic ic--dir")}</a>`).join("")}</div>`;

const seoServicePage = (L, p) => {
  const ar = L.lang === "ar";
  const guides = p.path.endsWith("/commercial-registration/") ? guidesOf(L.lang).map((g) => [g.h1, g.path]) : [];
  return `
${pageHero(L, L.nav.services, p.h1, p.intro.map((x) => x.replace(/^<p>|<\/p>$/g, "")).join("<br>"), true)}
<section class="legal-sec">
  <div class="wrap legal prose">
    ${p.body.join("\n    ")}
    ${p.related.length ? `<h2>${ar ? "خدمات مرتبطة" : "Related services"}</h2>${linkCards(p.related)}` : ""}
    ${guides.length ? `<h2>${ar ? "أدلة السجل التجاري" : "Commercial registration guides"}</h2>${linkCards(guides)}` : ""}
  </div>
</section>
<section class="sec faq" id="faq">
  <div class="wrap faq__in">
    <div class="sec__head" data-reveal>
      <h2 class="display sec__t">${p.faqTitle}</h2>
    </div>
    <div class="faq__list">
      ${p.faqs.map(([q, a]) => `<details class="qa" name="faq"><summary><h3>${q}</h3><i>${icon("plus")}</i></summary><div class="qa__a">${a.startsWith("<") ? a : `<p>${a}</p>`}</div></details>`).join("")}
    </div>
  </div>
</section>
${seoCta(L, p.cta)}`;
};

const seoCta = (L, c) => `<section class="band" data-reveal>
  <div class="wrap band__in">
    <img class="band__q" src="/assets/img/qaf.png" alt="" aria-hidden="true">
    <div>
      <h2 class="display band__t">${c ? c.head : L.band.title}</h2>
      ${c ? `<p class="band__s">${c.phone}<br>${c.addr}</p>` : `<p class="band__s">${L.band.sub}</p>`}
    </div>
    <a class="btn btn--navy btn--lg" href="https://wa.me/${site.whatsapp}" target="_blank" rel="noopener">${WA_ICON}<span>${c ? c.button : L.cta.whatsapp}</span></a>
  </div>
</section>`;

const seoGuidePage = (L, p) => {
  const ar = L.lang === "ar";
  const svc = seoFind(`${base(L)}/services/commercial-registration/`);
  const others = guidesOf(L.lang).filter((g) => g !== p).map((g) => [g.h1, g.path]);
  return `
${pageHero(L, ar ? "أدلة" : "Guides", p.h1, p.intro.map((x) => x.replace(/^<p>|<\/p>$/g, "")).join("<br>"), true)}
<section class="legal-sec">
  <div class="wrap legal prose">
    ${p.body.join("\n    ")}
    ${p.sources ? `<p class="prose__src"><strong>${p.sources.label}:</strong> ${p.sources.items.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`).join(" · ")}</p>` : ""}
    <h2>${ar ? "الخدمة المرتبطة" : "Related service"}</h2>${linkCards([[svc.h1, svc.path], ...others])}
  </div>
</section>
${seoCta(L)}`;
};

const guidesIndex = (L) => {
  const ar = L.lang === "ar";
  return `
${pageHero(L, ar ? "أدلة" : "Guides", ar ? "أدلة السجل التجاري في البحرين" : "Commercial registration guides for Bahrain", "", true)}
<section class="legal-sec">
  <div class="wrap legal prose">
    ${guidesOf(L.lang).map((g) => `<h2><a href="${g.path}">${g.h1}</a></h2><p>${g.desc}</p>`).join("\n    ")}
  </div>
</section>
${seoCta(L)}`;
};

/* ---------- الكتابة ---------- */
const pages = { home, services: servicesPage, about: aboutPage, contact: contactPage, privacy: legalPage("privacy"), terms: legalPage("terms"), renamed: renamedPage };
const urls = [];
for (const lang of ["ar", "en"]) {
  const L = t[lang];
  for (const [page, fn] of Object.entries(pages)) {
    const path = { ar: href(t.ar, page), en: href(t.en, page) };
    const html = head(L, page, path) + header(L, page, path) + `<main id="main">${fn(L)}</main>` + footer(L) + end();
    const out = join(ROOT, path[lang], "index.html");
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, html);
    urls.push(path[lang]);
  }
}
const alt = {}; // روابط اللغة الثانية لخريطة الموقع
for (const p of SEO) {
  const L = t[p.lang], twin = seoTwin(p);
  const path = { [p.lang]: p.path, [twin.lang]: twin.path };
  const fn = p.kind === "service" ? seoServicePage : seoGuidePage;
  const html = head(L, "services", path, p) + header(L, "services", path) + `<main id="main">${fn(L, p)}</main>` + footer(L) + end();
  const out = join(ROOT, p.path, "index.html");
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, html);
  urls.push(p.path); alt[p.path] = path;
}
for (const lang of ["ar", "en"]) {
  const L = t[lang], path = { ar: "/guides/", en: "/en/guides/" };
  const custom = { title: lang === "ar" ? "أدلة السجل التجاري في البحرين | قصة" : "Commercial Registration Guides for Bahrain | Qissa", desc: guidesOf(lang).map((g) => g.h1).join(lang === "ar" ? "، " : ", ") };
  const html = head(L, "services", path, custom) + header(L, "services", path) + `<main id="main">${guidesIndex(L)}</main>` + footer(L) + end();
  mkdirSync(join(ROOT, path[lang]), { recursive: true });
  writeFileSync(join(ROOT, path[lang], "index.html"), html);
  urls.push(path[lang]); alt[path[lang]] = path;
}
for (const page of Object.keys(pages)) { const path = { ar: href(t.ar, page), en: href(t.en, page) }; alt[path.ar] = path; alt[path.en] = path; }
{
  const L = t.ar, path = { ar: "/404.html", en: "/404.html" };
  writeFileSync(join(ROOT, "404.html"), head(L, "home", path).replace(/<link rel="canonical"[^>]*>/, '<meta name="robots" content="noindex">') + header(L, "", { ar: "/", en: "/en/" }) + `<main id="main">${notFound(L)}</main>` + footer(L) + end());
}
// «خدماتي» صفحة مكتوبة باليد، ومتاحة للكل من يوم الإطلاق (31 ديسمبر 2026)
for (const u of ["/my-services/", "/my-services/en/"]) { if (!urls.includes(u)) urls.push(u); alt[u] = { ar: "/my-services/", en: "/my-services/en/" }; }
writeFileSync(join(ROOT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.map((u) => `  <url><loc>${site.domain}${u}</loc><lastmod>${new Date().toISOString().slice(0,10)}</lastmod>${alt[u] ? `<xhtml:link rel="alternate" hreflang="ar" href="${site.domain}${alt[u].ar}"/><xhtml:link rel="alternate" hreflang="en" href="${site.domain}${alt[u].en}"/><xhtml:link rel="alternate" hreflang="x-default" href="${site.domain}${alt[u].ar}"/>` : ""}</url>`).join("\n")}
</urlset>
`);
/* ملف التتبع مصدره src/assets/track.js، وينسخ هني. ما يتحمّل في الصفحات إلا إذا TRACK شغال */
mkdirSync(join(ROOT, "assets", "js"), { recursive: true });
copyFileSync(join(SRC, "assets", "track.js"), join(ROOT, "assets", "js", "track.js"));
/* ---------- دخول المشتركين: /join/ و/account/ (عربي) و/en/join/ و/en/account/ ---------- */
{
  const G = `<svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>`;
  // قبل ما تتحمّل الملفات: ما ينرسل أي نموذج (كانت كلمة السر تطلع في الرابط)، ولو ما تحمّلت نقول له
  const pre0 = (m) => `<script>if(/[?&]password=/.test(location.search))history.replaceState(null,"",location.pathname+location.hash);window.qissaFail=function(){if(window.qissaReady)return;document.querySelectorAll("[data-fail]").forEach(function(x){x.hidden=false});document.querySelectorAll("[data-busy]").forEach(function(x){x.hidden=true})};window.qissaHold=function(){if(!window.qissaReady)document.querySelectorAll("[data-msg]").forEach(function(x){x.textContent=${JSON.stringify(m.hold)}});return false};setTimeout(window.qissaFail,20000)</script>`;
  const FAIL = (m) => `<div data-fail hidden><p class="mtip" role="alert">${m.retryS}</p><button class="mbtn" type="button" onclick="location.reload()">${m.retry}</button></div>`;
  const cfg = `<script>window.QISSA_MEMBERS=${JSON.stringify({ url: site.supabaseUrl, anon: site.supabaseAnon, otp: !!site.membersOtp })}</script><script src="/assets/js/supabase.js?v=2.121.0" defer onerror="qissaFail()"></script><script src="/assets/js/members.js?v=${V}" defer onerror="qissaFail()"></script>`;
  const MT = {
    ar: { brand: "قصة لخدمات الأعمال", desc: "حساب مجاني في قصة لخدمات الأعمال.", joinT: "سجّل في قصة", loginT: "تسجيل الدخول", joinS: "حساب مجاني يُظهر اسم منشأتك في نتائجك وتقاريرك، ويفصل بياناتك عن غيرك على الجهاز نفسه.", loginS: "أهلاً بك من جديد.", google: "المتابعة بحساب جوجل", or: "أو بالبريد الإلكتروني", name: "الاسم", email: "البريد الإلكتروني", pass: "كلمة المرور", remember: "أبقني مسجّلاً على هذا الجهاز", create: "إنشاء الحساب", have: "لديك حساب؟", nohave: "ليس لديك حساب؟", signupNow: "سجّل الآن", forgot: "نسيت كلمة المرور؟", forgotT: "كلمة مرور جديدة", forgotS: "اكتب بريدك، ونرسل لك رابطاً تختار منه كلمة مرور جديدة.", backLogin: "رجوع إلى تسجيل الدخول", mailAgain: "أرسل رسالة التأكيد مرة أخرى", agree: ["أوافق على", "شروط الاستخدام", "وعلى معالجة بياناتي حسب", "سياسة الخصوصية"], mkt: "أوافق على استلام رسائل عن خدمات قصة (اختياري).", why: ["نطلب رقم السجل ليظهر مع اسم منشأتك في تقاريرك، ورقم الهاتف لنتأكد أنه رقمك ونتواصل معك بشأن حسابك. كل الخانات مطلوبة. التفاصيل في", "سياسة الخصوصية"], okT: "قبل أن تكمل", okS: "أضفنا شروط الاستخدام وحدّثنا سياسة الخصوصية. نحتاج موافقتك مرة واحدة لتستمر في استخدام حسابك.", okB: "متابعة", noJs: "تحتاج هذه الصفحة إلى تفعيل JavaScript في متصفحك. أو كلّمنا واتساب:", del: "طلب حذف حسابي", delMsg: "مرحباً، أطلب حذف حسابي وبياناته من موقع قصة. بريدي المسجّل:", hold: "لم تكتمل الصفحة بعد. حاول بعد ثوانٍ.", swT: "حساب آخر", stay: "البقاء في حسابي", sw: "الدخول بالحساب الآخر", retryS: "تعذّر تحميل الصفحة. تأكد من الإنترنت ثم حاول مرة أخرى.", retry: "حاول مرة أخرى", recS: "اختر كلمة مرور جديدة لحسابك.", accountT: "حسابي", last: "خطوة أخيرة", need: "لاستخدام هذه الخدمة، أكمل بيانات منشأتك مرة واحدة فقط.", kind: "نوع المنشأة", est: "مؤسسة فردية", co: "شركة", company: "اسم المنشأة", cr: "رقم السجل التجاري", phone: "رقم الهاتف النقال", next: "متابعة", hello: "مرحباً", svc: "خدماتي", svcS: "حاسبات العمال، وتواريخ تأشيرات عمالك.", svcU: "/my-services/", teamP: "لوحة الفريق", teamS: "للفريق: الحملات والمشتركين والصلاحيات.", teamNo: "هالحساب مو ضمن فريق العمل.", teamPhone: "أكّد رقم هاتفك أولاً، وبعدها ادخل لوحة الفريق.", teamErr: "ما قدرنا ندخلك لوحة الفريق. سجّل خروج وادخل مرة ثانية.", prof: "ملفي", profS: "اسم المنشأة ورقم السجل والهاتف.", out: "تسجيل الخروج", outS: "يمكنك الدخول مجدداً في أي وقت.", save: "حفظ", back: "رجوع", code: "رمز التحقق", codeS: "أرسلنا رمزاً من 6 أرقام في رسالة إلى هاتفك. لم يصلك؟", resend: "أرسل رمزاً جديداً", step: ["الخطوة 1 من 2", "الخطوة 2 من 2"], passHint: "8 أحرف أو أكثر.", showPass: "إظهار كلمة المرور", sentT: "افتح بريدك لتكمل", sentEdit: ["البريد غير صحيح؟", "عدّله"], forgotAgain: "أرسل الرابط مرة أخرى", newPassT: "اختر كلمة مرور جديدة", newPassS: "أنشأ فريق قصة حسابك. اختر كلمة مرور خاصة بك لتكمل.", newPass: "كلمة المرور الجديدة", newPass2: "أعد كتابتها", help: "واجهتك مشكلة؟ كلّمنا واتساب", helpMsg: "مرحباً، واجهتني مشكلة في التسجيل بموقع قصة.", tips: ["نجهّز حسابك…", "ننجز معاملات الشركات في البحرين منذ 2018.", "أكثر من 800 مشروع تأسّس معنا.", "مكتب محترف لدى وزارة الصناعة والتجارة.", "قصة لخدمات الأعمال، الأقرب لك."] },
    en: { brand: "Qissa Business Services", desc: "A free account with Qissa Business Services.", joinT: "Join Qissa", loginT: "Sign in", joinS: "A free account that shows your business name on your results and reports, and keeps your data separate from other people using the same device.", loginS: "Welcome back.", google: "Continue with Google", or: "or with email", name: "Name", email: "Email", pass: "Password", remember: "Keep me signed in on this device", create: "Create account", have: "Already have an account?", nohave: "No account yet?", signupNow: "Sign up", forgot: "Forgot password?", forgotT: "Reset your password", forgotS: "Enter your email and we’ll send you a link to choose a new password.", backLogin: "Back to sign in", mailAgain: "Resend the confirmation email", agree: ["I agree to the", "terms of use", "and to my data being processed under the", "privacy policy"], mkt: "I agree to receive messages about Qissa’s services (optional).", why: ["We ask for your CR number so it appears with your business name on your reports, and your phone number to confirm it is yours and contact you about your account. All fields are required. Details are in our", "privacy policy"], okT: "Before you continue", okS: "We have added terms of use and updated our privacy policy. We need your agreement once so you can keep using your account.", okB: "Continue", noJs: "This page needs JavaScript turned on in your browser. Or message us on WhatsApp:", del: "Request account deletion", delMsg: "Hello, please delete my Qissa website account and its data. My registered email:", hold: "The page is still loading. Try again in a few seconds.", swT: "A different account", stay: "Stay in my account", sw: "Sign in to the other account", retryS: "Couldn’t load the page. Check your internet and try again.", retry: "Try again", recS: "Choose a new password for your account.", accountT: "My account", last: "One last step", need: "To use this service, complete your business details. You only do this once.", kind: "Business type", est: "Sole proprietorship", co: "Company", company: "Business name", cr: "CR number", phone: "Mobile number", next: "Continue", hello: "Hello", svc: "My services", svcS: "Worker calculators, and your workers’ visa dates.", svcU: "/my-services/en/", teamP: "Team panel", teamS: "For the team: campaigns, members and permissions.", teamNo: "This account is not part of the team.", teamPhone: "Confirm your phone number first, then open the team panel.", teamErr: "We couldn’t open the team panel. Sign out and sign in again.", prof: "My profile", profS: "Company name, CR number and phone.", out: "Sign out", outS: "You can sign back in anytime.", save: "Save", back: "Back", code: "Verification code", codeS: "We sent a 6-digit code by SMS to your phone. Didn’t get it?", resend: "Send a new code", step: ["Step 1 of 2", "Step 2 of 2"], passHint: "8 characters or more.", showPass: "Show password", sentT: "Open your email to continue", sentEdit: ["Wrong email?", "Change it"], forgotAgain: "Send the link again", newPassT: "Choose a new password", newPassS: "Your account was created by the Qissa team. Choose your own password to continue.", newPass: "New password", newPass2: "Type it again", help: "Having trouble? Chat on WhatsApp", helpMsg: "Hi, I had a problem signing up on the Qissa website.", tips: ["Getting your account ready…", "Handling company paperwork in Bahrain since 2018.", "More than 800 projects set up with us.", "A professional office with the Ministry of Industry and Commerce.", "Qissa Business Services, closer to you."] },
  };
  const EYE = (m) => `<button class="meye" type="button" data-eye aria-pressed="false" aria-label="${m.showPass}"><svg class="eye-on" viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/></svg><svg class="eye-off" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4l16 16M9.9 5.8A9 9 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a17 17 0 0 1-2.6 3.3M6.3 7.4A16 16 0 0 0 2.5 12S6 18.5 12 18.5a9 9 0 0 0 4-.9"/></svg></button>`;
  const PASS = (m, a) => `<div class="mpw"><input class="mfi" type="password" dir="ltr" ${a} required minlength="8">${EYE(m)}</div>`;
  const HELP = (m) => `<a class="mhelp" href="${wa(m.helpMsg)}" target="_blank" rel="noopener">${WA_ICON}<span>${m.help}</span></a>`;
  // موافقة صريحة ومنفصلة: الأولى مطلوبة، والتسويق اختياري وغير مختار
  const MKT = (m) => `<label class="mrem mck"><input type="checkbox" name="marketing"><span>${m.mkt}</span></label>`;
  const AGREE = (m, pre) => `<label class="mrem mck"><input type="checkbox" name="agree"><span>${m.agree[0]} <a href="${pre}/terms/" target="_blank" rel="noopener">${m.agree[1]}</a> ${m.agree[2]} <a href="${pre}/privacy/" target="_blank" rel="noopener">${m.agree[3]}</a>.</span></label>`;
  const FIELDS = (m, px) => `<span class="mfl">${m.kind}</span><div class="mkind" role="radiogroup" aria-label="${m.kind}"><label><input type="radio" name="kind" value="est" required><span>${m.est}</span></label><label><input type="radio" name="kind" value="co"><span>${m.co}</span></label></div>
    <label class="mfl" for="${px}-company">${m.company}</label><input class="mfi" id="${px}-company" name="company" autocomplete="organization" required>
    <label class="mfl" for="${px}-cr">${m.cr}</label><input class="mfi" id="${px}-cr" name="cr" dir="ltr" inputmode="numeric" placeholder="123456-1" required>
    <label class="mfl" for="${px}-phone">${m.phone}</label>
    <div class="mphone"><span>+973</span><input class="mfi" id="${px}-phone" name="phone" inputmode="numeric" autocomplete="tel-national" required></div>
    <div class="motp" data-otp hidden><label class="mfl" for="${px}-code">${m.code}</label><input class="mfi mcode" id="${px}-code" name="code" dir="ltr" inputmode="numeric" autocomplete="one-time-code" placeholder="••••••">
    <p class="mnote2">${m.codeS} <a href="#" data-resend>${m.resend}</a></p></div>`;
  for (const lang of ["ar", "en"]) {
    const L = t[lang], m = MT[lang], pre = lang === "ar" ? "" : "/en";
    const page = (slug, title, body) => {
      const path = { ar: `/${slug}/`, en: `/en/${slug}/` };
      const dir = lang === "ar" ? join(ROOT, slug) : join(ROOT, "en", slug);
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, "index.html"), head(L, "home", path, { title: `${title} | ${m.brand}`, desc: m.desc }).replace(/<link rel="canonical"[^>]*>/, '<meta name="robots" content="noindex">').replace(/<link rel="alternate"[^>]*>/g, "") + header(L, "", path) + `<main id="main">${pre0(m)}<noscript><style>[data-members]{display:none}</style><p class="wrap" style="padding-block:130px 60px;font-size:18px">${m.noJs} <a href="https://wa.me/97338177593" dir="ltr">38177593</a></p></noscript>${body}</main>` + footer(L) + cfg + end());
    };
    page("join", m.joinT, `<section class="mm"><div class="mcard" data-members="join">
  <div class="msteps" data-only="signup"><i class="on"></i><i></i><b>${m.step[0]}</b></div>
  <h1 data-only="signup">${m.joinT}</h1><h1 data-only="login" hidden>${m.loginT}</h1><h1 data-only="forgot" hidden>${m.forgotT}</h1>
  <p class="msub" data-only="signup">${m.joinS}</p><p class="msub" data-only="login" hidden>${m.loginS}</p><p class="msub" data-only="forgot" hidden>${m.forgotS}</p>
  ${FAIL(m)}
  <div data-only="signup login"><button class="gbtn" type="button" data-google onclick="qissaHold()">${G}<span>${m.google}</span></button>
  <div class="mor">${m.or}</div></div>
  <div class="msent" data-only="sent" hidden><span class="menv"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 6.5l8.5 6.5 8.5-6.5"/></svg></span><h1 tabindex="-1" data-sent-title>${m.sentT}</h1><p data-sent-text role="status"></p></div>
  <form method="post" onsubmit="return qissaHold()" data-only="signup login forgot" novalidate>
    <div data-only="signup"><label class="mfl" for="m-name">${m.name}</label><input class="mfi" id="m-name" name="name" autocomplete="name"></div>
    <label class="mfl" for="m-email">${m.email}</label><input class="mfi" id="m-email" name="email" type="email" dir="ltr" autocomplete="email" required>
    <div data-only="signup login"><label class="mfl" for="m-pass">${m.pass}</label>${PASS(m, 'id="m-pass" name="password" autocomplete="new-password"')}<p class="mhint" data-only="signup">${m.passHint}</p>
    <p class="mforgot" data-only="login" hidden><a href="#forgot" data-mode="forgot">${m.forgot}</a></p>
    <label class="mrem"><input type="checkbox" data-remember checked><span>${m.remember}</span></label></div>
    <div data-only="signup" data-consent>${AGREE(m, pre)}${MKT(m)}</div>
    <button class="mbtn" type="submit" data-submit>${m.create}</button>
  </form>
  <p class="mmsg" data-msg role="status"></p>
  <p class="mnote" data-mail-again hidden><a href="#">${m.mailAgain}</a></p>
  <p class="mnote" data-forgot-again hidden><a href="#">${m.forgotAgain}</a></p>
  <p class="mnote" data-only="sent" hidden>${m.sentEdit[0]} <a href="#" data-edit-mail>${m.sentEdit[1]}</a></p>
  <p class="mnote" data-only="forgot" hidden><a href="#login" data-mode="login">${m.backLogin}</a></p>
  <p class="mnote" data-only="signup">${m.have} <a href="#login" data-mode="login">${m.loginT}</a></p>
  <p class="mnote" data-only="login" hidden>${m.nohave} <a href="#" data-mode="signup">${m.signupNow}</a></p>
  ${HELP(m)}
</div></section>`);
    page("account", m.accountT, `<section class="mm" data-members="account" data-svc="${m.svcU}">
  <div class="mcard" data-step="phone" hidden>
    <div class="msteps"><i class="on"></i><i class="on"></i><b>${m.step[1]}</b></div>
    <h1>${m.last}</h1><p class="msub mneed" data-need hidden>${m.need}</p><p class="msub mwhy">${m.why[0]} <a href="${pre}/privacy/" target="_blank" rel="noopener">${m.why[1]}</a>.</p>
    <p class="msub2" data-acct></p><form data-phone-form method="post" onsubmit="return qissaHold()" novalidate>${FIELDS(m, "m")}
    <div data-consent hidden>${AGREE(m, pre)}${MKT(m)}</div>
    <button class="mbtn" type="submit">${m.next}</button></form>
    <p class="mmsg" data-msg role="status"></p>
    <p class="mnote"><a href="#" data-cancel>${m.out}</a></p>
    ${HELP(m)}
  </div>
  <div class="mcard" data-step="password" hidden>
    <h1>${m.newPassT}</h1><p class="msub2" style="color:var(--navy)" data-pass-sub data-recovery="${m.recS}">${m.newPassS}</p>
    <p class="msub2" data-acct></p><form data-pass-form method="post" onsubmit="return qissaHold()" novalidate><label class="mfl" for="np1">${m.newPass}</label>${PASS(m, 'id="np1" name="p1" autocomplete="new-password"')}<p class="mhint">${m.passHint}</p>
    <label class="mfl" for="np2">${m.newPass2}</label>${PASS(m, 'id="np2" name="p2" autocomplete="new-password"')}
    <button class="mbtn" type="submit">${m.save}</button></form>
    <p class="mmsg" data-msg role="status"></p>
    <p class="mnote"><a href="#" data-cancel>${m.out}</a></p>
    ${HELP(m)}
  </div>
  <div class="mcard" data-step="consent" hidden>
    <h1>${m.okT}</h1><p class="msub">${m.okS}</p>
    <p class="msub2" data-acct></p><form data-consent-form method="post" onsubmit="return qissaHold()" novalidate>${AGREE(m, pre)}${MKT(m)}
    <button class="mbtn" type="submit">${m.okB}</button></form>
    <p class="mmsg" data-msg role="status"></p>
    <p class="mnote"><a href="#" data-cancel>${m.out}</a></p>
    <p class="mnote mdel"><a href="${wa(m.delMsg)}" target="_blank" rel="noopener">${m.del}</a></p>
    ${HELP(m)}
  </div>
  <div class="mcard" data-step="switch" hidden>
    <h1>${m.swT}</h1><p class="msub" data-switch-text></p>
    <button class="mbtn" type="button" data-stay>${m.stay}</button>
    <p class="mnote"><a href="#" data-switch>${m.sw}</a></p>
  </div>
  <div class="mem" data-step="home" hidden>
    <h1 data-hello>${m.hello}</h1><p class="msub2" data-me></p>
    <div class="mgrid">
      <a class="mtile mtile--main" href="${m.svcU}"><div><b>${m.svc}</b><span>${m.svcS}</span></div>${icon("arrow", "ic ic--dir")}</a>
      <a class="mtile mtile--side" href="#profile" data-open-profile><b>${m.prof}</b><span>${m.profS}</span></a>
      <a class="mtile mtile--side mtile--team" href="#" data-team hidden><b>${m.teamP}</b><span>${m.teamS}</span></a>
      <a class="mtile mtile--side mtile--out" href="#" data-logout><b>${m.out}</b><span>${m.outS}</span></a>
    </div>
    <p class="mmsg" data-team-msg hidden data-no="${m.teamNo}" data-phone="${m.teamPhone}" data-err="${m.teamErr}"></p>
    <form data-team-form method="post" action="https://qissa-team.qissa-clearance.workers.dev/api/auth/staff-login" hidden><input type="hidden" name="access_token"></form>
  </div>
  <div class="mcard" data-step="profile" hidden>
    <h1>${m.prof}</h1>
    <form data-profile-form method="post" onsubmit="return qissaHold()" novalidate><label class="mfl" for="p-name">${m.name}</label><input class="mfi" id="p-name" name="name" autocomplete="name" required>
    ${FIELDS(m, "p")}
    ${MKT(m)}
    <button class="mbtn" type="submit">${m.save}</button></form>
    <p class="mmsg" data-msg role="status"></p>
    <p class="mnote"><a href="#" data-back>${m.back}</a></p>
    <p class="mnote mdel"><a href="${wa(m.delMsg)}" target="_blank" rel="noopener">${m.del}</a></p>
  </div>
  <div data-step="loading">${FAIL(m)}<span class="mspin" data-busy aria-hidden="true"></span><p class="mtip" data-busy data-tips='${JSON.stringify(m.tips).replace(/'/g, "&#39;")}' aria-live="polite">${m.tips[0]}</p><p class="mmsg" data-msg role="status"></p></div>
</section>`);
  }
}
{ const ver = (f) => (readFileSync(f, "utf8").match(/POLICY = "([^"]+)"/) || [])[1]; if (!ver(join(SRC, "assets", "members.js")) || ver(join(SRC, "assets", "members.js")) !== ver(join(ROOT, "assets", "js", "scope.js"))) throw new Error("POLICY مختلف بين members.js وscope.js"); }
copyFileSync(join(SRC, "assets", "members.js"), join(ROOT, "assets", "js", "members.js"));
copyFileSync(join(SRC, "assets", "signin.js"), join(ROOT, "assets", "js", "signin.js"));
copyFileSync(join(SRC, "assets", "supabase.js"), join(ROOT, "assets", "js", "supabase.js"));
const BOTS = ["Googlebot", "Bingbot", "OAI-SearchBot", "GPTBot", "PerplexityBot", "Google-Extended", "*"];
writeFileSync(join(ROOT, "robots.txt"), BOTS.map((b) => `User-agent: ${b}\nAllow: /\nDisallow: /_source/\nDisallow: /_redirect-qissaclearance/\nDisallow: /account/\nDisallow: /join/\nDisallow: /en/account/\nDisallow: /en/join/\n`).join("\n") + `\nSitemap: ${site.domain}/sitemap.xml\n`);
console.log("تم بناء", urls.length, "صفحة في", ROOT, TRACK ? (GA4 ? `| التتبع شغال (${GA4})` : "| معاينة التتبع (بدون جوجل)") : "| بدون تتبع (ga4Id فاضي)");
/* llms.txt: تعريف قصير بقصة وروابط الخدمات والأدلة لمحركات الذكاء الاصطناعي */
{
  const D = site.domain, list = (kind, lang) => SEO.filter((p) => p.kind === kind && p.lang === lang).map((p) => `- [${p.h1.replace(/<[^>]+>/g, "")}](${D}${p.path}): ${p.desc}`).join("\n");
  writeFileSync(join(ROOT, "llms.txt"), `# قصة لخدمات الأعمال - Qissa Business Services

> مكتب محترف لدى وزارة الصناعة والتجارة في البحرين. نأسّس الشركات ونخلّص معاملاتها الحكومية: السجل التجاري، وتصاريح العمل، وتمكين، والتأمينات الاجتماعية، والبلدية، ووزارة الصحة، وضريبة القيمة المضافة. من ٢٠١٨، وأكثر من ٨٠٠ مشروع.
> A professional office with the Ministry of Industry and Commerce in Bahrain. We set up companies and handle their government paperwork. Serving Bahrain since 2018, with more than 800 projects.

- WhatsApp / واتساب: 38177593 (https://wa.me/${site.whatsapp})
- Address / العنوان: Office 51, Building 2791, Road 5764, Block 457, Bu Quwah, Kingdom of Bahrain
- Hours / الدوام: Sunday–Thursday, 8:00–4:00 (Bahrain time) · الأحد–الخميس ٨:٠٠–٤:٠٠
- Website: ${D}/ · English: ${D}/en/
- CR / السجل التجاري: ${site.cr}
- Formerly / سابقاً: قصة للتخليص - Qissa Clearance

## الخدمات (عربي)
${list("service", "ar")}

## Services (English)
${list("service", "en")}

## الأدلة (عربي)
${list("guide", "ar")}

## Guides (English)
${list("guide", "en")}

## Optional
- [Sitemap](${D}/sitemap.xml)
`);
}
