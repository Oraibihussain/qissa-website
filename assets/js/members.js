/* دخول المشتركين: التسجيل بجوجل أو بالإيميل، ورقم التلفون إجباري قبل الخدمات.
   الحسابات والبيانات في Supabase (جدول member_profiles وmember_activity)، وما تنحفظ في المستودع.
   SUPABASE_URL وSUPABASE_ANON مفتاح عام (anon) مسموح يكون في الصفحة؛ الحماية من قواعد RLS في القاعدة. */
(function () {
  const cfg = window.QISSA_MEMBERS || {};
  const root = document.querySelector("[data-members]");
  if (!root) return;
  const view = root.getAttribute("data-members");
  const $ = (s) => root.querySelector(s);
  const msg = (t, bad) => { const all = [...root.querySelectorAll("[data-msg]")]; const m = all.find((x) => x.offsetParent !== null) || all[0]; if (m) { m.textContent = t || ""; m.classList.toggle("is-bad", !!bad); } };
  if (!cfg.url || !cfg.anon || !window.supabase) { msg("التسجيل يشتغل قريباً.", true); return; }
  const sb = window.supabase.createClient(cfg.url, cfg.anon);
  const home = "/account/";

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
      $("[data-submit]").textContent = m === "signup" ? "إنشاء الحساب" : "تسجيل الدخول";
      msg("");
    };
    root.querySelectorAll("[data-mode]").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); setMode(a.getAttribute("data-mode")); }));
    if (location.hash === "#login") setMode("login");
    sb.auth.getSession().then(({ data }) => { if (data.session) location.replace(home); });
    $("[data-google]").addEventListener("click", async () => {
      const { error } = await sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: location.origin + home } });
      if (error) msg("ما قدرنا نفتح جوجل. جرّب مرة ثانية.", true);
    });
    $("form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const f = e.target, email = f.email.value.trim(), password = f.password.value;
      const btn = $("[data-submit]"); btn.disabled = true; msg("");
      try {
        if (mode === "signup") {
          if (password.length < 8) { msg("كلمة السر لازم ٨ حروف أو أكثر.", true); return; }
          const { data, error } = await sb.auth.signUp({ email, password, options: { data: { full_name: f.name.value.trim() }, emailRedirectTo: location.origin + home } });
          if (error) { msg(error.message.includes("registered") ? "هذا الإيميل مسجّل عندنا. سجّل دخول." : "صار خطأ، جرّب مرة ثانية.", true); return; }
          if (data.session) location.replace(home); else msg("أرسلنا لك إيميل تأكيد. افتحه واضغط الرابط عشان تكمّل.");
        } else {
          const { error } = await sb.auth.signInWithPassword({ email, password });
          if (error) { msg("الإيميل أو كلمة السر غلط.", true); return; }
          location.replace(home);
        }
      } finally { btn.disabled = false; }
    });
  }

  if (view === "account") {
    const show = (name) => root.querySelectorAll("[data-step]").forEach((el) => { el.hidden = el.getAttribute("data-step") !== name; });
    (async () => {
      const { data: { session } } = await sb.auth.getSession();
      if (!session) { location.replace("/join/#login"); return; }
      const u = session.user;
      let p = await profile(u.id);
      const name = (p && p.full_name) || u.user_metadata.full_name || u.user_metadata.name || "";
      if (!p || !p.phone) {
        show("phone");
        $("[data-phone-form]").addEventListener("submit", async (e) => {
          e.preventDefault();
          const v = e.target.phone.value.replace(/\D/g, "");
          if (!/^[136]\d{7}$/.test(v)) { msg("اكتب رقم بحريني من ٨ أرقام.", true); return; }
          const row = { id: u.id, email: u.email, full_name: name, phone: "+973" + v, provider: (u.app_metadata && u.app_metadata.provider) || "email" };
          const { error } = await sb.from("member_profiles").upsert(row);
          if (error) { msg("صار خطأ، جرّب مرة ثانية.", true); return; }
          await log("signup_complete");
          location.reload();
        });
        return;
      }
      $("[data-hello]").textContent = name ? "هلا " + name.split(" ")[0] : "هلا";
      $("[data-me]").textContent = [p.full_name, u.email, p.phone].filter(Boolean).join(" · ");
      show("home");
      sb.from("member_profiles").update({ last_seen: new Date().toISOString() }).eq("id", u.id);
    })();
    const out = $("[data-logout]");
    if (out) out.addEventListener("click", async (e) => { e.preventDefault(); await sb.auth.signOut(); location.replace("/"); });
  }
})();
