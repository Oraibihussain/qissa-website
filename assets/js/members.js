/* دخول المشتركين: التسجيل بجوجل أو بالإيميل، ورقم التلفون إجباري قبل الخدمات.
   الحسابات والبيانات في Supabase (جدول member_profiles وmember_activity)، وما تنحفظ في المستودع.
   SUPABASE_URL وSUPABASE_ANON مفتاح عام (anon) مسموح يكون في الصفحة؛ الحماية من قواعد RLS في القاعدة. */
(function () {
  const en = (x) => String(x || "").replace(/[\u0660-\u0669]/g, (d) => d.charCodeAt(0) - 0x660).replace(/[\u06F0-\u06F9]/g, (d) => d.charCodeAt(0) - 0x6F0).replace(/[\u2010-\u2015\u2212]/g, "-");
  // رقم السجل: الرقم ثم شرطة ثم رقم الفرع بدون أصفار قبله (123456 1 أو 123456/01 تصير 123456-1)
  const normCR = (x) => { const t = en(x).trim().replace(/[\s\/\\._]+/g, "-").replace(/[^\d-]/g, "").replace(/-+/g, "-").replace(/^-|-$/g, ""); const m = t.match(/^(\d+)-(\d+)$/); return m ? m[1] + "-" + String(parseInt(m[2], 10)) : t; };
  const okCR = (x) => /^\d{3,7}-[1-9]\d{0,2}$/.test(x);
  const EN = document.documentElement.lang === "en";
  const P = EN ? "/en" : "";
  const D = {"هالسجل مضاف من قبل.": "This CR is already added.", "انضافت المنشأة.": "Business added.", "اكتب رقم السجل وبعده شرطة ورقم الفرع، مثل 123456-1.": "Enter the CR number, a dash, then the branch number, e.g. 123456-1.", "اختر نوع المنشأة: مؤسسة فردية أو شركة.": "Choose the business type: sole proprietorship or company.", "اكتب اسم المنشأة.": "Enter the business name.", "مؤسسة فردية": "Sole proprietorship", "شركة": "Company", "التسجيل يشتغل قريباً.": "Sign up is coming soon.", "إنشاء الحساب": "Create account", "تسجيل الدخول": "Sign in", "ما قدرنا نفتح جوجل. جرّب مرة ثانية.": "Couldn't open Google. Please try again.", "كلمة السر لازم ٨ حروف أو أكثر.": "Password must be at least 8 characters.", "هذا الإيميل مسجّل عندنا. سجّل دخول.": "This email is already registered. Please sign in.", "صار خطأ، جرّب مرة ثانية.": "Something went wrong. Please try again.", "أرسلنا لك إيميل تأكيد. افتحه واضغط الرابط عشان تكمّل.": "We sent you a confirmation email. Open it and tap the link to continue.", "الإيميل أو كلمة السر غلط.": "Wrong email or password.", "اكتب اسمك.": "Enter your name.", "اكتب اسم الشركة.": "Enter the company name.", "اكتب رقم السجل مثل 123456-1.": "Enter the CR number, like 123456-1.", "اكتب رقم بحريني من ٨ أرقام.": "Enter an 8-digit Bahraini number.", "انحفظ.": "Saved.", "هلا": "Hello", "اكتب الرمز من ٦ أرقام.": "Enter the 6-digit code.", "الرمز غلط أو انتهى. جرّب مرة ثانية.": "Wrong or expired code. Please try again.", "هذا الرقم مسجّل في حساب ثاني.": "This number is already used by another account.", "انتظر دقيقة وجرّب مرة ثانية.": "Please wait a minute and try again.", "ما قدرنا نرسل الرمز. جرّب مرة ثانية.": "Couldn't send the code. Please try again.", "أرسلنا الرمز إلى": "We sent the code to", "كلمتين السر مو نفس الشي.": "The two passwords don't match."};
  const tr = (a) => (EN && D[a]) || a;
  const cfg = window.QISSA_MEMBERS || {};
  const root = document.querySelector("[data-members]");
  if (!root) return;
  const view = root.getAttribute("data-members");
  const $ = (s) => root.querySelector(s);
  const msg = (t, bad) => { const all = [...root.querySelectorAll("[data-msg]")]; const m = all.find((x) => x.offsetParent !== null) || all[0]; if (m) { m.textContent = t || ""; m.classList.toggle("is-bad", !!bad); } };
  if (!cfg.url || !cfg.anon || !window.supabase) { msg(tr("التسجيل يشتغل قريباً."), true); return; }
  // «خلّني داخل»: إذا انشال الصح، الدخول ينحفظ في sessionStorage ويروح لما يتسكّر المتصفح
  const remembered = () => { try { return localStorage.getItem("qissa:remember") !== "0"; } catch (e) { return true; } };
  const mk = () => window.supabase.createClient(cfg.url, cfg.anon, { db: { schema: "members" }, auth: { storage: remembered() ? window.localStorage : window.sessionStorage } });
  let sb = mk();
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
    window.addEventListener("hashchange", () => setMode(location.hash === "#login" ? "login" : "signup"));
    sb.auth.getSession().then(({ data }) => { if (data.session) location.replace(home); });
    const rem = $("[data-remember]");
    if (rem) rem.checked = remembered();
    const useRemember = () => { if (!rem) return; try { if (rem.checked) localStorage.removeItem("qissa:remember"); else localStorage.setItem("qissa:remember", "0"); } catch (e) {} sb = mk(); };
    $("[data-google]").addEventListener("click", async () => {
      useRemember();
      const { error } = await sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: location.origin + home } });
      if (error) msg(tr("ما قدرنا نفتح جوجل. جرّب مرة ثانية."), true);
    });
    $("form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const f = e.target, email = f.email.value.trim(), password = f.password.value;
      const btn = $("[data-submit]"); btn.disabled = true; msg(""); useRemember();
      try {
        if (mode === "signup") {
          if (password.length < 8) { msg(tr("كلمة السر لازم ٨ حروف أو أكثر."), true); return; }
          const { data, error } = await sb.auth.signUp({ email, password, options: { data: { full_name: f.name.value.trim(), lang: document.documentElement.lang === "en" ? "en" : "ar" }, emailRedirectTo: location.origin + home } });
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
    // جمل تتبدّل وقت التحميل
    const tip = $("[data-tips]");
    if (tip) {
      let list = []; try { list = JSON.parse(tip.getAttribute("data-tips")); } catch (e) {}
      let i = 0;
      const tick = setInterval(() => {
        if (tip.closest("[data-step]").hidden || list.length < 2) { clearInterval(tick); return; }
        tip.classList.add("is-out");
        setTimeout(() => { i = (i + 1) % list.length; tip.textContent = list[i]; tip.classList.remove("is-out"); }, 350);
      }, 2600);
    }
    (async () => {
      const { data: { session } } = await sb.auth.getSession();
      if (!session) { location.replace(P + "/join/#login"); return; }
      let u = session.user;
      // نعرض آخر نسخة محفوظة على الجهاز على طول، ونجيب الجديدة من القاعدة
      const ck = "qissa:m:" + u.id;
      const keep = (x) => { try { if (x) localStorage.setItem(ck, JSON.stringify(x)); } catch (e) {} if (window.qissaSignin) window.qissaSignin(); };
      let p = null; try { p = JSON.parse(localStorage.getItem(ck) || "null"); } catch (e) {}
      const fresh = profile(u.id).then((x) => { keep(x); return x; });
      if (!p) p = await fresh; else fresh.then((x) => { if (x) Object.assign(p, x); });
      // حساب سوّاه الفريق: أول دخول لازم يختار كلمة سر خاصة فيه
      if (u.user_metadata && u.user_metadata.must_change_password) {
        show("password");
        const pf0 = $("[data-pass-form]");
        pf0.addEventListener("submit", async (e) => {
          e.preventDefault();
          const a = pf0.p1.value, b = pf0.p2.value;
          if (a.length < 8) return msg(tr("كلمة السر لازم ٨ حروف أو أكثر."), true);
          if (a !== b) return msg(tr("كلمتين السر مو نفس الشي."), true);
          const btn = pf0.querySelector("button"); btn.disabled = true;
          const { error } = await sb.auth.updateUser({ password: a, data: { must_change_password: false } });
          btn.disabled = false;
          if (error) { msg(tr("صار خطأ، جرّب مرة ثانية."), true); return; }
          await log("password_set", {});
          location.reload();
        });
        return;
      }
      const name = (p && p.full_name) || u.user_metadata.full_name || u.user_metadata.name || "";
      const prov = (u.app_metadata && u.app_metadata.provider) || "email";
      const read = (f) => {
        const phone = en(f.phone.value).replace(/\D/g, "").replace(/^973/, ""), cr = normCR(f.cr.value), company = f.company.value.trim();
        if (f.name && !f.name.value.trim()) return msg(tr("اكتب اسمك."), true);
        const kind = (f.querySelector("[name=kind]:checked") || {}).value;
        if (!kind) return msg(tr("اختر نوع المنشأة: مؤسسة فردية أو شركة."), true);
        if (company.length < 2) return msg(tr("اكتب اسم المنشأة."), true);
        if (!okCR(cr)) return msg(tr("اكتب رقم السجل وبعده شرطة ورقم الفرع، مثل 123456-1."), true);
        f.cr.value = cr;
        if (!/^[136]\d{7}$/.test(phone)) return msg(tr("اكتب رقم بحريني من ٨ أرقام."), true);
        return { company_name: company, cr_number: cr, phone: "+973" + phone, _kind: kind };
      };
      const kindOf = () => (u.user_metadata && u.user_metadata.entity_type) || "";
      const kindName = () => ({ est: tr("مؤسسة فردية"), co: tr("شركة") })[kindOf()] || "";
      const setKind = async (k) => { if (!k || k === kindOf()) return; const { data } = await sb.auth.updateUser({ data: { entity_type: k } }); if (data && data.user) u = data.user; };
      const digits = (x) => en(x).replace(/\D/g, "");
      const verified = (ph) => !cfg.otp || (!!u.phone && digits(u.phone) === digits(ph));
      const send = async (f, ph) => {
        const { error } = await sb.auth.updateUser({ phone: ph });
        if (error) {
          const t = String(error.message || "");
          if (/already|exists|registered/i.test(t)) msg(tr("هذا الرقم مسجّل في حساب ثاني."), true);
          else if (error.status === 429 || /rate|seconds|security purposes/i.test(t)) msg(tr("انتظر دقيقة وجرّب مرة ثانية."), true);
          else msg(tr("ما قدرنا نرسل الرمز. جرّب مرة ثانية."), true);
          return;
        }
        f.dataset.sent = ph; f.querySelector("[data-otp]").hidden = false; f.code.value = ""; f.code.focus();
        msg(tr("أرسلنا الرمز إلى") + " \u2066" + ph + "\u2069");
      };
      // يرجّع true إذا الرقم متأكد منه، وإلا يرسل الرمز أو يتحقق منه
      const otp = async (f, ph) => {
        if (verified(ph)) return true;
        if (f.dataset.sent !== ph) { await send(f, ph); return false; }
        const code = digits(f.code.value);
        if (code.length !== 6) { msg(tr("اكتب الرمز من ٦ أرقام."), true); return false; }
        const { data, error } = await sb.auth.verifyOtp({ phone: ph, token: code, type: "phone_change" });
        if (error) { msg(tr("الرمز غلط أو انتهى. جرّب مرة ثانية."), true); return false; }
        if (data && data.user) u = data.user;
        return true;
      };
      const wire = (f) => {
        ["cr", "phone", "code"].forEach((n) => { const i = f[n]; if (i) i.addEventListener("input", () => { const v = en(i.value); if (v !== i.value) i.value = v; }); });
        if (f.cr) f.cr.addEventListener("blur", () => { if (f.cr.value.trim()) f.cr.value = normCR(f.cr.value); });
        f.querySelector("[data-resend]").addEventListener("click", (e) => { e.preventDefault(); if (f.dataset.sent) send(f, f.dataset.sent); });
        f.phone.addEventListener("input", () => { if (f.dataset.sent && digits(f.phone.value) !== digits(f.dataset.sent).replace(/^973/, "")) { delete f.dataset.sent; f.querySelector("[data-otp]").hidden = true; } });
      };
      const fill = (f, q) => {
        if (f.name) f.name.value = (q && q.full_name) || name;
        f.company.value = (q && q.company_name) || ""; f.cr.value = (q && q.cr_number) || "";
        f.phone.value = q && q.phone ? q.phone.replace(/^\+973/, "") : "";
        const k = f.querySelector(`[name=kind][value="${kindOf()}"]`); if (k) k.checked = true;
      };
      if (!p || !p.phone || !p.company_name || !p.cr_number || !kindOf() || !verified(p.phone)) {
        show("phone");
        const f = $("[data-phone-form]"); fill(f, p); wire(f);
        let busy = false;
        f.addEventListener("submit", async (e) => {
          e.preventDefault();
          if (busy) return;
          const v = read(f); if (!v) return;
          busy = true; const ok = await otp(f, v.phone).finally(() => { busy = false; }); if (!ok) return;
          const kind = v._kind; delete v._kind; await setKind(kind);
          const row = Object.assign({ id: u.id, email: u.email, full_name: name, provider: prov }, v);
          const { error } = await sb.from("member_profiles").upsert(row);
          if (error) { msg(tr("صار خطأ، جرّب مرة ثانية."), true); return; }
          keep(row);
          await log("signup_complete", { company: v.company_name, cr: v.cr_number, type: kind });
          location.reload();
        });
        return;
      }
      const pf = $("[data-profile-form]"); wire(pf);
      let pbusy = false;
      const openProfile = () => { fill(pf, p); show("profile"); };
      root.querySelector("[data-open-profile]").addEventListener("click", (e) => { e.preventDefault(); openProfile(); });
      root.querySelectorAll("[data-back]").forEach((b) => b.addEventListener("click", (e) => { e.preventDefault(); history.replaceState(null, "", location.pathname); show("home"); }));
      // منشآتي: الأساسية من الملف، والإضافية في user_metadata.orgs، والمختارة تنحفظ في qs:org وتفتح خدماتي
      const tile = root.querySelector("[data-open-orgs]"), svcU = tile ? tile.dataset.svc : P + "/tajruba/";
      const box = $("[data-orgs]"), of = $("[data-org-form]"), addB = $("[data-add-org]");
      let extra = ((u.user_metadata && u.user_metadata.orgs) || []).slice();
      const kn = (k) => ({ est: tr("مؤسسة فردية"), co: tr("شركة") })[k] || "";
      const pick = (o) => { try { localStorage.setItem("qs:org", JSON.stringify(o)); } catch (er) {} location.href = svcU; };
      const drawOrgs = () => {
        const all = [{ id: "main", name: p.company_name, cr: p.cr_number, kind: kindOf() }].concat(extra);
        let cur = ""; try { cur = (JSON.parse(localStorage.getItem("qs:org") || "null") || {}).id || "main"; } catch (er) {}
        box.innerHTML = "";
        all.forEach((o) => {
          const row = document.createElement("div"); row.className = "morg" + (o.id === cur ? " is-cur" : "");
          const b = document.createElement("button"); b.type = "button"; b.className = "morg__go";
          const nm = document.createElement("b"); nm.textContent = o.name;
          const sm = document.createElement("small"); sm.textContent = [kn(o.kind), (EN ? "CR No.: " : "سجل رقم: ") + o.cr].filter(Boolean).join(" · ");
          b.append(nm, sm); if (o.id === "main") { const t = document.createElement("i"); t.textContent = box.dataset.main; b.appendChild(t); }
          b.addEventListener("click", () => pick(o)); row.appendChild(b);
          if (o.id !== "main") {
            const d = document.createElement("button"); d.type = "button"; d.className = "morg__del"; d.textContent = box.dataset.del;
            d.addEventListener("click", async () => {
              if (!d.dataset.sure) { d.dataset.sure = "1"; d.textContent = box.dataset.sure; return; }
              extra = extra.filter((x) => x.id !== o.id);
              const { error } = await sb.auth.updateUser({ data: { orgs: extra } });
              if (error) { msg(tr("صار خطأ، جرّب مرة ثانية."), true); return; }
              await log("org_remove", { company: o.name, cr: o.cr });
              try { if ((JSON.parse(localStorage.getItem("qs:org") || "{}")).id === o.id) localStorage.removeItem("qs:org"); } catch (er) {}
              drawOrgs();
            });
            row.appendChild(d);
          }
          box.appendChild(row);
        });
      };
      const openOrgs = () => { drawOrgs(); of.hidden = true; addB.hidden = false; msg(""); show("orgs"); };
      if (tile) tile.addEventListener("click", (e) => { e.preventDefault(); history.replaceState(null, "", "#orgs"); openOrgs(); });
      addB.addEventListener("click", () => { of.hidden = false; addB.hidden = true; of.company.focus(); });
      $("[data-org-cancel]").addEventListener("click", (e) => { e.preventDefault(); of.reset(); of.hidden = true; addB.hidden = false; msg(""); });
      of.cr.addEventListener("input", () => { const v = en(of.cr.value); if (v !== of.cr.value) of.cr.value = v; });
      of.cr.addEventListener("blur", () => { if (of.cr.value.trim()) of.cr.value = normCR(of.cr.value); });
      of.addEventListener("submit", async (e) => {
        e.preventDefault();
        const kind = (of.querySelector("[name=okind]:checked") || {}).value, name = of.company.value.trim(), cr = normCR(of.cr.value);
        if (!kind) return msg(tr("اختر نوع المنشأة: مؤسسة فردية أو شركة."), true);
        if (name.length < 2) return msg(tr("اكتب اسم المنشأة."), true);
        if (!okCR(cr)) return msg(tr("اكتب رقم السجل وبعده شرطة ورقم الفرع، مثل 123456-1."), true);
        if (cr === p.cr_number || extra.some((x) => x.cr === cr)) return msg(tr("هالسجل مضاف من قبل."), true);
        const o = { id: "o" + Date.now().toString(36), name, cr, kind };
        const next = extra.concat([o]);
        const { error } = await sb.auth.updateUser({ data: { orgs: next } });
        if (error) { msg(tr("صار خطأ، جرّب مرة ثانية."), true); return; }
        extra = next; await log("org_add", { company: name, cr, type: kind });
        of.reset(); of.hidden = true; addB.hidden = false; msg(tr("انضافت المنشأة.")); drawOrgs();
      });
      if (location.hash === "#profile") setTimeout(openProfile, 0); if (location.hash === "#orgs") setTimeout(() => openOrgs(), 0);
      window.addEventListener("hashchange", () => { if (location.hash === "#profile") openProfile(); if (location.hash === "#orgs") openOrgs(); });
      pf.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (pbusy) return;
        const v = read(pf); if (!v) return;
        pbusy = true; const ok = await otp(pf, v.phone).finally(() => { pbusy = false; }); if (!ok) return;
        const kind = v._kind, kind0 = kindOf(); delete v._kind; await setKind(kind);
        v.full_name = pf.name.value.trim();
        const { error } = await sb.from("member_profiles").update(v).eq("id", u.id);
        if (error) { msg(tr("صار خطأ، جرّب مرة ثانية."), true); return; }
        const before = { type: kind0, company: p.company_name, cr: p.cr_number, phone: p.phone, name: p.full_name };
        await log("profile_update", { before, after: { type: kind, company: v.company_name, cr: v.cr_number, phone: v.phone, name: v.full_name } });
        p = Object.assign(p, v); keep(p); delete pf.dataset.sent; pf.querySelector("[data-otp]").hidden = true; msg(tr("انحفظ."));
        $("[data-me]").textContent = [p.full_name, kindName(), p.company_name, p.cr_number].filter(Boolean).join(" · ");
      });
      $("[data-hello]").textContent = name ? tr("هلا") + " " + name.split(" ")[0] : tr("هلا");
      $("[data-me]").textContent = [p.full_name, kindName(), p.company_name, p.cr_number].filter(Boolean).join(" · ");
      show(location.hash === "#orgs" ? "orgs" : "home"); if (location.hash === "#orgs") drawOrgs();
      sb.from("member_profiles").update({ last_seen: new Date().toISOString() }).eq("id", u.id);
    })();
    const out = $("[data-logout]");
    root.querySelectorAll("[data-cancel]").forEach((c) => c.addEventListener("click", (e) => { e.preventDefault(); out.click(); }));
    if (out) out.addEventListener("click", async (e) => { e.preventDefault(); try { Object.keys(localStorage).filter((k) => k.indexOf("qissa:m:") === 0).forEach((k) => localStorage.removeItem(k)); } catch (er) {} await sb.auth.signOut(); location.replace(P + "/"); });
    if (out) window.qissaLogout = () => out.click();
    const outHash = () => { if (out && location.hash === "#out") out.click(); };
    outHash(); window.addEventListener("hashchange", outHash);
  }
})();
