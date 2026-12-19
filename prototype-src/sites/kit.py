KIT_CSS = r'''
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html{scroll-behavior:smooth;scroll-padding-top:76px}
body{margin:0;font:16px/1.6 "Instrument Sans",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;background:var(--paper);color:var(--ink);overflow-x:hidden}
img,svg{max-width:100%}
h1,h2,h3,h4{font-family:"Bricolage Grotesque","Avenir Next","Trebuchet MS",system-ui,sans-serif;line-height:1.08;letter-spacing:-.025em;margin:0}
h1{font-size:clamp(38px,7vw,78px);font-weight:800}h2{font-size:clamp(28px,4.4vw,48px);font-weight:800}h3{font-size:20px;font-weight:700}
p{margin:0}a{color:inherit}
button,input,select,textarea{font:inherit;color:inherit}button{cursor:pointer}
.wrap{width:min(1180px,100% - 32px);margin-inline:auto}
.mono{font:600 12px ui-monospace,Menlo,monospace;letter-spacing:.12em;text-transform:uppercase}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:13px 24px;border-radius:99px;border:0;background:var(--acc);color:var(--on);font-weight:700;text-decoration:none;box-shadow:0 14px 26px -14px var(--acc);transition:transform .2s,box-shadow .2s;min-height:46px}
.btn:hover{transform:translateY(-2px)}.btn:active{transform:scale(.97)}
.btn.ghost{background:transparent;color:var(--ink);border:1.5px solid var(--line);box-shadow:none}.btn.ghost:hover{border-color:var(--acc)}
.btn.sm{padding:8px 16px;min-height:38px;font-size:14px}.btn:disabled{opacity:.45;cursor:not-allowed;transform:none;box-shadow:none}
.nav{position:sticky;top:0;z-index:30;background:color-mix(in srgb,var(--paper) 86%,transparent);backdrop-filter:blur(14px);border-bottom:1px solid var(--line)}
.nb{display:flex;align-items:center;gap:18px;height:66px}
.brand{display:flex;align-items:center;gap:10px;font:800 20px "Bricolage Grotesque",system-ui,sans-serif;text-decoration:none;letter-spacing:-.02em;white-space:nowrap}
.brand .lg{width:36px;height:36px;border-radius:12px;background:var(--acc);display:grid;place-items:center;font-size:19px}
#links{display:flex;gap:4px;margin-left:auto}#links a{padding:8px 14px;border-radius:99px;text-decoration:none;font-weight:600;font-size:15px;color:var(--mute)}#links a:hover{color:var(--ink);background:color-mix(in srgb,var(--acc) 12%,transparent)}
.na{display:flex;gap:8px;align-items:center}
#mode,#burger{width:42px;height:42px;border-radius:50%;border:1px solid var(--line);background:var(--card);font-size:18px;display:grid;place-items:center}#burger{display:none}
.hero{padding:clamp(40px,8vw,96px) 0 clamp(34px,6vw,70px);position:relative;overflow:hidden}
.hero .lede{font-size:clamp(17px,2.2vw,21px);color:var(--mute);max-width:560px;margin:18px 0 26px}
.sec{padding:clamp(48px,8vw,96px) 0}.sec.alt{background:color-mix(in srgb,var(--acc) 6%,var(--paper))}
.sec .hd{margin-bottom:clamp(24px,4vw,40px);max-width:680px}.sec .hd p{color:var(--mute);margin-top:12px;font-size:17px}
.grid{display:grid;gap:18px}.g3{grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr))}.g4{grid-template-columns:repeat(auto-fill,minmax(min(100%,250px),1fr))}
.card{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:20px;box-shadow:var(--shadow)}
.pic{height:170px;border-radius:calc(var(--r) - 6px);display:grid;place-items:center;font-size:64px;margin-bottom:14px}
.chips{display:flex;gap:8px;flex-wrap:wrap}.chip{padding:8px 16px;border-radius:99px;border:1px solid var(--line);background:var(--card);font-weight:600;font-size:14px}.chip.on{background:var(--ink);color:var(--paper);border-color:var(--ink)}
.fld{display:flex;flex-direction:column;gap:6px;font-weight:600;font-size:14px}.fld input,.fld select,.fld textarea{padding:12px 14px;border-radius:14px;border:1px solid var(--line);background:var(--paper);outline:none;font-weight:500;width:100%;min-height:46px}
.fld input:focus,.fld select:focus,.fld textarea:focus{border-color:var(--acc);box-shadow:0 0 0 3px color-mix(in srgb,var(--acc) 25%,transparent)}
.frm{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr));gap:14px}
.tag{display:inline-block;padding:3px 11px;border-radius:99px;font:700 12px ui-monospace,monospace;background:color-mix(in srgb,var(--acc) 16%,transparent);color:var(--acc)}
.modal{position:fixed;inset:0;z-index:60;background:rgba(10,8,20,.62);backdrop-filter:blur(4px);display:none;place-items:center;padding:16px;overflow:auto}.modal.on{display:grid}
.modal .box{width:min(560px,100%);max-height:92dvh;overflow:auto;background:var(--card);border-radius:26px;padding:24px;box-shadow:0 40px 80px -20px rgba(0,0,0,.6);animation:pop .3s cubic-bezier(.2,1.2,.4,1)}
@keyframes pop{from{transform:scale(.94);opacity:0}}
.toast{position:fixed;left:50%;bottom:74px;transform:translate(-50%,30px);background:var(--ink);color:var(--paper);padding:11px 18px;border-radius:99px;font-weight:600;font-size:14px;opacity:0;pointer-events:none;transition:.3s;z-index:90;max-width:90vw;text-align:center}.toast.on{opacity:1;transform:translate(-50%,0)}
.ribbon{position:fixed;left:12px;bottom:12px;z-index:40;font:600 11.5px ui-monospace,Menlo,monospace;background:var(--ink);color:var(--paper);padding:8px 14px;border-radius:99px;text-decoration:none;box-shadow:0 10px 24px -10px rgba(0,0,0,.5);max-width:calc(100vw - 24px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
footer{padding:36px 0 80px;border-top:1px solid var(--line);color:var(--mute);font-size:14px}footer .wrap{display:flex;gap:16px 30px;flex-wrap:wrap;justify-content:space-between}
.rv{opacity:0;transform:translateY(18px);transition:opacity .7s,transform .7s}.rv.in{opacity:1;transform:none}
details.faq{border-bottom:1px solid var(--line);padding:16px 0}details.faq summary{font-weight:700;cursor:pointer;list-style:none;display:flex;justify-content:space-between;gap:12px}details.faq summary::after{content:'+';font-size:22px;line-height:1}details.faq[open] summary::after{content:'–'}details.faq p{color:var(--mute);margin-top:10px}
.spin{width:18px;height:18px;border-radius:50%;border:3px solid var(--line);border-top-color:var(--acc);animation:sp .8s linear infinite;display:inline-block;vertical-align:-3px;margin-right:8px}@keyframes sp{to{transform:rotate(360deg)}}
@media(max-width:860px){#burger{display:grid}#links{position:fixed;left:0;right:0;top:66px;flex-direction:column;background:var(--paper);padding:12px 16px 20px;border-bottom:1px solid var(--line);transform:translateY(-130%);transition:transform .35s;margin:0;z-index:-1}#links.on{transform:none}#links a{padding:14px;font-size:17px}.na .btn{display:none}}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important;scroll-behavior:auto!important}.rv{opacity:1;transform:none}}
@media print{.nav,.ribbon,.toast,.modal:not(.on),footer{display:none!important}.modal.on{position:static;background:none;display:block}.modal .box{box-shadow:none}}
'''

KIT_JS = r'''
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const KES=n=>'KES '+Math.round(n).toLocaleString('en-KE');
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const LS={get(k,d){try{const v=localStorage.getItem('nox-site-'+ID+'-'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('nox-site-'+ID+'-'+k,JSON.stringify(v))}catch(e){}}};
const toast=t=>{const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),2400)};
const dkey=d=>{d=new Date(d);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const pd=s=>new Date(s+'T00:00:00');
const fmtD=s=>pd(s).toLocaleDateString('en-KE',{weekday:'short',day:'numeric',month:'short',year:'numeric'});
const dl=(name,text,type)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:type||'text/plain'}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},600)};
let mode=LS.get('mode',null)||DEFAULT_MODE;
const setMode=m=>{mode=m;document.documentElement.dataset.mode=m;$('#mode').textContent=m==='night'?'☀️':'🌙';$('meta[name=theme-color]').content=m==='night'?NIGHT_BG:DAY_BG;LS.set('mode',m)};
$('#mode').onclick=()=>setMode(mode==='night'?'day':'night');setMode(mode);
$('#burger').onclick=()=>{const o=$('#links').classList.toggle('on');$('#burger').setAttribute('aria-expanded',o)};$('#links').onclick=e=>{if(e.target.tagName==='A')$('#links').classList.remove('on')};
const openM=h=>{$('#mb').innerHTML=h;$('#m').classList.add('on')},closeM=()=>$('#m').classList.remove('on');
$('#m').onclick=e=>{if(e.target.id==='m'||e.target.closest('[data-x]'))closeM()};document.addEventListener('keydown',e=>{if(e.key==='Escape')closeM()});
function sendWA(text,title){const n=LS.get('wa','');openM(`<h3>${esc(title||'Send on WhatsApp')}</h3><p style="color:var(--mute);margin:8px 0 14px">In the real website this goes straight to the business’s WhatsApp. For this demo, type your own number to send it to yourself, or leave it blank and pick any chat.</p><label class="fld">WhatsApp number (optional)<input id="waN" inputmode="tel" placeholder="07XX XXX XXX" value="${esc(n)}"></label><div style="display:flex;gap:10px;justify-content:flex-end;margin-top:18px;flex-wrap:wrap"><button class="btn ghost" data-x>Cancel</button><a class="btn" id="waGo" target="_blank" rel="noopener">Open WhatsApp</a></div>`);
 const up=()=>{let p=$('#waN').value.replace(/\D/g,'');if(p.startsWith('0'))p='254'+p.slice(1);LS.set('wa',$('#waN').value);$('#waGo').href='https://wa.me/'+p+'?text='+encodeURIComponent(text)};$('#waN').oninput=up;up();$('#waGo').onclick=()=>setTimeout(closeM,300)}
const ics=(title,start,end,desc,loc)=>{const f=s=>s.replace(/-/g,'');const stamp=new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//NOX Digital//Demo//EN','BEGIN:VEVENT','UID:'+Date.now()+'@nox-demo','DTSTAMP:'+stamp,start.length===10?'DTSTART;VALUE=DATE:'+f(start):'DTSTART:'+start,end.length===10?'DTEND;VALUE=DATE:'+f(end):'DTEND:'+end,'SUMMARY:'+title,'DESCRIPTION:'+desc.replace(/\n/g,'\\n'),'LOCATION:'+(loc||''),'END:VEVENT','END:VCALENDAR'].join('\r\n')};
(()=>{if(!('IntersectionObserver' in window)){$$('.rv').forEach(e=>e.classList.add('in'));return}const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.08});$$('.rv').forEach(e=>io.observe(e))})();
$('#yr').textContent=new Date().getFullYear();
'''

SHELL = '''<!DOCTYPE html>
<html lang="en" data-mode="__DM__">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="__DAYBG__">
<title>__NAME__ · website prototype by NOX Digital</title>
<meta name="description" content="__DESC__">
<style>
:root{--r:22px;__DAYVARS__}
[data-mode=night]{__NIGHTVARS__}
__KITCSS__
__CSS__
</style>
</head>
<body id="top">
<header class="nav"><div class="wrap nb"><a class="brand" href="#top"><span class="lg">__EMOJI__</span>__NAME__</a><nav id="links" aria-label="Main">__LINKS__</nav><div class="na"><button id="mode" aria-label="Toggle day and night">🌙</button><a class="btn sm" href="#__CTA__">__CTATXT__</a><button id="burger" aria-label="Menu" aria-expanded="false">☰</button></div></div></header>
<main>
__BODY__
</main>
<footer><div class="wrap"><span>© <span id="yr"></span> __NAME__ · __ADDR__</span><span>Sample content. A prototype by NOX Digital, Eldoret.</span></div></footer>
<a class="ribbon" href="https://wa.me/254789716065?text=__WAMSG__" target="_blank" rel="noopener">Prototype by NOX Digital · get a site like this →</a>
<div class="modal" id="m" role="dialog" aria-modal="true"><div class="box" id="mb"></div></div>
<div class="toast" id="toast" role="status" aria-live="polite"></div>
<script>
(()=>{
const ID='__ID__',DEFAULT_MODE='__DM__',DAY_BG='__DAYBG__',NIGHT_BG='__NIGHTBG__';
__KITJS__
__JS__
})();
</script>
</body>
</html>
'''
