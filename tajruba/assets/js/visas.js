/* عمالي وتأشيراتهم: تذكير قبل انتهاء الفيزا (معاينة، تنحفظ في المتصفح باسم المشترك وشركته) */
(()=>{'use strict';
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,q=>`&#${q.charCodeAt()};`);
const MN=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
const T0=(()=>{const d=new Date();d.setHours(0,0,0,0);return d})(),DAY=864e5;
const pd=s=>{const [y,m,d]=String(s).split('-').map(Number);return y?new Date(y,m-1,d):null};
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const dn=d=>`${d.getDate()} ${MN[d.getMonth()]} ${d.getFullYear()}`;
const left=w=>Math.round((pd(w.exp)-T0)/DAY);
const F={2026:{p:105,h:90,a:7.5,b:12.5},2027:{p:111,h:108,a:10,b:15},2028:{p:118,h:126,a:20,b:20},2029:{p:125,h:144,a:30,b:30}};
const monthly=(n,y)=>{const f=F[Math.min(2029,Math.max(2026,y))];return Math.min(n,5)*f.a+Math.max(n-5,0)*f.b};
const MS=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
const renew=w=>{const y=Math.min(2029,Math.max(2026,pd(w.exp).getFullYear())),f=F[y],m=+w.m||24;return Math.round((f.p+f.h)*m/12)};
const normCR=x=>{const t=String(x||'').replace(/[\u0660-\u0669]/g,d=>d.charCodeAt(0)-0x660).replace(/[\u06F0-\u06F9]/g,d=>d.charCodeAt(0)-0x6F0).trim().replace(/[\s\/\\._\u2010-\u2015\u2212]+/g,'-').replace(/[^\d-]/g,'').replace(/-+/g,'-').replace(/^-|-$/g,'');const m=t.match(/^(\d+)-(\d+)$/);return m?m[1]+'-'+parseInt(m[2],10):t};
const KEY='qs:visas:',IDX='qs:visas:last';
const keyOf=o=>KEY+(o.n.trim()+'|'+o.co.trim()).toLowerCase();
const mem=()=>{try{const k=Object.keys(localStorage).find(k=>k.indexOf('qissa:m:')===0);const m=k?JSON.parse(localStorage.getItem(k))||{}:{};const ao=JSON.parse(localStorage.getItem('qs:org')||'null');if(m.company_name&&ao&&ao.id&&ao.id!=='main')return Object.assign({},m,{company_name:ao.name,cr_number:ao.cr});return m}catch(e){return{}}};
const blank=()=>{const p=mem();return{owner:{n:p.full_name||'',co:p.company_name||'',cr:p.cr_number||'',e:p.email||''},rem:{on:true,days:30,also7:true},w:[]}};
let S=null,EDIT=null;
function load(){try{const m=mem();const k=m.company_name?keyOf({n:m.full_name||'',co:m.company_name}):localStorage.getItem(IDX);S=k&&JSON.parse(localStorage.getItem(k))||null;if(!S&&m.company_name){const L=localStorage.getItem(IDX),x=L&&JSON.parse(localStorage.getItem(L));if(x&&x.owner&&x.owner.co===m.company_name)S=x}if(S&&m.company_name){S.owner.co=m.company_name;S.owner.cr=m.cr_number||S.owner.cr}}catch(e){S=null}}
function save(dirty=true){if(!S.owner.co)return;if(dirty)S.dirty=1;try{const k=keyOf(S.owner);localStorage.setItem(k,JSON.stringify(S));localStorage.setItem(IDX,k)}catch(e){}flash()}
let ft;function flash(){const e=$('#vwSaved');if(!e)return;e.classList.add('on');clearTimeout(ft);ft=setTimeout(()=>e.classList.remove('on'),1600)}
const ic=k=>({bell:'<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/>',mail:'<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 6.5l8.5 6 8.5-6"/>',plus:'<path d="M12 5v14M5 12h14"/>',edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',del:'<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',back:'<path d="M4 12h15M13 6l6 6-6 6"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',check:'<path d="M5 12l5 5 9-10"/>',up:'<path d="M12 19V5M6 11l6-6 6 6"/>'}[k]);
const svg=k=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ic(k)}</svg>`;
const stOf=d=>d<0?['انتهت','r']:d<=30?['أقل من شهر','r']:d<=90?['أقل من 3 أشهر','w']:['سارية','ok'];
/* ===== أول مرة: باسم منو وأي شركة ===== */
function setup(){return`<div class="vw-setup sv-form"><h2>أولاً: باسم من نحفظ البيانات؟</h2><p class="sv-muted">تُحفظ بيانات عمالك باسمك واسم شركتك، وتجدها كلما دخلت.</p>
 <div class="sv-f"><label for="on">اسمك</label><input id="on" value="${esc(S.owner.n)}" autocomplete="name"></div>
 <div class="sv-f"><label for="oco">اسم الشركة أو المشروع</label><input id="oco" value="${esc(S.owner.co)}" autocomplete="organization"></div>
 <div class="sv-f"><label for="ocr">رقم السجل التجاري (إن وجد)</label><input id="ocr" dir="ltr" inputmode="numeric" placeholder="123456-1" value="${esc(S.owner.cr||'')}"></div>
 <div class="sv-f"><label for="oe">بريدك الإلكتروني (يصلك عليه التذكير)</label><input id="oe" type="email" dir="ltr" value="${esc(S.owner.e)}" autocomplete="email"></div>
 <p class="vw-err" id="oErr" hidden></p><div class="vw-row"><button class="btn btn--yellow" data-vw="setup">${S._edit?'احفظ':'متابعة'} ${svg('back')}</button>${S._edit?'<button type="button" class="btn vw-ghost" style="width:auto" data-vw="cancelOwner">إلغاء</button>':''}</div></div>`}
/* ===== الصفحة ===== */
function view(){const W=[...S.w].sort((a,b)=>left(a)-left(b)),exp=W.filter(w=>left(w)<0),soon=W.filter(w=>left(w)>=0&&left(w)<=30),q=W.filter(w=>left(w)>30&&left(w)<=90),cost=soon.concat(q).reduce((s,w)=>s+renew(w),0);
 return`<div class="vw-owner"><span class="vw-av">${svg('user')}</span><div><b>${esc(S.owner.n)}</b><small><b class="vw-co">${esc(S.owner.co)}</b>${S.owner.cr?`&nbsp;&nbsp;سجل رقم: <span dir="ltr">${esc(S.owner.cr)}</span>`:''}${S.owner.e?` · <span dir="ltr">${esc(S.owner.e)}</span>`:''}</small></div><button type="button" class="vw-link" data-vw="owner">${svg('edit')} عدّل</button><span class="vw-saved" id="vwSaved">${svg('check')} تم الحفظ</span></div>
 ${W.length?'':'<!--'}<div class="vw-kpis"><div><small>عمالك</small><b>${W.length}</b></div>${exp.length?`<div class="r"><small>انتهت</small><b>${exp.length}</b></div>`:''}<div class="${soon.length?'r':''}"><small>تنتهي خلال شهر</small><b>${soon.length}</b></div><div class="${q.length?'w':''}"><small>خلال 3 أشهر</small><b>${q.length}</b></div><div><small>تجديدات الأشهر الثلاثة القادمة</small><b>${cost.toLocaleString('en-US')}<i> د.ب</i></b></div></div>${W.length?'':'-->'}
 <div class="vw-cols"><div>
 <section class="vw-card"><div class="vw-h"><h2>عمالك وتأشيراتهم</h2>${W.length?`<button class="btn btn--yellow vw-sm" data-vw="add">${svg('plus')} أضف عامل</button>`:''}</div>
 ${W.length?`<ul class="vw-list">${W.map(w=>{const d=left(w),[t,c]=stOf(d);return`<li class="${c}"><div class="vw-w"><b>${esc(w.n)}</b><small>${[w.job,w.nat].filter(Boolean).map(esc).join(' · ')||'&nbsp;'}</small></div><div class="vw-d"><span class="vw-tag ${c}">${t}</span><small>${d<0?`انتهت قبل ${-d} يوم`:d===0?'تنتهي اليوم':`باقي ${d} يوم`} · ${dn(pd(w.exp))}</small></div><div class="vw-a"><button type="button" data-ed="${w.id}" aria-label="عدّل ${esc(w.n)}">${svg('edit')}</button><button type="button" data-rm="${w.id}" aria-label="احذف ${esc(w.n)}">${svg('del')}</button></div></li>`}).join('')}</ul>`:`<div class="vw-empty"><p>لم تُضف أي عامل حتى الآن.</p><button class="btn btn--yellow" data-vw="add">${svg('plus')} أضف أول عامل</button></div>`}</section>
 ${W.length?confirmBox(W):''}
 </div><aside>
 <section class="vw-card vw-rem"><div class="vw-h"><h2>${svg('bell')} التذكير بالبريد الإلكتروني</h2><label class="vw-swl ${S.rem.on?'on':''}"><span>${S.rem.on?'مفعّل':'متوقف'}</span><span class="vw-sw"><input type="checkbox" id="rOn" ${S.rem.on?'checked':''} aria-label="التذكير بالبريد الإلكتروني"><span></span></span></label></div>
 <div ${S.rem.on?'':'hidden'}>${S.owner.e?'':`<p class="vw-warnl">أضف بريدك الإلكتروني ليصلك التذكير. <button type="button" class="vw-link" data-vw="owner">أضفه</button></p>`}<p class="sv-muted" style="margin-top:0">نرسل لك رسالة على <b dir="ltr">${esc(S.owner.e||'—')}</b> قبل انتهاء تأشيرة أي عامل.</p>
 <span class="sv-l">متى نذكّرك؟</span><div class="sv-seg vw-seg">${[[60,'قبل شهرين'],[30,'قبل شهر'],[14,'قبل أسبوعين']].map(([v,t])=>`<label><input type="radio" name="rD" value="${v}" ${S.rem.days==v?'checked':''}><span>${t}</span></label>`).join('')}</div>
 <label class="sv-chk"><input type="checkbox" id="r7" ${S.rem.also7?'checked':''}><span>وتذكير ثانٍ قبل أسبوع</span></label>
 ${W.length?`<p class="sv-l" style="margin-top:14px">الرسائل القادمة</p><ul class="vw-next">${nexts(W).slice(0,4).map(x=>`<li class="${x.k==='now'?'now':''}"><b>${x.k==='now'?'اليوم':dn(x.d)}</b><span>${esc(x.w.n)}، ${x.k==='now'?'فات موعد تذكير الشهر، لذا يصلك الآن':x.k===7?'قبل أسبوع':'التذكير الأول'}</span></li>`).join('')||'<li>لا توجد رسالة قريبة</li>'}</ul>`:''}
 <button type="button" class="btn vw-ghost" data-vw="preview" ${W.length?'':'disabled'}>${svg('mail')} اعرض شكل الرسالة</button></div></section>
 <p class="vw-note">لا تُرسل أي رسالة في هذه النسخة، وتُحفظ البيانات على هذا الجهاز فقط. في النسخة الرسمية تُحفظ في حسابك، وتصلك الرسائل من info@qissabusiness.com.</p>
 </aside></div>${W.length?plan(W):''}${EDIT?form():''}`}
function confirmBox(W){const nx=nexts(W)[0];
 if(S.conf&&!S.dirty)return`<div class="vw-ok" role="status"><span class="vw-okic">${svg('check')}</span><div><b>تم، عمالك محفوظون والتذكير ${S.rem.on?'مفعّل':'متوقف'}</b><small>${W.length} ${W.length===1?'عامل':W.length===2?'عاملان':'عمال'} باسم ${esc(S.owner.n)}، ${esc(S.owner.co)}.${S.rem.on&&nx&&S.owner.e?` أول رسالة تصلك ${nx.k==='now'?'اليوم':'يوم '+dn(nx.d)} على <span dir="ltr">${esc(S.owner.e)}</span>.`:''}</small><small class="vw-okt">آخر حفظ: ${new Date(S.conf).toLocaleString('ar-BH-u-nu-latn',{day:'numeric',month:'long',hour:'numeric',minute:'2-digit'})}</small></div></div>`;
 return`<div class="vw-confirm"><div><b>${S.conf?'عدّلت بيانات عمالك':'راجع بيانات عمالك، وإذا كانت صحيحة فاضغط حفظ'}</b><small>${S.conf?'احفظ لنثبّت التعديل ونحدّث مواعيد التذكير.':'نثبّتهم باسمك واسم شركتك، ونبدأ بتذكيرك قبل انتهاء تأشيراتهم.'}</small></div><button type="button" class="btn btn--yellow" data-vw="confirm">${svg('check')} احفظ ${S.rem.on?'وفعّل التذكير':''}</button></div>`}
/* ===== على حسب عمالك ===== */
function plan(W){const n=W.length,END=new Date(T0.getFullYear(),T0.getMonth()+12,1),addM=(d,m)=>new Date(d.getFullYear(),d.getMonth()+m,d.getDate());
 // كل تجديد في الـ12 شهر الجاية (لو المدة 6 أشهر يتجدد مرتين)
 const ev=[];W.forEach(w=>{let d=pd(w.exp),m=+w.m||24,k=0;while(d<END&&k<4){const due=d<T0?T0:d,y=Math.min(2029,Math.max(2026,d.getFullYear())),f=F[y],cost=Math.round((f.p+f.h)*m/12*10)/10;ev.push({w,d:due,late:d<T0,exp:d,m,cost,p:f.p*m/12,h:f.h*m/12});d=d<T0?addM(T0,m):addM(d,m);k++}});
 const months=[];for(let i=0;i<12;i++){const d=new Date(T0.getFullYear(),T0.getMonth()+i,1),y=d.getFullYear(),es=ev.filter(e=>e.d.getFullYear()===y&&e.d.getMonth()===d.getMonth()),mf=monthly(n,y),rn=es.reduce((a,e)=>a+e.cost,0);months.push({d,es,mf,rn,t:mf+rn})}
 const T=months.reduce((a,m)=>a+m.t,0),TR=months.reduce((a,m)=>a+m.rn,0),TM=months.reduce((a,m)=>a+m.mf,0),late=ev.filter(e=>e.late),max=Math.max(...months.map(m=>m.t));
 const f$=x=>(Math.round(x*10)/10).toLocaleString('en-US'),mn=d=>MS[d.getMonth()]+' '+d.getFullYear(),dur=m=>m===6?'6 أشهر':m===12?'سنة':'سنتان';
 const y0=T0.getFullYear(),y1=Math.min(2029,y0+1),m0=monthly(n,y0),m1=monthly(n,y1),soon=W.filter(w=>left(w)<=90);
 const wa='https://wa.me/97338177593?text='+encodeURIComponent(`مرحباً، أرغب أن تجدد قصة تصاريح عمالي (${S.owner.co}${S.owner.cr?'، سجل رقم: '+S.owner.cr:''}):\n`+soon.map(w=>`- ${w.n}${w.job?' ('+w.job+')':''}: ${left(w)<0?'انتهت':'تنتهي'} ${dn(pd(w.exp))}`).join('\n'));
 const per=W.map(w=>({w,es:ev.filter(e=>e.w===w)})).sort((a,b)=>pd(a.w.exp)-pd(b.w.exp));
 return`<section class="vw-plan" aria-labelledby="pT"><div class="sv-print"><img src="assets/img/qissa-logo.png" alt=""><div><b>${esc(S.owner.co)}${S.owner.cr?`<span class="vw-crl">&nbsp;&nbsp;سجل رقم: <span dir="ltr">${esc(S.owner.cr)}</span></span>`:''}</b><small>كشف عمالك · ${esc(S.owner.n)} · ${dn(T0)}</small><small>أُعدّ في «خدماتي» من قصة لخدمات الأعمال · واتساب: 38177593</small></div></div><div class="vw-ph"><div><h2 id="pT">كشف عمالك</h2><p>كل ما ستدفعه لهيئة تنظيم سوق العمل خلال الـ12 شهراً القادمة، شهراً بشهر، بناءً على التواريخ التي سجلتها وبأسعار القرارات الجديدة.</p></div><button type="button" class="btn vw-ghost vw-pdf" data-vw="pdf">احفظ الكشف بصيغة PDF</button></div>
 <div class="vw-sum"><div class="main"><small>المجموع حتى ${mn(new Date(END-DAY))}</small><b>${f$(T)} <i>د.ب</i></b></div><div><small>التجديدات (تصريح ورعاية)</small><b>${f$(TR)}</b></div><div><small>الرسم الشهري (${n} ${n===1?'عامل':n===2?'عاملان':'عمال'})</small><b>${f$(TM)}</b></div><div><small>معدل الشهر</small><b>${f$(T/12)}</b></div></div>
 ${late.length?`<div class="vw-late">${svg('bell')} <span>${late.map(e=>esc(e.w.n)).join('، ')}: انتهت التأشيرة، ويجب احتساب تجديدها <b>${f$(late.reduce((a,e)=>a+e.cost,0))} د.ب</b> هذا الشهر.</span></div>`:''}
 <div class="vw-pgrid">
 <div class="vw-card"><h3>شهراً بشهر</h3><div class="vw-tbl" role="table" aria-label="الدفعات شهراً بشهر"><div class="vw-tr vw-thd" role="row"><span role="columnheader">الشهر</span><span role="columnheader">الرسم الشهري</span><span role="columnheader">التجديدات</span><span role="columnheader">المجموع</span></div>
  ${months.map(m=>`<div class="vw-tr ${m.rn?'on':''}" role="row"><span role="cell"><b>${mn(m.d)}</b>${m.es.length?`<small>${m.es.map(e=>`${esc(e.w.n)}${e.late?' (متأخر)':''}`).join('، ')}</small>`:''}</span><span role="cell">${f$(m.mf)}</span><span role="cell">${m.rn?f$(m.rn):'—'}</span><span role="cell" class="t"><b>${f$(m.t)}</b><i style="--w:${Math.round(m.t/max*100)}%"></i></span></div>`).join('')}
  <div class="vw-tr vw-tft" role="row"><span role="cell">المجموع</span><span role="cell">${f$(TM)}</span><span role="cell">${f$(TR)}</span><span role="cell" class="t"><b>${f$(T)}</b></span></div></div>
  ${m1>m0&&y1!==y0?`<p class="vw-say">يرتفع الرسم الشهري من 1 يناير ${y1}: من <b>${f$(m0)}</b> إلى <b>${f$(m1)} د.ب</b> شهرياً على عمالك.</p>`:''}</div>
 <div><div class="vw-card"><h3>كل عامل</h3><ul class="vw-per">${per.map(({w,es})=>`<li><div class="vw-ptop"><b>${esc(w.n)}</b><span class="vw-tag ${stOf(left(w))[1]}">${stOf(left(w))[0]}</span></div><dl><dt>ينتهي تصريح العمل</dt><dd>${dn(pd(w.exp))}</dd><dt>يُجدَّد لمدة</dt><dd>${dur(+w.m||24)}</dd>${es.map((e,i)=>`<dt>${es.length>1?`التجديد ${i+1}`:'تكلفة التجديد'}</dt><dd><b>${f$(e.cost)} د.ب</b> <small>(تصريح ${f$(e.p)} + رعاية ${f$(e.h)})</small>، ادفعها ${e.late?'الآن':'قبل '+dn(e.d)}</dd>`).join('')||'<dt>التجديد</dt><dd>بعد الـ12 شهراً القادمة</dd>'}</dl></li>`).join('')}</ul></div>
 <div class="vw-card vw-cta"><h3>دع قصة تجددها عنك</h3><p>${soon.length?`لديك <b>${soon.length}</b> ${soon.length===1?'عامل تنتهي تأشيرته':'عمال تنتهي تأشيراتهم'} خلال 3 أشهر أو انتهت. أرسل لنا أسماءهم وتواريخهم بضغطة واحدة، ويتولى فريقنا الباقي.`:'لا يوجد تجديد قريب. عند اقتراب موعد أي عامل، يمكنك إرساله لنا من هنا بضغطة واحدة.'}</p>${soon.length?`<a class="btn btn--yellow" href="${wa}" target="_blank" rel="noopener">أرسلهم إلى قصة عبر واتساب</a>`:''}<button type="button" class="vw-link vw-lk2" data-vw="toForecast">احسب رسوم عمالك حتى 2029 ←</button></div></div>
 </div><p class="vw-note">الأرقام تقديرية، والمرجع هو المبلغ الذي يظهر في نظام هيئة تنظيم سوق العمل وقت الدفع. يحتسب الكشف رسوم الهيئة فقط (التصريح والرعاية الصحية والرسم الشهري)، على افتراض بقاء جميع عمالك وتجديدهم بالمدة نفسها. ولا يشمل الرواتب ولا التأمينات ولا التذاكر. المصدر: قرار رئيس مجلس الوزراء 79 وقرار وزير الصحة 44 لسنة 2025.</p></section>`}
function nexts(W){const out=[];W.forEach(w=>{const e=pd(w.exp),L=left(w);if(L<0)return;if(L<S.rem.days)out.push({d:T0,w,k:'now'});[S.rem.days,...(S.rem.also7?[7]:[])].forEach(k=>{const d=new Date(+e-k*DAY);if(d>T0)out.push({d,w,k})})});return out.sort((a,b)=>a.d-b.d)}
/* ===== نافذة إضافة/تعديل ===== */
function form(){const w=EDIT==='new'?{n:'',job:'',nat:'',exp:'',m:24}:S.w.find(x=>x.id==EDIT);const many=EDIT==='new';
 return`<div class="vw-modal" role="dialog" aria-modal="true" aria-labelledby="mT"><form class="vw-mbox sv-form" id="wf" novalidate><div class="vw-h"><h2 id="mT">${many?'أضف عامل':'عدّل بيانات العامل'}</h2><button type="button" class="vw-x" data-vw="close" aria-label="إغلاق">${svg('x')}</button></div>
 ${many?`<div class="sv-seg vw-seg" style="margin-bottom:14px"><label><input type="radio" name="mode" value="one" checked><span>عامل واحد</span></label><label><input type="radio" name="mode" value="many"><span>عدة عمال بالتاريخ نفسه</span></label></div>`:''}
 <div class="sv-f" data-one><label for="wn">اسم العامل</label><input id="wn" value="${esc(w.n)}"></div>
 <div class="sv-f" data-many hidden><label for="wc">كم عامل؟</label><input id="wc" value="2" inputmode="numeric"><small class="sv-muted">سنسميهم «عامل 1، عامل 2…» ويمكنك تعديل أسمائهم لاحقاً.</small></div>
 <div class="vw-2"><div class="sv-f"><label for="wj">الوظيفة (اختياري)</label><input id="wj" value="${esc(w.job)}"></div><div class="sv-f"><label for="wt">الجنسية (اختياري)</label><input id="wt" value="${esc(w.nat)}"></div></div>
 <div class="vw-2"><div class="sv-f"><label for="we">تاريخ انتهاء التأشيرة (تصريح العمل)</label><input id="we" type="date" value="${esc(w.exp)}"></div><div class="sv-f"><label for="wm">مدة التجديد</label><select id="wm">${[[6,'6 أشهر'],[12,'سنة'],[24,'سنتان']].map(([v,t])=>`<option value="${v}" ${+w.m===v?'selected':''}>${t}</option>`).join('')}</select></div></div>
 <p class="vw-err" id="wErr" hidden></p><button class="btn btn--yellow">${svg('check')} احفظ</button></form></div>`}
/* ===== معاينة الرسالة ===== */
function mail(){const W=[...S.w].sort((a,b)=>left(a)-left(b)),w=W.find(x=>left(x)>=0)||W[0],d=left(w),k=S.rem.days;
 return`<div class="vw-modal" role="dialog" aria-modal="true" aria-labelledby="eT"><div class="vw-mbox vw-mail"><div class="vw-h"><h2 id="eT">شكل الرسالة التي تصلك</h2><button type="button" class="vw-x" data-vw="close" aria-label="إغلاق">${svg('x')}</button></div>
 <dl class="vw-hd"><dt>من</dt><dd dir="ltr">Qissa Business Services &lt;info@qissabusiness.com&gt;</dd><dt>إلى</dt><dd dir="ltr">${esc(S.owner.e||'—')}</dd><dt>الموضوع</dt><dd>${d<0?`تنبيه: تأشيرة ${esc(w.n)} انتهت قبل ${-d} يوم`:`تذكير: تأشيرة ${esc(w.n)} تنتهي ${d>0?`بعد ${d} يوم`:'اليوم'}`}</dd></dl>
 <div class="vw-mb"><div class="vw-mtop"><img src="assets/img/qaf.png" alt="" width="14" height="32"><span>قصة لخدمات الأعمال</span></div>
 <p>مرحباً ${esc(S.owner.n)}،</p><p>هذا تذكير من «خدماتي» في قصة: تأشيرة العامل <b>${esc(w.n)}</b>${w.job?` (${esc(w.job)})`:''} في <b>${esc(S.owner.co)}</b> ${d<0?'انتهت يوم':'تنتهي يوم'} <b>${dn(pd(w.exp))}</b>.</p>
 <p>تكلفة التجديد التقريبية (${+w.m===6?'6 أشهر':+w.m===12?'سنة':'سنتان'}): <b>${renew(w).toLocaleString('en-US')} د.ب</b>، وتشمل رسم التصريح والرعاية الصحية حسب قرارات 2025.</p>
 <p>جدّد قبل الانتهاء لتتجنب الغرامات وتوقف المعاملات. وإن أردت أن ننجزها عنك، فرد على هذه الرسالة أو تواصل معنا عبر واتساب 38177593.</p>
 <span class="vw-mbtn">اعرض جميع عمالي</span><p class="vw-mfoot">وصلتك هذه الرسالة لأنك فعّلت التذكير بالبريد الإلكتروني (${k===60?'قبل شهرين':k===30?'قبل شهر':'قبل أسبوعين'}${S.rem.also7?'، وقبل أسبوع':''}). يمكنك إيقافه من «خدماتي».</p></div></div></div>`}
/* ===== التشغيل ===== */
let UNDO=null,tt2;function toast(t,undo){let el=$('.vw-toast');if(!el){el=document.createElement('div');el.className='vw-toast';el.setAttribute('role','status');document.body.appendChild(el)}UNDO=undo;el.innerHTML=`<span>${esc(t)}</span>${undo?'<button type="button" data-undo>تراجع</button>':''}`;el.classList.add('on');clearTimeout(tt2);tt2=setTimeout(()=>{el.classList.remove('on');UNDO=null},6000)}
let root;function paint(){const ae=document.activeElement,fk=ae&&(ae.id?'#'+ae.id:ae.name&&ae.type==='radio'?`[name=${ae.name}][value="${ae.value}"]`:null);if(!root||!document.body.contains(root))return;root.querySelector('#vw').innerHTML=S&&S.owner.co&&!S._edit?view():setup();const m=root.querySelector('.vw-modal');if(m){const f=m.querySelector('input:not([type=radio]),button.vw-x');f&&f.focus();syncMode()}else if(fk){root.querySelector(fk)?.focus()}}
function syncMode(){const f=$('#wf');if(!f)return;const many=f.querySelector('[name=mode]:checked')?.value==='many';f.querySelector('[data-one]').hidden=many;f.querySelector('[data-many]').hidden=!many}
window.SVV=r=>{root=r;load();if(!S)S=blank();r.innerHTML=`<a class="sv-back" href="#">${svg('back')} رجوع إلى خدماتي</a><div class="sv-th"><span class="sv-ic">${svg('bell')}</span><div><h1>عمالي وتأشيراتهم</h1><p>سجّل عمالك وتواريخ تأشيراتهم مرة واحدة، ونرسل لك رسالة قبل انتهائها.</p></div><span class="sv-new"><i></i>جديد</span></div><div id="vw"></div>`;paint()};
document.addEventListener('click',e=>{if(!root||!document.body.contains(root))return;const b=e.target.closest('[data-vw]'),a=b?.dataset.vw;
 if(a==='setup'){e.preventDefault();const n=$('#on').value.trim(),co=$('#oco').value.trim(),cr=normCR($('#ocr').value),em=$('#oe').value.trim(),er=$('#oErr');
  if(cr&&!/^\d{3,7}-[1-9]\d{0,2}$/.test(cr)){er.textContent='اكتب رقم السجل ثم شرطة ثم رقم الفرع، مثل 123456-1';er.hidden=false;return}if(n.length<2||co.length<2){er.textContent='اكتب اسمك واسم الشركة';er.hidden=false;return}if(!em){er.textContent='اكتب بريدك الإلكتروني ليصلك التذكير';er.hidden=false;return}if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)){er.textContent='البريد الإلكتروني غير صحيح';er.hidden=false;return}
  const old=S;let got=null;try{got=JSON.parse(localStorage.getItem(keyOf({n,co})))}catch(_){}S=got||{...old,owner:{n,co,cr,e:em},_edit:0};S.owner={n,co,cr,e:em};delete S._edit;save();paint();const pill=document.querySelector('.signin.is-in span');if(pill)pill.textContent=(window.SVfirst||(x=>x.split(' ')[0]))(n);return}
 if(a==='confirm'){S.conf=Date.now();S.dirty=0;save(false);paint();root.querySelector('.vw-ok')?.scrollIntoView({behavior:'smooth',block:'center'});return}
 if(a==='pdf'){document.body.classList.add('vw-print');print();setTimeout(()=>document.body.classList.remove('vw-print'),500);return}
 if(a==='toForecast'){try{const o=JSON.parse(localStorage.getItem('qs:in:forecast')||'{}');o.n=String(S.w.length);localStorage.setItem('qs:in:forecast',JSON.stringify(o))}catch(_){}location.hash='forecast';return}
 if(a==='owner'){S._edit=1;paint();return}
 if(a==='cancelOwner'){delete S._edit;paint();return}
 if(a==='add'){EDIT='new';paint();return}
 if(a==='close'){EDIT=null;paint();return}
 if(a==='preview'){paint();root.querySelector('#vw').insertAdjacentHTML('beforeend',mail());root.querySelector('.vw-x').focus();return}
 if(e.target.classList.contains('vw-modal')&&!e.target.querySelector('#wf')){paint();return}
 const ed=e.target.closest('[data-ed]');if(ed){EDIT=ed.dataset.ed;paint();return}
 const rm=e.target.closest('[data-rm]');if(rm){const i=S.w.findIndex(x=>x.id==rm.dataset.rm),w=S.w[i];S.w.splice(i,1);save();paint();toast(`تم حذف ${w.n}`,()=>{S.w.splice(i,0,w);save();paint()})}
 if(e.target.closest('[data-undo]')){const f=UNDO;UNDO=null;$('.vw-toast')?.classList.remove('on');f&&f()}});
document.addEventListener('change',e=>{if(!root||!document.body.contains(root))return;const t=e.target;
 if(t.id==='rOn'){S.rem.on=t.checked;save();paint()}else if(t.name==='rD'){S.rem.days=+t.value;save();paint()}else if(t.id==='r7'){S.rem.also7=t.checked;save();paint()}else if(t.name==='mode')syncMode()});
document.addEventListener('keydown',e=>{const m=root&&root.querySelector('.vw-modal');if(!m)return;if(e.key==='Escape'){EDIT=null;paint();return}if(e.key==='Tab'){const q=[...m.querySelectorAll('button,input,select')].filter(x=>!x.closest('[hidden]')&&!x.disabled);if(!q.length)return;const a=q[0],z=q[q.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}});
document.addEventListener('submit',e=>{if(e.target.id!=='wf')return;e.preventDefault();const g=i=>$('#'+i).value.trim(),er=$('#wErr'),many=e.target.querySelector('[name=mode]:checked')?.value==='many';
 const exp=g('we'),cnt=parseInt(g('wc').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)))||0;
 if(!many&&g('wn').length<2){er.textContent='اكتب اسم العامل';er.hidden=false;$('#wn').focus();return}
 if(many&&(cnt<1||cnt>200)){er.textContent='اكتب عدداً من 1 إلى 200';er.hidden=false;return}
 if(!pd(exp)){er.textContent='اختر تاريخ انتهاء التأشيرة';er.hidden=false;$('#we').focus();return}
 const base={job:g('wj'),nat:g('wt'),exp,m:+g('wm')};
 if(EDIT==='new'){if(many){let n0=S.w.reduce((m,w)=>{const x=/^عامل (\d+)$/.exec(w.n);return x?Math.max(m,+x[1]):m},0);for(let i=0;i<cnt;i++)S.w.push({id:Date.now()+i,n:`عامل ${++n0}`,...base})}else S.w.push({id:Date.now(),n:g('wn'),...base})}
 else Object.assign(S.w.find(x=>x.id==EDIT),{n:g('wn'),...base});
 EDIT=null;save();paint()});
})();
