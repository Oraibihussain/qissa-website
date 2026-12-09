// يطلّع كل نصوص الموقع بترتيب الصفحات في ملف واحد للمراجعة: node src/export-text.js
import { writeFileSync, mkdirSync } from "node:fs";
import { site, t } from "./content.js";

const strip = (s) => String(s).replace(/<[^>]+>/g, "");
const out = [];
const P = (...l) => out.push(...l.map(strip));

for (const lang of ["ar", "en"]) {
  const L = t[lang];
  const ar = lang === "ar";
  P(`\n\n==================== ${ar ? "النسخة العربية" : "ENGLISH VERSION"} ====================\n`);

  P(`\n## ${ar ? "١) الصفحة الرئيسية" : "1) HOME"}`, `[SEO] ${L.meta.home[0]} — ${L.meta.home[1]}`);
  P(`\n### ${ar ? "الواجهة" : "Hero"}`, `${ar ? "السطر العلوي" : "Eyebrow"}: ${L.hero.eyebrow}`, `${ar ? "العنوان" : "Headline"}: ${L.hero.title.join(" ")}`, `${ar ? "النص" : "Text"}: ${L.hero.sub}`, `${ar ? "الأزرار" : "Buttons"}: ${L.cta.start} / ${L.cta.services}`);
  P(`${ar ? "بطاقات الجهات حول الشعار (تتبدل عشوائياً)" : "Entity chips around the logo (shuffled)"}: ${L.entities.map((e) => `${e[1]} (${e[2]})`).join("، ")}`);
  P(`${ar ? "الشريط المتحرك" : "Ticker"}: ${L.marquee.join(" · ")}`);
  P(`\n### ${L.founder.kicker}`, `${ar ? "العنوان" : "Title"}: ${L.founder.title}`, ...L.founder.text, `— ${L.founder.name}، ${L.founder.role}`, ar ? "(مع صورة رسمية للمؤسس)" : "(with an official portrait)");
  P(`\n### ${L.startup.kicker}`, `${ar ? "العنوان" : "Title"}: ${L.startup.title}`, L.startup.lead, ...L.startup.points.map((p, i) => `${i + 1}. ${p}`), `${ar ? "الزر" : "Button"}: ${L.startup.cta} — ${L.startup.note}`, `${ar ? "رسالة الواتساب" : "WhatsApp message"}: ${L.startup.wa}`);
  P(`\n### ${L.servicesSec.kicker}: ${L.servicesSec.title}`, L.servicesSec.sub, ...L.servicesSec.paths.map(([a]) => `[${a}]`), ...L.services.map((s, i) => `${i + 1}. ${s.title} [${s.tag}] — ${s.short}`));
  P(`\n### ${L.process.kicker}: ${L.process.title}`, ...L.process.steps.map(([a, b], i) => `${i + 1}. ${a}: ${b}`));
  P(`\n### ${L.scenarios.kicker}: ${L.scenarios.title}`, ...L.scenarios.items.map(([a, b, lk]) => `- ${a}\n  ${b}${lk ? `  [${L.scenarios.linkLabel}]` : ""}`));
  P(`\n### ${L.why.kicker}: ${L.why.title}`, ...L.why.items.map(([a, b]) => `- ${a}: ${b}`));
  P(`\n### ${L.faq.kicker}: ${L.faq.title}`, ...L.faq.items.map(([q, a]) => `س/Q: ${q}\nج/A: ${a}`));
  P(`\n### ${ar ? "الشريط الأخير (في كل الصفحات)" : "Closing band (all pages)"}`, L.band.title, L.band.sub, `${ar ? "الزر" : "Button"}: ${L.cta.whatsapp}`, `${ar ? "رسالة الواتساب الافتراضية" : "Default WhatsApp message"}: ${L.waDefault}`);

  P(`\n\n## ${ar ? "٢) صفحة الخدمات" : "2) SERVICES"}`, `[SEO] ${L.meta.services[0]} — ${L.meta.services[1]}`, `${L.servicesPage.title}`, L.servicesPage.sub);
  for (const s of L.services) P(`\n### ${s.title} [${s.tag}]`, s.lead, ...s.items.map((x) => `- ${x}`), `${ar ? "الزر" : "Button"}: ${s.id === "formation" ? L.startup.cta : L.servicesPage.ask}`);

  const a = L.about;
  P(`\n\n## ${ar ? "٣) من نحن" : "3) ABOUT"}`, `[SEO] ${L.meta.about[0]} — ${L.meta.about[1]}`, `${a.kicker}: ${a.title}`, a.lead);
  P(...a.blocks.map(([h, p]) => `\n${h}: ${p}`));
  P(`\n### ${a.valuesTitle}`, ...a.values.map(([h, p]) => `- ${h}: ${p}`));
  P(`\n### ${a.nameTitle}`, a.nameText);

  const c = L.contact;
  P(`\n\n## ${ar ? "٤) تواصل معنا" : "4) CONTACT"}`, `[SEO] ${L.meta.contact[0]} — ${L.meta.contact[1]}`, `${c.title}`, c.sub);
  P(`${ar ? "النموذج" : "Form"}: ${c.form.name} / ${c.form.phone} / ${c.form.service} / ${c.form.message} → ${c.form.send}`);
  P(`${c.cards.whatsapp}: ${site.phoneDisplay} | ${c.cards.email}: ${site.email} | ${c.cards.hours}: ${c.cards.hoursVal} | ${c.cards.instagram}: @qissaclearance`);
  P(`${c.cards.map}: ${c.cards.address} (${ar ? "مع خريطة وزر" : "with map and button"} «${c.cards.directions}»)`);
  P(`\n### ${ar ? "التذييل" : "Footer"}`, L.footer.about, `© ${site.year} ${L.brand}. ${L.footer.rights}`, ar ? "(مع خريطة صغيرة تفتح قوقل ماب)" : "(with a small map linking to Google Maps)");
}

mkdirSync("review", { recursive: true });
const head = "محتوى موقع قصة لإدارة الأعمال كاملاً (qissabusiness.com) — نسخة للمراجعة\nالموقع: عربي (الأساسي) وإنجليزي، ٤ صفحات لكل لغة. الجمهور: الشركات والمؤسسات في البحرين (B2B).\nقاعدة اللغة المتفق عليها: فصحى سهلة في العناوين والتعريف والخدمات والأسئلة، ولهجة بحرينية خفيفة فقط في رسائل الواتساب وفي عناوين «مواقف نحلّها كل يوم» لأنها بصوت العميل.\n";
writeFileSync("review/qissa-site-content.txt", head + out.join("\n") + "\n");
console.log("كتبت", out.join("\n").length, "حرف في review/qissa-site-content.txt");
