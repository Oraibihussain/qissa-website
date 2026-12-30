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
const renew=w=>{const y=Math.min(2029,Math.max(2026,pd(w.exp).getFullYear())),f=F[y],m=+w.m||24;return Math.round((f.p+f.h)*m/12)};
const normCR=x=>{const t=String(x||'').replace(/[\u0660-\u0669]/g,d=>d.charCodeAt(0)-0x660).replace(/[\u06F0-\u06F9]/g,d=>d.charCodeAt(0)-0x6F0).trim().replace(/[\s\/\\._\u2010-\u2015\u2212]+/g,'-').replace(/[^\d-]/g,'').replace(/-+/g,'-').replace(/^-|-$/g,'');const m=t.match(/^(\d+)-(\d+)$/);return m?m[1]+'-'+parseInt(m[2],10):t};
const KEY='qs:visas:',IDX='qs:visas:last';
const keyOf=o=>KEY+(o.n.trim()+'|'+o.co.trim()).toLowerCase();
const mem=()=>{try{const k=Object.keys(localStorage).find(k=>k.indexOf('qissa:m:')===0);return k?JSON.parse(localStorage.getItem(k))||{}:{}}catch(e){return{}}};
const blank=()=>{const p=mem();return{owner:{n:p.full_name||'',co:p.company_name||'',cr:p.cr_number||'',e:p.email||''},rem:{on:true,days:30,also7:true},w:[]}};
let S=null,EDIT=null;
function load(){try{const k=localStorage.getItem(IDX);S=k&&JSON.parse(localStorage.getItem(k))||null}catch(e){S=null}}
function save(dirty=true){if(!S.owner.co)return;if(dirty)S.dirty=1;try{const k=keyOf(S.owner);localStorage.setItem(k,JSON.stringify(S));localStorage.setItem(IDX,k)}catch(e){}flash()}
let ft;function flash(){const e=$('#vwSaved');if(!e)return;e.classList.add('on');clearTimeout(ft);ft=setTimeout(()=>e.classList.remove('on'),1600)}
const ic=k=>({bell:'<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/>',mail:'<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 6.5l8.5 6 8.5-6"/>',plus:'<path d="M12 5v14M5 12h14"/>',edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',del:'<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',back:'<path d="M4 12h15M13 6l6 6-6 6"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',check:'<path d="M5 12l5 5 9-10"/>',up:'<path d="M12 19V5M6 11l6-6 6 6"/>'}[k]);
const svg=k=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ic(k)}</svg>`;
const stOf=d=>d<0?['Expired','r']:d<=30?['Under a month','r']:d<=90?['Under 3 months','w']:['Valid','ok'];
/* ===== أول مرة: باسم منو وأي شركة ===== */
function setup(){return`<div class="vw-setup sv-form"><h2>First: whose name should we save this under?</h2><p class="sv-muted">Your workers’ details are saved under your name and company, and are here whenever you sign in.</p>
 <div class="sv-f"><label for="on">Your name</label><input id="on" value="${esc(S.owner.n)}" autocomplete="name"></div>
 <div class="sv-f"><label for="oco">Company or project name</label><input id="oco" value="${esc(S.owner.co)}" autocomplete="organization"></div>
 <div class="sv-f"><label for="ocr">CR number (if any)</label><input id="ocr" dir="ltr" inputmode="numeric" placeholder="123456-1" value="${esc(S.owner.cr||'')}"></div>
 <div class="sv-f"><label for="oe">Your email (reminders go here)</label><input id="oe" type="email" dir="ltr" value="${esc(S.owner.e)}" autocomplete="email"></div>
 <p class="vw-err" id="oErr" hidden></p><div class="vw-row"><button class="btn btn--yellow" data-vw="setup">${S._edit?'Save':'Continue'} ${svg('back')}</button>${S._edit?'<button type="button" class="btn vw-ghost" style="width:auto" data-vw="cancelOwner">Cancel</button>':''}</div></div>`}
/* ===== الصفحة ===== */
function view(){const W=[...S.w].sort((a,b)=>left(a)-left(b)),exp=W.filter(w=>left(w)<0),soon=W.filter(w=>left(w)>=0&&left(w)<=30),q=W.filter(w=>left(w)>30&&left(w)<=90),cost=soon.concat(q).reduce((s,w)=>s+renew(w),0);
 return`<div class="vw-owner"><span class="vw-av">${svg('user')}</span><div><b>${esc(S.owner.n)}</b><small><b class="vw-co">${esc(S.owner.co)}</b>${S.owner.cr?`&nbsp;&nbsp;CR No.: <span dir="ltr">${esc(S.owner.cr)}</span>`:''}${S.owner.e?` · <span dir="ltr">${esc(S.owner.e)}</span>`:''}</small></div><button type="button" class="vw-link" data-vw="owner">${svg('edit')} Edit</button><span class="vw-saved" id="vwSaved">${svg('check')} Saved</span></div>
 ${W.length?'':'<!--'}<div class="vw-kpis"><div><small>Your workers</small><b>${W.length}</b></div>${exp.length?`<div class="r"><small>Expired</small><b>${exp.length}</b></div>`:''}<div class="${soon.length?'r':''}"><small>Expiring within a month</small><b>${soon.length}</b></div><div class="${q.length?'w':''}"><small>Within 3 months</small><b>${q.length}</b></div><div><small>Renewals in the next 3 months</small><b>${cost.toLocaleString('en-US')}<i> BD</i></b></div></div>${W.length?'':'-->'}
 <div class="vw-cols"><div>
 <section class="vw-card"><div class="vw-h"><h2>Your workers and visas</h2>${W.length?`<button class="btn btn--yellow vw-sm" data-vw="add">${svg('plus')} Add worker</button>`:''}</div>
 ${W.length?`<ul class="vw-list">${W.map(w=>{const d=left(w),[t,c]=stOf(d);return`<li class="${c}"><div class="vw-w"><b>${esc(w.n)}</b><small>${[w.job,w.nat].filter(Boolean).map(esc).join(' · ')||'&nbsp;'}</small></div><div class="vw-d"><span class="vw-tag ${c}">${t}</span><small>${d<0?`Expired ${-d} days ago`:d===0?'Expires today':`${d} days left`} · ${dn(pd(w.exp))}</small></div><div class="vw-a"><button type="button" data-ed="${w.id}" aria-label="Edit ${esc(w.n)}">${svg('edit')}</button><button type="button" data-rm="${w.id}" aria-label="Delete ${esc(w.n)}">${svg('del')}</button></div></li>`}).join('')}</ul>`:`<div class="vw-empty"><p>You have not added any workers yet.</p><button class="btn btn--yellow" data-vw="add">${svg('plus')} Add your first worker</button></div>`}</section>
 ${W.length?confirmBox(W):''}
 </div><aside>
 <section class="vw-card vw-rem"><div class="vw-h"><h2>${svg('bell')} Email reminders</h2><label class="vw-swl ${S.rem.on?'on':''}"><span>${S.rem.on?'On':'Off'}</span><span class="vw-sw"><input type="checkbox" id="rOn" ${S.rem.on?'checked':''} aria-label="Email reminders"><span></span></span></label></div>
 <div ${S.rem.on?'':'hidden'}>${S.owner.e?'':`<p class="vw-warnl">Add your email to receive reminders. <button type="button" class="vw-link" data-vw="owner">Add it</button></p>`}<p class="sv-muted" style="margin-top:0">We email you at <b dir="ltr">${esc(S.owner.e||'—')}</b> before any worker’s visa expires.</p>
 <span class="sv-l">When should we remind you?</span><div class="sv-seg vw-seg">${[[60,'2 months before'],[30,'1 month before'],[14,'2 weeks before']].map(([v,t])=>`<label><input type="radio" name="rD" value="${v}" ${S.rem.days==v?'checked':''}><span>${t}</span></label>`).join('')}</div>
 <label class="sv-chk"><input type="checkbox" id="r7" ${S.rem.also7?'checked':''}><span>And a second reminder 1 week before</span></label>
 ${W.length?`<p class="sv-l" style="margin-top:14px">Upcoming emails</p><ul class="vw-next">${nexts(W).slice(0,4).map(x=>`<li class="${x.k==='now'?'now':''}"><b>${x.k==='now'?'Today':dn(x.d)}</b><span>${esc(x.w.n)}, ${x.k==='now'?'the 1-month reminder date has passed, so it goes out now':x.k===7?'1 week before':'first reminder'}</span></li>`).join('')||'<li>No emails coming up</li>'}</ul>`:''}
 <button type="button" class="btn vw-ghost" data-vw="preview" ${W.length?'':'disabled'}>${svg('mail')} Preview the email</button></div></section>
 <p class="vw-note">No emails are sent in this version, and data is saved on this device only. In the official version it is saved to your account, and emails come from info@qissabusiness.com.</p>
 </aside></div>${W.length?plan(W):''}${EDIT?form():''}`}
function confirmBox(W){const nx=nexts(W)[0];
 if(S.conf&&!S.dirty)return`<div class="vw-ok" role="status"><span class="vw-okic">${svg('check')}</span><div><b>Done. Your workers are saved and reminders are ${S.rem.on?'on':'off'}</b><small>${W.length} ${W.length===1?'worker':'workers'} under ${esc(S.owner.n)}, ${esc(S.owner.co)}.${S.rem.on&&nx&&S.owner.e?` Your first email arrives ${nx.k==='now'?'today':'on '+dn(nx.d)} at <span dir="ltr">${esc(S.owner.e)}</span>.`:''}</small><small class="vw-okt">Last saved: ${new Date(S.conf).toLocaleString('en-GB',{day:'numeric',month:'long',hour:'numeric',minute:'2-digit'})}</small></div></div>`;
 return`<div class="vw-confirm"><div><b>${S.conf?'You changed your workers':'Check your workers, and if everything is right, press Save'}</b><small>${S.conf?'Save to confirm the change and update reminder dates.':'We confirm them under your name and company, and start reminding you before their visas expire.'}</small></div><button type="button" class="btn btn--yellow" data-vw="confirm">${svg('check')} Save ${S.rem.on?'and turn on reminders':''}</button></div>`}
/* ===== على حسب عمالك ===== */
function plan(W){const n=W.length,END=new Date(T0.getFullYear(),T0.getMonth()+12,1),addM=(d,m)=>new Date(d.getFullYear(),d.getMonth()+m,d.getDate());
 // كل تجديد في الـ12 شهر الجاية (لو المدة 6 أشهر يتجدد مرتين)
 const ev=[];W.forEach(w=>{let d=pd(w.exp),m=+w.m||24,k=0;while(d<END&&k<4){const due=d<T0?T0:d,y=Math.min(2029,Math.max(2026,d.getFullYear())),f=F[y],cost=Math.round((f.p+f.h)*m/12*10)/10;ev.push({w,d:due,late:d<T0,exp:d,m,cost,p:f.p*m/12,h:f.h*m/12});d=d<T0?addM(T0,m):addM(d,m);k++}});
 const months=[];for(let i=0;i<12;i++){const d=new Date(T0.getFullYear(),T0.getMonth()+i,1),y=d.getFullYear(),es=ev.filter(e=>e.d.getFullYear()===y&&e.d.getMonth()===d.getMonth()),mf=monthly(n,y),rn=es.reduce((a,e)=>a+e.cost,0);months.push({d,es,mf,rn,t:mf+rn})}
 const T=months.reduce((a,m)=>a+m.t,0),TR=months.reduce((a,m)=>a+m.rn,0),TM=months.reduce((a,m)=>a+m.mf,0),late=ev.filter(e=>e.late),max=Math.max(...months.map(m=>m.t));
 const f$=x=>(Math.round(x*10)/10).toLocaleString('en-US'),mn=d=>MS[d.getMonth()]+' '+d.getFullYear(),dur=m=>m===6?'6 months':m===12?'1 year':'2 years';
 const y0=T0.getFullYear(),y1=Math.min(2029,y0+1),m0=monthly(n,y0),m1=monthly(n,y1),soon=W.filter(w=>left(w)<=90);
 const wa='https://wa.me/97338177593?text='+encodeURIComponent(`Hello, I would like Qissa to renew my workers’ permits (${S.owner.co}${S.owner.cr?', CR No.: '+S.owner.cr:''}):\n`+soon.map(w=>`- ${w.n}${w.job?' ('+w.job+')':''}: ${left(w)<0?'expired':'expires'} ${dn(pd(w.exp))}`).join('\n'));
 const per=W.map(w=>({w,es:ev.filter(e=>e.w===w)})).sort((a,b)=>pd(a.w.exp)-pd(b.w.exp));
 return`<section class="vw-plan" aria-labelledby="pT"><div class="sv-print"><img src="../assets/img/qissa-logo.png" alt=""><div><b>${esc(S.owner.co)}${S.owner.cr?`<span class="vw-crl">&nbsp;&nbsp;CR No.: <span dir="ltr">${esc(S.owner.cr)}</span></span>`:''}</b><small>Workers statement · ${esc(S.owner.n)} · ${dn(T0)}</small><small>Prepared in «My services» by Qissa Business Services · WhatsApp: 38177593</small></div></div><div class="vw-ph"><div><h2 id="pT">Your workers statement</h2><p>Everything you will pay LMRA over the next 12 months, month by month, based on the dates you entered and the new decision rates.</p></div><button type="button" class="btn vw-ghost vw-pdf" data-vw="pdf">Save statement as PDF</button></div>
 <div class="vw-sum"><div class="main"><small>Total to ${mn(new Date(END-DAY))}</small><b>${f$(T)} <i>BD</i></b></div><div><small>Renewals (permit and health care)</small><b>${f$(TR)}</b></div><div><small>Monthly fee (${n} ${n===1?'worker':'workers'})</small><b>${f$(TM)}</b></div><div><small>Monthly average</small><b>${f$(T/12)}</b></div></div>
 ${late.length?`<div class="vw-late">${svg('bell')} <span>${late.map(e=>esc(e.w.n)).join(', ')}: visa expired, and the renewal of <b>${f$(late.reduce((a,e)=>a+e.cost,0))} BD</b> must be counted this month.</span></div>`:''}
 <div class="vw-pgrid">
 <div class="vw-card"><h3>Month by month</h3><div class="vw-tbl" role="table" aria-label="Payments month by month"><div class="vw-tr vw-thd" role="row"><span role="columnheader">Month</span><span role="columnheader">Monthly fee</span><span role="columnheader">Renewals</span><span role="columnheader">Total</span></div>
  ${months.map(m=>`<div class="vw-tr ${m.rn?'on':''}" role="row"><span role="cell"><b>${mn(m.d)}</b>${m.es.length?`<small>${m.es.map(e=>`${esc(e.w.n)}${e.late?' (late)':''}`).join(', ')}</small>`:''}</span><span role="cell">${f$(m.mf)}</span><span role="cell">${m.rn?f$(m.rn):'—'}</span><span role="cell" class="t"><b>${f$(m.t)}</b><i style="--w:${Math.round(m.t/max*100)}%"></i></span></div>`).join('')}
  <div class="vw-tr vw-tft" role="row"><span role="cell">Total</span><span role="cell">${f$(TM)}</span><span role="cell">${f$(TR)}</span><span role="cell" class="t"><b>${f$(T)}</b></span></div></div>
  ${m1>m0&&y1!==y0?`<p class="vw-say">The monthly fee rises from 1 January ${y1}: from <b>${f$(m0)}</b> to <b>${f$(m1)} BD</b> a month for your workers.</p>`:''}</div>
 <div><div class="vw-card"><h3>Each worker</h3><ul class="vw-per">${per.map(({w,es})=>`<li><div class="vw-ptop"><b>${esc(w.n)}</b><span class="vw-tag ${stOf(left(w))[1]}">${stOf(left(w))[0]}</span></div><dl><dt>Work permit expires</dt><dd>${dn(pd(w.exp))}</dd><dt>Renewal period</dt><dd>${dur(+w.m||24)}</dd>${es.map((e,i)=>`<dt>${es.length>1?`Renewal ${i+1}`:'Renewal cost'}</dt><dd><b>${f$(e.cost)} BD</b> <small>(permit ${f$(e.p)} + health care ${f$(e.h)})</small>, pay ${e.late?'now':'before '+dn(e.d)}</dd>`).join('')||'<dt>Renewal</dt><dd>After the next 12 months</dd>'}</dl></li>`).join('')}</ul></div>
 <div class="vw-card vw-cta"><h3>Let Qissa renew them for you</h3><p>${soon.length?`You have <b>${soon.length}</b> ${soon.length===1?'worker whose visa expires':'workers whose visas expire'} within 3 months or have expired. Send us their names and dates in one tap, and our team takes care of the rest.`:'No renewals coming up. When a worker’s date gets close, you can send it to us from here in one tap.'}</p>${soon.length?`<a class="btn btn--yellow" href="${wa}" target="_blank" rel="noopener">Send them to Qissa on WhatsApp</a>`:''}<button type="button" class="vw-link vw-lk2" data-vw="toForecast">Calculate your workers’ fees to 2029 →</button></div></div>
 </div><p class="vw-note">Figures are estimates; the amount shown in the LMRA system at the time of payment is what counts. The statement covers LMRA fees only (permit, health care and monthly fee), assuming all your workers stay and renew for the same period. It does not include salaries, social insurance or tickets. Source: Prime Minister’s Decision 79 and Minister of Health Decision 44 of 2025.</p></section>`}
function nexts(W){const out=[];W.forEach(w=>{const e=pd(w.exp),L=left(w);if(L<0)return;if(L<S.rem.days)out.push({d:T0,w,k:'now'});[S.rem.days,...(S.rem.also7?[7]:[])].forEach(k=>{const d=new Date(+e-k*DAY);if(d>T0)out.push({d,w,k})})});return out.sort((a,b)=>a.d-b.d)}
/* ===== نافذة إضافة/تعديل ===== */
function form(){const w=EDIT==='new'?{n:'',job:'',nat:'',exp:'',m:24}:S.w.find(x=>x.id==EDIT);const many=EDIT==='new';
 return`<div class="vw-modal" role="dialog" aria-modal="true" aria-labelledby="mT"><form class="vw-mbox sv-form" id="wf" novalidate><div class="vw-h"><h2 id="mT">${many?'Add worker':'Edit worker'}</h2><button type="button" class="vw-x" data-vw="close" aria-label="Close">${svg('x')}</button></div>
 ${many?`<div class="sv-seg vw-seg" style="margin-bottom:14px"><label><input type="radio" name="mode" value="one" checked><span>One worker</span></label><label><input type="radio" name="mode" value="many"><span>Several workers, same date</span></label></div>`:''}
 <div class="sv-f" data-one><label for="wn">Worker name</label><input id="wn" value="${esc(w.n)}"></div>
 <div class="sv-f" data-many hidden><label for="wc">How many workers?</label><input id="wc" value="2" inputmode="numeric"><small class="sv-muted">We will name them «Worker 1, Worker 2…» and you can rename them later.</small></div>
 <div class="vw-2"><div class="sv-f"><label for="wj">Job (optional)</label><input id="wj" value="${esc(w.job)}"></div><div class="sv-f"><label for="wt">Nationality (optional)</label><input id="wt" value="${esc(w.nat)}"></div></div>
 <div class="vw-2"><div class="sv-f"><label for="we">Visa (work permit) expiry date</label><input id="we" type="date" value="${esc(w.exp)}"></div><div class="sv-f"><label for="wm">Renewal period</label><select id="wm">${[[6,'6 months'],[12,'1 year'],[24,'2 years']].map(([v,t])=>`<option value="${v}" ${+w.m===v?'selected':''}>${t}</option>`).join('')}</select></div></div>
 <p class="vw-err" id="wErr" hidden></p><button class="btn btn--yellow">${svg('check')} Save</button></form></div>`}
/* ===== معاينة الرسالة ===== */
function mail(){const W=[...S.w].sort((a,b)=>left(a)-left(b)),w=W.find(x=>left(x)>=0)||W[0],d=left(w),k=S.rem.days;
 return`<div class="vw-modal" role="dialog" aria-modal="true" aria-labelledby="eT"><div class="vw-mbox vw-mail"><div class="vw-h"><h2 id="eT">The email you will receive</h2><button type="button" class="vw-x" data-vw="close" aria-label="Close">${svg('x')}</button></div>
 <dl class="vw-hd"><dt>From</dt><dd dir="ltr">Qissa Business Services &lt;info@qissabusiness.com&gt;</dd><dt>To</dt><dd dir="ltr">${esc(S.owner.e||'—')}</dd><dt>Subject</dt><dd>${d<0?`Alert: ${esc(w.n)}'s visa expired ${-d} days ago`:`Reminder: ${esc(w.n)}'s visa expires ${d>0?`in ${d} days`:'today'}`}</dd></dl>
 <div class="vw-mb"><div class="vw-mtop"><img src="../assets/img/qaf.png" alt="" width="14" height="32"><span>Qissa Business Services</span></div>
 <p>Hello ${esc(S.owner.n)},</p><p>This is a reminder from «My services» at Qissa: the visa of <b>${esc(w.n)}</b>${w.job?` (${esc(w.job)})`:''} at <b>${esc(S.owner.co)}</b> ${d<0?'expired on':'expires on'} <b>${dn(pd(w.exp))}</b>.</p>
 <p>Approximate renewal cost (${+w.m===6?'6 months':+w.m===12?'1 year':'2 years'}): <b>${renew(w).toLocaleString('en-US')} BD</b>, covering the permit fee and health care under the 2025 decisions.</p>
 <p>Renew before expiry to avoid fines and blocked transactions. If you would like us to handle it, reply to this email or contact us on WhatsApp 38177593.</p>
 <span class="vw-mbtn">View all my workers</span><p class="vw-mfoot">You received this email because you turned on email reminders (${k===60?'2 months before':k===30?'1 month before':'2 weeks before'}${S.rem.also7?', and 1 week before':''}). You can turn them off in «My services».</p></div></div></div>`}
/* ===== التشغيل ===== */
let UNDO=null,tt2;function toast(t,undo){let el=$('.vw-toast');if(!el){el=document.createElement('div');el.className='vw-toast';el.setAttribute('role','status');document.body.appendChild(el)}UNDO=undo;el.innerHTML=`<span>${esc(t)}</span>${undo?'<button type="button" data-undo>Undo</button>':''}`;el.classList.add('on');clearTimeout(tt2);tt2=setTimeout(()=>{el.classList.remove('on');UNDO=null},6000)}
let root;function paint(){const ae=document.activeElement,fk=ae&&(ae.id?'#'+ae.id:ae.name&&ae.type==='radio'?`[name=${ae.name}][value="${ae.value}"]`:null);if(!root||!document.body.contains(root))return;root.querySelector('#vw').innerHTML=S&&S.owner.co&&!S._edit?view():setup();const m=root.querySelector('.vw-modal');if(m){const f=m.querySelector('input:not([type=radio]),button.vw-x');f&&f.focus();syncMode()}else if(fk){root.querySelector(fk)?.focus()}}
function syncMode(){const f=$('#wf');if(!f)return;const many=f.querySelector('[name=mode]:checked')?.value==='many';f.querySelector('[data-one]').hidden=many;f.querySelector('[data-many]').hidden=!many}
window.SVV=r=>{root=r;load();if(!S)S=blank();r.innerHTML=`<a class="sv-back" href="#">${svg('back')} Back to My services</a><div class="sv-th"><span class="sv-ic">${svg('bell')}</span><div><h1>My workers and visas</h1><p>Record your workers and their visa dates once, and we email you before they expire.</p></div><span class="sv-new"><i></i>New</span></div><div id="vw"></div>`;paint()};
document.addEventListener('click',e=>{if(!root||!document.body.contains(root))return;const b=e.target.closest('[data-vw]'),a=b?.dataset.vw;
 if(a==='setup'){e.preventDefault();const n=$('#on').value.trim(),co=$('#oco').value.trim(),cr=normCR($('#ocr').value),em=$('#oe').value.trim(),er=$('#oErr');
  if(cr&&!/^\d{3,7}-[1-9]\d{0,2}$/.test(cr)){er.textContent='Enter the CR number, a dash, then the branch number, e.g. 123456-1';er.hidden=false;return}if(n.length<2||co.length<2){er.textContent='Enter your name and company name';er.hidden=false;return}if(!em){er.textContent='Enter your email to receive reminders';er.hidden=false;return}if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)){er.textContent='That email is not valid';er.hidden=false;return}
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
 const rm=e.target.closest('[data-rm]');if(rm){const i=S.w.findIndex(x=>x.id==rm.dataset.rm),w=S.w[i];S.w.splice(i,1);save();paint();toast(`${w.n} deleted`,()=>{S.w.splice(i,0,w);save();paint()})}
 if(e.target.closest('[data-undo]')){const f=UNDO;UNDO=null;$('.vw-toast')?.classList.remove('on');f&&f()}});
document.addEventListener('change',e=>{if(!root||!document.body.contains(root))return;const t=e.target;
 if(t.id==='rOn'){S.rem.on=t.checked;save();paint()}else if(t.name==='rD'){S.rem.days=+t.value;save();paint()}else if(t.id==='r7'){S.rem.also7=t.checked;save();paint()}else if(t.name==='mode')syncMode()});
document.addEventListener('keydown',e=>{const m=root&&root.querySelector('.vw-modal');if(!m)return;if(e.key==='Escape'){EDIT=null;paint();return}if(e.key==='Tab'){const q=[...m.querySelectorAll('button,input,select')].filter(x=>!x.closest('[hidden]')&&!x.disabled);if(!q.length)return;const a=q[0],z=q[q.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}});
document.addEventListener('submit',e=>{if(e.target.id!=='wf')return;e.preventDefault();const g=i=>$('#'+i).value.trim(),er=$('#wErr'),many=e.target.querySelector('[name=mode]:checked')?.value==='many';
 const exp=g('we'),cnt=parseInt(g('wc').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)))||0;
 if(!many&&g('wn').length<2){er.textContent='Enter the worker name';er.hidden=false;$('#wn').focus();return}
 if(many&&(cnt<1||cnt>200)){er.textContent='Enter a number from 1 to 200';er.hidden=false;return}
 if(!pd(exp)){er.textContent='Choose the visa expiry date';er.hidden=false;$('#we').focus();return}
 const base={job:g('wj'),nat:g('wt'),exp,m:+g('wm')};
 if(EDIT==='new'){if(many){let n0=S.w.reduce((m,w)=>{const x=/^Worker (\d+)$/.exec(w.n);return x?Math.max(m,+x[1]):m},0);for(let i=0;i<cnt;i++)S.w.push({id:Date.now()+i,n:`Worker ${++n0}`,...base})}else S.w.push({id:Date.now(),n:g('wn'),...base})}
 else Object.assign(S.w.find(x=>x.id==EDIT),{n:g('wn'),...base});
 EDIT=null;save();paint()});
})();
