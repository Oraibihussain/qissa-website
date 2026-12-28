/* دخول المشتركين: التسجيل بجوجل أو بالإيميل، ورقم التلفون إجباري قبل الخدمات.
   الحسابات والبيانات في Supabase (جدول member_profiles وmember_activity)، وما تنحفظ في المستودع.
   SUPABASE_URL وSUPABASE_ANON مفتاح عام (anon) مسموح يكون في الصفحة؛ الحماية من قواعد RLS في القاعدة. */
(function () {
  const EN = document.documentElement.lang === "en";
  const P = EN ? "/en" : "";
  const D = {"التسجيل يشتغل قريباً.": "Sign up is coming soon.", "إنشاء الحساب": "Create account", "تسجيل الدخول": "Sign in", "ما قدرنا نفتح جوجل. جرّب مرة ثانية.": "Couldn't open Google. Please try again.", "كلمة السر لازم ٨ حروف أو أكثر.": "Password must be at least 8 characters.", "هذا الإيميل مسجّل عندنا. سجّل دخول.": "This email is already registered. Please sign in.", "صار خطأ، جرّب مرة ثانية.": "Something went wrong. Please try again.", "أرسلنا لك إيميل تأكيد. افتحه واضغط الرابط عشان تكمّل.": "We sent you a confirmation email. Open it and tap the link to continue.", "الإيميل أو كلمة السر غلط.": "Wrong email or password.", "اكتب اسمك.": "Enter your name.", "اكتب اسم الشركة.": "Enter the company name.", "اكتب رقم السجل مثل 123456-1.": "Enter the CR number, like 123456-1.", "اكتب رقم بحريني من ٨ أرقام.": "Enter an 8-digit Bahraini number.", "انحفظ.": "Saved.", "هلا": "Hello"};
  const tr = (a) => (EN && D[a]) || a;
  const cfg = window.QISSA_MEMBERS || {};
  const root = document.querySelector("[data-members]");
  if (!root) return;
  const view = root.getAttribute("data-members");
  const $ = (s) => root.querySelector(s);
  const msg = (t, bad) => { const all = [...root.querySelectorAll("[data-msg]")]; const m = all.find((x) => x.offsetParent !== null) || all[0]; if (m) { m.textContent = t || ""; m.classList.toggle("is-bad", !!bad); } };
  if (!cfg.url || !cfg.anon || !window.supabase) { msg(tr("التسجيل يشتغل قريباً."), true); return; }
  const sb = window.supabase.createClient(cfg.url, cfg.anon);
  const home = P + "/account/";

  async function profile(uid) {
    const { data } = await sb.from("member_profiles").select("*").eq("id", uid).maybeSingle();
    return data;
  }
  async function log(action, details) {
    const { data: { user } } = await sb.auth.getUser();
    if (user) await sb.from("member_activity").insert({ user_id: user.id, action, details: details || {} });
  }
  window.qissaLog = log;

  if (view === "join") {
    let mode = "signup";
    const setMode = (m) => {
      mode = m;
      root.querySelectorAll("[data-only]").forEach((el) => { el.hidden = el.getAttribute("data-only") !== m; });
      $("[data-submit]").textContent = m === "signup" ? tr("إنشاء الحساب") : tr("تسجيل الدخول");
      msg("");
    };
    root.querySelectorAll("[data-mode]").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); setMode(a.getAttribute("data-mode")); }));
    if (location.hash === "#login") setMode("login");
    sb.auth.getSession().then(({ data }) => { if (data.session) location.replace(home); });
    $("[data-google]").addEventListener("click", async () => {
      const { error } = await sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: location.origin + home } });
      if (error) msg(tr("ما قدرنا نفتح جوجل. جرّب مرة ثانية."), true);
    });
    $("form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const f = e.target, email = f.email.value.trim(), password = f.password.value;
      const btn = $("[data-submit]"); btn.disabled = true; msg("");
      try {
        if (mode === "signup") {
          if (password.length < 8) { msg(tr("كلمة السر لازم ٨ حروف أو أكثر."), true); return; }
          const { data, error } = await sb.auth.signUp({ email, password, options: { data: { full_name: f.name.value.trim() }, emailRedirectTo: location.origin + home } });
          if (error) { msg(error.message.includes("registered") ? tr("هذا الإيميل مسجّل عندنا. سجّل دخول.") : tr("صار خطأ، جرّب مرة ثانية."), true); return; }
          if (data.session) location.replace(home); else msg(tr("أرسلنا لك إيميل تأكيد. افتحه واضغط الرابط عشان تكمّل."));
        } else {
          const { error } = await sb.auth.signInWithPassword({ email, password });
          if (error) { msg(tr("الإيميل أو كلمة السر غلط."), true); return; }
          location.replace(home);
        }
      } finally { btn.disabled = false; }
    });
  }

  if (view === "account") {
    const show = (name) => root.querySelectorAll("[data-step]").forEach((el) => { el.hidden = el.getAttribute("data-step") !== name; });
    (async () => {
      const { data: { session } } = await sb.auth.getSession();
      if (!session) { location.replace(P + "/join/#login"); return; }
      const u = session.user;
      let p = await profile(u.id);
      const name = (p && p.full_name) || u.user_metadata.full_name || u.user_metadata.name || "";
      const prov = (u.app_metadata && u.app_metadata.provider) || "email";
      const read = (f) => {
        const phone = f.phone.value.replace(/\D/g, "").replace(/^973/, ""), cr = f.cr.value.trim().replace(/\s/g, ""), company = f.company.value.trim();
        if (f.name && !f.name.value.trim()) return msg(tr("اكتب اسمك."), true);
        if (company.length < 2) return msg(tr("اكتب اسم الشركة."), true);
        if (!/^\d{3,7}(-\d{1,3})?$/.test(cr)) return msg(tr("اكتب رقم السجل مثل 123456-1."), true);
        if (!/^[136]\d{7}$/.test(phone)) return msg(tr("اكتب رقم بحريني من ٨ أرقام."), true);
        return { company_name: company, cr_number: cr, phone: "+973" + phone };
      };
      const fill = (f, q) => {
        if (f.name) f.name.value = (q && q.full_name) || name;
        f.company.value = (q && q.company_name) || ""; f.cr.value = (q && q.cr_number) || "";
        f.phone.value = q && q.phone ? q.phone.replace(/^\+973/, "") : "";
      };
      if (!p || !p.phone || !p.company_name || !p.cr_number) {
        show("phone");
        const f = $("[data-phone-form]"); fill(f, p);
        f.addEventListener("submit", async (e) => {
          e.preventDefault();
          const v = read(f); if (!v) return;
          const row = Object.assign({ id: u.id, email: u.email, full_name: name, provider: prov }, v);
          const { error } = await sb.from("member_profiles").upsert(row);
          if (error) { msg(tr("صار خطأ، جرّب مرة ثانية."), true); return; }
          await log("signup_complete", { company: v.company_name, cr: v.cr_number });
          location.reload();
        });
        return;
      }
      const pf = $("[data-profile-form]");
      const openProfile = () => { fill(pf, p); show("profile"); };
      root.querySelector("[data-open-profile]").addEventListener("click", (e) => { e.preventDefault(); openProfile(); });
      root.querySelector("[data-back]").addEventListener("click", (e) => { e.preventDefault(); show("home"); });
      if (location.hash === "#profile") setTimeout(openProfile, 0);
      pf.addEventListener("submit", async (e) => {
        e.preventDefault();
        const v = read(pf); if (!v) return;
        v.full_name = pf.name.value.trim();
        const { error } = await sb.from("member_profiles").update(v).eq("id", u.id);
        if (error) { msg(tr("صار خطأ، جرّب مرة ثانية."), true); return; }
        const before = { company: p.company_name, cr: p.cr_number, phone: p.phone, name: p.full_name };
        await log("profile_update", { before, after: { company: v.company_name, cr: v.cr_number, phone: v.phone, name: v.full_name } });
        p = Object.assign(p, v); msg(tr("انحفظ."));
        $("[data-me]").textContent = [p.full_name, p.company_name, p.cr_number].filter(Boolean).join(" · ");
      });
      $("[data-hello]").textContent = name ? tr("هلا") + " " + name.split(" ")[0] : tr("هلا");
      $("[data-me]").textContent = [p.full_name, p.company_name, p.cr_number].filter(Boolean).join(" · ");
      show("home");
      sb.from("member_profiles").update({ last_seen: new Date().toISOString() }).eq("id", u.id);
    })();
    const out = $("[data-logout]");
    if (out) out.addEventListener("click", async (e) => { e.preventDefault(); await sb.auth.signOut(); location.replace(P + "/"); });
  }
})();
