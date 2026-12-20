const $ = s => document.querySelector(s);
const categories = ['Смартфоны','Планшеты','Наушники','Комплектующие','Умные колонки'];
const icons = {
  heart:'M12 21 3 12C-3 4 7 0 12 6 17 0 27 4 21 12Z',
  user:'M4 21v-2a8 6 0 0 1 16 0v2 M16 6a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
  cart:'M3 7h18l-1 14H4ZM8 9V6a4 4 0 0 1 8 0v3',
  compare:'M4 20V10M12 20V3M20 20V7',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0M15 15l6 6',
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'
};
const icon = k => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[k]+'"/></svg>';
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const money = n => n.toLocaleString('ru')+' ₽';
const path = location.pathname;
const query = new URLSearchParams(location.search);
const read = (key,def) => JSON.parse(localStorage.getItem('ks.'+key)) ?? def;
const save = (key,x) => localStorage.setItem('ks.'+key,JSON.stringify(x));
let state = read('shop',{cart:{},favorites:[],compare:[],promo:false});
let user = read('user','');
let products,contact,timer;
const byId = id => products.find(p=>p.id==id);
const cart = () => products.filter(p=>state.cart[p.id]);
const total = () => Math.round(cart().reduce((s,p)=>s+p.price*state.cart[p.id],0)*(state.promo?.9:1));
const brand = '<a class="brand" href="/"><img src="/logo.svg" width="36" alt="">Kondin Store</a>';
const phones = '<div class="phones"><i></i><b></b><em></em></div>';
function toast(t){
  $('#toast').textContent=t;
  clearTimeout(timer);
  timer=setTimeout(()=>$('#toast').textContent='',1900);
}
function header(){
 $('header').innerHTML=brand+'<a class="btn menu" href="/catalog">'+icon('grid')+'Каталог</a>'+
 '<form action="/catalog" class="search">'+icon('search')+'<input name="q" placeholder="Поиск по магазину" aria-label="Поиск" value="'+esc(query.get('q')||'')+'"></form>'+
 [['compare','compare','Сравнение',state.compare.length],['heart','favorites','Избранное',state.favorites.length],['user','account','Профиль',0],['cart','cart','Корзина',Object.values(state.cart).reduce((a,b)=>a+b,0)]].map(([i,url,t,n])=>'<a class="nav" aria-label="'+t+'" href="/'+url+'">'+icon(i)+'<small>'+t+'</small>'+(n?'<sup>'+n+'</sup>':'')+'</a>').join('');
 $('footer').innerHTML=brand+'<a href="/about">О магазине</a><a href="/contacts">Контакты</a><span>Учебный проект · Без оплаты</span>';
}
function art(p){
 return '<div class="art c'+p.category+'" style="--h:'+([208,263,338,159,35][p.id%5])+'">'+(p.category==2 && ![11,12].includes(p.id)?phones:'<div class="device"></div>')+'<img referrerpolicy="no-referrer" alt="'+esc(p.name)+'" src="'+esc(p.photo)+'" onload="this.className=\'loaded\'"></div>';
}
function tools(p){
 return ['favorites','compare'].map((k,i)=>'<button aria-label="'+(i?'Сравнение':'Избранное')+'" class="tool '+(state[k].includes(p.id)?'on':'')+'" onclick="toggle(\''+k+'\','+p.id+')">'+icon(i?'compare':'heart')+'</button>').join('');
}
function buy(p){
 return '<button class="btn" onclick="add('+p.id+')">'+(state.cart[p.id]?'В корзине →':'В корзину')+'</button>';
}
function card(p){
 return '<article><div class="tools">'+tools(p)+'</div><a href="/product/'+p.id+'">'+art(p)+'<small>'+categories[p.category]+'</small><h3>'+p.name+'</h3></a><small>'+p.spec.slice(0,2).join(' · ')+'</small><div class="row"><strong>'+money(p.price)+'</strong>'+buy(p)+'</div></article>';
}
const grid = list => list.length?'<div class="grid">'+list.map(card).join('')+'</div>':'<p>Здесь пока пусто. <a class="link" href="/catalog">Открыть каталог →</a></p>';
function home(){
 return '<nav>'+categories.map((s,i)=>'<a href="/catalog?c='+i+'">'+s+'</a>').join('')+'</nav><section class="hero"><div><label>APPLE  /  АУДИО</label><h1>AirPods Max</h1><p>Объёмный звук. Мягкие амбушюры.<br>До 20 часов музыки без подзарядки.</p><a class="btn" href="/product/10">Смотреть модель　↗</a></div>'+phones+'</section><div class="row"><h2>Выбор недели</h2><a class="link" href="/catalog">Весь каталог →</a></div>'+grid([1,7,13,20].map(byId));
}
let category=query.has('c')?Number(query.get('c')):-1;
function catalog(){
 return '<h1>Каталог <small id="count"></small></h1><div class="layout"><aside><h3>Категории</h3>'+['Все товары',...categories].map((s,i)=>'<button class="'+(category===i-1?'active':'')+'" onclick="selectCat('+(i-1)+')">'+s+'</button>').join('')+'<h3>Цена до, ₽</h3><input type="number" id="max" min="0" placeholder="Любая" oninput="filter()"><a class="link" href="/catalog">Сбросить фильтры</a></aside><div><div class="sort"><span>'+esc(query.get('q')||'')+'</span><select id="sort" aria-label="Сортировка" onchange="filter()"><option>По умолчанию</option><option>Сначала дешевле</option><option>Сначала дороже</option></select></div><div id="results"></div></div></div>';
}
function selectCat(i){
 category=i;
 document.querySelectorAll('aside button').forEach((b,j)=>b.classList.toggle('active',j===i+1));
 filter();
}
function filter(){
 const q=(query.get('q')||'').trim().toLowerCase();
 const list=products.filter(p=>(category<0||p.category===category)&&p.price<=Number($('#max').value||Infinity)&&p.name.toLowerCase().includes(q));
 const sort=$('#sort').selectedIndex;
 if(sort)list.sort((a,b)=>(a.price-b.price)*(sort===1?1:-1));
 $('#count').textContent=list.length;
 $('#results').innerHTML=grid(list);
}
function update(){
 save('shop',state);
 if(path==='/catalog'){header();filter()}else render();
}
function toggle(k,id){
 const a=state[k];
 if(a.includes(id))a.splice(a.indexOf(id),1);
 else if(a.length===4 && k==='compare')return toast('Можно сравнить до четырёх товаров');
 else a.push(id);
 update();
}
function add(id){
 if(state.cart[id])return location.assign('/cart');
 change(id,1);
 toast('Товар добавлен в корзину');
}
function change(id,n){
 state.cart[id]=(state.cart[id]||0)+n;
 if(state.cart[id]<=0)delete state.cart[id];
 if(!cart().length)state.promo=false;
 update();
}
function product(p){
 return '<a class="link" href="/catalog">← Каталог</a><section class="detail">'+art(p)+'<div><label>'+categories[p.category]+'</label><h1>'+p.name+'</h1>'+p.spec.map(s=>'<p>'+s+'</p>').join('')+'<h2>'+money(p.price)+'</h2><div class="actions">'+buy(p)+tools(p)+'</div></div></section>';
}
function basket(){
 return '<h1>Корзина</h1>'+(!cart().length?grid([]):cart().map(p=>'<section class="line"><a href="/product/'+p.id+'">'+p.name+'</a><div><button onclick="change('+p.id+',-1)">−</button> '+state.cart[p.id]+' <button onclick="change('+p.id+',1)">+</button></div><b>'+money(p.price*state.cart[p.id])+'</b><button onclick="change('+p.id+',-Infinity)">Удалить</button></section>').join('')+
 '<form id="promo"><input name="code" placeholder="Промокод" required><button>Применить</button></form>'+(state.promo?'Скидка 10% применена':'')+'<h2>Итого '+money(total())+'</h2><a href="/checkout" class="btn">Оформить заказ →</a>');
}
function checkout(){
 return '<h1>Оформление заказа</h1>'+(!cart().length?grid([]):'<form class="box" id="order">Учебный заказ. Используйте вымышленные данные.<input required pattern=".*\\S.*" placeholder="Получатель" name="client"><input type="email" placeholder="Электронная почта" required><select><option>Самовывоз</option><option>Пункт выдачи</option></select><h3>К оплате '+money(total())+'</h3><button class="btn">Подтвердить без оплаты</button></form>');
}
function orders(){
 return '<h2>История заказов</h2>'+ (read('orders:'+user,[]).map(o=>'<section class="line">'+esc(o.date)+' · '+esc(o.items)+'<b>'+money(o.sum)+'</b></section>').join('')||'Заказов пока нет.');
}
function account(){
 return user?'<h1>'+esc(user)+'</h1><button onclick="logout()">Выйти</button>'+orders():
 '<h1>Личный кабинет</h1><form class="box" id="login">Демонстрационный профиль на этом устройстве. Не используйте настоящий пароль.<input type="email" required name="email" placeholder="Электронная почта"><input type="password" minlength="6" required name="pass" placeholder="Учебный пароль от 6 символов"><button class="btn">Войти</button><button name="register">Регистрация</button></form>'+orders();
}
function logout(){user='';save('user','');render()}
document.addEventListener('submit',async e=>{
 const f=e.target;
 if(!f.id)return;
 e.preventDefault();
 const data=new FormData(f);
 if(f.id==='promo'){
   if(data.get('code').trim().toUpperCase()!=='STORE10')return toast('Промокод не найден');
   state.promo=true;update();
 }
 if(f.id==='order'){
   const key='orders:'+user;
   save(key,[{date:new Date().toLocaleDateString('ru'),items:cart().map(p=>p.name+' × '+state.cart[p.id]).join(', '),sum:total()},...read(key,[])]);
   state.cart={};state.promo=false;save('shop',state);
   location.assign('/account?done=1');
 }
 if(f.id==='login'){
   const email=data.get('email').toLowerCase();
   const key='demo:'+email;
   const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(email+data.get('pass'))))).join('.');
   if(e.submitter.name==='register'){
     if(read(key,null))return toast('Профиль уже существует');
     save(key,hash);
   }
   if(read(key,null)!==hash)return toast('Проверьте данные или зарегистрируйтесь');
   user=email;save('user',user);render();
 }
 if(f.id==='message'){
   location.href='mailto:'+contact.email+'?subject=Kondin%20Store&body='+encodeURIComponent(data.get('body'));
 }
});
function render(){
 header();
 const pages={
 '/':home,'/catalog':catalog,'/cart':basket,'/checkout':checkout,'/account':account,
 '/favorites':()=>'<h1>Избранное</h1>'+grid(state.favorites.map(byId)),
 '/compare':()=>'<h1>Сравнение</h1>'+grid(state.compare.map(byId))+
 state.compare.map(byId).map(p=>'<section class="line"><b>'+p.name+'</b>'+p.spec.join(' · ')+'</section>').join(''),
 '/about':()=>'<h1>О магазине</h1><section class="box">Kondin Store — учебная витрина электроники. Здесь можно подобрать смартфон, собрать комплект для работы или сравнить аудиотехнику. Цены приведены для демонстрации. Заказы остаются в браузере.<a class="link" href="/contacts">Связаться с нами →</a></section>',
 '/contacts':()=>'<h1>Контакты</h1><form class="box" id="message"><a href="mailto:'+contact.email+'">'+contact.email+'</a><a href="tel:'+contact.phone+'">'+contact.phone+'</a><textarea name="body" placeholder="Ваш вопрос" required></textarea><button class="btn">Открыть в почте ↗</button></form>'
 };
 const item=products.find(p=>path==='/product/'+p.id);
 $('main').innerHTML=pages[path]?pages[path]():item?product(item):'<h1>404</h1><p>Страница не найдена</p><a href="/" class="btn">На главную</a>';
 if(path==='/catalog')filter();
 document.title=($('h1')?.textContent||'Главная')+' · Kondin Store';
}
Promise.all(['/products.json','/contacts.json'].map(url=>fetch(url).then(r=>r.json()))).then(data=>{
 [products,contact]=data;render();
 if(query.has('done'))toast('Заказ сохранён на устройстве');
}).catch(()=> $('main').textContent='Не удалось открыть данные. Запустите сайт через сервер.');

