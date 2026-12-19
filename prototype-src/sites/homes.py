HOMES = dict(
 id='homes', file='nox-website-property.html', name='Nyumba Homes', emoji='🏠', addr='Eldoret, Kenya · sample agency',
 desc='A prototype property listings website with filters, saved homes, viewing requests and a loan repayment calculator. Built by NOX Digital.',
 dm='day', daybg='#f7f4ee', nightbg='#101412', cta='list', ctatxt='Find a home',
 dayvars='--paper:#f7f4ee;--card:#ffffff;--ink:#1b2a24;--mute:#66746d;--line:rgba(27,42,36,.14);--acc:#1f6b50;--on:#fff;--shadow:0 24px 50px -30px rgba(27,42,36,.5)',
 nightvars='--paper:#101412;--card:#18201c;--ink:#eaf3ee;--mute:#93a79c;--line:rgba(234,243,238,.14);--acc:#4fcf9f;--on:#06221a;--shadow:0 24px 50px -30px #000',
 links='<a href="#list">Listings</a><a href="#calc">Calculator</a><a href="#why">Why us</a>',
 wamsg='Hi NOX Digital, I tried the property website prototype and I would like one for my agency.',
 css='''
.hero{background:linear-gradient(180deg,color-mix(in srgb,var(--acc) 12%,transparent),transparent)}
.hero h1{max-width:900px}
.sbox{margin-top:30px;background:var(--card);border:1px solid var(--line);border-radius:26px;padding:16px;box-shadow:var(--shadow);display:grid;grid-template-columns:auto 1fr 1fr 1fr auto;gap:12px;align-items:end}
.seg{display:flex;background:var(--paper);border-radius:99px;padding:4px;border:1px solid var(--line)}.seg button{border:0;background:none;padding:10px 18px;border-radius:99px;font-weight:700}.seg button.on{background:var(--acc);color:var(--on)}
.fl{display:grid;grid-template-columns:260px 1fr;gap:24px;align-items:start}
.side{position:sticky;top:84px;display:grid;gap:18px}.side h4{font:700 13px ui-monospace,monospace;letter-spacing:.1em;text-transform:uppercase;color:var(--mute);margin-bottom:8px}
input[type=range]{width:100%;accent-color:var(--acc)}
.prop{padding:0;overflow:hidden;position:relative;display:flex;flex-direction:column}.prop .pic{height:170px;border-radius:0;margin:0;position:relative;font-size:70px}.prop .bd{padding:16px;display:flex;flex-direction:column;gap:6px;flex:1}
.prop .heart{position:absolute;top:12px;right:12px;width:40px;height:40px;border-radius:50%;border:0;background:rgba(255,255,255,.9);font-size:20px;display:grid;place-items:center;color:#c0392b}
.prop .st{position:absolute;left:12px;top:12px}.prop .pr{font:800 22px "Bricolage Grotesque",system-ui,sans-serif}.prop .ft{display:flex;gap:14px;color:var(--mute);font-size:14px;flex-wrap:wrap}
.top{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:16px;flex-wrap:wrap}.top select{padding:10px 14px;border-radius:99px;border:1px solid var(--line);background:var(--card)}
.calc{display:grid;grid-template-columns:1fr 1fr;gap:24px}.res{text-align:center;display:grid;gap:8px;align-content:center;background:linear-gradient(145deg,var(--acc),color-mix(in srgb,var(--acc) 60%,#000));color:var(--on);border-radius:24px;padding:28px}.res b{font:800 clamp(34px,6vw,54px) "Bricolage Grotesque",system-ui,sans-serif}
.rg{display:grid;gap:4px;margin-bottom:14px}.rg label{display:flex;justify-content:space-between;font-weight:600;font-size:14px}.rg output{color:var(--acc);font-weight:800}
.warn{color:#c0392b;font-size:14px;margin-top:8px;min-height:20px}
@media(max-width:980px){.sbox{grid-template-columns:1fr 1fr}.sbox .seg{grid-column:1/-1;justify-self:start}.fl{grid-template-columns:1fr}.side{position:static;grid-template-columns:repeat(auto-fit,minmax(200px,1fr))}.calc{grid-template-columns:1fr}}
@media(max-width:520px){.sbox{grid-template-columns:1fr}}
''',
 body='''
<header class="hero" id="list0"><div class="wrap"><span class="tag">Eldoret · 9 sample listings</span><h1 style="margin-top:16px">Find a place that feels like home.</h1><p class="lede">Browse homes, plots and offices to buy or rent. Save the ones you love and book a viewing in two taps.</p>
<div class="sbox"><div class="seg" id="seg"><button class="on" data-m="sale">Buy</button><button data-m="rent">Rent</button></div><label class="fld">Type<select id="fType"><option value="">Any type</option><option>Apartment</option><option>House</option><option>Land</option><option>Commercial</option></select></label><label class="fld">Area<select id="fArea"><option value="">Any area</option></select></label><label class="fld">Bedrooms<select id="fBed"><option value="0">Any</option><option value="1">1+</option><option value="2">2+</option><option value="3">3+</option><option value="4">4+</option></select></label><a class="btn" href="#list">Search</a></div></div></header>
<section class="sec" id="list"><div class="wrap fl">
 <aside class="side card"><div><h4>Max price</h4><input type="range" id="fPrice" aria-label="Maximum price"><b id="fPriceL"></b></div><div><h4>Saved</h4><button class="btn ghost sm" id="onlyFav">♥ Saved homes (<span id="favN">0</span>)</button></div><button class="btn ghost sm" id="clearF">Clear filters</button></aside>
 <div><div class="top"><b id="count"></b><label>Sort <select id="sort"><option value="new">Newest</option><option value="lo">Price: low to high</option><option value="hi">Price: high to low</option></select></label></div><div class="grid g3" id="props"></div></div></div></section>
<section class="sec alt" id="calc"><div class="wrap"><div class="hd rv"><span class="mono tag">Calculator</span><h2 style="margin-top:12px">What would the monthly payment be?</h2><p>A simple estimate for a purchase with a bank loan. Rates are examples; ask your bank for a real quote.</p></div>
<div class="calc card"><div><div class="rg"><label>Property price <output id="oP"></output></label><input type="range" id="cP" min="500000" max="30000000" step="100000"></div><div class="rg"><label>Deposit <output id="oD"></output></label><input type="range" id="cD" min="0" max="60" step="5"></div><div class="rg"><label>Interest rate (per year) <output id="oR"></output></label><input type="range" id="cR" min="5" max="25" step="0.5"></div><div class="rg"><label>Loan term <output id="oY"></output></label><input type="range" id="cY" min="1" max="25" step="1"></div></div>
<div class="res" aria-live="polite"><span class="mono">Estimated monthly payment</span><b id="mp"></b><span id="mpd"></span></div></div></div></section>
<section class="sec" id="why"><div class="wrap"><div class="hd rv"><span class="mono tag">Why Nyumba</span><h2 style="margin-top:12px">Honest listings, quick viewings</h2></div><div class="grid g3"><div class="card rv"><h3>🔎 Verified details</h3><p style="color:var(--mute);margin-top:8px">Every listing is visited and checked before it goes online (sample claim).</p></div><div class="card rv"><h3>📅 Viewings in 24 hours</h3><p style="color:var(--mute);margin-top:8px">Pick a day and our agent confirms on WhatsApp.</p></div><div class="card rv"><h3>🤝 Help with paperwork</h3><p style="color:var(--mute);margin-top:8px">From offer to title deed, we point you to trusted lawyers and banks.</p></div></div></div></section>
''',
 js=r'''
const L=[
 {id:1,t:'Apartment',m:'sale',n:'Bright 2-bedroom apartment',a:'Milimani',b:2,ba:2,s:92,p:8900000,e:'🏢',bg:'linear-gradient(135deg,#cfe0ff,#6f93d6)',f:'Gated · Parking · Backup water'},
 {id:2,t:'House',m:'sale',n:'4-bedroom maisonette',a:'Elgon View',b:4,ba:3,s:240,p:21500000,e:'🏡',bg:'linear-gradient(135deg,#f4c98a,#d9873a)',f:'Garden · DSQ · Borehole'},
 {id:3,t:'Land',m:'sale',n:'Quarter acre residential plot',a:'Kapseret',b:0,ba:0,s:1011,p:2800000,e:'🌳',bg:'linear-gradient(135deg,#bfe0b5,#4f9a58)',f:'Ready title · Near tarmac'},
 {id:4,t:'Apartment',m:'rent',n:'Modern studio',a:'Pioneer',b:1,ba:1,s:38,p:22000,e:'🛋️',bg:'linear-gradient(135deg,#e6d0f0,#9a6fc4)',f:'Furnished · Wi-Fi · Security'},
 {id:5,t:'House',m:'rent',n:'3-bedroom bungalow',a:'Elgon View',b:3,ba:2,s:160,p:55000,e:'🏠',bg:'linear-gradient(135deg,#ffd9c2,#e0763a)',f:'Compound · Pets welcome'},
 {id:6,t:'Commercial',m:'rent',n:'Ground-floor shop space',a:'Pioneer',b:0,ba:1,s:60,p:70000,e:'🏪',bg:'linear-gradient(135deg,#f3e2a0,#c9a227)',f:'Main road · Parking'},
 {id:7,t:'Apartment',m:'rent',n:'2-bedroom with balcony',a:'Milimani',b:2,ba:2,s:85,p:38000,e:'🌇',bg:'linear-gradient(135deg,#ffd6e6,#d9467d)',f:'Lift · Gym · Parking'},
 {id:8,t:'House',m:'sale',n:'3-bedroom townhouse',a:'Kapseret',b:3,ba:3,s:180,p:13800000,e:'🏘️',bg:'linear-gradient(135deg,#d4f0e0,#2f9a75)',f:'Estate · Playground · CCTV'},
 {id:9,t:'Commercial',m:'sale',n:'Office block, 6 units',a:'Milimani',b:0,ba:6,s:420,p:48000000,e:'🏬',bg:'linear-gradient(135deg,#cfd8e6,#5f7390)',f:'Income-generating · Parking'}];
let deal='sale',favOnly=false;let fav=new Set(LS.get('fav',[]));
const areas=[...new Set(L.map(x=>x.a))].sort();$('#fArea').innerHTML+=areas.map(a=>`<option>${a}</option>`).join('');
const range=()=>{const v=L.filter(x=>x.m===deal).map(x=>x.p);return[Math.min(...v),Math.max(...v)]};
let maxP=0;function setRange(){const[lo,hi]=range();const r=$('#fPrice');r.min=lo;r.max=hi;r.step=deal==='rent'?1000:50000;r.value=hi;maxP=hi;$('#fPriceL').textContent=KES(hi)}
$('#fPrice').oninput=e=>{maxP=+e.target.value;$('#fPriceL').textContent=KES(maxP);draw()};
$('#seg').onclick=e=>{const b=e.target.closest('button');if(!b)return;deal=b.dataset.m;$$('#seg button').forEach(x=>x.classList.toggle('on',x===b));setRange();draw()};
['fType','fArea','fBed','sort'].forEach(i=>$('#'+i).onchange=draw);
$('#onlyFav').onclick=()=>{favOnly=!favOnly;$('#onlyFav').classList.toggle('on',favOnly);draw()};
$('#clearF').onclick=()=>{$('#fType').value='';$('#fArea').value='';$('#fBed').value='0';favOnly=false;setRange();draw()};
const price=x=>x.m==='rent'?KES(x.p)+' <small style="font:500 13px system-ui;color:var(--mute)">/ month</small>':KES(x.p);
function draw(){let a=L.filter(x=>(favOnly||x.m===deal)&&x.p<=(favOnly?1e12:maxP)&&(!$('#fType').value||x.t===$('#fType').value)&&(!$('#fArea').value||x.a===$('#fArea').value)&&x.b>=+$('#fBed').value&&(!favOnly||fav.has(x.id)));
 const s=$('#sort').value;a.sort((p,q)=>s==='lo'?p.p-q.p:s==='hi'?q.p-p.p:q.id-p.id);
 $('#count').textContent=a.length+(a.length===1?' property':' properties')+(favOnly?' saved':' for '+(deal==='sale'?'sale':'rent'));$('#favN').textContent=fav.size;
 $('#props').innerHTML=a.length?a.map(x=>`<article class="card prop"><div class="pic" style="background:${x.bg}"><span class="tag st" style="background:rgba(255,255,255,.92);color:#1b2a24">${x.m==='sale'?'For sale':'To rent'}</span><button class="heart" data-f="${x.id}" aria-label="${fav.has(x.id)?'Remove from saved':'Save'}" aria-pressed="${fav.has(x.id)}">${fav.has(x.id)?'♥':'♡'}</button>${x.e}</div><div class="bd"><div class="pr">${price(x)}</div><h3>${x.n}</h3><span style="color:var(--mute)">📍 ${x.a}, Eldoret · ${x.t}</span><div class="ft">${x.b?`<span>🛏 ${x.b}</span>`:''}<span>🚿 ${x.ba}</span><span>📐 ${x.s} m²</span></div><small style="color:var(--mute)">${x.f}</small><button class="btn sm" data-v="${x.id}" style="margin-top:10px">Book a viewing</button></div></article>`).join(''):'<div class="card" style="grid-column:1/-1;text-align:center;padding:40px"><h3>No matches</h3><p style="color:var(--mute);margin:8px 0 14px">Try a higher price or fewer filters.</p><button class="btn sm" id="again">Clear filters</button></div>'}
$('#props').onclick=e=>{const h=e.target.closest('[data-f]');if(h){const id=+h.dataset.f;fav.has(id)?fav.delete(id):fav.add(id);LS.set('fav',[...fav]);draw();return}
 if(e.target.id==='again')return $('#clearF').click();
 const v=e.target.closest('[data-v]');if(!v)return;const x=L.find(y=>y.id===+v.dataset.v);const dts=[...Array(7)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()+i+1);return dkey(d)});
 openM(`<h3>Book a viewing</h3><p style="color:var(--mute);margin:6px 0 14px">${x.n} · ${x.a}</p><div class="frm"><label class="fld">Day<select id="vDay">${dts.map(d=>`<option value="${d}">${fmtD(d)}</option>`).join('')}</select></label><label class="fld">Time<select id="vTime"><option>09:00</option><option>11:00</option><option>14:00</option><option>16:00</option></select></label><label class="fld">Your name<input id="vName" autocomplete="name"></label><label class="fld">Phone<input id="vPhone" inputmode="tel" autocomplete="tel" placeholder="07XX XXX XXX"></label></div><div class="warn" id="vWarn" role="alert"></div><div style="display:flex;gap:10px;justify-content:flex-end;margin-top:14px;flex-wrap:wrap"><button class="btn ghost" data-x>Cancel</button><button class="btn" id="vGo">Request viewing</button></div>`);
 $('#vGo').onclick=()=>{const n=$('#vName').value.trim(),ph=$('#vPhone').value.replace(/\D/g,'');if(!n){$('#vWarn').textContent='Please add your name.';return}if(ph.length<9){$('#vWarn').textContent='Please add a phone number.';return}
  const msg=`Hello Nyumba Homes, I'd like to view:\n${x.n} (${x.a})\n${x.m==='sale'?'For sale':'To rent'} ${KES(x.p)}${x.m==='rent'?'/month':''}\n${fmtD($('#vDay').value)} at ${$('#vTime').value}\nName: ${n}\nPhone: ${$('#vPhone').value}`;
  sendWA(msg,'Send your viewing request')}};
/* calculator */
const cs={P:8900000,D:20,R:13.5,Y:15};const sync=()=>{cs.P=+$('#cP').value;cs.D=+$('#cD').value;cs.R=+$('#cR').value;cs.Y=+$('#cY').value;const loan=cs.P*(1-cs.D/100),r=cs.R/100/12,n=cs.Y*12;const pay=r?loan*r/(1-Math.pow(1+r,-n)):loan/n;
 $('#oP').textContent=KES(cs.P);$('#oD').textContent=cs.D+'% · '+KES(cs.P*cs.D/100);$('#oR').textContent=cs.R+'%';$('#oY').textContent=cs.Y+' years';$('#mp').textContent=KES(pay);$('#mpd').textContent='Loan '+KES(loan)+' · total interest '+KES(pay*n-loan)};
[['cP',cs.P],['cD',cs.D],['cR',cs.R],['cY',cs.Y]].forEach(([i,v])=>{$('#'+i).value=v;$('#'+i).oninput=sync});sync();
setRange();draw();
'''
)
