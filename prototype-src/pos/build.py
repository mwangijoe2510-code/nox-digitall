import json, os, sys
import os as _o
OUT = _o.path.join(_o.path.dirname(_o.path.abspath(__file__)), '..', '..', 'public', 'downloads')
base = open('base.css').read() + open('extra.css').read()
core = open('core.js').read()
SUPPORT_WA = '254789716065'

def P(n, c, p, s=20, em='📦', **kw):
    d = dict(n=n, c=c, p=p, s=s, em=em); d.update(kw); return d

# ------------------------------------------------------------------ configs
RETAIL = dict(
  id='retail', kind='retail', file='nox-pos-prototype.html', biz='Karibu Mart', icon='🛒', addr='Karibu Mart · Eldoret, Kenya',
  acc='#f5a524', on='#2a1f4d', pay=['cash','mpesa','card'], vat=True, start='sell',
  nav=[['sell','Sell'],['stock','Stock'],['sales','Sales'],['report','Report']],
  about='A neighbourhood supermarket till. Fast barcode entry, discounts, VAT, held sales for busy queues, receipts and a daily report.',
  tour=['Tap a few products, or type a code like <b>1001</b> in the search box and press Enter.','Press <b>Hold sale</b>, serve someone else, then recall it from <b>Held sales</b>.','Press <b>Charge</b>, pick M-Pesa and watch the simulated prompt.','Open <b>Report</b> and press “Add sample history” to see charts fill.'],
  products=[
   P('Fresh milk 500ml','Dairy',70,40,'🥛',k='1001'),P('Butter 250g','Dairy',280,12,'🧈',k='1002'),P('Eggs tray (30)','Dairy',520,18,'🥚',k='1003'),
   P('Bread (white)','Bakery',65,30,'🍞',k='2001'),P('Mandazi (4)','Bakery',40,45,'🥐',k='2002'),P('Cupcake','Bakery',120,20,'🍰',k='2003'),
   P('Rice 2kg','Dry goods',380,25,'🍚',k='3001'),P('Maize flour 2kg','Dry goods',165,50,'🌽',k='3002'),P('Beans 1kg','Dry goods',210,22,'🫘',k='3003'),P('Cooking oil 1L','Dry goods',360,16,'🛢️',k='3004'),
   P('Soda 500ml','Drinks',60,60,'🥤',k='4001'),P('Water 1.5L','Drinks',80,48,'💧',k='4002'),P('Juice 1L','Drinks',190,14,'🧃',k='4003'),P('Tea leaves 250g','Drinks',150,28,'☕',k='4004'),
   P('Bar soap','Home',90,35,'🧼',k='5001'),P('Tissue (4 pack)','Home',210,5,'🧻',k='5002'),P('Toothpaste','Home',170,19,'🪥',k='5003'),P('AA batteries (4)','Home',240,11,'🔋',k='5004')],
)
AGRO = dict(
  id='agrovet', kind='agrovet', file='nox-agrovet-pos-demo.html', biz='Green Acre Agrovet', icon='🌾', addr='Green Acre Agrovet · Eldoret, Kenya',
  acc='#258a4d', on='#ffffff', pay=['cash','mpesa','card','credit'], vat=False, start='sell',
  nav=[['sell','Sell'],['cust','Customers'],['stock','Stock'],['sales','Sales'],['report','Report']],
  about='An agrovet counter. Sell feed by the bag or by the kilo, keep farmers’ credit accounts, record repayments and send WhatsApp reminders.',
  tour=['Pick <b>Mzee Kipchumba</b> in the sale panel, add feed and choose <b>On credit</b> when you charge.','Sell loose <b>Dairy meal (kg)</b>: type 2.5 in the quantity box.','Open <b>Customers</b>, press Receive payment and see the balance drop.','Press <b>Remind</b> to open a ready-made WhatsApp message.'],
  cust=[['Mzee Kipchumba','0712 345 678',30000,12400],['Grace Chebet','0722 111 222',15000,0],['Kiplagat Family Farm','0733 456 789',60000,28500],['Mama Wekesa','0701 234 567',10000,3200],['Dr. Omondi (vet)','0745 678 901',40000,0]],
  products=[
   P('Dairy meal 70kg','Feeds',2650,24,'🌾'),P('Layers mash 70kg','Feeds',3100,18,'🐔'),P('Dairy meal, loose','Feeds',42,300,'🥣',step=0.5,unit='kg'),P('Maize bran, loose','Feeds',38,200,'🌾',step=0.5,unit='kg'),P('Calf pellets 20kg','Feeds',1450,3,'🐄'),
   P('Maize seed 2kg','Seeds & fertiliser',680,60,'🌽'),P('Cabbage seed 100g','Seeds & fertiliser',950,15,'🥬'),P('Tomato seed 25g','Seeds & fertiliser',1200,12,'🍅'),
   P('DAP 50kg','Seeds & fertiliser',6800,14,'🧪'),P('CAN 50kg','Seeds & fertiliser',4300,16,'🧪'),P('Urea 50kg','Seeds & fertiliser',5200,4,'🧪'),P('Agricultural lime, loose','Seeds & fertiliser',22,500,'⚪',step=1,unit='kg'),
   P('Oxytetracycline 100ml','Animal health',780,22,'💉'),P('Albendazole 10 tabs','Animal health',350,30,'💊'),P('Acaricide 500ml','Animal health',1150,10,'🧴'),P('Vitamin B complex 100ml','Animal health',620,17,'💉'),P('Wound spray 200ml','Animal health',540,9,'🩹'),
   P('Day-old chick (kienyeji)','Poultry',95,200,'🐥'),P('Chick feeder','Poultry',280,18,'🥣'),P('Drinker 5L','Poultry',420,12,'💧'),
   P('Knapsack sprayer 16L','Tools',3800,6,'🪣'),P('Gumboots','Tools',1500,9,'👢'),P('Milk can 20L','Tools',2400,5,'🥛'),P('Hand trowel','Tools',250,25,'🔧')],
  fields=[dict(id='pu',label='Unit (optional)',ph='e.g. kg',k='unit')],
  cols=[dict(k='unit',label='Unit')],
)
RESTO = dict(
  id='restaurant', kind='restaurant', file='nox-pos-restaurant.html', biz='Chapo & Chai Kitchen', icon='🍽️', addr='Chapo & Chai Kitchen · Eldoret, Kenya',
  acc='#d4452c', on='#ffffff', pay=['cash','mpesa','card'], vat=True, tip=True, start='tables', payLabel='Bill', cartWord='order', emptyCart='No items yet.<br>Tap dishes to add them to this table.',
  thanks='Asante sana, karibu tena!',
  nav=[['tables','Tables'],['sell','Order'],['kitchen','Kitchen'],['stock','Menu'],['sales','Sales'],['report','Report']],
  about='A restaurant floor. Open a table, take the order, send it to the kitchen screen, mark dishes ready and bill with an optional tip.',
  tour=['Tap <b>Table 3</b>, add a few dishes and press <b>Send to kitchen</b>.','Open <b>Kitchen</b> and move the ticket: Start cooking, then Mark ready.','Back on <b>Tables</b> a 🔔 shows food ready. Open the table and press <b>Bill</b>.','Add a tip, take payment and look at the receipt.'],
  tables=[['T1','Table 1',2],['T2','Table 2',2],['T3','Table 3',4],['T4','Table 4',4],['T5','Table 5',4],['T6','Table 6',6],['T7','Table 7',6],['T8','Patio 1',4],['T9','Patio 2',4],['TA','Takeaway',0]],
  products=[
   P('Nyama choma ½kg','Mains',950,30,'🍖'),P('Pilau beef','Mains',380,40,'🍛'),P('Chicken stew & rice','Mains',420,35,'🍗'),P('Tilapia fry & ugali','Mains',650,20,'🐟'),P('Ugali & sukuma','Mains',180,50,'🥬'),P('Githeri special','Mains',220,30,'🫘'),P('Chapati & beans','Mains',250,40,'🫓'),
   P('Samosa (2)','Snacks',100,60,'🥟'),P('Mandazi (4)','Snacks',80,60,'🥐'),P('Chips masala','Snacks',250,40,'🍟'),P('Kachumbari bowl','Snacks',120,35,'🥗'),
   P('Chai ya tangawizi','Drinks',80,100,'🫖'),P('Coffee','Drinks',150,60,'☕'),P('Soda 300ml','Drinks',70,80,'🥤'),P('Fresh passion juice','Drinks',150,40,'🍹'),P('Dawa','Drinks',150,30,'🍯'),P('Water 500ml','Drinks',60,100,'💧'),
   P('Fruit salad','Desserts',200,25,'🍉'),P('Ice cream scoop','Desserts',150,40,'🍨'),P('Doughnut','Desserts',100,30,'🍩')],
  newEm='🍽️',
)
SALON = dict(
  id='salon', kind='salon', file='nox-pos-salon.html', biz='Fade Lab Barbers & Salon', icon='💈', addr='Fade Lab Barbers & Salon · Eldoret, Kenya',
  acc='#c93a6f', on='#ffffff', pay=['cash','mpesa','card'], vat=True, tip=True, start='sell', payLabel='Charge', cartWord='bill', emptyCart='Nothing on the bill yet.<br>Tap a service or product, or check someone in from Bookings.',
  nav=[['sell','Sell'],['appts','Bookings'],['stock','Services'],['sales','Sales'],['report','Report']],
  about='A barbershop and salon. Book clients into stylists’ time slots, check them in, add products, take a tip and see each stylist’s commission.',
  tour=['Open <b>Bookings</b>, tap an empty slot and book a client.','Tap their booking, then <b>Check in & start sale</b>.','Add a product like Beard oil, change the stylist on a line, press Charge and add a tip.','See <b>Report → Staff earnings</b> for each stylist’s commission.'],
  staff=[['Brian','Barber',40],['Faith','Stylist',45],['Kevin','Barber',40],['Amina','Nails & beauty',45]],
  appts=[[0,0,2,'Haircut (fade)','Otieno','0712 000 111'],[0,1,3,'Box braids','Wanjiru','0722 000 222'],[0,2,4,'Beard trim','Kiprop','0733 000 333'],[0,3,6,'Manicure','Achieng','0744 000 444'],[0,0,8,'Kids cut','Baraka','0755 000 555'],[1,1,2,'Hair colour','Brenda','0766 000 666']],
  products=[
   P('Haircut (fade)','Barbershop',400,0,'💈',svc=1,dur=30),P('Beard trim','Barbershop',200,0,'🧔',svc=1,dur=30),P('Kids cut','Barbershop',250,0,'👦',svc=1,dur=30),P('Shave & hot towel','Barbershop',300,0,'🪒',svc=1,dur=30),
   P('Wash & blow-dry','Salon',500,0,'💇',svc=1,dur=60),P('Cornrows','Salon',1500,0,'💇‍♀️',svc=1,dur=120),P('Box braids','Salon',3000,0,'👩‍🦱',svc=1,dur=180),P('Relaxer','Salon',1800,0,'✨',svc=1,dur=90),P('Hair colour','Salon',2200,0,'🎨',svc=1,dur=120),
   P('Manicure','Beauty',700,0,'💅',svc=1,dur=60),P('Pedicure','Beauty',900,0,'🦶',svc=1,dur=60),P('Facial','Beauty',1500,0,'🧖',svc=1,dur=60),
   P('Shampoo 400ml','Products',650,14,'🧴'),P('Hair oil 250ml','Products',450,20,'🫙'),P('Edge control','Products',500,16,'🧴'),P('Beard oil 50ml','Products',700,11,'🧔'),P('Wide-tooth comb','Products',150,30,'🪮')],
  fields=[dict(id='pd',label='Minutes (services only)',ph='e.g. 45',type='number',k='dur')],
  cols=[dict(k='dur',label='Minutes')], newEm='✂️',
)
PHARM = dict(
  id='pharmacy', kind='pharmacy', file='nox-pos-pharmacy.html', biz='Afya Plus Chemist', icon='💊', addr='Afya Plus Chemist · Eldoret, Kenya',
  acc='#2f6fe0', on='#ffffff', pay=['cash','mpesa','card','insurance'], vat=False, start='sell',
  nav=[['sell','Sell'],['stock','Stock'],['reg','Register'],['sales','Sales'],['report','Report']],
  about='A pharmacy counter. Batches and expiry dates are tracked, expired stock is blocked, prescription items are logged in a dispensing register and out-of-stock drugs suggest substitutes. Sample products only.',
  tour=['Tap <b>Amoxicillin</b> (Rx): the sale asks for the patient and prescriber before you can charge.','Tap the <b>expired</b> antacid: the till refuses to sell it.','Tap <b>Panadol</b> after selling out the generic paracetamol to see substitutes.','Open <b>Register</b> to see the dispensing log, and <b>Report</b> for the expiry watch.'],
  products=[
   P('Paracetamol 500mg x16','Pain & fever',60,40,'💊',exp=420,gen='paracetamol'),P('Panadol-type 500mg x24','Pain & fever',120,0,'💊',exp=500,gen='paracetamol'),P('Ibuprofen 200mg x10','Pain & fever',90,25,'💊',exp=330,gen='ibuprofen'),
   P('ORS sachet','Stomach & hydration',40,60,'🧂',exp=45),P('Zinc dispersible 20 tabs','Stomach & hydration',180,30,'💊',exp=70),P('Antacid tablets x24','Stomach & hydration',120,15,'💊',exp=-10),
   P('Cetirizine 10mg x10','Allergy & cold',150,22,'💊',exp=380,gen='cetirizine'),P('Cough syrup 100ml','Allergy & cold',260,14,'🧴',exp=250),P('Vitamin C effervescent','Vitamins',450,18,'🍊',exp=600),
   P('Amoxicillin 500mg x21','Prescription (Rx)',450,26,'💊',exp=300,rx=1,gen='amoxicillin'),P('Metformin 500mg x30','Prescription (Rx)',300,20,'💊',exp=520,rx=1,gen='metformin'),P('Amlodipine 5mg x30','Prescription (Rx)',350,18,'💊',exp=480,rx=1,gen='amlodipine'),
   P('Artemether-lumefantrine','Prescription (Rx)',380,16,'💊',exp=360,rx=1),P('Omeprazole 20mg x14','Prescription (Rx)',420,12,'💊',exp=410,rx=1),P('Salbutamol inhaler','Prescription (Rx)',550,6,'🫁',exp=390,rx=1),
   P('Hand sanitiser 100ml','Care & supplies',150,35,'🧴',exp=700),P('Digital thermometer','Care & supplies',650,9,'🌡️'),P('Plasters (box of 20)','Care & supplies',200,28,'🩹',exp=900),P('Face masks (50)','Care & supplies',350,17,'😷',exp=800)],
  fields=[dict(id='pe',label='Expiry date',type='date',k='exp'),dict(id='pr',label='Prescription only? (yes/no)',ph='no',k='rx')],
  cols=[dict(k='exp',label='Expiry'),dict(k='rx',label='Rx')], newEm='💊',
)
BOUT = dict(
  id='boutique', kind='boutique', file='nox-pos-boutique.html', biz='Mtaani Threads Boutique', icon='👗', addr='Mtaani Threads Boutique · Eldoret, Kenya',
  acc='#7c5cf0', on='#ffffff', pay=['cash','mpesa','card'], vat=True, start='sell', sizeWord='size',
  promos={'KARIBU10':10,'MTAANI15':15},
  nav=[['sell','Sell'],['stock','Stock'],['sales','Sales'],['report','Report']],
  about='A fashion boutique. Every garment has sizes with their own stock, promo codes apply discounts and returns refund the customer and put the item back on the rack.',
  tour=['Tap a dress and pick a <b>size</b>: each size has its own stock.','Type <b>KARIBU10</b> in Promo code and press Apply.','Charge it, then open <b>Sales → Return</b> and send one item back.','Check <b>Stock</b>: the size you returned is back on the rack.'],
  products=[
   P('Oversized tee','Tops',1200,0,'👕',vars={'S':6,'M':8,'L':7,'XL':4}),P('Crop hoodie','Tops',2800,0,'🧥',vars={'S':4,'M':5,'L':5,'XL':2}),P('Linen shirt','Tops',2200,0,'👔',vars={'S':3,'M':6,'L':4,'XL':3}),
   P('Denim jeans','Bottoms',2500,0,'👖',vars={'28':3,'30':5,'32':6,'34':4,'36':2}),P('Maxi skirt','Bottoms',1800,0,'👗',vars={'S':4,'M':6,'L':4}),P('Cargo shorts','Bottoms',1600,0,'🩳',vars={'M':5,'L':5,'XL':3}),
   P('Kitenge dress','Dresses',3200,0,'👗',vars={'S':3,'M':5,'L':4,'XL':2}),P('Wrap midi dress','Dresses',2900,0,'👗',vars={'S':2,'M':4,'L':3}),
   P('Sneakers','Shoes',4500,0,'👟',vars={'38':2,'39':3,'40':4,'41':4,'42':3,'43':2}),P('Leather sandals','Shoes',1500,0,'🩴',vars={'38':3,'39':4,'40':4,'41':3}),
   P('Leather belt','Accessories',900,12,'🪢'),P('Tote bag','Accessories',1300,10,'👜'),P('Bucket hat','Accessories',700,15,'🧢'),P('Sunglasses','Accessories',900,14,'🕶️'),P('Kitenge scarf','Accessories',600,18,'🧣')],
  fields=[dict(id='pz',label='Sizes (comma list, optional)',ph='S, M, L',k='vars')],
  cols=[], newEm='👗',
)
CONFIGS = [RETAIL, AGRO, RESTO, SALON, PHARM, BOUT]

# ------------------------------------------------------------------ html
def table_view(id, title, lead, head, body_id, extra=''):
    return f'<section class="view" id="{id}"><div class="page"><h2>{title}</h2><p class="lead">{lead}</p>{extra}<div class="card tw"><table><thead>{head}</thead><tbody id="{body_id}"></tbody></table></div></div></section>'

def views(c):
    k = c['kind']; v = {}
    v['sell'] = '''<section class="view" id="sell">
   <div class="catalog"><div class="tools"><input class="search" id="q" placeholder="Search or scan a code, press Enter" autocomplete="off" aria-label="Search products"></div><div class="chips" id="cats"></div><div class="grid" id="grid"></div></div>
   <aside class="cart" id="cart">
    <h3><span>__CTITLE__</span><span><button id="clear">Clear</button> <button class="closebtn" id="closeCart" style="font-size:22px;text-decoration:none" aria-label="Close">✕</button></span></h3>
    <div id="cartTop"></div>
    <div class="lines" id="lines"></div>
    <div class="sum">
     <div class="r"><span>Subtotal</span><b id="sub"></b></div>
     <div class="r"><span class="disc">Discount <input class="in" id="disc" type="number" min="0" placeholder="0" style="width:84px"> <select class="in" id="discT" style="width:auto;padding:6px 8px"><option value="p">%</option><option value="k">KES</option></select></span><b id="discA"></b></div>
     <div class="r"><label><input type="checkbox" id="vatOn" __VAT__> VAT 16% (included)</label><b id="vat"></b></div>
     <div class="r tot"><span>Total</span><span id="total"></span></div>
     <div id="cartExtra"></div>
     <button class="btn" id="pay" disabled>Charge</button>
    </div>
   </aside>
   <button class="cartbar hide" id="cartbar"><span id="cbn">0 items</span><span id="cbt">KES 0</span></button>
  </section>'''.replace('__CTITLE__', {'restaurant':'Table order','salon':'Current bill'}.get(k, 'Current sale')).replace('__VAT__', 'checked' if c['vat'] else '')
    svc = (k == 'salon')
    v['stock'] = f'''<section class="view" id="stock"><div class="page"><h2>{ {'restaurant':'Menu & portions','salon':'Services & products'}.get(k,'Stock') }</h2><p class="lead">Add items, change prices and restock. Low stock is flagged on the sell screen as well.</p>
   <div class="card"><div class="form" id="addForm"></div></div>
   <div class="card tw"><table><thead id="stockHead"></thead><tbody id="stockRows"></tbody></table></div></div></section>'''
    v['sales'] = table_view('sales', 'Sales history', 'Every completed sale. Open a receipt, reprint it, or void a sale to put the stock back.', '<tr><th>Receipt</th><th>Time</th><th>Items</th><th>Paid by</th><th>Total</th><th></th></tr>', 'saleRows')
    v['report'] = '''<section class="view" id="report"><div class="page">
   <div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:flex-start"><div><h2>Report</h2><p class="lead">How the business is doing. Numbers come from the sales you make in this demo.</p></div>
   <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn ghost sm" id="csv">Export CSV</button><button class="btn ghost sm" id="seed">Add sample history</button><button class="btn danger sm" id="reset">Reset demo</button></div></div>
   <div class="kpis" id="kpis"></div>
   <div class="two"><div class="card"><h3 style="margin:0 0 4px">Last 7 days</h3><div class="bars" id="bars"></div></div>
   <div class="card"><h3 style="margin:0 0 8px">Payments today</h3><div id="pm"></div><h3 style="margin:16px 0 8px">Best sellers</h3><div id="top"></div></div></div>
   <div id="xr"></div></div></section>'''
    v['cust'] = '''<section class="view" id="cust"><div class="page"><h2>Customers & credit</h2><p class="lead">Farmers buy on credit and pay at harvest. Keep each account, record repayments and send reminders.</p>
   <div class="card"><div class="form"><label><span class="lbl">Name</span><input class="in" id="cn" placeholder="Customer name"></label><label><span class="lbl">Phone</span><input class="in" id="cph" inputmode="tel" placeholder="07XX XXX XXX"></label><label><span class="lbl">Credit limit (KES)</span><input class="in" id="cl" type="number" min="0" placeholder="5000"></label><button class="btn" id="addC">Add customer</button></div></div>
   <div class="card tw"><table class="flex-t"><thead><tr><th>Customer</th><th>Owes</th><th></th></tr></thead><tbody id="custRows"></tbody></table></div></div></section>'''
    v['reg'] = '''<section class="view" id="reg"><div class="page"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:flex-start"><div><h2>Dispensing register</h2><p class="lead">Every prescription item you sell is logged with patient, prescriber and batch.</p></div><button class="btn ghost sm" id="regCsv">Download register</button></div>
   <div class="card tw"><table><thead><tr><th>Time</th><th>Patient</th><th>Item</th><th>Prescriber</th><th>Batch</th><th>Receipt</th></tr></thead><tbody id="regRows"></tbody></table></div></div></section>'''
    v['tables'] = '<section class="view" id="tables"><div class="page"><h2>Floor</h2><p class="lead">Tap a table to open or continue its order. Terracotta means a table has an open order.</p><div class="tgrid" id="tgrid"></div></div></section>'
    v['kitchen'] = '<section class="view" id="kitchen"><div class="page"><h2>Kitchen screen</h2><p class="lead">Tickets arrive here the moment a waiter presses Send to kitchen. Tickets older than 12 minutes turn red.</p><div class="kds" id="kds"></div></div></section>'
    v['appts'] = '''<section class="view" id="appts"><div class="page"><h2>Bookings</h2><p class="lead">Tap an empty slot to book a client with a stylist. Tap a booking to check them in or send a WhatsApp reminder.</p>
   <div class="adate"><button class="btn ghost sm" id="aPrev" aria-label="Previous day">‹</button><b id="aLabel"></b><button class="btn ghost sm" id="aToday">Today</button><button class="btn ghost sm" id="aNext" aria-label="Next day">›</button></div>
   <div class="agw" id="agridWrap"></div></div></section>'''
    return ''.join(v[i[0]] for i in c['nav'])

SHELL = '''<!DOCTYPE html>
<html lang="en" data-mode="day">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#2a1f4d">
<title>__BIZ__ · POS demo by NOX Digital</title>
<style>
__CSS__
:root{--acc:__ACC__;--on-acc:__ON__}
</style>
</head>
<body>
<div class="app">
 <header>
  <div class="logo"><i>__ICON__</i>NOX <small>POS</small></div>
  <span class="biz">__BIZ__</span>
  <nav id="nav">__NAV__</nav>
  <div class="hr"><span class="shift" id="clock"></span><button class="pill" id="about" aria-label="About this demo">?</button><button class="pill" id="theme" aria-label="Toggle day and night">☾</button></div>
 </header>
 <main>__VIEWS__</main>
</div>
<div class="modal" id="mPay"><div class="box">
 <h2>Take payment</h2><div class="due" id="due"></div><div style="margin:-10px 0 10px;color:var(--mute);font-size:13px" id="tipAmt"></div>
 <div class="tabs" id="ptabs"></div>
 <div id="tipRow" hidden><span class="lbl">Tip</span><div class="tipchips"><span id="tipChips" style="display:contents"></span><input class="in" id="tipCustom" type="number" min="0" inputmode="numeric" placeholder="Custom KES" aria-label="Custom tip"></div></div>
 <div id="p-cash"><span class="lbl">Cash received</span><input class="in" id="tend" type="number" inputmode="numeric"><div class="quick" id="quick"></div><div class="chg"><span>Change</span><b id="chg">KES 0</b></div></div>
 <div id="p-mpesa" hidden><span class="lbl">Customer phone</span><input class="in" id="mph" inputmode="tel" placeholder="07XX XXX XXX"><div class="stk" id="stk"></div></div>
 <div id="p-card" hidden><div class="stk">Tap or insert the card on the terminal.<br><small style="color:var(--mute)">Simulated in this demo.</small></div></div>
 <div id="p-credit" hidden><div class="stk" id="creditInfo"></div></div>
 <div id="p-insurance" hidden><span class="lbl">Member number</span><input class="in" id="mem" placeholder="e.g. 12345678"><div class="stk" id="insMsg">The claim is checked and submitted when you complete the sale. (Simulated in this demo.)</div></div>
 <div class="row-b"><button class="btn ghost" id="payCancel">Back</button><button class="btn" id="payGo">Complete sale</button></div>
</div></div>
<div class="modal" id="mReceipt"><div class="box"><div id="rcpt"></div><div class="row-b" style="flex-wrap:wrap"><button class="btn ghost" id="rPrint">Print</button><a class="btn ghost" id="rWa" target="_blank" rel="noopener">WhatsApp</a><button class="btn" id="rDone">Done</button></div></div></div>
<div class="modal" id="mGen"><div class="box"></div></div>
<div class="toast" id="toast" role="status" aria-live="polite"></div>
<script>
__JS__
</script>
</body>
</html>
'''

def build(c):
    kind = open(f'kinds/{c["kind"]}.js').read()
    cfg = {k: v for k, v in c.items() if k not in ('file', 'acc', 'on', 'nav', 'vat')}
    cfg['icon'] = c['icon']
    js = core.replace('__CFG__', json.dumps(cfg, ensure_ascii=False)).replace('__KIND__', kind)
    nav = ''.join(f'<button data-v="{i}">{l}</button>' for i, l in c['nav'])
    html = (SHELL.replace('__CSS__', base).replace('__ACC__', c['acc']).replace('__ON__', c['on']).replace('__BIZ__', c['biz'].replace('&', '&amp;'))
            .replace('__ICON__', c['icon']).replace('__NAV__', nav).replace('__VIEWS__', views(c)).replace('__JS__', js))
    # </script> safety
    path = os.path.join(OUT, c['file'])
    open(path, 'w').write(html)
    return path, len(html)

if __name__ == '__main__':
    for c in CONFIGS:
        print(build(c))
