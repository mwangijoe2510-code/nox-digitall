(()=>{
'use strict';
const CFG=__CFG__,K=CFG.kind;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const KEY='nox-pos-'+CFG.id+'-v2',D=864e5,R0=n=>Math.round(n);
const num=n=>R0(n).toLocaleString('en-KE'),KES=n=>'KES '+num(n);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const dkey=d=>{d=new Date(d);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const qf=q=>String(Math.round(q*100)/100);
const store={get(){try{return JSON.parse(localStorage.getItem(KEY))}catch(e){return null}},set(v){try{localStorage.setItem(KEY,JSON.stringify(v))}catch(e){}}};
const toast=t=>{const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),2400)};
const waNum=p=>{p=String(p||'').replace(/\D/g,'');if(p.startsWith('0'))p='254'+p.slice(1);else if(p.length===9)p='254'+p;return p};
const PAYN={cash:'Cash',mpesa:'M-Pesa',card:'Card',credit:'On credit',insurance:'Insurance'};
const dl=(name,text,type)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:type||'text/plain'}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)};
const csvOf=rows=>'\ufeff'+rows.map(r=>r.map(v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"').join(',')).join('\r\n');

/* ---------- state ---------- */
function seed(){
 const P=CFG.products.map((p,i)=>{
  const o={id:'p'+i,em:p.em||'📦',name:p.n,cat:p.c,price:p.p,low:p.low!=null?p.low:(p.svc?0:8),code:p.k||String(1001+i)};
  if(p.svc){o.svc=1;o.dur=p.dur||30;o.stock=0}
  else if(p.vars){o.vars=Object.assign({},p.vars);o.stock=Object.values(p.vars).reduce((a,b)=>a+b,0)}
  else o.stock=p.s!=null?p.s:20;
  if(p.step)o.step=p.step;if(p.unit)o.unit=p.unit;if(p.rx)o.rx=1;if(p.gen)o.gen=p.gen;
  if(p.exp!=null){o.exp=dkey(Date.now()+p.exp*D);o.batch=p.b||('B'+(20+i)+String.fromCharCode(65+i%26))}
  return o});
 const st={v:2,products:P,sales:[],n:1000,mode:'day'};
 if(K==='retail')st.held=[];
 if(K==='agrovet')st.cust=CFG.cust.map((c,i)=>({id:'c'+i,name:c[0],phone:c[1],limit:c[2],bal:c[3],led:c[3]?[{at:Date.now()-5*D,d:'Opening balance',a:c[3]}]:[]}));
 if(K==='restaurant'){st.tables=CFG.tables.map(t=>({id:t[0],name:t[1],seats:t[2],lines:[],guests:0,at:0}));st.tix=[];st.kn=100;st.cur=''}
 if(K==='salon'){st.staff=CFG.staff.map((s,i)=>({id:'s'+i,name:s[0],role:s[1],comm:s[2]}));st.appts=[];st.an=0;
  (CFG.appts||[]).forEach(a=>{const sv=P.find(p=>p.name===a[3]);st.appts.push({id:'a'+(++st.an),day:dkey(Date.now()+a[0]*D),staff:'s'+a[1],start:a[2],len:Math.ceil(sv.dur/30),svc:sv.id,cust:a[4],phone:a[5],st:'booked'})})}
 if(K==='pharmacy')st.reg=[];
 return st}
let S=store.get();if(!S||S.v!==2||!S.products)S=seed();
const save=()=>store.set(S);
let CART=[],TIP=0,tab='cash',CURV='';
const META={cust:'',name:'',phone:'',patient:'',presc:'',appt:''};
const H={};
const curT=()=>K==='restaurant'?S.tables.find(t=>t.id===S.cur):null;
const cart=()=>K==='restaurant'?(curT()?curT().lines:[]):CART;
const setCart=a=>{if(K==='restaurant'){if(curT())curT().lines=a}else CART=a};
const prod=id=>S.products.find(x=>x.id===id);
const lkey=(id,v,sent)=>id+'|'+(v||'')+'|'+(sent?1:0);
const inCart=(id,v)=>cart().filter(l=>l.id===id&&!l.sent&&(v==null||l.v===v)).reduce((s,l)=>s+l.qty,0);
const expired=p=>!!p.exp&&p.exp<dkey(Date.now());
const daysTo=p=>Math.round((new Date(p.exp+'T00:00:00')-new Date(dkey(Date.now())+'T00:00:00'))/D);
const avail=p=>p.svc?Infinity:p.stock-inCart(p.id);
const lineAmt=l=>R0(prod(l.id).price*l.qty);
const isVat=()=>$('#vatOn').checked;

/* ---------- theme, clock, nav ---------- */
const setMode=m=>{S.mode=m;document.documentElement.dataset.mode=m;$('#theme').textContent=m==='night'?'☀️':'🌙';$('meta[name=theme-color]').content=m==='night'?'#0e0d14':'#2a1f4d';save()};
$('#theme').onclick=()=>setMode(S.mode==='night'?'day':'night');setMode(S.mode||'day');
const tick=()=>{$('#clock').textContent=new Date().toLocaleString('en-KE',{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})};tick();setInterval(tick,20000);
const DRAW={};
function go(v){CURV=v;const nv=$('#nav');$$('#nav button').forEach(b=>{const on=b.dataset.v===v;b.classList.toggle('on',on);if(on){const l=b.getBoundingClientRect().left-nv.getBoundingClientRect().left+nv.scrollLeft;nv.scrollTo({left:Math.max(0,l-nv.clientWidth/2+b.offsetWidth/2),behavior:'smooth'})}});$$('.view').forEach(x=>x.classList.toggle('on',x.id===v));$('#cart').classList.remove('open');if(DRAW[v])DRAW[v]();syncBar();badges()}
$('#nav').onclick=e=>{const b=e.target.closest('button');if(b)go(b.dataset.v)};
function badges(){if(!H.badge)return;$$('#nav button').forEach(b=>{const n=H.badge(b.dataset.v);let e=b.querySelector('.nbadge');if(n){if(!e){e=document.createElement('span');e.className='nbadge';b.appendChild(e)}e.textContent=n}else if(e)e.remove()})}

/* ---------- modal helpers ---------- */
function openM(html,cls){const m=$('#mGen');m.firstElementChild.className='box '+(cls||'');m.firstElementChild.innerHTML=html;m.classList.add('on')}
const closeM=()=>$('#mGen').classList.remove('on');
$('#mGen').onclick=e=>{if(e.target.id==='mGen'||e.target.closest('[data-x]'))closeM()};

/* ---------- catalogue ---------- */
const cats=()=>['All',...new Set(S.products.map(p=>p.cat))];
let cat='All';
function drawCats(){$('#cats').innerHTML=cats().map(c=>`<button class="chip ${c===cat?'on':''}" data-c="${esc(c)}">${esc(c)}</button>`).join('');const dl=$('#catlist');if(dl)dl.innerHTML=cats().slice(1).map(c=>`<option value="${esc(c)}">`).join('')}
$('#cats').onclick=e=>{const b=e.target.closest('.chip');if(!b)return;cat=b.dataset.c;drawCats();drawGrid()};
function cardInfo(p){
 const left=avail(p);let st,cls='',badge='';
 if(p.svc)st=p.dur+' min';
 else{st=left<=0?'Out':qf(left)+(p.unit&&p.step?' '+p.unit:'')+' left';if(left<=p.low)cls+=' lowc'}
 if(K==='pharmacy'){if(p.rx)badge='<span class="rxb">Rx</span>';if(expired(p)){st='Expired';cls+=' expd'}else if(p.exp&&daysTo(p)<=90&&left>0)st='Exp '+daysTo(p)+'d'}
 if(K==='restaurant'&&left<=0)st='Sold out';
 return{st,cls,badge,left}}
function drawGrid(){drawCats();const q=$('#q').value.trim().toLowerCase();
 const list=S.products.filter(p=>(cat==='All'||p.cat===cat)&&(!q||(p.name+' '+p.code+' '+(p.gen||'')).toLowerCase().includes(q)));
 $('#grid').innerHTML=list.length?list.map(p=>{const c=cardInfo(p),n=inCart(p.id);const dis=(c.left<=0&&K!=='pharmacy')||(K==='pharmacy'&&expired(p));
  return `<button class="prod ${dis?'out':''}${c.cls}" data-id="${p.id}">${n?`<span class="qb">${qf(n)}</span>`:''}<span class="st ${c.cls.includes('lowc')||c.cls.includes('expd')?'low':''}">${c.st}</span>${c.badge}<span class="em">${p.em||'📦'}</span><b>${esc(p.name)}</b><span class="pr">${KES(p.price)}${p.unit&&p.step?'<small> / '+esc(p.unit)+'</small>':''}</span></button>`}).join(''):'<p class="empty" style="grid-column:1/-1">No products match. Add one in the stock screen.</p>'}
$('#grid').onclick=e=>{const b=e.target.closest('.prod');if(b)tap(prod(b.dataset.id))};
$('#q').oninput=drawGrid;
$('#q').onkeydown=e=>{if(e.key!=='Enter')return;const v=e.target.value.trim();if(!v)return;const p=S.products.find(x=>x.code&&x.code===v)||(()=>{const l=S.products.filter(x=>x.name.toLowerCase().includes(v.toLowerCase()));return l.length===1?l[0]:null})();if(p){tap(p);e.target.value='';drawGrid()}else toast('No single match for "'+v+'"')};
function tap(p){if(!p)return;if(K==='restaurant'&&!curT()){toast('Pick a table first');go('tables');return}
 if(H.tap&&H.tap(p))return;add(p.id)}

/* ---------- cart ---------- */
function add(id,d,v){const p=prod(id);if(!p)return;if(K==='restaurant'&&!curT()){toast('Pick a table first');go('tables');return}
 if(K==='pharmacy'&&expired(p)){toast('Expired batch: it cannot be sold');return}
 const step=p.step||1;if(d==null)d=step;v=v||'';
 const key=lkey(id,v,0);let l=cart().find(x=>x.k===key);const n=Math.round(((l?l.qty:0)+d)*1000)/1000;
 if(!p.svc&&d>0){const cap=v?p.vars[v]:p.stock;const used=(v?inCart(id,v):inCart(id))-(l?l.qty:0);if(used+n>cap+1e-9){toast('Only '+qf(cap-used)+' '+(v?'in size '+v:'of '+p.name)+' left');return}}
 if(n<=1e-9)setCart(cart().filter(x=>x.k!==key));
 else if(l)l.qty=n;else{const nl={k:key,id,v,qty:n,sent:0};if(K==='salon')nl.staff=META.staff||S.staff[0].id;cart().push(nl)}
 draw()}
function totals(){const sub=cart().reduce((s,l)=>s+lineAmt(l),0);const dv=+$('#disc').value||0;const d=Math.min(sub,$('#discT').value==='p'?sub*Math.min(dv,100)/100:dv);const total=Math.max(0,sub-d);const vat=isVat()?total-total/1.16:0;return{sub,d:R0(d),total:R0(total),vat}}
function lineHTML(l){const p=prod(l.id);if(!p)return'';const un=p.step&&p.unit?' / '+esc(p.unit):'';
 let ex='';if(H.lineExtra)ex=H.lineExtra(l,p)||'';
 const locked=l.sent;
 return `<div class="line"><div><b>${p.em||''} ${esc(p.name)}${l.v?' <span class="tag">'+esc(l.v)+'</span>':''}${locked?' <span class="tag ok">sent</span>':''}</b><div class="sub">${KES(p.price)}${un} each</div>${ex}</div><div class="amt">${KES(lineAmt(l))}</div><div class="qty">${locked?`<span class="fixq">× ${qf(l.qty)}</span>`:`<button data-a="-" data-k="${l.k}" aria-label="Less">−</button><input class="qin" type="number" inputmode="decimal" min="0" step="${p.step||1}" value="${qf(l.qty)}" data-a="set" data-k="${l.k}" aria-label="Quantity"><button data-a="+" data-k="${l.k}" aria-label="More">＋</button><button class="rm" data-a="x" data-k="${l.k}">Remove</button>`}</div></div>`}
function drawCart(){
 const L=cart();
 $('#lines').innerHTML=L.length?L.map(lineHTML).join(''):`<p class="empty">${CFG.emptyCart||'The sale is empty.<br>Tap products to add them.'}</p>`;
 $('#cartTop').innerHTML=H.cartTop?H.cartTop():'';
 const t=totals();$('#sub').textContent=KES(t.sub);$('#discA').textContent=t.d?'− '+KES(t.d):'—';$('#vat').textContent=KES(t.vat);$('#total').textContent=KES(t.total);
 $('#pay').disabled=!L.length;$('#pay').textContent=L.length?(CFG.payLabel||'Charge')+' '+KES(t.total):(CFG.payLabel||'Charge');
 if(H.cartExtra)$('#cartExtra').innerHTML=H.cartExtra();
 const n=L.reduce((s,l)=>s+l.qty,0);$('#cbn').textContent=qf(n)+(n===1?' item':' items')+' · View '+(CFG.cartWord||'sale');$('#cbt').textContent=KES(t.total);syncBar()}
function syncBar(){const open=$('#cart').classList.contains('open');$('#cartbar').classList.toggle('hide',!cart().length||open||CURV!=='sell')}
function draw(){drawGrid();drawCart();badges()}
DRAW.sell=draw;
$('#lines').onclick=e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.a,k=b.dataset.k;const l=cart().find(x=>x.k===k);if(!l)return;const p=prod(l.id),st=p.step||1;if(a==='+')add(l.id,st,l.v);else if(a==='-')add(l.id,-st,l.v);else if(a==='x'){setCart(cart().filter(x=>x.k!==k));draw()}};
$('#lines').onchange=e=>{const i=e.target;if(i.dataset.a==='set'){const l=cart().find(x=>x.k===i.dataset.k);if(!l)return;const v=Math.max(0,+i.value||0);add(l.id,v-l.qty,l.v);draw()}else if(H.lineChange)H.lineChange(e)};
$('#clear').onclick=()=>{setCart(cart().filter(l=>l.sent));if(K==='restaurant'&&curT()&&!curT().lines.length)curT().at=0;save();draw()};
$('#disc').oninput=drawCart;$('#discT').onchange=drawCart;$('#vatOn').onchange=drawCart;
$('#cartbar').onclick=()=>{$('#cart').classList.add('open');syncBar()};
$('#closeCart').onclick=()=>{$('#cart').classList.remove('open');syncBar()};
$('#cartTop').addEventListener('input',e=>{if(H.topInput)H.topInput(e)});
$('#cartTop').addEventListener('change',e=>{if(H.topChange)H.topChange(e)});
$('#cartTop').addEventListener('click',e=>{if(H.topClick)H.topClick(e)});
$('#cartExtra').addEventListener('click',e=>{if(H.extraClick)H.extraClick(e)});

/* ---------- payment ---------- */
function grand(){return totals().total+TIP}
function openPay(){const L=cart();if(!L.length)return;if(H.canPay&&!H.canPay())return;
 const t=totals();TIP=0;tab=CFG.pay[0];
 $('#ptabs').innerHTML=CFG.pay.map(p=>`<button data-p="${p}">${PAYN[p]}</button>`).join('');
 $('#tipRow').hidden=!CFG.tip;if(CFG.tip)drawTip();
 $('#tend').value='';$('#chg').textContent='KES 0';$('#mph').value='';$('#mem').value='';
 $('#stk').textContent="An STK push prompt will be sent to the customer's phone. (Simulated in this demo.)";
 setTab();payUpdate();$('#mPay').classList.add('on')}
function drawTip(){const t=totals().total;const o=[0,5,10,15];$('#tipChips').innerHTML=o.map(p=>`<button data-t="${p}" class="${TIP===R0(t*p/100)&&!$('#tipCustom').value?'on':''}">${p?p+'%':'No tip'}</button>`).join('')}
$('#tipChips').onclick=e=>{const b=e.target.closest('button');if(!b)return;TIP=R0(totals().total*b.dataset.t/100);$('#tipCustom').value='';drawTip();payUpdate()};
$('#tipCustom').oninput=()=>{TIP=Math.max(0,R0(+$('#tipCustom').value||0));drawTip();payUpdate()};
function payUpdate(){const g=grand();$('#due').textContent=KES(g);$('#tipAmt').textContent=TIP?'incl. tip '+KES(TIP):'';
 const base=Math.ceil(g/100)*100;$('#quick').innerHTML=[g,base,base+100,Math.ceil(g/500)*500+500,1000,2000,5000].filter((v,i,a)=>v>=g&&a.indexOf(v)===i).slice(0,5).map(v=>`<button data-v="${v}">${v===g?'Exact':KES(v)}</button>`).join('');
 const c=(+$('#tend').value||0)-g;$('#chg').textContent=!$('#tend').value?'KES 0':(c>=0?KES(c):'Short by '+KES(-c));
 if(tab==='credit'&&H.creditInfo)$('#creditInfo').innerHTML=H.creditInfo(g)}
function setTab(){$$('#ptabs button').forEach(b=>b.classList.toggle('on',b.dataset.p===tab));['cash','mpesa','card','credit','insurance'].forEach(p=>{const e=$('#p-'+p);if(e)e.hidden=tab!==p});payUpdate()}
$('#ptabs').onclick=e=>{const b=e.target.closest('button');if(b){tab=b.dataset.p;setTab()}};
$('#quick').onclick=e=>{const b=e.target.closest('button');if(b){$('#tend').value=b.dataset.v;payUpdate()}};
$('#tend').oninput=payUpdate;
$('#pay').onclick=openPay;
$('#payCancel').onclick=()=>$('#mPay').classList.remove('on');
$('#mPay').onclick=e=>{if(e.target.id==='mPay')$('#mPay').classList.remove('on')};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
$('#payGo').onclick=async()=>{if($('#payGo').disabled)return;const t=totals(),g=t.total+TIP;let ref='',member='';
 if(tab==='cash'&&(+$('#tend').value||0)<g){toast('Cash received is less than the amount due');return}
 if(tab==='credit'){const err=H.creditCheck?H.creditCheck(g):'';if(err){toast(err);return}}
 if(tab==='mpesa'){const ph=$('#mph').value.replace(/\D/g,'');if(ph.length<9){toast('Enter the customer phone number');return}$('#payGo').disabled=true;$('#stk').innerHTML='<div class="spin"></div>Waiting for the customer to enter their M-Pesa PIN…';await wait(2200);ref='DEMO'+Math.random().toString(36).slice(2,8).toUpperCase();$('#stk').innerHTML='✅ Payment received · <b>'+ref+'</b>';await wait(650);$('#payGo').disabled=false}
 if(tab==='insurance'){member=$('#mem').value.trim();if(member.length<4){toast('Enter the member number');return}$('#payGo').disabled=true;$('#insMsg').innerHTML='<div class="spin"></div>Checking cover and submitting the claim…';await wait(1600);ref='CLM'+Math.random().toString(36).slice(2,7).toUpperCase();$('#insMsg').innerHTML='✅ Claim submitted · <b>'+ref+'</b>';await wait(600);$('#payGo').disabled=false}
 const lines=cart().map(l=>{const p=prod(l.id);const o={id:p.id,name:p.name,qty:l.qty,price:p.price,v:l.v||'',sent:l.sent?1:0};if(l.staff)o.staff=l.staff;if(l.note)o.note=l.note;if(p.rx)o.rx=1;if(p.batch)o.batch=p.batch;if(p.cat)o.cat=p.cat;return o});
 const sale={id:'R'+(++S.n),at:Date.now(),lines,sub:t.sub,disc:t.d,vat:t.vat,tip:TIP,total:t.total,pay:tab,ref,member,tendered:tab==='cash'?+$('#tend').value:g,void:false};
 lines.forEach(l=>{if(l.sent)return;const p=prod(l.id);if(!p||p.svc)return;p.stock=Math.max(0,Math.round((p.stock-l.qty)*1000)/1000);if(l.v&&p.vars)p.vars[l.v]=Math.max(0,p.vars[l.v]-l.qty)});
 if(H.finish)H.finish(sale);
 S.sales.unshift(sale);
 if(K!=='restaurant')CART=[];
 META.appt='';
 save();$('#disc').value='';$('#mPay').classList.remove('on');$('#cart').classList.remove('open');
 const low=S.products.filter(p=>!p.svc&&p.stock<=p.low&&lines.some(l=>l.id===p.id));
 if(K==='restaurant')go('tables');else draw();
 showReceipt(sale);if(low.length)setTimeout(()=>toast('Low stock: '+low.map(p=>p.name+' ('+qf(p.stock)+')').join(', ')),700)};

/* ---------- receipt ---------- */
const lineName=l=>l.name+(l.v?' ('+l.v+')':'');
function receiptText(s){const r=[CFG.biz.toUpperCase(),'Receipt '+s.id+' · '+new Date(s.at).toLocaleString('en-KE'),''];s.lines.forEach(l=>r.push(qf(l.qty)+' x '+lineName(l)+'  '+num(l.qty*l.price)));r.push('');if(s.disc)r.push('Discount -'+num(s.disc));if(s.tip)r.push('Tip '+num(s.tip));r.push('TOTAL KES '+num(s.total+(s.tip||0)),'Paid by '+(PAYN[s.pay]||s.pay),'','Thank you! Powered by NOX Digital (demo receipt)');return r.join('\n')}
function showReceipt(s){const meta=(H.meta?H.meta(s):[]).map(m=>`<div class="l"><span>${esc(m[0])}</span><span>${esc(m[1])}</span></div>`).join('');
 const sgn=s.refund?-1:1;
 $('#rcpt').innerHTML=`<div class="receipt"><h4>${esc(CFG.biz.toUpperCase())}</h4><div class="c">${esc(CFG.addr)}<br>${new Date(s.at).toLocaleString('en-KE')}<br>${s.refund?'REFUND ':'Receipt '}${s.id}${s.void?' · VOIDED':''}</div><hr>${meta}${meta?'<hr>':''}${s.lines.map(l=>`<div class="l"><span>${qf(l.qty)} × ${esc(lineName(l))}</span><span>${num(l.qty*l.price)}</span></div>${l.note?`<div class="c" style="text-align:left;font-size:11px">${esc(l.note)}</div>`:''}`).join('')}<hr><div class="l"><span>Subtotal</span><span>${num(s.sub)}</span></div>${s.disc?`<div class="l"><span>Discount</span><span>-${num(s.disc)}</span></div>`:''}${s.vat?`<div class="l"><span>VAT incl.</span><span>${num(s.vat)}</span></div>`:''}${s.tip?`<div class="l"><span>Tip</span><span>${num(s.tip)}</span></div>`:''}<div class="l t"><span>TOTAL</span><span>KES ${num(s.total+(s.tip||0))}</span></div><hr><div class="l"><span>Paid by</span><span>${s.pay==='mpesa'?'M-Pesa '+esc(s.ref):s.pay==='insurance'?'Insurance '+esc(s.ref):(PAYN[s.pay]||s.pay)}</span></div>${s.pay==='cash'&&!s.refund?`<div class="l"><span>Cash</span><span>${num(s.tendered)}</span></div><div class="l"><span>Change</span><span>${num(s.tendered-s.total-(s.tip||0))}</span></div>`:''}${H.rcptFoot?H.rcptFoot(s):''}<hr><div class="c">${esc(CFG.thanks||'Thank you, karibu tena!')}<br>Powered by NOX Digital · Eldoret<br>Demo receipt, not a tax invoice</div></div>`;
 $('#rWa').href='https://wa.me/'+(s.waPhone||'')+'?text='+encodeURIComponent(receiptText(s));$('#mReceipt').classList.add('on')}
$('#rDone').onclick=()=>$('#mReceipt').classList.remove('on');$('#rPrint').onclick=()=>window.print();
$('#mReceipt').onclick=e=>{if(e.target.id==='mReceipt')$('#mReceipt').classList.remove('on')};

/* ---------- stock ---------- */
const COLS=CFG.cols||[];
function buildForm(){const F=[['pn','Name','text','Item name'],['pc','Category','text','e.g. '+(CFG.products[0].c),'catlist'],['pp','Price (KES)','number',''],...(CFG.svcOnly?[]:[['ps','In stock','number','']]),['pk','Code (optional)','text','SKU / barcode'],...(CFG.fields||[]).map(f=>[f.id,f.label,f.type||'text',f.ph||''])];
 $('#addForm').innerHTML=F.map(f=>`<label><span class="lbl">${f[1]}</span><input class="in" id="${f[0]}" type="${f[2]}" ${f[2]==='number'?'min="0" inputmode="decimal"':''} placeholder="${esc(f[3])}" ${f[4]?'list="'+f[4]+'"':''}></label>`).join('')+'<button class="btn" id="addP">Add item</button><datalist id="catlist"></datalist>';
 $('#addP').onclick=addProduct}
function addProduct(){const n=$('#pn').value.trim(),c=$('#pc').value.trim()||'General',pr=+$('#pp').value;if(!n||$('#pp').value===''||!(pr>=0)){toast('Add a name and a price');return}
 const p={id:'p'+Date.now(),em:CFG.newEm||'📦',name:n,cat:c,price:pr,low:8,code:$('#pk').value.trim(),stock:$('#ps')?+$('#ps').value||0:0};
 (CFG.fields||[]).forEach(f=>{const v=$('#'+f.id).value.trim();if(!v)return;
  if(f.k==='exp'){p.exp=v;p.batch='B'+String(Date.now()).slice(-5)}else if(f.k==='vars'){p.vars={};v.split(',').map(x=>x.trim()).filter(Boolean).forEach(x=>p.vars[x]=Math.max(1,Math.round(p.stock/v.split(',').length)||5));p.stock=Object.values(p.vars).reduce((a,b)=>a+b,0)}
  else if(f.k==='rx'){if(/^(y|yes|1|true|rx)/i.test(v))p.rx=1}
  else if(f.k==='unit')p.unit=v;else if(f.k==='dur'){p.svc=1;p.dur=+v||30;p.stock=0}else if(f.k==='step')p.step=+v||1});
 S.products.unshift(p);save();drawStock();toast('Item added');['pn','pc','pp','ps','pk',...(CFG.fields||[]).map(f=>f.id)].forEach(i=>{const e=$('#'+i);if(e)e.value=''})}
function stockCell(p){if(p.svc)return'<span class="tag">service</span>';
 if(p.vars)return'<div class="vgrid">'+Object.keys(p.vars).map(s=>`<label>${esc(s)}<input class="in" type="number" min="0" value="${p.vars[s]}" data-vv="${esc(s)}" data-id="${p.id}"></label>`).join('')+'</div>';
 return `<input class="in" type="number" min="0" step="${p.step?'0.5':'1'}" value="${p.stock}" data-f="stock" data-id="${p.id}" style="width:84px"> ${p.stock<=p.low?'<span class="tag low">low</span>':''}`}
function drawStock(){const ex=COLS.map(c=>`<th>${c.label}</th>`).join('');
 $('#stockHead').innerHTML=`<tr><th>Item</th><th>Category</th><th>Price</th><th>${CFG.svcOnly?'Type':'Stock'}</th>${ex}<th></th></tr>`;
 $('#stockRows').innerHTML=S.products.map(p=>{const exc=COLS.map(c=>{let v=p[c.k];if(c.k==='exp'&&p.exp){const d=daysTo(p);const f=d<0?'<span class="tag exp">expired</span>':d<=90?'<span class="tag soon">'+d+' days</span>':'';return `<td><input class="in" type="date" value="${esc(p.exp)}" data-f="exp" data-id="${p.id}" style="width:150px"> ${f}</td>`}
   if(c.k==='rx')return `<td>${p.rx?'<span class="tag rx">Rx</span>':'—'}</td>`;
   return `<td>${p[c.k]!=null?esc(p[c.k]):'—'}</td>`}).join('');
  return `<tr><td>${p.em||'📦'} <b>${esc(p.name)}</b><br><small style="color:var(--mute)">${esc(p.code||'')}${p.batch?' · batch '+esc(p.batch):''}</small></td><td>${esc(p.cat)}</td><td><input class="in" type="number" min="0" value="${p.price}" data-f="price" data-id="${p.id}" style="width:96px"></td><td>${stockCell(p)}</td>${exc}<td style="white-space:nowrap">${p.svc?'':`<button class="btn ghost sm" data-r="${p.id}">+10</button> `}${K==='pharmacy'&&expired(p)&&p.stock?`<button class="btn ghost sm" data-w="${p.id}">Write off</button> `:''}<button class="btn ghost sm" data-d="${p.id}" style="color:var(--bad)">Delete</button></td></tr>`}).join('');drawCats()}
DRAW.stock=drawStock;
$('#stockRows').onchange=e=>{const i=e.target;const p=prod(i.dataset.id);if(!p)return;
 if(i.dataset.vv!=null){p.vars[i.dataset.vv]=Math.max(0,R0(+i.value||0));p.stock=Object.values(p.vars).reduce((a,b)=>a+b,0)}
 else if(i.dataset.f==='exp'){if(i.value)p.exp=i.value}
 else if(i.dataset.f){p[i.dataset.f]=Math.max(0,+i.value||0)}else return;save();drawStock();toast('Saved')};
$('#stockRows').onclick=e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.r){const p=prod(b.dataset.r);if(p.vars){Object.keys(p.vars).forEach(k=>p.vars[k]+=3);p.stock=Object.values(p.vars).reduce((a,c)=>a+c,0);toast('Added 3 to every size')}else{p.stock+=10;if(K==='pharmacy'&&expired(p)){p.exp=dkey(Date.now()+400*D);p.batch='B'+String(Date.now()).slice(-5)}toast('Added 10 to stock'+(K==='pharmacy'?' (new batch)':''))}save();drawStock()}
 if(b.dataset.w){const p=prod(b.dataset.w);p.stock=0;save();drawStock();toast('Expired batch written off')}
 if(b.dataset.d&&confirm('Delete this item?')){S.products=S.products.filter(x=>x.id!==b.dataset.d);setCart(cart().filter(l=>l.id!==b.dataset.d));save();drawStock()}};

/* ---------- sales ---------- */
function saleMeta(s){return H.metaShort?H.metaShort(s):''}
function drawSales(){$('#saleRows').innerHTML=S.sales.length?S.sales.slice(0,200).map(s=>`<tr><td><b>${s.id}</b>${s.refund?' <span class="tag void">refund</span>':''}</td><td>${new Date(s.at).toLocaleString('en-KE',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}</td><td>${qf(s.lines.reduce((a,l)=>a+l.qty,0))}${saleMeta(s)}</td><td>${PAYN[s.pay]||s.pay}</td><td>${s.void?'<span class="tag void">void</span> ':''}${KES(s.total+(s.tip||0))}</td><td style="white-space:nowrap"><button class="btn ghost sm" data-o="${s.id}">Receipt</button> ${s.void||s.refund?'':`${H.ret?`<button class="btn ghost sm" data-ret="${s.id}">Return</button> `:''}<button class="btn ghost sm" data-v="${s.id}" style="color:var(--bad)">Void</button>`}</td></tr>`).join(''):'<tr><td colspan="6" class="empty">No sales yet. Make one on the sell screen.</td></tr>'}
DRAW.sales=drawSales;
$('#saleRows').onclick=e=>{const b=e.target.closest('button');if(!b)return;const find=id=>S.sales.find(s=>s.id===id);
 if(b.dataset.o)showReceipt(find(b.dataset.o));
 if(b.dataset.ret&&H.ret)H.ret(find(b.dataset.ret));
 if(b.dataset.v&&confirm('Void this sale and put the items back in stock?')){const s=find(b.dataset.v);s.void=true;s.lines.forEach(l=>{const p=prod(l.id);if(!p||p.svc)return;p.stock+=l.qty;if(l.v&&p.vars)p.vars[l.v]=(p.vars[l.v]||0)+l.qty});if(H.onVoid)H.onVoid(s);save();drawSales();toast('Sale voided, stock restored')}};

/* ---------- report ---------- */
const okSales=()=>S.sales.filter(s=>!s.void);
const sumT=a=>a.reduce((x,s)=>x+s.total,0);
const row=(a,b)=>`<div class="rw"><span>${a}</span><b>${b}</b></div>`;
function drawReport(){const ok=okSales(),d0=new Date();d0.setHours(0,0,0,0);const today=ok.filter(s=>s.at>=d0);
 const k=[['Sales today',KES(sumT(today))],['Receipts today',today.filter(s=>!s.refund).length],['Average sale',today.filter(s=>!s.refund).length?KES(sumT(today)/today.filter(s=>!s.refund).length):'—'],['Items sold today',qf(today.reduce((a,s)=>a+s.lines.reduce((x,l)=>x+l.qty,0),0))],['Low stock items',S.products.filter(p=>!p.svc&&p.stock<=p.low).length]];
 if(H.kpi)k.push(...H.kpi(ok,today));
 $('#kpis').innerHTML=k.map(k=>`<div class="kpi"><span>${k[0]}</span><b>${k[1]}</b></div>`).join('');
 const days=[...Array(7)].map((_,i)=>{const d=new Date(d0);d.setDate(d.getDate()-(6-i));const e=new Date(d);e.setDate(e.getDate()+1);return{l:d.toLocaleDateString('en-KE',{weekday:'short'}),v:sumT(ok.filter(s=>s.at>=d&&s.at<e))}});const mx=Math.max(1,...days.map(d=>d.v));
 $('#bars').innerHTML=days.map(d=>`<div><span>${d.v>0?Math.round(d.v/100)/10+'k':''}</span><i style="height:${Math.max(2,Math.max(0,d.v)/mx*78)}%"></i>${d.l}</div>`).join('');
 $('#pm').innerHTML=CFG.pay.map(k=>row(PAYN[k],KES(today.filter(s=>s.pay===k).reduce((a,s)=>a+s.total+(s.tip||0),0)))).join('');
 const m={};ok.forEach(s=>s.lines.forEach(l=>m[l.name]=(m[l.name]||0)+l.qty));const top=Object.entries(m).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,5);
 $('#top').innerHTML=top.length?top.map(([n,q])=>row(esc(n),qf(q)+' sold')).join(''):'<p class="empty" style="padding:10px">Nothing sold yet.</p>';
 $('#xr').innerHTML=H.extraReport?H.extraReport(ok,today):''}
DRAW.report=drawReport;
$('#csv').onclick=()=>{dl('sales.csv',csvOf([['Receipt','Time','Items','Paid by','Discount','VAT','Tip','Total','Void'],...S.sales.map(s=>[s.id,new Date(s.at).toISOString(),s.lines.map(l=>qf(l.qty)+'x '+lineName(l)).join('; '),PAYN[s.pay]||s.pay,s.disc,R0(s.vat),s.tip||0,s.total,s.void?'yes':'no'])]),'text/csv')};
$('#seed').onclick=()=>{const ps=S.products.filter(p=>p.svc||p.stock>0&&!(K==='pharmacy'&&expired(p)));if(!ps.length)return;
 for(let i=0;i<40;i++){const at=Date.now()-Math.random()*6.5*D-3600e3;const n=1+Math.floor(Math.random()*3);const lines=[...Array(n)].map(()=>{const p=ps[Math.floor(Math.random()*ps.length)];const st=p.step||1;let o={id:p.id,name:p.name,qty:st*(1+Math.floor(Math.random()*(p.step?4:2))),price:p.price,v:p.vars?Object.keys(p.vars)[0]:'',cat:p.cat,sent:0};if(K==='salon'&&p.svc)o.staff=S.staff[Math.floor(Math.random()*S.staff.length)].id;if(p.rx)o.rx=1;return o});
  const sub=lines.reduce((a,l)=>a+R0(l.qty*l.price),0);const pay=CFG.pay.filter(x=>x!=='credit'&&x!=='insurance');const s={id:'R'+(++S.n),at,lines,sub,disc:0,vat:isVat()?sub-sub/1.16:0,tip:CFG.tip&&Math.random()<.5?R0(sub*.1):0,total:sub,pay:pay[i%pay.length],ref:'',tendered:sub,void:false};if(H.seedMeta)H.seedMeta(s,i);S.sales.push(s)}
 S.sales.sort((a,b)=>b.at-a.at);save();drawReport();toast('Added 40 sample sales')};
$('#reset').onclick=()=>{if(confirm('Reset this demo to its starting data and clear all sales?')){const m=S.mode;S=seed();S.mode=m;CART=[];META.cust=META.name=META.phone=META.patient=META.presc=META.appt='';save();setMode(m);go(CFG.start||'sell');toast('Demo reset')}};

/* ---------- about ---------- */
$('#about').onclick=()=>{$('#about').classList.remove('pulse');openM(`<h2>${CFG.icon} ${esc(CFG.biz)}</h2><p class="lead" style="margin:0 0 10px">${esc(CFG.about)}</p><h3 style="margin:14px 0 6px;font-size:15px">Try this</h3><ol style="margin:0 0 12px;padding-left:20px;line-height:1.6">${CFG.tour.map(t=>`<li>${t}</li>`).join('')}</ol><p style="color:var(--mute);font-size:13px;margin:0 0 14px">Everything you do is saved only in this browser. M-Pesa, card and insurance are simulated. The real version we build for you uses a secure database, staff logins and live payments.</p><div class="row-b"><a class="btn ghost" target="_blank" rel="noopener" href="https://wa.me/254789716065?text=${encodeURIComponent('Hi NOX Digital, I tried the '+CFG.biz+' POS demo and I would like one for my business.')}">Get this built</a><button class="btn" data-x>Start using it</button></div>`,'about')};

/* ---------- kind modules ---------- */
__KIND__

/* ---------- boot ---------- */
buildForm();
document.addEventListener('keydown',e=>{if(e.key==='Escape'){$$('.modal.on').forEach(m=>m.classList.remove('on'));$('#cart').classList.remove('open');syncBar()}});
go(CFG.start||'sell');
if(!S.seen){S.seen=1;save();$('#about').classList.add('pulse');$('#about').title='New here? Tap for a 30-second walkthrough'}
setInterval(()=>{if(H.tickAge)H.tickAge()},20000);
})();
