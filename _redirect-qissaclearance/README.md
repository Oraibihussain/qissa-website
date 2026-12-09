# تحويل الدومين القديم

هالفولدر ينرفع على نتلفاي (المشروع qissa-clearance) ويتربط فيه الدومين qissaclearance.com وwww.
ملف `_redirects` يحول أي رابط قديم بـ 301 لنفس المسار على qissabusiness.com، عشان جوجل والروابط القديمة ما تضيع.
في Network Solutions ينعدل بس: `@` (A) إلى 75.2.60.5، و`www` (CNAME) إلى qissa-clearance.netlify.app. سجلات الإيميل (MX وTXT وmail وlinks.mail) ما تنلمس.
