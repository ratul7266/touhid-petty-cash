// Touhid Enterprise - Petty Cash (TypeScript version)
// Compile: npx tsc --target es2020 --lib es2020,dom --strict petty-cash.ts

type Lang='bn'|'en';
type TxType='inc'|'exp';
type Role='admin'|'staff';
interface Tx{id:number;type:TxType;date:string;cat:number;desc:string;amt:number;who?:string;ref?:string;rem?:string;method?:string}
interface Dict{ci:string[];ce:string[];titles:Record<string,string>;[k:string]:any}
interface Company{name:string;addr:string;phone:string;mail:string}
interface AuditRow{t:string;u:string;a:string;d:string}

const T:Record<Lang,Dict>={bn:{nSet:"সেটিংস",tCo:"প্রতিষ্ঠান",tUs:"ইউজার",tPw:"পাসওয়ার্ড",tAu:"অডিট লগ",tBk:"ব্যাকআপ",coName:"প্রতিষ্ঠানের নাম",coAddr:"ঠিকানা (ফাঁকা রাখলে ডিফল্ট)",coPhone:"মোবাইল",coMail:"ইমেইল",obal:"প্রারম্ভিক ব্যালেন্স (৳)",saved2:"সেটিংস সংরক্ষিত হয়েছে",role:"ভূমিকা",addU:"ইউজার যোগ করুন",oldP:"বর্তমান পাসওয়ার্ড",newP:"নতুন পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)",newP2:"নতুন পাসওয়ার্ড আবার",pwOk:"পাসওয়ার্ড বদলানো হয়েছে",pwBad:"বর্তমান পাসওয়ার্ড ভুল অথবা নতুন দুটি মেলেনি",uex:"এই ইউজারনেম আগে থেকেই আছে",mkBk:"ব্যাকআপ তৈরি",dlBk:"ফাইল ডাউনলোড",rsBk:"ব্যাকআপ থেকে ফেরত আনুন",bkNote:"ব্যাকআপ তৈরি করে লেখাটি কপি করে নিরাপদ জায়গায় রাখুন। ফেরত আনতে নিচের ঘরে পেস্ট করে বোতাম চাপুন।",restored:"ফেরত আনা হয়েছে",badBk:"ব্যাকআপ পড়া যায়নি",tmK:"সময়",actK:"কাজ",yes:"হ্যাঁ",no:"না",autoBk:"প্রতিদিন স্বয়ংক্রিয় ব্যাকআপ ডাটাবেজ চালু হলে কাজ করবে।",delU:"এই ইউজার মুছে ফেলবেন?",phint:"প্রিন্ট না খুললে: পেজের Export → PDF চাপুন, অথবা petty-cash.html ফাইল ডাউনলোড করে Chrome-এ খুলে প্রিন্ট দিন।",nCalc:"ক্যালকুলেটর",logout:"লগআউট",hi:"স্বাগতম",hSub:"আজকের নগদ হিসাব এক নজরে",hMon:"এই মাসের উদ্বৃত্ত",byCat:"খাত অনুযায়ী ব্যয়",addr:"১/১, স্টেশন রোড, টঙ্গী, গাজীপুর।",ltitle:"লগইন",lbtn:"লগইন করুন",lhint:"",lerr:"ইউজারনেম বা পাসওয়ার্ড ভুল",luser:"ইউজারনেম",lpass:"পাসওয়ার্ড",admin:"অ্যাডমিন",staff:"স্টাফ",vNo:"ভাউচার নং",vInc:"আয় ভাউচার",vExp:"ব্যয় ভাউচার",recv:"গ্রহীতা",cls:"বন্ধ করুন",useAmt:"পরিমাণের ঘরে বসান",cno:"এখন কোনো পরিমাণের ঘর খোলা নেই",nDash:"ড্যাশবোর্ড",nInc:"আয় এন্ট্রি",nExp:"ব্যয় এন্ট্রি",nTx:"লেনদেন",nRep:"রিপোর্ট",nCf:"স্টেটমেন্ট",nCash:"ক্যাশ যাচাই",nTheme:"ডার্ক / লাইট",user:"অ্যাডমিন",
tInc:"মোট আয়",tExp:"মোট ব্যয়",tBal:"ব্যালেন্স",todayI:"আজকের আয়",todayE:"আজকের ব্যয়",monI:"মাসিক আয়",monE:"মাসিক ব্যয়",chart:"আয় বনাম ব্যয় (মাসিক)",recent:"সর্বশেষ লেনদেন",
demo:"নমুনা ডেটা দেখানো হচ্ছে। প্রকৃত হিসাব ডাটাবেজ থেকে আসবে।",fDate:"তারিখ",fCat:"খাত",fDesc:"বিবরণ",fAmt:"টাকার পরিমাণ (৳)",fFrom:"যার কাছ থেকে প্রাপ্ত",fTo:"যাকে প্রদান",fRef:"রেফারেন্স / ভাউচার নং",fVou:"ভাউচার নং",fMethod:"পেমেন্ট পদ্ধতি",fRem:"মন্তব্য",
save:"সংরক্ষণ করুন",saveP:"সংরক্ষণ ও প্রিন্ট",search:"খুঁজুন",adminDel:"শুধু অ্যাডমিন লেনদেন মুছতে পারবেন। মুছার আগে নিশ্চিতকরণ চাওয়া হবে।",from:"শুরুর তারিখ",to:"শেষ তারিখ",type:"ধরন",show:"দেখান",print:"A4 প্রিন্ট",
open:"প্রারম্ভিক ব্যালেন্স",close:"সমাপনী ব্যালেন্স",prep:"প্রস্তুতকারী",chk:"হিসাবরক্ষক",owner:"মালিক",sysCash:"সফটওয়্যারের নগদ",realCash:"হাতে থাকা প্রকৃত নগদ",verify:"মিলিয়ে দেখুন",
all:"সব খাত",inc:"আয়",exp:"ব্যয়",both:"সব লেনদেন",view:"দেখুন",edit:"সম্পাদনা",del:"মুছুন",date:"তারিখ",cat:"খাত",desc:"বিবরণ",ti:"আয়",te:"ব্যয়",rb:"ব্যালেন্স",part:"বিবরণ",
saved:"লেনদেন সংরক্ষিত হয়েছে",confirm:"এই লেনদেন মুছে ফেলবেন?",deleted:"লেনদেন মুছে ফেলা হয়েছে",match:"মিলেছে! কোনো পার্থক্য নেই।",diff:"পার্থক্য: ",
ci:["বুকিং","ডেলিভারি","কন্ডিশন","পলি বিক্রয়","অন্যান্য আয়"],
ce:["ঘর ভাড়া","পেমেন্ট প্রদান","কন্ডিশন প্রদান","চার্জ প্রদান","দান ও খয়রাত","বকশিষ ও চাঁদা","বেতন","লেবার খরচ","আপ্যায়ন","ছাপা ও মনিহারী","মেরামত","মালিকের উত্তোলন","অন্যান্য"],titles:{set:"সেটিংস",dash:"Petty Cash Management",inc:"আয় এন্ট্রি",exp:"ব্যয় এন্ট্রি",tx:"লেনদেন",rep:"রিপোর্ট",cf:"স্টেটমেন্ট",cash:"ক্যাশ যাচাই"}},
en:{nSet:"Settings",tCo:"Company",tUs:"Users",tPw:"Password",tAu:"Audit Log",tBk:"Backup",coName:"Company name",coAddr:"Address (leave empty for default)",coPhone:"Mobile",coMail:"Email",obal:"Opening balance (৳)",saved2:"Settings saved",role:"Role",addU:"Add user",oldP:"Current password",newP:"New password (at least 6 characters)",newP2:"Repeat new password",pwOk:"Password changed",pwBad:"Current password is wrong or the new ones do not match",uex:"This username already exists",mkBk:"Create backup",dlBk:"Download file",rsBk:"Restore from backup",bkNote:"Create a backup, copy the text and keep it somewhere safe. To restore, paste it in the box below and press the button.",restored:"Restored",badBk:"Could not read the backup",tmK:"Time",actK:"Action",yes:"Yes",no:"No",autoBk:"Daily automatic backup will work once the database is connected.",delU:"Delete this user?",phint:"If print does not open: use the page's Export → PDF, or download petty-cash.html and open it in Chrome to print.",nCalc:"Calculator",logout:"Logout",hi:"Welcome",hSub:"Today's cash position at a glance",hMon:"This month's surplus",byCat:"Expense by category",addr:"1/1, Station Road, Tongi, Gazipur.",ltitle:"Login",lbtn:"Log in",lhint:"",lerr:"Wrong username or password",luser:"Username",lpass:"Password",admin:"Admin",staff:"Staff",vNo:"Voucher No",vInc:"Income Voucher",vExp:"Expense Voucher",recv:"Receiver",cls:"Close",useAmt:"Put in Amount field",cno:"No amount field is open right now",nDash:"Dashboard",nInc:"Income Entry",nExp:"Expense Entry",nTx:"Transactions",nRep:"Reports",nCf:"Statement",nCash:"Cash Verification",nTheme:"Dark / Light",user:"Admin",
tInc:"Total Income",tExp:"Total Expense",tBal:"Balance",todayI:"Today's Income",todayE:"Today's Expense",monI:"Monthly Income",monE:"Monthly Expense",chart:"Income vs Expense (monthly)",recent:"Recent Transactions",
demo:"Showing sample data. Real figures will come from the database.",fDate:"Date",fCat:"Category",fDesc:"Description",fAmt:"Amount (৳)",fFrom:"Received From",fTo:"Paid To",fRef:"Reference / Voucher No",fVou:"Voucher No",fMethod:"Payment Method",fRem:"Remarks",
save:"Save",saveP:"Save & Print",search:"Search",adminDel:"Only Admin can delete a transaction. A confirmation is asked first.",from:"From Date",to:"To Date",type:"Type",show:"Show",print:"Print A4",
open:"Opening Balance",close:"Closing Balance",prep:"Prepared by",chk:"Accountant",owner:"Owner",sysCash:"Cash per software",realCash:"Actual cash in hand",verify:"Verify",
all:"All categories",inc:"Income",exp:"Expense",both:"All transactions",view:"View",edit:"Edit",del:"Delete",date:"Date",cat:"Category",desc:"Description",ti:"Income",te:"Expense",rb:"Balance",part:"Particulars",
saved:"Transaction saved",confirm:"Delete this transaction?",deleted:"Transaction deleted",match:"Matched. No difference.",diff:"Difference: ",
ci:["Booking","Delivery","Condition","Poly Sales","Other Income"],
ce:["House Rent","Payment","Condition Payment","Charge Payment","Donation & Charity","Tips & Subscription","Salary","Labor Cost","Hospitality","Printing & Stationery","Repair & Maintenance","Owner Withdrawal","Others"],titles:{set:"Settings",dash:"Petty Cash Management",inc:"Income Entry",exp:"Expense Entry",tx:"Transactions",rep:"Reports",cf:"Statement",cash:"Cash Verification"}}};
let L:Lang='bn',tab:string='dash',data:Tx[]=[];

// ---- Server API (PHP + MySQL) ----
let CSRF='';
interface ApiRes{ok:boolean;err?:string;[k:string]:any}
async function api(a:string,body:Record<string,unknown>={}):Promise<ApiRes>{
  const r=await fetch('/api/'+encodeURIComponent(a),{method:'POST',credentials:'same-origin',
    headers:{'Content-Type':'application/json','X-CSRF':CSRF},body:JSON.stringify(body)});
  let j:ApiRes;try{j=await r.json()}catch(e){j={ok:false,err:'Bad server response'}}
  if(!r.ok||!j.ok)throw new Error(j.err||('HTTP '+r.status));
  return j;
}
const fail=(e:unknown)=>toast(e instanceof Error?e.message:String(e));
function applyState(st:ApiRes){
  CSRF=st.csrf||CSRF;
  data=st.data||[];
  Object.assign(CO,st.co||{});
  $('#ob').value=String(st.ob??0);
  US={};(st.users||[]).forEach((u:{username:string;role:Role})=>{US[u.username]=['',u.role]});
}
async function loadAudit(){try{const j=await api('audit');AUD.length=0;AUD.push(...(j.rows as AuditRow[]));auditT()}catch(e){fail(e)}}
const $=<E extends HTMLElement=HTMLInputElement>(s:string):E=>document.querySelector(s) as E,$$=<E extends HTMLElement=HTMLElement>(s:string):E[]=>[...document.querySelectorAll<E>(s)];
const NF=()=>new Intl.NumberFormat(L==='bn'?'bn-BD':'en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const tk=(n:number)=>'৳ '+NF().format(n), t=(k:string):any=>T[L][k];
const cname=(x:Tx):string=>T[L][x.type==='inc'?'ci':'ce'][x.cat];
const sum=(a:Tx[],ty:TxType)=>a.filter(x=>x.type===ty).reduce((s,x)=>s+x.amt,0);
const TODAY='2026-12-16',MON='2026-12';
let toastH=0;
function toast(m:string,ms?:number){const e=$('#toast');e.textContent=m;e.style.display='block';clearTimeout(toastH);toastH=window.setTimeout(()=>e.style.display='none',ms||2200)}
function opts(el:HTMLElement,arr:string[],all?:boolean){el.innerHTML=(all?`<option value="">${t('all')}</option>`:'')+arr.map((n,i)=>`<option value="${i}">${n}</option>`).join('')}
function render(){
  document.documentElement.lang=L;
  $$('[data-k]').forEach(e=>e.textContent=t(e.dataset.k??''));
  $('#title').textContent=T[L].titles[tab];$('#lang').textContent=L==='bn'?'English':'বাংলা';
  opts($('#catInc'),t('ci'));opts($('#catExp'),t('ce'));
  const qc=$('#qcat'),v=qc.value;qc.innerHTML=`<option value="">${t('all')}</option>`+(t('ci') as string[]).map((n:string,i:number)=>`<option value="inc${i}">${t('inc')}: ${n}</option>`).join('')+(t('ce') as string[]).map((n:string,i:number)=>`<option value="exp${i}">${t('exp')}: ${n}</option>`).join('');qc.value=v;
  const rt=$('#rty'),rv=rt.value||'both';rt.innerHTML=['both','inc','exp'].map(k=>`<option value="${k}">${t(k)}</option>`).join('');rt.value=rv;
  const I=sum(data,'inc'),E=sum(data,'exp');
  $('#sInc').textContent=tk(I);$('#sExp').textContent=tk(E);$('#sBal').textContent=tk(I-E);
  const td=data.filter(x=>x.date===TODAY),mo=data.filter(x=>x.date.startsWith(MON));
  $('#mTI').textContent=tk(sum(td,'inc'));$('#mTE').textContent=tk(sum(td,'exp'));$('#mMI').textContent=tk(sum(mo,'inc'));$('#mME').textContent=tk(sum(mo,'exp'));
  const sorted=[...data].sort((a,b)=>b.date.localeCompare(a.date)||b.id-a.id);
  $('#recent').innerHTML=`<tr><th>${t('date')}</th><th>${t('cat')}</th><th class="r">৳</th></tr>`+sorted.slice(0,10).map(x=>`<tr style="cursor:pointer" onclick="showV(${x.id})"><td>${x.date.slice(5)}</td><td>${cname(x)}</td><td class="r ${x.type==='inc'?'i':'e'}">${x.type==='inc'?'+':'−'}${NF().format(x.amt)}</td></tr>`).join('');
  chart();txList();repList();cfList();extra();$('#sysC').value=tk(I-E+Number($('#ob').value||0));
}
function chart(){
  const ms=['2026-10','2026-11','2026-12'],mx=Math.max(...ms.map(m=>Math.max(sum(data.filter(x=>x.date.startsWith(m)),'inc'),sum(data.filter(x=>x.date.startsWith(m)),'exp'))),1);
  let s='<line x1="20" y1="170" x2="410" y2="170" stroke="var(--line)"/>';
  ms.forEach((m,i)=>{const d=data.filter(x=>x.date.startsWith(m)),a=sum(d,'inc')/mx*140,b=sum(d,'exp')/mx*140,x=50+i*125;
    s+=`<rect x="${x}" y="${170-a}" width="34" height="${a}" rx="3" fill="var(--inc)"/><rect x="${x+38}" y="${170-b}" width="34" height="${b}" rx="3" fill="var(--exp)"/><text x="${x+36}" y="190" text-anchor="middle" font-size="12" fill="var(--mut)">${m.slice(5)}</text>`});
  $('#chart').innerHTML=s+`<rect x="20" y="6" width="10" height="10" fill="var(--inc)"/><text x="34" y="15" font-size="11" fill="var(--mut)">${t('inc')}</text><rect x="90" y="6" width="10" height="10" fill="var(--exp)"/><text x="104" y="15" font-size="11" fill="var(--mut)">${t('exp')}</text>`;
}
function txList(){
  const q=$('#q').value.toLowerCase(),c=$('#qcat').value;
  const rows=[...data].sort((a,b)=>b.date.localeCompare(a.date)||b.id-a.id).filter(x=>(!c||c===x.type+x.cat)&&(!q||(x.desc+cname(x)+x.amt+x.date).toLowerCase().includes(q)));
  $('#txt').innerHTML=`<tr><th>${t('date')}</th><th>${t('cat')}</th><th>${t('desc')}</th><th class="r">৳</th><th></th></tr>`+rows.map(x=>`<tr><td>${x.date}</td><td>${cname(x)}</td><td>${x.desc||''}</td><td class="r ${x.type==='inc'?'i':'e'}">${NF().format(x.amt)}</td><td class="r"><button class="btn alt sm" onclick="showV(${x.id})">${t('view')}</button>${ROLE==='admin'?` <button class="btn alt sm" onclick="del(${x.id})">${t('del')}</button>`:''}</td></tr>`).join('');
}
function range(a:string,b:string){return data.filter(x=>(!a||x.date>=a)&&(!b||x.date<=b))}
function repList(){
  const ty=$('#rty').value,r=range($('#rf').value,$('#rt').value).filter(x=>ty==='both'||x.type===ty).sort((a,b)=>a.date.localeCompare(b.date));
  $('#rtab').innerHTML=`<tr><th>${t('date')}</th><th>${t('cat')}</th><th>${t('desc')}</th><th class="r">${t('ti')}</th><th class="r">${t('te')}</th></tr>`+r.map(x=>`<tr><td>${x.date}</td><td>${cname(x)}</td><td>${x.desc||''}</td><td class="r i">${x.type==='inc'?NF().format(x.amt):''}</td><td class="r e">${x.type==='exp'?NF().format(x.amt):''}</td></tr>`).join('')+`<tr><th colspan="3">Total</th><th class="r i">${NF().format(sum(r,'inc'))}</th><th class="r e">${NF().format(sum(r,'exp'))}</th></tr>`;
}
function cfList(){
  const a=$('#cf1').value||'2026-12-01',b=$('#cf2').value||'2026-12-31',ob=Number($('#ob').value||0);
  const before=data.filter(x=>x.date<a),open=ob+sum(before,'inc')-sum(before,'exp'),r=range(a,b).filter(x=>x.date>=a).sort((x,y)=>x.date.localeCompare(y.date));
  $('#cfPeriod').textContent=a.split('-').reverse().join('-')+' → '+b.split('-').reverse().join('-');
  let bal=open;
  $('#cft').innerHTML=`<tr><th>${t('date')}</th><th>${t('part')}</th><th class="r">${t('ti')}</th><th class="r">${t('te')}</th><th class="r">${t('rb')}</th></tr><tr><td colspan="4"><b>${t('open')}</b></td><td class="r"><b>${NF().format(open)}</b></td></tr>`+r.map(x=>{bal+=x.type==='inc'?x.amt:-x.amt;return`<tr><td>${x.date.slice(5)}</td><td>${cname(x)}${x.desc?' – '+x.desc:''}</td><td class="r i">${x.type==='inc'?NF().format(x.amt):''}</td><td class="r e">${x.type==='exp'?NF().format(x.amt):''}</td><td class="r">${NF().format(bal)}</td></tr>`}).join('')+`<tr><th colspan="2">${t('close')}</th><th class="r i">${NF().format(sum(r,'inc'))}</th><th class="r e">${NF().format(sum(r,'exp'))}</th><th class="r">${NF().format(bal)}</th></tr>`;
}
function del(id:number){const x=data.find(y=>y.id===id);ask(t('confirm'),async()=>{try{await api('tx_del',{id})}catch(err){return fail(err)}data=data.filter(y=>y.id!==id);log('Delete',x?(x.type+' '+x.date+' ৳'+x.amt+' '+(x.desc||'')):id);render();toast(t('deleted'))})}
function go(n:string){tab=n;if(n==="set")fillSet();$$('.sec').forEach(s=>s.classList.toggle('on',s.id===n));$$('aside button[data-t]').forEach(b=>b.classList.toggle('on',b.dataset.t===n));$('#title').textContent=T[L].titles[n]}
$$('aside button[data-t]').forEach(b=>b.onclick=()=>go(b.dataset.t??'dash'));
$('#lang').onclick=()=>{L=L==='bn'?'en':'bn';render()};
$('#theme').onclick=()=>{const r=document.documentElement,d=r.dataset.theme?r.dataset.theme==='dark':matchMedia('(prefers-color-scheme:dark)').matches;r.dataset.theme=d?'light':'dark'};
const setDate=(f:HTMLFormElement)=>{const el=f.elements.namedItem('date') as HTMLInputElement|null;if(el)el.value=TODAY};
$$<HTMLFormElement>('form').forEach(f=>{setDate(f);f.onsubmit=async e=>{e.preventDefault();const d=new FormData(f);
  const it:Tx={id:0,type:f.dataset.type as TxType,date:String(d.get('date')),cat:+(d.get('cat')??0),desc:String(d.get('desc')??''),amt:+(d.get('amt')??0),who:String(d.get('who')??''),ref:String(d.get('ref')??''),rem:String(d.get('rem')??''),method:String(d.get('method')??'')};try{const j=await api('tx_add',{type:it.type,date:it.date,cat:it.cat,desc:it.desc,amt:it.amt,who:it.who,ref:it.ref,rem:it.rem,method:it.method});it.id=j.id}catch(err){return fail(err)}data.push(it);log('Add',it.type+' '+it.date+' ৳'+it.amt+' '+(it.desc||''));const pp=f.dataset.pp;delete f.dataset.pp;f.reset();setDate(f);render();toast(t('saved'));if(pp)showV(it.id)}});
$$('[data-print]').forEach(b=>b.onclick=()=>{const f=b.closest('form');if(f&&f.reportValidity()){f.dataset.pp='1';f.requestSubmit()}});
['q','qcat'].forEach(i=>$('#'+i).oninput=txList);$('#rgo').onclick=repList;['cf1','cf2','ob'].forEach(i=>$('#'+i).oninput=()=>{cfList();$('#sysC').value=tk(sum(data,'inc')-sum(data,'exp')+Number($('#ob').value||0))});
$('#verify').onclick=()=>{const sys=sum(data,'inc')-sum(data,'exp')+Number($('#ob').value||0),d=Number($('#realC').value||0)-sys;$('#vres').textContent=d===0?t('match'):t('diff')+tk(d);$('#vres').className=d===0?'i':'e'};
$('#csv').onclick=()=>{const r=[...$<HTMLTableElement>('#rtab').rows].map(x=>[...x.cells].map(c=>'"'+c.textContent+'"').join(',')).join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+r],{type:'text/csv'}));a.download='report.csv';a.click()};

const _pr=window.print.bind(window);window.print=()=>{try{_pr()}catch(e){}toast(t('phint'),7000)};
let USER='',ROLE:Role|''='';const LOGO=$<HTMLImageElement>('.brand img').src;
let US:Record<string,[string,Role]>={};
const lh=()=>`<div class="lh"><img class="lg" src="${LOGO}" alt=""><h3>${esc(CO.name)}</h3><div class="lc"><span>📍 ${esc(CO.addr||t('addr'))}</span><span>📞 ${esc(CO.phone)}</span><span>✉️ ${esc(CO.mail)}</span></div></div>`;
const PAL=['#b82025','#f28a2b','#e0b43a','#7a4a3a','#3b8f6a','#5b7fc4','#a9a0a0'];
function extra(){
  $$<HTMLImageElement>('img.lg').forEach(i=>i.src=LOGO);$$('.coN').forEach(e=>e.textContent=CO.name);$$('.coA').forEach(e=>e.textContent=CO.addr||t('addr'));$$('.coP').forEach(e=>e.textContent=CO.phone);$$('.coM').forEach(e=>e.textContent=CO.mail);$$('.adm').forEach(e=>e.style.display=ROLE==='admin'?'':'none');$$<HTMLOptionElement>('#nr option').forEach(o=>o.textContent=t(o.value));usersT();auditT();
  $('#userChip').textContent=USER?USER+' · '+t(ROLE):'';
  $('#hHi').textContent=t('hi')+(USER?', '+USER:'');
  $('#hDate').textContent=new Date(TODAY).toLocaleDateString(L==='bn'?'bn-BD':'en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  const mo=data.filter(x=>x.date.startsWith(MON));$('#hBal').textContent=tk(sum(mo,'inc')-sum(mo,'exp'));
  $('#lu').placeholder=t('luser');$('#lp').placeholder=t('lpass');$('#llang').textContent=L==='bn'?'English':'বাংলা';
  const ex=data.filter(x=>x.type==='exp'),tot=sum(ex,'exp')||1,by:Record<number,number>={};ex.forEach(x=>by[x.cat]=(by[x.cat]||0)+x.amt);
  const C=2*Math.PI*40;let s='',off=0,leg='';
  Object.entries(by).sort((a,b)=>b[1]-a[1]).forEach(([c,v],i)=>{const col=PAL[Math.min(i,6)],len=v/tot*C;
    s+=`<circle cx="60" cy="60" r="40" fill="none" stroke="${col}" stroke-width="18" stroke-dasharray="${len} ${C-len}" stroke-dashoffset="${-off}" transform="rotate(-90 60 60)"/>`;off+=len;
    leg+=`<div><i style="background:${col}"></i>${t('ce')[c]} <b>${Math.round(v/tot*100)}%</b></div>`});
  $('#donut').innerHTML=s+`<text x="60" y="64" text-anchor="middle" font-size="10" font-weight="700" fill="var(--ink)">৳ ${NF().format(tot).split('.')[0]}</text>`;$('#dleg').innerHTML=leg;
}
function showV(id:number){const x=data.find(y=>y.id===id);if(!x)return;const i=x.type==='inc';
  const row=(k:string,v?:string)=>v?`<tr><td style="color:var(--mut);width:38%">${t(k)}</td><td><b>${v}</b></td></tr>`:'';
  $('#vbody').innerHTML=lh()+`<h3 class="vt">${t(i?'vInc':'vExp')}</h3><table>`+row('vNo',(i?'INC-':'EXP-')+String(x.id).padStart(4,'0'))+row('fDate',x.date)+row('fCat',cname(x))+row('fDesc',x.desc)+row('fAmt',tk(x.amt))+row(i?'fFrom':'fTo',x.who)+(i?'':row('fMethod',x.method))+row(i?'fRef':'fVou',x.ref)+row('fRem',x.rem)+`</table><div class="sig"><div>${t('prep')}</div><div>${t('recv')}</div><div>${t('owner')}</div></div>`;
  $('#vm').classList.add('show');document.body.classList.add('pv')}
function closeV(){$('#vm').classList.remove('show');document.body.classList.remove('pv')}
function enter(u:string,role:Role){USER=u;ROLE=role;$('#login').classList.remove('show');render()}
$('#lf').onsubmit=async e=>{e.preventDefault();try{const st=await api('login',{u:$('#lu').value.trim().toLowerCase(),p:$('#lp').value});$('#lerr').textContent='';applyState(st);enter(st.user,st.role)}catch(err){const m=err instanceof Error?err.message:'';$('#lerr').textContent=(m===''||m==='Invalid login')?t('lerr'):m}};
$('#logout').onclick=async()=>{try{await api('logout')}catch(e){}USER='';ROLE='';data=[];AUD.length=0;US={};$('#lp').value='';$('#login').classList.add('show');go('dash');render();try{const st=await (await fetch('/api/bootstrap',{credentials:'same-origin'})).json();CSRF=st.csrf||''}catch(e){}};
$('#llang').onclick=()=>{L=L==='bn'?'en':'bn';render()};
const KEYS=['C','(',')','÷','7','8','9','×','4','5','6','−','1','2','3','+','⌫','0','.','='];
$('#ck').innerHTML=KEYS.map(k=>`<button class="${'÷×−+'.includes(k)?'op':k==='='?'eq':''}">${k}</button>`).join('');
function ceval(){const s=$('#cd').value.replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-').replace(/,/g,'');if(!s.trim())return 0;if(!/^[0-9+\-*/().\s]+$/.test(s))throw 0;const v=Function('"use strict";return ('+s+')')();if(!isFinite(v))throw 0;return +v.toFixed(8)}
function prev(){try{$('#cres').textContent=$('#cd').value?'= '+NF().format(ceval()):''}catch(e){$('#cres').textContent=''}}
$('#ck').onclick=e=>{const tg=e.target as HTMLElement;const k=tg.textContent??'';if(tg.tagName!=='BUTTON')return;const d=$('#cd');
  if(k==='C')d.value='';else if(k==='⌫')d.value=d.value.slice(0,-1);else if(k==='='){try{d.value=String(ceval())}catch(x){$('#cres').textContent='Error';return}}else d.value+=k;prev()};
$('#cd').oninput=prev;$('#cd').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();try{$('#cd').value=String(ceval());prev()}catch(x){$('#cres').textContent='Error'}}};
const tc=()=>{$('#calc').classList.toggle('show');if($('#calc').classList.contains('show'))$('#cd').focus()};
$('#fab').onclick=tc;$('#calcB').onclick=tc;
$('#cuse').onclick=()=>{const a=document.querySelector<HTMLInputElement>('.sec.on input[name=amt]');if(!a)return toast(t('cno'));try{a.value=String(ceval());toast('✓ '+a.value)}catch(e){}};

const CO:Company={name:'TOUHID ENTERPRISE',addr:'',phone:'01531327171',mail:'touhidenterpriseorg2@gmail.com'},AUD:AuditRow[]=[];
const esc=(s:unknown)=>String(s).replace(/[&<>"]/g,(c:string)=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'} as Record<string,string>)[c]);
function log(_a:string,_d?:string|number){/* audit entries are written by the server */}
function ask(m:string,cb:()=>void){$('#cmt').textContent=m;$('#cm').classList.add('show');$('#cmy').onclick=()=>{$('#cm').classList.remove('show');cb()};$('#cmn').onclick=()=>$('#cm').classList.remove('show')}
function pane(n:string){if(n==='au')void loadAudit();$$('.pane').forEach(e=>e.classList.toggle('on',e.id==='p-'+n));$$('.stabs button').forEach(b=>b.classList.toggle('on',b.dataset.p===n))}
function fillSet(){$('#cn').value=CO.name;$('#ca').value=CO.addr;$('#cp').value=CO.phone;$('#cmail').value=CO.mail;$('#obv').value=$('#ob').value;pane(ROLE==='admin'?'co':'pw')}
function usersT(){$('#ut').innerHTML=`<tr><th>${t('luser')}</th><th>${t('role')}</th><th></th></tr>`+Object.entries(US).map(([u,v])=>`<tr><td>${esc(u)}</td><td>${t(v[1])}</td><td class="r">${u===USER||u==='admin'?'':`<button class="btn alt sm" data-du="${esc(u)}">${t('del')}</button>`}</td></tr>`).join('')}
function auditT(){$('#at').innerHTML=`<tr><th>${t('tmK')}</th><th>${t('luser')}</th><th>${t('actK')}</th><th></th></tr>`+AUD.map(x=>`<tr><td>${x.t}</td><td>${esc(x.u)}</td><td>${esc(x.a)}</td><td>${esc(x.d)}</td></tr>`).join('')}
$('.stabs').onclick=e=>{const p=(e.target as HTMLElement).dataset.p;if(p)pane(p)};
$('#cof').onsubmit=async e=>{e.preventDefault();try{await api('settings_save',{name:$('#cn').value.trim(),addr:$('#ca').value.trim(),phone:$('#cp').value.trim(),mail:$('#cmail').value.trim(),ob:Number($('#obv').value||0)})}catch(err){return fail(err)}Object.assign(CO,{name:$('#cn').value.trim(),addr:$('#ca').value.trim(),phone:$('#cp').value.trim(),mail:$('#cmail').value.trim()});$('#ob').value=$('#obv').value||'0';$('#ob').dispatchEvent(new Event('input'));log('Settings','Company / opening balance');render();toast(t('saved2'))};
$('#uf').onsubmit=async e=>{e.preventDefault();const u=$('#nu').value.trim().toLowerCase();if(US[u])return toast(t('uex'));try{await api('user_add',{u,p:$('#np').value,role:$('#nr').value})}catch(err){return fail(err)}US[u]=['',$('#nr').value as Role];log('Add user',u+' ('+$('#nr').value+')');$<HTMLFormElement>('#uf').reset();render();toast(t('saved2'))};
$('#ut').onclick=e=>{const u=(e.target as HTMLElement).dataset.du;if(u)ask(t('delU'),async()=>{try{await api('user_del',{u})}catch(err){return fail(err)}delete US[u];log('Delete user',u);render()})};
$('#pf').onsubmit=async e=>{e.preventDefault();if($('#p1').value!==$('#p2').value)return toast(t('pwBad'));try{await api('pw_change',{op:$('#op').value,np:$('#p1').value})}catch(err){return toast(t('pwBad'))}log('Password changed');$<HTMLFormElement>('#pf').reset();toast(t('pwOk'))};
const mkBk=async()=>{try{const j=await api('backup');$('#bk').value=JSON.stringify(j.backup,null,1)}catch(e){fail(e)}};
$('#bmk').onclick=mkBk;
$('#bdl').onclick=async()=>{await mkBk();const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([$('#bk').value],{type:'application/json'}));a.download='touhid-backup-'+TODAY+'.json';a.click()};
$('#brs').onclick=()=>ask(t('rsBk')+'?',async()=>{let o:any;try{o=JSON.parse($('#bk').value);if(!Array.isArray(o.data))throw 0}catch(e){return toast(t('badBk'))}try{await api('restore',{backup:o});applyState(await (await fetch('/api/bootstrap',{credentials:'same-origin'})).json());render();toast(t('restored'))}catch(e){toast(t('badBk'))}});
(async()=>{try{const st=await (await fetch('/api/bootstrap',{credentials:'same-origin'})).json();CSRF=st.csrf||'';if(st.user){applyState(st);enter(st.user,st.role)}}catch(e){}})();
render();
