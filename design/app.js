const $=s=>document.querySelector(s), main=$('main'), dialog=$('dialog')
const fa=n=>n.toLocaleString('fa-IR'), money=n=>fa(n)+' تومان'
const icons=['M3 6H21M3 12H21M3 18H21','M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6','M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0','M4 8H20L21 21H3ZM8 10V6a4 4 0 0 1 8 0V10','M3 12H21M10 5L3 12L10 19','M21 12H3M14 5L21 12L14 19']
const icon=i=>`<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[i]}"/></svg>`
const links={collections:'کالکشن‌ها',shop:'فروشگاه',about:'درباره استودیو',journal:'یادداشت‌ها',contact:'تماس'}
const nav=Object.entries(links).map(([id,t])=>`<a href="#${id}">${t}</a>`).join('')
$('nav').innerHTML=nav
document.querySelectorAll('header button,.tools a').forEach((el,i)=>el.innerHTML=icon(i))
const items=[
 {id:1,type:'انگشتر',name:'انگشتر موج',style:'سیال',price:4290000,opts:['۵۲','۵۴','۵۶'],text:'حلقه‌ای پهن با یک پیچ نرم و سطح صیقلی، از نقره با روکش طلا.'},
 {id:2,type:'گردنبند',name:'گردنبند شمسه',style:'هندسی',price:1150000,opts:['استیل طلایی','نقره با روکش طلا'],text:'آویزی هشت‌پر با الهام از گره‌چینی ایرانی، همراه با زنجیر ۴۵ سانتی‌متری.'},
 {id:3,type:'گوشواره',name:'گوشواره پیچک',style:'سیال',price:2540000,opts:[],text:'یک جفت حلقه‌ی تاب‌خورده از نقره با روکش طلا و قفل لولایی.'}]
let slide=0,cart=[],choices={},query='',sort=0,wire=false
const photo=(i,label)=>`<div class="photo p${i}" role="img" aria-label="${label}"></div>`
const card=(i,label,path,price)=>`<a href="#${path}" class="card">${photo(i,label)}<strong>${label} ${icon(4)}</strong>${price?'<span>'+money(price)+'</span>':''}</a>`
const heading=(label,link='')=>`<div class="row"><h2>${label}</h2>${link}</div>`
const link=(to,l)=>`<a class="link" href="#${to}">${l}</a>`
const btn=(to,l)=>`<a class="btn" href="#${to}">${l}${icon(4)}</a>`
const article=(title,body)=>`<section class="narrow"><h1>${title}</h1>${body}</section>`
function hero(d=0){
 slide=(slide+d+3)%3
 let [i,title,sub,route,label]=[[0,'رقصِ منحنی‌ها','زیورآلات دست‌ساز از مجموعه‌ی سیال','fluid','مشاهده کالکشن'],[2,'نقشِ شمسه','روایتی از هندسه‌ی ایرانی در یک آویز','geometry','کالکشن هندسی'],[1,'حلقه‌ی موج','پیچشی نرم، روی انگشت شما','p1','مشاهده انگشتر']][slide]
 let el=$('.hero')
 el.querySelector('.copy').innerHTML=`<div class="eyebrow">استودیوی زیورآلات نوا</div><h1>${title}</h1><p>${sub}</p>${btn(route,label)}`
 el.querySelector('.photo').outerHTML=photo(i,title)
 el.querySelector('small').textContent=fa(slide+1)+' / ۳'
}
function home(){
 main.innerHTML=`<section class="hero"><div class="copy" aria-live="polite"></div><div class="photo"></div><div class="arrows"><button onclick="hero(-1)" aria-label="قبلی">${icon(5)}</button><button onclick="hero(1)" aria-label="بعدی">${icon(4)}</button><small></small></div></section>`+heading('دسته‌بندی زیورآلات',link('shop','همه محصولات ←'))+'<div class="grid categories">'+items.map(p=>card(p.id,p.type,'type'+p.id)).join('')+'</div>'
 hero()
}
function panel(id){
 const content={
 menu:'<nav>'+nav+'<button onclick="panel(\'account\')">حساب کاربری</button></nav>',
 search:'<form onsubmit="searchFor(event)"><label>جستجو در زیورآلات<input required autofocus name="q" placeholder="مثلاً انگشتر"></label><button class="btn">جستجو</button></form>',
 guide:'<h2>راهنمای سایز انگشتر</h2><p>قطر داخلی حلقه‌ای را که اندازه‌ی شماست با خط‌کش اندازه بگیرید.</p><p>۱۶٫۶ میلی‌متر ← سایز ۵۲<br>۱۷٫۲ میلی‌متر ← سایز ۵۴<br>۱۷٫۸ میلی‌متر ← سایز ۵۶</p><button class="btn" onclick="dialog.close()">بازگشت به محصول</button>',
 account:'<h2>حساب کاربری</h2><p>در نسخه‌ی نمایشی می‌توانید بدون ورود سبد خرید را امتحان کنید. ورود و ثبت‌نام فعال نیست.</p>'+btn('shop','فروشگاه'),
 finish:'<h2>مرور سفارش آزمایشی</h2><p>'+cart.map(c=>c.name+' × '+fa(c.qty)).join('<br>')+'</p><strong>'+money(total())+'</strong><p>این نمونه‌ی طراحی است. سفارشی ثبت نمی‌شود و پرداخت فعال نیست.</p><button class="btn" onclick="dialog.close()">بازگشت به سبد</button>'
 }
 dialog.innerHTML='<button class="close" aria-label="بستن" onclick="dialog.close()">×</button>'+content[id]
 dialog.setAttribute('aria-label',({menu:'منو',search:'جستجو',guide:'راهنمای سایز',account:'حساب',finish:'مرور سفارش'})[id])
 if(!dialog.open)dialog.showModal()
}
dialog.onclick=e=>{if(e.target.closest('a'))dialog.close()}
function searchFor(e){e.preventDefault();query=e.target.q.value.trim();dialog.close();if(location.hash==='#search')render();else location.hash='search'}
function catalog(id){
 let type=items.find(p=>'type'+p.id===id),style={geometry:'هندسی',fluid:'سیال'}[id],search=id==='search'
 let list=items.filter(p=>search?(p.name+' '+p.style+' '+p.text).includes(query):type?p===type:!style||p.style===style)
 if(sort)list.sort((a,b)=>sort*(a.price-b.price))
 main.innerHTML=heading(type?.type||style|| (search?'نتایج جستجو':'فروشگاه'),'<select aria-label="مرتب‌سازی" onchange="sort=Number(this.value);render(false)"><option value="0">پیشنهاد نوا</option><option value="1">ارزان‌ترین</option><option value="-1">گران‌ترین</option></select>')+
 '<div class="actions">'+[['shop','همه'],...items.map(p=>['type'+p.id,p.type]),['geometry','هندسی'],['fluid','سیال']].map(([to,t])=>`<a class="chip ${id===to?'active':''}" href="#${to}">${t}</a>`).join('')+'</div>'+
 (type?.id===1?'<p>'+link('guide','راهنمای انتخاب سایز انگشتر')+'</p>':'')+
 (list.length?'<div class="grid">'+list.map(p=>card(p.id,p.name,'p'+p.id,p.price)).join('')+'</div>':'<p>محصولی پیدا نشد.</p><button class="btn" onclick="panel(\'search\')">جستجوی دوباره</button>')
 $('select').value=sort
}
function product(p){
 let choice=choices[p.id]
 main.innerHTML=link('shop','فروشگاه')+' / '+link('type'+p.id,p.type)+`<div class="split"><div><button style="width:100%;display:block" aria-label="بزرگ‌نمایی" onclick="this.firstChild.classList.toggle('zoom')">${photo(p.id,p.name)}</button>
 ${p.id===3?'<div class="actions"><button class="chip" onclick="showPic(3)">گوشواره</button><button class="chip" onclick="showPic(0)">روی گوش</button></div>':'<small>برای بزرگ‌نمایی روی تصویر بزنید</small>'}</div>
 <div class="info"><div class="eyebrow">مجموعه‌ی ${p.style}</div><h1>${p.name}</h1><h3>${money(p.price)}</h3><p>${p.text}</p>
 ${p.id===1?'<button class="link" onclick="panel(\'guide\')">راهنمای سایز انگشتر</button>':''}
 ${p.opts.length?'<div class="actions">'+(p.id===1?'سایز':'جنس')+p.opts.map((o,i)=>`<button class="chip ${choice===o?'active':''}" aria-pressed="${choice===o}" onclick="choose(${p.id},${i})">${o}</button>`).join('')+'</div>':''}
 <button class="btn" id="add" onclick="add(${p.id})" ${p.opts.length&&!choice?'disabled':''}>افزودن به سبد خرید</button>
 <details><summary>نگهداری زیورآلات</summary>دور از رطوبت و عطر نگه دارید و با پارچه‌ی نرم تمیز کنید.</details>${link('contact','درخواست طرح سفارشی')}</div></div>`+heading('همچنین ببینید')+'<div class="grid">'+items.filter(t=>t!==p).map(t=>card(t.id,t.name,'p'+t.id,t.price)).join('')+'</div>'
}
function showPic(i){$('.split .photo').outerHTML=photo(i,i?'گوشواره':'روی گوش')}
function choose(id,i){choices[id]=items[id-1].opts[i];product(items[id-1]);$('.info .active').focus({preventScroll:true})}
function add(id){
 let opt=choices[id]||'',line=cart.find(x=>x.id===id&&x.opt===opt)
 if(line)line.qty++;else cart.push({...items[id-1],qty:1,opt})
 location.hash='cart'
}
function total(){return cart.reduce((s,c)=>s+c.price*c.qty,0)}
function change(i,n){cart[i].qty+=n;if(cart[i].qty<=0)cart.splice(i,1);render(false)}
function basket(){
 return article('سبد خرید',cart.length?cart.map((c,i)=>`<div class="item">${photo(c.id,c.name)}<div>${link('p'+c.id,c.name)}<br>${c.opt}<br>${money(c.price*c.qty)}</div><div class="actions"><button aria-label="افزایش" onclick="change(${i},1)">＋</button>${fa(c.qty)}<button aria-label="کاهش یا حذف" onclick="change(${i},-1)">−</button><button onclick="change(${i},-${c.qty})">حذف</button></div></div>`).join('')+heading('مجموع',money(total()))+'<button class="btn" onclick="panel(\'finish\')">مرور سفارش</button>':'<p>سبد شما خالی است.</p>'+btn('shop','مشاهده فروشگاه'))
}
function render(reset=true){
 let id=location.hash.slice(1)||'home'
 dialog.close()
 $('.tools a').innerHTML=icon(3)+(cart.length?'<sup>'+fa(cart.reduce((s,c)=>s+c.qty,0))+'</sup>':'')
 document.querySelectorAll('header nav a').forEach(a=>a.classList.toggle('current',a.hash==='#'+id))
 if(id==='home')home()
 else if(['shop','geometry','fluid','type1','type2','type3','search'].includes(id))catalog(id)
 else if(/^p[123]$/.test(id))product(items[id[1]-1])
 else if(id==='cart')main.innerHTML=basket()
 else main.innerHTML=({
 collections:heading('کالکشن‌ها')+'<div class="grid">'+card(2,'هندسی','geometry')+card(3,'سیال','fluid')+'</div>',
 about:article('درباره‌ی نوا','<p>در استودیوی نوا، طراحی هر قطعه با یک خط شروع می‌شود. در مجموعه‌ی سیال، یک نوار فلزی را می‌پیچانیم تا حلقه شکل بگیرد. در مجموعه‌ی هندسی، خطوط یک شمسه را به آویزی سبک تبدیل می‌کنیم.</p>'+photo(0,'گوشواره پیچک')+btn('collections','دیدن مجموعه‌ها')),
 journal:article('یادداشت‌ها',card(1,'چطور سایز انگشتر را پیدا کنیم؟','guide')),
 guide:article('انتخاب سایز انگشتر','<p>حلقه‌ای که به انگشت شما می‌خورد روی سطح صاف بگذارید. فاصله‌ی دو لبه‌ی داخلی را از مرکز حلقه اندازه بگیرید. ضخامت فلز را حساب نکنید.</p><p>قطر داخلی به میلی‌متر و سایز تقریبی</p><p>۱۶٫۶ ← ۵۲<br>۱۷٫۲ ← ۵۴<br>۱۷٫۸ ← ۵۶</p>'+btn('p1','انتخاب سایز حلقه موج')),
 privacy:article('حریم خصوصی نمونه','<p>سبد خرید فقط در حافظه‌ی این صفحه نگهداری می‌شود. با بارگذاری دوباره پاک می‌شود. فرم نمایشی است و متن یا فایل شما ارسال نمی‌شود.</p>'),
 contact:article('سفارش اختصاصی',`<p>ایده‌ی خود را برای ساخت زیورآلات توضیح دهید.</p><form onsubmit="event.preventDefault();this.innerHTML='<p role=status>پیش‌نمایش تکمیل شد. هیچ پیامی ارسال نشد.</p>'">
 <label>نام<input required></label><label>ایمیل<input type=email dir=ltr required></label><label>توضیحات<textarea required rows=4></textarea></label>
 <small>نسخه‌ی آزمایشی است. اطلاعات واقعی وارد نکنید. تصویر و متن ارسال نمی‌شوند.</small>
 <label>تصویر دلخواه (اختیاری)<input type=file accept="image/*"></label><button class="btn">آزمایش درخواست</button></form>`)
 })[id]||article('صفحه پیدا نشد',btn('home','خانه'))
 if(reset){window.scrollTo(0,0);main.focus({preventScroll:true})}
}
function toggleWire(){wire=!wire;document.body.classList.toggle('wire',wire);$('#wire').textContent=wire?'نمای طراحی':'نمای وایرفریم';scrollTo(0,0)}
window.onhashchange=()=>render()
render()
