/* المرشد: يمشي مع المشترك خطوة خطوة. يظلل العنصر ويكتب شرح قصير تحته.
   يشتغل مرة وحدة لكل شاشة (localStorage qissa:tour:<id>)، وزر «المرشد» يعيده في أي وقت. */
(function () {
  const EN = document.documentElement.lang === "en";
  const vis = (el) => !!el && !el.closest("[hidden]") && el.getClientRects().length > 0;
  const $ = (s) => { for (const x of s.split("||")) { const el = document.querySelector(x.trim()); if (vis(el)) return el; } return null; };
  const shown = (s) => vis(document.querySelector(s));
  const T = EN ? { next: "Next", back: "Back", done: "Got it", skip: "Skip", of: " of ", help: "Guide" } : { next: "التالي", back: "رجوع", done: "فهمت", skip: "تخطّي", of: " من ", help: "المرشد" };
  const num = (n) => EN ? String(n) : String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);

  const AR = [
    { id: "join", when: () => shown('[data-members="join"] [data-submit]') && !shown('[data-only="login"]'), steps: [
      ["[data-google]", "أسهل طريقة", "اضغط هني وادخل بحساب جوجل حقك، وما تحتاج تكتب شي."],
      ["#m-name", "أو سجّل بالإيميل", "اكتب اسمك وإيميلك، واختر كلمة سر من ٨ حروف أو أكثر."],
      ["[data-submit]", "أنشئ الحساب", "اضغط هني، وبيوصلك إيميل من قصة فيه زر «أكّد بريدي». افتحه واضغط الزر، وترجع للموقع على طول."],
      [".mhelp", "علقت؟", "اضغط هني وكلمنا واتساب، ونساعدك في أي خطوة."],
    ] },
    { id: "phone", when: () => shown('[data-step="phone"] .mkind'), steps: [
      ['[data-step="phone"] h1', "خطوة أخيرة وتخلص", "نبي نعرف منشأتك عشان نجهز لك الخدمات على مقاسها."],
      [".mkind", "نوع المنشأة", "اختر «مؤسسة فردية» أو «شركة»."],
      ["#m-company", "اسم المنشأة", "اكتبه مثل ما هو في السجل التجاري."],
      ["#m-cr", "رقم السجل", "مثل 123456-1. لو كتبته بالأرقام العربية نحوّله إنجليزي بروحنا."],
      [".mphone", "رقم تلفونك", "اكتب الرقم بدون 973، ويوصلك رمز في رسالة من Qissa."],
      ['[data-phone-form] .mbtn', "أرسل الرمز", "اضغط هني، وبعدها اكتب الرمز اللي وصلك في الخانة اللي بتطلع."],
    ] },
    { id: "home", when: () => shown('[data-step="home"] .mtile'), steps: [
      ["[data-hello]", "هذا حسابك", "هني تلقى خدماتك وبياناتك في مكان واحد."],
      ['[data-step="home"] a.mtile[href*="tajruba"]', "خدمات المشتركين", "حاسبات العمال، وتأشيرات عمالك وتذكيراتها. ابدأ من هني."],
      ["[data-open-profile]", "ملفي", "تقدر تعدل اسمك ومنشأتك ورقمك من هني في أي وقت."],
      [".signin.is-in", "حسابك دايماً فوق", "اسمك يطلع هني في كل صفحة، اضغطه وترجع لحسابك."],
    ] },
  ];
  const ARF = [ // «خدماتي» بالفصحى
    { id: "svc", when: () => shown(".sv-hero") && !location.hash.slice(1), steps: [
      [".sv-hello", "هذه «خدماتي»", "كل حاسبات قصة في مكان واحد، ومجاناً لأنك مشترك."],
      [".sv-hero", "ابدأ من هنا", "اكتب عدد عمالك، ونبيّن لك كم ستدفع رسوماً كل سنة حتى 2029 بالقانون الجديد."],
      ['a[href="#visas"]', "عمالي وتأشيراتهم", "سجّل عمالك وتواريخ تأشيراتهم مرة واحدة، ونذكّرك قبل انتهائها."],
      [".sv-group", "حاسبات العمال", "التوظيف، والتأمينات، ونهاية الخدمة، والعمل الإضافي، وغيرها. اختر ما تحتاجه."],
      [".sv-help", "تريد أن ننجزها عنك؟", "اضغط هنا وتواصل معنا بالواتساب، وفريقنا ينجز المعاملة."],
    ] },
    { id: "visas", when: () => location.hash === "#visas" && shown(".vw-owner"), steps: [
      [".vw-owner", "بياناتك", "أخذناها من حسابك. إذا تغيّر شيء اضغط «عدّل»."],
      ['[data-vw="add"]', "أضف عمالك", "اكتب اسم العامل وتاريخ انتهاء تأشيرته. يمكنك إضافة أكثر من عامل بالتاريخ نفسه."],
      [".vw-swl", "التذكير", "نرسل لك رسالة قبل انتهاء التأشيرة بشهر، ثم قبلها بأسبوع."],
      ['[data-vw="confirm"]', "احفظ وفعّل", "بعد ما تضيف عمالك اضغط هنا ليُحفظ كل شيء."],
    ] },
  ];
  const ENS = [
    { id: "join", when: () => shown('[data-members="join"] [data-submit]') && !shown('[data-only="login"]'), steps: [
      ["[data-google]", "The easy way", "Tap here and continue with your Google account. Nothing to type."],
      ["#m-name", "Or use your email", "Enter your name and email, and pick a password of 8 characters or more."],
      ["[data-submit]", "Create the account", "Tap here and we’ll email you a “Confirm my email” button. Open it, tap the button, and you’re back on the site."],
      [".mhelp", "Stuck?", "Tap here to message us on WhatsApp. We’ll help with any step."],
    ] },
    { id: "phone", when: () => shown('[data-step="phone"] .mkind'), steps: [
      ['[data-step="phone"] h1', "One last step", "Tell us about your business so we can fit the services to it."],
      [".mkind", "Business type", "Choose “Sole proprietorship” or “Company”."],
      ["#m-company", "Business name", "Write it exactly as on your commercial registration."],
      ["#m-cr", "CR number", "Like 123456-1. Arabic digits are converted for you."],
      [".mphone", "Your phone", "Enter your number without 973. We’ll text you a code from Qissa."],
      ['[data-phone-form] .mbtn', "Send the code", "Tap here, then type the code you received in the box that appears."],
    ] },
    { id: "home", when: () => shown('[data-step="home"] .mtile'), steps: [
      ["[data-hello]", "Your account", "Your services and details, all in one place."],
      ['[data-step="home"] a.mtile[href*="tajruba"]', "Members services", "Worker calculators, and your workers’ visas with reminders. Start here."],
      ["[data-open-profile]", "My profile", "Edit your name, business or phone any time."],
      [".signin.is-in", "Always up here", "Your name shows here on every page. Tap it to get back to your account."],
    ] },
    { id: "svc", when: () => shown(".sv-hero") && !location.hash.slice(1), steps: [
      [".sv-hello", "My services", "All Qissa calculators in one place, free for members."],
      [".sv-hero", "Start here", "Enter how many workers you have, and see what you’ll pay each year until 2029 under the new law."],
      ['a[href="#visas"]', "My workers and visas", "Add your workers and their visa dates once, and we’ll remind you before they expire."],
      [".sv-group", "Worker calculators", "Hiring, social insurance, end of service, overtime and more. Pick what you need."],
      [".sv-help", "Want us to handle it?", "Tap here to message us on WhatsApp, and our team will do it for you."],
    ] },
    { id: "visas", when: () => location.hash === "#visas" && shown(".vw-owner"), steps: [
      [".vw-owner", "Your details", "Taken from your account. Tap “Edit” if anything changed."],
      ['[data-vw="add"]', "Add your workers", "Enter the worker’s name and visa expiry date. You can add several with the same date."],
      [".vw-swl", "Reminders", "We’ll email you a month before the visa expires, and again a week before."],
      ['[data-vw="confirm"]', "Save and turn on", "Once your workers are in, tap here to save everything."],
    ] },
  ];
  const SCENES = EN ? ENS : AR.concat(ARF);

  const css = `.qt-dim{position:fixed;z-index:9998;border-radius:14px;box-shadow:0 0 0 4px #f5c400,0 0 0 9999px rgba(11,24,48,.62);pointer-events:none;transition:all .35s cubic-bezier(.2,.8,.2,1)}
.qt-tip{position:fixed;z-index:9999;left:12px;right:12px;margin:auto;max-width:380px;background:#fff;color:#0b1830;border-radius:18px;padding:16px 18px 14px;box-shadow:0 18px 50px rgba(0,0,0,.28);font:inherit;transition:top .35s cubic-bezier(.2,.8,.2,1),opacity .2s;direction:${EN ? "ltr" : "rtl"};text-align:start}
.qt-tip b{display:block;font-size:1.05rem;margin-bottom:4px}.qt-tip p{margin:0 0 12px;line-height:1.7;font-size:.95rem;color:#33415c}
.qt-row{display:flex;align-items:center;gap:8px}.qt-n{font-size:.8rem;color:#6b7a90;margin-inline-end:auto}
.qt-row button{font:inherit;border:0;border-radius:999px;padding:8px 16px;cursor:pointer}.qt-go{background:#0b1830;color:#fff;font-weight:700}.qt-bk{background:#eef1f6;color:#0b1830}.qt-sk{background:none;color:#6b7a90;padding:8px 6px!important;text-decoration:underline}
.qt-dots{display:flex;gap:5px;margin-bottom:10px}.qt-dots i{width:18px;height:4px;border-radius:4px;background:#e3e8f0}.qt-dots i.on{background:#f5c400}
.qt-fab{position:fixed;z-index:9990;bottom:calc(92px + env(safe-area-inset-bottom));inset-inline-end:16px;display:flex;align-items:center;gap:6px;background:#0b1830;color:#fff;border:2px solid #f5c400;border-radius:999px;padding:9px 15px;font:inherit;font-weight:700;font-size:.9rem;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.2)}
.qt-fab i{display:inline-grid;place-items:center;width:20px;height:20px;border-radius:50%;background:#f5c400;color:#0b1830;font-style:normal;font-size:.8rem}
@media (prefers-reduced-motion:reduce){.qt-dim,.qt-tip{transition:none}}`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  let run = null;
  const seen = (id) => { try { return localStorage.getItem("qissa:tour:" + id) === "1"; } catch (e) { return true; } };
  const mark = (id) => { try { localStorage.setItem("qissa:tour:" + id, "1"); } catch (e) {} };
  const current = () => SCENES.find((s) => { try { return s.when(); } catch (e) { return false; } });

  function start(sc) {
    stop();
    const steps = sc.steps.filter((s) => $(s[0]));
    if (!steps.length) return;
    const dim = document.createElement("div"); dim.className = "qt-dim";
    const tip = document.createElement("div"); tip.className = "qt-tip"; tip.setAttribute("role", "dialog"); tip.setAttribute("aria-live", "polite");
    document.body.append(dim, tip);
    run = { sc, steps, i: 0, dim, tip };
    const place = () => {
      if (!run) return; const el = $(run.steps[run.i][0]); if (!el) return;
      const r = el.getBoundingClientRect(), p = 8, h = innerHeight;
      Object.assign(dim.style, { top: r.top - p + "px", left: r.left - p + "px", width: r.width + p * 2 + "px", height: r.height + p * 2 + "px" });
      const th = tip.offsetHeight, below = r.bottom + p + 14, above = r.top - p - 14 - th;
      tip.style.top = (below + th < h - 8 ? below : above > 8 ? above : Math.max(8, h - th - 12)) + "px";
    };
    run.place = place;
    const show = () => {
      const [sel, t, d] = run.steps[run.i], n = run.steps.length, last = run.i === n - 1;
      tip.innerHTML = `<b></b><p></p><div class="qt-row"><span class="qt-n">${num(run.i + 1)}${T.of}${num(n)}</span>${last ? "" : `<button type="button" class="qt-sk">${T.skip}</button>`}${run.i ? `<button type="button" class="qt-bk">${T.back}</button>` : ""}<button type="button" class="qt-go">${last ? T.done : T.next}</button></div>`;
      tip.querySelector("b").textContent = t; tip.querySelector("p").textContent = d;
      tip.querySelector(".qt-go").onclick = () => { if (last) end(); else { run.i++; show(); } };
      const bk = tip.querySelector(".qt-bk"); if (bk) bk.onclick = () => { run.i--; show(); };
      const sk = tip.querySelector(".qt-sk"); if (sk) sk.onclick = end;
      const el = $(sel);
      el.scrollIntoView({ block: el.offsetHeight > innerHeight * 0.45 ? "start" : "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      place(); setTimeout(place, 350); setTimeout(place, 700);
      tip.querySelector(".qt-go").focus({ preventScroll: true });
    };
    run.show = show; show();
  }
  function end() { if (run) mark(run.sc.id); stop(); }
  function stop() { if (!run) return; run.dim.remove(); run.tip.remove(); run = null; }
  addEventListener("scroll", () => run && run.place(), { passive: true });
  addEventListener("resize", () => run && run.place());
  addEventListener("keydown", (e) => { if (run && e.key === "Escape") end(); });

  const fab = document.createElement("button"); fab.type = "button"; fab.className = "qt-fab"; fab.innerHTML = `<i>?</i><span>${T.help}</span>`;
  fab.hidden = true; fab.onclick = () => { const sc = current(); if (sc) start(sc); };
  const boot = () => document.body.appendChild(fab);
  if (document.body) boot(); else addEventListener("DOMContentLoaded", boot);

  let last = null, t = 0;
  const check = () => {
    const sc = current(), h = !sc || !!run || !!document.querySelector(".vw-modal"); if (fab.hidden !== h) fab.hidden = h;
    if (run && (!sc || sc.id !== run.sc.id)) stop();
    if (sc && sc.id !== last && !run && !seen(sc.id)) { clearTimeout(t); t = setTimeout(() => { const s2 = current(); if (s2 && s2.id === sc.id && !run) start(s2); }, 700); }
    last = sc ? sc.id : null;
  };
  const mo = new MutationObserver(() => { clearTimeout(mo.t); mo.t = setTimeout(check, 150); });
  const go = () => { mo.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["hidden", "class"] }); check(); };
  addEventListener("hashchange", () => setTimeout(check, 200));
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", go); else go();
  window.qissaTour = () => { const sc = current(); if (sc) start(sc); };
})();
