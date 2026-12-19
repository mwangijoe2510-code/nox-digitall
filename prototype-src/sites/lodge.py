LODGE = dict(
 id='lodge', file='nox-website-safari-lodge.html', name='Rift Valley Safari Lodge', emoji='🦒', addr='Near the Rift Valley, Kenya',
 desc='A prototype lodge website with live booking prices, add-ons, a calendar file and WhatsApp booking requests. Built by NOX Digital.',
 dm='day', daybg='#f6efe3', nightbg='#14110d', cta='book', ctatxt='Book a stay',
 dayvars='--paper:#f6efe3;--card:#fffaf2;--ink:#2a2118;--mute:#75685a;--line:rgba(42,33,24,.14);--acc:#b4541f;--acc2:#2f5d3a;--on:#fff;--shadow:0 24px 50px -28px rgba(42,33,24,.5)',
 nightvars='--paper:#14110d;--card:#1e1913;--ink:#f6eee0;--mute:#b3a592;--line:rgba(246,238,224,.14);--acc:#e0763a;--on:#1a1208;--shadow:0 24px 50px -28px #000',
 links='<a href="#stay">Stay</a><a href="#do">Experiences</a><a href="#book">Book</a><a href="#reviews">Guests</a><a href="#faq">FAQ</a>',
 wamsg='Hi NOX Digital, I tried the safari lodge website prototype and I would like one for my business.',
 css='''
.hero{background:radial-gradient(120% 90% at 85% 0%,#f4b86055,transparent 60%),radial-gradient(90% 70% at 0% 100%,#2f5d3a33,transparent 60%)}
.hg{display:grid;grid-template-columns:1.1fr .9fr;gap:40px;align-items:center}
.sun{aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffd38a,#e0763a 60%,#b4541f);display:grid;place-items:center;font-size:clamp(90px,16vw,190px);box-shadow:0 40px 90px -30px #b4541f;position:relative}
.sun::after{content:'';position:absolute;left:-8%;right:-8%;bottom:6%;height:22%;background:linear-gradient(#2f5d3a,#1d3d26);border-radius:50% 50% 0 0/100% 100% 0 0;opacity:.9}
.sun span{position:relative;z-index:1;filter:drop-shadow(0 12px 18px rgba(0,0,0,.3))}
.stats{display:flex;gap:26px;flex-wrap:wrap;margin-top:30px}.stats b{display:block;font:800 30px "Bricolage Grotesque",system-ui,sans-serif}.stats span{color:var(--mute);font-size:13px}
.room .pic{height:190px}.room .meta{display:flex;justify-content:space-between;align-items:center;margin-top:14px;gap:10px}.room .pr{font:800 22px "Bricolage Grotesque",system-ui,sans-serif}.room .pr small{font:500 13px system-ui;color:var(--mute)}
.exp{display:flex;gap:14px;align-items:flex-start}.exp .ic{font-size:34px;line-height:1}
.bk{display:grid;grid-template-columns:1.2fr .8fr;gap:22px;align-items:start}
.sum{position:sticky;top:84px}.sum .row{display:flex;justify-content:space-between;gap:10px;padding:8px 0;border-bottom:1px dashed var(--line);font-size:15px}.sum .row.t{font:800 22px "Bricolage Grotesque",system-ui,sans-serif;border:0;padding-top:14px}.sum .row span:first-child{color:var(--mute)}
.adds{display:grid;gap:10px;margin:6px 0}.add{display:flex;gap:12px;align-items:center;padding:12px 14px;border:1px solid var(--line);border-radius:14px;cursor:pointer}.add input{width:20px;height:20px;accent-color:var(--acc)}.add b{flex:1;font-weight:600}.add small{color:var(--mute)}
.rooms-sel{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}.rsel{padding:12px;border:1.5px solid var(--line);border-radius:16px;background:var(--paper);text-align:left}.rsel.on{border-color:var(--acc);background:color-mix(in srgb,var(--acc) 12%,var(--paper))}.rsel b{display:block}.rsel small{color:var(--mute)}
.gal{display:grid;grid-template-columns:repeat(4,1fr);grid-auto-rows:120px;gap:12px}.gal div{border-radius:18px;display:grid;place-items:center;font-size:44px}.gal .w2{grid-column:span 2}.gal .h2{grid-row:span 2}
.rev p{font-size:17px}.rev .by{margin-top:14px;font-weight:700}.rev .by small{display:block;color:var(--mute);font-weight:500}
.ok{display:grid;gap:12px;text-align:center}.ok .big{font-size:54px}.ok .ref{font:800 26px ui-monospace,monospace;letter-spacing:.1em;color:var(--acc)}
.warn{color:#c0392b;font-size:14px;margin-top:8px;min-height:20px}
@media(max-width:900px){.hg,.bk{grid-template-columns:1fr}.sum{position:static}.gal{grid-template-columns:repeat(2,1fr)}.sun{max-width:340px;margin:auto}}
''',
 body='''
<header class="hero"><div class="wrap hg">
 <div><span class="tag">Open all year · 24 rooms</span><h1 style="margin-top:16px">Wake up to the whole savanna.</h1><p class="lede">Tented suites, cottages and garden rooms at the edge of the Rift Valley. Pick your dates and see your price instantly.</p><div style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn" href="#book">Check availability</a><a class="btn ghost" href="#stay">See the rooms</a></div>
 <div class="stats"><div><b>4.9</b><span>sample guest rating</span></div><div><b>24</b><span>rooms and tents</span></div><div><b>6am</b><span>game drives</span></div></div></div>
 <div class="sun" aria-hidden="true"><span>🦒</span></div></div></header>
<section class="sec alt" id="stay"><div class="wrap"><div class="hd rv"><span class="mono tag">Stay</span><h2 style="margin-top:12px">Three ways to sleep under the stars</h2><p>Every room includes a hot shower, mosquito netting and sunrise views. Tap “Book this” to jump to the booking form with the room already chosen.</p></div><div class="grid g3" id="rooms"></div></div></section>
<section class="sec" id="do"><div class="wrap"><div class="hd rv"><span class="mono tag">Experiences</span><h2 style="margin-top:12px">More than a bed</h2></div><div class="grid g4">
 <div class="card exp rv"><span class="ic">🚙</span><div><h3>Morning game drive</h3><p style="color:var(--mute)">Leave at first light with a guide, binoculars and a flask of chai.</p></div></div>
 <div class="card exp rv"><span class="ic">🔥</span><div><h3>Bush dinner</h3><p style="color:var(--mute)">Roast, ugali and stories around the fire under open sky.</p></div></div>
 <div class="card exp rv"><span class="ic">🥾</span><div><h3>Guided walks</h3><p style="color:var(--mute)">Learn to read tracks and plants with a local naturalist.</p></div></div>
 <div class="card exp rv"><span class="ic">🌅</span><div><h3>Sundowners</h3><p style="color:var(--mute)">Drinks on the ridge as the plains turn gold.</p></div></div></div>
 <div class="gal rv" style="margin-top:26px"><div class="w2 h2" style="background:linear-gradient(160deg,#f4b860,#b4541f)">🌄</div><div style="background:#cfe3c9">🦓</div><div style="background:#f3d9b6">🐘</div><div class="w2" style="background:linear-gradient(120deg,#2f5d3a,#79a86a)">🌿</div><div style="background:#e6d0f0">🦁</div><div style="background:#cfe0ff">🦅</div><div class="w2" style="background:linear-gradient(120deg,#3b2a63,#7a4fb0)">🌙</div></div></div></section>
<section class="sec alt" id="book"><div class="wrap"><div class="hd rv"><span class="mono tag">Book</span><h2 style="margin-top:12px">Plan your stay</h2><p>Prices update as you choose. High season (July, August, December, January) adds 20%. Nothing is charged: this sends a booking request.</p></div>
<div class="bk"><form class="card" id="bf" novalidate>
 <div class="frm"><label class="fld">Check in<input type="date" id="din" required></label><label class="fld">Check out<input type="date" id="dout" required></label><label class="fld">Guests<input type="number" id="gst" min="1" max="6" value="2"></label></div>
 <p class="mono" style="margin:20px 0 8px;color:var(--mute)">Room</p><div class="rooms-sel" id="rsel"></div>
 <p class="mono" style="margin:20px 0 8px;color:var(--mute)">Add-ons</p><div class="adds" id="adds"></div>
 <p class="mono" style="margin:20px 0 8px;color:var(--mute)">Your details</p><div class="frm"><label class="fld">Full name<input id="nm" autocomplete="name" required></label><label class="fld">Phone<input id="ph" inputmode="tel" autocomplete="tel" required placeholder="07XX XXX XXX"></label><label class="fld">Email (optional)<input id="em" type="email" autocomplete="email"></label></div>
 <div class="warn" id="warn" role="alert"></div>
 <button class="btn" style="margin-top:14px;width:100%" id="req">Request this booking</button></form>
<aside class="card sum" id="sum" aria-live="polite"></aside></div></div></section>
<section class="sec" id="reviews"><div class="wrap"><div class="hd rv"><span class="mono tag">Guests</span><h2 style="margin-top:12px">Kind words</h2><p>Sample reviews written for this demo. Your real guest reviews can be added here.</p></div><div class="grid g3">
 <div class="card rev rv"><p>“We saw lions from our tent deck before breakfast. The team remembered our names by day two.”</p><div class="by">Amina &amp; Joe<small>Sample review · 3 nights</small></div></div>
 <div class="card rev rv"><p>“Easy to book, quick to reply on WhatsApp and the family cottage was perfect for the kids.”</p><div class="by">The Mwangi family<small>Sample review · 2 nights</small></div></div>
 <div class="card rev rv"><p>“The bush dinner was the highlight of our anniversary. Worth every shilling.”</p><div class="by">Faith &amp; Dan<small>Sample review · 4 nights</small></div></div></div></div></section>
<section class="sec alt" id="faq"><div class="wrap" style="max-width:820px"><div class="hd rv"><h2>Good to know</h2></div>
 <details class="faq"><summary>How do I confirm a booking?</summary><p>Send the request, we confirm availability on WhatsApp within a few hours and share payment details for the 30% deposit.</p></details>
 <details class="faq"><summary>What time are check-in and check-out?</summary><p>Check-in from 2pm, check-out by 10am. Early arrival is welcome, the lounge is open all day.</p></details>
 <details class="faq"><summary>Do you cater for children?</summary><p>Yes. The family cottage sleeps five and children under 5 stay free (sample policy).</p></details>
 <details class="faq"><summary>How do I get there?</summary><p>We share a pin and directions once you confirm, plus airstrip and road transfer options.</p></details></div></section>
''',
 js=r'''
const ROOMS=[{id:'tent',n:'Savanna tented suite',e:'⛺',cap:2,rate:18500,d:'Canvas walls, a four-poster bed and a private deck facing the plains.',bg:'linear-gradient(135deg,#f4b860,#c8742c)'},{id:'cott',n:'Family cottage',e:'🏡',cap:5,rate:26000,d:'Two bedrooms, a fireplace and a veranda made for slow mornings.',bg:'linear-gradient(135deg,#9bc59d,#2f5d3a)'},{id:'gard',n:'Garden room',e:'🌿',cap:2,rate:12500,d:'Quiet, leafy and great value, a short walk from the dining lounge.',bg:'linear-gradient(135deg,#cfe0ff,#6f93d6)'}];
const ADD=[{id:'drive',n:'Morning game drive',pp:6500,per:'person'},{id:'bf',n:'Breakfast',pp:1800,per:'person per night'},{id:'dinner',n:'Bush dinner',pp:3200,per:'person'}];
const HIGH=[0,6,7,11];let room='tent';const adds=new Set();
const today=dkey(Date.now());const addDays=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return dkey(d)};
$('#din').min=today;$('#din').value=addDays(today,14);$('#dout').value=addDays(today,17);
$('#rooms').innerHTML=ROOMS.map(r=>`<article class="card room rv"><div class="pic" style="background:${r.bg}">${r.e}</div><h3>${r.n}</h3><p style="color:var(--mute);margin-top:8px">${r.d}</p><p class="mono" style="margin-top:10px;color:var(--mute)">Sleeps ${r.cap}</p><div class="meta"><span class="pr">${KES(r.rate)} <small>/ night</small></span><button class="btn sm" data-room="${r.id}">Book this</button></div></article>`).join('');
$('#rooms').onclick=e=>{const b=e.target.closest('[data-room]');if(!b)return;room=b.dataset.room;drawSel();calc();$('#book').scrollIntoView({behavior:'smooth'})};
function drawSel(){$('#rsel').innerHTML=ROOMS.map(r=>`<button type="button" class="rsel ${r.id===room?'on':''}" data-r="${r.id}"><b>${r.e} ${r.n}</b><small>${KES(r.rate)} · sleeps ${r.cap}</small></button>`).join('');
 $('#adds').innerHTML=ADD.map(a=>`<label class="add"><input type="checkbox" data-a="${a.id}" ${adds.has(a.id)?'checked':''}><b>${a.n}</b><small>${KES(a.pp)} ${a.per}</small></label>`).join('')}
$('#rsel').onclick=e=>{const b=e.target.closest('[data-r]');if(b){room=b.dataset.r;drawSel();calc()}};
$('#adds').onchange=e=>{const a=e.target.dataset.a;e.target.checked?adds.add(a):adds.delete(a);calc()};
['din','dout','gst'].forEach(i=>$('#'+i).addEventListener('input',()=>{if(i==='din'){const o=$('#dout');if(o.value<=$('#din').value)o.value=addDays($('#din').value,1)}calc()}));
function quote(){const i=$('#din').value,o=$('#dout').value,g=Math.max(1,+$('#gst').value||1),r=ROOMS.find(x=>x.id===room);if(!i||!o||o<=i)return null;
 let nights=0,room$=0,high=0;for(let d=pd(i);dkey(d)<o;d.setDate(d.getDate()+1)){nights++;const h=HIGH.includes(d.getMonth());if(h)high++;room$+=r.rate*(h?1.2:1)}
 const ad=ADD.filter(a=>adds.has(a.id)).map(a=>({n:a.n,v:a.pp*g*(a.id==='bf'?nights:1)}));const add$=ad.reduce((s,a)=>s+a.v,0);return{i,o,g,r,nights,high,room$,ad,total:room$+add$}}
function calc(){const q=quote(),w=$('#warn');w.textContent='';
 if(!q){$('#sum').innerHTML='<h3>Your stay</h3><p style="color:var(--mute);margin-top:8px">Choose a check-out date after check-in to see your price.</p>';return null}
 if(q.g>q.r.cap)w.textContent=q.r.n+' sleeps '+q.r.cap+'. Choose a bigger room or fewer guests.';
 $('#sum').innerHTML=`<h3>Your stay</h3><p style="color:var(--mute);margin:6px 0 10px">${fmtD(q.i)} → ${fmtD(q.o)}</p><div class="row"><span>${q.r.n} × ${q.nights} night${q.nights>1?'s':''}</span><b>${KES(q.room$)}</b></div>${q.high?`<div class="row"><span>Includes high season (${q.high} night${q.high>1?'s':''}, +20%)</span><span></span></div>`:''}${q.ad.map(a=>`<div class="row"><span>${a.n}</span><b>${KES(a.v)}</b></div>`).join('')}<div class="row t"><span style="color:var(--ink)">Total</span><span>${KES(q.total)}</span></div><div class="row"><span>Deposit to confirm (30%)</span><b>${KES(q.total*.3)}</b></div>`;return q}
drawSel();calc();
$('#bf').onsubmit=e=>{e.preventDefault();const q=calc(),w=$('#warn');const nm=$('#nm').value.trim(),ph=$('#ph').value.replace(/\D/g,'');
 if(!q){w.textContent='Check your dates first.';return}if(q.g>q.r.cap){return}if(!nm){w.textContent='Please add your name.';$('#nm').focus();return}if(ph.length<9){w.textContent='Please add a phone number we can reach on WhatsApp.';$('#ph').focus();return}
 const ref='RVL-'+Math.random().toString(36).slice(2,8).toUpperCase();const list=LS.get('bk',[]);list.unshift({ref,i:q.i,o:q.o,room:q.r.n,total:q.total});LS.set('bk',list.slice(0,10));
 const msg=`Hello ${'Rift Valley Safari Lodge'}, I'd like to book.\n${q.r.n}\n${fmtD(q.i)} to ${fmtD(q.o)} (${q.nights} nights)\n${q.g} guest(s)\n${q.ad.length?'Add-ons: '+q.ad.map(a=>a.n).join(', ')+'\n':''}Estimated total ${KES(q.total)}\nName: ${nm}\nPhone: ${$('#ph').value}\nRef ${ref}`;
 openM(`<div class="ok"><div class="big">🎉</div><h3>Request ready, ${esc(nm.split(' ')[0])}!</h3><p style="color:var(--mute)">Reference</p><div class="ref">${ref}</div><p>${esc(q.r.n)} · ${q.nights} night${q.nights>1?'s':''}<br>${fmtD(q.i)} → ${fmtD(q.o)}<br><b>${KES(q.total)}</b> · deposit ${KES(q.total*.3)}</p><div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center"><button class="btn" id="okWa">Send on WhatsApp</button><button class="btn ghost" id="okIcs">Add to calendar</button><button class="btn ghost" onclick="window.print()">Print</button></div><button class="btn ghost sm" data-x style="justify-self:center">Close</button></div>`);
 $('#okWa').onclick=()=>sendWA(msg,'Send your booking request');$('#okIcs').onclick=()=>dl('safari-lodge-'+ref+'.ics',ics('Stay at Rift Valley Safari Lodge',q.i,q.o,q.r.n+' · '+q.g+' guests · ref '+ref,'Rift Valley Safari Lodge'),'text/calendar');toast('Booking request created')};
'''
)
