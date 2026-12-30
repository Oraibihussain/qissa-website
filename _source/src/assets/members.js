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
  const D = {"تأكيد الرمز": "Confirm code", "إرسال الرابط": "Send the link", "اكتب بريدك الإلكتروني بشكل صحيح.": "Enter a valid email address.", "اكتب كلمة المرور.": "Enter your password.", "لم تؤكد بريدك بعد. افتح رسالة التأكيد واضغط الرابط، أو اطلب رسالة جديدة من الزر تحت.": "You haven’t confirmed your email yet. Open the confirmation email and tap the link, or request a new one below.", "محاولات كثيرة. انتظر قليلاً ثم حاول مرة أخرى.": "Too many attempts. Please wait a little and try again.", "وصلنا الحد الأقصى للرسائل في هذه الساعة. سجّل بحساب جوجل الآن، أو حاول بعد ساعة.": "We’ve reached the email limit for this hour. Continue with Google now, or try again in an hour.", "تعذّر الاتصال. تأكد من الإنترنت ثم حاول مرة أخرى.": "Couldn’t connect. Check your internet and try again.", "الخدمة متوقفة مؤقتاً. حاول بعد دقائق.": "The service is temporarily unavailable. Try again in a few minutes.", "كلمة المرور ضعيفة. اختر كلمة أطول فيها حروف وأرقام.": "That password is too weak. Choose a longer one with letters and numbers.", "اختر كلمة مرور تختلف عن القديمة.": "Choose a password different from the old one.", "إذا كان هذا البريد مسجّلاً لدينا، فستصلك رسالة فيها رابط لاختيار كلمة مرور جديدة.": "If this email is registered with us, you’ll receive a link to choose a new password.", "انتهت صلاحية الرابط أو استُخدم من قبل. سجّل الدخول، أو اطلب رابطاً جديداً.": "This link has expired or was already used. Sign in, or request a new link.", "لم يكتمل الدخول بحساب جوجل. حاول مرة أخرى.": "Google sign-in wasn’t completed. Please try again.", "يمكنك طلب رسالة جديدة بعد": "You can request a new one in", "يمكنك طلب رمز جديد بعد": "You can request a new code in", "تعذّر تحميل حسابك. تأكد من الإنترنت ثم حاول مرة أخرى.": "Couldn’t load your account. Check your internet and try again.", "اكتب رقم السجل وبعده شرطة ورقم الفرع، مثل 123456-1.": "Enter the CR number, a dash, then the branch number, e.g. 123456-1.", "اختر نوع المنشأة: مؤسسة فردية أو شركة.": "Choose the business type: sole proprietorship or company.", "اكتب اسم المنشأة.": "Enter the business name.", "مؤسسة فردية": "Sole proprietorship", "شركة": "Company", "التسجيل يبدأ قريباً.": "Sign up is coming soon.", "إنشاء الحساب": "Create account", "تسجيل الدخول": "Sign in", "تعذّر فتح جوجل. حاول مرة أخرى.": "Couldn't open Google. Please try again.", "يجب أن تكون كلمة المرور 8 أحرف أو أكثر.": "Password must be at least 8 characters.", "هذا البريد مسجّل لدينا. سجّل الدخول، أو اضغط «نسيت كلمة المرور؟».": "This email is already registered. Sign in, or tap “Forgot password?”.", "حدث خطأ. حاول مرة أخرى.": "Something went wrong. Please try again.", "أرسلنا لك رسالة تأكيد. افتح بريدك واضغط الرابط لتكمل. وإن لم تجدها فابحث في البريد غير المرغوب.": "We sent you a confirmation email. Open it and tap the link to continue. If you can’t find it, check your spam folder.", "البريد الإلكتروني أو كلمة المرور غير صحيحة.": "Wrong email or password.", "اكتب اسمك.": "Enter your name.", "اكتب اسم الشركة.": "Enter the company name.", "اكتب رقم السجل مثل 123456-1.": "Enter the CR number, like 123456-1.", "اكتب رقم هاتف بحريني من 8 أرقام.": "Enter an 8-digit Bahraini number.", "تم الحفظ.": "Saved.", "مرحباً": "Hello", "اكتب الرمز المكوّن من 6 أرقام.": "Enter the 6-digit code.", "الرمز غير صحيح أو انتهت صلاحيته. حاول مرة أخرى.": "Wrong or expired code. Please try again.", "هذا الرقم مسجّل في حساب آخر.": "This number is already used by another account.", "انتظر دقيقة ثم حاول مرة أخرى.": "Please wait a minute and try again.", "تعذّر إرسال الرمز. حاول مرة أخرى.": "Couldn't send the code. Please try again.", "أرسلنا الرمز إلى": "We sent the code to", "كلمتا المرور غير متطابقتين.": "The two passwords don't match."};
  const tr = (a) => (EN && D[a]) || a;
  const cfg = window.QISSA_MEMBERS || {};
  const root = document.querySelector("[data-members]");
  if (!root) return;
  const view = root.getAttribute("data-members");
  // رابط الإيميل أو جوجل يرجع بنتيجته في العنوان، ونقراها قبل ما تمسحها مكتبة Supabase
  const H = new URLSearchParams(location.hash.slice(1)), Q = new URLSearchParams(location.search);
  const back = (k) => H.get(k) || Q.get(k) || "";
  const linkErr = back("error_code") || back("error");
  const recovery = H.get("type") === "recovery";
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  // رسالة تناسب سبب الخطأ
  const why = (e, fallback) => {
    const c = String((e && e.code) || ""), t = String((e && e.message) || ""), st = e && e.status;
    if (c === "email_not_confirmed" || /not confirmed/i.test(t)) return tr("لم تؤكد بريدك بعد. افتح رسالة التأكيد واضغط الرابط، أو اطلب رسالة جديدة من الزر تحت.");
    if (c === "over_email_send_rate_limit" || /email rate limit/i.test(t)) return tr("وصلنا الحد الأقصى للرسائل في هذه الساعة. سجّل بحساب جوجل الآن، أو حاول بعد ساعة.");
    if (st === 429 || /rate limit|security purposes/i.test(t)) return tr("محاولات كثيرة. انتظر قليلاً ثم حاول مرة أخرى.");
    if (c === "user_already_exists" || c === "email_exists" || /registered/i.test(t)) return tr("هذا البريد مسجّل لدينا. سجّل الدخول، أو اضغط «نسيت كلمة المرور؟».");
    if (c === "weak_password") return tr("كلمة المرور ضعيفة. اختر كلمة أطول فيها حروف وأرقام.");
    if (c === "same_password") return tr("اختر كلمة مرور تختلف عن القديمة.");
    if (c === "email_address_invalid" || c === "validation_failed") return tr("اكتب بريدك الإلكتروني بشكل صحيح.");
    if (st >= 500) return tr("الخدمة متوقفة مؤقتاً. حاول بعد دقائق.");
    if (st === 0 || (e && e.name === "AuthRetryableFetchError") || /fetch|network|timeout/i.test(t)) return tr("تعذّر الاتصال. تأكد من الإنترنت ثم حاول مرة أخرى.");
    return tr(fallback || "حدث خطأ. حاول مرة أخرى.");
  };
  // عداد إعادة الإرسال: دقيقة، ثم دقيقتين، ثم ٥ دقايق. ينحفظ في الصفحة حتى لو تحدّثت
  const STEPS = [60, 120, 300];
  const cool = (key, link, text) => {
    const K = "qissa:cool:" + key, label = link.textContent; let t;
    const get = () => { try { return JSON.parse(sessionStorage.getItem(K) || "null") || mem; } catch (e) { return mem; } };
    let mem = { n: 0, until: 0 };
    const left = () => Math.max(0, Math.ceil((get().until - Date.now()) / 1000));
    const paint = () => {
      clearTimeout(t); const s = left();
      link.classList.toggle("is-wait", s > 0); link.setAttribute("aria-disabled", String(s > 0));
      link.textContent = s ? tr(text) + " \u2066" + Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0") + "\u2069" : label;
      if (s) t = setTimeout(paint, 1000);
    };
    const hit = () => { const o = get(), old = o.until && Date.now() - o.until > 36e5, n = old ? 0 : o.n; mem = { n: n + 1, until: Date.now() + STEPS[Math.min(n, 2)] * 1000 }; try { sessionStorage.setItem(K, JSON.stringify(mem)); } catch (e) {} paint(); };
    paint(); return { left, hit, paint };
  };
  const $ = (s) => root.querySelector(s);
  const msg = (t, bad) => { const all = [...root.querySelectorAll("[data-msg]")]; const m = all.find((x) => x.offsetParent !== null) || all[0]; if (m) { m.textContent = t || ""; m.classList.toggle("is-bad", !!bad); } };
  if (!cfg.url || !cfg.anon || !window.supabase) { msg(tr("التسجيل يبدأ قريباً."), true); return; }
  // «خلّني داخل»: إذا انشال الصح، الدخول ينحفظ في sessionStorage ويروح لما يتسكّر المتصفح
  const remembered = () => { try { return localStorage.getItem("qissa:remember") !== "0"; } catch (e) { return true; } };
  const mk = () => window.supabase.createClient(cfg.url, cfg.anon, { db: { schema: "members" }, auth: { storage: remembered() ? window.localStorage : window.sessionStorage } });
  let sb = mk();
  const home = P + "/account/";

  async function profile(uid) {
    const { data, error } = await sb.from("member_profiles").select("*").eq("id", uid).maybeSingle();
    if (error) throw error; // خطأ في الشبكة مو نفس «ما عنده ملف»
    return data;
  }
  async function log(action, details) {
    const { data: { user } } = await sb.auth.getUser();
    if (user) await sb.from("member_activity").insert({ user_id: user.id, action, details: details || {} });
  }
  window.qissaLog = log;

  if (view === "join") {
    let mode = "signup", mailTo = "";
    const again = $("[data-mail-again]"), mailCool = cool("mail", again.querySelector("a"), "يمكنك طلب رسالة جديدة بعد");
    const okMail = (x) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(x);
    const setMode = (m) => {
      mode = m;
      root.querySelectorAll("[data-only]").forEach((el) => { el.hidden = !el.getAttribute("data-only").split(" ").includes(m); });
      $("[data-submit]").textContent = m === "signup" ? tr("إنشاء الحساب") : m === "forgot" ? tr("إرسال الرابط") : tr("تسجيل الدخول");
      $("form").password.autocomplete = m === "signup" ? "new-password" : "current-password";
      again.hidden = true; msg("");
    };
    root.querySelectorAll("[data-mode]").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); setMode(a.getAttribute("data-mode")); }));
    const fromHash = () => setMode(location.hash === "#login" ? "login" : location.hash === "#forgot" ? "forgot" : "signup");
    fromHash(); window.addEventListener("hashchange", fromHash);
    let came = linkErr; try { came = came || sessionStorage.getItem("qissa:linkerr") || ""; sessionStorage.removeItem("qissa:linkerr"); } catch (e) {}
    if (came) { setMode("login"); msg(tr(came === "otp_expired" ? "انتهت صلاحية الرابط أو استُخدم من قبل. سجّل الدخول، أو اطلب رابطاً جديداً." : "لم يكتمل الدخول بحساب جوجل. حاول مرة أخرى."), true); }
    again.querySelector("a").addEventListener("click", async (e) => {
      e.preventDefault(); if (mailCool.left() || !mailTo) return; mailCool.hit();
      const { error } = await sb.auth.resend({ type: "signup", email: mailTo, options: { emailRedirectTo: location.origin + home } });
      msg(error ? why(error) : tr("أرسلنا لك رسالة تأكيد. افتح بريدك واضغط الرابط لتكمل. وإن لم تجدها فابحث في البريد غير المرغوب."), !!error);
    });
    sb.auth.getSession().then(({ data }) => { if (data.session) location.replace(home); });
    const rem = $("[data-remember]");
    if (rem) rem.checked = remembered();
    const useRemember = () => { if (!rem) return; try { if (rem.checked) localStorage.removeItem("qissa:remember"); else localStorage.setItem("qissa:remember", "0"); } catch (e) {} sb = mk(); };
    $("[data-google]").addEventListener("click", async () => {
      useRemember();
      const { error } = await sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: location.origin + home } });
      if (error) msg(tr("تعذّر فتح جوجل. حاول مرة أخرى."), true);
    });
    $("form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const f = e.target, email = f.email.value.trim(), password = f.password.value;
      again.hidden = true;
      if (mode === "signup" && f.name.value.trim().length < 2) return msg(tr("اكتب اسمك."), true);
      if (!okMail(email)) return msg(tr("اكتب بريدك الإلكتروني بشكل صحيح."), true);
      if (mode === "login" && !password) return msg(tr("اكتب كلمة المرور."), true);
      const btn = $("[data-submit]"); btn.disabled = true; msg(""); useRemember();
      try {
        if (mode === "forgot") {
          const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + home });
          msg(error ? why(error) : tr("إذا كان هذا البريد مسجّلاً لدينا، فستصلك رسالة فيها رابط لاختيار كلمة مرور جديدة."), !!error);
        } else if (mode === "signup") {
          if (password.length < 8) { msg(tr("يجب أن تكون كلمة المرور 8 أحرف أو أكثر."), true); return; }
          const { data, error } = await sb.auth.signUp({ email, password, options: { data: { full_name: f.name.value.trim(), lang: document.documentElement.lang === "en" ? "en" : "ar" }, emailRedirectTo: location.origin + home } });
          if (error) { msg(why(error), true); return; }
          // إيميل مسجّل من قبل: Supabase يرجّع نجاح بدون هوية وما يرسل شي
          if (data.user && data.user.identities && !data.user.identities.length) { setMode("login"); msg(tr("هذا البريد مسجّل لدينا. سجّل الدخول، أو اضغط «نسيت كلمة المرور؟»."), true); return; }
          if (data.session) { location.replace(home); return; }
          mailTo = email; mailCool.hit(); again.hidden = false;
          msg(tr("أرسلنا لك رسالة تأكيد. افتح بريدك واضغط الرابط لتكمل. وإن لم تجدها فابحث في البريد غير المرغوب."));
        } else {
          const { error } = await sb.auth.signInWithPassword({ email, password });
          if (error) {
            if (error.code === "email_not_confirmed" || /not confirmed/i.test(error.message || "")) { mailTo = email; again.hidden = false; }
            msg(why(error, "البريد الإلكتروني أو كلمة المرور غير صحيحة."), true); return;
          }
          location.replace(home);
        }
      } catch (er) { msg(why(er), true); } finally { btn.disabled = false; }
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
    // ما وصلنا للحساب: رسالة وزر إعادة، بدل ما ترجع له خطوة فاضية أو تظل العلامة تدور
    const failed = () => { show("loading"); root.querySelector("[data-fail]").hidden = false; root.querySelectorAll("[data-busy]").forEach((x) => { x.hidden = true; }); };
    root.querySelector("[data-retry]").addEventListener("click", () => location.reload());
    (async () => {
      const got = await Promise.race([sb.auth.getSession(), wait(12000).then(() => null)]);
      if (!got || (got.error && !(got.data && got.data.session) && (got.error.name === "AuthRetryableFetchError" || got.error.status >= 500))) return failed();
      const session = got.data.session;
      if (!session) {
        try { if (linkErr) sessionStorage.setItem("qissa:linkerr", linkErr); } catch (e) {}
        location.replace(P + "/join/#login"); return;
      }
      let u = session.user;
      // نعرض آخر نسخة محفوظة على الجهاز على طول، ونجيب الجديدة من القاعدة
      const ck = "qissa:m:" + u.id;
      const keep = (x) => { try { if (x) localStorage.setItem(ck, JSON.stringify(x)); } catch (e) {} if (window.qissaSignin) window.qissaSignin(); };
      let p = null; try { p = JSON.parse(localStorage.getItem(ck) || "null"); } catch (e) {}
      const fresh = profile(u.id).then((x) => { keep(x); return x; });
      if (!p) p = await Promise.race([fresh, wait(12000).then(() => { throw new Error("timeout"); })]);
      else fresh.then((x) => { if (x) Object.assign(p, x); }).catch(() => {});
      // حساب سوّاه الفريق، أو رجع من رابط «نسيت كلمة المرور»: يختار كلمة سر جديدة
      if (recovery || (u.user_metadata && u.user_metadata.must_change_password)) {
        show("password");
        if (recovery) { const ps = $("[data-pass-sub]"); ps.textContent = ps.getAttribute("data-recovery"); }
        const pf0 = $("[data-pass-form]");
        pf0.addEventListener("submit", async (e) => {
          e.preventDefault();
          const a = pf0.p1.value, b = pf0.p2.value;
          if (a.length < 8) return msg(tr("يجب أن تكون كلمة المرور 8 أحرف أو أكثر."), true);
          if (a !== b) return msg(tr("كلمتا المرور غير متطابقتين."), true);
          const btn = pf0.querySelector("button"); btn.disabled = true;
          const { error } = await sb.auth.updateUser({ password: a, data: { must_change_password: false } });
          btn.disabled = false;
          if (error) { msg(why(error), true); return; }
          await log(recovery ? "password_reset" : "password_set", {}).catch(() => {});
          history.replaceState(null, "", location.pathname); location.reload();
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
        if (!/^[136]\d{7}$/.test(phone)) return msg(tr("اكتب رقم هاتف بحريني من 8 أرقام."), true);
        return { company_name: company, cr_number: cr, phone: "+973" + phone, _kind: kind };
      };
      const kindOf = () => (u.user_metadata && u.user_metadata.entity_type) || "";
      const kindName = () => ({ est: tr("مؤسسة فردية"), co: tr("شركة") })[kindOf()] || "";
      const setKind = async (k) => { if (!k || k === kindOf()) return; const { data } = await sb.auth.updateUser({ data: { entity_type: k } }); if (data && data.user) u = data.user; };
      const digits = (x) => en(x).replace(/\D/g, "");
      const verified = (ph) => !cfg.otp || (!!u.phone && digits(u.phone) === digits(ph));
      const cools = new Map();
      const send = async (f, ph) => {
        const cd = cools.get(f);
        if (cd.left()) { cd.paint(); f.dataset.sent && (f.querySelector("[data-otp]").hidden = false); msg(tr("يمكنك طلب رمز جديد بعد") + " \u2066" + Math.floor(cd.left() / 60) + ":" + String(cd.left() % 60).padStart(2, "0") + "\u2069", true); return; }
        const { error } = await sb.auth.updateUser({ phone: ph });
        if (error) {
          const t = String(error.message || "");
          if (/already|exists|registered/i.test(t)) msg(tr("هذا الرقم مسجّل في حساب آخر."), true);
          else if (error.status === 429 || /rate|seconds|security purposes/i.test(t)) cd.hit(), msg(tr("انتظر دقيقة ثم حاول مرة أخرى."), true);
          else msg(tr("تعذّر إرسال الرمز. حاول مرة أخرى."), true);
          return;
        }
        cd.hit(); const sb0 = f.querySelector("[type=submit]"); if (!sb0.dataset.t) sb0.dataset.t = sb0.textContent; sb0.textContent = tr("تأكيد الرمز");
        f.dataset.sent = ph; f.querySelector("[data-otp]").hidden = false; f.code.value = ""; f.code.focus();
        msg(tr("أرسلنا الرمز إلى") + " \u2066" + ph + "\u2069");
      };
      // يرجّع true إذا الرقم متأكد منه، وإلا يرسل الرمز أو يتحقق منه
      const otp = async (f, ph) => {
        if (verified(ph)) return true;
        if (f.dataset.sent !== ph) { await send(f, ph); return false; }
        const code = digits(f.code.value);
        if (code.length !== 6) { msg(tr("اكتب الرمز المكوّن من 6 أرقام."), true); return false; }
        const { data, error } = await sb.auth.verifyOtp({ phone: ph, token: code, type: "phone_change" });
        if (error) { msg(tr("الرمز غير صحيح أو انتهت صلاحيته. حاول مرة أخرى."), true); return false; }
        if (data && data.user) u = data.user;
        return true;
      };
      const wire = (f) => {
        cools.set(f, cool("otp:" + u.id, f.querySelector("[data-resend]"), "يمكنك طلب رمز جديد بعد"));
        ["cr", "phone", "code"].forEach((n) => { const i = f[n]; if (i) i.addEventListener("input", () => { const v = en(i.value); if (v !== i.value) i.value = v; }); });
        if (f.cr) f.cr.addEventListener("blur", () => { if (f.cr.value.trim()) f.cr.value = normCR(f.cr.value); });
        f.querySelector("[data-resend]").addEventListener("click", (e) => { e.preventDefault(); if (f.dataset.sent) send(f, f.dataset.sent); });
        f.phone.addEventListener("input", () => { if (f.dataset.sent && digits(f.phone.value) !== digits(f.dataset.sent).replace(/^973/, "")) { delete f.dataset.sent; f.querySelector("[data-otp]").hidden = true; const b = f.querySelector("[type=submit]"); if (b.dataset.t) b.textContent = b.dataset.t; } });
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
          if (error) { msg(tr("حدث خطأ. حاول مرة أخرى."), true); return; }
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
      root.querySelector("[data-back]").addEventListener("click", (e) => { e.preventDefault(); show("home"); });
      if (location.hash === "#profile") setTimeout(openProfile, 0);
      window.addEventListener("hashchange", () => { if (location.hash === "#profile") openProfile(); });
      pf.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (pbusy) return;
        const v = read(pf); if (!v) return;
        pbusy = true; const ok = await otp(pf, v.phone).finally(() => { pbusy = false; }); if (!ok) return;
        const kind = v._kind, kind0 = kindOf(); delete v._kind; await setKind(kind);
        v.full_name = pf.name.value.trim();
        const { error } = await sb.from("member_profiles").update(v).eq("id", u.id);
        if (error) { msg(tr("حدث خطأ. حاول مرة أخرى."), true); return; }
        const before = { type: kind0, company: p.company_name, cr: p.cr_number, phone: p.phone, name: p.full_name };
        await log("profile_update", { before, after: { type: kind, company: v.company_name, cr: v.cr_number, phone: v.phone, name: v.full_name } });
        p = Object.assign(p, v); keep(p); delete pf.dataset.sent; pf.querySelector("[data-otp]").hidden = true; { const b = pf.querySelector("[type=submit]"); if (b.dataset.t) b.textContent = b.dataset.t; } msg(tr("تم الحفظ."));
        $("[data-me]").textContent = [p.full_name, kindName(), p.company_name, p.cr_number].filter(Boolean).join(" · ");
      });
      $("[data-hello]").textContent = name ? tr("مرحباً") + " " + name.split(" ")[0] : tr("مرحباً");
      $("[data-me]").textContent = [p.full_name, kindName(), p.company_name, p.cr_number].filter(Boolean).join(" · ");
      show("home");
      sb.from("member_profiles").update({ last_seen: new Date().toISOString() }).eq("id", u.id).then(() => {}, () => {}); // بدون then ما ينرسل الطلب
    })().catch(failed);
    const out = $("[data-logout]");
    root.querySelectorAll("[data-cancel]").forEach((c) => c.addEventListener("click", (e) => { e.preventDefault(); out.click(); }));
    // الخروج من هالجهاز: لو الشبكة طاحت، نمسح الدخول من المتصفح بكل الحالات
    if (out) out.addEventListener("click", async (e) => {
      e.preventDefault();
      try { await Promise.race([sb.auth.signOut({ scope: "local" }), wait(4000)]); } catch (er) {}
      [() => localStorage, () => sessionStorage].forEach((g) => { try { const S = g(); Object.keys(S).filter((k) => /^sb-.+-auth-token/.test(k) || k.indexOf("qissa:m:") === 0).forEach((k) => S.removeItem(k)); } catch (er) {} });
      location.replace(P + "/");
    });
    if (out) window.qissaLogout = () => out.click();
    const outHash = () => { if (out && location.hash === "#out") out.click(); };
    outHash(); window.addEventListener("hashchange", outHash);
  }
})();
