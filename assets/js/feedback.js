/* «للاستفسارات والشكاوى والاقتراحات» في «خدماتي»: زر صغير تحت زر الدليل «؟».
   المشترك يكتب رسالته وتوصل لوحة الفريق (جدول members.feedback). الزائر بدون حساب: تسجيل الدخول أو واتساب. */
(function () {
  const URL_ = "https://cdgxcjopvtbzhskizpnl.supabase.co", ANON = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNkZ3hjam9wdnRiemhza2l6cG5sIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY3MTI1ODQsImV4cCI6MjExMjI4ODU4NH0.Xg4XFcG29-MCA8g-VhNEy36VDyTxRjUJ07cvP9N5GFE";
  const EN = document.documentElement.lang === "en";
  const T = EN ? {
    btn: "Questions, complaints & suggestions", title: "Questions, complaints and suggestions", sub: "Write to the Qissa team. We read every message.",
    kinds: [["question", "Question"], ["complaint", "Complaint"], ["suggestion", "Suggestion"]], ph: "Write your message here…", send: "Send", close: "Close",
    ok: "Thank you. Your message has reached the Qissa team.", short: "Please write at least a few words.", fail: "We couldn't send your message. Check your internet and try again.",
    limit: "You have sent many messages today. Please try again tomorrow, or message us on WhatsApp.",
    guest: "Sign in to send your message, so it reaches us with your name and we can reply to you.", signin: "Sign in", wa: "Or message us on WhatsApp",
    waMsg: "Hello, I have a message about “My services” on the Qissa website.", acc: "/en/account/",
  } : {
    btn: "للاستفسارات والشكاوى والاقتراحات", title: "للاستفسارات والشكاوى والاقتراحات", sub: "اكتب لفريق قصة، ونقرأ كل رسالة تصلنا.",
    kinds: [["question", "سؤال"], ["complaint", "شكوى"], ["suggestion", "اقتراح"]], ph: "اكتب رسالتك هنا…", send: "إرسال", close: "إغلاق",
    ok: "شكراً لك، وصلت رسالتك إلى فريق قصة.", short: "اكتب رسالتك في بضع كلمات على الأقل.", fail: "تعذّر إرسال رسالتك. تأكد من الإنترنت ثم حاول مرة أخرى.",
    limit: "أرسلت رسائل كثيرة اليوم. حاول غداً، أو راسلنا على واتساب.",
    guest: "سجّل دخولك لترسل رسالتك، فتصلنا باسمك ونستطيع الرد عليك.", signin: "تسجيل الدخول", wa: "أو راسلنا على واتساب",
    waMsg: "مرحباً، عندي رسالة بخصوص «خدماتي» في موقع قصة.", acc: "/account/",
  };
  const css = `
.qf-fab{position:fixed;z-index:9989;bottom:calc(14px + env(safe-area-inset-bottom) + var(--qt-lift,0px));inset-inline-end:14px;display:flex;align-items:center;gap:8px;max-width:300px;height:44px;background:#fff;color:#1E2A4A;border:0;border-radius:22px;padding-inline:4px 16px;font:inherit;font-size:.86rem;font-weight:700;cursor:pointer;box-shadow:0 8px 24px rgba(11,24,48,.25),0 0 0 2px #1E2A4A;transition:max-width .4s cubic-bezier(.2,.8,.2,1),padding .4s,bottom .3s,transform .2s;overflow:hidden;white-space:nowrap}
.qf-fab:active{transform:scale(.95)}
.qf-fab i{flex:none;width:36px;height:36px;border-radius:50%;background:#FDB515;display:grid;place-items:center}
.qf-fab svg{width:20px;height:20px}
.qf-fab.is-mini{max-width:44px;padding:0;justify-content:center}
.qf-fab.is-mini span{display:none}
.qf-fab.is-mini i{width:44px;height:44px}
html.qf-on .qt-fab{bottom:calc(66px + env(safe-area-inset-bottom) + var(--qt-lift,0px))!important}
.qf-dim{position:fixed;inset:0;z-index:10000;background:rgba(11,24,48,.55);display:flex;align-items:flex-end;justify-content:center}
@media(min-width:640px){.qf-dim{align-items:center}}
.qf-box{background:#fff;color:#1E2A4A;width:100%;max-width:460px;border-radius:20px 20px 0 0;padding:22px 20px calc(20px + env(safe-area-inset-bottom));box-shadow:0 20px 60px rgba(0,0,0,.3)}
@media(min-width:640px){.qf-box{border-radius:20px}}
.qf-box h2{margin:0 0 4px;font-size:1.15rem}
.qf-box p{margin:0 0 14px;font-size:.92rem;color:#2A3860}
.qf-seg{display:flex;gap:8px;margin-bottom:12px}
.qf-seg label{flex:1;position:relative}
.qf-seg input{position:absolute;opacity:0;inset:0}
.qf-seg span{display:block;text-align:center;padding:9px 6px;border-radius:12px;border:1.5px solid #d7dbe6;font-weight:700;font-size:.92rem;cursor:pointer}
.qf-seg input:checked+span{background:#1E2A4A;border-color:#1E2A4A;color:#fff}
.qf-seg input:focus-visible+span{outline:3px solid #FDB515;outline-offset:2px}
.qf-box textarea{width:100%;min-height:130px;border:1.5px solid #d7dbe6;border-radius:12px;padding:12px;font:inherit;font-size:16px;resize:vertical;color:#1E2A4A}
.qf-box textarea:focus{outline:none;border-color:#1E2A4A}
.qf-cnt{font-size:.78rem;color:#6b7590;text-align:end;margin:4px 0 10px}
.qf-row{display:flex;gap:10px;align-items:center}
.qf-row .btn{flex:1;justify-content:center}
.qf-x{background:none;border:0;color:#2A3860;font:inherit;font-weight:700;padding:10px;cursor:pointer}
.qf-msg{min-height:1.2em;font-size:.9rem;margin:10px 0 0;font-weight:600}
.qf-msg.ok{color:#137a3c}.qf-msg.err{color:#b42318}
.qf-wa{display:block;text-align:center;margin-top:12px;color:#1E2A4A;font-weight:700}
@media print{.qf-fab{display:none!important}}`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  const KEY = /^sb-.+-auth-token$/;
  const store = () => { try { return localStorage.getItem("qissa:remember") !== "0" ? localStorage : sessionStorage; } catch (e) { return null; } };
  const sess = () => { const S = store(); if (!S) return null; try { const k = Object.keys(S).find((x) => KEY.test(x)); if (!k) return null; const s = JSON.parse(S.getItem(k)); return s && s.access_token ? { k, s, S } : null; } catch (e) { return null; } };
  const fresh = async () => {
    const c = sess(); if (!c) return null;
    if ((c.s.expires_at || 0) * 1000 > Date.now() + 60000) return c.s.access_token;
    const r = await fetch(URL_ + "/auth/v1/token?grant_type=refresh_token", { method: "POST", headers: { apikey: ANON, "content-type": "application/json" }, body: JSON.stringify({ refresh_token: c.s.refresh_token }) });
    if (!r.ok) return null;
    const n = await r.json(); if (!n.access_token) return null;
    try { c.S.setItem(c.k, JSON.stringify(Object.assign({}, c.s, n))); } catch (e) {}
    return n.access_token;
  };
  const icon = '<svg viewBox="0 0 24 24" fill="none" stroke="#1E2A4A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.9A8 8 0 1 1 21 12z"/><path d="M8.5 11h7M8.5 14h4.5"/></svg>';
  const fab = document.createElement("button"); fab.type = "button"; fab.className = "qf-fab"; fab.setAttribute("aria-label", T.btn);
  fab.innerHTML = '<i>' + icon + '</i><span>' + T.btn + '</span>';
  let mt = 0; const mini = (on) => { clearTimeout(mt); fab.classList.toggle("is-mini", on); };
  addEventListener("scroll", () => { if (!fab.classList.contains("is-mini")) mini(true); }, { passive: true });

  const open = () => {
    const signed = !!sess();
    const d = document.createElement("div"); d.className = "qf-dim"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-labelledby", "qf-h");
    const wa = "https://wa.me/97338177593?text=" + encodeURIComponent(T.waMsg);
    d.innerHTML = '<div class="qf-box"><h2 id="qf-h">' + T.title + '</h2>' + (signed
      ? '<p>' + T.sub + '</p><form novalidate><div class="qf-seg" role="radiogroup">' + T.kinds.map((k, i) => '<label><input type="radio" name="kind" value="' + k[0] + '"' + (i ? '' : ' checked') + '><span>' + k[1] + '</span></label>').join('') + '</div><textarea name="msg" maxlength="2000" placeholder="' + T.ph + '" aria-label="' + T.ph + '"></textarea><div class="qf-cnt" dir="ltr"><span>0</span> / 2000</div><div class="qf-row"><button type="submit" class="btn btn--yellow">' + T.send + '</button><button type="button" class="qf-x">' + T.close + '</button></div><p class="qf-msg" aria-live="polite"></p></form>'
      : '<p>' + T.guest + '</p><div class="qf-row"><a class="btn btn--yellow" href="' + T.acc + '">' + T.signin + '</a><button type="button" class="qf-x">' + T.close + '</button></div><a class="qf-wa" href="' + wa + '" target="_blank" rel="noopener">' + T.wa + '</a>') + '</div>';
    const shut = () => { d.remove(); document.documentElement.classList.remove("qf-modal"); fab.focus(); };
    d.addEventListener("click", (e) => { if (e.target === d || e.target.closest(".qf-x")) shut(); });
    d.addEventListener("keydown", (e) => { if (e.key === "Escape") shut(); });
    document.body.appendChild(d); document.documentElement.classList.add("qf-modal");
    const f = d.querySelector("form");
    if (!f) { d.querySelector(".btn").focus(); return; }
    const ta = f.msg, cnt = f.querySelector(".qf-cnt span"), out = f.querySelector(".qf-msg"), b = f.querySelector("[type=submit]");
    ta.focus(); ta.addEventListener("input", () => { cnt.textContent = ta.value.length; });
    const say = (m, ok) => { out.textContent = m; out.className = "qf-msg " + (ok ? "ok" : "err"); };
    f.addEventListener("submit", async (e) => {
      e.preventDefault(); const msg = ta.value.trim();
      if (msg.length < 3) { say(T.short); ta.focus(); return; }
      b.disabled = true;
      try {
        const tok = await fresh(); if (!tok) { b.disabled = false; say(T.fail); return; }
        const r = await fetch(URL_ + "/rest/v1/feedback", { method: "POST", headers: { apikey: ANON, authorization: "Bearer " + tok, "content-type": "application/json", "content-profile": "members", prefer: "return=minimal" },
          body: JSON.stringify({ kind: f.kind.value, message: msg, page: (location.pathname + location.hash).slice(0, 200), lang: EN ? "en" : "ar" }) });
        if (r.ok) { say(T.ok, true); ta.value = ""; cnt.textContent = "0"; setTimeout(() => { if (d.isConnected) shut(); }, 2200); return; }
        const t = await r.text(); say(/feedback_limit/.test(t) ? T.limit : T.fail);
      } catch (err) { say(T.fail); }
      b.disabled = false;
    });
  };
  fab.onclick = open;

  // يظهر بس لما يظهر زر الدليل، ويختفي وقت الشرح أو النوافذ
  const sync = () => {
    const q = document.querySelector(".qt-fab");
    const h = !q || q.hidden || document.documentElement.classList.contains("qf-modal") || !!document.querySelector(".vw-modal");
    if (fab.hidden !== h) fab.hidden = h;
    document.documentElement.classList.toggle("qf-on", !h);
    if (q) { fab.style.visibility = q.style.visibility; fab.style.setProperty("--qt-lift", q.style.getPropertyValue("--qt-lift") || "0px"); }
  };
  const boot = () => { fab.hidden = true; document.body.appendChild(fab); sync(); mt = setTimeout(() => mini(true), 7000); setInterval(sync, 400); };
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", boot); else boot();
})();
