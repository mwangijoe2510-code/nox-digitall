const unsentN=()=>cart().filter(l=>!l.sent).reduce((a,l)=>a+l.qty,0);
const pickT=id=>{S.cur=id;const t=curT();if(t&&!t.at)t.at=Date.now();save();go('sell')};
H.cartTop=()=>{const t=curT();if(!t)return'<div class="cust"><button class="btn sm" data-h="tables">Choose a table</button></div>';return `<div class="cust" style="justify-content:space-between;align-items:center"><b style="font-size:15px">${t.id==='TA'?'🛍️ ':'🍽️ '}${esc(t.name)}</b>${t.id==='TA'?'':`<span class="hold">Guests <button class="mini" data-h="g-" aria-label="Fewer guests">−</button><b>${t.guests||0}</b><button class="mini" data-h="g+" aria-label="More guests">＋</button></span>`}<button class="btn ghost sm" data-h="tables">Tables</button></div>`};
H.topClick=e=>{const b=e.target.closest('[data-h]');if(!b)return;const t=curT();if(b.dataset.h==='tables')return go('tables');if(!t)return;if(b.dataset.h==='g+')t.guests=Math.min(30,(t.guests||0)+1);if(b.dataset.h==='g-')t.guests=Math.max(0,(t.guests||0)-1);save();drawCart()};
H.cartExtra=()=>{const n=unsentN();return `<button class="btn ghost" data-h="send" ${n?'':'disabled'}>🍳 Send to kitchen${n?' ('+qf(n)+' new)':''}</button>`};
function sendKitchen(quiet){const t=curT();if(!t)return;const nl=t.lines.filter(l=>!l.sent);if(!nl.length)return;
 const tk={id:'K'+(++S.kn),tid:t.id,tname:t.name,at:Date.now(),lines:nl.map(l=>({name:prod(l.id).name+(l.v?' ('+l.v+')':''),qty:l.qty})),st:'new'};
 nl.forEach(l=>{const p=prod(l.id);p.stock=Math.max(0,p.stock-l.qty);l.sent=1;l.k=lkey(l.id,l.v,1)});
 // merge same-product lines that are now both "sent"
 const m=[];t.lines.forEach(l=>{const x=m.find(y=>y.k===l.k);if(x)x.qty+=l.qty;else m.push(l)});t.lines=m;
 S.tix.push(tk);save();draw();if(!quiet)toast('Sent to the kitchen · ticket '+tk.id)}
H.extraClick=e=>{const b=e.target.closest('[data-h="send"]');if(b)sendKitchen()};
H.canPay=()=>{if(cart().some(l=>!l.sent))sendKitchen(true);return true};
H.finish=s=>{const t=curT();s.table=t.name;s.guests=t.guests||0;t.lines=[];t.guests=0;t.at=0;S.cur=''};
H.meta=s=>s.table?[['Table',s.table+(s.guests?' · '+s.guests+' guests':'')]]:[];
H.metaShort=s=>s.table?` · ${esc(s.table)}`:'';
H.seedMeta=(s,i)=>{const t=S.tables[i%S.tables.length];s.table=t.name;s.guests=t.seats?1+i%t.seats:0};
H.badge=v=>{if(v==='tables')return S.tix.filter(k=>k.st==='ready').length;if(v==='kitchen')return S.tix.filter(k=>k.st!=='ready').length;return 0};
H.kpi=(ok,today)=>[['Tips today',KES(today.reduce((a,s)=>a+(s.tip||0),0))],['Open tables',S.tables.filter(t=>t.lines.length).length]];
H.extraReport=ok=>{const m={};ok.forEach(s=>{if(s.table)m[s.table]=(m[s.table]||0)+s.total});const top=Object.entries(m).sort((a,b)=>b[1]-a[1]).slice(0,6);return `<div class="card"><h3 style="margin:0 0 8px">Busiest tables</h3>${top.length?top.map(([n,v])=>row(esc(n),KES(v))).join(''):'<p class="empty" style="padding:10px">No table sales yet.</p>'}</div>`};
function drawTables(){const amt=t=>t.lines.reduce((a,l)=>a+lineAmt(l),0);
 $('#tgrid').innerHTML=S.tables.map(t=>{const n=t.lines.reduce((a,l)=>a+l.qty,0);const ready=S.tix.some(k=>k.tid===t.id&&k.st==='ready');return `<button class="tbl ${n?'busy':''} ${t.id==='TA'?'take':''}" data-t="${t.id}">${t.id==='TA'?'🛍️ ':''}${esc(t.name)}<small>${n?KES(amt(t))+' · '+qf(n)+' items':(t.seats?'Free · '+t.seats+' seats':'New order')}</small>${ready?'<span class="ready">🔔 Food ready</span>':''}</button>`}).join('')}
DRAW.tables=drawTables;
$('#tgrid').onclick=e=>{const b=e.target.closest('.tbl');if(b)pickT(b.dataset.t)};
const AGE=k=>Math.floor((Date.now()-k.at)/60000);
function drawKitchen(){const cols=[['new','New orders'],['cooking','Cooking'],['ready','Ready to serve']];
 $('#kds').innerHTML=cols.map(([st,label])=>{const L=S.tix.filter(k=>k.st===st).sort((a,b)=>a.at-b.at);return `<div class="kcol"><h3>${label} · ${L.length}</h3>${L.length?L.map(k=>`<div class="tkt ${st!=='ready'&&AGE(k)>=12?'late':''}"><span class="age">${AGE(k)} min</span><b>${esc(k.tname)}</b> <small style="color:var(--mute)">${k.id}</small><ul>${k.lines.map(l=>`<li>${qf(l.qty)} × ${esc(l.name)}</li>`).join('')}</ul><button class="btn sm" data-k="${k.id}">${st==='new'?'Start cooking':st==='cooking'?'Mark ready':'Served ✓'}</button></div>`).join(''):'<p class="empty" style="padding:14px">Nothing here.</p>'}</div>`}).join('')}
DRAW.kitchen=drawKitchen;
$('#kds').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=S.tix.find(x=>x.id===b.dataset.k);if(!k)return;if(k.st==='new')k.st='cooking';else if(k.st==='cooking'){k.st='ready';toast(k.tname+' food is ready')}else S.tix=S.tix.filter(x=>x!==k);save();drawKitchen();badges()};
H.tickAge=()=>{if(CURV==='kitchen')drawKitchen();badges()};
