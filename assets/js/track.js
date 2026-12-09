/* قصة لخدمات الأعمال | الموافقة على الكوكيز وتتبع ضغطات التواصل
   - المصدر هني (src/assets/track.js)، و build.js ينسخه إلى site/assets/js/track.js
   - Consent Mode v2 بالنمط الأساسي: ولا طلب لجوجل قبل ما الزائر يضغط «قبول»
   - بدون معرّف GA4 صحيح (معاينة محلية): الأحداث تطلع في الكونسول بس، وما يتحمّل gtag
   - ولا بيانات شخصية: نوع الزر ومكانه ونوع الصفحة واللغة بس */
(() => {
  "use strict";
  const d = document, w = window;
  const me = d.currentScript || d.querySelector("script[data-ga4]");
  const ID = ((me && me.dataset.ga4) || "").trim();
  const PREVIEW = !/^G-[A-Z0-9]+$/.test(ID);
  const KEY = "qissa-consent", MAX_AGE = 365 * 864e5; /* نعيد السؤال بعد سنة */
  const banner = d.querySelector("[data-cc-banner]");

  /* ---------- الاختيار ---------- */
  const read = () => {
    try {
      const v = JSON.parse(localStorage.getItem(KEY));
      if (v && (v.s === "granted" || v.s === "denied") && Date.now() - v.t < MAX_AGE) return v.s;
    } catch (e) { /* التخزين مقفول: نعتبره ما اختار */ }
    return null;
  };
  const save = (s) => { try { localStorage.setItem(KEY, JSON.stringify({ s, t: Date.now() })); } catch (e) { /* تجاهل */ } };
  let state = read(), loaded = false;

  /* ---------- تحميل GA4 بعد الموافقة بس ---------- */
  const load = () => {
    if (loaded) return;
    loaded = true;
    if (PREVIEW) { console.info("[qissa-track] معاينة: الموافقة انحفظت، وما تحمّل شي من جوجل"); return; }
    w.dataLayer = w.dataLayer || [];
    w.gtag = function () { w.dataLayer.push(arguments); };
    w.gtag("consent", "default", { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "denied" });
    w.gtag("consent", "update", { analytics_storage: "granted" });
    w.gtag("js", new Date());
    w.gtag("config", ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
    const s = d.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(ID);
    d.head.appendChild(s);
  };

  /* مسح كوكيز GA لما الزائر يسحب موافقته */
  const clearCookies = () => {
    const host = location.hostname, root = "." + host.split(".").slice(-2).join(".");
    const domains = ["", host, "." + host, root];
    d.cookie.split(";").forEach((c) => {
      const n = c.split("=")[0].trim();
      if (/^(_ga|_ga_.+|_gid|_gat.*)$/.test(n)) domains.forEach((dm) => { d.cookie = `${n}=; Max-Age=0; path=/${dm ? "; domain=" + dm : ""}`; });
    });
  };

  /* ---------- الشريط ---------- */
  const show = (focus) => {
    if (!banner) return;
    banner.hidden = false;
    if (focus) banner.querySelector("[data-cc-choice]")?.focus();
  };
  const hide = () => { if (banner) banner.hidden = true; };

  const choose = (s) => {
    const was = state;
    state = s;
    save(s);
    hide();
    if (s === "granted") return load();
    clearCookies();
    /* كان موافق والحين رفض: نوقف GA ونعيد تحميل الصفحة عشان ما يظل أي كود من جوجل شغال */
    if (was === "granted" && loaded) {
      if (!PREVIEW) w["ga-disable-" + ID] = true;
      location.reload();
    }
  };

  banner?.querySelectorAll("[data-cc-choice]").forEach((b) => b.addEventListener("click", () => choose(b.dataset.ccChoice)));
  d.querySelectorAll("[data-cc-open]").forEach((b) => b.addEventListener("click", () => show(true)));
  if (state === "granted") load();
  else if (!state) show(false);

  /* ---------- الأحداث ---------- */
  const lang = d.documentElement.lang || "";
  const pageType = d.querySelector(".phero--404") ? "not_found" : ((d.body.className.match(/\bpage-([a-z0-9]+)/) || [])[1] || "other");

  /* مكان الزر: الترتيب مهم. قائمة التنقل داخل الهيدر، فتنفحص قبله */
  const WHERE = [
    ["[data-cc-banner]", "consent_banner"],
    ["[data-nav]", "header_menu"],
    [".hdr", "header"],
    [".hero", "hero"],
    [".founder", "founder"],
    [".startup", "startup"],
    [".scard", "scenario"],
    [".svcb", "service"],
    [".band", "band"],
    [".ccards", "contact_cards"],
    [".mapcard", "contact_map"],
    [".ftr__map", "footer_map"],
    [".ftr", "footer"],
    [".fab", "floating"],
    [".legal", "privacy"],
    [".phero--404", "not_found"],
  ];
  const where = (el) => { for (const [sel, name] of WHERE) if (el.closest(sel)) return name; return "other"; };

  const kind = (url) => {
    if (/^https?:\/\/(wa\.me|api\.whatsapp\.com)\//i.test(url)) return "whatsapp_click";
    if (/^tel:/i.test(url)) return "phone_click";
    if (/^mailto:/i.test(url)) return "email_click";
    if (/^https?:\/\/(www\.)?google\.[a-z.]+\/maps\/dir\//i.test(url)) return "directions_click";
    if (/^https?:\/\/((www\.)?google\.[a-z.]+\/maps|maps\.google\.)/i.test(url)) return "map_open";
    return null;
  };

  /* حارس ضد التكرار: نفس الحدث من نفس المكان خلال ثانية ونص ينحسب مرة */
  const last = {};
  const send = (name, p) => {
    if (state !== "granted") return;
    const k = name + "|" + p.button_location, now = Date.now();
    if (last[k] && now - last[k] < 1500) return;
    last[k] = now;
    const params = Object.assign({ page_type: pageType, page_language: lang }, p);
    if (PREVIEW || typeof w.gtag !== "function") return console.info("[qissa-track]", name, params);
    w.gtag("event", name, params);
  };

  const onClick = (e) => {
    if (e.type === "auxclick" && e.button !== 1) return;
    const a = e.target.closest && e.target.closest("a[href]");
    if (!a) return;
    const name = kind(a.href);
    if (!name) return;
    const p = { button_location: where(a) };
    const svc = a.closest(".svcb[id]");
    if (svc) p.service_id = svc.id;
    send(name, p);
  };
  d.addEventListener("click", onClick, true);
  d.addEventListener("auxclick", onClick, true);

  /* نموذج التواصل: main.js يرسل هالحدث بعد ما يفتح الواتساب فعلاً (يعني بعد التحقق) */
  d.addEventListener("qissa:wa-form", (e) => send("whatsapp_click", { button_location: "form", service_id: (e.detail && e.detail.service) || "unknown" }));
})();
