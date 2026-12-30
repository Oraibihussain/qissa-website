/* خدماتي: صفحة خدمات المشتركين (معاينة). كل الحسابات هني، بدون أي اتصال برا. */
(()=>{
'use strict';
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,q=>`&#${q.charCodeAt()};`);
const c=(x,d=3)=>(Math.round(x*10**d)/10**d).toLocaleString('en-US',{maximumFractionDigits:d});
const bd=(x,d)=>`${c(x,d===undefined?(Math.abs(x)>=1000?0:Math.abs(x)>=100?1:3):d)} د.ب`;
const NOW=new Date(),Y0=Math.min(2029,Math.max(2026,NOW.getFullYear()));

/* ===== رسوم الهيئة والرعاية (قرار رئيس مجلس الوزراء 79 لسنة 2025، وقرار وزير الصحة 44 لسنة 2025) ===== */
// p التصريح بالسنة، h الرعاية الصحية بالسنة، a الرسم الشهري لأول 5 عمال، b من السادس
const F={2026:{p:105,h:90,a:7.5,b:12.5},2027:{p:111,h:108,a:10,b:15},2028:{p:118,h:126,a:20,b:20},2029:{p:125,h:144,a:30,b:30}};
const fee=y=>F[Math.min(2029,Math.max(2026,y))];
const monthly=(n,y)=>Math.min(n,5)*fee(y).a+Math.max(n-5,0)*fee(y).b;
const yearCost=(n,y)=>({p:n*fee(y).p,h:n*fee(y).h,m:monthly(n,y)*12});
const total=(n,y)=>{const r=yearCost(n,y);return r.p+r.h+r.m};

/* ===== التأمينات الاجتماعية (قانون 14 لسنة 2022) ===== */
// حصة صاحب العمل في التقاعد للبحريني: 11% عند نفاذ القانون (2022) وتزيد 1% كل سنة لين 17% في 2028 (القانون 14 لسنة 2022، المادة الرابعة)
// الرعاية الصحية للبحريني: 22.5 د.ب بالسنة، فاتورة منفصلة في يناير
const pension=y=>Math.min(17,Math.max(15,15+y-2026)),CAP=4000,BH=22.5;
// الحد الأدنى 350 لمن تحققت شروط تسجيله لأول مرة بعد نفاذ المرسوم بقانون 44 لسنة 2026 (القرار 59 لسنة 2026، الجريدة 3920)
const MINW=350;function sio(b,w,y,long,first){const x=Math.min(CAP,b&&first&&w>0?Math.max(MINW,w):w);
  const boss=b?[['التقاعد',x*pension(y)/100,pension(y)],['إصابات العمل',x*.03,3]]:[['إصابات العمل',x*.03,3],['مكافأة نهاية الخدمة',w*(long?.084:.042),long?8.4:4.2]];
  const him=b?[['التقاعد',x*.07,7],['التأمين ضد التعطل',x*.01,1]]:[['التأمين ضد التعطل',x*.01,1]];
  const sum=l=>l.reduce((s,i)=>s+i[1],0);return{boss,him,bossSum:sum(boss),himSum:sum(him)}}
const fullYear=(b,w,y,six,first)=>{const s=sio(b,w,y,false,first).bossSum*12,f=fee(y);return w*12+s+(b?BH:f.p+f.h+(six?f.b:f.a)*12)};

/* ===== نهاية الخدمة (قانون العمل 36 لسنة 2012) ===== */
const parse=s=>{const [y,m,d]=String(s).split('-').map(Number);return new Date(y,(m||1)-1,d||1)};
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const addM=(d,k)=>{const last=new Date(d.getFullYear(),d.getMonth()+k+1,0).getDate();return new Date(d.getFullYear(),d.getMonth()+k,Math.min(d.getDate(),last))};
const years=(a,b)=>{let m=(b.getFullYear()-a.getFullYear())*12+b.getMonth()-a.getMonth();if(addM(a,m)>b)m--;if(m<0)return 0;const p=addM(a,m),n=addM(a,m+1);return Math.max(0,(m+(b-p)/(n-p))/12)};
const eosM=y=>Math.min(y,3)*.5+Math.max(0,y-3);
const EOS0=new Date(2024,2,1);
// by: من أنهى العقد (0 صاحب العمل، 1 العامل، 2 انتهت المدة أو باتفاق). fixed: عقد محدد المدة وينتهي في ce
// المادة 99: إذا أنهاه صاحب العمل بدون إخطار تدخل مهلة الـ30 يوم في مدة الخدمة، وإذا العامل ترك بدون إخطار فالتعويض عليه هو
// المادة 98: العقد المحدد إذا زاد هو وتجديداته على 5 سنين يصير غير محدد المدة
// المادة 111: يومين عن كل شهر (كسر الشهر شهر كامل)، من شهر إلى 12 شهر. والعقد المحدد: أجر المدة الباقية
function eos({w,h,e,taken,by,fired,noNotice,fixed,ce}){const a=parse(h),z=parse(e);z.setDate(z.getDate()+1);const boss=by===0,worked=years(a,z);let open5=false;if(fixed&&ce){const c5=parse(ce);c5.setDate(c5.getDate()+1);if(years(a,c5)>5+1e-6||parse(ce)<parse(e)){fixed=false;open5=true}}if(boss&&noNotice)z.setDate(z.getDate()+30);const y=years(a,z),day=w/30,l=[],up=x=>Math.ceil(x*12-1e-6);
  const pre=a>=EOS0?0:eosM(years(a,z<EOS0?z:EOS0)),fund=Math.max(0,eosM(y)-pre)*w;
  if(pre)l.push(['مكافأة المدة قبل مارس 2024',pre*w]);
  const left=Math.max(0,y*30-taken);if(left)l.push([`رصيد الإجازات (${QS.count(Math.round(left*10)/10,'day')})`,left*day]);
  if(boss&&noNotice)l.push(['بدل الإخطار (30 يوماً)',w]);
  if(boss&&fired){if(fixed){const c1=parse(ce);c1.setDate(c1.getDate()+1);const from=parse(e);from.setDate(from.getDate()+1);const m=c1>from?up(years(from,c1)):0;if(m)l.push([`تعويض المدة الباقية من العقد (${QS.count(m,'month')})`,m*w])}
    else if(worked*12>3){const d=Math.min(360,Math.max(30,up(y)*2));l.push([`تعويض الإنهاء بدون سبب مشروع (${QS.count(Math.round(d),'day')})`,d*day])}}
  return{y,worked,open5,lines:l,boss:l.reduce((t,i)=>t+i[1],0),fund,owed:by===1&&noNotice?w:0}}

/* ===== السجل التجاري ===== */
// تجديد السجل 50، والأنشطة 100 (دليل الخدمات الحكومي). غرامة التأخير: 10 بالشهر أول سنة، 20 الثانية، 30 الثالثة، وبعدها 500 لكل سنة أو جزء منها، والحد 5000
const crActs=n=>100+Math.max(0,Math.round(n)-3)*100;
const crLate=m=>{const k=(a,r)=>Math.max(0,Math.min(12,m-a))*r;return Math.min(5000,k(0,10)+k(12,20)+k(24,30)+Math.ceil(Math.max(0,m-36)/12)*500)};

/* ===== قائمة الخدمات ===== */
const IC={
 calc:'<rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M8 7h8M8 11h2M12 11h2M16 11h0M8 15h2M12 15h2M8 18h2M12 18h2M16 15v3"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
 plus:'<circle cx="10" cy="8" r="4"/><path d="M2 21c0-4.4 3.6-7 8-7 1.6 0 3 .3 4.2.9M18 14v6M15 17h6"/>',
 scale:'<path d="M12 4v16M5 20h14M4 9l3-5 3 5a3 3 0 0 1-6 0zM14 9l3-5 3 5a3 3 0 0 1-6 0zM7 4h10"/>',
 shield:'<path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
 exit:'<path d="M14 4h5v16h-5M10 8l-4 4 4 4M6 12h10"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 half:'<circle cx="12" cy="12" r="9"/><path d="M12 3v18" /><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" stroke="none" opacity=".25"/>',
 flag:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
 doc:'<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>',
 chart:'<path d="M4 20h16M7 16v-4M11 16V8M15 16v-6M19 16V5"/>',
 bell:'<path d="M6 16V11a6 6 0 1 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
 case:'<rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/>',
 folder:'<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
 people:'<circle cx="9" cy="8" r="3.5"/><circle cx="17" cy="9" r="2.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M16 14c3 0 5.5 2 5.5 5"/>',
 back:'<path d="M4 12h15M13 6l6 6-6 6"/>',arrow:'<path d="M15 6l-6 6 6 6"/>',help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.6M12 17h0"/>',
 share:'<path d="M12 15V3.5M8 7l4-4 4 4M6 11H5v9.5h14V11h-1"/>',
 wa:'<path fill="currentColor" stroke="none" d="M12 2.2A9.7 9.7 0 0 0 3.6 16.8L2.3 21.7l5-1.3A9.7 9.7 0 1 0 12 2.2zm0 17.7a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 19.9zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8 1c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6.5-.1 1.4-.6 1.6-1.1.2-.6.2-1 .1-1.1l-.5-.3z"/>'
};
const ic=k=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
const GROUPS=[
 {t:'عمالي',s:'بيانات العمال وتواريخ تأشيراتهم، محفوظة على هذا الجهاز.',items:['visas']},
 {t:'حاسبات العمال',s:'قبل التوظيف، وكل شهر، وعند انتهاء خدمة العامل.',items:['hire','vs','sio','eos','ot','part']},
 {t:'منشأتي',s:'السجل التجاري ونسبة البحرنة.',items:['quota','cr']}
];
const TOOLS={
 visas:{i:'bell',t:'عمالي وتأشيراتهم',s:'تواريخ تأشيرات عمالك في مكان واحد، ومن اقترب انتهاؤه، وكم يكلّف تجديده.',feat:1},
 forecast:{i:'chart',t:'حاسبة رسوم العمال بالقرارات الجديدة',s:'كم ستدفع لهيئة تنظيم سوق العمل والرعاية الصحية كل سنة حتى 2029، حسب عدد عمالك.',h:'كم ستدفع كل سنة حتى 2029، حسب عدد عمالك.'},
 hire:{i:'plus',t:'كم يكلّفني عامل جديد؟',s:'الرسوم الحكومية والتذكرة والسكن، قبل التوظيف.'},
 vs:{i:'scale',t:'بحريني أو أجنبي؟',s:'تكلفة الوظيفة نفسها للاثنين، والراتب البحريني الذي يعادلها.',h:'تكلفة الوظيفة نفسها للاثنين.'},
 sio:{i:'shield',t:'التأمينات الاجتماعية',s:'حصتك وحصة الموظف كل شهر، بحرينياً كان أو أجنبياً.',h:'حصتك وحصة الموظف كل شهر.'},
 eos:{i:'exit',t:'مستحقات نهاية الخدمة',s:'الإجازات والإخطار والتعويض، وما تدفعه التأمينات عنك.',h:'ما تدفعه أنت، وما تدفعه التأمينات.'},
 ot:{i:'clock',t:'العمل الإضافي',s:'أجر الساعات الإضافية في النهار والليل وأيام الراحة والعطل.',h:'أجر الساعات الإضافية والراحة والعطل.'},
 part:{i:'half',t:'راتب جزء من الشهر',s:'لموظف بدأ العمل أو تركه في منتصف الشهر.'},
 quota:{i:'people',t:'البحرنة: أين أنا؟',s:'نسبتك الحالية، وكم بحرينياً تحتاج قبل استقدام أجنبي.',h:'نسبتك، وكم بحرينياً تحتاج.'},
 cr:{i:'doc',t:'تجديد السجل وغرامة التأخير',s:'رسوم التجديد، وقيمة الغرامة عند التأخير.'},
};
const SOON=[['people','مجتمع قصة','أصحاب الأعمال في البحرين يسألون ويتبادلون الخبرات.']];

/* ===== الصفحة الرئيسية للخدمات ===== */
const card=k=>{const x=TOOLS[k];return`<a class="sv-card${x.feat?' is-feat':''}" href="#${k}"><span class="sv-ic">${ic(x.i)}</span><span class="sv-tx"><b>${x.t}</b><small>${x.s}</small></span><span class="sv-go">${ic('arrow')}</span></a>`};
const firstName=n=>{const w=String(n).trim().split(/\s+/);return /^(ابو|أبو|بو|ام|أم|بن)$/.test(w[0])&&w[1]?w[0]+' '+w[1]:w[0]};
const ownerName=()=>{const p=QS.profile();if(p.full_name)return p.full_name;const k=QS.get('visas:last'),o=k&&(QS.get(k)||{}).owner;return o&&o.n||'ضيفنا الكريم'};
// النص يمشي مع السنة، فما يصير قديم بعد 1 يناير
const RISE={2026:'ترتفع الرسوم من 1 يناير 2027، ثم في 2028 و2029.',2027:'ارتفعت الرسوم من 1 يناير 2027، وترتفع مجدداً في 2028 و2029.',2028:'ارتفعت الرسوم من 1 يناير 2028، وترتفع مجدداً في 2029.',2029:'ارتفعت الرسوم من 1 يناير 2029.'}[Y0];
function hub(){
  const hasW=((QS.get('visas:list')||QS.get(QS.get('visas:last')||'')||{}).w||[]).length>0,grp=g=>`<section class="sv-group"><div class="sv-gh"><h2>${g.t}</h2><p>${g.s}</p></div><div class="sv-grid">${g.items.map(card).join('')}</div></section>`,
  hero=`<a class="sv-hero" href="#forecast">
    <div class="sv-hero__tx"><span class="sv-new"><i></i>جديد</span><h2>حاسبة رسوم العمال<br>بالقرارات الجديدة</h2><p>${RISE} اكتب عدد عمالك، ونبيّن لك كم ستدفع كل سنة حتى 2029، ومن أين جاءت الزيادة.</p><span class="btn btn--yellow">احسب رسوم عمالك ${ic('arrow')}</span></div></a>`;
  return`<section class="sv-hello"><div><p class="sv-eyebrow">خدماتي</p><h1>مرحباً ${esc(ownerName())} 👋</h1><p class="sv-lead">كل حاسبات قصة في مكان واحد، مجاناً. احسب بنفسك، وإن أردت أن ننجزها عنك فتواصل معنا.</p></div></section>
  ${hasW?grp(GROUPS[0]):''}${hero}
  ${GROUPS.filter((g,i)=>!hasW||i).map(grp).join('')}
  <section class="sv-group"><div class="sv-gh"><h2>قريباً</h2><p>نعمل عليها، وستُضاف هنا فور جاهزيتها.</p></div><div class="sv-grid">${SOON.map(([i,t,s])=>`<div class="sv-card is-soon"><span class="sv-ic">${ic(i)}</span><span class="sv-tx"><b>${t}</b><small>${s}</small></span><span class="sv-soon">قريباً</span></div>`).join('')}</div></section>
  <section class="sv-help"><div><h2>تريد أن تنجزها قصة عنك؟</h2><p>من التصاريح إلى السجل والتأمينات، فريقنا ينجز معاملاتك.</p></div><a class="btn btn--yellow" href="https://wa.me/97338177593" target="_blank" rel="noopener">${ic('wa')} كلّمنا واتساب</a></section>`}

/* ===== صفحة الحاسبة ===== */
const UK={'يوم':'day','شهر':'month','ساعة':'hour','موظف':'emp','عامل':'worker'};
const fld=(id,l,v,o={})=>`<div class="sv-f"><label for="${id}">${l}${o.tip?` <button type="button" class="sv-tip" data-tip="${esc(o.tip)}" aria-label="شرح">${ic('help')}</button>`:''}</label>${o.unit?`<div class="sv-unit"><input id="${id}" name="${id}" value="${v}" inputmode="${o.int?'numeric':'decimal'}" ${o.type?`type="${o.type}"`:''}><span${UK[o.unit]?` data-u="${UK[o.unit]}"`:''}>${o.unit}</span></div>`:`<input id="${id}" name="${id}" value="${v}" inputmode="${o.int?'numeric':'decimal'}" ${o.type?`type="${o.type}"`:''}>`}</div>`;
const seg=(name,l,opts,on)=>`<div class="sv-f"><span class="sv-l">${l}</span><div class="sv-seg" role="radiogroup" aria-label="${l}">${opts.map(([v,t])=>`<label><input type="radio" name="${name}" value="${v}" ${String(v)===String(on)?'checked':''}><span>${t}</span></label>`).join('')}</div></div>`;
const yearSel=(on=Math.max(Y0,2027))=>seg('y','سنة الاحتساب',[[2026,'2026'],[2027,'2027'],[2028,'2028'],[2029,'2029']],on);
const step=(id,l,v)=>`<div class="sv-f"><label for="${id}">${l}</label><div class="sv-step"><button type="button" data-st="-1" aria-label="أقل">−</button><input id="${id}" name="${id}" value="${v}" inputmode="numeric"><button type="button" data-st="1" aria-label="أكثر">+</button></div></div>`;
const chk=(name,t)=>`<label class="sv-chk"><input type="checkbox" name="${name}"><span>${t}</span></label>`;
const FIRST='يُسجَّل في التأمينات لأول مرة (بعد 9 أكتوبر 2026)',DISC='تقدير للاسترشاد، وليس استشارة قانونية. المرجع هو الجهة الرسمية. <a href="/terms/">شروط الاستخدام</a>';
const minNote=(w,ft)=>w&&w<MINW?`<p class="sv-say">${ft?`احتسبنا الاشتراك على ${MINW} د.ب، وهو الحد الأدنى لمن يُسجَّل لأول مرة.`:`إذا كان البحريني يُسجَّل في التأمينات لأول مرة بعد 9 أكتوبر 2026، فاختر ذلك أعلاه، لأن الحد الأدنى لأجر الاشتراك ${MINW} د.ب.`} (المرسوم بقانون 44 لسنة 2026، وقرار رئيس مجلس الوزراء 59 لسنة 2026)</p>`:'';
const FORMS={
 forecast:()=>`${step('n','كم عاملاً أجنبياً لديك؟',10)}<p class="sv-note">العمال الأجانب بتصاريح تجارية لمدة سنة. لا نطلب أسماء ولا رواتب.</p>`,
 hire:()=>`${yearSel()}${seg('ab','من أين ستستقدم العامل؟',[[1,'من خارج البحرين'],[0,'من داخل البحرين']],1)}${seg('six','ما ترتيب هذا العامل لديك؟',[[0,'من أول 5'],[1,'السادس فما فوق']],0)}${fld('w','الراتب الشهري',180,{unit:'د.ب'})}<div class="sv-2" data-only="ab=1">${fld('tk','التذكرة',90,{unit:'د.ب',tip:'سعر تقريبي. اكتب السعر المتوفر لديك.'})}${fld('md','الفحص الطبي والبصمة',40,{unit:'د.ب',tip:'رسوم المراكز الطبية تختلف. اكتب المبلغ الذي يحدده المركز.'})}</div><div class="sv-2">${fld('hs','السكن والنقل شهرياً',60,{unit:'د.ب'})}${fld('ag','مكتب الاستقدام',0,{unit:'د.ب'})}</div>`,
 vs:()=>`${yearSel()}<p class="sv-sub">الموظف الأجنبي</p><div class="sv-2">${fld('fw','الراتب الشهري',250,{unit:'د.ب'})}${fld('fx','سكن ونقل شهرياً',60,{unit:'د.ب'})}</div>${fld('ft','تذكرة وتوظيف سنوياً',150,{unit:'د.ب'})}<p class="sv-sub">الموظف البحريني</p>${fld('bw','الراتب الشهري',450,{unit:'د.ب'})}${chk('first',FIRST)}`,
 sio:()=>`${yearSel()}${seg('b','الموظف',[[1,'بحريني'],[0,'أجنبي']],1)}${fld('w','الأجر الشهري',650,{unit:'د.ب',tip:'الأجر الذي تشترك عنه في التأمينات. الحد الأعلى للبحريني 4000 د.ب.'})}<div data-only="b1">${chk('first',FIRST)}</div><div data-only="b0">${chk('long','خدمته أكثر من 3 سنوات')}</div>`,
 eos:()=>`${fld('w','آخر راتب أساسي (مع العلاوة الاجتماعية)',300,{unit:'د.ب',tip:'القانون يحسب المستحقات على الراتب الأساسي مع العلاوة الاجتماعية إن وجدت، لا على السكن والنقل.'})}<div class="sv-2">${fld('h','أول يوم عمل','2021-06-01',{type:'date'})}${fld('e','آخر يوم عمل',iso(NOW),{type:'date'})}</div>${fld('taken','أيام الإجازة التي أخذها طوال خدمته',150,{int:1,unit:'يوم',tip:'يستحق العامل إجازة 30 يوماً في السنة، وما لم يأخذه يُصرف له نقداً عند نهاية الخدمة.'})}${seg('ct','نوع العقد',[[0,'غير محدد المدة'],[1,'محدد المدة']],0)}${seg('by','كيف انتهت الخدمة؟',[[0,'أنهاها صاحب العمل'],[1,'ترك العامل العمل'],[2,'انتهت المدة أو باتفاق']],0)}<div data-only="by=0">${chk('fired','بدون سبب مشروع')}<div data-only="fired=true"><div data-only="ct=1">${fld('ce','متى كان سينتهي العقد؟',iso(addM(NOW,6)),{type:'date'})}</div></div>${chk('noNotice','بدون فترة إخطار (30 يوماً)')}</div><div data-only="by=1">${chk('noNoticeW','ترك العمل بدون إخطار (30 يوماً)')}</div>`,
 ot:()=>`${fld('w','الراتب الشهري',300,{unit:'د.ب'})}${fld('hpd','ساعات الدوام اليومية',8,{int:1,unit:'ساعة'})}<div class="sv-2">${fld('hd','ساعات إضافية في النهار',10,{int:1,unit:'ساعة'})}${fld('hn','ساعات إضافية في الليل',4,{int:1,unit:'ساعة'})}</div>${fld('hr','ساعات في يوم الراحة أو عطلة رسمية',0,{int:1,unit:'ساعة'})}`,
 part:()=>`${fld('w','الراتب الشهري',400,{unit:'د.ب'})}${chk('full','عمل الشهر كاملاً')}<div data-only="full=false">${fld('d','الأيام التي عملها في الشهر',12,{int:1,unit:'يوم'})}</div>${chk('last','هذا آخر شهر له (سيترك العمل)')}<div data-only="last=true">${fld('lv','أيام الإجازة التي لم يأخذها',0,{int:1,unit:'يوم',tip:'يستحق العامل إجازة 30 يوماً في السنة، والأيام التي لم يأخذها تُصرف له نقداً مع آخر راتب.'})}${chk('noNotice','لم تُخطره قبلها بـ30 يوماً')}</div>`,
 quota:()=>`${fld('B','عدد الموظفين البحرينيين',3,{int:1,unit:'موظف'})}${fld('E','عدد العمال الأجانب',12,{int:1,unit:'عامل'})}${fld('r','النسبة المطلوبة لنشاطك',25,{int:1,unit:'٪',tip:'تحدد هيئة تنظيم سوق العمل النسبة لكل نشاط. إن لم تكن تعرفها، نتحقق منها لك.'})}`,
 cr:()=>`${step('acts','كم نشاطاً في سجلك؟',3).replace('name="acts"','name="acts" data-min="1"')}<p class="sv-note">أول 3 أنشطة برسم واحد، ولكل نشاط بعدها رسم.</p>${fld('late','كم شهراً تأخرت عن التجديد؟',0,{int:1,unit:'شهر',tip:'جزء من الشهر يُحسب شهراً كاملاً. إذا لم يكن السجل متأخراً، اتركها صفراً.'})}${chk('sus','سجلي موقوف لأنني لم أجدده')}`,
};
const SRC={
 forecast:'قرار رئيس مجلس الوزراء رقم (79) لسنة 2025 (رسوم التصريح والرسم الشهري)، وقرار وزير الصحة رقم (44) لسنة 2025 (الرعاية الصحية)، الجريدة الرسمية العدد 3853.',
 hire:'رسوم التصريح والرعاية والرسم الشهري من القرارين 79 و44 لسنة 2025. الرسم الإداري 5 د.ب من قرار هيئة تنظيم سوق العمل رقم (1) لسنة 2017 (المادة الأولى)، وإعلان الشاغر 30 د.ب لكل طلب من صفحة أسئلة الاستقدام في موقع الهيئة. التأمينات من قانون 14 لسنة 2022. والباقي من الأرقام التي كتبتها.',
 vs:'رسوم العامل الأجنبي من القرارين 79 و44 لسنة 2025. التأمينات من قانون 14 لسنة 2022. لم نحتسب دعم تمكين لأنه يختلف حسب الموافقة.',
 sio:'قانون التأمين الاجتماعي (14 لسنة 2022، المادتان 4 و33): حصة التقاعد على صاحب العمل 15٪ في 2026 و16٪ في 2027 و17٪ من 2028. الرعاية الصحية للبحريني 22.5 د.ب بالسنة من قرار وزير الصحة رقم (29) لسنة 2014، وهناك مقترح نيابي لإلغائها (ديسمبر 2026). ونظام مكافأة نهاية الخدمة للأجانب عن طريق التأمينات من 1 مارس 2024. ومن 1 يناير 2027 يُحتسب الاشتراك على الأجر الفعلي كل شهر (قرار 41 لسنة 2026). والحد الأدنى 350 د.ب لمن يُسجَّل لأول مرة من المرسوم بقانون 44 لسنة 2026 وقرار رئيس مجلس الوزراء 59 لسنة 2026 (الجريدة الرسمية 3909 و3920).',
 eos:'قانون العمل في القطاع الأهلي (36 لسنة 2012)، المواد 47 و59 و98 و99 و110 و111 و116، ونظام مكافأة نهاية الخدمة للأجانب عن طريق التأمينات من 1 مارس 2024.',
 ot:'قانون العمل في القطاع الأهلي (36 لسنة 2012): النهار زيادة 25٪، والليل 50٪، والراحة والعطل 150٪. أجر الساعة = الراتب ÷ 30 ÷ ساعات الدوام.',
 part:'يُحتسب على أساس 30 يوماً في الشهر. وبعض العقود تحتسب بأيام الشهر الفعلية. الإجازة والإخطار من قانون العمل في القطاع الأهلي (36 لسنة 2012).',
 quota:'تُحتسب النسبة بعدد الموظفين. لبعض الأنشطة طريقة حساب أخرى لدى هيئة تنظيم سوق العمل.',
 cr:'دليل الخدمات الحكومي: تجديد السجل 50 د.ب، وإعادة القيد 50 د.ب، ورسم الأنشطة 100 د.ب لأول 3 وكل نشاط بعدها 100 د.ب. غرامة التأخير حسب القرار رقم (129) لسنة 2016، المعدل بالقرار رقم (63) لسنة 2024، بشأن الغرامة المالية عن التأخير في تجديد القيد في السجل التجاري.',
};
// درجة الثقة: ok مأخوذ من القرار مباشرة، chk يحتاج تأكيد لحالتك
const CONF={forecast:'ok',hire:'chk',vs:'chk',sio:'chk',eos:'chk',ot:'chk',part:'chk',quota:'chk',cr:'chk',be:'ok'};
const num=x=>String(x).replace(/[٠-٩]/g,d=>d.charCodeAt(0)-0x660).replace(/[۰-۹]/g,d=>d.charCodeAt(0)-0x6F0).replace(/٫/g,'.').replace(/[,٬\s]/g,'');
const val=(f,n)=>{const e=f.elements[n];if(!e)return 0;if(e instanceof RadioNodeList)return +e.value;if(e.type==='checkbox')return e.checked;const v=parseFloat(num(e.value));return isFinite(v)&&v>0?v:0};
const lines=l=>`<div class="sv-lines">${l.map(([a,b,cls])=>`<div class="${cls||''}"><span>${a}</span><b>${typeof b==='number'?bd(b):b}</b></div>`).join('')}</div>`;
const how=l=>`<details class="sv-how"><summary>${ic('help')} كيف حسبناها؟</summary>${lines(l)}</details>`;
const CALC={
 forecast(f){const n=Math.round(val(f,'n')),yrs=[2026,2027,2028,2029],rows=yrs.map(y=>({y,...yearCost(n,y)})),Y=Math.max(2027,Y0),iy=Y-2026;rows.forEach(r=>r.t=r.p+r.h+r.m);
  if(!n)return`<p class="sv-empty">اكتب عدد عمالك الأجانب، ونحسبها لك.</p>`;
  const mx=rows[3].t||1,nx=rows[iy].t-rows[iy-1].t,d=rows[3].t-rows[0].t,dm=rows[3].m-rows[0].m,dh=rows[3].h-rows[0].h,dp=rows[3].p-rows[0].p,pct=x=>d>0?Math.round(x/d*100)+'٪':'—';
  return`<div class="sv-rh"><span>رسوم ${QS.count(n,'worker',1)} في ${Y}</span><span class="sv-badge">تقدير سنوي</span></div>
  <p class="sv-big">${bd(rows[iy].t,0)}</p><p class="sv-say">زيادة <b>${bd(nx,0)}</b> عن ${Y-1}، أي نحو <b>${bd(nx/12,1)}</b> إضافية كل شهر.</p>
  <div class="sv-lg"><span><i class="p"></i>التصاريح</span><span><i class="h"></i>الرعاية الصحية</span><span><i class="m"></i>الرسم الشهري</span></div>
  <div class="sv-bars">${rows.map(r=>`<div class="sv-bar ${r.y===Y?'on':''}"><span>${r.y}</span><span class="sv-tr">${[['p',r.p],['h',r.h],['m',r.m]].map(([k,v])=>`<i class="${k}" style="width:${v/mx*100}%"></i>`).join('')}</span><b>${c(r.t,0)}</b></div>`).join('')}</div>
  <p class="sv-say">وحتى 2029: <b>زيادة ${bd(d,0)}</b> سنوياً مقارنة بـ2026.</p>
  <div class="sv-box"><b>من أين جاءت الزيادة حتى 2029؟</b>${lines([[`الرسم الشهري (${pct(dm)})`,bd(dm,0)],[`الرعاية الصحية (${pct(dh)})`,bd(dh,0)],[`التصاريح (${pct(dp)})`,bd(dp,0)]])}<p>أغلب الزيادة من الرسم الشهري، لا من سعر التصريح.</p></div>
  <div class="sv-box"><b>كم تخصص كل شهر لهذه الرسوم؟</b>${lines(rows.map(r=>[String(r.y),bd(r.t/12,1)]))}<p>في المتوسط. ما تدفعه فعلياً يختلف حسب مواعيد تجديد كل عامل.</p></div>
  
  ${how(rows.map(r=>[`${r.y}`,`تصاريح ${c(r.p,0)} + رعاية ${c(r.h,0)} + شهري ${c(r.m,0)}`]).concat([['ملاحظة','الرسم الشهري لأول 5 عمال أقل حتى 2027، ويتساوى الجميع من 2028']]))}`},
 hire(f){if(!String(f.elements.w.value).trim())return`<p class="sv-empty">اكتب راتب العامل الشهري.</p>`;const y=val(f,'y'),six=val(f,'six')===1,ab=val(f,'ab')===1,F0=fee(y),w=val(f,'w'),gov=F0.p+F0.h+5+(ab?30:0),once=(ab?val(f,'tk')+val(f,'md'):0)+val(f,'ag'),s=sio(0,w,y,false).bossSum,mon=w+val(f,'hs')+(six?F0.b:F0.a)+s;
  return`<div class="sv-rh"><span>تكلفته في السنة الأولى</span></div><p class="sv-big">${bd(gov+once+mon*12,0)}</p><p class="sv-say">منها <b>${bd(gov+once,0)}</b> قبل أن يبدأ العمل، وبعدها تقريباً <b>${bd(mon,1)}</b> كل شهر.</p>
  <div class="sv-box"><b>قبل أن يبدأ</b>${lines([['تصريح سنة',F0.p],['الرسم الإداري لإصدار التصريح',5],...(ab?[['إعلان الشاغر للاستقدام من الخارج',30]]:[]),['الرعاية الصحية',F0.h],['التذكرة والفحص والمكتب',once]])}</div>
  <div class="sv-box"><b>كل شهر</b>${lines([['الراتب',w],['السكن والنقل',val(f,'hs')],['رسم الهيئة الشهري',six?F0.b:F0.a],['التأمينات (إصابات العمل ومكافأة نهاية الخدمة)',s]])}</div>`},
 vs(f){const y=val(f,'y'),fw=val(f,'fw'),ex=val(f,'fx')*12+val(f,'ft'),A=fullYear(0,fw,y,false)+ex,ft=val(f,'first'),B=fullYear(1,val(f,'bw'),y,false,ft);
  let lo=0,hi=8000;for(let i=0;i<50;i++){const m=(lo+hi)/2;fullYear(1,m,y,false,ft)<A?lo=m:hi=m}
  return`<div class="sv-rh"><span>التكلفة على المنشأة سنوياً (${y})</span></div><div class="sv-vs"><div><small>أجنبي</small><b>${bd(A,0)}</b></div><div><small>بحريني</small><b>${bd(B,0)}</b></div></div>
  <p class="sv-say" data-jl="${A>B?'البحريني أوفر بـ':A<B?'الأجنبي أوفر بـ':'التكلفة نفسها تقريباً'}" data-jv="${A===B?'':bd(Math.abs(A-B),0)+' سنوياً'}">${A>B?`البحريني أوفر لك بـ<b>${bd(A-B,0)}</b> سنوياً.`:A<B?`الأجنبي أوفر بـ<b>${bd(B-A,0)}</b> سنوياً، قبل أي دعم من تمكين.`:'التكلفة نفسها تقريباً.'}</p>
  ${minNote(Math.min(val(f,'bw'),lo),ft)}<p class="sv-say sv-muted">نفترض أن العامل الأجنبي من أول 5 عمال لديك. من السادس يرتفع الرسم الشهري حتى 2027.</p>
  <div class="sv-box"><b>الراتب البحريني الذي يكلّفك مثل الأجنبي</b><p class="sv-mid">${bd(lo,0)} <small>شهرياً</small></p><p>أي حتى هذا الراتب، لا يكلّفك توظيف البحريني أكثر، ويرفع نسبة البحرنة لديك.</p></div>
  ${how([['أجنبي: الراتب السنوي',fw*12],['أجنبي: التأمينات',sio(0,fw,y,false).bossSum*12],['أجنبي: تصريح ورعاية ورسم شهري',fee(y).p+fee(y).h+fee(y).a*12],['أجنبي: سكن ونقل وتذكرة',ex],['بحريني: الراتب السنوي',val(f,'bw')*12],['بحريني: التأمينات',sio(1,val(f,'bw'),y,false,ft).bossSum*12]])}`},
 sio(f){const y=val(f,'y'),b=val(f,'b')===1,w=val(f,'w'),ft=val(f,'first'),r=sio(b,w,y,val(f,'long'),ft),tot=r.bossSum+r.himSum,p=pension(y);
  return`<div class="sv-rh"><span>الاشتراكات الشهرية للتأمينات</span><span class="sv-badge">${y}</span></div><p class="sv-big">${bd(tot,3)}</p><p class="sv-say">تدفعها المنشأة كاملة للتأمينات الاجتماعية (SIO) كل شهر.</p><p class="sv-say sv-muted">تُستقطع حصة المؤمن عليه من راتبه الشهري، وتدفعها أنت مع حصتك للتأمينات. أي أنها لا تُدفع من مالك، لكن يجب خصمها من الراتب قبل تحويله.</p>
  <div class="sv-split"><div><small>حصة صاحب العمل</small><b>${bd(r.bossSum,3)}</b><span>عليك أنت</span></div><div><small>حصة المؤمن عليه</small><b>${bd(r.himSum,3)}</b><span>تُخصم من راتبه</span></div></div>
  <div class="sv-box"><b>حصة صاحب العمل</b>${lines(r.boss.map(l=>[`${l[0]} ${l[2]}٪`,bd(l[1],3)]))}</div><div class="sv-box"><b>حصة المؤمن عليه (تُستقطع من راتبه الشهري)</b>${lines(r.him.map(l=>[`${l[0]} ${l[2]}٪`,bd(l[1],3)]))}</div>
  ${b?`<div class="sv-box sv-warn"><b>الرعاية الصحية: بند مستقل</b>${lines([['سنوياً',bd(BH,3)],['ما يعادله شهرياً',bd(BH/12,3)]])}<p>ليست ضمن الاشتراكات الشهرية، بل تصلك في فاتورة منفصلة تصدر في يناير بالرسوم السنوية، وتُحتسب الفروقات عند إضافة موظف أو استبعاده خلال السنة.</p></div>`:`<p class="sv-say sv-muted">تُدفع الرعاية الصحية للعامل الأجنبي لهيئة تنظيم سوق العمل مع التصريح، لا للتأمينات.</p>`}
  ${b?minNote(w,ft):''}${b&&w>CAP?`<p class="sv-say">الأجر أعلى من 4000، لذا يُحتسب الاشتراك على 4000 فقط.</p>`:''}${b?`<p class="sv-say">${p<17?`حصة التقاعد على صاحب العمل ${p}٪ في ${y}، وتصل إلى 17٪ في 2028.`:`حصة التقاعد على صاحب العمل 17٪ في ${y}، وهي أعلى نسبة في القانون من 2028.`}</p>`:''}`},
 eos(f){const h=f.elements.h.value,e=f.elements.e.value;if(!h||!e)return`<p class="sv-empty">اكتب أول وآخر يوم عمل.</p>`;if(parse(e)<parse(h))return`<p class="sv-empty">يجب أن يكون آخر يوم عمل بعد أول يوم.</p>`;
  const r=eos({w:val(f,'w'),h,e,taken:val(f,'taken'),by:val(f,'by'),fixed:val(f,'ct')===1,ce:f.elements.ce.value,fired:val(f,'fired'),noNotice:val(f,'by')===1?val(f,'noNoticeW'):val(f,'noNotice')});
  return`<div class="sv-rh"><span>ما تدفعه أنت للعامل</span></div><p class="sv-big">${bd(r.boss,1)}</p><p class="sv-say">مدة خدمته: ${QS.count(Math.round(r.worked*10)/10,'year')}.${r.fund?` ومكافأة المدة من مارس 2024 (تقريباً <b>${bd(r.fund,1)}</b>) تصرفها له التأمينات من الاشتراكات التي دفعتها، لا أنت.`:''}</p>
  ${r.lines.length?`<div class="sv-box"><b>التفصيل</b>${lines(r.lines)}</div>`:`<p class="sv-say">لا تترتب عليك مبالغ مباشرة غير آخر راتب.</p>`}${r.owed?`<div class="sv-box"><b>يستحق لك على العامل</b>${lines([['بدل الإخطار (30 يوماً)',r.owed]])}<p>لأنه ترك العمل بدون إخطار (المادة 99). لم نخصمه من المبلغ أعلاه.</p></div>`:''}<p class="sv-say sv-muted">هذا للعامل الأجنبي. أما البحريني فمكافأته ضمن نظام التقاعد.</p>${r.open5?`<p class="sv-say">مدة العقد مع تجديداته تزيد على 5 سنوات، أو استمر العمل بعد انتهائه بدون تجديد، فيعامله القانون كعقد غير محدد المدة (المادة 98)، وعلى ذلك حسبنا.</p>`:''}${val(f,'by')===0&&val(f,'fired')?`<p class="sv-say sv-muted">إذا اعتبرت المحكمة الفصل تعسفياً، فقد يزيد التعويض بمقدار النصف. وقد يختلف التعويض إذا أُغلقت المنشأة أو قُلّص نشاطها (المادتان 110 و111).${val(f,'ct')===1&&!r.open5?' وإذا اتفق الطرفان في العقد المحدد على تعويض أقل فيُعمل به، على ألا يقل عن أجر 3 أشهر أو أجر المدة الباقية، أيهما أقل (المادة 111).':''}</p>`:''}`},
 ot(f){if(!val(f,'hpd'))return`<p class="sv-empty">اكتب ساعات الدوام العادية باليوم.</p>`;const w=val(f,'w'),hr=w/30/Math.max(1,val(f,'hpd')),d=val(f,'hd')*hr*1.25,n=val(f,'hn')*hr*1.5,r=val(f,'hr')*hr*2.5;
  return`<div class="sv-rh"><span>أجر الساعات الإضافية</span></div><p class="sv-big">${bd(d+n+r,3)}</p><p class="sv-say">أجر الساعة العادية <b>${bd(hr,3)}</b>.</p><div class="sv-box"><b>التفصيل</b>${lines([['في النهار: الساعة وزيادة 25٪',bd(d,3)],['في الليل: الساعة وزيادة 50٪',bd(n,3)],['الراحة والعطل: الساعة وزيادة 150٪',bd(r,3)]])}</div>${r?`<p class="sv-say">إذا كان راتبه الشهري يشمل أجر يوم الراحة أو العطلة، فقد يكون المستحق الإضافي عن هذه الساعات <b>${bd(r*.6,3)}</b> بدل ${bd(r,3)}. تأكد من حالتك.</p>`:''}<p class="sv-say sv-muted">هذا الحد الأدنى في القانون. إذا نص العقد على نسبة أعلى، فتُطبق نسبة العقد.</p>`},
 part(f){const w=val(f,'w'),d=Math.min(31,val(f,'d')),day=w/30,full=val(f,'full'),pay=full?w:Math.min(w,day*d),last=val(f,'last'),lv=last?val(f,'lv')*day:0,nt=last&&val(f,'noNotice')?w:0,tot=pay+lv+nt;
  return`<div class="sv-rh"><span>${last?'آخر راتب مع المستحقات':'راتب الأيام'}</span></div><p class="sv-big">${bd(tot,3)}</p><div class="sv-box">${lines([['أجر اليوم (الراتب ÷ 30)',bd(day,3)],[full?'راتب الشهر كاملاً':`راتب ${QS.count(d,'day',1)}`,bd(pay,3)],...(last?[[`بدل الإجازة التي لم يأخذها (${QS.count(Math.round(val(f,'lv')),'day')})`,bd(lv,3)],...(nt?[['بدل الإخطار (30 يوماً)',bd(nt,3)]]:[])]:[])])}</div>
  ${last?`<p class="sv-say">وهناك مستحقات أخرى حسب مدة خدمته، مثل مكافأة نهاية الخدمة وتعويض الإنهاء.</p><a class="sv-next" href="#eos">احسب كل مستحقات نهاية الخدمة ${ic('arrow')}</a>`:`<p class="sv-say sv-muted">إذا كان هذا آخر شهر له، فاختر «هذا آخر شهر له» لنحتسب معه الإجازات.</p>`}`},
 quota(f){const B=Math.round(val(f,'B')),E=Math.round(val(f,'E')),r=Math.min(100,val(f,'r')),n=B+E,now=n?B/n*100:0,q=r/100;
  const need=q>=1?(E?Infinity:0):Math.max(0,Math.ceil((q*n-B)/(1-q)-1e-9)),room=q>0?Math.max(0,Math.floor(B*(1-q)/q+1e-9)-E):Infinity;
  return`<div class="sv-rh"><span>نسبتك الحالية</span></div><p class="sv-big">${c(now,1)}٪ <small>والمطلوب ${c(r,0)}٪</small></p><div class="sv-meter"><i style="width:${Math.min(100,now)}%" class="${now>=r?'ok':''}"></i><em style="inset-inline-start:${r}%"></em></div>
  <div class="sv-split"><div><small>كم بحرينياً أحتاج أن أوظف؟</small><b>${!n?'—':need===Infinity?'غير ممكن':need}</b><span>${!n?'اكتب عدد موظفيك':need===Infinity?'النسبة 100٪ لا تسمح بأي أجنبي':need?'لتصل إلى النسبة':'وصلت إلى النسبة'}</span></div><div><small>كل بحريني توظّفه</small><b>${q>0&&q<1?c((1-q)/q,1):'—'}</b><span>عدد الأجانب المسموح بهم</span></div></div><p class="sv-say">${!n?'اكتب عدد موظفيك.':need===Infinity?'النسبة المطلوبة 100٪، أي لا يمكن أن يكون لديك عمال أجانب.':need?`تحتاج <b>${QS.count(need,'bah')}</b> لتصل إلى النسبة.`:room===Infinity?'لا توجد نسبة مطلوبة لنشاطك.':room===0?'أنت ضمن النسبة، ولا يمكنك إضافة عامل أجنبي الآن بدون توظيف بحريني.':`أنت فوق النسبة، ويمكنك إضافة حتى <b>${QS.count(room,'frn',1)}</b> مع البقاء فوقها.`}</p>`},
 cr(f){const m=Math.ceil(val(f,'late')),l=crLate(m),n=Math.max(1,Math.round(val(f,'acts'))),ac=crActs(n),sus=val(f,'sus'),rv=sus?50:0,t=50+ac+l+rv;
  return`<div class="sv-rh"><span>${m?'التجديد مع الغرامة':sus?'التجديد مع إعادة القيد':'رسوم التجديد'}</span></div><p class="sv-big">${bd(t,0)}</p><div class="sv-box">${lines([['تجديد السجل',50],[`رسم الأنشطة (${QS.count(n,'act')})`,ac],...(rv?[['إحياء السجل الموقوف (إعادة القيد)',rv]]:[]),...(m?[[`غرامة التأخير: ${QS.count(m,'month')}`,l,'hl']]:[])])}</div>
  ${m?`<div class="sv-box"><b>كيف احتُسبت الغرامة؟</b>${lines([['السنة الأولى: 10 د.ب شهرياً',Math.min(12,m)*10],...(m>12?[['السنة الثانية: 20 د.ب شهرياً',Math.min(12,m-12)*20]]:[]),...(m>24?[['السنة الثالثة: 30 د.ب شهرياً',Math.min(12,m-24)*30]]:[]),...(m>36?[['بعد 3 سنوات: 500 د.ب لكل سنة أو جزء منها',Math.ceil((m-36)/12)*500]]:[]),...(m>36&&720+Math.ceil((m-36)/12)*500>5000?[['الحد الأعلى للغرامة 5,000 د.ب، فيُخصم',-(720+Math.ceil((m-36)/12)*500-5000)]]:[])])}${l>=5000?'<p>وصلت للحد الأعلى 5,000 د.ب.</p>':''}</div>`:''}
  <p class="sv-say sv-muted">لبعض الأنشطة رسوم أو موافقات إضافية من جهات أخرى.</p>`},
};


/* اسم المنشأة ورقم السجل مع النتيجة وفي PDF: من ملف المشترك، وإلا يكتبها بنفسه */
const WHO='who';
const enD=x=>String(x||'').replace(/[\u0660-\u0669]/g,d=>d.charCodeAt(0)-0x660).replace(/[\u06F0-\u06F9]/g,d=>d.charCodeAt(0)-0x6F0);
function who(){const m=QS.profile(),k=QS.get('visas:last'),v=k&&(QS.get(k)||{}).owner||{},w=QS.get(WHO)||{};return{co:m.company_name||w.co||v.co||'',cr:m.cr_number||w.cr||v.cr||'',fixed:!!m.company_name}}
function whoHtml(){const o=who();if(o.fixed)return`<div class="sv-who"><b>${esc(o.co)}</b>${o.cr?`<span class="sv-who-cr">سجل رقم: <span dir="ltr">${esc(o.cr)}</span></span>`:''}</div>`;
 return`<div class="sv-who sv-who--ask"><p>اكتب اسم منشأتك ورقم السجل ليظهرا مع النتيجة وفي PDF.</p><div><input id="whoCo" value="${esc(o.co)}" placeholder="اسم المنشأة" autocomplete="organization"><input id="whoCr" value="${esc(o.cr)}" dir="ltr" inputmode="numeric" placeholder="رقم السجل"></div></div>`}
function whoPrint(){const o=who();return o.co?'<b>'+esc(o.co)+'</b>'+(o.cr?'&nbsp;&nbsp; سجل رقم: <span dir="ltr">'+esc(o.cr)+'</span>':''):''}
document.addEventListener('focusout',e=>{if(e.target.id!=='whoCr'||!e.target.value.trim())return;const t=enD(e.target.value).trim().replace(/[\s\/\\._\u2010-\u2015\u2212]+/g,'-').replace(/[^\d-]/g,'').replace(/-+/g,'-').replace(/^-|-$/g,''),m=t.match(/^(\d+)-(\d+)$/);e.target.value=m?m[1]+'-'+parseInt(m[2],10):t;e.target.dispatchEvent(new Event('input',{bubbles:true}))});
document.addEventListener('input',e=>{if(e.target.id!=='whoCo'&&e.target.id!=='whoCr')return;if(e.target.id==='whoCr'){const v=enD(e.target.value);if(v!==e.target.value)e.target.value=v}QS.set(WHO,{co:document.getElementById('whoCo').value.trim(),cr:document.getElementById('whoCr').value.trim()});const h=document.querySelector('[data-who-print]');if(h)h.innerHTML=whoPrint()});
/* ===== التنقل ===== */
window.SVfirst=firstName;
function syncName(){const n=document.querySelector('.signin.is-in span');if(n)n.textContent=firstName(ownerName())}
let LASTK='';function render(){syncName();const k0=location.hash.slice(1),k=k0==='main'?LASTK:k0,x=Object.prototype.hasOwnProperty.call(TOOLS,k)?TOOLS[k]:null,root=$('#sv');
  if(k0==='main'&&root.children.length){const m=$('#main');if(m){m.tabIndex=-1;m.focus()}history.replaceState(null,'',location.pathname+(LASTK?'#'+LASTK:''));return}LASTK=k;
  if(k==='visas'&&!window.SVV){root.innerHTML='<div class="sv-load"></div>';svFail();return}
  if(k==='visas'&&window.SVV){document.title='عمالي وتأشيراتهم | خدماتي';window.SVV(root);scrollTo({top:0});return}
  if(!x){root.innerHTML=hub();document.title='خدماتي | قصة لخدمات الأعمال';return}
  document.title=`${x.t} | خدماتي`;
  root.innerHTML=`<a class="sv-back" href="#">${ic('back')} رجوع إلى خدماتي</a><div class="sv-th"><span class="sv-ic">${ic(x.i)}</span><div><h1>${x.t}${k==='forecast'?'<span class="sv-new"><i></i>جديد</span>':''}</h1><p>${x.h||x.s}</p><button type="button" class="sv-guide" data-guide>${ic('help')} دليل الاستخدام</button></div></div>
  <div class="sv-calc"><form class="sv-form" data-tool="${k}" novalidate>${FORMS[k]()}</form><div class="sv-res">${whoHtml()}<div id="out"></div><div class="sv-src"><span class="sv-conf ${CONF[k]}">${CONF[k]==='ok'?'من القرار مباشرة':'تقدير، ونتحقق لك من حالتك'}</span><p>${SRC[k]}</p><p class="sv-disc">${DISC}</p></div>
  <a class="btn btn--yellow sv-wa" href="https://wa.me/97338177593?text=${encodeURIComponent('مرحباً، استخدمت «'+x.t+'» في موقع قصة ولدي سؤال.')}" target="_blank" rel="noopener">${ic('wa')} كلّمنا واتساب</a><p class="sv-wa-note">تُفتح رسالة واتساب فيها أرقامك والنتيجة، ويمكنك تعديلها قبل إرسالها.</p><div class="sv-acts"><button type="button" class="sv-act" data-pdf>${ic('doc')} احفظها بصيغة PDF</button><button type="button" class="sv-act" data-share>${ic('share')} مشاركة</button></div></div></div><div class="sv-print"><img src="/assets/img/qissa-logo-s.png" alt=""><div><small class="sv-print-co" data-who-print>${whoPrint()}</small><b>قصة لخدمات الأعمال</b><small>${x.t} · ${new Date().toLocaleDateString('ar-BH-u-nu-latn',{day:'numeric',month:'long',year:'numeric'})} · واتساب: 38177593 · qissabusiness.com</small></div></div><a class="sv-back sv-back--end" href="#">${ic('back')} رجوع إلى خدماتي</a>`;
  const F=root.querySelector('[data-tool]');const T=iso(NOW);F.querySelectorAll('input:not([type=radio]):not([type=checkbox])').forEach(i=>{if(i.value===''||i.value===T)return;i.dataset.eg=i.value;i.value=''});F.insertAdjacentHTML('afterbegin','<p class="sv-eg-ask">اكتب أرقامك لتظهر لك النتيجة. <button type="button" data-eg-fill>لا تعرف ماذا تكتب؟ اعرض مثالاً</button></p>');if(loadIn(F))root.querySelector('.sv-form').insertAdjacentHTML('afterbegin','<p class="sv-mem">استرجعنا لك آخر أرقام كتبتها. <button type="button" data-reset-in>ابدأ من جديد</button></p>');
  run();scrollTo({top:0});addJump()}
function addJump(){document.querySelectorAll('.sv-jump').forEach(x=>x.remove());const a=document.createElement('a');a.className='sv-jump';a.href='#out';a.setAttribute('aria-label','انتقل إلى النتيجة');a.innerHTML='<span class="sv-jl"></span><b class="sv-jv"></b><i aria-hidden="true">↓</i>';a.addEventListener('click',e=>{e.preventDefault();document.querySelector('.sv-res')?.scrollIntoView({behavior:'smooth',block:'start'})});document.body.appendChild(a);
  let inView=false,typing=false;const upd=()=>a.classList.toggle('off',inView||typing);const io=new IntersectionObserver(es=>es.forEach(x=>{inView=x.isIntersecting;upd()}),{threshold:.15});const r=document.querySelector('.sv-res');r&&io.observe(r);
  const fi=e=>{if(e.target.matches('input:not([type=radio]):not([type=checkbox]),select')){typing=true;upd()}},fo=()=>{typing=false;setTimeout(upd,60)};document.addEventListener('focusin',fi);document.addEventListener('focusout',fo);
  syncJump();addEventListener('hashchange',()=>{a.remove();io.disconnect();document.removeEventListener('focusin',fi);document.removeEventListener('focusout',fo)},{once:true})}
function syncJump(){const a=document.querySelector('.sv-jump');if(!a)return;const g=document.querySelector('#out .sv-big'),vs=document.querySelector('#out .sv-vs b'),h=document.querySelector('#out .sv-rh span');const v=g?g.textContent:vs?vs.textContent:'';const j=document.querySelector('#out [data-jl]'),eg=document.querySelector('.sv-egtag');a.classList.toggle('none',!v);a.querySelector('.sv-jl').textContent=(eg?'مثال: ':'')+(j?j.dataset.jl:h?h.textContent:'النتيجة');a.querySelector('.sv-jv').textContent=j?j.dataset.jv:v;a.classList.toggle('pulse',true);setTimeout(()=>a.classList.remove('pulse'),400)}
// يحفظ آخر أرقام كتبها في كل حاسبة
const MEM='in:';function saveIn(f){try{const o={};[...f.elements].forEach(e=>{if(!e.name)return;if(e.type==='radio'){if(e.checked)o[e.name]=e.value}else if(e.type==='checkbox')o[e.name]=e.checked;else o[e.name]=e.dataset.egf?'':e.value});QS.set(MEM+f.dataset.tool,o)}catch(_){}}
function loadIn(f){try{const o=QS.get(MEM+f.dataset.tool);if(!o)return false;[...f.elements].forEach(e=>{if(!(e.name in o))return;if(e.type==='radio')e.checked=e.value===o[e.name];else if(e.type==='checkbox')e.checked=!!o[e.name];else e.value=o[e.name]});[...f.querySelectorAll('details')].forEach(d=>{if([...d.querySelectorAll('input')].some(i=>i.type==='checkbox'?i.checked:false))d.open=true});return true}catch(_){return false}}
function resetIn(){const f=document.querySelector('[data-tool]');if(!f)return;QS.del(MEM+f.dataset.tool);render()}
function run(){const f=document.querySelector('[data-tool]');if(!f)return;
  f.querySelectorAll('[data-only]').forEach(e=>{const o=e.dataset.only,[n,v]=o.includes('=')?o.split('='):[o[0],o.slice(1)];e.hidden=String(val(f,n))!==v});
  f.querySelectorAll('.sv-unit [data-u]').forEach(s=>{s.textContent=QS.word(parseFloat(num(s.previousElementSibling.value))||0,s.dataset.u)});
  const miss=[...f.querySelectorAll('input[data-eg]')].filter(i=>!i.closest('[hidden]')&&String(i.value).trim()==='');
  if(miss.length){$('#out').innerHTML=`<div class="sv-wait"><b>${miss.length===1?'بقيت خانة واحدة':miss.length===2?'بقيت خانتان':'بقيت '+miss.length+' خانات'}</b><p>املأ الخانات، وتظهر النتيجة هنا مباشرة.</p><button type="button" class="btn btn--yellow" data-eg-fill>اعرض مثالاً</button></div>`;delete f.dataset.shown;syncJump();document.querySelectorAll('.sv-act').forEach(b=>{b.disabled=true});f.dataset.loaded=1;return}
  document.querySelectorAll('.sv-act').forEach(b=>{b.disabled=false});
  try{$('#out').innerHTML=CALC[f.dataset.tool](f)}catch(err){$('#out').innerHTML='<p class="sv-empty">حدث خطأ في الحساب. جرّب أرقاماً أخرى.</p>';console.error(err)}
  if(!f.dataset.shown){f.dataset.shown=1;const o=$('#out');o.classList.add('in');setTimeout(()=>o.classList.remove('in'),300)}if(f.querySelector('[data-egf]'))$('#out').insertAdjacentHTML('afterbegin','<div class="sv-egtag"><b>مثال، وليست أرقامك</b><button type="button" data-eg-clear>امسح المثال</button></div>');syncJump();const eg=[...f.querySelectorAll('input[data-eg]')];if(f.dataset.loaded&&!(eg.length&&eg.every(i=>i.dataset.egf||i.value==='')))saveIn(f);f.dataset.loaded=1;
  const wa=$('.sv-wa');if(wa)wa.href='https://wa.me/97338177593?text='+encodeURIComponent(waText(f))}
// رسالة واتساب جاهزة فيها اللي كتبه العميل والنتيجة، عشان الفريق ما يحتاج يسأله من أول
function waText(f){const k=f.dataset.tool,t=x=>String(x||'').replace(/\s+/g,' ').trim(),L=[`مرحباً، استخدمت «${TOOLS[k].t}» في موقع قصة ولدي سؤال.`,''];
  f.querySelectorAll('.sv-f,.sv-chk').forEach(b=>{if(b.closest('[hidden]')||b.closest('details:not([open])'))return;
    if(b.matches('.sv-chk')){if(b.querySelector('input').checked)L.push('✓ '+t(b.textContent));return}
    let sub=b.previousElementSibling;while(sub&&!sub.matches('.sv-sub'))sub=sub.previousElementSibling;if(!sub&&b.parentElement.matches('.sv-2')){sub=b.parentElement.previousElementSibling;while(sub&&!sub.matches('.sv-sub'))sub=sub.previousElementSibling}
    const lab=(sub?t(sub.textContent)+'، ':'')+t((b.querySelector('label,.sv-l')||{}).textContent).replace(/[؟?]\s*$/,''),r=b.querySelector('input[type=radio]:checked'),i=b.querySelector('input:not([type=radio])'),u=b.querySelector('.sv-unit span');
    const v=r?t(r.nextElementSibling.textContent):i?(u&&u.dataset.u&&t(i.value)?QS.count(parseFloat(num(i.value))||0,u.dataset.u):t(i.value)+(u?' '+t(u.textContent):'')):'';if(lab&&v)L.push(`${lab}: ${v}`)});
  const h=$('#out .sv-rh span'),g=$('#out .sv-big'),vs=[...document.querySelectorAll('#out .sv-vs>div')];if(f.querySelector('[data-egf]'))L.push('','(هذه أرقام مثال، وليست أرقامي)');if(g)L.push('',`النتيجة: ${t(h&&h.textContent)} ${t(g.textContent)}`);else if(vs.length)L.push('',`النتيجة: ${t(h&&h.textContent)}: `+vs.map(d=>t(d.querySelector('small').textContent)+' '+t(d.querySelector('b').textContent)).join('، '));return L.join('\n')}
// التقرير اللي يتشارك: نفس اللي على الشاشة، الخانات ثم النتيجة ثم التفصيل
function shareCalc(f){const t=e=>e?e.textContent.replace(/\s+/g,' ').trim():'',k=f.dataset.tool,o=who(),text=waText(f).replace(/^مرحباً، استخدمت/,'حسبتها في').replace('ولدي سؤال.','')+'\n\n'+DISC.replace(/ <a.*/,'')+'\nqissabusiness.com',sec=(h,s,g)=>({h,rows:[...document.querySelectorAll(s)].map(g)});
  const inp=waText(f).split('\n\n')[1]?.split('\n').map(l=>{const i=l.lastIndexOf(': ');return i<0?[l,'']:[l.slice(0,i),l.slice(i+2)]})||[];
  QShare({title:TOOLS[k].t,co:o.co,cr:o.cr,file:'qissa-'+k,text,tag:t($('#out .sv-egtag b')),bigT:t($('#out .sv-rh span')),big:t($('#out .sv-big')),note:t($('.sv-src p'))+' '+DISC.replace(/ <a.*/,''),
   sections:[{h:'ما كتبته',rows:inp},sec(t($('#out .sv-rh span')),'#out .sv-vs>div',d=>[t(d.querySelector('small')),t(d.querySelector('b'))]),sec('المجموع كل سنة','#out .sv-bar',d=>[t(d.querySelector('span')),t(d.querySelector('b'))+'\u00a0د.ب']),
   ...[...document.querySelectorAll('#out .sv-box')].map(b=>({h:t(b.querySelector(':scope>b'))||'التفصيل',rows:[...b.querySelectorAll('.sv-lines>div,.sv-mid')].map(d=>d.matches('.sv-mid')?[t(d),'']:[t(d.querySelector('span')),t(d.querySelector('b'))])}))]})}
document.addEventListener('input',e=>{if(e.target.closest('[data-tool]')){delete e.target.dataset.egf;run()}});
document.addEventListener('change',e=>{if(e.target.closest('[data-tool]'))run()});
document.addEventListener('toggle',e=>{if(e.target.closest?.('[data-tool]'))run()},true);
document.addEventListener('click',e=>{if(e.target.closest('[data-guide]')){window.qissaTour&&qissaTour();return}if(e.target.closest('[data-reset-in]')){resetIn();return}if(e.target.closest('[data-pdf]')){print();return}if(e.target.closest('[data-share]')){if(document.querySelector('.sv-wait'))return;shareCalc(document.querySelector('[data-tool]'));return}
  if(e.target.closest('[data-eg-fill]')){const f=document.querySelector('[data-tool]');f.querySelectorAll('input[data-eg]').forEach(i=>{if(String(i.value).trim()===''){i.value=i.dataset.eg;i.dataset.egf=1}});run();return}
  if(e.target.closest('[data-eg-clear]')){document.querySelectorAll('[data-tool] [data-egf]').forEach(i=>{i.value='';delete i.dataset.egf});run();return}
  const s=e.target.closest('[data-st]');if(s){const i=s.parentElement.querySelector('input'),cur=parseInt(num(i.value))||0;i.value=Math.max(+(i.dataset.min||0),cur+ +s.dataset.st);delete i.dataset.egf;run();return}
  const t=e.target.closest('[data-tip]');document.querySelectorAll('.sv-pop').forEach(p=>p.remove());if(t){e.preventDefault();const p=document.createElement('span');p.className='sv-pop';p.textContent=t.dataset.tip;t.closest('.sv-f').appendChild(p)}
  const bg=e.target.closest('[data-burger]');if(bg){const o=document.documentElement.classList.toggle('menu-open');bg.setAttribute('aria-expanded',o)}});
document.querySelector('a.skip')?.addEventListener('click',e=>{const m=$('#main');if(!m)return;e.preventDefault();m.tabIndex=-1;m.focus();m.scrollIntoView()});
addEventListener('hashchange',render);render();
})();
