/* تخزين «خدماتي» لكل مشترك بروحه على نفس الجهاز.
   كل مفتاح يبدأ بـ qs:<رقم الحساب>: والزائر بدون دخول qs:guest: ، فما تطلع بيانات مشترك لمشترك ثاني. */
(function () {
  // نفس المكان اللي تختاره مكتبة الدخول («أبقني مسجّلاً» أو لا)
  const keepIn = () => { try { return localStorage.getItem("qissa:remember") !== "0"; } catch (e) { return true; } };
  const who = () => {
    for (const g of [keepIn() ? () => localStorage : () => sessionStorage]) {
      try {
        const S = g(), k = Object.keys(S).find((x) => /^sb-.+-auth-token$/.test(x));
        const s = k && JSON.parse(S.getItem(k)), u = s && (s.user || (s.currentSession && s.currentSession.user));
        if (u && u.id) return u;
      } catch (e) {}
    }
    return null;
  };
  const user = who();
  // مشترك ما وافق على السياسة للحين: نمر على «حسابي» يسأله مرة وحدة، ويرجع هني
  const POLICY = "2026-12-30", UM = (user && user.user_metadata) || {}; // نفس POLICY في members.js، والبناء يوقف لو اختلفوا
  if (user && (UM.privacy_version !== POLICY || UM.terms_version !== POLICY)) { try { sessionStorage.setItem("qissa:go", "1"); sessionStorage.setItem("qissa:to", location.hash); } catch (e) {} location.replace((document.documentElement.lang === "en" ? "/en" : "") + "/account/"); }
  // مشترك ما كمّل بيانات منشأته ورقمه: يتصفح «خدماتي» عادي، وأول ما يفتح خدمة نوديه يكمّلها مرة وحدة ويرجع لنفس الخدمة
  const TOOLS = ["visas", "forecast", "hire", "vs", "sio", "eos", "ot", "part", "quota", "cr"];
  const done = () => { try { const m = JSON.parse(sessionStorage.getItem("qissa:m:" + user.id) || localStorage.getItem("qissa:m:" + user.id) || "null") || {}, d = (x) => String(x || "").replace(/\D/g, ""); return !!(m.phone && m.company_name && m.cr_number && UM.entity_type && d(user.phone) && d(user.phone) === d(m.phone)); } catch (e) { return false; } };
  const gate = () => {
    if (!user || TOOLS.indexOf(location.hash.slice(1)) < 0 || done()) return false;
    try { sessionStorage.setItem("qissa:need", "1"); sessionStorage.setItem("qissa:to", location.hash); } catch (e) {}
    location.replace((document.documentElement.lang === "en" ? "/en" : "") + "/account/"); return true;
  };
  if (!gate()) addEventListener("hashchange", gate);
  const id = user ? user.id : "guest", pre = "qs:" + id + ":";
  // قائمة الزائر من النسخة القديمة (qs:visas:الاسم|المنشأة): ما تضيع، نسأله إذا هي له. وآخر وحدة استعملها أول
  const old = {
    key() {
      const last = String(localStorage.getItem("qs:visas:last") || "");
      return Object.keys(localStorage).filter((k) => {
        if (k.indexOf("qs:visas:") !== 0 || k === "qs:visas:last") return false;
        try { const o = JSON.parse(localStorage.getItem(k)); return !!(o && o.owner && Array.isArray(o.w) && o.w.length) && (!user || !o.owner.e) && !QS.guest.no(o); } catch (e) { return false; }
      }).sort((a, b) => (last.indexOf(b) >= 0) - (last.indexOf(a) >= 0))[0];
    },
    get() { try { const k = old.key(); return k ? JSON.parse(localStorage.getItem(k)) : null; } catch (e) { return null; } },
    del() { try { const k = old.key(); if (k) localStorage.removeItem(k); } catch (e) {} },
  };
  const QS = window.QS = {
    signedIn: !!user,
    keys(p) { try { return Object.keys(localStorage).filter((k) => k.indexOf(pre + p) === 0).map((k) => k.slice(pre.length)); } catch (e) { return []; } },
    get(k) { try { return JSON.parse(localStorage.getItem(pre + k) || "null"); } catch (e) { return null; } },
    set(k, v) { try { const t = JSON.stringify(v); localStorage.setItem(pre + k, t); return localStorage.getItem(pre + k) === t; } catch (e) { return false; } },
    del(k) { try { localStorage.removeItem(pre + k); } catch (e) {} },
    profile() { if (!user) return {}; try { return JSON.parse(sessionStorage.getItem("qissa:m:" + id) || localStorage.getItem("qissa:m:" + id) || "null") || {}; } catch (e) { return {}; } },
    // يتغيّر شي من بيانات نفس الحساب في صفحة ثانية مفتوحة
    onChange(f) { addEventListener("storage", (e) => { if (e.key && e.key.indexOf(pre) === 0) f(e.key.slice(pre.length)); }); },
    // قائمة انكتبت على هالجهاز بدون دخول: نعرضها على المشترك وهو يقرر إذا هي له
    guest: {
      no(g) { return String(QS.get("noguest") || "").split("|").indexOf(g.w.map((w) => w.id).join()) >= 0; },
      skip(g) { QS.set("noguest", [QS.get("noguest"), g.w.map((w) => w.id).join()].filter(Boolean).join("|")); },
      get() { return this.mine() || old.get(); },
      mine() { if (!user) return null; try { const g = "qs:guest:", k = JSON.parse(localStorage.getItem(g + "visas:last") || "null"), o = k && JSON.parse(localStorage.getItem(g + k) || "null"); return o && o.owner && Array.isArray(o.w) && o.w.length && !this.no(o) ? o : null; } catch (e) { return null; } },
      del() { if (!this.mine()) return old.del(); try { const g = "qs:guest:", k = JSON.parse(localStorage.getItem(g + "visas:last") || "null"); if (k) localStorage.removeItem(g + k); localStorage.removeItem(g + "visas:last"); } catch (e) {} },
    },
  };
  // بيانات النسخة التجريبية القديمة (بدون رقم حساب): ترجع لصاحبها إذا نفس الإيميل، وأرقام الحاسبات القديمة تنمسح
  try {
    const mail = String((user && user.email) || "").toLowerCase();
    const lastUsed = localStorage.getItem("qs:visas:last") || ""; // آخر منشأة فتحها تطلع هي الأولى
    Object.keys(localStorage).forEach((k) => {
      if (k.indexOf("qs:in:") === 0 || k === "qs:who") { localStorage.removeItem(k); return; }
      if (!mail || k.indexOf("qs:visas:") !== 0 || k === "qs:visas:last") return;
      const o = JSON.parse(localStorage.getItem(k) || "null");
      if (!o || !o.owner || String(o.owner.e || "").toLowerCase() !== mail) return;
      const nk = k.slice(3);
      if (QS.get(nk) || QS.set(nk, o)) { if (!QS.get("visas:last") || lastUsed.indexOf(k) >= 0) QS.set("visas:last", nk); localStorage.removeItem(k); }
    });
  } catch (e) {}
  // تغيّر الحساب في صفحة ثانية: نحدّث عشان ما تنحفظ بيانات الأول عند الثاني
  const check = () => { const u = who(); if ((u ? u.id : "guest") !== id) location.reload(); };
  addEventListener("storage", (e) => { if (!e.key || e.key === "qissa:remember" || /^sb-.+-auth-token$/.test(e.key)) check(); });
  addEventListener("pageshow", (e) => { if (e.persisted) check(); });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) check(); });
  // العدد بالعربي في مكان واحد: عامل واحد، عاملان، 5 عمال، 12 عاملاً، 100 عامل. والصيغة obl بعد «قبل» و«رسوم» (عاملين)
  const W = {
    worker: ["عامل واحد", "عاملان", "عاملين", "عمال", "عاملاً", "عامل"],
    day: ["يوم واحد", "يومان", "يومين", "أيام", "يوماً", "يوم"],
    month: ["شهر واحد", "شهران", "شهرين", "أشهر", "شهراً", "شهر"],
    year: ["سنة واحدة", "سنتان", "سنتين", "سنوات", "سنة", "سنة"],
    hour: ["ساعة واحدة", "ساعتان", "ساعتين", "ساعات", "ساعة", "ساعة"],
    act: ["نشاط واحد", "نشاطان", "نشاطين", "أنشطة", "نشاطاً", "نشاط"],
    emp: ["موظف واحد", "موظفان", "موظفين", "موظفين", "موظفاً", "موظف"],
    bah: ["بحرينياً واحداً إضافياً", "بحرينيَّين إضافيَّين", "بحرينيَّين إضافيَّين", "بحرينيين إضافيين", "بحرينياً إضافياً", "بحريني إضافي"],
    frn: ["عامل أجنبي واحد", "عاملين أجنبيين", "عاملين أجنبيين", "عمال أجانب", "عاملاً أجنبياً", "عامل أجنبي"],
  };
  QS.word = (n, k) => { const w = W[k], r = n % 100; return n % 1 ? w[4] : r >= 3 && r <= 10 ? w[3] : r > 10 ? w[4] : w[5]; };
  QS.count = (n, k, obl) => n === 1 ? W[k][0] : n === 2 ? W[k][obl ? 2 : 1] : n.toLocaleString("en-US", { maximumFractionDigits: 1 }) + "\u00a0" + QS.word(n, k);
})();
