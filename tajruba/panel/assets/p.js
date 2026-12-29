/* لوحة فريق قصة: المشتركين (معاينة تصميم، بيانات تجريبية) */
(()=>{'use strict';
const ME=window.TESTER||'ضيفنا',$=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,q=>`&#${q.charCodeAt()};`);
const D=new Date(2026,11,29,13,0),day=864e5,ago=(d,h=0)=>new Date(D-d*day-h*36e5);
const MN=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
const dn=d=>`${d.getDate()} ${MN[d.getMonth()]}`,tn=d=>`${d.getHours()%12||12}:${String(d.getMinutes()).padStart(2,'0')} ${d.getHours()<12?'ص':'م'}`;
const rel=d=>{const k=Math.floor((D-d)/day);return k<1?`اليوم ${tn(d)}`:k<2?`أمس ${tn(d)}`:k<7?`قبل ${k} أيام`:dn(d)};
const I={home:'<path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-6h4v6"/>',users:'<circle cx="9" cy="8" r="3.5"/><circle cx="17" cy="9" r="2.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M16 14c3 0 5.5 2 5.5 5"/>',plus:'<circle cx="10" cy="8" r="4"/><path d="M2 21c0-4.4 3.6-7 8-7M18 14v6M15 17h6"/>',key:'<circle cx="8" cy="15" r="4"/><path d="M11 12l8-8M16 7l2 2M14 9l2 2"/>',phone:'<rect x="7" y="2" width="10" height="20" rx="2.5"/><path d="M11 18h2"/>',check:'<path d="M5 12l5 5 9-10"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',out:'<path d="M12 4v12M7 11l5 5 5-5M5 20h14"/>',copy:'<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',wa:'<path d="M3.5 20.5l1.4-4.2A8.5 8.5 0 1 1 8 19.3z"/>',g:'<path d="M20 12.2c0-.6-.1-1.2-.2-1.7H12v3.3h4.5a4 4 0 0 1-1.7 2.6v2.1h2.8c1.6-1.5 2.4-3.7 2.4-6.3z"/><path d="M12 20.5c2.3 0 4.2-.8 5.6-2l-2.8-2.1c-.8.5-1.7.8-2.8.8-2.2 0-4-1.5-4.7-3.4H4.5v2.2a8.5 8.5 0 0 0 7.5 4.5z"/>',mail:'<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 6.5l8.5 6 8.5-6"/>',team:'<path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/>',lock:'<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h0"/>',flow:'<path d="M5 6h14M5 12h10M5 18h6"/>'};
const ic=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;
const PROV={google:['جوجل','g','b'],email:['بريد إلكتروني','mail','g'],team:['سجّلناه نحن','team','w']};
// مشتركين تجريبيين (أسماء وأرقام وهمية)
let M=[
 {n:'أحمد يوسف',e:'ahmed.y@example.com',co:'مؤسسة النخيل للتجارة',cr:'154321-1',ph:'36001122',ok:1,p:'google',at:ago(0,2)},
 {n:'فاطمة علي',e:'fatima@example.com',co:'صالون لمسة',cr:'160022-2',ph:'33004455',ok:1,p:'email',at:ago(0,5)},
 {n:'خالد المطوع',e:'khalid@example.com',co:'شركة الساحل للمقاولات',cr:'148877-1',ph:'39007788',ok:0,p:'team',at:ago(1,3),must:1},
 {n:'Rajesh Kumar',e:'rajesh@example.com',co:'Spice Route Restaurant',cr:'171234-3',ph:'34009911',ok:1,p:'google',at:ago(1,8)},
 {n:'مريم حسن',e:'maryam.h@example.com',co:'مكتب أفق للاستشارات',cr:'165500-1',ph:'',ok:0,p:'email',at:ago(2,1),inc:1},
 {n:'عبدالله السيد',e:'abdulla@example.com',co:'ورشة الأمانة',cr:'139090-2',ph:'36112233',ok:1,p:'team',at:ago(3,4)},
 {n:'نورة جاسم',e:'noora@example.com',co:'حلويات نورة',cr:'172001-1',ph:'33221100',ok:1,p:'google',at:ago(4,6)},
 {n:'سلمان راشد',e:'salman@example.com',co:'مؤسسة راشد للنقليات',cr:'150505-1',ph:'39887766',ok:1,p:'email',at:ago(6,2)},
 {n:'Mohammed Arif',e:'arif@example.com',co:'Arif Cleaning Services',cr:'168888-1',ph:'34556677',ok:0,p:'team',at:ago(8,1),must:1},
 {n:'هدى إبراهيم',e:'huda@example.com',co:'روضة البراعم',cr:'158800-2',ph:'36778899',ok:1,p:'google',at:ago(12,3)},
 {n:'يوسف عيسى',e:'yousif@example.com',co:'شركة عيسى للتجارة',cr:'144400-1',ph:'33990011',ok:1,p:'email',at:ago(20,5)},
 {n:'زينب محمد',e:'zainab@example.com',co:'متجر زينب أونلاين',cr:'170101-1',ph:'39112244',ok:1,p:'google',at:ago(33,2)}
].map((m,i)=>({...m,id:i+1,log:[{a:m.p==='team'?'أُضيف من الفريق (حسين)':'سجّل في الموقع',t:m.at},...(m.must?[]:m.p==='team'?[{a:'غيّر كلمة المرور المؤقتة',t:new Date(+m.at+3*36e5)}]:[]),...(m.inc?[]:[{a:m.ok?'أكّد رقم هاتفه برمز SMS':'لم يُكمل تأكيد الهاتف',t:new Date(+m.at+4*36e5)}]),...(i%3===0?[{a:'فتح حاسبة رسوم العمال',t:new Date(+m.at+5*36e5)}]:[])]}));
const st=m=>m.must?['بانتظار أول دخول','w','lock']:m.inc?['لم يُكمل التسجيل','r','info']:!m.ok?['الهاتف غير مؤكد','r','phone']:['نشط','ok','check'];
const S={v:'home',f:'all',q:''};
const NAV=()=>[['home','نظرة عامة','home'],['members','المشتركين','users',M.length],['new','سجّل مشترك','plus'],['how','كيف يعمل التسجيل؟','flow']];
function nav(){$('#nav').innerHTML=NAV().map(([k,t,i,ct])=>`<a href="#${k}" class="${S.v===k?'on':''}">${ic(i)}<span>${t}</span>${ct?`<span class="ct">${ct}</span>`:''}</a>`).join('')+`<span class="sep">قريباً</span><a href="#" data-soon>${ic('info')}<span>طلبات الخدمات</span></a><a href="#" data-soon>${ic('users')}<span>مجتمع قصة</span></a>`}
const tag=([t,c,i])=>`<span class="tag ${c}">${ic(i)}${t}</span>`;
const prov=p=>{const x=PROV[p];return`<span class="tag ${x[2]}">${ic(x[1])}${x[0]}</span>`};
const av=n=>`<span class="av">${esc(n.trim()[0])}</span>`;
/* ===== نظرة عامة ===== */
const V_home=()=>{const wk=M.filter(m=>D-m.at<7*day).length,must=M.filter(m=>m.must).length,bad=M.filter(m=>!m.ok&&!m.must).length,feed=M.flatMap(m=>m.log.map(l=>({...l,m}))).sort((a,b)=>b.t-a.t).slice(0,7);
 return`<div class="head"><div><h1>هلا ${esc(ME)}</h1><p class="sub">حالة المشتركين اليوم، ${dn(D)} 2026.</p></div></div>
 <div class="kpis"><a class="kpi hl" href="#members" data-f="all"><small>كل المشتركين</small><b>${M.length}</b><span>${M.filter(m=>m.p==='google').length} بجوجل · ${M.filter(m=>m.p==='email').length} بالبريد الإلكتروني · ${M.filter(m=>m.p==='team').length} سجّلناهم</span></a>
 <a class="kpi" href="#members" data-f="week"><small>جدد هذا الأسبوع</small><b>${wk}</b><span>آخر 7 أيام</span></a>
 <a class="kpi warn" href="#members" data-f="must"><small>بانتظار أول دخول</small><b>${must}</b><span>منحناهم كلمة مرور مؤقتة</span></a>
 <a class="kpi warn" href="#members" data-f="fix"><small>يحتاجون إلى متابعة</small><b>${bad}</b><span>لم يُكملوا التسجيل أو تأكيد الهاتف</span></a></div>
 <div class="g2"><section class="card"><h2>${ic('info')} آخر النشاط</h2><ul class="feed">${feed.map(x=>`<li><span class="dot">${ic(x.a.includes('SMS')?'phone':x.a.includes('كلمة')?'key':x.a.includes('الفريق')?'team':'users')}</span><div><b>${esc(x.m.n)}</b> ${esc(x.a)}<small>${esc(x.m.co)} · ${rel(x.t)}</small></div></li>`).join('')}</ul></section>
 <section class="card"><h2>${ic('flow')} بحاجة إلى متابعتك</h2><ul class="feed">${M.filter(m=>m.must||!m.ok).map(m=>`<li data-open="${m.id}" tabindex="0" role="button" style="cursor:pointer"><span class="dot">${ic(st(m)[2])}</span><div><b>${esc(m.n)}</b><small>${st(m)[0]}${m.must?'، ذكّره بالدخول وتغيير كلمة المرور':m.inc?'، ينقصه رقم الهاتف':'، ذكّره بتأكيد رقمه'}</small></div></li>`).join('')||'<li>لا شيء، جميع المشتركين بحالة جيدة 👌</li>'}</ul></section></div>`};
/* ===== المشتركين ===== */
const FIL=[['all','الكل',()=>1],['week','جدد هذا الأسبوع',m=>D-m.at<7*day],['google','جوجل',m=>m.p==='google'],['email','بريد إلكتروني',m=>m.p==='email'],['team','سجّلناهم نحن',m=>m.p==='team'],['must','بانتظار أول دخول',m=>m.must],['fix','يحتاجون إلى متابعة',m=>!m.ok&&!m.must]];
const match=m=>{const q=S.q.trim().toLowerCase();return !q||[m.n,m.e,m.co,m.cr,m.ph].some(x=>String(x).toLowerCase().includes(q))};
const V_members=()=>{const f=FIL.find(x=>x[0]===S.f)[2],L=M.filter(m=>f(m)&&match(m));
 return`<div class="head"><div><h1>المشتركين</h1><p class="sub">${L.length} من ${M.length}${S.q?` · بحث «${esc(S.q)}»`:''}. اضغط على أي مشترك لعرض ملفه كاملاً.</p></div><button class="btn o" data-toast="في النسخة الرسمية يُنزَّل ملف Excel بالمشتركين المعروضين">${ic('out')} تصدير Excel</button></div>
 <div class="chips">${FIL.map(([k,t,fn])=>`<button type="button" data-fil="${k}" class="${S.f===k?'on':''}">${t}<span class="ct">${M.filter(fn).length}</span></button>`).join('')}</div>
 <div class="tbl">${L.length?`<table><thead><tr><th>المشترك</th><th>المنشأة</th><th>السجل</th><th>الهاتف</th><th>طريقة التسجيل</th><th>الحالة</th><th>سجّل</th></tr></thead><tbody>${L.map(m=>`<tr data-open="${m.id}" tabindex="0"><td class="c1"><div class="who">${av(m.n)}<div><b>${esc(m.n)}</b><small>${esc(m.e)}</small></div></div></td><td data-l="المنشأة">${esc(m.co)}</td><td data-l="السجل"><span class="mono">${esc(m.cr)}</span></td><td data-l="الهاتف" style="white-space:nowrap">${m.ph?`<span class="mono">${esc(m.ph)}</span> ${m.ok?`<span title="مؤكد برمز SMS" style="color:var(--ok)">${ic('check')}</span>`:''}`:'—'}</td><td data-l="طريقة التسجيل">${prov(m.p)}</td><td data-l="الحالة">${tag(st(m))}</td><td data-l="سجّل">${rel(m.at)}</td></tr>`).join('')}</tbody></table>`:`<div class="empty">لم نجد أحداً. جرّب كلمة أخرى، أو <a href="#new">سجّله بنفسك</a>.</div>`}</div>`};
function openM(id){const m=M.find(x=>x.id==id);if(!m)return;$('#dp').innerHTML=`<div class="dh">${av(m.n)}<div><h2 id="dTitle">${esc(m.n)}</h2><small>${esc(m.co)}</small></div><button class="x" data-close aria-label="سكّر">${ic('x')}</button></div>
 <div class="acts" style="margin-bottom:12px">${tag(st(m))} ${prov(m.p)}</div>
 <div class="sec"><h3>بيانات التواصل</h3><dl class="kv"><dt>البريد الإلكتروني</dt><dd class="mono">${esc(m.e)}</dd><dt>الهاتف</dt><dd>${m.ph?`<span class="mono">${esc(m.ph)}</span> ${m.ok?'<span class="tag ok">مؤكد بـSMS</span>':'<span class="tag r">غير مؤكد</span>'}`:'—'}</dd></dl></div>
 <div class="sec"><h3>المنشأة</h3><dl class="kv"><dt>الاسم</dt><dd>${esc(m.co)}</dd><dt>السجل التجاري</dt><dd class="mono">${esc(m.cr)}</dd></dl></div>
 <div class="sec"><h3>الحساب</h3><dl class="kv"><dt>طريقة التسجيل</dt><dd>${PROV[m.p][0]}</dd><dt>تاريخ التسجيل</dt><dd>${dn(m.at)} 2026، ${tn(m.at)}</dd><dt>كلمة المرور</dt><dd>${m.p==='google'?'يدخل بحساب جوجل':m.must?'<span class="tag w">مؤقتة، لم يغيّرها بعد</span>':'خاصة به'}</dd></dl></div>
 <div class="sec"><h3>سجل النشاط</h3><ul class="tl">${[...m.log].reverse().map(l=>`<li><b>${esc(l.a)}</b><small>${dn(l.t)}، ${tn(l.t)}</small></li>`).join('')}</ul></div>
 <div class="acts">${m.p!=='google'?`<button class="btn n s" data-reset="${m.id}">${ic('key')} كلمة مرور مؤقتة جديدة</button>`:''}<a class="btn o s" href="https://wa.me/973${esc(m.ph)}" target="_blank" rel="noopener" ${m.ph?'':'hidden'}>${ic('wa')} واتساب</a><button class="btn o s" data-toast="في النسخة الرسمية تُعدَّل بياناته هنا، ويُحفظ التعديل في سجل النشاط">${ic('edit')} عدّل</button></div>
 <p class="sub" style="font-size:13px;margin-top:14px">لا نرى كلمة مرور أي مشترك أبداً. يمكننا فقط منحه كلمة مؤقتة جديدة، ويغيّرها عند أول دخول.</p>`;$('#drawer').hidden=false;$('#dp').querySelector('.x').focus()}
/* ===== سجّل مشترك ===== */
const genPw=()=>{const a='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789',r=crypto.getRandomValues(new Uint32Array(10));return Array.from(r,x=>a[x%a.length]).join('').replace(/(.{5})/,'$1-')};
let NEW=null,KEEP=0,LAST=null;
const V_new=()=>NEW?credView():`<div class="head"><div><h1>سجّل مشترك بنفسك</h1><p class="sub">للعميل الذي يطلب منا إنشاء حسابه. تكتب بياناته، ونُصدر له كلمة مرور مؤقتة يغيّرها عند أول دخول.</p></div></div>
 <div class="steps"><span class="on"><i>1</i>بيانات العميل</span><span><i>2</i>نمنحه الدخول</span><span><i>3</i>يغيّر كلمة المرور</span></div>
 <form class="form card" id="nf" novalidate>
 <div class="two"><div class="f"><label for="n">اسم العميل</label><input id="n" required autocomplete="off"></div><div class="f"><label for="e">البريد الإلكتروني</label><input id="e" type="email" dir="ltr" required autocomplete="off"><small>يدخل به، وتصله عليه الإشعارات.</small></div></div>
 <div class="two"><div class="f"><label for="co">اسم المنشأة</label><input id="co" required></div><div class="f"><label for="cr">رقم السجل التجاري</label><input id="cr" dir="ltr" inputmode="text" placeholder="123456-1" required></div></div>
 <div class="f"><label for="ph">رقم الهاتف</label><div class="ph"><span>+973</span><input id="ph" inputmode="numeric" maxlength="8" dir="ltr" required></div><small>يؤكده العميل بنفسه برمز SMS عند أول دخول.</small></div>
 <div class="acts"><button class="btn y">${ic('key')} سجّله وأصدر كلمة المرور</button></div></form>`;
function credView(){const m=NEW,msg=`هلا ${m.n}،\n${m.reset?'أصدرنا لك كلمة مرور مؤقتة جديدة لحسابك في موقع قصة لخدمات الأعمال، وأُلغيت القديمة.':'أنشأنا لك حساباً في موقع قصة لخدمات الأعمال.'}\n\nرابط الدخول: qissabusiness.com/join/#login\nالبريد الإلكتروني: ${m.e}\nكلمة المرور المؤقتة: ${m.pw}\n\nعند أول دخول سيُطلب منك اختيار كلمة مرور جديدة خاصة بك، ثم يصلك رمز على هاتفك لتأكيد رقمك.\n\nلأي استفسار، تواصل معنا عبر واتساب 38177593.`;
 return`<div class="head"><div><h1>${m.reset?`كلمة مرور مؤقتة جديدة لـ${esc(m.n)}`:`تم إنشاء حساب ${esc(m.n)} ✅`}</h1><p class="sub">أعطه البريد الإلكتروني وكلمة المرور المؤقتة. تظهر كلمة المرور هذه المرة فقط، ولا تُحفظ لدينا.</p></div></div>
 ${m.reset?'':'<div class="steps"><span class="done"><i>✓</i>بيانات العميل</span><span class="on"><i>2</i>نمنحه الدخول</span><span><i>3</i>يغيّر كلمة المرور</span></div>'}
 <div class="cred"><div class="row"><div><small>البريد الإلكتروني</small><span class="mono">${esc(m.e)}</span></div><button class="btn o s" data-copy="${esc(m.e)}">${ic('copy')} انسخ</button></div>
 <div class="row"><div><small>كلمة المرور المؤقتة</small><span class="mono pw">${m.pw}</span></div><button class="btn y s" data-copy="${m.pw}">${ic('copy')} انسخ</button></div></div>
 <div class="note">${ic('lock')}<span>عند دخول العميل بهذه الكلمة، يطلب منه الموقع اختيار كلمة مرور جديدة قبل أي شيء آخر، وتُلغى المؤقتة. وإن فقدها، يمكنك إصدار كلمة جديدة من ملفه.</span></div>
 <p style="font-weight:700;margin:20px 0 0">رسالة جاهزة لإرسالها إليه:</p><div class="msg" id="msg">${esc(msg)}</div>
 <div class="acts" style="margin-top:12px"><button class="btn n" data-copy-msg>${ic('copy')} انسخ الرسالة</button><a class="btn o" href="https://wa.me/973${esc(m.ph)}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">${ic('wa')} افتحها في واتساب</a><button class="btn o" data-again>سجّل مشتركاً آخر</button></div>`}
/* ===== كيف يعمل ===== */
const V_how=()=>`<div class="head"><div><h1>كيف يعمل التسجيل؟</h1><p class="sub">هناك طريقتان: يسجّل العميل بنفسه، أو نسجّله نحن.</p></div></div>
 <div class="g2"><section class="card"><h2>${ic('team')} عندما نسجّله نحن</h2><ol class="flow"><li><div><b>نكتب بياناته في «سجّل مشترك»</b><small>الاسم والبريد الإلكتروني والمنشأة والسجل والهاتف.</small></div></li><li><div><b>تظهر كلمة مرور مؤقتة مرة واحدة</b><small>ننسخها مع البريد الإلكتروني، أو نرسل له الرسالة الجاهزة عبر واتساب.</small></div></li><li><div><b>يدخل أول مرة، فيُطلب منه كلمة مرور جديدة</b><small>لا يستطيع المتابعة قبل تغييرها، وتُلغى المؤقتة فوراً.</small></div></li><li><div><b>يؤكد رقم هاتفه برمز SMS</b><small>يصله من «Qissa» على الرقم الذي كتبناه.</small></div></li><li><div><b>يدخل «خدماتي»</b><small>وتتغير حالته في اللوحة من «بانتظار أول دخول» إلى «نشط».</small></div></li></ol></section>
 <section class="card"><h2>${ic('phone')} ما يراه العميل عند أول دخول</h2><div class="phone"><div class="scr"><img src="assets/qaf.png" alt="" width="16" height="36"><h3>اختر كلمة مرور جديدة</h3><p>أنشأ فريق قصة حسابك. اختر كلمة مرور خاصة بك قبل المتابعة.</p><div class="in">كلمة المرور الجديدة</div><div class="in">أعد كتابتها</div><div class="bt">احفظ وتابع</div></div></div></section></div>
 <section class="card" style="margin-top:16px"><h2>${ic('lock')} الأمان</h2><ul class="feed"><li><span class="dot">${ic('lock')}</span><div><b>لا نرى كلمة مرور أي مشترك</b><small>تظهر المؤقتة مرة واحدة وقت التسجيل، ثم لا تُحفظ ولا تُعرض.</small></div></li><li><span class="dot">${ic('key')}</span><div><b>إن فقدها، نُصدر له كلمة جديدة</b><small>من ملفه في اللوحة، وتُلغى القديمة.</small></div></li><li><span class="dot">${ic('info')}</span><div><b>كل تعديل يُحفظ في سجل النشاط</b><small>من سجّله، ومتى غيّر كلمة المرور، ومتى أكّد هاتفه.</small></div></li></ul></section>`;
const VIEWS={home:V_home,members:V_members,new:V_new,how:V_how};
function render(){const k=location.hash.slice(1);S.v=VIEWS[k]?k:'home';if(S.v!=='new')NEW=null;nav();$('#view').innerHTML=VIEWS[S.v]();closeSide()}
let tt;const toast=t=>{const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),2600)};
const copy=t=>{(navigator.clipboard?.writeText(t)||Promise.reject()).then(()=>toast('تم النسخ ✓'),()=>toast('تعذّر النسخ، ظلّل النص وانسخه يدوياً'))};
document.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g){NEW=null;location.hash=g.dataset.go;render();return}
 const f=e.target.closest('[data-f]');if(f)S.f=f.dataset.f;
 const fl=e.target.closest('[data-fil]');if(fl){S.f=fl.dataset.fil;render();return}
 const o=e.target.closest('[data-open]');if(o){LAST=o;openM(o.dataset.open);return}
 if(e.target.closest('[data-close]')){$('#drawer').hidden=true;LAST?.focus();return}
 const r=e.target.closest('[data-reset]');if(r&&!r.dataset.sure){r.dataset.sure=1;r.innerHTML=`${ic('key')} هل أنت متأكد؟ ستُلغى القديمة، اضغط مرة أخرى`;r.classList.add('warnb');return}if(r){const m=M.find(x=>x.id==r.dataset.reset);m.must=1;m.log.push({a:'أصدرنا له كلمة مرور مؤقتة جديدة',t:new Date()});NEW={...m,pw:genPw(),reset:1};$('#drawer').hidden=true;location.hash='new';render();return}
 const c=e.target.closest('[data-copy]');if(c){copy(c.dataset.copy);return}
 if(e.target.closest('[data-copy-msg]')){copy($('#msg').textContent);return}
 if(e.target.closest('[data-again]')){NEW=null;render();return}
 const t=e.target.closest('[data-toast]');if(t){toast(t.dataset.toast);return}
 if(e.target.closest('[data-soon]')){e.preventDefault();toast('قريباً');return}
 if(e.target.closest('#burger')){const o=$('#side').classList.toggle('open');$('#burger').setAttribute('aria-expanded',o);$('#scrim').hidden=!o;return}if(e.target.closest('#nav a'))NEW=null;if(e.target.closest('#scrim')||e.target.closest('#nav a'))closeSide()});
function closeSide(){$('#side').classList.remove('open');$('#burger').setAttribute('aria-expanded','false');$('#scrim').hidden=true}
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!$('#drawer').hidden){$('#drawer').hidden=true;LAST?.focus()}closeSide()}if((e.key==='Enter'||e.key===' ')&&e.target.matches('[data-open]')){e.preventDefault();LAST=e.target;openM(e.target.dataset.open)}});
const AD=v=>v.replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
document.addEventListener('submit',e=>{if(e.target.id!=='nf')return;e.preventDefault();const g=i=>AD($('#'+i).value.trim()),F=e.target;let bad=null;
 F.querySelectorAll('.err').forEach(x=>x.remove());F.querySelectorAll('[aria-invalid]').forEach(x=>x.removeAttribute('aria-invalid'));
 const chk=[['n',v=>v.length>1,'اكتب اسم العميل'],['e',v=>v.length>0,'اكتب البريد الإلكتروني'],['e',v=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v),'البريد الإلكتروني غير صحيح'],['e',v=>!M.some(m=>m.e.toLowerCase()===v.toLowerCase()),'هذا البريد الإلكتروني مسجّل لدينا مسبقاً'],['co',v=>v.length>1,'اكتب اسم المنشأة'],['cr',v=>/^\d{3,7}(-\d{1,3})?$/.test(v),'رقم السجل بصيغة 123456-1'],['ph',v=>v.length>0,'اكتب رقم الهاتف'],['ph',v=>/^[3-9]\d{7}$/.test(v),'الرقم 8 خانات بدون 973']];
 for(const [id,fn,msg] of chk){const el=$('#'+id);if(el.getAttribute('aria-invalid'))continue;if(!fn(g(id))){el.setAttribute('aria-invalid','true');(el.closest('.ph')||el).insertAdjacentHTML('afterend',`<span class="err">${msg}</span>`);bad=bad||el}}
 if(bad){bad.focus();return}
 const m={id:M.length+1,n:g('n'),e:g('e'),co:g('co'),cr:g('cr'),ph:g('ph'),ok:0,p:'team',at:new Date(),must:1,log:[{a:`أُضيف من الفريق (${ME})`,t:new Date()}]};M.unshift(m);NEW={...m,pw:genPw()};render();scrollTo({top:0})});
$('#q').addEventListener('input',e=>{S.q=e.target.value;S.f='all';if(S.v!=='members'){location.hash='members'}render();$('#q').focus()});
addEventListener('hashchange',render);$('#me').textContent=ME;$('#meAv').textContent=(/^(ابو|أبو|بو|ام|أم)\s+(\S)/.exec(ME.trim())||[0,0,ME.trim()[0]])[2];render();
})();
