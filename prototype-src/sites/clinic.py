CLINIC = dict(
 id='clinic', file='nox-website-dental-clinic.html', name='Bright Smile Dental', emoji='🦷', addr='Eldoret, Kenya · sample clinic',
 desc='A prototype clinic website with appointment booking by date and time slot, doctor profiles, opening hours and WhatsApp confirmation. Built by NOX Digital.',
 dm='day', daybg='#f2f8fb', nightbg='#0c1317', cta='book', ctatxt='Book a visit',
 dayvars='--paper:#f2f8fb;--card:#ffffff;--ink:#12303b;--mute:#5d7580;--line:rgba(18,48,59,.13);--acc:#0b8a9d;--on:#fff;--shadow:0 24px 50px -30px rgba(18,48,59,.45)',
 nightvars='--paper:#0c1317;--card:#131d23;--ink:#e9f4f7;--mute:#8fa9b3;--line:rgba(233,244,247,.13);--acc:#2cc4d8;--on:#06222a;--shadow:0 24px 50px -30px #000',
 links='<a href="#services">Services</a><a href="#team">Dentists</a><a href="#book">Book</a><a href="#hours">Hours</a><a href="#faq">FAQ</a>',
 wamsg='Hi NOX Digital, I tried the clinic website prototype and I would like one for my practice.',
 css='''
.hero{background:radial-gradient(90% 80% at 90% 0%,color-mix(in srgb,var(--acc) 22%,transparent),transparent 60%)}
.hg{display:grid;grid-template-columns:1.1fr .9fr;gap:40px;align-items:center}
.tooth{aspect-ratio:1;max-width:420px;margin-inline:auto;border-radius:44% 56% 52% 48%/48% 46% 54% 52%;background:linear-gradient(145deg,color-mix(in srgb,var(--acc) 30%,var(--card)),var(--card));border:1px solid var(--line);display:grid;place-items:center;font-size:clamp(100px,18vw,200px);box-shadow:var(--shadow);animation:fl 6s ease-in-out infinite}@keyframes fl{50%{transform:translateY(-10px) rotate(2deg)}}
.badge{display:inline-flex;gap:8px;align-items:center;padding:7px 14px;border-radius:99px;font-weight:700;font-size:14px;background:var(--card);border:1px solid var(--line)}.dot{width:9px;height:9px;border-radius:50%;background:#bbb}.dot.on{background:#1fbf6b;box-shadow:0 0 0 4px rgba(31,191,107,.25)}
.svc{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}.svc .em{font-size:34px}.svc .pr{font:800 18px "Bricolage Grotesque",system-ui,sans-serif;white-space:nowrap}.svc small{color:var(--mute)}
.doc{text-align:center}.doc .av{width:92px;height:92px;border-radius:50%;margin:0 auto 12px;display:grid;place-items:center;font-size:44px;background:linear-gradient(145deg,var(--acc),color-mix(in srgb,var(--acc) 40%,#fff))}
.steps{display:grid;gap:22px;grid-template-columns:1.25fr .75fr;align-items:start}
.sv-sel{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px}.sv-sel button{padding:11px;border:1.5px solid var(--line);border-radius:14px;background:var(--paper);text-align:left;font-weight:600;font-size:14px}.sv-sel button.on{border-color:var(--acc);background:color-mix(in srgb,var(--acc) 12%,var(--paper))}
.slots{display:grid;grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:8px;margin-top:10px}.slots button{padding:10px 6px;border-radius:12px;border:1.5px solid var(--line);background:var(--paper);font-weight:700;font-size:14px}.slots button:disabled{opacity:.35;text-decoration:line-through;cursor:not-allowed}.slots button.on{background:var(--acc);color:var(--on);border-color:var(--acc)}
.apt{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:12px 0;border-bottom:1px dashed var(--line);flex-wrap:wrap}.apt:last-child{border:0}
.hrs table{width:100%;border-collapse:collapse}.hrs td{padding:10px 4px;border-bottom:1px solid var(--line)}.hrs tr.today{font-weight:800;color:var(--acc)}
.warn{color:#c0392b;font-size:14px;margin-top:8px;min-height:20px}
@media(max-width:900px){.hg,.steps{grid-template-columns:1fr}.tooth{max-width:260px}}
''',
 body='''
<header class="hero"><div class="wrap hg"><div><span class="badge" id="openNow"><i class="dot"></i><span>Checking hours…</span></span><h1 style="margin-top:18px">A calmer way to look after your smile.</h1><p class="lede">Check-ups, whitening, braces and emergency care in Eldoret. Pick a dentist, pick a time, done in under a minute.</p><div style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn" href="#book">Book an appointment</a><a class="btn ghost" href="tel:+254789716065">📞 Emergency line</a></div></div><div class="tooth" aria-hidden="true">🦷</div></div></header>
<section class="sec alt" id="services"><div class="wrap"><div class="hd rv"><span class="mono tag">Services</span><h2 style="margin-top:12px">Care for every age</h2><p>Sample prices. Tap a service to start booking it.</p></div><div class="grid g3" id="svcs"></div></div></section>
<section class="sec" id="team"><div class="wrap"><div class="hd rv"><span class="mono tag">Dentists</span><h2 style="margin-top:12px">Meet the team</h2><p>Sample profiles for the demo.</p></div><div class="grid g3" id="docs"></div></div></section>
<section class="sec alt" id="book"><div class="wrap"><div class="hd rv"><span class="mono tag">Book</span><h2 style="margin-top:12px">Choose a time that suits you</h2><p>Greyed-out slots are already taken. Closed on Sundays.</p></div>
<div class="steps"><div class="card"><p class="mono" style="color:var(--mute);margin-bottom:8px">1 · Service</p><div class="sv-sel" id="svSel"></div>
<div class="frm" style="margin-top:20px"><label class="fld">2 · Dentist<select id="dSel"></select></label><label class="fld">3 · Date<input type="date" id="dDate"></label></div>
<p class="mono" style="color:var(--mute);margin:20px 0 0">4 · Time</p><div class="slots" id="slots" role="group" aria-label="Available times"></div><p class="warn" id="slotMsg"></p>
<p class="mono" style="color:var(--mute);margin:12px 0 8px">5 · Your details</p><div class="frm"><label class="fld">Full name<input id="aName" autocomplete="name"></label><label class="fld">Phone<input id="aPhone" inputmode="tel" autocomplete="tel" placeholder="07XX XXX XXX"></label></div><div class="warn" id="warn" role="alert"></div>
<button class="btn" id="confirm" style="width:100%;margin-top:12px">Confirm appointment</button></div>
<aside class="card"><h3>My appointments</h3><p style="color:var(--mute);font-size:14px;margin:6px 0 10px">Saved in this browser so you can come back and reschedule.</p><div id="mine"></div></aside></div></div></section>
<section class="sec" id="hours"><div class="wrap"><div class="hd rv"><span class="mono tag">Visit us</span><h2 style="margin-top:12px">Opening hours</h2></div><div class="grid g3"><div class="card hrs"><table id="hrsT"></table></div><div class="card"><h3>Find us</h3><p style="color:var(--mute);margin-top:8px">Sample address: 2nd floor, Example Plaza, Uganda Road, Eldoret.<br>Free parking behind the building.</p><p style="margin-top:12px"><b>📞 0789 716 065</b><br><small style="color:var(--mute)">Call or WhatsApp</small></p></div><div class="card"><h3>Accepted</h3><p style="color:var(--mute);margin-top:8px">Cash · M-Pesa · Cards · Most insurance covers (sample list).</p></div></div></div></section>
<section class="sec alt" id="faq"><div class="wrap" style="max-width:820px"><div class="hd rv"><h2>Common questions</h2></div>
 <details class="faq"><summary>Is a check-up painful?</summary><p>No. We take it gently and explain every step. Tell us if you are nervous and we will go slowly.</p></details>
 <details class="faq"><summary>How often should I visit?</summary><p>Most people benefit from a check-up and clean every six months. Your dentist will advise you.</p></details>
 <details class="faq"><summary>Do you treat children?</summary><p>Yes. Our family dentist sees children from age 3, with a play corner in the waiting room.</p></details>
 <details class="faq"><summary>What if I have a dental emergency?</summary><p>Call the emergency line shown at the top of the page. We keep slots open each day for urgent cases.</p></details></div></section>
''',
 js=r'''
const SV=[['Check-up & clean','🪥',1500,30],['Whitening','✨',8000,60],['Fillings','🦷',3500,45],['Braces consult','😁',2000,30],['Root canal','🩺',12000,90],['Kids dentistry','🧸',1200,30]];
const DR=[['Dr. Achieng Otieno','General & family','👩🏾‍⚕️'],['Dr. Kimani Mwangi','Orthodontics','👨🏽‍⚕️'],['Dr. Salma Hassan','Cosmetic & whitening','👩🏽‍⚕️']];
const HRS=[['Sunday',null],['Monday',[8,18]],['Tuesday',[8,18]],['Wednesday',[8,18]],['Thursday',[8,18]],['Friday',[8,18]],['Saturday',[9,14]]];
let sv=0,slot='';
$('#svcs').innerHTML=SV.map((s,i)=>`<article class="card svc rv"><div><span class="em">${s[1]}</span><h3 style="margin-top:8px">${s[0]}</h3><small>${s[3]} min</small></div><div style="text-align:right"><div class="pr">from ${KES(s[2])}</div><button class="btn sm" data-sv="${i}" style="margin-top:10px">Book</button></div></article>`).join('');
$('#docs').innerHTML=DR.map(d=>`<article class="card doc rv"><div class="av">${d[2]}</div><h3>${d[0]}</h3><p style="color:var(--mute)">${d[1]}</p></article>`).join('');
$('#svcs').onclick=e=>{const b=e.target.closest('[data-sv]');if(b){sv=+b.dataset.sv;drawSv();drawSlots();$('#book').scrollIntoView({behavior:'smooth'})}};
$('#dSel').innerHTML=DR.map((d,i)=>`<option value="${i}">${d[0]}</option>`).join('');
const nextOpen=()=>{let d=new Date();for(let i=0;i<8;i++){if(d.getDay()!==0)return dkey(d);d.setDate(d.getDate()+1)}};
const today=dkey(Date.now()),max=(()=>{const d=new Date();d.setDate(d.getDate()+45);return dkey(d)})();
$('#dDate').min=today;$('#dDate').max=max;$('#dDate').value=nextOpen();
function drawSv(){$('#svSel').innerHTML=SV.map((s,i)=>`<button type="button" class="${i===sv?'on':''}" data-i="${i}">${s[1]} ${s[0]}<br><small style="color:var(--mute);font-weight:500">${s[3]} min · from ${KES(s[2])}</small></button>`).join('')}
$('#svSel').onclick=e=>{const b=e.target.closest('[data-i]');if(b){sv=+b.dataset.i;drawSv();drawSlots()}};
const hash=s=>{let h=0;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return h};
const mineAll=()=>LS.get('apts',[]);
function taken(date,doc,t){if(mineAll().some(a=>a.date===date&&a.doc===doc&&a.t===t))return true;return hash(date+'|'+doc+'|'+t)%100<34}
function slotsFor(date){const d=pd(date),h=HRS[d.getDay()][1];if(!h)return[];const o=[];for(let m=h[0]*60;m<h[1]*60-29;m+=30)o.push(String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0'));return o}
function drawSlots(){slot='';const date=$('#dDate').value,doc=$('#dSel').value;const msg=$('#slotMsg');msg.textContent='';
 if(!date){$('#slots').innerHTML='';return}if(date<today){msg.textContent='Please choose today or a later date.';$('#slots').innerHTML='';return}
 const ss=slotsFor(date);if(!ss.length){$('#slots').innerHTML='';msg.textContent='We are closed on Sundays. Please choose another day.';return}
 const now=new Date(),nowT=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0');
 $('#slots').innerHTML=ss.map(t=>{const off=taken(date,doc,t)||(date===today&&t<=nowT);return `<button type="button" data-t="${t}" ${off?'disabled':''} aria-label="${t}${off?' unavailable':''}">${t}</button>`}).join('')}
$('#slots').onclick=e=>{const b=e.target.closest('[data-t]');if(!b||b.disabled)return;slot=b.dataset.t;$$('#slots button').forEach(x=>x.classList.toggle('on',x===b))};
$('#dDate').onchange=drawSlots;$('#dSel').onchange=drawSlots;
function drawMine(){const L=mineAll().sort((a,b)=>(a.date+a.t)<(b.date+b.t)?-1:1);$('#mine').innerHTML=L.length?L.map(a=>`<div class="apt"><div><b>${fmtD(a.date)} · ${a.t}</b><br><small style="color:var(--mute)">${esc(SV[a.sv][0])} · ${esc(DR[a.doc][0])}</small></div><div style="display:flex;gap:6px"><button class="btn ghost sm" data-re="${a.id}">Reschedule</button><button class="btn ghost sm" data-no="${a.id}" style="color:#c0392b">Cancel</button></div></div>`).join(''):'<p style="color:var(--mute)">No appointments yet.</p>'}
$('#mine').onclick=e=>{const b=e.target.closest('button');if(!b)return;const L=mineAll();
 if(b.dataset.no){LS.set('apts',L.filter(a=>a.id!==b.dataset.no));drawMine();drawSlots();toast('Appointment cancelled')}
 if(b.dataset.re){const a=L.find(x=>x.id===b.dataset.re);LS.set('apts',L.filter(x=>x!==a));sv=a.sv;$('#dSel').value=a.doc;$('#aName').value=a.name;$('#aPhone').value=a.phone;drawMine();drawSv();drawSlots();$('#book').scrollIntoView({behavior:'smooth'});toast('Choose a new date and time')}};
$('#confirm').onclick=()=>{const w=$('#warn');w.textContent='';const name=$('#aName').value.trim(),ph=$('#aPhone').value.replace(/\D/g,'');
 if(!$('#dDate').value||$('#dDate').value<today){w.textContent='Choose a date.';return}if(!slot){w.textContent='Pick a time slot.';return}if(!name){w.textContent='Please add your name.';$('#aName').focus();return}if(ph.length<9){w.textContent='Please add a phone number.';$('#aPhone').focus();return}
 const a={id:'a'+Date.now(),sv,doc:+$('#dSel').value,date:$('#dDate').value,t:slot,name,phone:$('#aPhone').value};LS.set('apts',[...mineAll(),a]);drawMine();drawSlots();
 const msg=`Hello Bright Smile Dental, I have booked:\n${SV[a.sv][0]} with ${DR[a.doc][0]}\n${fmtD(a.date)} at ${a.t}\nName: ${name}\nPhone: ${a.phone}`;
 openM(`<div style="text-align:center;display:grid;gap:12px"><div style="font-size:54px">✅</div><h3>You are booked, ${esc(name.split(' ')[0])}!</h3><p>${esc(SV[a.sv][0])} with ${esc(DR[a.doc][0])}<br><b>${fmtD(a.date)} at ${a.t}</b></p><p style="color:var(--mute);font-size:14px">Please arrive 10 minutes early. Reply to our WhatsApp message to change anything.</p><div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><button class="btn" id="cWa">Confirm on WhatsApp</button><button class="btn ghost" id="cIcs">Add to calendar</button></div><button class="btn ghost sm" data-x style="justify-self:center">Close</button></div>`);
 $('#cWa').onclick=()=>sendWA(msg,'Send your confirmation');
 $('#cIcs').onclick=()=>{const s=a.date.replace(/-/g,'')+'T'+a.t.replace(':','')+'00';const e=new Date(pd(a.date).getTime()+(+a.t.slice(0,2)*60+ +a.t.slice(3)+SV[a.sv][3])*60000);const es=dkey(e).replace(/-/g,'')+'T'+String(e.getHours()).padStart(2,'0')+String(e.getMinutes()).padStart(2,'0')+'00';dl('dental-appointment.ics',ics('Dental: '+SV[a.sv][0],s,es,DR[a.doc][0],'Bright Smile Dental, Eldoret'),'text/calendar')};toast('Appointment booked')};
/* hours */
const dow=new Date().getDay();$('#hrsT').innerHTML=HRS.map((h,i)=>`<tr class="${i===dow?'today':''}"><td>${h[0]}</td><td style="text-align:right">${h[1]?h[1][0]+':00 – '+h[1][1]+':00':'Closed'}</td></tr>`).join('');
(()=>{const n=new Date(),h=HRS[n.getDay()][1],hr=n.getHours()+n.getMinutes()/60,open=h&&hr>=h[0]&&hr<h[1];const b=$('#openNow');b.querySelector('.dot').classList.toggle('on',!!open);b.querySelector('span').textContent=open?'Open now · until '+h[1]+':00':'Closed now'})();
drawSv();drawSlots();drawMine();
'''
)
