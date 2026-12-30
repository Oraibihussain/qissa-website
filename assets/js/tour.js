/* المرشد في «خدماتي»: يمشي مع المشترك في كل خدمة وحاسبة خطوة خطوة. يظلل العنصر ويكتب شرحاً قصيراً.
   ما يطلع بروحه: زر «دليل الاستخدام» يطلع كبير أول كل شاشة، ويصغر لأيقونة بعد ٦ ثواني أو أول ما ينزل الصفحة. */
(function () {
  const EN = document.documentElement.lang === "en";
  const vis = (el) => !!el && !el.closest("[hidden]") && el.getClientRects().length > 0;
  const $ = (s) => { for (const x of s.split("||")) { const el = document.querySelector(x.trim()); if (vis(el)) return el; } return null; };
  const shown = (s) => vis(document.querySelector(s));
  const T = EN ? { next: "Next", back: "Back", done: "Got it", skip: "Skip", of: " of ", help: "User guide", hint: "Tap for a step-by-step tour" } : { next: "التالي", back: "رجوع", done: "فهمت", skip: "تخطّي", of: " من ", help: "دليل الاستخدام", hint: "اضغط ليشرح لك كل خطوة" };
  const num = String;

  const K = () => location.hash.slice(1);
  const tool = (H, F) => ({ id: "tool", key: () => "tool:" + K(), when: () => !!H[K()] && shown(".sv-form[data-tool]"), steps: () => [
    [".sv-form", F[0], H[K()]],
    ["[data-eg-fill]", F[1], F[2]],
    [".sv-res", F[3], F[4]],
    [".sv-conf", F[5], F[6]],
    [".sv-acts", F[7], F[8]],
    [".sv-wa", F[9], F[10]],
  ] });
  const AR = [
    { id: "svc", when: () => shown(".sv-hero") && !K(), steps: [
      [".sv-hello", "هذه «خدماتي»", "كل حاسبات قصة في مكان واحد، ومجاناً."],
      [".sv-hero", "ابدأ من هنا", "اكتب عدد عمالك، ونبيّن لك كم ستدفع رسوماً كل سنة حتى 2029 بالقرارات الجديدة."],
      ['a[href="#visas"]', "عمالي وتأشيراتهم", "سجّل عمالك وتواريخ تأشيراتهم، واعرف من اقترب انتهاؤه وكم يكلّف تجديده."],
      [".sv-group:has(a[href=\"#hire\"])||.sv-group", "حاسبات العمال", "التوظيف، والتأمينات، ونهاية الخدمة، والعمل الإضافي، وغيرها. اضغط أي حاسبة وسنمشي معك فيها."],
      [".sv-help", "تريد أن ننجزها عنك؟", "اضغط هنا وتواصل معنا عبر واتساب، وفريقنا ينجز المعاملة."],
    ] },
    { id: "visas", when: () => K() === "visas" && shown(".vw-owner"), steps: [
      [".vw-owner", "منشأتك", "أخذناها من حسابك. إذا تغيّر شيء اضغط «عدّل»."],
      ['[data-vw="add"]', "أضف عمالك", "اكتب اسم العامل وتاريخ انتهاء تأشيرته. وأول ما تضغط «احفظ» يُحفظ. يمكنك إضافة عدة عمال بالتاريخ نفسه."],
      [".vw-local", "أين تُحفظ؟", "بيانات عمالك على هذا الجهاز فقط. احتفظ بنسخة PDF منها."],
      [".vw-ph", "كشف عمالك", "كم ستدفع خلال 12 شهراً. اضغط «اعرض التفاصيل» لتراها شهراً بشهر، واحفظ الكشف بصيغة PDF."],
    ] },
    tool({
      forecast: "اكتب عدد عمالك الأجانب، ونحسب لك رسوم هيئة تنظيم سوق العمل والرعاية الصحية لكل سنة حتى 2029.",
      hire: "اختر من أين ستستقدم العامل وترتيبه لديك، ثم اكتب راتبه والتذكرة والسكن.",
      vs: "اكتب راتب الأجنبي وتكاليفه وراتب البحريني، ونقارن لك تكلفة الوظيفة نفسها للاثنين.",
      sio: "اختر السنة، وبحريني أو أجنبي، ثم اكتب الأجر الشهري، ونبيّن حصتك وحصة الموظف.",
      eos: "اكتب آخر راتب أساسي، وأول يوم وآخر يوم عمل، وأيام الإجازة، ثم اختر نوع العقد وكيف انتهت الخدمة.",
      ot: "اكتب الراتب وساعات الدوام، ثم الساعات الإضافية في النهار أو الليل أو العطل.",
      part: "اكتب الراتب الشهري والأيام التي عملها في الشهر.",
      quota: "اكتب عدد موظفيك البحرينيين وعمالك الأجانب، ونبيّن نسبتك.",
      cr: "اكتب بيانات تجديد سجلك، وإذا تأخرت نحسب لك الغرامة.",
    }, ["اكتب أرقامك", "لا تعرف ماذا تكتب؟", "اضغط هنا ونملأ الخانات بمثال، ثم غيّرها إلى أرقامك.", "النتيجة", "تظهر هنا وتتغيّر مباشرة مع كل رقم تكتبه، ومعها التفصيل.", "مصدر الرقم", "«من القرار مباشرة» يعني أن الرقم من القرار الرسمي، و«تقدير» يعني أنه تقريبي ونتحقق لك من حالتك.", "احفظها أو شاركها", "احفظ النتيجة بصيغة PDF، أو شاركها مع من تريد.", "لديك سؤال؟", "اضغط هنا وتُفتح رسالة واتساب فيها أرقامك، ونردّ عليك."]),
  ];
  const ENS = [
    { id: "svc", when: () => shown(".sv-hero") && !K(), steps: [
      [".sv-hello", "My services", "All Qissa calculators in one place, free."],
      [".sv-hero", "Start here", "Enter how many workers you have, and see what you’ll pay each year until 2029 under the new decisions."],
      ['a[href="#visas"]', "My workers and visas", "Add your workers and their visa dates, and see who is close to expiring and what renewal costs."],
      [".sv-group:has(a[href=\"#hire\"])||.sv-group", "Worker calculators", "Hiring, social insurance, end of service, overtime and more. Open any one and we’ll walk you through it."],
      [".sv-help", "Want us to handle it?", "Tap here to message us on WhatsApp, and our team will do it for you."],
    ] },
    { id: "visas", when: () => K() === "visas" && shown(".vw-owner"), steps: [
      [".vw-owner", "Your business", "Taken from your account. Tap “Edit” if anything changed."],
      ['[data-vw="add"]', "Add your workers", "Enter the name and visa expiry date, then tap Save. You can add several with the same date."],
      [".vw-local", "Where is it saved?", "Your workers’ data stays on this device only. Keep a PDF copy."],
      [".vw-ph", "Your workers’ statement", "What you’ll pay over 12 months. Open the details to see it month by month, and save it as a PDF."],
    ] },
    tool({
      forecast: "Enter how many foreign workers you have, and we’ll work out the LMRA and health care fees for each year until 2029.",
      hire: "Choose where you’re hiring from and the worker’s order, then enter the salary, ticket and housing.",
      vs: "Enter the foreign worker’s salary and costs and the Bahraini salary, and we’ll compare the cost of the same job.",
      sio: "Choose the year, Bahraini or foreign, then enter the monthly wage, and we’ll show your share and the employee’s.",
      eos: "Enter the last basic wage, the first and last working days and leave taken, then the contract type and how the service ended.",
      ot: "Enter the salary and daily hours, then the overtime hours by day, night or holidays.",
      part: "Enter the monthly salary and the days worked in the month.",
      quota: "Enter how many Bahraini employees and foreign workers you have, and we’ll show your ratio.",
      cr: "Enter your CR renewal details, and if you’re late we’ll work out the fine.",
    }, ["Enter your numbers", "Not sure what to enter?", "Tap here to fill the fields with an example, then change them to yours.", "The result", "It shows here and updates as you type, with the breakdown.", "Where the number comes from", "“From the decision” means the official figure. “Estimate” means approximate, and we can check your case.", "Save or share", "Save the result as a PDF, or share it.", "Have a question?", "Tap here to open a WhatsApp message with your numbers, and we’ll reply."]),
  ];
  const SCENES = EN ? ENS : AR;

  const css = `.qt-dim{position:fixed;z-index:9998;border-radius:14px;box-shadow:0 0 0 4px #FDB515,0 0 0 9999px rgba(11,24,48,.62);pointer-events:none;transition:all .35s cubic-bezier(.2,.8,.2,1)}
.qt-tip{position:fixed;z-index:9999;left:12px;right:12px;margin:auto;max-width:380px;background:#fff;color:#1E2A4A;border-radius:18px;padding:16px 18px 14px;box-shadow:0 18px 50px rgba(0,0,0,.28);font:inherit;transition:top .35s cubic-bezier(.2,.8,.2,1),opacity .2s;direction:${EN ? "ltr" : "rtl"};text-align:start}
.qt-tip b{display:block;font-size:1.05rem;margin-bottom:4px}.qt-tip p{margin:0 0 12px;line-height:1.7;font-size:.95rem;color:#33415c}
.qt-row{display:flex;align-items:center;gap:8px}.qt-n{font-size:.8rem;color:#6b7a90;margin-inline-end:auto}
.qt-row button{font:inherit;border:0;border-radius:999px;padding:8px 16px;cursor:pointer}.qt-go{background:#1E2A4A;color:#fff;font-weight:700}.qt-bk{background:#eef1f6;color:#1E2A4A}.qt-sk{background:none;color:#6b7a90;padding:8px 6px!important;text-decoration:underline}
.qt-dots{display:flex;gap:5px;margin-bottom:10px}.qt-dots i{width:18px;height:4px;border-radius:4px;background:#e3e8f0}.qt-dots i.on{background:#FDB515}
.qt-fab{position:fixed;z-index:9990;bottom:calc(14px + env(safe-area-inset-bottom) + var(--qt-lift,0px));inset-inline-end:14px;display:flex;align-items:center;gap:10px;max-width:280px;background:#1E2A4A;color:#fff;border:0;border-radius:22px;padding:8px 18px 8px 8px;padding-inline:8px 18px;font:inherit;cursor:pointer;box-shadow:0 10px 30px rgba(11,24,48,.35),0 0 0 3px rgba(253,181,21,.9);text-align:start;transition:max-width .4s cubic-bezier(.2,.8,.2,1),padding .4s,border-radius .4s,bottom .3s,transform .2s}
.qt-fab:active{transform:scale(.95)}
.qt-ico{flex:none;display:grid;place-items:center;width:46px;height:46px;border-radius:15px;background:#FDB515;color:#1E2A4A}.qt-ico svg{width:26px;height:26px}
.qt-lb{display:flex;flex-direction:column;white-space:nowrap;overflow:hidden;transition:opacity .25s}.qt-lb b{font-size:1rem;line-height:1.3}.qt-lb small{font-size:.78rem;opacity:.75}
.qt-fab.is-mini{max-width:44px;padding:0;border-radius:50%;box-shadow:0 4px 14px rgba(11,24,48,.3),0 0 0 2px #1E2A4A}.qt-fab.is-mini .qt-lb{opacity:0;width:0}.qt-fab.is-mini .qt-ico{width:44px;height:44px;border-radius:50%}.qt-fab.is-mini .qt-ico svg{display:none}.qt-fab.is-mini .qt-ico::after{content:"?";font-weight:800;font-size:1.3rem;line-height:1}
@media (prefers-reduced-motion:reduce){.qt-dim,.qt-tip,.qt-fab{transition:none}}`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  let run = null;
  const seen = (id) => { try { return localStorage.getItem("qissa:tour:" + id) === "1"; } catch (e) { return true; } };
  const mark = (id) => { try { localStorage.setItem("qissa:tour:" + id, "1"); } catch (e) {} };
  const kid = (s) => s.key ? s.key() : s.id;
  const current = () => SCENES.find((s) => { try { return s.when(); } catch (e) { return false; } });

  function start(sc) {
    stop();
    const steps = (typeof sc.steps === "function" ? sc.steps() : sc.steps).filter((s) => $(s[0]));
    if (!steps.length) return;
    const dim = document.createElement("div"); dim.className = "qt-dim";
    const tip = document.createElement("div"); tip.className = "qt-tip"; tip.setAttribute("role", "dialog"); tip.setAttribute("aria-live", "polite");
    document.body.append(dim, tip);
    run = { sc, k: kid(sc), steps, i: 0, dim, tip };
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
  function end() { if (run) mark(run.k); stop(); }
  function stop() { if (!run) return; run.dim.remove(); run.tip.remove(); run = null; }
  addEventListener("scroll", () => run && run.place(), { passive: true });
  addEventListener("resize", () => run && run.place());
  addEventListener("keydown", (e) => { if (run && e.key === "Escape") end(); });

  const fab = document.createElement("button"); fab.type = "button"; fab.className = "qt-fab"; fab.setAttribute("aria-label", T.help); fab.innerHTML = `<span class="qt-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/><path d="M11 8.5a1.8 1.8 0 1 1 2.4 1.7c-.7.3-1.1.8-1.1 1.5"/><path d="M12.3 14.2h.01"/></svg></span><span class="qt-lb"><b>${T.help}</b><small>${T.hint}</small></span>`;
  let mt = 0; const mini = (on) => { clearTimeout(mt); fab.classList.toggle("is-mini", on); };
  const covers = () => { const a = fab.getBoundingClientRect(), w = Math.max(a.width, 230), l = EN ? a.right - w : a.left, r = l + w; return [...document.querySelectorAll("#sv a, #sv button, #sv input, #sv select, #sv .btn")].some((x) => { const b = x.getBoundingClientRect(); return b.width && b.bottom > a.top && b.top < a.bottom && b.right > l && b.left < r; }); };
  const peek = () => { mini(false); if (covers()) { mini(true); return; } mt = setTimeout(() => mini(true), 6000); };
  const typing = (on) => { fab.style.visibility = on ? "hidden" : ""; };
  document.addEventListener("focusin", (e) => { if (e.target.matches("input:not([type=radio]):not([type=checkbox]),select")) typing(true); });
  document.addEventListener("focusout", () => typing(false));
  addEventListener("scroll", () => { if (!fab.classList.contains("is-mini")) mini(true); lift(); }, { passive: true });
  // يرتفع فوق شريط النتيجة في الجوال لو كان ظاهر، وإلا يظل تحت في الزاوية
  const lift = () => { const j = document.querySelector(".sv-jump"); const on = j && !j.classList.contains("off") && getComputedStyle(j).display !== "none"; fab.style.setProperty("--qt-lift", on ? (j.offsetHeight + 10) + "px" : "0px"); };
  // الأيقونة الصغيرة فوق خانة أو زر: تختفي والضغطة تروح للي تحتها
  let ov = 0; const over = () => { clearTimeout(ov); ov = setTimeout(() => { const a = fab.getBoundingClientRect(); const on = fab.classList.contains("is-mini") && !run && [...document.querySelectorAll("#sv button,#sv input,#sv select,#sv .btn,#sv .sv-seg label")].some((x) => { const b = x.getBoundingClientRect(); return b.width && b.bottom > a.top && b.top < a.bottom && b.right > a.left && b.left < a.right; }); fab.style.opacity = on ? "0" : ""; fab.style.pointerEvents = on ? "none" : ""; fab.inert = on; }, 120); };
  addEventListener("scroll", over, { passive: true });
  fab.hidden = true; fab.onclick = () => { const sc = current(); if (sc) { mini(true); start(sc); } };
  const boot = () => document.body.appendChild(fab);
  if (document.body) boot(); else addEventListener("DOMContentLoaded", boot);

  let last = null, t = 0;
  const check = () => {
    const sc = current(), h = !sc || !!run || !!document.querySelector(".vw-modal") || document.documentElement.classList.contains("menu-open"); if (fab.hidden !== h) fab.hidden = h;
    if (run && (!sc || kid(sc) !== run.k)) stop();
    const k = sc ? kid(sc) : null;
    if (sc && k !== last && !run && !last) peek(); lift(); over(); // ما يشتغل بروحه: بس الزر يكبر شوي ويصغر
    last = k;
  };
  const mo = new MutationObserver(() => { clearTimeout(mo.t); mo.t = setTimeout(check, 150); });
  const go = () => { mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] }); mo.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["hidden", "class"] }); check(); };
  addEventListener("hashchange", () => setTimeout(check, 200));
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", go); else go();
  window.qissaTour = () => { const sc = current(); if (sc) start(sc); };
})();
