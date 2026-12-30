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
  const user = who(), id = user ? user.id : "guest", pre = "qs:" + id + ":";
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
      get() { if (!user) return null; try { const g = "qs:guest:", k = JSON.parse(localStorage.getItem(g + "visas:last") || "null"), o = k && JSON.parse(localStorage.getItem(g + k) || "null"); return o && o.owner && Array.isArray(o.w) && o.w.length ? o : null; } catch (e) { return null; } },
      del() { try { const g = "qs:guest:", k = JSON.parse(localStorage.getItem(g + "visas:last") || "null"); if (k) localStorage.removeItem(g + k); localStorage.removeItem(g + "visas:last"); } catch (e) {} },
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
  // زر الاسم فوق: يطلع للمشترك الداخل بس، ويفتح حسابه
  const EN = document.documentElement.lang === "en";
  // الملف يتحمّل آخر الصفحة وقبل sv.js، فالهيدر موجود
  {
    const P = EN ? "/en" : "";
    document.querySelectorAll("a.signin").forEach((a) => { a.classList.toggle("is-in", QS.signedIn); a.href = P + (QS.signedIn ? "/account/" : "/join/#login"); });
    const nav = document.querySelector("[data-nav]"), wa = nav && nav.querySelector(".nav__wa");
    if (nav && QS.signedIn) [[P + "/account/", EN ? "My account" : "حسابي"], [P + "/account/#out", EN ? "Sign out" : "تسجيل الخروج"]].forEach(([h, t]) => { const l = document.createElement("a"); l.href = h; l.textContent = t; l.className = "nav__me"; nav.insertBefore(l, wa); });
  }
})();
