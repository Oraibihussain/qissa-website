/* عمالي وفيزهم: تذكير قبل انتهاء الفيزا (معاينة، تنحفظ في المتصفح باسم المشترك وشركته) */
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
const KEY='qs:visas:',IDX='qs:visas:last';
const keyOf=o=>KEY+(o.n.trim()+'|'+o.co.trim()).toLowerCase();
const blank=()=>({owner:{n:window.TESTER&&window.TESTER!=='ضيفنا'?window.TESTER:'',co:'',e:''},rem:{on:true,days:30,also7:true},w:[]});
let S=null,EDIT=null;
function load(){try{const k=localStorage.getItem(IDX);S=k&&JSON.parse(localStorage.getItem(k))||null}catch(e){S=null}}
function save(dirty=true){if(!S.owner.co)return;if(dirty)S.dirty=1;try{const k=keyOf(S.owner);localStorage.setItem(k,JSON.stringify(S));localStorage.setItem(IDX,k)}catch(e){}flash()}
let ft;function flash(){const e=$('#vwSaved');if(!e)return;e.classList.add('on');clearTimeout(ft);ft=setTimeout(()=>e.classList.remove('on'),1600)}
const ic=k=>({bell:'<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/>',mail:'<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 6.5l8.5 6 8.5-6"/>',plus:'<path d="M12 5v14M5 12h14"/>',edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',del:'<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',back:'<path d="M9 6l6 6-6 6"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',check:'<path d="M5 12l5 5 9-10"/>',up:'<path d="M12 19V5M6 11l6-6 6 6"/>'}[k]);
const svg=k=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ic(k)}</svg>`;
const stOf=d=>d<0?['انتهت','r']:d<=30?['أقل من شهر','r']:d<=90?['أقل من 3 شهور','w']:['تمام','ok'];
/* ===== أول مرة: باسم منو وأي شركة ===== */
function setup(){return`<div class="vw-setup sv-form"><h2>أول شي: باسم منو نحفظها؟</h2><p class="sv-muted">بيانات عمالك تنحفظ تحت اسمك واسم شركتك، وترجع لك كل ما تدخل.</p>
 <div class="sv-f"><label for="on">اسمك</label><input id="on" value="${esc(S.owner.n)}" autocomplete="name"></div>
 <div class="sv-f"><label for="oco">اسم الشركة أو المؤسسة</label><input id="oco" value="${esc(S.owner.co)}" autocomplete="organization"></div>
 <div class="sv-f"><label for="oe">إيميلك (عليه يوصلك التذكير)</label><input id="oe" type="email" dir="ltr" value="${esc(S.owner.e)}" autocomplete="email"></div>
 <p class="vw-err" id="oErr" hidden></p><div class="vw-row"><button class="btn btn--yellow" data-vw="setup">${S._edit?'احفظ':'كمّل'} ${svg('back')}</button>${S._edit?'<button type="button" class="btn vw-ghost" style="width:auto" data-vw="cancelOwner">إلغاء</button>':''}</div></div>`}
/* ===== الصفحة ===== */
function view(){const W=[...S.w].sort((a,b)=>left(a)-left(b)),exp=W.filter(w=>left(w)<0),soon=W.filter(w=>left(w)>=0&&left(w)<=30),q=W.filter(w=>left(w)>30&&left(w)<=90),cost=soon.concat(q).reduce((s,w)=>s+renew(w),0);
 return`<div class="vw-owner"><span class="vw-av">${svg('user')}</span><div><b>${esc(S.owner.n)}</b><small>${esc(S.owner.co)}${S.owner.e?` · <span dir="ltr">${esc(S.owner.e)}</span>`:''}</small></div><button type="button" class="vw-link" data-vw="owner">${svg('edit')} عدّل</button><span class="vw-saved" id="vwSaved">${svg('check')} انحفظ</span></div>
 ${W.length?'':'<!--'}<div class="vw-kpis"><div><small>عمالك</small><b>${W.length}</b></div>${exp.length?`<div class="r"><small>انتهت</small><b>${exp.length}</b></div>`:''}<div class="${soon.length?'r':''}"><small>تنتهي خلال شهر</small><b>${soon.length}</b></div><div class="${q.length?'w':''}"><small>خلال 3 شهور</small><b>${q.length}</b></div><div><small>تجديد الـ3 شهور الجاية</small><b>${cost.toLocaleString('en-US')}<i> د.ب</i></b></div></div>${W.length?'':'-->'}
 <div class="vw-cols"><div>
 <section class="vw-card"><div class="vw-h"><h2>عمالك وفيزهم</h2>${W.length?`<button class="btn btn--yellow vw-sm" data-vw="add">${svg('plus')} أضف عامل</button>`:''}</div>
 ${W.length?`<ul class="vw-list">${W.map(w=>{const d=left(w),[t,c]=stOf(d);return`<li class="${c}"><div class="vw-w"><b>${esc(w.n)}</b><small>${[w.job,w.nat].filter(Boolean).map(esc).join(' · ')||'&nbsp;'}</small></div><div class="vw-d"><span class="vw-tag ${c}">${t}</span><small>${d<0?`انتهت قبل ${-d} يوم`:d===0?'تنتهي اليوم':`باقي ${d} يوم`} · ${dn(pd(w.exp))}</small></div><div class="vw-a"><button type="button" data-ed="${w.id}" aria-label="عدّل ${esc(w.n)}">${svg('edit')}</button><button type="button" data-rm="${w.id}" aria-label="احذف ${esc(w.n)}">${svg('del')}</button></div></li>`}).join('')}</ul>`:`<div class="vw-empty"><p>ما أضفت أي عامل للحين.</p><button class="btn btn--yellow" data-vw="add">${svg('plus')} أضف أول عامل</button><button type="button" class="vw-link" data-vw="demo">أو جرّب ببيانات مثال</button></div>`}</section>
 ${W.length?confirmBox(W):''}
 </div><aside>
 <section class="vw-card vw-rem"><div class="vw-h"><h2>${svg('bell')} التذكير بالإيميل</h2><label class="vw-swl ${S.rem.on?'on':''}"><span>${S.rem.on?'مفعّل':'موقف'}</span><span class="vw-sw"><input type="checkbox" id="rOn" ${S.rem.on?'checked':''} aria-label="التذكير بالإيميل"><span></span></span></label></div>
 <div ${S.rem.on?'':'hidden'}>${S.owner.e?'':`<p class="vw-warnl">أضف إيميلك عشان يوصلك التذكير. <button type="button" class="vw-link" data-vw="owner">أضفه</button></p>`}<p class="sv-muted" style="margin-top:0">نرسل لك إيميل على <b dir="ltr">${esc(S.owner.e||'—')}</b> قبل ما تنتهي فيزا أي عامل.</p>
 <span class="sv-l">متى نذكرك؟</span><div class="sv-seg vw-seg">${[[60,'قبل شهرين'],[30,'قبل شهر'],[14,'قبل أسبوعين']].map(([v,t])=>`<label><input type="radio" name="rD" value="${v}" ${S.rem.days==v?'checked':''}><span>${t}</span></label>`).join('')}</div>
 <label class="sv-chk"><input type="checkbox" id="r7" ${S.rem.also7?'checked':''}><span>وتذكير ثاني قبل أسبوع</span></label>
 ${W.length?`<p class="sv-l" style="margin-top:14px">الإيميلات الجاية</p><ul class="vw-next">${nexts(W).slice(0,4).map(x=>`<li class="${x.k==='now'?'now':''}"><b>${x.k==='now'?'اليوم':dn(x.d)}</b><span>${esc(x.w.n)}، ${x.k==='now'?'فاته تذكير الشهر، فيوصلك الحين':x.k===7?'قبل أسبوع':'التذكير الأول'}</span></li>`).join('')||'<li>ما في إيميل قريب</li>'}</ul>`:''}
 <button type="button" class="btn vw-ghost" data-vw="preview" ${W.length?'':'disabled'}>${svg('mail')} شوف شكل الإيميل</button></div></section>
 <p class="vw-note">في هالمعاينة ما ينرسل أي إيميل، والبيانات تنحفظ على هالجهاز بس. في النسخة الرسمية تنحفظ في حسابك، ويوصلك الإيميل من info@qissabusiness.com.</p>
 </aside></div>${W.length?plan(W):''}${EDIT?form():''}`}
function confirmBox(W){const nx=nexts(W)[0];
 if(S.conf&&!S.dirty)return`<div class="vw-ok" role="status"><span class="vw-okic">${svg('check')}</span><div><b>تمام، عمالك محفوظين والتذكير ${S.rem.on?'مفعّل':'موقف'}</b><small>${W.length} ${W.length===1?'عامل':W.length===2?'عاملين':'عمال'} باسم ${esc(S.owner.n)}، ${esc(S.owner.co)}.${S.rem.on&&nx&&S.owner.e?` أول إيميل يوصلك ${nx.k==='now'?'اليوم':'يوم '+dn(nx.d)} على <span dir="ltr">${esc(S.owner.e)}</span>.`:''}</small><small class="vw-okt">آخر حفظ: ${new Date(S.conf).toLocaleString('ar-BH-u-nu-latn',{day:'numeric',month:'long',hour:'numeric',minute:'2-digit'})}</small></div></div>`;
 return`<div class="vw-confirm"><div><b>${S.conf?'عدّلت على عمالك':'راجع عمالك، وإذا كل شي تمام اضغط احفظ'}</b><small>${S.conf?'احفظ عشان نعتمد التعديل ونحدّث مواعيد التذكير.':'نعتمدهم باسمك واسم شركتك، ونبدأ نذكرك قبل ما تنتهي فيزهم.'}</small></div><button type="button" class="btn btn--yellow" data-vw="confirm">${svg('check')} احفظ ${S.rem.on?'وفعّل التذكير':''}</button></div>`}
/* ===== على حسب عمالك ===== */
function plan(W){const n=W.length,END=new Date(T0.getFullYear(),T0.getMonth()+12,1),addM=(d,m)=>new Date(d.getFullYear(),d.getMonth()+m,d.getDate());
 // كل تجديد في الـ12 شهر الجاية (لو المدة 6 شهور يتجدد مرتين)
 const ev=[];W.forEach(w=>{let d=pd(w.exp),m=+w.m||24,k=0;while(d<END&&k<4){const due=d<T0?T0:d,y=Math.min(2029,Math.max(2026,d.getFullYear())),f=F[y],cost=Math.round((f.p+f.h)*m/12*10)/10;ev.push({w,d:due,late:d<T0,exp:d,m,cost,p:f.p*m/12,h:f.h*m/12});d=d<T0?addM(T0,m):addM(d,m);k++}});
 const months=[];for(let i=0;i<12;i++){const d=new Date(T0.getFullYear(),T0.getMonth()+i,1),y=d.getFullYear(),es=ev.filter(e=>e.d.getFullYear()===y&&e.d.getMonth()===d.getMonth()),mf=monthly(n,y),rn=es.reduce((a,e)=>a+e.cost,0);months.push({d,es,mf,rn,t:mf+rn})}
 const T=months.reduce((a,m)=>a+m.t,0),TR=months.reduce((a,m)=>a+m.rn,0),TM=months.reduce((a,m)=>a+m.mf,0),late=ev.filter(e=>e.late),max=Math.max(...months.map(m=>m.t));
 const f$=x=>(Math.round(x*10)/10).toLocaleString('en-US'),mn=d=>MS[d.getMonth()]+' '+d.getFullYear(),dur=m=>m===6?'6 شهور':m===12?'سنة':'سنتين';
 const y0=T0.getFullYear(),y1=Math.min(2029,y0+1),m0=monthly(n,y0),m1=monthly(n,y1),soon=W.filter(w=>left(w)<=90);
 const wa='https://wa.me/97338177593?text='+encodeURIComponent(`هلا، أبي قصة تجدد تصاريح عمالي (${S.owner.co}):\n`+soon.map(w=>`- ${w.n}${w.job?' ('+w.job+')':''}: ${left(w)<0?'انتهت':'تنتهي'} ${dn(pd(w.exp))}`).join('\n'));
 const per=W.map(w=>({w,es:ev.filter(e=>e.w===w)})).sort((a,b)=>pd(a.w.exp)-pd(b.w.exp));
 return`<section class="vw-plan" aria-labelledby="pT"><div class="sv-print"><img src="assets/img/qissa-logo.png" alt=""><div><b>كشف عمالك: ${esc(S.owner.co)}</b><small>${esc(S.owner.n)} · ${dn(T0)} · قصة لخدمات الأعمال · واتساب: 38177593</small></div></div><div class="vw-ph"><div><h2 id="pT">كشف عمالك</h2><p>كل اللي بتدفعه لهيئة تنظيم سوق العمل في الـ12 شهر الجاية، شهر بشهر، من التواريخ اللي سجلتها وبأسعار القرارات الجديدة.</p></div><button type="button" class="btn vw-ghost vw-pdf" data-vw="pdf">احفظ الكشف PDF</button></div>
 <div class="vw-sum"><div class="main"><small>المجموع لين ${mn(new Date(END-DAY))}</small><b>${f$(T)} <i>د.ب</i></b></div><div><small>التجديدات (تصريح ورعاية)</small><b>${f$(TR)}</b></div><div><small>الرسم الشهري (${n} ${n===1?'عامل':n===2?'عاملين':'عمال'})</small><b>${f$(TM)}</b></div><div><small>معدل الشهر</small><b>${f$(T/12)}</b></div></div>
 ${late.length?`<div class="vw-late">${svg('bell')} <span>${late.map(e=>esc(e.w.n)).join('، ')}: الفيزا انتهت، وتجديدها <b>${f$(late.reduce((a,e)=>a+e.cost,0))} د.ب</b> لازم ينحسب هالشهر.</span></div>`:''}
 <div class="vw-pgrid">
 <div class="vw-card"><h3>شهر بشهر</h3><div class="vw-tbl" role="table" aria-label="الدفعات شهر بشهر"><div class="vw-tr vw-thd" role="row"><span role="columnheader">الشهر</span><span role="columnheader">الرسم الشهري</span><span role="columnheader">التجديدات</span><span role="columnheader">المجموع</span></div>
  ${months.map(m=>`<div class="vw-tr ${m.rn?'on':''}" role="row"><span role="cell"><b>${mn(m.d)}</b>${m.es.length?`<small>${m.es.map(e=>`${esc(e.w.n)}${e.late?' (متأخر)':''}`).join('، ')}</small>`:''}</span><span role="cell">${f$(m.mf)}</span><span role="cell">${m.rn?f$(m.rn):'—'}</span><span role="cell" class="t"><b>${f$(m.t)}</b><i style="--w:${Math.round(m.t/max*100)}%"></i></span></div>`).join('')}
  <div class="vw-tr vw-tft" role="row"><span role="cell">المجموع</span><span role="cell">${f$(TM)}</span><span role="cell">${f$(TR)}</span><span role="cell" class="t"><b>${f$(T)}</b></span></div></div>
  ${m1>m0&&y1!==y0?`<p class="vw-say">الرسم الشهري يزيد من 1 يناير ${y1}: من <b>${f$(m0)}</b> إلى <b>${f$(m1)} د.ب</b> بالشهر على عمالك.</p>`:''}</div>
 <div><div class="vw-card"><h3>كل عامل</h3><ul class="vw-per">${per.map(({w,es})=>`<li><div class="vw-ptop"><b>${esc(w.n)}</b><span class="vw-tag ${stOf(left(w))[1]}">${stOf(left(w))[0]}</span></div><dl><dt>تنتهي فيزته</dt><dd>${dn(pd(w.exp))}</dd><dt>يجدد لمدة</dt><dd>${dur(+w.m||24)}</dd>${es.map((e,i)=>`<dt>${es.length>1?`التجديد ${i+1}`:'كلفة التجديد'}</dt><dd><b>${f$(e.cost)} د.ب</b> <small>(تصريح ${f$(e.p)} + رعاية ${f$(e.h)})</small>، ادفعها ${e.late?'الحين':'قبل '+dn(e.d)}</dd>`).join('')||'<dt>التجديد</dt><dd>بعد الـ12 شهر الجاية</dd>'}</dl></li>`).join('')}</ul></div>
 <div class="vw-card vw-cta"><h3>خلّ قصة تجددهم عنك</h3><p>${soon.length?`عندك <b>${soon.length}</b> ${soon.length===1?'عامل تنتهي فيزته':'عمال تنتهي فيزهم'} خلال 3 شهور أو انتهت. نرسل لنا أسماءهم وتواريخهم بضغطة، وفريقنا يكمل.`:'ما عندك تجديد قريب. لما يقرب موعد أي عامل، تقدر ترسله لنا من هني بضغطة.'}</p>${soon.length?`<a class="btn btn--yellow" href="${wa}" target="_blank" rel="noopener">أرسلهم لقصة بالواتساب</a>`:''}<button type="button" class="vw-link vw-lk2" data-vw="toForecast">احسب رسوم عمالك لين 2029 ←</button></div></div>
 </div><p class="vw-note">الكشف يحسب رسوم الهيئة بس (التصريح والرعاية الصحية والرسم الشهري)، على افتراض إن كل عمالك يظلون ويتجددون بنفس المدة. ما فيه الرواتب ولا التأمينات ولا التذاكر. المصدر: قرار رئيس مجلس الوزراء 79 وقرار وزير الصحة 44 لسنة 2025.</p></section>`}
function nexts(W){const out=[];W.forEach(w=>{const e=pd(w.exp),L=left(w);if(L<0)return;if(L<S.rem.days)out.push({d:T0,w,k:'now'});[S.rem.days,...(S.rem.also7?[7]:[])].forEach(k=>{const d=new Date(+e-k*DAY);if(d>T0)out.push({d,w,k})})});return out.sort((a,b)=>a.d-b.d)}
/* ===== نافذة إضافة/تعديل ===== */
function form(){const w=EDIT==='new'?{n:'',job:'',nat:'',exp:'',m:24}:S.w.find(x=>x.id==EDIT);const many=EDIT==='new';
 return`<div class="vw-modal" role="dialog" aria-modal="true" aria-labelledby="mT"><form class="vw-mbox sv-form" id="wf" novalidate><div class="vw-h"><h2 id="mT">${many?'أضف عامل':'عدّل بيانات العامل'}</h2><button type="button" class="vw-x" data-vw="close" aria-label="سكّر">${svg('x')}</button></div>
 ${many?`<div class="sv-seg vw-seg" style="margin-bottom:14px"><label><input type="radio" name="mode" value="one" checked><span>عامل واحد</span></label><label><input type="radio" name="mode" value="many"><span>كذا عامل بنفس التاريخ</span></label></div>`:''}
 <div class="sv-f" data-one><label for="wn">اسم العامل</label><input id="wn" value="${esc(w.n)}"></div>
 <div class="sv-f" data-many hidden><label for="wc">كم عامل؟</label><input id="wc" value="2" inputmode="numeric"><small class="sv-muted">بنسميهم «عامل 1، عامل 2…» وتقدر تعدل أسماءهم بعدين.</small></div>
 <div class="vw-2"><div class="sv-f"><label for="wj">الوظيفة (اختياري)</label><input id="wj" value="${esc(w.job)}"></div><div class="sv-f"><label for="wt">الجنسية (اختياري)</label><input id="wt" value="${esc(w.nat)}"></div></div>
 <div class="vw-2"><div class="sv-f"><label for="we">تاريخ انتهاء الفيزا</label><input id="we" type="date" value="${esc(w.exp)}"></div><div class="sv-f"><label for="wm">مدة التجديد</label><select id="wm">${[[6,'6 شهور'],[12,'سنة'],[24,'سنتين']].map(([v,t])=>`<option value="${v}" ${+w.m===v?'selected':''}>${t}</option>`).join('')}</select></div></div>
 <p class="vw-err" id="wErr" hidden></p><button class="btn btn--yellow">${svg('check')} احفظ</button></form></div>`}
/* ===== معاينة الإيميل ===== */
function mail(){const W=[...S.w].sort((a,b)=>left(a)-left(b)),w=W.find(x=>left(x)>=0)||W[0],d=left(w),k=S.rem.days;
 return`<div class="vw-modal" role="dialog" aria-modal="true" aria-labelledby="eT"><div class="vw-mbox vw-mail"><div class="vw-h"><h2 id="eT">شكل الإيميل اللي يوصلك</h2><button type="button" class="vw-x" data-vw="close" aria-label="سكّر">${svg('x')}</button></div>
 <dl class="vw-hd"><dt>من</dt><dd dir="ltr">Qissa Business Services &lt;info@qissabusiness.com&gt;</dd><dt>إلى</dt><dd dir="ltr">${esc(S.owner.e||'—')}</dd><dt>الموضوع</dt><dd>${d<0?`تنبيه: فيزا ${esc(w.n)} انتهت قبل ${-d} يوم`:`تذكير: فيزا ${esc(w.n)} تنتهي ${d>0?`بعد ${d} يوم`:'اليوم'}`}</dd></dl>
 <div class="vw-mb"><div class="vw-mtop"><img src="assets/img/qaf.png" alt="" width="14" height="32"><span>قصة لخدمات الأعمال</span></div>
 <p>هلا ${esc(S.owner.n)}،</p><p>هذا تذكير من «خدماتي» في قصة: فيزا العامل <b>${esc(w.n)}</b>${w.job?` (${esc(w.job)})`:''} في <b>${esc(S.owner.co)}</b> ${d<0?'انتهت يوم':'تنتهي يوم'} <b>${dn(pd(w.exp))}</b>.</p>
 <p>كلفة التجديد التقريبية (${+w.m===6?'6 شهور':+w.m===12?'سنة':'سنتين'}): <b>${renew(w).toLocaleString('en-US')} د.ب</b>، رسم التصريح والرعاية الصحية حسب قرارات 2025.</p>
 <p>جدد قبل الانتهاء عشان تتجنب الغرامات وتوقّف المعاملات. وإذا تبينا نخلّصها عنك، رد على هالإيميل أو كلّمنا واتساب 38177593.</p>
 <span class="vw-mbtn">شوف كل عمالي</span><p class="vw-mfoot">وصلك هالإيميل لأنك فعّلت التذكير بالإيميل (${k===60?'قبل شهرين':k===30?'قبل شهر':'قبل أسبوعين'}${S.rem.also7?'، وقبل أسبوع':''}). تقدر توقفه من «خدماتي».</p></div></div></div>`}
/* ===== التشغيل ===== */
let UNDO=null,tt2;function toast(t,undo){let el=$('.vw-toast');if(!el){el=document.createElement('div');el.className='vw-toast';el.setAttribute('role','status');document.body.appendChild(el)}UNDO=undo;el.innerHTML=`<span>${esc(t)}</span>${undo?'<button type="button" data-undo>تراجع</button>':''}`;el.classList.add('on');clearTimeout(tt2);tt2=setTimeout(()=>{el.classList.remove('on');UNDO=null},6000)}
let root;function paint(){const ae=document.activeElement,fk=ae&&(ae.id?'#'+ae.id:ae.name&&ae.type==='radio'?`[name=${ae.name}][value="${ae.value}"]`:null);if(!root||!document.body.contains(root))return;root.querySelector('#vw').innerHTML=S&&S.owner.co&&!S._edit?view():setup();const m=root.querySelector('.vw-modal');if(m){const f=m.querySelector('input:not([type=radio]),button.vw-x');f&&f.focus();syncMode()}else if(fk){root.querySelector(fk)?.focus()}}
function syncMode(){const f=$('#wf');if(!f)return;const many=f.querySelector('[name=mode]:checked')?.value==='many';f.querySelector('[data-one]').hidden=many;f.querySelector('[data-many]').hidden=!many}
function demo(){const a=n=>iso(new Date(+T0+n*DAY));S.w=[['راجو','نجار','الهند',18],['محمد كريم','سايق','بنغلاديش',41],['أنور','عامل بناء','باكستان',76],['جوزيف','كهربائي','الفلبين',150],['سونيل','عامل بناء','الهند',-4]].map(([n,job,nat,d],i)=>({id:Date.now()+i,n,job,nat,exp:a(d),m:24}));save();paint()}
window.SVV=r=>{root=r;load();if(!S)S=blank();r.innerHTML=`<a class="sv-back" href="#">${svg('back')} كل الخدمات</a><div class="sv-th"><span class="sv-ic">${svg('bell')}</span><div><h1>عمالي وفيزهم</h1><p>سجّل عمالك وتواريخ فيزهم مرة وحدة، ونرسل لك إيميل قبل ما تنتهي.</p></div><span class="sv-new"><i></i>جديد</span></div><div id="vw"></div>`;paint()};
document.addEventListener('click',e=>{if(!root||!document.body.contains(root))return;const b=e.target.closest('[data-vw]'),a=b?.dataset.vw;
 if(a==='setup'){e.preventDefault();const n=$('#on').value.trim(),co=$('#oco').value.trim(),em=$('#oe').value.trim(),er=$('#oErr');
  if(n.length<2||co.length<2){er.textContent='اكتب اسمك واسم الشركة';er.hidden=false;return}if(!em){er.textContent='اكتب إيميلك عشان يوصلك التذكير';er.hidden=false;return}if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)){er.textContent='الإيميل مو صحيح';er.hidden=false;return}
  const old=S;let got=null;try{got=JSON.parse(localStorage.getItem(keyOf({n,co})))}catch(_){}S=got||{...old,owner:{n,co,e:em},_edit:0};S.owner={n,co,e:em};delete S._edit;save();paint();const pill=document.querySelector('.signin.is-in span');if(pill)pill.textContent=(window.SVfirst||(x=>x.split(' ')[0]))(n);return}
 if(a==='confirm'){S.conf=Date.now();S.dirty=0;save(false);paint();root.querySelector('.vw-ok')?.scrollIntoView({behavior:'smooth',block:'center'});return}
 if(a==='pdf'){document.body.classList.add('vw-print');print();setTimeout(()=>document.body.classList.remove('vw-print'),500);return}
 if(a==='toForecast'){try{const o=JSON.parse(localStorage.getItem('qs:in:forecast')||'{}');o.n=String(S.w.length);localStorage.setItem('qs:in:forecast',JSON.stringify(o))}catch(_){}location.hash='forecast';return}
 if(a==='owner'){S._edit=1;paint();return}
 if(a==='cancelOwner'){delete S._edit;paint();return}
 if(a==='add'){EDIT='new';paint();return}
 if(a==='demo'){demo();return}
 if(a==='close'){EDIT=null;paint();return}
 if(a==='preview'){paint();root.querySelector('#vw').insertAdjacentHTML('beforeend',mail());root.querySelector('.vw-x').focus();return}
 if(e.target.classList.contains('vw-modal')&&!e.target.querySelector('#wf')){paint();return}
 const ed=e.target.closest('[data-ed]');if(ed){EDIT=ed.dataset.ed;paint();return}
 const rm=e.target.closest('[data-rm]');if(rm){const i=S.w.findIndex(x=>x.id==rm.dataset.rm),w=S.w[i];S.w.splice(i,1);save();paint();toast(`انحذف ${w.n}`,()=>{S.w.splice(i,0,w);save();paint()})}
 if(e.target.closest('[data-undo]')){const f=UNDO;UNDO=null;$('.vw-toast')?.classList.remove('on');f&&f()}});
document.addEventListener('change',e=>{if(!root||!document.body.contains(root))return;const t=e.target;
 if(t.id==='rOn'){S.rem.on=t.checked;save();paint()}else if(t.name==='rD'){S.rem.days=+t.value;save();paint()}else if(t.id==='r7'){S.rem.also7=t.checked;save();paint()}else if(t.name==='mode')syncMode()});
document.addEventListener('keydown',e=>{const m=root&&root.querySelector('.vw-modal');if(!m)return;if(e.key==='Escape'){EDIT=null;paint();return}if(e.key==='Tab'){const q=[...m.querySelectorAll('button,input,select')].filter(x=>!x.closest('[hidden]')&&!x.disabled);if(!q.length)return;const a=q[0],z=q[q.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}});
document.addEventListener('submit',e=>{if(e.target.id!=='wf')return;e.preventDefault();const g=i=>$('#'+i).value.trim(),er=$('#wErr'),many=e.target.querySelector('[name=mode]:checked')?.value==='many';
 const exp=g('we'),cnt=parseInt(g('wc').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)))||0;
 if(!many&&g('wn').length<2){er.textContent='اكتب اسم العامل';er.hidden=false;$('#wn').focus();return}
 if(many&&(cnt<1||cnt>200)){er.textContent='اكتب عدد من 1 لين 200';er.hidden=false;return}
 if(!pd(exp)){er.textContent='اختر تاريخ انتهاء الفيزا';er.hidden=false;$('#we').focus();return}
 const base={job:g('wj'),nat:g('wt'),exp,m:+g('wm')};
 if(EDIT==='new'){if(many){let n0=S.w.reduce((m,w)=>{const x=/^عامل (\d+)$/.exec(w.n);return x?Math.max(m,+x[1]):m},0);for(let i=0;i<cnt;i++)S.w.push({id:Date.now()+i,n:`عامل ${++n0}`,...base})}else S.w.push({id:Date.now(),n:g('wn'),...base})}
 else Object.assign(S.w.find(x=>x.id==EDIT),{n:g('wn'),...base});
 EDIT=null;save();paint()});
})();
