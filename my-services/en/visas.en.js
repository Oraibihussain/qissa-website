/* عمالي وتأشيراتهم: تذكير قبل انتهاء الفيزا (معاينة، تنحفظ في المتصفح باسم المشترك وشركته) */
(()=>{'use strict';
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,q=>`&#${q.charCodeAt()};`);
const MN=['January','February','March','April','May','June','July','August','September','October','November','December'];
const T0=(()=>{const d=new Date();d.setHours(0,0,0,0);return d})(),DAY=864e5;
const pd=s=>{const [y,m,d]=String(s).split('-').map(Number);return y?new Date(y,m-1,d):null};
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const dn=d=>`${d.getDate()} ${MN[d.getMonth()]} ${d.getFullYear()}`;
const left=w=>Math.round((pd(w.exp)-T0)/DAY);
const F={2026:{p:105,h:90,a:7.5,b:12.5},2027:{p:111,h:108,a:10,b:15},2028:{p:118,h:126,a:20,b:20},2029:{p:125,h:144,a:30,b:30}};
const monthly=(n,y)=>{const f=F[Math.min(2029,Math.max(2026,y))];return Math.min(n,5)*f.a+Math.max(n-5,0)*f.b};
const MS=['January','February','March','April','May','June','July','August','September','October','November','December'];
// السعر بسنة الدفع: اللي انتهت من قبل تندفع اليوم بسعر اليوم
const due=d=>d<T0?T0:d,renew=w=>{const y=Math.min(2029,Math.max(2026,due(pd(w.exp)).getFullYear())),f=F[y],m=+w.m||24;return Math.round((f.p+f.h)*m/12*10)/10};
const normCR=x=>{const t=String(x||'').replace(/[\u0660-\u0669]/g,d=>d.charCodeAt(0)-0x660).replace(/[\u06F0-\u06F9]/g,d=>d.charCodeAt(0)-0x6F0).trim().replace(/[\s\/\\._\u2010-\u2015\u2212]+/g,'-').replace(/[^\d-]/g,'').replace(/-+/g,'-').replace(/^-|-$/g,'');const m=t.match(/^(\d+)-(\d+)$/);return m?m[1]+'-'+parseInt(m[2],10):t};
const IDX='visas:last',LIST='visas:list'; // قائمة وحدة لكل حساب (QS في scope.js)، واسم المنشأة بيانات داخلها مو مفتاح
const mem=()=>QS.profile();
const blank=()=>{const p=mem();return{owner:{n:p.full_name||'',co:p.company_name||'',cr:p.cr_number||'',e:p.email||''},w:[]}};
let S=null,EDIT=null;
const good=o=>o&&o.owner&&Array.isArray(o.w)?o:null;
function load(){S=good(QS.get(LIST));
 // النسخ القديمة كانت تحفظ بمفتاح الاسم والمنشأة: نجمعها في القائمة الثابتة، والمستخدمة آخر مرة أول
 const last=QS.get(IDX),old=QS.keys('visas:').filter(k=>k!==IDX&&k!==LIST).sort((a,b)=>(b===last)-(a===last));
 if(old.length){old.forEach(k=>{const o=good(QS.get(k));if(!o)return;if(!S){S=o;return}const h=new Set(S.w.map(w=>w.id+''));S.w.push(...o.w.filter(w=>!h.has(w.id+'')))});if(S&&QS.set(LIST,S)&&QS.set(IDX,LIST))old.forEach(k=>QS.del(k))}
 // غيّر اسم منشأته في «ملفي»: الاسم هني يتغيّر معاه (عرض بس، وينحفظ مع أول تعديل)
 if(S){const p=mem(),co=p.company_name,o=S.owner;if(co&&S.pc&&S.pc!==co&&o.co===S.pc){o.co=co;o.cr=p.cr_number||o.cr;S.pc=co}else if(co&&!S.pc&&o.co===co)S.pc=co}}
// صفحتين مفتوحة: نقرا آخر نسخة محفوظة قبل أي تعديل، فما تمسح وحدة شغل الثانية
let SAVED=true;function sync(){if(!SAVED||!S||!S.owner.co)return;const e=S._edit,old=S;load();if(!S)S=old;if(e)S._edit=e}
QS.onChange(k=>{if(k.indexOf('visas:')!==0||!root||!document.body.contains(root)||EDIT||(S&&S._edit))return;sync();paint()});
function save(){if(!S.owner.co)return false;if(!S.pc&&mem().company_name===S.owner.co)S.pc=S.owner.co;const ok=QS.set(LIST,S)&&QS.set(IDX,LIST);SAVED=ok;if(ok){try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist().catch(()=>{})}catch(e){}}else{toast('We couldn’t save. Your browser is blocking storage or is full, so the list will be lost when you close the page. Save it as a PDF.')}return ok}
const ic=k=>({help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.6M12 17h0"/>',bell:'<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/>',mail:'<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 6.5l8.5 6 8.5-6"/>',plus:'<path d="M12 5v14M5 12h14"/>',edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',del:'<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',back:'<path d="M4 12h15M13 6l6 6-6 6"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',check:'<path d="M5 12l5 5 9-10"/>',up:'<path d="M12 19V5M6 11l6-6 6 6"/>'}[k]);
const svg=k=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ic(k)}</svg>`;
const stOf=d=>d<0?['Expired','r']:d<=30?['Under a month','r']:d<=90?['Under 3 months','w']:['Valid','ok'];
/* ===== أول مرة: باسم منو وأي شركة ===== */
function setup(){return`${S._edit?'':guestBox()}<div class="vw-setup sv-form"><h2>First: whose name should we save this under?</h2><p class="sv-muted">Your workers’ details are saved on this device only. If you change device or clear your browser data, you’ll need to enter them again.</p>
 <div class="sv-f"><label for="on">Your name</label><input id="on" value="${esc(S.owner.n)}" autocomplete="name"></div>
 <div class="sv-f"><label for="oco">Company or project name</label><input id="oco" value="${esc(S.owner.co)}" autocomplete="organization"></div>
 <div class="sv-f"><label for="ocr">CR number (if any)</label><input id="ocr" dir="ltr" inputmode="numeric" placeholder="123456-1" value="${esc(S.owner.cr||'')}"></div>
 <p class="vw-err" id="oErr" hidden></p><div class="vw-row"><button class="btn btn--yellow" data-vw="setup">${S._edit?'Save':'Continue'} ${svg('back')}</button>${S._edit?'<button type="button" class="btn vw-ghost" style="width:auto" data-vw="cancelOwner">Cancel</button>':''}</div></div>`}
function guestBox(){const g=QS.guest.get(),n=QS.signedIn||!S||!S.owner.co||S._edit?'':`<p class="vw-local" role="note">You’re not signed in, so anyone using this browser can see your list. <a href="/en/join/#login">Sign in</a></p>`;if(!g)return n;return n+`<div class="vw-confirm"><div><b>We found a list saved on this device (${g.w.length} ${g.w.length===1?'worker':'workers'}). Is it yours?</b></div><button type="button" class="btn btn--yellow" data-vw="guestYes">Yes, add it to my list</button><button type="button" class="vw-link" data-vw="guestNo">Not mine</button></div>`}
/* ===== الصفحة ===== */
function view(){const W=[...S.w].sort((a,b)=>left(a)-left(b)),exp=W.filter(w=>left(w)<0),soon=W.filter(w=>left(w)>=0&&left(w)<=30),q=W.filter(w=>left(w)>30&&left(w)<=90),cost=exp.concat(soon,q).reduce((s,w)=>s+renew(w),0);
 // الترتيب: لمن القائمة، ثم الملخص، ثم الإضافة والقائمة، ثم التذكير، ثم الكشف
 return`<div class="vw-owner"><b class="vw-co">${esc(S.owner.co)}</b>${S.owner.cr?`<span>CR No.: <span dir="ltr">${esc(S.owner.cr)}</span></span>`:''}<button type="button" class="vw-link" data-vw="owner">${svg('edit')} Edit</button></div>
 ${guestBox()}${W.length?`<div class="vw-kpis"><div><small>Your workers</small><b>${W.length}</b></div>${exp.length?`<div class="r"><small>Expired</small><b>${exp.length}</b></div>`:''}<div class="${soon.length?'r':''}"><small>Expiring within a month</small><b>${soon.length}</b></div><div class="${q.length?'w':''}"><small>Within 3 months</small><b>${q.length}</b></div><div><small>${exp.length?'Overdue and next 3 months':'Renewals in the next 3 months'}</small><b>${cost.toLocaleString('en-US')}<i> BD</i></b></div></div>`:''}
 <div class="vw-cols"><div>
 <section class="vw-card"><div class="vw-h"><h2>Your workers and visas</h2>${W.length?`<button class="btn btn--yellow vw-sm" data-vw="add">${svg('plus')} Add worker</button>`:''}</div>
 ${W.length?`<ul class="vw-list">${W.map(w=>{const d=left(w),[t,c]=stOf(d);return`<li class="${c}${NEW.has(w.id+'')?' is-new':''}"><div class="vw-w"><b>${esc(w.n)}</b><small>${[w.job,w.nat].filter(Boolean).map(esc).join(' · ')||'&nbsp;'}</small></div><div class="vw-d"><span class="vw-tag ${c}">${t}</span><small>${d<0?`${d===-1?'Expired yesterday':`Expired ${-d} days ago`}`:d===0?'Expires today':`${d===1?'1 day left':`${d} days left`}`} · ${dn(pd(w.exp))}</small></div><div class="vw-a"><button type="button" data-ed="${w.id}" aria-label="Edit ${esc(w.n)}">${svg('edit')}</button><button type="button" data-rm="${w.id}" aria-label="Delete ${esc(w.n)}">${svg('del')}</button></div></li>`}).join('')}</ul>`:`<div class="vw-empty"><p>You have not added any workers yet.</p><button class="btn btn--yellow" data-vw="add">${svg('plus')} Add your first worker</button></div>`}</section>
 <details class="vw-local"><summary><b>Saved on this device only.</b> <u>Learn more</u></summary><p>If you change device, clear your browser data, or don’t visit for a while, the list may be lost. Keep a PDF copy.</p></details>
 </div><aside>
 <section class="vw-card vw-rem"><div class="vw-h"><h2>${svg('bell')} Email reminders</h2><span class="sv-soon">Soon</span></div><p class="sv-muted" style="margin:0">Reminders are not available yet, and we don’t send any emails at the moment. Until then, check your dates here.</p></section>
 </aside></div>${W.length?plan(W):''}${EDIT?form():''}`}
/* ===== على حسب عمالك ===== */
function plan(W){const n=W.length,END=new Date(T0.getFullYear(),T0.getMonth()+12,1),addM=(d,m)=>new Date(d.getFullYear(),d.getMonth()+m,Math.min(d.getDate(),new Date(d.getFullYear(),d.getMonth()+m+1,0).getDate()));
 // كل تجديد في الـ12 شهر الجاية (لو المدة 6 أشهر يتجدد مرتين)
 const ev=[];W.forEach(w=>{let d=pd(w.exp),m=+w.m||24,k=0;while(d<END&&k<4){const at=due(d),y=Math.min(2029,Math.max(2026,at.getFullYear())),f=F[y],cost=Math.round((f.p+f.h)*m/12*10)/10;ev.push({w,d:at,late:d<T0,exp:d,m,cost,p:f.p*m/12,h:f.h*m/12});d=d<T0?addM(T0,m):addM(d,m);k++}});
 const months=[];for(let i=0;i<12;i++){const d=new Date(T0.getFullYear(),T0.getMonth()+i,1),y=d.getFullYear(),es=ev.filter(e=>e.d.getFullYear()===y&&e.d.getMonth()===d.getMonth()),mf=monthly(n,y),rn=es.reduce((a,e)=>a+e.cost,0);months.push({d,es,mf,rn,t:mf+rn})}
 const T=months.reduce((a,m)=>a+m.t,0),TR=months.reduce((a,m)=>a+m.rn,0),TM=months.reduce((a,m)=>a+m.mf,0),late=ev.filter(e=>e.late),max=Math.max(...months.map(m=>m.t));
 const f$=x=>(Math.round(x*10)/10).toLocaleString('en-US'),mn=d=>MS[d.getMonth()]+' '+d.getFullYear(),dur=m=>m===6?'6 months':m===12?'1 year':'2 years';
 const y0=T0.getFullYear(),y1=Math.min(2029,y0+1),m0=monthly(n,y0),m1=monthly(n,y1),soon=W.filter(w=>left(w)<=90);
 const wa='https://wa.me/97338177593?text='+encodeURIComponent(`Hello, I would like Qissa to renew my workers’ visas (${S.owner.co}${S.owner.cr?', CR No.: '+S.owner.cr:''}):\n`+soon.slice(0,40).map(w=>`- ${w.n}${w.job?' ('+w.job+')':''}: ${left(w)<0?'expired':'expires'} ${dn(pd(w.exp))}`).join('\n')+(soon.length>40?`\n...and ${soon.length-40} more`:''));
 const per=W.map(w=>({w,es:ev.filter(e=>e.w===w)})).sort((a,b)=>pd(a.w.exp)-pd(b.w.exp));
 return`<section class="vw-plan${DET?' is-open':''}" aria-labelledby="pT"><div class="sv-print"><img src="/assets/img/qissa-logo-s.png" alt=""><div><b>${esc(S.owner.co)}${S.owner.cr?`<span class="vw-crl">&nbsp;&nbsp;CR No.: <span dir="ltr">${esc(S.owner.cr)}</span></span>`:''}</b><small>Workers’ statement · ${esc(S.owner.n)} · ${dn(T0)}</small><small>Prepared in “My services” by Qissa Business Services · WhatsApp: 38177593</small></div></div><div class="vw-ph"><div><h2 id="pT">Your workers’ statement</h2><p>What you will pay LMRA over the next 12 months, based on the dates you entered and the new decision rates.</p></div><div class="vw-pacts"><button type="button" class="btn vw-ghost vw-pdf" data-vw="pdf">Save statement as PDF</button><button type="button" class="btn vw-ghost vw-pdf" data-vw="share">Share</button></div></div>
 <div class="vw-sum"><div class="main"><small>Total to ${mn(new Date(END-DAY))}</small><b>${f$(T)} <i>BD</i></b></div><div><small>Renewals (permit and health care)</small><b>${f$(TR)}</b></div><div><small>Monthly fee (${n} ${n===1?'worker':'workers'})</small><b>${f$(TM)}</b></div><div><small>Monthly average</small><b>${f$(T/12)}</b></div></div>
 ${late.length?`<div class="vw-late">${svg('bell')} <span>${late.map(e=>esc(e.w.n)).join(', ')}: visa expired, and the renewal of <b>${f$(late.reduce((a,e)=>a+e.cost,0))} BD</b> must be counted this month.</span></div>`:''}
 <button type="button" class="btn vw-det" data-vw="det" aria-expanded="${!!DET}">${DET?'Hide details':'Show details: month by month, and each worker'}</button>
 <div class="vw-more"><div class="vw-pgrid">
 <div class="vw-card"><h3>Month by month</h3><div class="vw-tbl" role="table" aria-label="Payments month by month"><div class="vw-tr vw-thd" role="row"><span role="columnheader">Month</span><span role="columnheader">Monthly fee</span><span role="columnheader">Renewals</span><span role="columnheader">Total</span></div>
  ${months.map(m=>`<div class="vw-tr ${m.rn?'on':''}" role="row"><span role="cell"><b>${mn(m.d)}</b>${m.es.length?`<small>${m.es.map(e=>`${esc(e.w.n)}${e.late?' (late)':''}`).join(', ')}</small>`:''}</span><span role="cell">${f$(m.mf)}</span><span role="cell">${m.rn?f$(m.rn):'—'}</span><span role="cell" class="t"><b>${f$(m.t)}</b><i style="--w:${Math.round(m.t/max*100)}%"></i></span></div>`).join('')}
  <div class="vw-tr vw-tft" role="row"><span role="cell">Total</span><span role="cell">${f$(TM)}</span><span role="cell">${f$(TR)}</span><span role="cell" class="t"><b>${f$(T)}</b></span></div></div>
  ${m1>m0&&y1!==y0?`<p class="vw-say">The monthly fee rises from 1 January ${y1}: from <b>${f$(m0)}</b> to <b>${f$(m1)} BD</b> a month for your workers.</p>`:''}</div>
 <div><div class="vw-card"><h3>Each worker</h3><ul class="vw-per">${per.map(({w,es})=>`<li><div class="vw-ptop"><b>${esc(w.n)}</b><span class="vw-tag ${stOf(left(w))[1]}">${stOf(left(w))[0]}</span></div><dl><dt>Visa expires</dt><dd>${dn(pd(w.exp))}</dd><dt>Renewal period</dt><dd>${dur(+w.m||24)}</dd>${es.map((e,i)=>`<dt>${es.length>1?`Renewal ${i+1}`:'Renewal cost'}</dt><dd><b>${f$(e.cost)} BD</b> <small>(permit ${f$(e.p)} + health care ${f$(e.h)})</small>, pay ${e.late?'now':'before '+dn(e.d)}</dd>`).join('')||'<dt>Renewal</dt><dd>After the next 12 months</dd>'}</dl></li>`).join('')}</ul></div></div></div></div>
 <div class="vw-card vw-cta"><h3>Let Qissa renew them for you</h3><p>${soon.length?`You have <b>${soon.length}</b> ${soon.length===1?'worker whose visa expires':'workers whose visas expire'} within 3 months or have expired. Send us their names and dates in one tap, and our team takes care of the rest.`:'No renewals coming up. When a worker’s date gets close, you can send it to us from here in one tap.'}</p>${soon.length?`<a class="btn btn--yellow" href="${wa}" target="_blank" rel="noopener">Send them to Qissa on WhatsApp</a>`:''}<button type="button" class="vw-link vw-lk2" data-vw="toForecast">Calculate your workers’ fees to 2029 →</button></div><p class="vw-note">Figures are estimates; the amount shown in the LMRA system at the time of payment is what counts. The statement covers LMRA fees only (permit, health care and monthly fee), assuming all your workers stay and renew for the same period. It does not include salaries, social insurance or tickets. Source: Prime Minister’s Decision 79 and Minister of Health Decision 44 of 2025. This statement is not legal advice.</p></section>`}
/* ===== نافذة إضافة/تعديل ===== */
function form(){const w=EDIT==='new'?{n:'',job:'',nat:'',exp:'',m:24}:S.w.find(x=>x.id==EDIT);const many=EDIT==='new';
 return`<div class="vw-modal" role="dialog" aria-modal="true" aria-labelledby="mT"><form class="vw-mbox sv-form" id="wf" novalidate><div class="vw-h"><h2 id="mT">${many?'Add worker':'Edit worker'}</h2><button type="button" class="vw-x" data-vw="close" aria-label="Close">${svg('x')}</button></div>
 ${many?`<div class="sv-seg vw-seg" style="margin-bottom:14px"><label><input type="radio" name="mode" value="one" checked><span>One worker</span></label><label><input type="radio" name="mode" value="many"><span>Several workers, same date</span></label></div>`:''}
 <div class="sv-f" data-one><label for="wn">Worker name</label><input id="wn" value="${esc(w.n)}"></div>
 <div class="sv-f" data-many hidden><label for="wc">How many workers?</label><input id="wc" value="2" inputmode="numeric"><small class="sv-muted">We will name them “Worker 1, Worker 2…” and you can rename them later.</small></div>
 <div class="vw-2"><div class="sv-f"><label for="we">Work permit (visa) expiry date</label><input id="we" type="date" value="${esc(w.exp)}"></div><div class="sv-f"><label for="wm">Renewal period</label><select id="wm">${[[6,'6 months'],[12,'1 year'],[24,'2 years']].map(([v,t])=>`<option value="${v}" ${+w.m===v?'selected':''}>${t}</option>`).join('')}</select></div></div>
 <details class="vw-opt" ${w.job||w.nat?'open':''}><summary>More details (optional)</summary><div class="vw-2"><div class="sv-f"><label for="wj">Job</label><input id="wj" value="${esc(w.job)}"></div><div class="sv-f"><label for="wt">Nationality</label><input id="wt" value="${esc(w.nat)}"></div></div></details>
 <div class="vw-save"><p class="vw-err" id="wErr" role="alert" hidden></p><button class="btn btn--yellow">${svg('check')} Save</button></div></form></div>`}
/* ===== التشغيل ===== */
let NEW=new Set(),DET=false,UNDO=null,tt2;const hush=()=>{clearTimeout(tt2);UNDO=null;$('.vw-toast')?.classList.remove('on');document.body.classList.remove('vw-toasting')};
// العامل الجديد أو المعدّل يتلوّن سطره ثانيتين
const mark=(ids,t)=>{NEW=new Set(ids.map(String));paint();toast(t);setTimeout(()=>{NEW=new Set()},2400);const e=root.querySelector('.is-new');if(e){const b=e.getBoundingClientRect();if(b.top<80||b.bottom>innerHeight-90)e.scrollIntoView({block:'center'})}};
function toast(t,undo){let el=$('.vw-toast');if(!el){el=document.createElement('div');el.className='vw-toast';el.setAttribute('role','status');document.body.appendChild(el)}UNDO=undo;el.innerHTML=`<span>${esc(t)}</span>${undo?'<button type="button" data-undo>Undo</button>':''}`;el.classList.add('on');document.body.classList.add('vw-toasting');clearTimeout(tt2);tt2=setTimeout(hush,undo?6000:4000)}
let root,OPEN=false;function paint(){const ae=document.activeElement,fk=ae&&(ae.id?'#'+ae.id:ae.name&&ae.type==='radio'?`[name=${ae.name}][value="${ae.value}"]`:null);if(!root||!document.body.contains(root))return;root.querySelector('#vw').innerHTML=S&&S.owner.co&&!S._edit?view():setup();const m=root.querySelector('.vw-modal');if(m){if(!OPEN)m.classList.add('in');OPEN=true;hush();const f=m.querySelector('input:not([type=radio]),button.vw-x');f&&f.focus();syncMode()}else{OPEN=false;if(!fk)return;root.querySelector(fk)?.focus()}}
function syncMode(){const f=$('#wf');if(!f)return;const many=f.querySelector('[name=mode]:checked')?.value==='many';f.querySelector('[data-one]').hidden=many;f.querySelector('[data-many]').hidden=!many}
window.SVV=r=>{root=r;EDIT=null;load();if(!S)S=blank();r.innerHTML=`<a class="sv-back" href="#">${svg('back')} Back to My services</a><div class="sv-th"><span class="sv-ic">${svg('bell')}</span><div><h1>My workers and visas<span class="sv-new"><i></i>New</span></h1><p>Each worker’s work permit (visa) expiry date, and what the renewal costs.</p><button type="button" class="sv-guide" data-guide>${svg('help')} User guide</button></div></div><div id="vw"></div>`;paint()};
document.addEventListener('click',e=>{if(!root||!document.body.contains(root))return;const b=e.target.closest('[data-vw]'),a=b?.dataset.vw;
 if(a==='setup'){e.preventDefault();const n=$('#on').value.trim(),co=$('#oco').value.trim(),cr=normCR($('#ocr').value),er=$('#oErr');
  if(cr&&!/^\d{3,7}-[1-9]\d{0,2}$/.test(cr)){er.textContent='Enter the CR number, a dash, then the branch number, e.g. 123456-1';er.hidden=false;return}if(n.length<2||co.length<2){er.textContent='Enter your name and company name';er.hidden=false;return}
  sync();{const was=S._edit;S.owner={...S.owner,n,co,cr};delete S._edit;const ok=save();paint();if(ok&&was)toast('Saved')}const pill=document.querySelector('.signin.is-in span');if(pill)pill.textContent=(window.SVfirst||(x=>x.split(' ')[0]))(n);return}
 if(a==='guestYes'){const g=QS.guest.get();if(g){sync();if(!S.owner.co)S.owner={...S.owner,...g.owner};const h=new Set(S.w.map(w=>w.id+''));S.w.push(...g.w.filter(w=>!h.has(w.id+'')));if(save())QS.guest.del()}paint();return}
 if(a==='guestNo'){{const g=QS.guest.get();g&&QS.guest.skip(g)};paint();return}
 if(a==='det'){DET=!DET;const s=b.closest('.vw-plan');s.classList.toggle('is-open',DET);b.setAttribute('aria-expanded',DET);b.textContent=DET?'Hide details':'Show details: month by month, and each worker';return}
 if(a==='pdf'){const off=()=>document.body.classList.remove('vw-print');document.body.classList.add('vw-print');addEventListener('afterprint',()=>setTimeout(off,300),{once:true});print();return}
 if(a==='share'){const P=root.querySelector('.vw-plan'),t=e=>e?e.textContent.replace(/\s+/g,' ').trim():'',o=S.owner,sum=[...P.querySelectorAll('.vw-sum>div')].map(d=>[t(d.querySelector('small')),t(d.querySelector('b'))]),ws=[...S.w].sort((a,b)=>left(a)-left(b)).map(w=>[w.n,(left(w)<0?'expired':'expires')+' '+dn(pd(w.exp))]);
  QShare({title:'Your workers’ statement',co:o.co,cr:o.cr,file:'qissa-workers',note:t(P.querySelector('.vw-note')),bigT:sum[0][0],big:sum[0][1],sections:[{h:'Summary',rows:sum.slice(1).map(([a,b])=>[a,b+'\u00a0BD'])},{h:'Workers and visas',rows:ws},{h:'Month by month',rows:[...P.querySelectorAll('.vw-tr:not(.vw-thd):not(.vw-tft)')].map(m=>[t(m.querySelector('b')),t(m.querySelector('.t'))+'\u00a0BD'])}],
   text:['Workers’ statement: '+o.co+(o.cr?', CR No.: '+o.cr:''),'',...sum.map(([a,b],i)=>a+': '+b+(i?'\u00a0BD':'')),'',...ws.map(([a,b])=>'- '+a+': '+b),'','Figures are estimates; LMRA is the reference.','qissabusiness.com'].join('\n')});return}
 if(a==='toForecast'){{const o=QS.get('in:forecast')||{};o.n=String(S.w.length);QS.set('in:forecast',o)}location.hash='forecast';return}
 if(a==='owner'){S._edit=1;paint();return}
 if(a==='cancelOwner'){delete S._edit;paint();return}
 if(a==='add'){sync();EDIT='new';paint();return}
 if(a==='close'){EDIT=null;paint();return}
 if(e.target.classList.contains('vw-modal')&&!e.target.querySelector('#wf')){paint();return}
 const ed=e.target.closest('[data-ed]');if(ed){sync();EDIT=ed.dataset.ed;paint();return}
 const rm=e.target.closest('[data-rm]');if(rm){sync();const i=S.w.findIndex(x=>x.id==rm.dataset.rm),w=S.w[i];if(!w){paint();return}S.w.splice(i,1);save();paint();toast(`${w.n} deleted`,()=>{sync();S.w.splice(i,0,w);save();paint()})}
 if(e.target.closest('[data-undo]')){const f=UNDO;hush();f&&f()}});
document.addEventListener('change',e=>{if(!root||!document.body.contains(root))return;const t=e.target;
 if(t.name==='mode')syncMode()});
document.addEventListener('keydown',e=>{const m=root&&root.querySelector('.vw-modal');if(!m)return;if(e.key==='Escape'){EDIT=null;paint();return}if(e.key==='Tab'){const q=[...m.querySelectorAll('button,input,select,summary')].filter(x=>!x.closest('[hidden]')&&!x.disabled&&x.getClientRects().length);if(!q.length)return;const a=q[0],z=q[q.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}});
document.addEventListener('submit',e=>{if(e.target.id!=='wf')return;e.preventDefault();const g=i=>$('#'+i).value.trim(),er=$('#wErr'),many=e.target.querySelector('[name=mode]:checked')?.value==='many';
 const exp=g('we'),cnt=parseInt(g('wc').replace(/[٠-٩]/g,d=>d.charCodeAt(0)-0x660).replace(/[۰-۹]/g,d=>d.charCodeAt(0)-0x6F0))||0;
 if(!many&&g('wn').length<2){er.textContent='Enter the worker name';er.hidden=false;$('#wn').focus();return}
 if(many&&(cnt<1||cnt>200)){er.textContent='Enter a number from 1 to 200';er.hidden=false;return}
 if(!pd(exp)){er.textContent='Choose the visa expiry date';er.hidden=false;$('#we').focus();return}
 {const y=pd(exp).getFullYear();if(y<T0.getFullYear()-10||y>T0.getFullYear()+10){er.textContent='Please check the expiry year, it looks too far away.';er.hidden=false;$('#we').focus();return}}
 const base={job:g('wj'),nat:g('wt'),exp,m:+g('wm')};
 sync();const n1=S.w.length,id=EDIT,g1=g('wn');
 if(EDIT==='new'){if(many){let n0=S.w.reduce((m,w)=>{const x=/^Worker (\d+)$/.exec(w.n);return x?Math.max(m,+x[1]):m},0);for(let i=0;i<cnt;i++)S.w.push({id:Date.now()+i,n:`Worker ${++n0}`,...base})}else S.w.push({id:Date.now(),n:g('wn'),...base})}
 else{const w=S.w.find(x=>x.id==EDIT);w?Object.assign(w,{n:g('wn'),...base}):S.w.push({id:Date.now(),n:g('wn'),...base})}
 EDIT=null;const ids=id==='new'||S.w.length>n1?S.w.slice(n1).map(w=>w.id):[id];if(save())mark(ids,many?`${cnt} ${cnt===1?'worker':'workers'} saved`:g1+' saved');else{paint()}});
})();
