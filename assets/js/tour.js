/* المرشد في «خدماتي»: يمشي مع المشترك في كل خدمة وحاسبة خطوة خطوة. يظلل العنصر ويكتب شرحاً قصيراً.
   يشتغل مرة وحدة لكل شاشة (localStorage qissa:tour:<id>)، وزر «المرشد» يعيده في أي وقت. */
(function () {
  const EN = document.documentElement.lang === "en";
  const vis = (el) => !!el && !el.closest("[hidden]") && el.getClientRects().length > 0;
  const $ = (s) => { for (const x of s.split("||")) { const el = document.querySelector(x.trim()); if (vis(el)) return el; } return null; };
  const shown = (s) => vis(document.querySelector(s));
  const T = EN ? { next: "Next", back: "Back", done: "Got it", skip: "Skip", of: " of ", help: "Guide" } : { next: "التالي", back: "رجوع", done: "فهمت", skip: "تخطّي", of: " من ", help: "المرشد" };
  const num = (n) => EN ? String(n) : String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);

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
      [".sv-hello", "هذه «خدماتي»", "كل حاسبات قصة في مكان واحد، ومجاناً لأنك مشترك."],
      [".sv-hero", "ابدأ من هنا", "اكتب عدد عمالك، ونبيّن لك كم ستدفع رسوماً كل سنة حتى 2029 بالقانون الجديد."],
      ['a[href="#visas"]', "عمالي وتأشيراتهم", "سجّل عمالك وتواريخ تأشيراتهم مرة واحدة، ونذكّرك قبل انتهائها."],
      [".sv-group:has(a[href=\"#hire\"])||.sv-group", "حاسبات العمال", "التوظيف، والتأمينات، ونهاية الخدمة، والعمل الإضافي، وغيرها. اضغط أي حاسبة وسنمشي معك فيها."],
      [".sv-help", "تريد أن ننجزها عنك؟", "اضغط هنا وتواصل معنا بالواتساب، وفريقنا ينجز المعاملة."],
    ] },
    { id: "visas", when: () => K() === "visas" && shown(".vw-owner"), steps: [
      [".vw-owner", "بياناتك", "أخذناها من حسابك. إذا تغيّر شيء اضغط «عدّل»."],
      ['[data-vw="add"]', "أضف عمالك", "اكتب اسم العامل وتاريخ انتهاء تأشيرته. يمكنك إضافة أكثر من عامل بالتاريخ نفسه."],
      [".vw-swl", "التذكير", "نرسل لك رسالة قبل انتهاء التأشيرة بشهر، ثم قبلها بأسبوع."],
      ['[data-vw="confirm"]', "احفظ وفعّل", "بعد أن تضيف عمالك اضغط هنا ليُحفظ كل شيء."],
    ] },
    tool({
      forecast: "اكتب عدد عمالك الأجانب، ونحسب لك رسوم هيئة تنظيم سوق العمل والرعاية الصحية لكل سنة حتى 2029.",
      hire: "اختر من أين ستستقدم العامل وترتيبه لديك، ثم اكتب راتبه والتذكرة والسكن.",
      vs: "اكتب راتب الأجنبي وتكاليفه وراتب البحريني، ونقارن لك تكلفة الوظيفة نفسها للاثنين.",
      sio: "اختر السنة، وبحريني أو أجنبي، ثم اكتب الأجر الشهري، ونبيّن حصتك وحصة الموظف.",
      eos: "اكتب آخر راتب، وأول يوم وآخر يوم عمل، وأيام الإجازة التي أخذها.",
      ot: "اكتب الراتب وساعات الدوام، ثم الساعات الإضافية في النهار أو الليل أو العطل.",
      part: "اكتب الراتب الشهري والأيام التي عملها في الشهر.",
      quota: "اكتب عدد موظفيك البحرينيين وعمالك الأجانب، ونبيّن نسبتك.",
      cr: "اكتب بيانات تجديد سجلك، وإذا تأخرت نحسب لك الغرامة.",
    }, ["اكتب أرقامك", "لا تعرف ماذا تكتب؟", "اضغط هنا ونملأ الخانات بمثال، ثم غيّرها إلى أرقامك.", "النتيجة", "تظهر هنا وتتغيّر مباشرة مع كل رقم تكتبه، ومعها التفصيل.", "مصدر الرقم", "«من القرار مباشرة» يعني أن الرقم من القرار الرسمي، و«تقدير» يعني أنه تقريبي ونتحقق لك من حالتك.", "احفظها أو شاركها", "احفظ النتيجة بصيغة PDF، أو شاركها مع من تريد.", "لديك سؤال؟", "اضغط هنا وتُفتح رسالة واتساب فيها أرقامك، ونردّ عليك."]),
  ];
  const ENS = [
    { id: "svc", when: () => shown(".sv-hero") && !K(), steps: [
      [".sv-hello", "My services", "All Qissa calculators in one place, free for members."],
      [".sv-hero", "Start here", "Enter how many workers you have, and see what you’ll pay each year until 2029 under the new law."],
      ['a[href="#visas"]', "My workers and visas", "Add your workers and their visa dates once, and we’ll remind you before they expire."],
      [".sv-group:has(a[href=\"#hire\"])||.sv-group", "Worker calculators", "Hiring, social insurance, end of service, overtime and more. Open any one and we’ll walk you through it."],
      [".sv-help", "Want us to handle it?", "Tap here to message us on WhatsApp, and our team will do it for you."],
    ] },
    { id: "visas", when: () => K() === "visas" && shown(".vw-owner"), steps: [
      [".vw-owner", "Your details", "Taken from your account. Tap “Edit” if anything changed."],
      ['[data-vw="add"]', "Add your workers", "Enter the worker’s name and visa expiry date. You can add several with the same date."],
      [".vw-swl", "Reminders", "We’ll email you a month before the visa expires, and again a week before."],
      ['[data-vw="confirm"]', "Save and turn on", "Once your workers are in, tap here to save everything."],
    ] },
    tool({
      forecast: "Enter how many foreign workers you have, and we’ll work out the LMRA and health care fees for each year until 2029.",
      hire: "Choose where you’re hiring from and the worker’s order, then enter the salary, ticket and housing.",
      vs: "Enter the foreign worker’s salary and costs and the Bahraini salary, and we’ll compare the cost of the same job.",
      sio: "Choose the year, Bahraini or foreign, then enter the monthly wage, and we’ll show your share and the employee’s.",
      eos: "Enter the last salary, the first and last working days, and the leave days taken.",
      ot: "Enter the salary and daily hours, then the overtime hours by day, night or holidays.",
      part: "Enter the monthly salary and the days worked in the month.",
      quota: "Enter how many Bahraini employees and foreign workers you have, and we’ll show your ratio.",
      cr: "Enter your CR renewal details, and if you’re late we’ll work out the fine.",
    }, ["Enter your numbers", "Not sure what to enter?", "Tap here to fill the fields with an example, then change them to yours.", "The result", "It shows here and updates as you type, with the breakdown.", "Where the number comes from", "“From the decision” means the official figure. “Estimate” means approximate, and we can check your case.", "Save or share", "Save the result as a PDF, or share it.", "Have a question?", "Tap here to open a WhatsApp message with your numbers, and we’ll reply."]),
  ];
  const SCENES = EN ? ENS : AR;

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

  const fab = document.createElement("button"); fab.type = "button"; fab.className = "qt-fab"; fab.innerHTML = `<i>?</i><span>${T.help}</span>`;
  fab.hidden = true; fab.onclick = () => { const sc = current(); if (sc) start(sc); };
  const boot = () => document.body.appendChild(fab);
  if (document.body) boot(); else addEventListener("DOMContentLoaded", boot);

  let last = null, t = 0;
  const check = () => {
    const sc = current(), h = !sc || !!run || !!document.querySelector(".vw-modal"); if (fab.hidden !== h) fab.hidden = h;
    if (run && (!sc || kid(sc) !== run.k)) stop();
    const k = sc ? kid(sc) : null;
    if (sc && k !== last && !run && !seen(k)) { clearTimeout(t); t = setTimeout(() => { const s2 = current(); if (s2 && kid(s2) === k && !run) start(s2); }, 700); }
    last = k;
  };
  const mo = new MutationObserver(() => { clearTimeout(mo.t); mo.t = setTimeout(check, 150); });
  const go = () => { mo.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["hidden", "class"] }); check(); };
  addEventListener("hashchange", () => setTimeout(check, 200));
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", go); else go();
  window.qissaTour = () => { const sc = current(); if (sc) start(sc); };
})();
