/* «مشاركة»: يختار ملف PDF أو رسالة مكتوبة، وبعدها قائمة المشاركة حق جهازه (واتساب، إيميل، أي تطبيق).
   الملف ينرسم وينبني داخل المتصفح بس، وما ينرفع لأي مكان. */
(function () {
  const EN = document.documentElement.lang === "en", A = (a, e) => (EN ? e : a);
  const W = 1240, H = 1754, M = 90, NAVY = "#1E2A4A", YEL = "#FDB515", GREY = "#5b6478";
  const asset = (p) => (EN ? "../" : "") + "assets/img/" + p;
  const img = (src) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
  // الرسم: صفحات A4، والعربي يرسمه المتصفح نفسه فيطلع مضبوط
  async function pages(d) {
    const disp = EN ? "800 {}px Manrope,Plex,sans-serif" : "400 {}px Hayyakum,Plex,sans-serif", body = EN ? "{w} {}px Manrope,Plex,sans-serif" : "{w} {}px Plex,Manrope,sans-serif";
    const F = (s, w) => body.replace("{}", s).replace("{w}", w || 400), D = (s) => disp.replace("{}", s);
    await Promise.all([D(40), F(26), F(26, 700)].map((f) => document.fonts.load(f, A("قصة 12", "Qissa 12")).catch(() => {})));
    const logo = await img(asset("qissa-logo.png")), out = []; let c, x, y;
    const S = EN ? M : W - M, E = EN ? W - M : M; // بداية السطر ونهايته
    const say = (t, at, yy, font, col, end) => { x.font = font; x.fillStyle = col; x.textAlign = end ? "end" : "start"; x.fillText(t, at, yy); };
    const wrap = (t, font, w) => { x.font = font; const L = []; let l = ""; String(t).split(/ +/).forEach((k) => { while (x.measureText(k).width > w) { let n = k.length; while (n > 1 && x.measureText(k.slice(0, n)).width > w) n--; if (l) { L.push(l); l = ""; } L.push(k.slice(0, n)); k = k.slice(n); } const z = l ? l + " " + k : k; if (x.measureText(z).width > w && l) { L.push(l); l = k; } else l = z; }); if (l) L.push(l); return L; };
    const foot = () => say(A("قصة لخدمات الأعمال · واتساب 38177593 · qissabusiness.com", "Qissa Business Services · WhatsApp 38177593 · qissabusiness.com"), S, H - 50, F(20), GREY);
    const page = () => { if (c) foot(); c = document.createElement("canvas"); c.width = W; c.height = H; x = c.getContext("2d"); x.direction = EN ? "ltr" : "rtl"; x.fillStyle = "#fff"; x.fillRect(0, 0, W, H); out.push(c); y = M; };
    const need = (h) => { if (y + h > H - 100) page(); };
    page();
    if (logo) { const h = 110, w = logo.width * h / logo.height; x.drawImage(logo, EN ? W - M - w : M, y - 20, w, h); }
    if (d.co) say(d.co, S, y + 24, F(30, 700), NAVY);
    say([d.cr ? A("سجل رقم: ", "CR No.: ") + "\u2066" + d.cr + "\u2069" : "", new Date().toLocaleDateString(EN ? "en-GB" : "ar-BH-u-nu-latn", { day: "numeric", month: "long", year: "numeric" })].filter(Boolean).join(" · "), S, y + (d.co ? 64 : 30), F(22), GREY);
    y += 110; x.fillStyle = YEL; x.fillRect(M, y, W - M * 2, 5); y += 70;
    wrap(d.title, D(48), W - M * 2).forEach((l) => { say(l, S, y, D(48), NAVY); y += 62; });
    if (d.tag) { x.font = F(24, 700); const w = x.measureText(d.tag).width + 40; x.fillStyle = YEL; x.fillRect(EN ? M : W - M - w, y - 24, w, 48); say(d.tag, EN ? M + 20 : W - M - 20, y + 9, F(24, 700), NAVY); y += 60; }
    if (d.big) { x.fillStyle = NAVY; x.fillRect(M, y - 14, W - M * 2, 150); say(d.bigT || "", EN ? M + 36 : W - M - 36, y + 34, F(24), "rgba(255,255,255,.8)"); say(d.big, EN ? M + 36 : W - M - 36, y + 104, F(54, 700), YEL); y += 180; }
    d.sections.filter((s) => s.rows.length).forEach((s) => {
      need(130); y += 26; say(s.h, S, y, F(28, 700), NAVY); y += 20;
      s.rows.forEach(([a, b]) => {
        x.font = F(24, 700); const bw = b ? Math.min(560, x.measureText(b).width) : 0, B = b ? wrap(b, F(24, 700), 560) : [], L = wrap(a, F(24), W - M * 2 - bw - 40), n = Math.max(L.length, B.length);
        need(n * 34 + 16); L.forEach((l, i) => say(l, S, y + 32 + i * 34, F(24), "#26304a")); B.forEach((l, i) => say(l, E, y + 32 + i * 34, F(24, 700), NAVY, true));
        y += n * 34 + 14; x.fillStyle = "#e6e2d8"; x.fillRect(M, y, W - M * 2, 1);
      }); y += 26;
    });
    if (d.note) wrap(d.note, F(20), W - M * 2).forEach((l, i) => { need(30); if (!i) y += 20; say(l, S, y, F(20), GREY); y += 30; });
    foot(); return out;
  }
  // PDF بسيط: كل صفحة صورة وحدة
  async function pdf(d) {
    const cs = await pages(d), enc = new TextEncoder(), parts = [], off = []; let len = 0;
    const put = (b) => { const u = typeof b === "string" ? enc.encode(b) : b; parts.push(u); len += u.length; }, obj = (n, f) => { off[n] = len; put(n + " 0 obj\n"); f(); put("\nendobj\n"); };
    put("%PDF-1.4\n"); const N = cs.length;
    obj(1, () => put("<</Type/Catalog/Pages 2 0 R>>")); obj(2, () => put(`<</Type/Pages/Count ${N}/Kids[${cs.map((_, i) => 3 + i * 3 + " 0 R").join(" ")}]>>`));
    for (let i = 0; i < N; i++) {
      const j = new Uint8Array(await (await new Promise((r) => cs[i].toBlob(r, "image/jpeg", 0.9))).arrayBuffer()), k = 3 + i * 3, s = "q 595.28 0 0 841.89 0 0 cm /I Do Q";
      obj(k, () => put(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</XObject<</I ${k + 2} 0 R>>>>/Contents ${k + 1} 0 R>>`));
      obj(k + 1, () => put(`<</Length ${s.length}>>stream\n${s}\nendstream`));
      obj(k + 2, () => { put(`<</Type/XObject/Subtype/Image/Width ${W}/Height ${H}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${j.length}>>stream\n`); put(j); put("\nendstream"); });
      cs[i].width = 0;
    }
    const x = len, T = 3 + N * 3; put(`xref\n0 ${T}\n0000000000 65535 f \n` + off.slice(1).map((o) => String(o).padStart(10, "0") + " 00000 n \n").join("") + `trailer<</Size ${T}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
    return new File(parts, d.file + ".pdf", { type: "application/pdf" });
  }
  const ic = (p) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
  window.QShare = (d) => {
    const back = document.activeElement, m = document.createElement("div"); m.className = "vw-modal in"; m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true"); m.setAttribute("aria-labelledby", "shT");
    m.innerHTML = `<div class="vw-mbox sh"><div class="vw-h"><h2 id="shT">${A("مشاركة", "Share")}</h2><button type="button" class="vw-x" data-x aria-label="${A("إغلاق", "Close")}">${ic('<path d="M6 6l12 12M18 6L6 18"/>')}</button></div>
<button type="button" class="sh-o" data-f>${ic('<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>')}<span><b>${A("ملف PDF", "PDF file")}</b><small>${A("تقرير مرتب، يناسب المحاسب أو الشريك.", "A tidy report, for your accountant or partner.")}</small></span></button>
<button type="button" class="sh-o" data-t>${ic('<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12.5h5"/>')}<span><b>${A("رسالة مكتوبة", "Text message")}</b><small>${A("الأرقام والنتيجة كنص، تصل بسرعة في واتساب.", "The numbers and result as text, quick to send on WhatsApp.")}</small></span></button>
<p class="vw-err" role="alert" hidden></p></div>`;
    document.body.appendChild(m); const $ = (s) => m.querySelector(s), close = () => { removeEventListener("keydown", key, true); removeEventListener("hashchange", close); m.remove(); if (back && back.isConnected) back.focus(); };
    const key = (e) => { if (e.key === "Escape") { e.stopPropagation(); close(); } else if (e.key === "Tab") { const q = [...m.querySelectorAll("button")], a = q[0], z = q[q.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } } };
    addEventListener("keydown", key, true); addEventListener("hashchange", close);
    // الملف يتجهّز من أول ما تنفتح النافذة، فالضغطة تفتح قائمة الجهاز على طول
    const file = pdf(d); file.catch(() => {});
    const bad = () => { const p = $(".vw-err"); p.textContent = A("تعذّرت المشاركة. حاول مرة أخرى.", "Couldn’t share. Please try again."); p.hidden = false; };
    const send = async (o, other) => { try { if (navigator.share && (!o.files || (navigator.canShare && navigator.canShare(o)))) await navigator.share(o); else other(); close(); } catch (e) { if (e && e.name === "AbortError") return; bad(); } };
    m.addEventListener("click", async (e) => {
      if (e.target === m || e.target.closest("[data-x]")) return close();
      if (e.target.closest("[data-t]")) return send({ text: d.text }, () => window.open("https://wa.me/?text=" + encodeURIComponent(d.text), "_blank", "noopener"));
      const b = e.target.closest("[data-f]"); if (!b || b.disabled) return; b.disabled = true;
      try { const f = await file; await send({ files: [f] }, () => { const u = URL.createObjectURL(f), a = document.createElement("a"); a.href = u; a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 20000); }); } catch (er) { bad(); } b.disabled = false;
    });
    $("[data-f]").focus();
  };
})();
