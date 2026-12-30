/* المشترك الداخل: زر الدخول فوق يصير اسمه، وقائمة وحدة في كل الصفحات: خدماتي، حسابي، تسجيل الخروج.
   في الكمبيوتر تنفتح تحت الاسم، وفي الجوال تطلع أول قائمة ☰ */
(window.qissaSignin = () => {
  try {
    const re = /^sb-.+-auth-token$/;
    const st = localStorage.getItem("qissa:remember") !== "0" ? localStorage : sessionStorage, k = Object.keys(st).find((x) => re.test(x));
    if (!k) return;
    const s = JSON.parse(st.getItem(k) || "null");
    const u = s && (s.user || (s.currentSession && s.currentSession.user));
    if (!u || !s.refresh_token) return;
    let p = null;
    try { p = JSON.parse(sessionStorage.getItem("qissa:m:" + u.id) || localStorage.getItem("qissa:m:" + u.id) || "null"); } catch (e) {}
    const m = u.user_metadata || {};
    const full = ((p && p.full_name) || m.full_name || m.name || "").trim();
    const first = full.split(/\s+/)[0];
    const en = document.documentElement.lang === "en";
    const P = en ? "/en" : "";
    const LINKS = [[en ? "/my-services/en/" : "/my-services/", en ? "My services" : "خدماتي"], [P + "/account/", en ? "My account" : "حسابي"], [P + "/account/#out", en ? "Sign out" : "تسجيل الخروج", "umenu__out"]];
    const out = (l) => l.addEventListener("click", (e) => { if (window.qissaLogout) { e.preventDefault(); window.qissaLogout(); } });
    const nav = document.querySelector("[data-nav]");
    if (nav && !nav.querySelector(".nav__me")) {
      nav.classList.add("has-me");
      nav.prepend(...LINKS.map(([h, x, c]) => { const l = document.createElement("a"); l.href = h; l.textContent = x; l.className = "nav__me"; if (c) { l.classList.add("nav__out"); out(l); } return l; }));
    }
    document.querySelectorAll("a.signin").forEach((a) => {
      a.href = (en ? "/en" : "") + "/account/";
      a.classList.add("is-in");
      const sp = a.querySelector("span");
      if (sp) sp.textContent = first || (en ? "My account" : "حسابي");
      if (full) a.title = full;
      if (a.dataset.menu) return;
      a.dataset.menu = "1";
      a.setAttribute("aria-haspopup", "menu"); a.setAttribute("aria-expanded", "false");

      const w = document.createElement("div"); w.className = "umenu-w";
      a.parentNode.insertBefore(w, a); w.appendChild(a);
      const m = document.createElement("div"); m.className = "umenu"; m.setAttribute("role", "menu"); m.hidden = true;
      LINKS.forEach(([h, x, c]) => {
        const l = document.createElement("a"); l.href = h; l.textContent = x; l.setAttribute("role", "menuitem"); if (c) l.className = c; m.appendChild(l);
      });
      w.appendChild(m);
      out(m.querySelector(".umenu__out"));
      const set = (o) => { m.hidden = !o; a.setAttribute("aria-expanded", String(o)); };
      const hov = matchMedia("(hover: hover) and (pointer: fine)").matches;
      let tm;
      if (hov) {
        w.addEventListener("mouseenter", () => { clearTimeout(tm); set(true); });
        w.addEventListener("mouseleave", () => { tm = setTimeout(() => set(false), 180); });
        a.addEventListener("focus", () => set(true));
      } else {
        a.addEventListener("click", (e) => { e.preventDefault(); set(m.hidden); });
      }
      document.addEventListener("click", (e) => { if (!w.contains(e.target)) set(false); });
      document.addEventListener("keydown", (e) => { if (e.key === "Escape") set(false); });
    });
  } catch (e) {}
})();
