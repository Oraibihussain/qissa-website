# يحوّل مسودات الديوان (صفحات الخدمات والأدلة) لملف بيانات يقراه build.js
# التشغيل: python3 _source/tools/import-seo.py <فولدر صفحات-الخدمات> > _source/src/seo-pages.json
# ما يغيّر النص: بس يحوّل الماركداون لـ HTML، ويركّب الروابط الداخلية المقترحة.
import json, re, sys, html, pathlib

SRC = pathlib.Path(sys.argv[1])
SERVICES = sorted(p for p in SRC.glob("*.md") if p.name[0] in "١٢٣٤٥٦٧٨٩")
GUIDES = sorted((SRC / "أدلة").glob("*.md"))

def inline(s):
    s = html.escape(s, quote=False)
    s = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", s)
    s = re.sub(r"`([^`]+)`", r"\1", s)
    return s

def md(lines):
    """ماركداون بسيط: فقرات، قوائم، قوائم مرقمة، جداول، عناوين ## و####"""
    out, i = [], 0
    while i < len(lines):
        l = lines[i].rstrip()
        if not l.strip():
            i += 1; continue
        m = re.match(r"^(#{2,4}) (.+)", l)
        if m:
            out.append(f"<h2>{inline(m.group(2))}</h2>"); i += 1; continue
        if l.startswith("|"):
            rows = []
            while i < len(lines) and lines[i].startswith("|"):
                cells = [c.strip() for c in lines[i].strip().strip("|").split("|")]
                if not all(re.fullmatch(r":?-+:?", c) for c in cells): rows.append(cells)
                i += 1
            head, body = rows[0], rows[1:]
            out.append("<div class=\"prose__table\"><table><thead><tr>" + "".join(f"<th>{inline(c)}</th>" for c in head) + "</tr></thead><tbody>"
                       + "".join("<tr>" + "".join(f"<td>{inline(c)}</td>" for c in r) + "</tr>" for r in body) + "</tbody></table></div>")
            continue
        if re.match(r"^- ", l):
            items = []
            while i < len(lines) and re.match(r"^- ", lines[i]):
                items.append(inline(lines[i][2:].strip())); i += 1
            out.append("<ul>" + "".join(f"<li>{x}</li>" for x in items) + "</ul>"); continue
        if re.match(r"^\d+\. ", l):
            items = []
            while i < len(lines) and re.match(r"^\d+\. ", lines[i]):
                items.append(inline(re.sub(r"^\d+\. ", "", lines[i]).strip())); i += 1
            out.append("<ol>" + "".join(f"<li>{x}</li>" for x in items) + "</ol>"); continue
        para = []
        while i < len(lines) and lines[i].strip() and not re.match(r"^(#{2,4} |- |\d+\. |\|)", lines[i]):
            para.append(lines[i].strip()); i += 1
        out.append("<p>" + "<br>".join(inline(x) for x in para) + "</p>")
    return out

def section(text, start, stops):
    """النص بين عنوان start وأول عنوان من stops"""
    a = text.index(start) + len(start)
    b = min([text.index(s, a) for s in stops if s in text[a:]] or [len(text)])
    return text[a:b]

def link_first(blocks, needle, url):
    """يربط أول ظهور للنص داخل فقرة أو عنصر قائمة (مو داخل عنوان أو رابط)"""
    for k, b in enumerate(blocks):
        if b.startswith("<h2"): continue
        parts = re.split(r"(<[^>]+>)", b)
        inside_a = False
        for j, p in enumerate(parts):
            if p.startswith("<"):
                if p.startswith("<a "): inside_a = True
                if p == "</a>": inside_a = False
                continue
            if not inside_a and needle in p:
                parts[j] = p.replace(needle, f'<a href="{url}">{needle}</a>', 1)
                blocks[k] = "".join(parts)
                return True
    return False

# أسئلة تنشال بقرار حسين (١٨ ديسمبر): الديوان نفسه كتب عليها «يحتاج تحقق»
DROP_FAQ = {"How do I check my visa or work permit status?"}

QUOTES = r"«([^»]+)»|\"([^\"]+)\""

def apply_links(rules_text, intro, body, faqs):
    related = []
    for line in rules_text.splitlines():
        m = re.search(r"[←→]\s*`([^`]+)`", line)
        if not m or not line.startswith("- "): continue
        url = m.group(1)
        side = re.search(r"رابط جانبي|رابط بعد|Side link|Link after|كرابط جانبي", line)
        texts = [a or b for a, b in re.findall(QUOTES, line.split("←")[0].split("→")[0])]
        # أول نص بين علامات التنصيص هو النص اللي يصير رابط، والباقي مكانه («في خطوة ...»)
        cand = texts[:2] if " و«" in line or "\" and \"" in line else texts[:1]
        done = False
        if not side:
            for t in cand:
                faq_blocks = [a for _, a in faqs]
                if link_first(intro, t, url) or link_first(body, t, url): done = True
                elif link_first(faq_blocks, t, url):
                    for n, (q, _) in enumerate(faqs): faqs[n] = (q, faq_blocks[n])
                    done = True
        if not done:
            related.append([cand[0] if cand else url, url])
    return related

def faq_parse(lines):
    faqs, q, a = [], None, []
    for l in lines:
        m = re.match(r"^\*\*(.+\?|.+؟)\*\*\s*$", l.strip())
        if m:
            if q: faqs.append((q, md(a)[0] if len(md(a)) == 1 else "".join(md(a))))
            q, a = m.group(1), []
        elif q is not None:
            a.append(l)
    if q: faqs.append((q, "".join(md(a))))
    return faqs

def cta_parse(lines):
    lines = [l.strip() for l in lines if l.strip()]
    headline = re.sub(r"^\*\*|\*\*$", "", lines[0])
    phone = next(l for l in lines if l.startswith("📞"))
    button = next(l for l in lines if l.startswith("زر رئيسي") or l.startswith("Primary button"))
    label = [a or b for a, b in re.findall(QUOTES, button)][0]
    addr = next(l for l in lines if l.startswith("مكتب") or l.startswith("Office"))
    return {"head": headline, "phone": phone, "button": label, "addr": addr}

def meta(block, keys):
    out = {}
    for k, pats in keys.items():
        for p in pats:
            m = re.search(r"^- \*\*" + p + r":\*\*\s*(.+)$", block, re.M)
            if m: out[k] = m.group(1).strip().strip("`"); break
    return out

pages = []
for f in SERVICES:
    text = f.read_text()
    slug = None
    for lang, part_start, part_end, data_h, copy_h, links_h, ld_h in [
        ("ar", "## الصفحة العربية", "## English page", "### بيانات الصفحة", "### نص الصفحة", "### الروابط الداخلية المقترحة", "### البيانات المنظمة (JSON-LD)"),
        ("en", "## English page", "## ملاحظات للمراجعة", "### Page data", "### Page copy", "### Suggested internal links", "### Structured data (JSON-LD)"),
    ]:
        part = section(text, part_start, [part_end])
        m = meta(section(part, data_h, [copy_h]), {"path": ["الرابط", "URL"], "title": [r"عنوان الصفحة \(title\)", "Title tag"], "desc": [r"الوصف \(meta description\)", "Meta description"], "h1": [r"العنوان الرئيسي \(H1\)", "H1"]})
        copy = section(part, copy_h, [links_h]).splitlines()
        copy = [l for l in copy if not l.startswith("**H1:")]
        # نقسم: المقدمة، الأقسام، الأسئلة، الدعوة للتواصل
        idx = [i for i, l in enumerate(copy) if l.startswith("#### ")]
        intro = md(copy[: idx[0]])
        secs, faqs, cta = [], [], None
        for n, i in enumerate(idx):
            title = copy[i][5:].strip()
            chunk = copy[i + 1 : idx[n + 1] if n + 1 < len(idx) else len(copy)]
            if title in ("الأسئلة الشائعة", "Frequently asked questions"): faqs = faq_parse(chunk); faq_title = title
            elif title in ("دعوة للتواصل", "Call to action"): cta = cta_parse(chunk)
            else: secs += [f"<h2>{inline(title)}</h2>"] + md(chunk)
        faqs = [f for f in faqs if f[0] not in DROP_FAQ]
        related = apply_links(section(part, links_h, [ld_h]), intro, secs, faqs)
        ld = re.search(r"<script type=\"application/ld\+json\">\s*(.+?)\s*</script>", section(part, ld_h, ["\n---", "## "]), re.S).group(1)
        ldj = json.loads(ld)  # يتأكد إن البلوك سليم
        for node in ldj.get("@graph", []):
            if node.get("@type") == "FAQPage":
                node["mainEntity"] = [q for q in node["mainEntity"] if q["name"] not in DROP_FAQ]
                assert [q["name"] for q in node["mainEntity"]] == [q for q, _ in faqs], f.name
        ld = json.dumps(ldj, ensure_ascii=False)
        pages.append({"kind": "service", "lang": lang, "file": f.name, **m, "intro": intro, "body": secs, "faqTitle": faq_title, "faqs": faqs, "cta": cta, "related": related, "ld": ld})

for f in GUIDES:
    text = f.read_text()
    paths = re.search(r"\*\*الرابط المقترح:\*\*\s*(\S+)\s+و\s+(\S+)", text)
    for lang, start, stops, path in [("ar", "## العربي", ["## English"], paths.group(1)), ("en", "## English", ["## ملاحظات للمراجعة"], paths.group(2))]:
        part = section(text, start, stops)
        title = re.search(r"^\*\*Title:\*\*\s*(.+)$", part, re.M).group(1).strip()
        desc = re.search(r"^\*\*Meta:\*\*\s*(.+)$", part, re.M).group(1).strip()
        lines = part.splitlines()
        h = next(i for i, l in enumerate(lines) if l.startswith("# "))
        h1 = lines[h][2:].strip()
        rest = lines[h + 1 :]
        first = next((i for i, l in enumerate(rest) if l.startswith("## ")), len(rest))
        # المصادر: سطر لحاله، نحوّل الروابط لروابط حقيقية
        src_line = next((l for l in rest if l.startswith("**المصادر:**") or l.startswith("**Sources:**")), None)
        rest = [l for l in rest if l != src_line]
        body = md(rest[first if first < len(rest) else len(rest):]) if first < len(rest) else []
        intro = md(rest[:first])
        if not body and len(intro) > 1: intro, body = intro[:1], intro[1:]
        sources = None
        if src_line:
            label, items = src_line.split(":**", 1)
            sources = {"label": label.strip("*").strip(), "items": []}
            for it in items.split("·"):
                it = it.strip()
                mm = re.match(r"(.+?):\s*(\S+)$", it)
                if mm: sources["items"].append([mm.group(1).strip(), "https://" + mm.group(2).strip()])
        pages.append({"kind": "guide", "lang": lang, "file": f.name, "path": path, "title": title, "desc": desc, "h1": h1, "intro": intro, "body": body, "sources": sources})

json.dump(pages, sys.stdout, ensure_ascii=False, indent=1)
