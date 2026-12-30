/* خدماتي: صفحة خدمات المشتركين (معاينة). كل الحسابات هني، بدون أي اتصال برا. */
(()=>{
'use strict';
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,q=>`&#${q.charCodeAt()};`);
const c=(x,d=3)=>(Math.round(x*10**d)/10**d).toLocaleString('en-US',{maximumFractionDigits:d});
const bd=(x,d)=>`${c(x,d===undefined?(Math.abs(x)>=1000?0:Math.abs(x)>=100?1:3):d)} BD`;
const NOW=new Date(),Y0=Math.min(2029,Math.max(2026,NOW.getFullYear()));

/* ===== رسوم الهيئة والرعاية (قرار رئيس مجلس الوزراء 79 لسنة 2025، وقرار وزير الصحة 44 لسنة 2025) ===== */
// p التصريح بالسنة، h الرعاية الصحية بالسنة، a الرسم الشهري لأول 5 عمال، b من السادس
const F={2026:{p:105,h:90,a:7.5,b:12.5},2027:{p:111,h:108,a:10,b:15},2028:{p:118,h:126,a:20,b:20},2029:{p:125,h:144,a:30,b:30}};
const fee=y=>F[Math.min(2029,Math.max(2026,y))];
const monthly=(n,y)=>Math.min(n,5)*fee(y).a+Math.max(n-5,0)*fee(y).b;
const yearCost=(n,y)=>({p:n*fee(y).p,h:n*fee(y).h,m:monthly(n,y)*12});
const total=(n,y)=>{const r=yearCost(n,y);return r.p+r.h+r.m};

/* ===== التأمينات الاجتماعية (قانون 14 لسنة 2022) ===== */
// حصة صاحب العمل في Pension للبحريني: 11% عند نفاذ القانون (2022) وتزيد 1% كل سنة لين 17% في 2028 (القانون 14 لسنة 2022، المادة الرابعة)
// الرعاية الصحية للبحريني: 22.5 د.ب بالسنة، فاتورة منفصلة في يناير
const pension=y=>Math.min(17,Math.max(15,15+y-2026)),CAP=4000,BH=22.5;
// الحد الأدنى 350 لمن تحققت شروط تسجيله لأول مرة بعد نفاذ المرسوم بقانون 44 لسنة 2026 (القرار 59 لسنة 2026، الجريدة 3920)
const MINW=350;function sio(b,w,y,long,first){const x=Math.min(CAP,b&&first&&w>0?Math.max(MINW,w):w);
  const boss=b?[['Pension',x*pension(y)/100,pension(y)],['Work injury',x*.03,3]]:[['Work injury',x*.03,3],['End-of-service gratuity',w*(long?.084:.042),long?8.4:4.2]];
  const him=b?[['Pension',x*.07,7],['Unemployment insurance',x*.01,1]]:[['Unemployment insurance',x*.01,1]];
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
  if(pre)l.push(['Gratuity for the period before March 2024',pre*w]);
  const left=Math.max(0,y*30-taken);if(left)l.push([`Leave balance (${c(left,1)} days)`,left*day]);
  if(boss&&noNotice)l.push(['Notice pay (30 days)',w]);
  if(boss&&fired){if(fixed){const c1=parse(ce);c1.setDate(c1.getDate()+1);const from=parse(e);from.setDate(from.getDate()+1);const m=c1>from?up(years(from,c1)):0;if(m)l.push([`Compensation for the rest of the contract (${m} month${m===1?'':'s'})`,m*w])}
    else if(worked*12>3){const d=Math.min(360,Math.max(30,up(y)*2));l.push([`Compensation for termination without valid reason (${c(d,0)} days)`,d*day])}}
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
 {t:'My workers',s:'Workers’ details and visa dates, saved on this device.',items:['visas']},
 {t:'Worker calculators',s:'Before hiring, every month, and when a worker leaves.',items:['hire','vs','sio','eos','ot','part']},
 {t:'My business',s:'Commercial registration and Bahrainisation.',items:['quota','cr']}
];
const TOOLS={
 visas:{i:'bell',t:'My workers and visas',s:'Your workers’ visa dates in one place, with who is close to expiring and the renewal cost.',feat:1},
 forecast:{i:'chart',t:'Workers’ fees calculator under the new decisions',s:'What you will pay in LMRA and health care fees each year until 2029, based on your number of workers.',h:'What you’ll pay each year until 2029.'},
 hire:{i:'plus',t:'What does a new worker cost me?',s:'Government fees, ticket and housing, before you hire.'},
 vs:{i:'scale',t:'Bahraini or foreign?',s:'The cost of the same job for both, and the Bahraini salary that matches it.',h:'The cost of the same job for both.'},
 sio:{i:'shield',t:'Social insurance',s:'Your share and the employee’s share each month, Bahraini or foreign.',h:'Your share and the employee’s, each month.'},
 eos:{i:'exit',t:'End-of-service dues',s:'Leave, notice and compensation, and what SIO pays on your behalf.',h:'What you pay, and what SIO pays.'},
 ot:{i:'clock',t:'Overtime',s:'Overtime pay for day, night, rest days and holidays.',h:'Pay for extra hours, rest days and holidays.'},
 part:{i:'half',t:'Pay for part of a month',s:'For an employee who started or left mid-month.'},
 quota:{i:'people',t:'Bahrainisation: where do I stand?',s:'Your current ratio, and how many Bahrainis you need before hiring a foreign worker.',h:'Your ratio, and how many Bahrainis you need.'},
 cr:{i:'doc',t:'CR renewal and late fine',s:'Renewal fees, and the fine if you are late.'},
};
const SOON=[['people','Qissa Community','Business owners in Bahrain asking questions and sharing experience.']];

/* ===== الصفحة الرئيسية للخدمات ===== */
const card=k=>{const x=TOOLS[k];return`<a class="sv-card${x.feat?' is-feat':''}" href="#${k}"><span class="sv-ic">${ic(x.i)}</span><span class="sv-tx"><b>${x.t}</b><small>${x.s}</small></span><span class="sv-go">${ic('arrow')}</span></a>`};
const firstName=n=>{const w=String(n).trim().split(/\s+/);return /^(ابو|أبو|بو|ام|أم|بن)$/.test(w[0])&&w[1]?w[0]+' '+w[1]:w[0]};
const ownerName=()=>{const p=QS.profile();if(p.full_name)return p.full_name;const k=QS.get('visas:last'),o=k&&(QS.get(k)||{}).owner;return o&&o.n||'dear guest'};
const RISE={2026:'Fees rise from 1 January 2027, then again in 2028 and 2029.',2027:'Fees went up on 1 January 2027 and rise again in 2028 and 2029.',2028:'Fees went up on 1 January 2028 and rise again in 2029.',2029:'Fees went up on 1 January 2029.'}[Y0];
function hub(){
  const hasW=((QS.get('visas:list')||QS.get(QS.get('visas:last')||'')||{}).w||[]).length>0,grp=g=>`<section class="sv-group"><div class="sv-gh"><h2>${g.t}</h2><p>${g.s}</p></div><div class="sv-grid">${g.items.map(card).join('')}</div></section>`,
  hero=`<a class="sv-hero" href="#forecast">
    <div class="sv-hero__tx"><span class="sv-new"><i></i>New</span><h2>Workers’ fees calculator<br>under the new decisions</h2><p>${RISE} Enter your number of workers, and we show you what you will pay each year until 2029, and where the increase comes from.</p><span class="btn btn--yellow">Calculate your workers’ fees ${ic('arrow')}</span></div></a>`;
  return`<section class="sv-hello"><div><p class="sv-eyebrow">My services</p><h1>Hello, ${esc(ownerName())} 👋</h1><p class="sv-lead">All Qissa calculators in one place, free. Do the calculation yourself, and if you want us to handle it for you, contact us.</p></div></section>
  ${hasW?grp(GROUPS[0]):''}${hero}
  ${GROUPS.filter((g,i)=>!hasW||i).map(grp).join('')}
  <section class="sv-group"><div class="sv-gh"><h2>Coming soon</h2><p>We are working on these, and they will appear here once ready.</p></div><div class="sv-grid">${SOON.map(([i,t,s])=>`<div class="sv-card is-soon"><span class="sv-ic">${ic(i)}</span><span class="sv-tx"><b>${t}</b><small>${s}</small></span><span class="sv-soon">Soon</span></div>`).join('')}</div></section>
  <section class="sv-help"><div><h2>Want Qissa to handle it for you?</h2><p>From permits to CR and social insurance, our team handles your paperwork.</p></div><a class="btn btn--yellow" href="https://wa.me/97338177593" target="_blank" rel="noopener">${ic('wa')} Chat on WhatsApp</a></section>`}

/* ===== صفحة الحاسبة ===== */
const fld=(id,l,v,o={})=>`<div class="sv-f"><label for="${id}">${l}${o.tip?` <button type="button" class="sv-tip" data-tip="${esc(o.tip)}" aria-label="Explain">${ic('help')}</button>`:''}</label>${o.unit?`<div class="sv-unit"><input id="${id}" name="${id}" value="${v}" inputmode="${o.int?'numeric':'decimal'}" ${o.type?`type="${o.type}"`:''}><span>${o.unit}</span></div>`:`<input id="${id}" name="${id}" value="${v}" inputmode="${o.int?'numeric':'decimal'}" ${o.type?`type="${o.type}"`:''}>`}</div>`;
const seg=(name,l,opts,on)=>`<div class="sv-f"><span class="sv-l">${l}</span><div class="sv-seg" role="radiogroup" aria-label="${l}">${opts.map(([v,t])=>`<label><input type="radio" name="${name}" value="${v}" ${String(v)===String(on)?'checked':''}><span>${t}</span></label>`).join('')}</div></div>`;
const yearSel=(on=Math.max(Y0,2027))=>seg('y','Year',[[2026,'2026'],[2027,'2027'],[2028,'2028'],[2029,'2029']],on);
const step=(id,l,v)=>`<div class="sv-f"><label for="${id}">${l}</label><div class="sv-step"><button type="button" data-st="-1" aria-label="Less">−</button><input id="${id}" name="${id}" value="${v}" inputmode="numeric"><button type="button" data-st="1" aria-label="More">+</button></div></div>`;
const chk=(name,t)=>`<label class="sv-chk"><input type="checkbox" name="${name}"><span>${t}</span></label>`;
const FIRST='First-time SIO registration (after 9 October 2026)',DISC='An estimate for guidance, not legal advice. The official authority is the reference. <a href="/en/terms/">Terms of use</a>';
const minNote=(w,ft)=>w&&w<MINW?`<p class="sv-say">${ft?`We calculated contributions on ${MINW} BD, the minimum for first-time registration.`:`If this Bahraini is being registered with SIO for the first time after 9 October 2026, tick that box above, because the minimum contribution wage is ${MINW} BD.`} (Decree-Law 44 of 2026 and Prime Minister’s Decision 59 of 2026)</p>`:'';
const FORMS={
 forecast:()=>`${step('n','How many foreign workers do you have?',10)}<p class="sv-note">Foreign workers on one-year commercial permits. We do not ask for names or salaries.</p>`,
 hire:()=>`${yearSel()}${seg('ab','Where are you hiring the worker from?',[[1,'From outside Bahrain'],[0,'From inside Bahrain']],1)}${seg('six','Which number is this worker for you?',[[0,'Among the first 5'],[1,'6th or later']],0)}${fld('w','Monthly salary',180,{unit:'BD'})}<div class="sv-2" data-only="ab=1">${fld('tk','Ticket',90,{unit:'BD',tip:'Approximate price. Enter the price you have.'})}${fld('md','Medical test and fingerprint',40,{unit:'BD',tip:'Medical centre fees vary. Enter the amount your centre charges.'})}</div><div class="sv-2">${fld('hs','Housing and transport per month',60,{unit:'BD'})}${fld('ag','Recruitment agency',0,{unit:'BD'})}</div>`,
 vs:()=>`${yearSel()}<p class="sv-sub">Foreign employee</p><div class="sv-2">${fld('fw','Monthly salary',250,{unit:'BD'})}${fld('fx','Housing and transport per month',60,{unit:'BD'})}</div>${fld('ft','Ticket and recruitment per year',150,{unit:'BD'})}<p class="sv-sub">Bahraini employee</p>${fld('bw','Monthly salary',450,{unit:'BD'})}${chk('first',FIRST)}`,
 sio:()=>`${yearSel()}${seg('b','Employee',[[1,'Bahraini'],[0,'Foreign']],1)}${fld('w','Monthly wage',650,{unit:'BD',tip:'The wage you contribute on with SIO. The cap for Bahrainis is 4,000 BD.'})}<div data-only="b1">${chk('first',FIRST)}</div><div data-only="b0">${chk('long','Has served more than 3 years')}</div>`,
 eos:()=>`${fld('w','Last basic wage (plus social allowance)',300,{unit:'BD',tip:'The law calculates dues on the basic wage plus the social allowance if any, not housing or transport.'})}<div class="sv-2">${fld('h','First working day','2021-06-01',{type:'date'})}${fld('e','Last working day',iso(NOW),{type:'date'})}</div>${fld('taken','Leave days taken during the whole service',150,{int:1,unit:'days',tip:'A worker is entitled to 30 days of leave a year; untaken leave is paid in cash at the end of service.'})}${seg('ct','Contract type',[[0,'Open-ended'],[1,'Fixed-term']],0)}${seg('by','How did the service end?',[[0,'Employer ended it'],[1,'Worker left'],[2,'Term ended or agreed']],0)}<div data-only="by=0">${chk('fired','Without a valid reason')}<div data-only="fired=true"><div data-only="ct=1">${fld('ce','When was the contract due to end?',iso(addM(NOW,6)),{type:'date'})}</div></div>${chk('noNotice','Without a notice period (30 days)')}</div><div data-only="by=1">${chk('noNoticeW','Left without notice (30 days)')}</div>`,
 ot:()=>`${fld('w','Monthly salary',300,{unit:'BD'})}${fld('hpd','Daily working hours',8,{int:1,unit:'hours'})}<div class="sv-2">${fld('hd','Overtime hours (day)',10,{int:1,unit:'hours'})}${fld('hn','Overtime hours (night)',4,{int:1,unit:'hours'})}</div>${fld('hr','Hours on a rest day or public holiday',0,{int:1,unit:'hours'})}`,
 part:()=>`${fld('w','Monthly salary',400,{unit:'BD'})}${chk('full','Worked the whole month')}<div data-only="full=false">${fld('d','Days worked in the month',12,{int:1,unit:'days'})}</div>${chk('last','This is the last month (the worker is leaving)')}<div data-only="last=true">${fld('lv','Untaken leave days',0,{int:1,unit:'days',tip:'A worker is entitled to 30 days of leave a year; untaken days are paid in cash with the last salary.'})}${chk('noNotice','You did not give 30 days’ notice')}</div>`,
 quota:()=>`${fld('B','Bahraini employees',3,{int:1,unit:'employees'})}${fld('E','Foreign workers',12,{int:1,unit:'workers'})}${fld('r','Required ratio for your activity',25,{int:1,unit:'%',tip:'LMRA sets the ratio for each activity. If you do not know yours, we can check it for you.'})}`,
 cr:()=>`${step('acts','How many activities are in your CR?',3).replace('name="acts"','name="acts" data-min="1"')}<p class="sv-note">The first 3 activities share one fee, and each activity after that has its own fee.</p>${fld('late','How many months late is the renewal?',0,{int:1,unit:'months',tip:'Part of a month counts as a full month. If your CR is not late, leave it at zero.'})}${chk('sus','My CR is suspended because I did not renew it')}`,
};
const SRC={
 forecast:'Prime Minister’s Decision No. (79) of 2025 (permit fees and monthly fee), and Minister of Health Decision No. (44) of 2025 (health care), Official Gazette issue 3853.',
 hire:'Permit, health care and monthly fees from Decisions 79 and 44 of 2025. The 5 BD admin fee from LMRA Decision No. (1) of 2017 (Article 1), and the 30 BD vacancy advertisement per application from the recruitment FAQ on the LMRA website. Social insurance from Law 14 of 2022. The rest comes from the figures you entered.',
 vs:'Foreign worker fees from Decisions 79 and 44 of 2025. Social insurance from Law 14 of 2022. Tamkeen support is not included, as it depends on approval.',
 sio:'Social Insurance Law (14 of 2022, Articles 4 and 33): the employer’s pension share is 15% in 2026, 16% in 2027 and 17% from 2028. Health care for Bahrainis is 22.5 BD a year under Minister of Health Decision No. (29) of 2014, and there is a parliamentary proposal to cancel it (December 2026). The end-of-service gratuity for foreigners is paid through SIO from 1 March 2024. From 1 January 2027, contributions are calculated on the actual wage each month (Decision 41 of 2026). The 350 BD minimum for first-time registration comes from Decree-Law 44 of 2026 and Prime Minister’s Decision 59 of 2026 (Official Gazette 3909 and 3920).',
 eos:'Labour Law for the Private Sector (36 of 2012), Articles 47, 59, 98, 99, 110, 111 and 116, and the end-of-service gratuity for foreigners through SIO from 1 March 2024.',
 ot:'Labour Law for the Private Sector (36 of 2012): day +25%, night +50%, rest days and holidays +150%. Hourly rate = salary ÷ 30 ÷ daily hours.',
 part:'Calculated on a 30-day month. Some contracts use the actual days of the month. Leave and notice from the Labour Law for the Private Sector (36 of 2012).',
 quota:'Calculated by headcount. Some activities are calculated differently by LMRA.',
 cr:'Government services guide: CR renewal 50 BD, reinstatement 50 BD, and activities fee 100 BD for the first 3 plus 100 BD for each additional activity. The late fine follows Decision No. (129) of 2016, as amended by Decision No. (63) of 2024, on the fine for late renewal of commercial registration.',
};
// درجة الثقة: ok مأخوذ من القرار مباشرة، chk يحتاج تأكيد لحالتك
const CONF={forecast:'ok',hire:'chk',vs:'chk',sio:'chk',eos:'chk',ot:'chk',part:'chk',quota:'chk',cr:'chk',be:'ok'};
const num=x=>String(x).replace(/[٠-٩]/g,d=>d.charCodeAt(0)-0x660).replace(/[۰-۹]/g,d=>d.charCodeAt(0)-0x6F0).replace(/٫/g,'.').replace(/[,٬\s]/g,'');
const val=(f,n)=>{const e=f.elements[n];if(!e)return 0;if(e instanceof RadioNodeList)return +e.value;if(e.type==='checkbox')return e.checked;const v=parseFloat(num(e.value));return isFinite(v)&&v>0?v:0};
const lines=l=>`<div class="sv-lines">${l.map(([a,b,cls])=>`<div class="${cls||''}"><span>${a}</span><b>${typeof b==='number'?bd(b):b}</b></div>`).join('')}</div>`;
const how=l=>`<details class="sv-how"><summary>${ic('help')} How we calculated it</summary>${lines(l)}</details>`;
const CALC={
 forecast(f){const n=Math.round(val(f,'n')),yrs=[2026,2027,2028,2029],rows=yrs.map(y=>({y,...yearCost(n,y)})),Y=Math.max(2027,Y0),iy=Y-2026;rows.forEach(r=>r.t=r.p+r.h+r.m);
  if(!n)return`<p class="sv-empty">Enter your number of foreign workers, and we will calculate it.</p>`;
  const mx=rows[3].t||1,nx=rows[iy].t-rows[iy-1].t,d=rows[3].t-rows[0].t,dm=rows[3].m-rows[0].m,dh=rows[3].h-rows[0].h,dp=rows[3].p-rows[0].p,pct=x=>d>0?Math.round(x/d*100)+'%':'—';
  return`<div class="sv-rh"><span>Fees for ${n===1?'1 worker':`${n} workers`} in ${Y}</span><span class="sv-badge">Yearly estimate</span></div>
  <p class="sv-big">${bd(rows[iy].t,0)}</p><p class="sv-say">That is <b>${bd(nx,0)}</b> more than ${Y-1}, or about <b>${bd(nx/12,1)}</b> extra every month.</p>
  <div class="sv-lg"><span><i class="p"></i>Permits</span><span><i class="h"></i>Health care</span><span><i class="m"></i>Monthly fee</span></div>
  <div class="sv-bars">${rows.map(r=>`<div class="sv-bar ${r.y===Y?'on':''}"><span>${r.y}</span><span class="sv-tr">${[['p',r.p],['h',r.h],['m',r.m]].map(([k,v])=>`<i class="${k}" style="width:${v/mx*100}%"></i>`).join('')}</span><b>${c(r.t,0)}</b></div>`).join('')}</div>
  <p class="sv-say">By 2029: <b>${bd(d,0)} more</b> per year than in 2026.</p>
  <div class="sv-box"><b>Where does the increase come from by 2029?</b>${lines([[`Monthly fee (${pct(dm)})`,bd(dm,0)],[`Health care (${pct(dh)})`,bd(dh,0)],[`Permits (${pct(dp)})`,bd(dp,0)]])}<p>Most of the increase comes from the monthly fee, not the permit price.</p></div>
  <div class="sv-box"><b>How much to set aside each month?</b>${lines(rows.map(r=>[String(r.y),bd(r.t/12,1)]))}<p>On average. What you actually pay depends on each worker’s renewal date.</p></div>
  
  ${how(rows.map(r=>[`${r.y}`,`Permits ${c(r.p,0)} + health care ${c(r.h,0)} + monthly ${c(r.m,0)}`]).concat([['Note','The monthly fee for the first 5 workers is lower until 2027, and the same for all from 2028']]))}`},
 hire(f){if(!String(f.elements.w.value).trim())return`<p class="sv-empty">Enter the worker’s monthly salary.</p>`;const y=val(f,'y'),six=val(f,'six')===1,ab=val(f,'ab')===1,F0=fee(y),w=val(f,'w'),gov=F0.p+F0.h+5+(ab?30:0),once=(ab?val(f,'tk')+val(f,'md'):0)+val(f,'ag'),s=sio(0,w,y,false).bossSum,mon=w+val(f,'hs')+(six?F0.b:F0.a)+s;
  return`<div class="sv-rh"><span>Worker’s cost in the first year</span></div><p class="sv-big">${bd(gov+once+mon*12,0)}</p><p class="sv-say">Of which <b>${bd(gov+once,0)}</b> before the start date, then about <b>${bd(mon,1)}</b> every month.</p>
  <div class="sv-box"><b>Before the start date</b>${lines([['One-year permit',F0.p],['Admin fee for issuing the permit',5],...(ab?[['Vacancy advertisement (hiring from abroad)',30]]:[]),['Health care',F0.h],['Ticket, medical test and agency',once]])}</div>
  <div class="sv-box"><b>Every month</b>${lines([['Salary',w],['Housing and transport',val(f,'hs')],['LMRA monthly fee',six?F0.b:F0.a],['Social insurance (work injury and end-of-service gratuity)',s]])}</div>`},
 vs(f){const y=val(f,'y'),fw=val(f,'fw'),ex=val(f,'fx')*12+val(f,'ft'),A=fullYear(0,fw,y,false)+ex,ft=val(f,'first'),B=fullYear(1,val(f,'bw'),y,false,ft);
  let lo=0,hi=8000;for(let i=0;i<50;i++){const m=(lo+hi)/2;fullYear(1,m,y,false,ft)<A?lo=m:hi=m}
  return`<div class="sv-rh"><span>Yearly cost to the business (${y})</span></div><div class="sv-vs"><div><small>Foreign</small><b>${bd(A,0)}</b></div><div><small>Bahraini</small><b>${bd(B,0)}</b></div></div>
  <p class="sv-say" data-jl="${A>B?'Bahraini costs less by':A<B?'Foreign costs less by':'About the same cost'}" data-jv="${A===B?'':bd(Math.abs(A-B),0)+' a year'}">${A>B?`Hiring a Bahraini costs you <b>${bd(A-B,0)}</b> less per year.`:A<B?`The foreign worker costs <b>${bd(B-A,0)}</b> less per year, before any Tamkeen support.`:'About the same cost.'}</p>
  ${minNote(Math.min(val(f,'bw'),lo),ft)}<p class="sv-say sv-muted">We assume the foreign worker is among your first 5. From the 6th, the monthly fee is higher until 2027.</p>
  <div class="sv-box"><b>The Bahraini salary that costs you the same as the foreign worker</b><p class="sv-mid">${bd(lo,0)} <small>per month</small></p><p>Up to this salary, hiring a Bahraini costs you no more, and raises your Bahrainisation ratio.</p></div>
  ${how([['Foreign: yearly salary',fw*12],['Foreign: social insurance',sio(0,fw,y,false).bossSum*12],['Foreign: permit, health care and monthly fee',fee(y).p+fee(y).h+fee(y).a*12],['Foreign: housing, transport and ticket',ex],['Bahraini: yearly salary',val(f,'bw')*12],['Bahraini: social insurance',sio(1,val(f,'bw'),y,false,ft).bossSum*12]])}`},
 sio(f){const y=val(f,'y'),b=val(f,'b')===1,w=val(f,'w'),ft=val(f,'first'),r=sio(b,w,y,val(f,'long'),ft),tot=r.bossSum+r.himSum,p=pension(y);
  return`<div class="sv-rh"><span>Monthly social insurance contributions</span><span class="sv-badge">${y}</span></div><p class="sv-big">${bd(tot,3)}</p><p class="sv-say">The business pays the full amount to the Social Insurance Organization (SIO) each month.</p><p class="sv-say sv-muted">The insured person’s share is deducted from their monthly salary, and you pay it to SIO together with your share. It does not come out of your pocket, but you must deduct it from the salary before paying it.</p>
  <div class="sv-split"><div><small>Employer’s share</small><b>${bd(r.bossSum,3)}</b><span>Paid by you</span></div><div><small>Insured person’s share</small><b>${bd(r.himSum,3)}</b><span>Deducted from their salary</span></div></div>
  <div class="sv-box"><b>Employer’s share</b>${lines(r.boss.map(l=>[`${l[0]} ${l[2]}%`,bd(l[1],3)]))}</div><div class="sv-box"><b>Insured person’s share (deducted from their monthly salary)</b>${lines(r.him.map(l=>[`${l[0]} ${l[2]}%`,bd(l[1],3)]))}</div>
  ${b?`<div class="sv-box sv-warn"><b>Health care: a separate item</b>${lines([['Per year',bd(BH,3)],['Monthly equivalent',bd(BH/12,3)]])}<p>It is not part of the monthly contributions. It comes in a separate bill issued in January with the yearly fees, and differences are adjusted when you add or remove an employee during the year.</p></div>`:`<p class="sv-say sv-muted">Health care for a foreign worker is paid to LMRA with the permit, not to SIO.</p>`}
  ${b?minNote(w,ft):''}${b&&w>CAP?`<p class="sv-say">The wage is above 4,000, so contributions are calculated on 4,000 only.</p>`:''}${b?`<p class="sv-say">${p<17?`The employer’s pension share is ${p}% in ${y}, rising to 17% in 2028.`:`The employer’s pension share is 17% in ${y}, the highest rate under the law from 2028.`}</p>`:''}`},
 eos(f){const h=f.elements.h.value,e=f.elements.e.value;if(!h||!e)return`<p class="sv-empty">Enter the first and last working days.</p>`;if(parse(e)<parse(h))return`<p class="sv-empty">The last working day must be after the first.</p>`;
  const r=eos({w:val(f,'w'),h,e,taken:val(f,'taken'),by:val(f,'by'),fixed:val(f,'ct')===1,ce:f.elements.ce.value,fired:val(f,'fired'),noNotice:val(f,'by')===1?val(f,'noNoticeW'):val(f,'noNotice')});
  return`<div class="sv-rh"><span>What you pay the worker</span></div><p class="sv-big">${bd(r.boss,1)}</p><p class="sv-say">Service: ${c(r.worked,1)} ${Math.round(r.worked*10)/10===1?'year':'years'}.${r.fund?` The gratuity for the period from March 2024 (about <b>${bd(r.fund,1)}</b>) is paid to the worker by SIO from the contributions you made, not by you.`:''}</p>
  ${r.lines.length?`<div class="sv-box"><b>Breakdown</b>${lines(r.lines)}</div>`:`<p class="sv-say">You owe nothing directly apart from the last salary.</p>`}${r.owed?`<div class="sv-box"><b>The worker owes you</b>${lines([['Notice pay (30 days)',r.owed]])}<p>Because the worker left without notice (Article 99). We have not deducted it from the amount above.</p></div>`:''}<p class="sv-say sv-muted">This is for a foreign worker. A Bahraini’s gratuity is part of the pension system.</p>${r.open5?`<p class="sv-say">The contract and its renewals run for more than 5 years, or work continued after it ended without a renewal, so the law treats it as open-ended (Article 98). We calculated it that way.</p>`:''}${val(f,'by')===0&&val(f,'fired')?`<p class="sv-say sv-muted">If a court finds the dismissal arbitrary, compensation may rise by half. It may also differ if the business closes or downsizes (Articles 110 and 111).${val(f,'ct')===1&&!r.open5?' In a fixed-term contract, the parties may agree on lower compensation, but not less than 3 months’ wages or the wages for the remaining period, whichever is less (Article 111).':''}</p>`:''}`},
 ot(f){if(!val(f,'hpd'))return`<p class="sv-empty">Enter the normal daily working hours.</p>`;const w=val(f,'w'),hr=w/30/Math.max(1,val(f,'hpd')),d=val(f,'hd')*hr*1.25,n=val(f,'hn')*hr*1.5,r=val(f,'hr')*hr*2.5;
  return`<div class="sv-rh"><span>Overtime pay</span></div><p class="sv-big">${bd(d+n+r,3)}</p><p class="sv-say">Normal hourly rate <b>${bd(hr,3)}</b>.</p><div class="sv-box"><b>Breakdown</b>${lines([['Day: hourly rate + 25%',bd(d,3)],['Night: hourly rate + 50%',bd(n,3)],['Rest days and holidays: hourly rate + 150%',bd(r,3)]])}</div>${r?`<p class="sv-say">If the monthly salary already covers the rest day or holiday, the extra due for these hours may be <b>${bd(r*.6,3)}</b> instead of ${bd(r,3)}. Please check your case.</p>`:''}<p class="sv-say sv-muted">This is the legal minimum. If the contract sets a higher rate, the contract rate applies.</p>`},
 part(f){const w=val(f,'w'),d=Math.min(31,val(f,'d')),day=w/30,full=val(f,'full'),pay=full?w:Math.min(w,day*d),last=val(f,'last'),lv=last?val(f,'lv')*day:0,nt=last&&val(f,'noNotice')?w:0,tot=pay+lv+nt;
  return`<div class="sv-rh"><span>${last?'Last salary with dues':'Pay for the days'}</span></div><p class="sv-big">${bd(tot,3)}</p><div class="sv-box">${lines([['Daily rate (salary ÷ 30)',bd(day,3)],[full?'Full month’s salary':`Pay for ${d} ${d===1?'day':'days'}`,bd(pay,3)],...(last?[[`Unused leave (${c(val(f,'lv'),0)} ${val(f,'lv')===1?'day':'days'})`,bd(lv,3)],...(nt?[['Notice pay (30 days)',bd(nt,3)]]:[])]:[])])}</div>
  ${last?`<p class="sv-say">There are other dues depending on the length of service, such as the end-of-service gratuity and termination compensation.</p><a class="sv-next" href="#eos">Calculate all end-of-service dues ${ic('arrow')}</a>`:`<p class="sv-say sv-muted">If this is the last month, tick “This is the last month” to include unused leave.</p>`}`},
 quota(f){const B=Math.round(val(f,'B')),E=Math.round(val(f,'E')),r=Math.min(100,val(f,'r')),n=B+E,now=n?B/n*100:0,q=r/100;
  const need=q>=1?(E?Infinity:0):Math.max(0,Math.ceil((q*n-B)/(1-q)-1e-9)),room=q>0?Math.max(0,Math.floor(B*(1-q)/q+1e-9)-E):Infinity;
  return`<div class="sv-rh"><span>Your current ratio</span></div><p class="sv-big">${c(now,1)}% <small>required: ${c(r,0)}%</small></p><div class="sv-meter"><i style="width:${Math.min(100,now)}%" class="${now>=r?'ok':''}"></i><em style="inset-inline-start:${r}%"></em></div>
  <div class="sv-split"><div><small>How many Bahrainis do I need to hire?</small><b>${!n?'—':need===Infinity?'Not possible':need}</b><span>${!n?'Enter your headcount':need===Infinity?'A 100% ratio allows no foreign workers':need?'to reach the ratio':'You meet the ratio'}</span></div><div><small>Each Bahraini you hire</small><b>${q>0&&q<1?c((1-q)/q,1):'—'}</b><span>foreign workers allowed</span></div></div><p class="sv-say">${!n?'Enter your headcount.':need===Infinity?'The required ratio is 100%, so you cannot have foreign workers.':need?`You need <b>${need}</b> more Bahraini${need===1?'':'s'} to reach the ratio.`:room===Infinity?'There is no required ratio for your activity.':room===0?'You meet the ratio, but you can’t add a foreign worker now without hiring a Bahraini.':`You are above the ratio, and can add up to <b>${room}</b> foreign worker${room===1?'':'s'} while staying above it.`}</p>`},
 cr(f){const m=Math.ceil(val(f,'late')),l=crLate(m),n=Math.max(1,Math.round(val(f,'acts'))),ac=crActs(n),sus=val(f,'sus'),rv=sus?50:0,t=50+ac+l+rv;
  return`<div class="sv-rh"><span>${m?'Renewal with fine':sus?'Renewal with reinstatement':'Renewal fees'}</span></div><p class="sv-big">${bd(t,0)}</p><div class="sv-box">${lines([['CR renewal',50],[`Activities fee (${n===1?'1 activity':n+' activities'})`,ac],...(rv?[['Reviving a suspended CR (reinstatement)',rv]]:[]),...(m?[[`Late fine: ${m} month${m===1?'':'s'}`,l,'hl']]:[])])}</div>
  ${m?`<div class="sv-box"><b>How the fine was calculated</b>${lines([['Year 1: 10 BD per month',Math.min(12,m)*10],...(m>12?[['Year 2: 20 BD per month',Math.min(12,m-12)*20]]:[]),...(m>24?[['Year 3: 30 BD per month',Math.min(12,m-24)*30]]:[]),...(m>36?[['After 3 years: 500 BD per year or part of a year',Math.ceil((m-36)/12)*500]]:[]),...(m>36&&720+Math.ceil((m-36)/12)*500>5000?[['The fine is capped at 5,000 BD, so this is deducted',-(720+Math.ceil((m-36)/12)*500-5000)]]:[])])}${l>=5000?'<p>You have reached the 5,000 BD cap.</p>':''}</div>`:''}
  <p class="sv-say sv-muted">Some activities have extra fees or approvals from other authorities.</p>`},
};


/* اسم المنشأة ورقم السجل مع النتيجة وفي PDF: من ملف المشترك، وإلا يكتبها بنفسه */
const WHO='who';
const enD=x=>String(x||'').replace(/[\u0660-\u0669]/g,d=>d.charCodeAt(0)-0x660).replace(/[\u06F0-\u06F9]/g,d=>d.charCodeAt(0)-0x6F0);
function who(){const m=QS.profile(),k=QS.get('visas:last'),v=k&&(QS.get(k)||{}).owner||{},w=QS.get(WHO)||{};return{co:m.company_name||w.co||v.co||'',cr:m.cr_number||w.cr||v.cr||'',fixed:!!m.company_name}}
function whoHtml(){const o=who();if(o.fixed)return`<div class="sv-who"><b>${esc(o.co)}</b>${o.cr?`<span class="sv-who-cr">CR No.: <span dir="ltr">${esc(o.cr)}</span></span>`:''}</div>`;
 return`<div class="sv-who sv-who--ask"><p>Add your business name and CR number to show them with the result and in the PDF.</p><div><input id="whoCo" value="${esc(o.co)}" placeholder="Business name" autocomplete="organization"><input id="whoCr" value="${esc(o.cr)}" dir="ltr" inputmode="numeric" placeholder="CR number"></div></div>`}
function whoPrint(){const o=who();return o.co?'<b>'+esc(o.co)+'</b>'+(o.cr?'&nbsp;&nbsp; CR No.: <span dir="ltr">'+esc(o.cr)+'</span>':''):''}
document.addEventListener('focusout',e=>{if(e.target.id!=='whoCr'||!e.target.value.trim())return;const t=enD(e.target.value).trim().replace(/[\s\/\\._\u2010-\u2015\u2212]+/g,'-').replace(/[^\d-]/g,'').replace(/-+/g,'-').replace(/^-|-$/g,''),m=t.match(/^(\d+)-(\d+)$/);e.target.value=m?m[1]+'-'+parseInt(m[2],10):t;e.target.dispatchEvent(new Event('input',{bubbles:true}))});
document.addEventListener('input',e=>{if(e.target.id!=='whoCo'&&e.target.id!=='whoCr')return;if(e.target.id==='whoCr'){const v=enD(e.target.value);if(v!==e.target.value)e.target.value=v}QS.set(WHO,{co:document.getElementById('whoCo').value.trim(),cr:document.getElementById('whoCr').value.trim()});const h=document.querySelector('[data-who-print]');if(h)h.innerHTML=whoPrint()});
/* ===== التنقل ===== */
window.SVfirst=firstName;
function syncName(){const n=document.querySelector('.signin.is-in span');if(n)n.textContent=firstName(ownerName())}
let LASTK='';function render(){syncName();const k0=location.hash.slice(1),k=k0==='main'?LASTK:k0,x=Object.prototype.hasOwnProperty.call(TOOLS,k)?TOOLS[k]:null,root=$('#sv');
  if(k0==='main'&&root.children.length){const m=$('#main');if(m){m.tabIndex=-1;m.focus()}history.replaceState(null,'',location.pathname+(LASTK?'#'+LASTK:''));return}LASTK=k;
  if(k==='visas'&&!window.SVV){root.innerHTML='<div class="sv-load"></div>';svFail();return}
  if(k==='visas'&&window.SVV){document.title='My workers and visas | My services';window.SVV(root);scrollTo({top:0});return}
  if(!x){root.innerHTML=hub();document.title='My services | Qissa Business Services';return}
  document.title=`${x.t} | My services`;
  root.innerHTML=`<a class="sv-back" href="#">${ic('back')} Back to My services</a><div class="sv-th"><span class="sv-ic">${ic(x.i)}</span><div><h1>${x.t}${k==='forecast'?'<span class="sv-new"><i></i>New</span>':''}</h1><p>${x.h||x.s}</p><button type="button" class="sv-guide" data-guide>${ic('help')} User guide</button></div></div>
  <div class="sv-calc"><form class="sv-form" data-tool="${k}" novalidate>${FORMS[k]()}</form><div class="sv-res">${whoHtml()}<div id="out"></div><div class="sv-src"><span class="sv-conf ${CONF[k]}">${CONF[k]==='ok'?'Straight from the decision':'An estimate; we can check your case'}</span><p>${SRC[k]}</p><p class="sv-disc">${DISC}</p></div>
  <a class="btn btn--yellow sv-wa" href="https://wa.me/97338177593?text=${encodeURIComponent('Hello, I used “'+x.t+'” on the Qissa website and I have a question.')}" target="_blank" rel="noopener">${ic('wa')} Chat on WhatsApp</a><p class="sv-wa-note">A WhatsApp message opens with your figures and the result, and you can edit it before sending.</p><div class="sv-acts"><button type="button" class="sv-act" data-pdf>${ic('doc')} Save as PDF</button><button type="button" class="sv-act" data-share>${ic('share')} Share</button></div></div></div><div class="sv-print"><img src="/assets/img/qissa-logo-s.png" alt=""><div><small class="sv-print-co" data-who-print>${whoPrint()}</small><b>Qissa Business Services</b><small>${x.t} · ${new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})} · WhatsApp: 38177593 · qissabusiness.com</small></div></div><a class="sv-back sv-back--end" href="#">${ic('back')} Back to My services</a>`;
  const F=root.querySelector('[data-tool]');const T=iso(NOW);F.querySelectorAll('input:not([type=radio]):not([type=checkbox])').forEach(i=>{if(i.value===''||i.value===T)return;i.dataset.eg=i.value;i.value=''});F.insertAdjacentHTML('afterbegin','<p class="sv-eg-ask">Enter your figures to see the result. <button type="button" data-eg-fill>Not sure what to enter? Show an example</button></p>');if(loadIn(F))root.querySelector('.sv-form').insertAdjacentHTML('afterbegin','<p class="sv-mem">We restored the last figures you entered. <button type="button" data-reset-in>Start over</button></p>');
  run();scrollTo({top:0});addJump()}
function addJump(){document.querySelectorAll('.sv-jump').forEach(x=>x.remove());const a=document.createElement('a');a.className='sv-jump';a.href='#out';a.setAttribute('aria-label','Go to result');a.innerHTML='<span class="sv-jl"></span><b class="sv-jv"></b><i aria-hidden="true">↓</i>';a.addEventListener('click',e=>{e.preventDefault();document.querySelector('.sv-res')?.scrollIntoView({behavior:'smooth',block:'start'})});document.body.appendChild(a);
  let inView=false,typing=false;const upd=()=>a.classList.toggle('off',inView||typing);const io=new IntersectionObserver(es=>es.forEach(x=>{inView=x.isIntersecting;upd()}),{threshold:.15});const r=document.querySelector('.sv-res');r&&io.observe(r);
  const fi=e=>{if(e.target.matches('input:not([type=radio]):not([type=checkbox]),select')){typing=true;upd()}},fo=()=>{typing=false;setTimeout(upd,60)};document.addEventListener('focusin',fi);document.addEventListener('focusout',fo);
  syncJump();addEventListener('hashchange',()=>{a.remove();io.disconnect();document.removeEventListener('focusin',fi);document.removeEventListener('focusout',fo)},{once:true})}
function syncJump(){const a=document.querySelector('.sv-jump');if(!a)return;const g=document.querySelector('#out .sv-big'),vs=document.querySelector('#out .sv-vs b'),h=document.querySelector('#out .sv-rh span');const v=g?g.textContent:vs?vs.textContent:'';const j=document.querySelector('#out [data-jl]'),eg=document.querySelector('.sv-egtag');a.classList.toggle('none',!v);a.querySelector('.sv-jl').textContent=(eg?'Example: ':'')+(j?j.dataset.jl:h?h.textContent:'Result');a.querySelector('.sv-jv').textContent=j?j.dataset.jv:v;a.classList.toggle('pulse',true);setTimeout(()=>a.classList.remove('pulse'),400)}
// يحفظ آخر أرقام كتبها في كل حاسبة
const MEM='in:';function saveIn(f){try{const o={};[...f.elements].forEach(e=>{if(!e.name)return;if(e.type==='radio'){if(e.checked)o[e.name]=e.value}else if(e.type==='checkbox')o[e.name]=e.checked;else o[e.name]=e.dataset.egf?'':e.value});QS.set(MEM+f.dataset.tool,o)}catch(_){}}
function loadIn(f){try{const o=QS.get(MEM+f.dataset.tool);if(!o)return false;[...f.elements].forEach(e=>{if(!(e.name in o))return;if(e.type==='radio')e.checked=e.value===o[e.name];else if(e.type==='checkbox')e.checked=!!o[e.name];else e.value=o[e.name]});[...f.querySelectorAll('details')].forEach(d=>{if([...d.querySelectorAll('input')].some(i=>i.type==='checkbox'?i.checked:false))d.open=true});return true}catch(_){return false}}
function resetIn(){const f=document.querySelector('[data-tool]');if(!f)return;QS.del(MEM+f.dataset.tool);render()}
function run(){const f=document.querySelector('[data-tool]');if(!f)return;
  f.querySelectorAll('[data-only]').forEach(e=>{const o=e.dataset.only,[n,v]=o.includes('=')?o.split('='):[o[0],o.slice(1)];e.hidden=String(val(f,n))!==v});
  const miss=[...f.querySelectorAll('input[data-eg]')].filter(i=>!i.closest('[hidden]')&&String(i.value).trim()==='');
  if(miss.length){$('#out').innerHTML=`<div class="sv-wait"><b>${miss.length===1?'1 field left':miss.length+' fields left'}</b><p>Fill in the fields, and the result appears here straight away.</p><button type="button" class="btn btn--yellow" data-eg-fill>Show an example</button></div>`;delete f.dataset.shown;syncJump();document.querySelectorAll('.sv-act').forEach(b=>{b.disabled=true});f.dataset.loaded=1;return}
  document.querySelectorAll('.sv-act').forEach(b=>{b.disabled=false});
  try{$('#out').innerHTML=CALC[f.dataset.tool](f)}catch(err){$('#out').innerHTML='<p class="sv-empty">Something went wrong. Try other figures.</p>';console.error(err)}
  if(!f.dataset.shown){f.dataset.shown=1;const o=$('#out');o.classList.add('in');setTimeout(()=>o.classList.remove('in'),300)}if(f.querySelector('[data-egf]'))$('#out').insertAdjacentHTML('afterbegin','<div class="sv-egtag"><b>An example, not your numbers</b><button type="button" data-eg-clear>Clear the example</button></div>');syncJump();const eg=[...f.querySelectorAll('input[data-eg]')];if(f.dataset.loaded&&!(eg.length&&eg.every(i=>i.dataset.egf||i.value==='')))saveIn(f);f.dataset.loaded=1;
  const wa=$('.sv-wa');if(wa)wa.href='https://wa.me/97338177593?text='+encodeURIComponent(waText(f))}
// رسالة واتساب جاهزة فيها اللي كتبه العميل والنتيجة، عشان الفريق ما يحتاج يسأله من أول
function waText(f){const k=f.dataset.tool,t=x=>String(x||'').replace(/\s+/g,' ').trim(),L=[`Hello, I used “${TOOLS[k].t}” on the Qissa website and I have a question.`,''];
  f.querySelectorAll('.sv-f,.sv-chk').forEach(b=>{if(b.closest('[hidden]')||b.closest('details:not([open])'))return;
    if(b.matches('.sv-chk')){if(b.querySelector('input').checked)L.push('✓ '+t(b.textContent));return}
    let sub=b.previousElementSibling;while(sub&&!sub.matches('.sv-sub'))sub=sub.previousElementSibling;if(!sub&&b.parentElement.matches('.sv-2')){sub=b.parentElement.previousElementSibling;while(sub&&!sub.matches('.sv-sub'))sub=sub.previousElementSibling}
    const lab=(sub?t(sub.textContent)+', ':'')+t((b.querySelector('label,.sv-l')||{}).textContent).replace(/[؟?]\s*$/,''),r=b.querySelector('input[type=radio]:checked'),i=b.querySelector('input:not([type=radio])'),u=b.querySelector('.sv-unit span');
    const v=r?t(r.nextElementSibling.textContent):i?t(i.value)+(u?' '+t(u.textContent):''):'';if(lab&&v)L.push(`${lab}: ${v}`)});
  const h=$('#out .sv-rh span'),g=$('#out .sv-big'),vs=[...document.querySelectorAll('#out .sv-vs>div')];if(f.querySelector('[data-egf]'))L.push('','(These are example numbers, not mine)');if(g)L.push('',`Result: ${t(h&&h.textContent)} ${t(g.textContent)}`);else if(vs.length)L.push('',`Result: ${t(h&&h.textContent)}: `+vs.map(d=>t(d.querySelector('small').textContent)+' '+t(d.querySelector('b').textContent)).join(', '));return L.join('\n')}
// التقرير اللي يتشارك: نفس اللي على الشاشة، الخانات ثم النتيجة ثم التفصيل
function shareCalc(f){const t=e=>e?e.textContent.replace(/\s+/g,' ').trim():'',k=f.dataset.tool,o=who(),text=waText(f).replace(/^Hello, I used/,'I calculated this with').replace(' and I have a question.','.')+'\n\n'+DISC.replace(/ <a.*/,'')+'\nqissabusiness.com',sec=(h,s,g)=>({h,rows:[...document.querySelectorAll(s)].map(g)});
  const inp=waText(f).split('\n\n')[1]?.split('\n').map(l=>{const i=l.lastIndexOf(': ');return i<0?[l,'']:[l.slice(0,i),l.slice(i+2)]})||[];
  QShare({title:TOOLS[k].t,co:o.co,cr:o.cr,file:'qissa-'+k,text,tag:t($('#out .sv-egtag b')),bigT:t($('#out .sv-rh span')),big:t($('#out .sv-big')),note:t($('.sv-src p'))+' '+DISC.replace(/ <a.*/,''),
   sections:[{h:'What you entered',rows:inp},sec(t($('#out .sv-rh span')),'#out .sv-vs>div',d=>[t(d.querySelector('small')),t(d.querySelector('b'))]),sec('Total each year','#out .sv-bar',d=>[t(d.querySelector('span')),t(d.querySelector('b'))+'\u00a0BD']),
   ...[...document.querySelectorAll('#out .sv-box')].map(b=>({h:t(b.querySelector(':scope>b'))||'Breakdown',rows:[...b.querySelectorAll('.sv-lines>div,.sv-mid')].map(d=>d.matches('.sv-mid')?[t(d),'']:[t(d.querySelector('span')),t(d.querySelector('b'))])}))]})}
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
