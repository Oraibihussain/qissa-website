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
  const D = {"وافق على شروط الاستخدام وسياسة الخصوصية لتكمل.": "Please agree to the terms of use and privacy policy to continue.", "أرسلنا رابط التأكيد إلى": "We sent the confirmation link to", "إن لم تجده فابحث في البريد غير المرغوب.": "If you can’t find it, check your spam folder.", "إذا كان هذا البريد مسجّلاً لدينا، فستجد فيه رابطاً لاختيار كلمة مرور جديدة:": "If this email is registered with us, you’ll find a link there to choose a new password:", "أرسلنا رسالة جديدة.": "We sent a new email.", "ستفقد ما كتبته. اضغط مرة أخرى للخروج.": "You’ll lose what you typed. Tap again to sign out.", "يمكنك المحاولة مرة أخرى بعد": "You can try again in", "لحظة من فضلك…": "One moment…", "اكتب الرمز الذي أرسلناه إلى": "Enter the code we sent to", "اكتب رقم هاتف نقال بحريني من 8 أرقام يبدأ بـ3 أو 6. إذا لم يكن لديك رقم بحريني، فكلّمنا واتساب.": "Enter an 8-digit Bahraini mobile number starting with 3 or 6. If you don’t have one, message us on WhatsApp.", "أرسلنا رسالة التأكيد إلى": "We sent the confirmation email to", "افتحها واضغط الرابط لتكمل. وإن لم تجدها فابحث في البريد غير المرغوب.": "Open it and tap the link to continue. If you can’t find it, check your spam folder.", "أنت داخل بحساب": "You’re signed in as", "هذا الرابط يفتح حساباً آخر:": "This link opens a different account:", "وأنت داخل الآن بحساب": "You’re currently signed in as", "تأكيد الرمز": "Confirm code", "إرسال الرابط": "Send the link", "اكتب بريدك الإلكتروني بشكل صحيح.": "Enter a valid email address.", "اكتب كلمة المرور.": "Enter your password.", "لم تؤكد بريدك بعد. افتح رسالة التأكيد واضغط الرابط، أو اطلب رسالة جديدة من الزر أدناه.": "You haven’t confirmed your email yet. Open the confirmation email and tap the link, or request a new one below.", "محاولات كثيرة. انتظر قليلاً ثم حاول مرة أخرى.": "Too many attempts. Please wait a little and try again.", "وصلنا الحد الأقصى للرسائل في هذه الساعة. سجّل بحساب جوجل الآن، أو حاول بعد ساعة.": "We’ve reached the email limit for this hour. Continue with Google now, or try again in an hour.", "تعذّر الاتصال. تأكد من الإنترنت ثم حاول مرة أخرى.": "Couldn’t connect. Check your internet and try again.", "الخدمة متوقفة مؤقتاً. حاول بعد دقائق.": "The service is temporarily unavailable. Try again in a few minutes.", "كلمة المرور ضعيفة. اختر كلمة أطول فيها حروف وأرقام.": "That password is too weak. Choose a longer one with letters and numbers.", "اختر كلمة مرور تختلف عن القديمة.": "Choose a password different from the old one.", "إذا كان هذا البريد مسجّلاً لدينا، فستصلك رسالة فيها رابط لاختيار كلمة مرور جديدة.": "If this email is registered with us, you’ll receive a link to choose a new password.", "انتهت صلاحية الرابط أو استُخدم من قبل. سجّل الدخول، أو اطلب رابطاً جديداً.": "This link has expired or was already used. Sign in, or request a new link.", "لم يكتمل الدخول بحساب جوجل. حاول مرة أخرى.": "Google sign-in wasn’t completed. Please try again.", "يمكنك طلب رسالة جديدة بعد": "You can request a new one in", "يمكنك طلب رمز جديد بعد": "You can request a new code in", "تعذّر تحميل حسابك. تأكد من الإنترنت ثم حاول مرة أخرى.": "Couldn’t load your account. Check your internet and try again.", "اكتب رقم السجل وبعده شرطة ورقم الفرع، مثل 123456-1.": "Enter the CR number, a dash, then the branch number, e.g. 123456-1.", "اختر نوع المنشأة: مؤسسة فردية أو شركة.": "Choose the business type: sole proprietorship or company.", "اكتب اسم المنشأة.": "Enter the business name.", "مؤسسة فردية": "Sole proprietorship", "شركة": "Company", "التسجيل يبدأ قريباً.": "Sign up is coming soon.", "إنشاء الحساب": "Create account", "تسجيل الدخول": "Sign in", "تعذّر فتح جوجل. حاول مرة أخرى.": "Couldn't open Google. Please try again.", "يجب أن تكون كلمة المرور 8 أحرف أو أكثر.": "Password must be at least 8 characters.", "هذا البريد مسجّل لدينا. سجّل الدخول، أو اضغط «نسيت كلمة المرور؟».": "This email is already registered. Sign in, or tap “Forgot password?”.", "حدث خطأ. حاول مرة أخرى.": "Something went wrong. Please try again.", "أرسلنا لك رسالة تأكيد. افتح بريدك واضغط الرابط لتكمل. وإن لم تجدها فابحث في البريد غير المرغوب.": "We sent you a confirmation email. Open it and tap the link to continue. If you can’t find it, check your spam folder.", "البريد الإلكتروني أو كلمة المرور غير صحيحة.": "Wrong email or password.", "اكتب اسمك.": "Enter your name.", "اكتب اسم الشركة.": "Enter the company name.", "اكتب رقم السجل مثل 123456-1.": "Enter the CR number, like 123456-1.", "اكتب رقم هاتف بحريني من 8 أرقام.": "Enter an 8-digit Bahraini number.", "تم الحفظ.": "Saved.", "مرحباً": "Hello", "اكتب الرمز المكوّن من 6 أرقام.": "Enter the 6-digit code.", "الرمز غير صحيح أو انتهت صلاحيته. حاول مرة أخرى.": "Wrong or expired code. Please try again.", "هذا الرقم مسجّل في حساب آخر.": "This number is already used by another account.", "انتظر دقيقة ثم حاول مرة أخرى.": "Please wait a minute and try again.", "تعذّر إرسال الرمز. حاول مرة أخرى.": "Couldn't send the code. Please try again.", "أرسلنا الرمز إلى": "We sent the code to", "كلمتا المرور غير متطابقتين.": "The two passwords don't match.", "قبل المتابعة بحساب جوجل": "Before you continue with Google", "نحتاج موافقتك على الشروط لننشئ حسابك. اقرأها من الروابط، ثم ضع علامة واضغط «موافق، تابع».": "We need your agreement to the terms to create your account. Read them from the links, tick the box, then tap “Agree and continue”.", "موافق، تابع بحساب جوجل": "Agree and continue with Google", "إلغاء": "Cancel", "ضع علامة على الموافقة أولاً.": "Please tick the agreement box first."};
  // الموافقة تنحفظ في بيانات الحساب: رقم نسخة السياسة ووقتها، والتسويق بروحه (نفس تاريخ «آخر تحديث» في السياسة)
  const POLICY = "2026-12-30", CK = "qissa:consent";
  const consentOf = (f) => { const at = new Date().toISOString(), k = !!f.marketing.checked; return { privacy_version: POLICY, terms_version: POLICY, privacy_at: at, marketing: k, marketing_at: at }; };
  const okd = (x) => !!x && x.privacy_version === POLICY && x.terms_version === POLICY;
  const tr = (a) => (EN && D[a]) || a;
  const cfg = window.QISSA_MEMBERS || {};
  const root = document.querySelector("[data-members]");
  if (!root) return;
  const view = root.getAttribute("data-members");
  // رابط الإيميل أو جوجل يرجع بنتيجته في العنوان، ونقراها قبل ما تمسحها مكتبة Supabase
  const H = new URLSearchParams(location.hash.slice(1)), Q = new URLSearchParams(location.search);
  const back = (k) => H.get(k) || Q.get(k) || "";
  const linkErr = back("error_code") || back("error");
  let recovery = H.get("type") === "recovery";
  const mmss = (s) => "\u2066" + Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0") + "\u2069";
  const secs = (e) => +((String((e && e.message) || "").match(/after (\d+) seconds?/i) || [])[1] || 0);
  const ss = { get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }, del(k) { try { sessionStorage.removeItem(k); } catch (e) {} } };
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  // رسالة تناسب سبب الخطأ
  const why = (e, fallback) => {
    const c = String((e && e.code) || ""), t = String((e && e.message) || ""), st = e && e.status;
    if (c === "email_not_confirmed" || /not confirmed/i.test(t)) return tr("لم تؤكد بريدك بعد. افتح رسالة التأكيد واضغط الرابط، أو اطلب رسالة جديدة من الزر أدناه.");
    if (secs(e)) return tr("يمكنك المحاولة مرة أخرى بعد") + " " + mmss(secs(e)); // مهلة قصيرة لنفس الشخص، مو حد الساعة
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
    const pre = "qissa:cool:", mem = {}, label = link ? link.textContent : ""; let K = pre + key, t;
    const get = () => { try { return JSON.parse(ss.get(K) || "null") || mem[K] || { n: 0, until: 0 }; } catch (e) { return mem[K] || { n: 0, until: 0 }; } };
    const put = (o) => { mem[K] = o; ss.set(K, JSON.stringify(o)); paint(); };
    const left = () => Math.max(0, Math.ceil((get().until - Date.now()) / 1000));
    const paint = () => {
      clearTimeout(t); if (!link) return; const s = left();
      link.classList.toggle("is-wait", s > 0); link.setAttribute("aria-disabled", String(s > 0));
      link.textContent = s ? tr(text) + " " + mmss(s) : label;
      if (s) t = setTimeout(paint, 1000);
    };
    const hit = () => { const o = get(), old = o.until && Date.now() - o.until > 36e5, n = old ? 0 : o.n; put({ n: n + 1, until: Date.now() + STEPS[Math.min(n, 2)] * 1000 }); };
    // السيرفر قال انتظر: نعرض مهلته هو، وما تنحسب محاولة
    const hold = (sec) => { const o = get(); put({ n: o.n, until: Math.max(o.until, Date.now() + sec * 1000) }); };
    const use = (k) => { K = pre + k; paint(); };
    paint(); return { left, hit, hold, use, paint };
  };
  const $ = (s) => root.querySelector(s);
  const msg = (t, bad) => { const all = [...root.querySelectorAll("[data-msg]")]; const m = all.find((x) => x.offsetParent !== null) || all[0]; if (m) { m.textContent = t || ""; m.classList.toggle("is-bad", !!bad); if (t && bad) m.scrollIntoView({ block: "nearest" }); } };
  // الخطأ يطلع عند الخانة نفسها، ويختفي أول ما يعدّلها
  const nope = (i, t) => {
    msg(""); if (!i) { msg(tr(t), true); return; }
    const box = i.closest(".mkind,.mphone,.mpw,.mck") || i, kind = box.classList.contains("mkind"), f = i.form || root;
    f.querySelectorAll(".mferr").forEach((x) => x.remove()); f.querySelectorAll(".is-bad,[aria-invalid]").forEach((x) => { x.classList.remove("is-bad"); x.removeAttribute("aria-invalid"); });
    const p = document.createElement("p"); p.className = "mferr"; p.id = "mferr"; p.setAttribute("role", "alert"); p.textContent = tr(t); box.after(p);
    if (kind) box.classList.add("is-bad"); i.setAttribute("aria-invalid", "true"); i.setAttribute("aria-describedby", "mferr");
    const off = () => { p.remove(); box.classList.remove("is-bad"); i.removeAttribute("aria-invalid"); i.removeAttribute("aria-describedby"); };
    (kind ? box : i).addEventListener("input", off, { once: true });
    i.focus({ preventScroll: true }); (kind ? box : i).scrollIntoView({ block: "center" });
  };
  root.querySelectorAll("[data-eye]").forEach((b) => b.addEventListener("click", () => { const i = b.previousElementSibling, on = i.type === "password"; i.type = on ? "text" : "password"; b.setAttribute("aria-pressed", String(on)); }));
  if (!cfg.url || !cfg.anon) { msg(tr("التسجيل يبدأ قريباً."), true); return; }
  if (!window.supabase) { if (window.qissaFail) window.qissaFail(); return; }
  // جاهزين: من هني النماذج تشتغل (قبلها الصفحة تمنع الإرسال)
  const ready = () => { window.qissaReady = true; const x = $("[data-fail]"); if (x) x.hidden = true; root.querySelectorAll("[data-busy]").forEach((y) => { y.hidden = false; }); };
  // «خلّني داخل»: إذا انشال الصح، الدخول ينحفظ في sessionStorage ويروح لما يتسكّر المتصفح
  const remembered = () => { try { return localStorage.getItem("qissa:remember") !== "0"; } catch (e) { return true; } };
  const mk = () => window.supabase.createClient(cfg.url, cfg.anon, { db: { schema: "members" }, global: { fetch: (...a) => fetch(...a).then((r) => { if ((r.ok || (r.status < 500 && r.status !== 429)) && /access_token=/.test(location.hash)) history.replaceState(null, "", location.pathname + location.search); return r; }) }, auth: { storage: remembered() ? window.localStorage : window.sessionStorage } });
  // الجلسة المحفوظة في هالمتصفح مثل ما هي، بدون شبكة
  const stored = () => { for (const g of [remembered() ? () => localStorage : () => sessionStorage]) { try { const S = g(), k = Object.keys(S).find((x) => /^sb-.+-auth-token$/.test(x)), o = k && JSON.parse(S.getItem(k)), u = o && (o.user || (o.currentSession && o.currentSession.user)); if (u && u.id) return u; } catch (e) {} } return null; };
  // رابط فيه دخول لحساب ثاني وأنت داخل بحسابك: نسأل قبل ما نبدّل
  let claim = (() => { try { const x = JSON.parse(decodeURIComponent(escape(atob(H.get("access_token").split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))))); return x && x.sub ? x : null; } catch (e) { return null; } })();
  const other = view === "account" && claim && stored() && stored().id !== claim.sub ? stored() : null;
  let sb = other ? null : mk();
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
      again.hidden = true; $("[data-forgot-again]").hidden = true; ss.del("qissa:sent"); root.querySelectorAll(".mferr").forEach((x) => x.remove()); msg("");
    };
    root.querySelectorAll("[data-mode]").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); setMode(a.getAttribute("data-mode")); }));
    const was = ss.get("qissa:sent");
    const fromHash = () => setMode(location.hash === "#login" ? "login" : location.hash === "#forgot" ? "forgot" : "signup");
    fromHash(); window.addEventListener("hashchange", fromHash);
    let came = linkErr; try { came = came || sessionStorage.getItem("qissa:linkerr") || ""; sessionStorage.removeItem("qissa:linkerr"); } catch (e) {}
    if (came) { ss.del("qissa:go"); ss.del(CK); setMode("login"); msg(tr(came === "otp_expired" ? "انتهت صلاحية الرابط أو استُخدم من قبل. سجّل الدخول، أو اطلب رابطاً جديداً." : "لم يكتمل الدخول بحساب جوجل. حاول مرة أخرى."), true); }
    const go = () => { ss.set("qissa:go", "1"); location.replace(home); }; // من الدخول على طول لـ«خدماتي»
    const forgotAgain = $("[data-forgot-again]");
    // بعد الإرسال: شاشة «افتح بريدك» بدل النموذج، وترجع لو تحدّثت الصفحة
    const sent = (from, mail) => {
      setMode("sent"); mailTo = mail; const box = $("[data-sent-text]"), b = document.createElement("bdi"); b.textContent = mail; b.dir = "ltr";
      box.textContent = tr(from === "signup" ? "أرسلنا رابط التأكيد إلى" : "إذا كان هذا البريد مسجّلاً لدينا، فستجد فيه رابطاً لاختيار كلمة مرور جديدة:") + " "; box.append(b, ". " + tr("إن لم تجده فابحث في البريد غير المرغوب."));
      again.hidden = from !== "signup"; forgotAgain.hidden = from === "signup"; box.dataset.from = from;
      (from === "signup" ? mailCool : forgotCool).use((from === "signup" ? "mail:" : "forgot:") + mail.toLowerCase());
      ss.set("qissa:sent", JSON.stringify({ from, mail, at: Date.now() }));
      $("[data-sent-title]").focus({ preventScroll: true }); root.scrollIntoView({ block: "start" });
    };
    const sentTo = (x) => tr("أرسلنا رسالة التأكيد إلى") + " \u2066" + x + "\u2069. " + tr("افتحها واضغط الرابط لتكمل. وإن لم تجدها فابحث في البريد غير المرغوب.");
    const forgotCool = cool("forgot", forgotAgain.querySelector("a"), "يمكنك طلب رسالة جديدة بعد");
    $("[data-edit-mail]").addEventListener("click", (e) => { e.preventDefault(); setMode($("[data-sent-text]").dataset.from); const i = $("form").email; i.value = mailTo; i.focus(); i.select(); });
    $("form").email.addEventListener("input", () => { again.hidden = true; });
    let sending = false;
    again.querySelector("a").addEventListener("click", async (e) => {
      e.preventDefault(); if (sending || mailCool.left() || !mailTo) return; sending = true;
      const { error } = await sb.auth.resend({ type: "signup", email: mailTo, options: { emailRedirectTo: location.origin + home } }).catch((er) => ({ error: er }));
      sending = false;
      if (!error) mailCool.hit(); else if (secs(error) || error.status === 429) mailCool.hold(secs(error) || 60);
      msg(error ? why(error) : mode === "sent" ? tr("أرسلنا رسالة جديدة.") : sentTo(mailTo), !!error);
    });
    forgotAgain.querySelector("a").addEventListener("click", async (e) => {
      e.preventDefault(); if (sending || forgotCool.left() || !mailTo) return; sending = true;
      const { error } = await sb.auth.resetPasswordForEmail(mailTo, { redirectTo: location.origin + home }).catch((er) => ({ error: er }));
      sending = false;
      if (!error) forgotCool.hit(); else if (secs(error) || error.status === 429) forgotCool.hold(secs(error) || 60);
      msg(error ? why(error) : tr("أرسلنا رسالة جديدة."), !!error);
    });
    { let o = null; try { o = JSON.parse(was || "null"); } catch (e) {} if (o && o.mail && !came && Date.now() - o.at < 36e5 && !location.hash) sent(o.from, o.mail); }
    sb.auth.getSession().then(({ data }) => { if (data.session) go(); });
    const rem = $("[data-remember]");
    if (rem) rem.checked = remembered();
    const useRemember = () => { if (!rem) return; try { if (rem.checked) localStorage.removeItem("qissa:remember"); else localStorage.setItem("qissa:remember", "0"); } catch (e) {} sb = mk(); };
    $("[data-google]").addEventListener("click", async () => {
      const f = $("form"); ss.del(CK);
      if (mode === "signup") { if (!f.agree.checked) return askConsent(f); ss.set(CK, JSON.stringify(consentOf(f))); }
      goGoogle();
    });
    // نافذة واضحة قبل جوجل: لو ما وافق على الشروط، نطلب منه الموافقة هني بدل رسالة تحت النموذج
    const askConsent = (f) => {
      let d = $("[data-gconsent]");
      if (!d) {
        d = document.createElement("dialog"); d.className = "gcd"; d.setAttribute("data-gconsent", ""); d.setAttribute("aria-labelledby", "gcd-t");
        const pre = EN ? "/en" : "";
        d.innerHTML = '<form method="dialog"><h2 id="gcd-t"></h2><p class="gcd-p"></p>'
          + '<label class="mrem mck"><input type="checkbox" name="agree"><span></span></label>'
          + '<label class="mrem mck"><input type="checkbox" name="marketing"><span></span></label>'
          + '<p class="gcd-err" role="alert" hidden></p>'
          + '<button class="gbtn gcd-go" type="button"></button><button class="gcd-x" type="button"></button></form>';
        d.querySelector("h2").textContent = tr("قبل المتابعة بحساب جوجل");
        d.querySelector(".gcd-p").textContent = tr("نحتاج موافقتك على الشروط لننشئ حسابك. اقرأها من الروابط، ثم ضع علامة واضغط «موافق، تابع».");
        const sp = d.querySelectorAll(".mck span");
        sp[0].innerHTML = f.agree.closest("label").querySelector("span").innerHTML;
        sp[1].innerHTML = f.marketing ? f.marketing.closest("label").querySelector("span").innerHTML : "";
        if (!f.marketing) sp[1].closest("label").remove();
        d.querySelector(".gcd-go").innerHTML = (f.closest("[data-members]") || document).querySelector("[data-google] svg").outerHTML + "<span>" + tr("موافق، تابع بحساب جوجل") + "</span>";
        d.querySelector(".gcd-x").textContent = tr("إلغاء");
        d.querySelector(".gcd-x").addEventListener("click", () => d.close());
        d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
        d.querySelector(".gcd-go").addEventListener("click", () => {
          const a = d.querySelector("[name=agree]"), err = d.querySelector(".gcd-err");
          if (!a.checked) { err.textContent = tr("ضع علامة على الموافقة أولاً."); err.hidden = false; a.focus(); return; }
          err.hidden = true; f.agree.checked = true;
          const m = d.querySelector("[name=marketing]"); if (m && f.marketing) f.marketing.checked = m.checked;
          ss.set(CK, JSON.stringify(consentOf(f))); d.close(); goGoogle();
        });
        document.body.append(d);
      }
      const m = d.querySelector("[name=marketing]"); if (m && f.marketing) m.checked = f.marketing.checked;
      d.querySelector("[name=agree]").checked = false; d.querySelector(".gcd-err").hidden = true;
      if (d.showModal) d.showModal(); else return nope(f.agree, "وافق على شروط الاستخدام وسياسة الخصوصية لتكمل.");
    };
    const goGoogle = async () => {
      useRemember();
      ss.set("qissa:go", "1");
      const { error } = await sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: location.origin + home } });
      if (error) msg(tr("تعذّر فتح جوجل. حاول مرة أخرى."), true);
    };
    $("form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const f = e.target, email = f.email.value.trim(), password = f.password.value;
      again.hidden = true;
      if (mode === "signup" && f.name.value.trim().length < 2) return nope(f.name, "اكتب اسمك.");
      if (!okMail(email)) return nope(f.email, "اكتب بريدك الإلكتروني بشكل صحيح.");
      if (mode === "login" && !password) return nope(f.password, "اكتب كلمة المرور.");
      if (mode === "signup" && password.length < 8) return nope(f.password, "يجب أن تكون كلمة المرور 8 أحرف أو أكثر.");
      if (mode === "signup" && !f.agree.checked) return nope(f.agree, "وافق على شروط الاستخدام وسياسة الخصوصية لتكمل.");
      const btn = $("[data-submit]"); btn.disabled = true; msg(""); ss.del(CK); useRemember();
      try {
        if (mode === "forgot") {
          forgotCool.use("forgot:" + email.toLowerCase());
          if (forgotCool.left()) { msg(tr("يمكنك طلب رسالة جديدة بعد") + " " + mmss(forgotCool.left()), true); return; }
          const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + home });
          if (error) { if (secs(error)) forgotCool.hold(secs(error)); } else forgotCool.hit();
          if (error) msg(why(error), true); else sent("forgot", email);
        } else if (mode === "signup") {
          const { data, error } = await sb.auth.signUp({ email, password, options: { data: Object.assign({ full_name: f.name.value.trim(), lang: document.documentElement.lang === "en" ? "en" : "ar" }, consentOf(f)), emailRedirectTo: location.origin + home } });
          if (error) { msg(why(error), true); return; }
          // إيميل مسجّل من قبل: Supabase يرجّع نجاح بدون هوية وما يرسل شي
          if (data.user && data.user.identities && !data.user.identities.length) { setMode("login"); msg(tr("هذا البريد مسجّل لدينا. سجّل الدخول، أو اضغط «نسيت كلمة المرور؟»."), true); return; }
          if (data.session) { go(); return; }
          mailTo = email; mailCool.use("mail:" + email.toLowerCase()); mailCool.hit(); sent("signup", email);
        } else {
          const { error } = await sb.auth.signInWithPassword({ email, password });
          if (error) {
            if (error.code === "email_not_confirmed" || /not confirmed/i.test(error.message || "")) { mailTo = email; mailCool.use("mail:" + email.toLowerCase()); again.hidden = false; }
            msg(why(error, "البريد الإلكتروني أو كلمة المرور غير صحيحة."), true); return;
          }
          go();
        }
      } catch (er) { msg(why(er), true); } finally { btn.disabled = false; }
    });
    ready();
  }

  if (view === "account") {
    let gone = false;
    const leave = async () => {
      if (gone) return; gone = true;
      try { if (sb) await Promise.race([sb.auth.signOut({ scope: "local" }), wait(4000)]); } catch (er) {}
      // لو الشبكة طاحت، نمسح الدخول من المتصفح بكل الحالات
      [() => localStorage, () => sessionStorage].forEach((g) => { try { const S = g(); Object.keys(S).filter((k) => /^sb-.+-auth-token/.test(k) || /^qissa:(m|cool|otp|recovery|go|to|sent|consent)/.test(k)).forEach((k) => S.removeItem(k)); } catch (er) {} });
      location.replace(P + "/");
    };
    window.qissaLogout = leave;
    root.querySelectorAll("[data-logout],[data-cancel]").forEach((c) => c.addEventListener("click", (e) => {
      e.preventDefault(); const f = c.hasAttribute("data-cancel") && c.closest("[data-step]").querySelector("form");
      // كتب شي في الخانات: نسأله أول
      if (f && !c.dataset.sure && [...f.elements].some((x) => x.matches(".mfi") && x.value.trim() && x.value !== (x.dataset.was || ""))) { c.dataset.sure = "1"; msg(tr("ستفقد ما كتبته. اضغط مرة أخرى للخروج."), true); setTimeout(() => { delete c.dataset.sure; }, 8000); return; }
      leave();
    }));
    window.addEventListener("hashchange", () => { if (location.hash === "#out") leave(); });
    ready();
    if (location.hash === "#out") {
      // من صفحات موقعنا بس؛ رابط من برا ما يطلّع أحد من حسابه
      if (document.referrer.indexOf(location.origin + "/") === 0) { leave(); return; }
      history.replaceState(null, "", location.pathname);
    }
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
    (async () => {
      if (other) {
        show("switch");
        $("[data-switch-text]").textContent = tr("هذا الرابط يفتح حساباً آخر:") + " \u2066" + (claim.email || "") + "\u2069. " + tr("وأنت داخل الآن بحساب") + " \u2066" + (other.email || "") + "\u2069.";
        const go = await new Promise((r) => { $("[data-stay]").addEventListener("click", () => r(false)); $("[data-switch]").addEventListener("click", (e) => { e.preventDefault(); r(true); }); });
        if (!go) { history.replaceState(null, "", location.pathname); claim = null; }
        show("loading"); sb = mk();
      }
      const got = await Promise.race([sb.auth.getSession(), wait(12000).then(() => null)]);
      if (!got || (got.error && !(got.data && got.data.session) && (got.error.name === "AuthRetryableFetchError" || got.error.status >= 500))) return failed();
      const session = got.data.session;
      if (!session && /access_token=/.test(location.hash)) return failed(); // الشبكة طاحت قبل ما يكتمل الرابط: «حاول مرة أخرى» يكمله
      if (!session) {
        if (linkErr || claim) ss.set("qissa:linkerr", linkErr || "otp_expired");
        location.replace(P + "/join/#login"); return;
      }
      let u = session.user;
      // الرابط ما فتح حسابه (منتهي مثلاً) وباقي الحساب القديم: نقول له، وما نغيّر كلمة سر الحساب الغلط
      if (claim && claim.sub !== u.id) {
        show("switch"); $("[data-switch]").hidden = true;
        $("[data-switch-text]").textContent = tr("انتهت صلاحية الرابط أو استُخدم من قبل. سجّل الدخول، أو اطلب رابطاً جديداً.") + " " + tr("وأنت داخل الآن بحساب") + " \u2066" + (u.email || "") + "\u2069.";
        await new Promise((r) => $("[data-stay]").addEventListener("click", r)); claim = null; show("loading");
      }
      recovery = recovery && !!claim && claim.sub === u.id;
      // جلسة ثانية قديمة في التخزين الثاني تخلط الحسابات
      try { const S = remembered() ? sessionStorage : localStorage; Object.keys(S).filter((k) => /^sb-.+-auth-token/.test(k)).forEach((k) => S.removeItem(k)); } catch (e) {}
      // نعرض آخر نسخة محفوظة على الجهاز على طول، ونجيب الجديدة من القاعدة
      const ck = "qissa:m:" + u.id;
      // نفس مكان الدخول: إذا ما اختار «أبقني مسجّلاً» تروح النسخة ويا الجلسة
      const keep = (x) => { if (gone) return; try { if (x) { (remembered() ? localStorage : sessionStorage).setItem(ck, JSON.stringify(x)); if (!remembered()) localStorage.removeItem(ck); } } catch (e) {} if (window.qissaSignin) window.qissaSignin(); };
      // تغيّر الحساب في صفحة ثانية: ما نكتب بيانات واحد على الثاني
      const same = () => { const x = stored(); if (gone || (x && x.id === u.id)) return !gone; location.reload(); return false; };
      window.addEventListener("storage", (e) => { if (!e.key || /^sb-.+-auth-token$/.test(e.key)) same(); });
      window.addEventListener("pageshow", (e) => { if (e.persisted) same(); });
      document.addEventListener("visibilitychange", () => { if (!document.hidden) same(); });
      root.querySelectorAll("[data-acct]").forEach((x) => { x.textContent = u.email ? tr("أنت داخل بحساب") + " \u2066" + u.email + "\u2069" : ""; });
      if (recovery) ss.set("qissa:recovery", u.id); else recovery = ss.get("qissa:recovery") === u.id;
      // حساب سوّاه الفريق، أو رجع من رابط «نسيت كلمة المرور»: يختار كلمة سر جديدة
      if (recovery || (u.user_metadata && u.user_metadata.must_change_password)) {
        show("password");
        if (recovery) { const ps = $("[data-pass-sub]"); ps.textContent = ps.getAttribute("data-recovery"); }
        const pf0 = $("[data-pass-form]");
        pf0.addEventListener("submit", async (e) => {
          e.preventDefault();
          const a = pf0.p1.value, b = pf0.p2.value;
          if (a.length < 8) return nope(pf0.p1, "يجب أن تكون كلمة المرور 8 أحرف أو أكثر.");
          if (a !== b) return nope(pf0.p2, "كلمتا المرور غير متطابقتين.");
          const btn = pf0.querySelector("[type=submit]"); btn.disabled = true;
          const { error } = await sb.auth.updateUser({ password: a, data: { must_change_password: false } });
          btn.disabled = false;
          if (error) { msg(why(error), true); return; }
          ss.del("qissa:recovery"); ss.set("qissa:go", "1");
          await log(recovery ? "password_reset" : "password_set", {}).catch(() => {});
          history.replaceState(null, "", location.pathname); location.reload();
        });
        return;
      }
      let p = null; try { p = JSON.parse(ss.get(ck) || localStorage.getItem(ck) || "null"); } catch (e) {}
      let refill = () => {};
      const fresh = profile(u.id).then((x) => { keep(x); return x; });
      if (!p) p = await Promise.race([fresh, wait(12000).then(() => { throw new Error("timeout"); })]);
      else fresh.then((x) => { if (x) { const old = Object.assign({}, p); Object.assign(p, x); refill(old); } }).catch(() => {});
      const name = (p && p.full_name) || u.user_metadata.full_name || u.user_metadata.name || "";
      const prov = (u.app_metadata && u.app_metadata.provider) || "email";
      // +973 أو 00973 أو مسافات: كلها تصير ٨ أرقام
      const ph8 = (x) => { const d = en(x).replace(/\D/g, "").replace(/^00/, ""); return d.length > 8 ? d.replace(/^973/, "") : d; };
      const read = (f) => {
        const phone = ph8(f.phone.value), cr = normCR(f.cr.value), company = f.company.value.trim();
        if (f.name && !f.name.value.trim()) return nope(f.name, "اكتب اسمك.");
        const kind = (f.querySelector("[name=kind]:checked") || {}).value;
        if (!kind) return nope(f.querySelector("[name=kind]"), "اختر نوع المنشأة: مؤسسة فردية أو شركة.");
        if (company.length < 2) return nope(f.company, "اكتب اسم المنشأة.");
        if (!okCR(cr)) return nope(f.cr, "اكتب رقم السجل وبعده شرطة ورقم الفرع، مثل 123456-1.");
        f.cr.value = cr;
        if (!/^[36]\d{7}$/.test(phone)) return nope(f.phone, "اكتب رقم هاتف نقال بحريني من 8 أرقام يبدأ بـ3 أو 6. إذا لم يكن لديك رقم بحريني، فكلّمنا واتساب.");
        f.phone.value = phone;
        if (f.agree && !agreed && !f.agree.checked) return nope(f.agree, "وافق على شروط الاستخدام وسياسة الخصوصية لتكمل.");
        return { company_name: company, cr_number: cr, phone: "+973" + phone, _kind: kind };
      };
      const kindOf = () => (u.user_metadata && u.user_metadata.entity_type) || "";
      const wantsMail = () => !!(u.user_metadata && u.user_metadata.marketing);
      const kindName = () => ({ est: tr("مؤسسة فردية"), co: tr("شركة") })[kindOf()] || "";
      const setMeta = async (o) => { if (!Object.keys(o).length) return; const { data, error } = await sb.auth.updateUser({ data: o }); if (error) throw error; if (data && data.user) u = data.user; };
      const digits = (x) => en(x).replace(/\D/g, "");
      const verified = (ph) => !cfg.otp || (!!u.phone && digits(u.phone) === digits(ph));
      const cools = new Map(), key = (ph) => "otp:" + u.id + ":" + digits(ph);
      // الرمز المرسل ينحفظ في الصفحة: لو تحدّثت وهو يقرا الرسالة، ترجع له خانة الرمز ومعاها اللي كتبه
      const PK = "qissa:otp", LIVE = 3e5; let pmem = null;
      const pend = () => { let o = pmem; try { o = JSON.parse(ss.get(PK) || "null") || pmem; } catch (e) {} return o && o.uid === u.id && Date.now() - o.at < 36e5 ? o : null; };
      const setPend = (o) => { pmem = o; if (o) ss.set(PK, JSON.stringify(o)); else ss.del(PK); };
      const live = (o) => !!o && Date.now() - o.at < LIVE;
      const draft = (f) => ({ name: f.name && f.name.value, company: f.company.value, cr: f.cr.value, kind: (f.querySelector("[name=kind]:checked") || {}).value, phone: f.phone.value });
      const btnText = (f, on) => { const b = f.querySelector("[type=submit]"); if (!b.dataset.t) b.dataset.t = b.textContent; b.textContent = on ? tr("تأكيد الرمز") : b.dataset.t; };
      const openCode = (f, ph) => { f.dataset.sent = ph; btnText(f, true); f.querySelector("[data-otp]").hidden = false; f.code.value = ""; cools.get(f).use(key(ph)); f.code.focus(); };
      const closeCode = (f) => { delete f.dataset.sent; f.querySelector("[data-otp]").hidden = true; btnText(f, false); };
      const askCode = (ph) => msg(tr("اكتب الرمز الذي أرسلناه إلى") + " \u2066" + ph + "\u2069");
      const send = async (f, ph) => {
        const cd = cools.get(f), o = pend(); cd.use(key(ph));
        // رقم ثاني: مهلته دقيقة من آخر إرسال، مو عداد الرقم الأول
        const s = Math.max(cd.left(), o && o.ph !== ph ? Math.ceil((o.at + 6e4 - Date.now()) / 1000) : 0);
        if (s > 0) { msg(tr("يمكنك طلب رمز جديد بعد") + " " + mmss(s), true); return; }
        const { error } = await sb.auth.updateUser({ phone: ph });
        if (error) {
          if (/already|exists|registered/i.test(String(error.message || ""))) msg(tr("هذا الرقم مسجّل في حساب آخر."), true);
          else if (secs(error)) { cd.hold(secs(error)); msg(tr("يمكنك طلب رمز جديد بعد") + " " + mmss(secs(error)), true); }
          else msg(why(error, "تعذّر إرسال الرمز. حاول مرة أخرى."), true);
          return;
        }
        openCode(f, ph); cd.hit(); setPend({ uid: u.id, ph, at: Date.now(), form: f.dataset.form, d: draft(f) });
        msg(tr("أرسلنا الرمز إلى") + " \u2066" + ph + "\u2069");
      };
      // يرجّع true إذا الرقم متأكد منه، وإلا يرسل الرمز أو يتحقق منه
      const otp = async (f, ph) => {
        if (verified(ph)) return true;
        if (f.dataset.sent !== ph) { const o = pend(); if (live(o) && o.ph === ph) { openCode(f, ph); askCode(ph); } else await send(f, ph); return false; }
        const code = digits(f.code.value);
        if (code.length !== 6) { nope(f.code, "اكتب الرمز المكوّن من 6 أرقام."); return false; }
        const { data, error } = await sb.auth.verifyOtp({ phone: ph, token: code, type: "phone_change" });
        if (error) { const net = !error.status || error.status === 429 || error.status >= 500; msg(net ? why(error) : tr("الرمز غير صحيح أو انتهت صلاحيته. حاول مرة أخرى."), true); return false; }
        if (data && data.user) u = data.user;
        setPend(null); return true;
      };
      // الزر يوقف لين يخلص الحفظ كله، فما ينحفظ مرتين. وإذا رجّعت fn القيمة true تظل الصفحة تنتظر التحديث
      const onSubmit = (f, fn) => f.addEventListener("submit", async (e) => {
        e.preventDefault(); if (f.dataset.busy) return;
        const v = read(f); if (!v || !same()) return;
        const b = f.querySelector("[type=submit]"); f.dataset.busy = "1"; b.disabled = true; msg(tr("لحظة من فضلك…")); let stay = false;
        try { if (await otp(f, v.phone) && same()) stay = await fn(v); } catch (er) { msg(why(er), true); }
        if (!stay) { delete f.dataset.busy; b.disabled = false; }
      });
      const wire = (f, form) => {
        f.dataset.form = form;
        cools.set(f, cool("otp:" + u.id, f.querySelector("[data-resend]"), "يمكنك طلب رمز جديد بعد"));
        ["cr", "phone", "code"].forEach((n) => { const i = f[n]; if (i) i.addEventListener("input", () => { const v = en(i.value); if (v !== i.value) i.value = v; }); });
        f.cr.addEventListener("blur", () => { if (f.cr.value.trim()) f.cr.value = normCR(f.cr.value); });
        f.phone.addEventListener("blur", () => { const x = ph8(f.phone.value); if (x.length === 8) f.phone.value = x; });
        f.querySelector("[data-resend]").addEventListener("click", (e) => { e.preventDefault(); if (!f.dataset.sent || f.dataset.busy) return; f.dataset.busy = "1"; send(f, f.dataset.sent).catch((er) => msg(why(er), true)).finally(() => { delete f.dataset.busy; }); });
        f.addEventListener("input", () => {
          const o = pend();
          if (f.dataset.sent && "+973" + ph8(f.phone.value) !== f.dataset.sent) closeCode(f);
          else if (o && f.dataset.sent) setPend(Object.assign(o, { d: draft(f) }));
        });
      };
      const restore = (f) => {
        const o = pend(); if (!o || o.form !== f.dataset.form || verified(o.ph) || (o.form === "profile" && !live(o))) return false;
        const d = o.d || {}; if (f.name && d.name) f.name.value = d.name;
        f.company.value = d.company || ""; f.cr.value = d.cr || ""; f.phone.value = ph8(o.ph);
        const k = d.kind && f.querySelector(`[name=kind][value="${d.kind}"]`); if (k) k.checked = true;
        if (live(o)) { openCode(f, o.ph); askCode(o.ph); }
        return true;
      };
      const fill = (f, q) => {
        if (f.name) f.name.value = (q && q.full_name) || name;
        f.company.value = (q && q.company_name) || ""; f.cr.value = (q && q.cr_number) || "";
        f.phone.value = q && q.phone ? q.phone.replace(/^\+973/, "") : "";
        const k = f.querySelector(`[name=kind][value="${kindOf()}"]`); if (k) k.checked = true;
        f.marketing.checked = wantsMail();
        [...f.elements].forEach((x) => { x.dataset.was = x.value; });
      };
      // وافق وقت التسجيل (بالإيميل في بيانات حسابه، وبجوجل في الصفحة)؟ وإلا نسأله هني
      let agreed = okd(u.user_metadata) ? {} : null;
      // وافق قبل ما يروح لجوجل: تنحفظ أول ما يرجع، حتى لو حسابه قديم. وترك خانة التسويق فاضية ما يلغي موافقة سابقة
      { let c = null; try { c = JSON.parse(ss.get(CK) || "null"); } catch (e) {}
        // بس إذا هالصفحة هي رجعة جوجل لنفس الحساب، فما تنحسب موافقة واحد على غيره
        if (okd(c) && claim && claim.sub === u.id && H.has("provider_token") && Date.now() - Date.parse(c.privacy_at) < 36e5) { if (!c.marketing && wantsMail()) { delete c.marketing; delete c.marketing_at; } try { await setMeta(c); agreed = {}; } catch (e) { agreed = c; } }
        ss.del(CK); }
      if (!p || !p.phone || !p.company_name || !p.cr_number || !kindOf() || !verified(p.phone)) {
        // توّه داخل (جوجل أو رابط التأكيد) ووافق على الشروط: حسابه جاهز، يروح لـ«خدماتي» على طول.
        // بيانات المنشأة والهاتف نطلبها أول ما يفتح أي خدمة (scope.js يرجّعه هني ومعاه qissa:need)
        const need = ss.get("qissa:need"); ss.del("qissa:need");
        if (agreed && !need && (ss.get("qissa:go") || claim) && !pend()) {
          ss.del("qissa:go");
          if (agreed.privacy_version) await setMeta(agreed).catch(() => {});
          location.replace(root.dataset.svc); return;
        }
        if (need) $("[data-need]").hidden = false;
        show("phone");
        const f = $("[data-phone-form]"); f.querySelector("[data-consent]").hidden = !!agreed; fill(f, p); wire(f, "last"); restore(f);
        onSubmit(f, async (v) => {
          const kind = v._kind; delete v._kind; await setMeta(Object.assign({ entity_type: kind }, agreed || consentOf(f)));
          const row = Object.assign({ id: u.id, email: u.email, full_name: name, provider: prov }, v);
          const { error } = await sb.from("member_profiles").upsert(row);
          if (error) throw error;
          keep(row);
          await log("signup_complete", { company: v.company_name, cr: v.cr_number, type: kind, privacy: u.user_metadata.privacy_version, marketing: wantsMail() }).catch(() => {});
          ss.set("qissa:go", "1"); location.reload(); return true;
        });
        return;
      }
      // مشترك من قبل وما عندنا موافقته على هالنسخة: نسأله مرة وحدة
      if (!agreed) {
        show("consent"); const f = $("[data-consent-form]"); f.marketing.checked = wantsMail();
        await new Promise((done) => f.addEventListener("submit", async (e) => {
          e.preventDefault(); if (!f.agree.checked) return nope(f.agree, "وافق على شروط الاستخدام وسياسة الخصوصية لتكمل.");
          const b = f.querySelector("[type=submit]"); b.disabled = true; msg("");
          try { await setMeta(consentOf(f)); done(); } catch (er) { msg(why(er), true); } finally { b.disabled = false; }
        }));
        show("loading");
      } else if (agreed.privacy_version) await setMeta(agreed).catch(() => {});
      const pf = $("[data-profile-form]"); wire(pf, "profile");
      const me = () => { const b = $("[data-me]"); b.textContent = ""; [p.full_name, kindName(), p.company_name, p.cr_number].filter(Boolean).forEach((x, i) => { const d = document.createElement("bdi"); if (x === p.cr_number) d.dir = "ltr"; d.textContent = x; b.append(i ? " · " : "", d); }); };
      const openProfile = () => { closeCode(pf); fill(pf, p); show("profile"); msg(""); restore(pf); };
      // وصلت النسخة الجديدة والملف مفتوح: نحدّث الخانات اللي ما لمسها
      refill = (old) => { me(); [["name", "full_name"], ["company", "company_name"], ["cr", "cr_number"]].forEach(([n, k]) => { if (pf[n].value === (old[k] || "")) pf[n].value = p[k] || ""; }); if (pf.phone.value === String(old.phone || "").replace(/^\+973/, "")) pf.phone.value = String(p.phone || "").replace(/^\+973/, ""); };
      root.querySelector("[data-open-profile]").addEventListener("click", (e) => { e.preventDefault(); openProfile(); });
      root.querySelector("[data-back]").addEventListener("click", (e) => { e.preventDefault(); const o = pend(); if (o) setPend(Object.assign(o, { shut: 1 })); show("home"); });
      const pw = pend(); if (location.hash === "#profile" || (pw && pw.form === "profile" && !pw.shut && live(pw))) setTimeout(openProfile, 0);
      window.addEventListener("hashchange", () => { if (location.hash === "#profile") openProfile(); });
      onSubmit(pf, async (v) => {
        const kind = v._kind, kind0 = kindOf(), mk0 = wantsMail(), mk1 = pf.marketing.checked, o = {}; delete v._kind;
        if (kind !== kind0) o.entity_type = kind; if (mk1 !== mk0) { o.marketing = mk1; o.marketing_at = new Date().toISOString(); } await setMeta(o);
        v.full_name = pf.name.value.trim();
        const { data, error } = await sb.from("member_profiles").update(v).eq("id", u.id).select("id");
        if (error) throw error;
        if (!data || !data.length) throw new Error("no row");
        const before = { type: kind0, marketing: mk0, company: p.company_name, cr: p.cr_number, phone: p.phone, name: p.full_name };
        p = Object.assign(p, v); keep(p); closeCode(pf); me(); msg(tr("تم الحفظ."));
        await log("profile_update", { before, after: { type: kind, marketing: mk1, company: v.company_name, cr: v.cr_number, phone: v.phone, name: v.full_name } }).catch(() => {});
      });
      $("[data-hello]").textContent = name ? tr("مرحباً") + " " + name.split(" ")[0] : tr("مرحباً");
      me();
      const seen = sb.from("member_profiles").update({ last_seen: new Date().toISOString() }).eq("id", u.id).then(() => {}, () => {}); // بدون then ما ينرسل الطلب
      // توّه داخل: على طول لـ«خدماتي». واللي فتح «حسابي» من القائمة يشوف حسابه
      const go = (ss.get("qissa:go") || claim) && !/^#profile/.test(location.hash) && !(pw && pw.form === "profile" && !pw.shut && live(pw)); ss.del("qissa:go");
      if (go) { await Promise.race([Promise.all([seen, fresh.catch(() => {})]), wait(2500)]); const to = ss.get("qissa:to") || ""; ss.del("qissa:to"); location.replace(root.dataset.svc + (/^#[a-z]+$/.test(to) ? to : "")); return; }
      show("home");
      // لوحة الفريق: نسأل اللوحة نفسها هالحساب من الفريق؟ والدخول يتحقق من جديد هناك
      (() => {
        const tt = root.querySelector("[data-team]"), tf = root.querySelector("[data-team-form]"), tm = root.querySelector("[data-team-msg]");
        if (!tt || !tf) return;
        const code = new URLSearchParams(location.search).get("team");
        if (code && tm) { tm.textContent = tm.dataset[code === "no" ? "no" : code === "phone" ? "phone" : "err"]; tm.hidden = false; }
        const base = tf.action.replace(/\/api\/.*$/, "");
        sb.auth.getSession().then(({ data }) => {
          const tk = data && data.session && data.session.access_token;
          if (!tk) return;
          fetch(base + "/api/auth/staff-check", { headers: { Authorization: "Bearer " + tk } }).then((r) => r.json()).then((j) => { if (j && j.team) tt.hidden = false; }).catch(() => {});
        });
        tt.addEventListener("click", async (e) => {
          e.preventDefault();
          const { data } = await sb.auth.getSession();
          if (!data || !data.session) return;
          tf.access_token.value = data.session.access_token;
          tf.submit();
        });
      })();
    })().catch(failed);
  }
})();
