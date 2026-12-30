/* قصة لخدمات الأعمال | الحركات والتفاعل */
(() => {
  const d = document, root = d.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rtl = root.dir === "rtl";
  window.__qissaReady = true;

  /* بطاقات الجهات حول القاف: ثلاث جهات عشوائية مع كل تحميل، وتتبدّل كل ٥ ثواني */
  const art = d.querySelector("[data-entities]");
  if (art) {
    const list = JSON.parse(art.dataset.entities);
    for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
    const chips = [...art.querySelectorAll(".chip")];
    const fill = (c, [svg, name, sub, link]) => {
      if (link) c.href = link;
      c.querySelector(".chip__ic svg").innerHTML = svg;
      c.querySelector("b").textContent = name;
      c.querySelector("small").textContent = sub;
    };
    chips.forEach((c, i) => fill(c, list[i]));
    let next = chips.length, inView = true;
    if ("IntersectionObserver" in window) new IntersectionObserver(([e]) => { inView = e.isIntersecting; }).observe(art);
    if (list.length > chips.length) setInterval(() => {
      if (d.hidden || !inView) return;
      chips.forEach((c, i) => {
        const item = list[next++ % list.length];
        setTimeout(() => {
          if (reduce) return fill(c, item);
          c.classList.add("is-swap");
          setTimeout(() => { fill(c, item); c.classList.remove("is-swap"); }, 380);
        }, i * 220);
      });
    }, 5000);
  }

  /* البطاقات تدور ببطء شديد على مدار الدائرة، وتبقى واقفة ومقروءة */
  if (art) {
    const cs = [...art.querySelectorAll(".chip")];
    const LAP = 140000; /* لفة كاملة كل ١٤٠ ثانية */
    let rx = 0, ry = 0, seen = true, t0 = performance.now();
    const size = () => {
      const W = art.offsetWidth, r = W * .44;
      const cw = Math.max(...cs.map((c) => c.offsetWidth)), left = art.getBoundingClientRect().left;
      const room = Math.min(left + W / 2, innerWidth - left - W / 2) - cw / 2 - 10;
      rx = Math.max(W * .2, Math.min(r, room)); ry = r;
    };
    const place = (now) => {
      const a0 = -Math.PI / 2 + ((now - t0) / LAP) * Math.PI * 2;
      cs.forEach((c, i) => {
        const a = a0 + (i * Math.PI * 2) / cs.length;
        c.style.left = `calc(50% + ${(Math.cos(a) * rx).toFixed(2)}px)`;
        c.style.top = `calc(50% + ${(Math.sin(a) * ry).toFixed(2)}px)`;
      });
    };
    size(); place(t0 + LAP * .08);
    addEventListener("resize", size);
    if ("IntersectionObserver" in window) new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(art);
    if (!reduce) { const loop = (now) => { if (seen) place(now); requestAnimationFrame(loop); }; requestAnimationFrame(loop); t0 -= LAP * .08; }
  }

  /* القاف يطفو: موجتين جيبيتين بسرعات مختلفة، فالحركة متصلة وناعمة وما توقف ولا تدور */
  const qf = d.querySelectorAll(".hero__q > *");
  if (qf.length && !reduce) {
    const t0 = performance.now();
    const float = (now) => {
      const t = (now - t0) / 1000;
      const x = Math.sin(t * 0.55) * 7, y = Math.sin(t * 0.8 + 1) * 6 - 5;
      const v = `${x.toFixed(2)}px ${y.toFixed(2)}px`;
      qf.forEach((el) => { el.style.translate = v; });
      requestAnimationFrame(float);
    };
    requestAnimationFrame(float);
  }

  /* الهيدر: يصير صلب بعد النزول، ويختفي وقت النزول السريع */
  const hdr = d.querySelector("[data-hdr]");
  let lastY = 0;
  const onScroll = () => {
    const y = scrollY;
    hdr.classList.toggle("is-solid", y > 40);
    hdr.classList.toggle("is-hidden", y > 500 && y > lastY + 4 && !d.body.classList.contains("menu-open"));
    if (y < lastY - 4) hdr.classList.remove("is-hidden");
    lastY = y;
    const fab = d.querySelector(".fab");
    if (fab) fab.classList.toggle("is-hidden", y < 300);
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* قائمة الجوال */
  const burger = d.querySelector("[data-burger]");
  burger?.addEventListener("click", () => {
    const r = burger.getBoundingClientRect();
    d.querySelector("[data-nav]").style.setProperty("--bx", `${r.left + r.width / 2}px`);
    const open = d.body.classList.toggle("menu-open");
    burger.setAttribute("aria-expanded", open);
  });
  d.querySelectorAll("[data-nav] a").forEach((a) => a.addEventListener("click", () => d.body.classList.remove("menu-open")));

  /* بطاقات الخدمات: الدائرة الكحلية تبدأ من مكان الماوس */
  d.querySelectorAll(".card").forEach((c) => c.addEventListener("pointerenter", (e) => {
    const r = c.getBoundingClientRect();
    c.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
    c.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
  }));

  /* الأسئلة الشائعة: فتح سؤال يسكّر اللي قبله */
  d.querySelectorAll(".qa").forEach((q) => q.addEventListener("toggle", () => {
    if (q.open) d.querySelectorAll(".qa[open]").forEach((o) => { if (o !== q) o.open = false; });
  }));

  /* المواقف: أزرار وسحب بالماوس */
  const track = d.querySelector("[data-track]");
  if (track) {
    d.querySelectorAll("[data-scroll]").forEach((b) => b.addEventListener("click", () => {
      const step = track.querySelector(".scard").offsetWidth + 20;
      track.scrollBy({ left: +b.dataset.scroll * step * (rtl ? -1 : 1), behavior: "smooth" });
    }));
    let down = false, sx = 0, sl = 0, moved = false;
    track.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") return; down = true; moved = false; sx = e.clientX; sl = track.scrollLeft; });
    addEventListener("pointermove", (e) => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 5) { moved = true; track.classList.add("is-drag"); } track.scrollLeft = sl - dx; });
    addEventListener("pointerup", () => { if (!down) return; down = false; track.classList.remove("is-drag"); });
    track.addEventListener("click", (e) => { if (moved) { e.preventDefault(); moved = false; } }, true);
  }

  /* نموذج التواصل: يفتح الواتساب برسالة جاهزة */
  const form = d.querySelector("[data-waform]");
  /* «لست متأكدًا»: خانة التفاصيل تصير إجبارية وعنوانها يتغير */
  if (form) {
    const sel = form.querySelector("#f-svc"), msg = form.querySelector("#f-msg"), lab = form.querySelector("[data-msg-label]");
    const sync = () => { const other = sel.value === form.dataset.other; msg.required = other; lab.textContent = other ? form.dataset.otherMsg : form.dataset.msg; };
    sel.addEventListener("change", sync); sync();
  }
  /* إيميل الرئيس التنفيذي: يُركّب هني عشان برامج السبام ما تقراه من الصفحة */
  d.querySelectorAll("[data-mail]").forEach((a) => {
    const [u, dm] = a.dataset.mail.split("|"), m = `${u}@${dm}`;
    a.href = `mailto:${m}`; const s = a.querySelector(".founder__addr"); if (s) { s.textContent = m; s.dir = "ltr"; }
  });

  /* زر اللغة: يوديك لنفس القسم أو الخدمة في اللغة الثانية */
  const langA = d.querySelector("[data-lang-switch]");
  if (langA) {
    const base = langA.getAttribute("href").split("#")[0];
    const current = () => {
      if (location.hash) return location.hash;
      const secs = [...d.querySelectorAll(".svcb[id], main section[id]")];
      const mid = innerHeight * 0.35;
      const hit = secs.filter((s) => s.getBoundingClientRect().top <= mid).pop();
      return hit && scrollY > 200 ? `#${hit.id}` : "";
    };
    langA.addEventListener("click", () => { langA.href = base + current(); });
  }

  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    /* تحقق: الاسم والتفاصيل ما تكون مسافات بس، والرقم إذا انكتب لازم يكون رقم */
    const nameEl = form.querySelector("#f-name"), msgEl = form.querySelector("#f-msg"), phoneEl = form.querySelector("#f-phone");
    [nameEl, msgEl, phoneEl].forEach((el) => el.setCustomValidity(""));
    nameEl.value = nameEl.value.trim(); msgEl.value = msgEl.value.trim(); phoneEl.value = phoneEl.value.trim();
    const toLatin = (v) => v.replace(/[٠-٩]/g, (c) => "٠١٢٣٤٥٦٧٨٩".indexOf(c)).replace(/[۰-۹]/g, (c) => "۰۱۲۳۴۵۶۷۸۹".indexOf(c));
    const digits = toLatin(phoneEl.value).replace(/\D/g, "");
    let bad = null;
    if (!nameEl.value) { nameEl.setCustomValidity(form.dataset.nameRequired); bad = nameEl; }
    else if (phoneEl.value && (!/^[+\d\s\-()٠-٩۰-۹]+$/.test(phoneEl.value) || digits.length < 7 || digits.length > 15)) { phoneEl.setCustomValidity(form.dataset.phoneInvalid); bad = phoneEl; }
    else if (msgEl.required && !msgEl.value) { msgEl.setCustomValidity(form.dataset.msgRequired); bad = msgEl; }
    if (bad) { bad.reportValidity(); bad.addEventListener("input", () => bad.setCustomValidity(""), { once: true }); return; }
    const f = new FormData(form), ar = rtl;
    const lines = [form.dataset.intro, "",
      `${ar ? "الاسم" : "Name"}: ${f.get("name")}`,
      f.get("phone") ? `${ar ? "الجوال" : "Mobile"}: ${f.get("phone")}` : "",
      f.get("service") === form.dataset.other ? form.dataset.otherWa : `${ar ? "المعاملة" : "Transaction"}: ${f.get("service")}`,
      f.get("message") ? `\n${f.get("message")}` : ""].filter((l) => l !== "" || true);
    window.open(`https://wa.me/${form.dataset.wa}?text=${encodeURIComponent(lines.join("\n").replace(/\n{3,}/g, "\n\n").trim())}`, "_blank", "noopener");
    /* للتتبع (track.js): نوع الخدمة بس، بدون الاسم أو الرقم أو الرسالة */
    d.dispatchEvent(new CustomEvent("qissa:wa-form", { detail: { service: form.querySelector("#f-svc").selectedOptions[0]?.dataset.id || "" } }));
  });

  /* صفحة الخدمات: تمييز القسم الحالي في القائمة الجانبية */
  const svcnav = d.querySelector("[data-svcnav]");
  if (svcnav && "IntersectionObserver" in window) {
    const links = [...svcnav.querySelectorAll("a")];
    const io = new IntersectionObserver((ents) => ents.forEach((en) => {
      if (!en.isIntersecting) return;
      links.forEach((l) => l.classList.toggle("is-on", l.hash === `#${en.target.id}`));
      const on = links.find((l) => l.hash === `#${en.target.id}`);
      if (on && getComputedStyle(svcnav).position !== "sticky") svcnav.scrollTo({ left: on.offsetLeft - 20, behavior: "smooth" });
    }), { rootMargin: "-40% 0px -55% 0px" });
    d.querySelectorAll(".svcb").forEach((s) => io.observe(s));
  }

  /* الحركات (GSAP) */
  const show = () => root.classList.remove("js");
  if (reduce || !window.gsap) { show(); d.querySelectorAll("[data-ftx]").forEach((x) => x.style.opacity = 1); d.querySelectorAll(".sw").forEach((w) => w.classList.add("on")); return; }
  const { gsap } = window;
  gsap.registerPlugin(window.ScrollTrigger);
  const E = "expo.out";

  /* الهيرو */
  const hero = d.querySelector("[data-hero]");
  if (hero) {
    const hl = hero.querySelector(".hl");
    hl && hl.style.setProperty("--hl", 0);
    gsap.set(".hero__q", { xPercent: -50, yPercent: -50 });
    const tl = gsap.timeline({ defaults: { ease: E } });
    tl.fromTo(".hero__q", { y: -260, rotation: -25, scale: .6, autoAlpha: 0 }, { y: 0, rotation: 0, scale: 1, autoAlpha: 1, duration: 1.4, ease: "back.out(1.6)" }, 0.1)
      .from(".orbit", { scale: .4, autoAlpha: 0, duration: 1.6, stagger: .12 }, 0.2)
      .fromTo(".hero .kicker", { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: .8 }, 0.2)
      .fromTo(".hero .line__in", { yPercent: 110 }, { yPercent: 0, y: 0, duration: 1.2, stagger: .09 }, 0.25)
      .to(hl, { "--hl": 1, duration: .9, ease: "power3.inOut" }, 0.9)
      .fromTo(".hero__s", { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 1 }, 0.75)
      .fromTo(".hero__ctas", { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 1 }, 0.9)
      .fromTo(".chip", { autoAlpha: 0, y: 30, scale: .85 }, { autoAlpha: 1, y: 0, scale: 1, duration: 1, stagger: .15, ease: "back.out(1.7)" }, 1.1);
    /* الطفو استبدلناه بالدوران حول المدار */
    /* القاف يتحرك شوي يمين ويسار مع الماوس، بدون ميلان */
    if (matchMedia("(pointer: fine)").matches) {
      const qx = gsap.quickTo(".hero__q", "x", { duration: 1.2, ease: "power3" });
      hero.addEventListener("pointermove", (e) => qx((e.clientX / innerWidth - .5) * 30));
    }
    gsap.to(".hero__art", { yPercent: 18, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });
    gsap.to(".hero__copy", { yPercent: 10, autoAlpha: .2, ease: "none", scrollTrigger: { trigger: hero, start: "center center", end: "bottom top", scrub: true } });
  }

  /* عناوين الصفحات الداخلية */
  d.querySelectorAll("[data-split]").forEach((h) => {
    gsap.from(h, { y: 60, autoAlpha: 0, duration: 1.2, ease: E, delay: .1 });
    gsap.from(".phero .kicker", { autoAlpha: 0, y: 20, duration: 1, ease: E });
    gsap.from(".phero__bg", { rotate: 10, autoAlpha: 0, duration: 1.8, ease: E });
  });

  root.classList.remove("js");
  gsap.set("[data-reveal]", { autoAlpha: 0, y: 40 });

  /* ظهور العناصر وقت النزول */
  ScrollTrigger.batch("[data-reveal]", {
    start: "top 88%",
    once: true,
    onEnter: (els) => gsap.to(els, { autoAlpha: 1, y: 0, duration: 1.1, ease: E, stagger: .08 }),
  });

  /* قسم المؤسس: الصورة تنكشف من تحت، والمربع الأصفر يتحرك، والكلام يطلع سطر سطر */
  d.querySelectorAll("[data-founder-ph]").forEach((ph) => {
    const sec = ph.closest(".founder");
    const tl = gsap.timeline({ scrollTrigger: { trigger: sec, start: "top 70%", once: true } });
    tl.fromTo(ph.querySelector(".founder__block"), { scaleY: 0, transformOrigin: "bottom" }, { scaleY: 1, duration: 1, ease: "expo.inOut" })
      .fromTo(ph.querySelector(".founder__frame"), { clipPath: "inset(100% 0 0 0 round 40px)" }, { clipPath: "inset(0% 0 0 0 round 40px)", duration: 1.4, ease: "expo.inOut" }, 0.15)
      .fromTo(ph.querySelector(".founder__frame img"), { scale: 1.25 }, { scale: 1, duration: 1.8, ease: "expo.out" }, 0.15)
      .fromTo(ph.querySelector(".founder__badge"), { autoAlpha: 0, y: 30, scale: .9 }, { autoAlpha: 1, y: 0, scale: 1, duration: .9, ease: "back.out(1.7)" }, 1.1)
      .fromTo(sec.querySelectorAll("[data-ftx]"), { autoAlpha: 0, y: 34 }, { autoAlpha: 1, y: 0, duration: 1, ease: E, stagger: .1 }, 0.4);
    gsap.fromTo(ph.querySelector(".founder__block"), { yPercent: 4 }, { yPercent: -4, ease: "none", scrollTrigger: { trigger: sec, start: "top bottom", end: "bottom top", scrub: true } });
    gsap.fromTo(sec.querySelector(".founder__wm"), { rotate: -18, yPercent: 6 }, { rotate: -4, yPercent: -6, ease: "none", scrollTrigger: { trigger: sec, start: "top bottom", end: "bottom top", scrub: true } });
  });

  /* الجملة الكبيرة: تنور كلمة كلمة مع النزول */
  const words = d.querySelectorAll(".sw");
  if (words.length) {
    ScrollTrigger.create({
      trigger: ".statement__t", start: "top 80%", end: "bottom 45%", scrub: true,
      onUpdate: (s) => { const n = Math.round(s.progress * words.length); words.forEach((w, i) => w.classList.toggle("on", i < n)); },
    });
  }

  /* خط طريقة العمل */
  const line = d.querySelector(".steps__line span");
  if (line) gsap.fromTo(line, { "--p": 0 }, { "--p": 1, ease: "none", scrollTrigger: { trigger: "[data-steps]", start: "top 75%", end: "bottom 60%", scrub: true } });

  /* المواقف تنزلق من الجنب */
  if (d.querySelector(".scard")) gsap.from(".scard", { x: rtl ? -120 : 120, autoAlpha: 0, duration: 1.2, ease: E, stagger: .08, scrollTrigger: { trigger: ".scen__track", start: "top 85%" } });

  /* القاف في الشريط الأخير يلف مع النزول */
  d.querySelectorAll(".band__q").forEach((q) => gsap.fromTo(q, { rotate: -30 }, { rotate: 0, ease: "none", scrollTrigger: { trigger: q.closest(".band"), start: "top bottom", end: "bottom top", scrub: true } }));
  d.querySelectorAll(".why__q, .name__q").forEach((q) => gsap.fromTo(q, { rotate: -14, y: 40 }, { rotate: 4, y: -40, ease: "none", scrollTrigger: { trigger: q, start: "top bottom", end: "bottom top", scrub: true } }));

  addEventListener("load", () => ScrollTrigger.refresh());
})();

/* المشترك الداخل: «تسجيل الدخول» فوق يصير اسمه ويودّيه لحسابه */
(window.qissaSignin = () => {
  try {
    const re = /^sb-.+-auth-token$/;
    let st = localStorage, k = Object.keys(localStorage).find((x) => re.test(x));
    if (!k) { st = sessionStorage; k = Object.keys(sessionStorage).find((x) => re.test(x)); }
    if (!k) return;
    const s = JSON.parse(st.getItem(k) || "null");
    const u = s && (s.user || (s.currentSession && s.currentSession.user));
    if (!u || !s.refresh_token) return;
    let p = null;
    try { p = JSON.parse(localStorage.getItem("qissa:m:" + u.id) || "null"); } catch (e) {}
    const m = u.user_metadata || {};
    const full = ((p && p.full_name) || m.full_name || m.name || "").trim();
    const first = full.split(/\s+/)[0];
    const en = document.documentElement.lang === "en";
    document.querySelectorAll("a.signin").forEach((a) => {
      a.href = (en ? "/en" : "") + "/account/";
      a.classList.add("is-in");
      const sp = a.querySelector("span");
      if (sp) sp.textContent = first || (en ? "My account" : "حسابي");
      if (full) a.title = full;
      if (a.dataset.menu) return;
      a.dataset.menu = "1";
      a.setAttribute("aria-haspopup", "menu"); a.setAttribute("aria-expanded", "false");
      const P = en ? "/en" : "";
      const t = en ? ["My profile", "Member services", "Sign out"] : ["ملفي", "خدمات المشتركين", "تسجيل الخروج"];
      const w = document.createElement("div"); w.className = "umenu-w";
      a.parentNode.insertBefore(w, a); w.appendChild(a);
      const m = document.createElement("div"); m.className = "umenu"; m.setAttribute("role", "menu"); m.hidden = true;
      [[P + "/account/#profile", t[0]], [P + "/account/#orgs", t[1]], [P + "/account/#out", t[2], "umenu__out"]].forEach(([h, x, c]) => {
        const l = document.createElement("a"); l.href = h; l.textContent = x; l.setAttribute("role", "menuitem"); if (c) l.className = c; m.appendChild(l);
      });
      w.appendChild(m);
      m.querySelector(".umenu__out").addEventListener("click", (e) => {
        e.preventDefault();
        if (window.qissaLogout) { window.qissaLogout(); return; }
        try { [localStorage, sessionStorage].forEach((S) => Object.keys(S).filter((x) => /^sb-.+-auth-token$/.test(x) || x.indexOf("qissa:m:") === 0).forEach((x) => S.removeItem(x))); } catch (er) {}
        location.replace(P + "/");
      });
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
