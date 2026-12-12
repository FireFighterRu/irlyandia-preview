(() => {
  'use strict';

  const categories = { all: 'Все', perks: 'Привилегии', items: 'Предметы', style: 'Косметика' };
  const labels = { perks: 'Привилегия', items: 'Декор профиля', style: 'Косметика' };
  // Все предложения вымышлены для локальной витрины. У них нет связей с игровыми правами.
  const products = [
    ['tide', 'perks', 'Прибой', 149, 'ocean', 'Бирюзовое оформление профиля', [
      'Медаль с каплей на аватаре', 'Бирюзовая рамка профиля', 'Фон «Морская пена»']],
    ['aurora', 'perks', 'Аврора', 199, 'violet', 'Звёздный комплект для чата', [
      'Знак крылатой звезды у имени', 'Сиреневый цвет ника', 'Обложка профиля «Северное сияние»']],
    ['sun', 'perks', 'Солнцестояние', 199, 'gold', 'Золотая тема для чата и профиля', [
      'Солнечная печать рядом с ником', 'Медовая рамка аватара', 'Фон профиля «Летний полдень»']],
    ['crown', 'perks', 'Королевский сад', 249, 'rose', 'Цветочная тема с короной', [
      'Знак короны у имени', 'Розовый цвет ника', 'Рамка аватара из золотых листьев', 'Фон профиля «Розарий»']],
    ['tree', 'items', 'Сакура', 129, 'rose', 'Миниатюрное дерево в кашпо', [
      'Одно украшение для полки профиля', 'Розовые соцветия, изогнутый ствол и керамическое кашпо']],
    ['lamp', 'items', 'Светлячок', 89, 'gold', 'Фонарь с янтарным стеклом', [
      'Один декоративный фонарь для полки профиля', 'Медная ручка и тёплый рисунок пламени']],
    ['record', 'items', 'Старая пластинка', 119, 'violet', 'Проигрыватель в корпусе из вишни', [
      'Одна миниатюра проигрывателя для полки профиля', 'Виниловый диск и тонарм на деревянной подставке', 'Украшение без звука']],
    ['ship', 'items', 'Попутный ветер', 139, 'ocean', 'Модель парусника с алым флагом', [
      'Один декоративный парусник для полки профиля', 'Две мачты, паруса и подставка с волнами']],
    ['bee', 'style', 'Шмель', 59, 'gold', 'Полосатый значок для чата', [
      'Один пиксельный значок у имени в чате', 'Выбор стороны показа слева или справа от ника']],
    ['feather', 'style', 'Перо рассвета', 69, 'rose', 'Подпись с пером для профиля', [
      'Коралловое перо рядом с подписью', 'Тонкое подчёркивание строки профиля']],
    ['moon', 'style', 'Лунная ночь', 79, 'violet', 'Ночной фон карточки игрока', [
      'Одна обложка для профиля', 'Серебряный месяц и россыпь звёзд на тёмно-синем небе']],
    ['crystal', 'style', 'Хрусталь', 89, 'ocean', 'Рамка аватара из кристаллов', [
      'Одна рамка для аватара в профиле', 'Бирюзовые кристаллы и ледяные блики по углам']]
  ].map(([id, category, name, price, tone, description, includes]) => ({
    id, category, name, price, tone, description, includes,
    term: category === 'items' ? 'Без срока' : '30 дней'
  }));
  const byId = new Map(products.map(p => [p.id, p]));

  // Собственные спрайты. Целочисленная сетка и общий контур дают резкий край при любом масштабе.
  function drawSprite(id) {
    const palette = {
      k: '15192f', n: '373452', d: '5b5279', s: '998eb9', g: 'cdd5ea', w: 'fffdf3',
      a: '124e6a', b: '1688a2', c: '23cab9', e: '81f2d2', f: 'd1fff0',
      h: '652d40', i: '9e4c40', j: 'd87a45', l: 'ffb542', m: 'ffe481', o: 'fff9cb',
      p: '95365a', q: 'db526a', r: 'ff8498', t: 'ffbad1', u: '693aa7',
      v: '9653e3', x: 'c78bff', y: 'f4ceff', z: '368668'
    };
    const grid = Array.from({length: 40}, () => Array(40).fill(''));
    const put = (x,y,k) => { if (grid[y] && x >= 0 && x < 40) grid[y][x] = k; };
    const rect = (x,y,w,h,k) => {
      for (let j = y; j < y+h; j++) for (let i = x; i < x+w; i++) put(i,j,k);
    };
    const line = (x,y,u,v,k,size=1) => {
      const length = Math.max(Math.abs(x-u), Math.abs(y-v), 1);
      for (let i=0; i<=length; i++) rect(Math.round(x+(u-x)*i/length),Math.round(y+(v-y)*i/length),size,size,k);
    };
    const disc = (x,y,rx,ry,k) => {
      for(let j=-ry;j<=ry;j++) {
        const w=Math.round(rx*Math.sqrt(1-(j*j)/(ry*ry)));
        rect(x-w,y+j,2*w+1,1,k);
      }
    };
    const gem = (x,y,w,h,colors) => {
      for(let j=-h;j<=h;j++) {
        const a=Math.round(w*(1-Math.abs(j)/h));
        rect(x-a,y+j,a+1,1,colors[j<0?0:1]);
        rect(x+1,y+j,a,1,colors[j<0?2:3]);
      }
      put(x-1,y-1,'w');
    };
    const star = (x,y,r,k) => {
      rect(x-r,y,r*2+1,1,k); rect(x,y-r,1,r*2+1,k);
      if(r>2) rect(x-1,y-1,3,3,k);
      put(x,y,'w');
    };
    if (id==='tide') {
      for(const m of [-1,1]){
        line(19+m*3,20,19+m*8,31,'a',6);
        line(19+m*3,20,19+m*9,30,'b',4);
        line(20+m*4,22,20+m*9,31,'c',2);
      }
      disc(20,17,13,13,'i'); disc(20,16,13,12,'l'); disc(20,15,12,11,'m');
      disc(20,16,10,10,'h'); disc(20,16,9,9,'a');
      for(let j=0;j<=10;j++) rect(20-Math.floor(j*.62),8+j,2*Math.floor(j*.62)+1,1,'c');
      disc(20,18,6,5,'b'); disc(19,17,5,4,'c'); rect(19,12,2,4,'c');
      line(19,13,16,17,'e',2); rect(16,16,2,2,'w'); rect(19,21,4,1,'e');
      star(10,9,3,'o'); star(32,18,2,'o');
    } else if (id==='aurora') {
      for(const sign of [-1,1]){
        for(let j=0;j<4;j++) {
          line(19+6*sign,17+j*3,19+(15-j)*sign,10+j*5,'d',3);
          line(19+6*sign,16+j*3,19+(15-j)*sign,9+j*5,j%2?'g':'f',2);
        }
      }
      gem(20,19,10,16,'gdxu'); gem(20,19,13,6,'xvuu');
      gem(20,19,7,10,'yvxu'); gem(20,19,4,6,'fcbe'); star(19,17,2,'w');
      star(11,7,2,'y'); star(30,29,2,'e');
    } else if (id==='sun') {
      for (let i=0; i<12; i++) {
        const a=i*Math.PI/6, r=i%3?14:16;
        const x=Math.round(20+Math.cos(a)*r), y=Math.round(20+Math.sin(a)*r);
        line(19,19,x-1,y-1,'j',3); line(20,20,x,y,'m',1); put(x,y,'o');
      }
      disc(20,20,11,11,'i'); disc(20,19,11,11,'l'); disc(19,18,10,10,'m');
      disc(20,19,9,9,'i'); disc(20,19,8,8,'j'); disc(19,18,7,7,'l');
      gem(20,19,6,7,'omlj'); star(19,18,3,'w'); star(11,12,2,'o');
    } else if (id==='crown') {
      for (const [x,y] of [[6,13],[13,10],[20,6],[27,10],[34,13]]) {
        const goal = 20 + Math.round((x-20)*.69);
        line(x-1,y,goal-1,27,'i',4); line(x-1,y,goal-1,24,'m',2);
        gem(x,y,2,3,'trqp');
      }
      for(let j=0;j<12;j++) {
        const w=13-Math.floor(j/4);
        rect(20-w,18+j,w*2+1,1,j===0?'m':j<5?'l':j<10?'i':'l');
      }
      rect(9,24,23,4,'j'); rect(9,23,23,1,'m'); rect(9,28,23,1,'m'); rect(10,30,21,2,'i');
      for(const x of [13,27]) gem(x,25,2,2,'ecea');
      gem(20,22,6,9,'mlji'); gem(20,22,4,6,'trqp'); star(19,20,2,'w');
      star(9,19,2,'o'); star(31,8,2,'y');
    } else if (id==='tree') {
      rect(12,30,17,5,'a'); rect(14,34,13,2,'n'); rect(12,30,12,3,'b');
      rect(10,28,21,3,'a'); rect(10,28,21,1,'e'); rect(11,29,14,1,'c');
      rect(13,27,15,1,'z');
      line(18,25,22,21,'h',3); line(22,21,14,15,'h',3); line(22,20,29,15,'i',2);
      line(17,26,21,22,'j'); line(21,22,13,16,'i',2); line(19,19,20,10,'i',2);
      for(const [x,y,r] of [[29,15,6],[9,17,5],[16,13,6],[24,9,6],[17,8,5],[28,19,4]]) {
        disc(x,y,r,r-2,'p'); disc(x-1,y-1,r-1,r-2,'q'); disc(x-2,y-2,r-2,r-3,'r');
        rect(x-3,y-3,3,1,'t'); put(x-2,y-4,'w'); put(x+1,y,'t');
      }
      put(7,24,'r'); rect(32,25,2,1,'t'); put(26,24,'q');
    } else if (id==='lamp') {
      disc(20,9,6,6,'i'); disc(20,8,5,5,'l'); disc(20,9,4,4,'');
      rect(16,10,9,3,'h'); rect(16,10,9,1,'m');
      for(let j=0;j<5;j++) rect(15-j,12+j,11+j*2,1,j===4?'h':j===3?'m':'j');
      rect(11,17,19,14,'i'); rect(13,17,15,13,'l'); rect(14,17,10,13,'m');
      rect(16,18,1,5,'o'); line(20,27,22,19,'o',2); disc(20,26,4,3,'o'); rect(19,24,2,4,'w');
      rect(9,30,23,3,'h'); rect(9,30,23,1,'l'); rect(11,33,19,2,'i'); rect(12,33,8,1,'j');
      rect(11,17,1,12,'j'); rect(28,17,1,12,'h'); star(8,21,2,'m'); star(31,10,2,'o');
    } else if (id==='record') {
      for(let i=0;i<5;i++) rect(8-i,10+i*2,25+i*2,8,'i');
      rect(4,20,33,10,'h'); rect(4,20,33,5,'j'); rect(4,24,33,1,'l');
      rect(6,25,28,3,'i'); rect(7,30,5,2,'n'); rect(29,30,5,2,'n');
      disc(17,17,11,6,'h'); disc(17,16,11,6,'k'); disc(17,16,9,5,'n');
      disc(17,16,7,4,'k'); disc(17,16,4,2,'v'); rect(16,15,3,1,'x'); put(17,16,'w');
      line(8,15,12,12,'s'); line(21,20,25,17,'d'); disc(30,13,2,2,'n');
      line(29,13,29,18,'g',2); line(29,18,25,21,'w',2); rect(23,21,4,2,'d');
      rect(9,26,10,1,'h'); rect(29,26,4,1,'m'); rect(24,26,2,1,'e');
    } else if (id==='ship') {
      rect(17,5,2,21,'i'); rect(26,11,2,15,'i');
      rect(18,5,8,3,'q'); rect(19,5,5,1,'r'); put(26,5,'r');
      for(let i=0;i<12;i++){
        rect(15-i,11+i,i+1,1,i>9?'g':'w');
        rect(19,11+i,1+Math.floor(i*.54),1,i>9?'b':'e');
        if (i<9) rect(28,14+i,1+Math.floor(i*.71),1,i>6?'g':'o');
      }
      rect(5,24,30,2,'j'); rect(4,23,32,1,'l'); rect(7,26,26,2,'i'); rect(9,28,22,2,'h');
      for(let x=10;x<33;x+=5) rect(x,25,2,2,'n');
      for(let x=6;x<34;x+=5){rect(x,30,5,2,'b');rect(x+1,29,3,2,'c');put(x+2,29,'f');}
      rect(10,32,21,1,'a');
    } else if (id==='bee') {
      disc(14,11,7,5,'b'); disc(14,10,6,4,'e'); line(9,9,13,7,'w',2);
      disc(25,11,6,6,'b'); disc(25,10,5,5,'f'); rect(25,6,3,2,'w');
      rect(7,16,25,11,'h'); rect(9,14,20,15,'h'); rect(8,16,21,10,'l'); rect(10,14,17,4,'m');
      for(const x of [12,19]) {
        rect(x,14,4,13,'n'); rect(x,14,4,3,'d'); rect(x,25,4,4,'k');
        rect(x+1,29,2,2,'n');
      }
      rect(23,17,10,9,'l'); rect(23,15,7,3,'m'); rect(25,19,3,4,'k'); put(25,19,'w');
      rect(30,19,3,4,'k'); put(30,19,'w'); rect(24,23,3,2,'r'); rect(31,23,2,2,'r');
      rect(28,24,2,1,'h'); rect(5,19,2,3,'n'); rect(7,27,4,2,'j');
      star(33,12,2,'o');
    } else if (id==='feather') {
      for(let j=0;j<24;j++) {
        const x=31-j, w=Math.min(j+1,9,24-j);
        rect(x-w,5+j,w+1,1,j<9?'t':j<16?'r':'q');
        rect(x+1,5+j,w-1,1,j<12?'q':'p');
      }
      for (let j=0;j<4;j++) {
        line(17-j*3,10+j*4,20-j*3,10+j*4,'');
        line(34-j*4,11+j*4,28-j*4,11+j*4,'');
      }
      line(6,32,29,8,'j',2); line(6,32,29,8,'m'); line(11,27,26,11,'o');
      star(9,14,2,'t'); star(28,26,3,'m');
    } else if (id==='moon') {
      disc(18,21,14,14,'u'); disc(18,19,14,14,'x'); disc(18,18,13,13,'y');
      disc(18,18,11,11,'g'); disc(24,14,13,13,''); rect(8,21,3,2,'w');
      star(24,14,5,'m'); star(31,8,2,'o'); star(33,20,2,'w'); star(6,7,2,'y');
      star(15,29,2,'w'); put(25,22,'o');
    } else if (id==='crystal') {
      for(const [x,y,w,h,tilt] of [[22,4,6,25,2],[8,14,4,16,-7],[32,12,4,18,7],[17,15,5,17,-2]]){
        for(let j=0;j<=h;j++) {
          const xx=x-Math.round(tilt*j/h), a=Math.min(w,Math.round(j*.82),h-j+2);
          rect(xx-a,y+j,a+1,1,j<w?'f':j>h-4?'b':'c');
          rect(xx+1,y+j,a,1,j<w?'e':j>h-4?'a':'b');
          if(j<h-4) put(xx-a,y+j,'e');
        }
      }
      gem(28,30,5,4,'ecba'); gem(12,31,5,3,'fcba'); star(14,9,3,'w'); star(30,20,2,'f');
    }

    const paths = {};
    for(let y=0;y<40;y++) {
      for(let x=0;x<40;) {
        const key=grid[y][x];
        let end=x+1;
        while(end<40 && grid[y][end]===key) end++;
        if(key) paths[key]=(paths[key] || '')+'M'+x+' '+y+'h'+(end-x)+'v1H'+x+'z';
        x=end;
      }
    }
    const outline=Object.values(paths).join('');
    return `<svg class="ds-sprite" viewBox="0 0 40 40" shape-rendering="crispEdges" aria-hidden="true">
      <path d="${outline}" stroke="#0a1122" stroke-width="2" fill="#0a1122"/>
      ${Object.entries(paths).map(([k,d])=>`<path fill="#${palette[k]}" d="${d}"/>`).join('')}
    </svg>`;
  }
  const sprites = new Map(products.map(p=>[p.id,drawSprite(p.id)]));
  const icon = key => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${{
    cart:'M3 3h2l3 13h11l3-10H6M10 20a1 1 0 1 1-2 0a1 1 0 1 1 2 0M20 20a1 1 0 1 1-2 0a1 1 0 1 1 2 0',
    close:'M6 6l12 12M6 18 18 6', plus:'M5 12h14M12 5v14', minus:'M5 12h14', check:'M4 13l5 5L20 6',
    trash:'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
    back:'M20 12H4m7-7-7 7 7 7', info:'M12 11v5m0-9v.3M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0'
  }[key]}"/></svg>`;
  const money = n => n.toLocaleString('ru-RU') + ' ₽';
  const storage = 'irlyandia.demoCart.v1';
  const cart = new Map();
  try {
    const saved=JSON.parse(localStorage.getItem(storage));
    for (const {id} of products) {
      const n=saved?.[id];
      if(Number.isInteger(n) && n>0 && n<=9) cart.set(id,n);
    }
  } catch { /* Без доступа к хранилищу корзина живёт до закрытия страницы. */ }
  const total = () => [...cart].reduce((sum,[id,n])=>sum+byId.get(id).price*n,0);
  const count = () => [...cart.values()].reduce((a,b)=>a+b,0);
  const art = p => `<span class="ds-art ds-${p.tone}">${sprites.get(p.id)}</span>`;
  const duration = (p,n) => p.category==='items' ? n+' шт. · Без срока' : (n*30)+' дн.';
  const addButton = p => `<button type="button" class="ds-add" data-donate="add" data-id="${p.id}"></button>`;

  window.mountDonate = (container,subsection) => {
    let category=Object.keys(categories).includes(subsection)?subsection:'all';
    container.innerHTML=`<section class="ds-shop" aria-label="Витрина доната">
      <div class="ds-intro">${icon('info')}<p><b>Демо-витрина.</b> Все цены тестовые. Оплата и выдача отключены. Привилегии меняют только оформление.</p></div>
      <div class="ds-bar">
        <div class="ds-categories" aria-label="Категории товаров" role="group">${Object.entries(categories).map(([key,title])=>
          `<button type="button" data-filter="${key}">${title}</button>`).join('')}</div>
        <button type="button" class="ds-cart" data-donate="cart">${icon('cart')}Корзина <span data-store-count>0</span></button>
      </div>
      <div class="ds-grid">${products.map(p=>`<article data-store-item="${p.id}" class="ds-product ds-${p.tone}">
        <button type="button" data-donate="detail" data-id="${p.id}" class="ds-preview" aria-label="Подробнее о товаре «${p.name}»">
          ${art(p)}
          <span class="ds-meta"><span>${labels[p.category]}</span><span>${p.term}</span></span>
          <strong>${p.name}</strong><span class="ds-desc">${p.description}</span>
        </button>
        <div class="ds-bottom"><b>${money(p.price)}</b>${addButton(p)}</div>
      </article>`).join('')}</div>
      <div class="ds-live" aria-live="polite"></div>
      <dialog class="ds-modal" aria-labelledby="ds-heading"></dialog>
    </section>`;
    const root=container.querySelector('.ds-shop');
    const dlg=root.querySelector('dialog');
    const filter=()=>{
      root.querySelectorAll('[data-filter]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.filter===category)));
      root.querySelectorAll('[data-store-item]').forEach(card=>{
        card.hidden=category!=='all' && byId.get(card.dataset.storeItem).category!==category;
      });
    };
    const sync=()=>{
      root.querySelector('[data-store-count]').textContent=count();
      root.querySelectorAll('[data-donate="add"]').forEach(btn=>{
        const p=byId.get(btn.dataset.id), n=cart.get(p.id);
        const label=n?'В корзине':'В корзину';
        btn.innerHTML=icon(n?'check':'plus')+label;
        btn.classList.toggle('ds-added',!!n);
        btn.setAttribute('aria-label',label+' · '+p.name+(n?' · Перейти в корзину':''));
      });
    };
    const update=(p,n)=>{
      if(n>0) cart.set(p.id,Math.min(n,9)); else cart.delete(p.id);
      try { localStorage.setItem(storage,JSON.stringify(Object.fromEntries(cart))); } catch {}
      root.querySelector('.ds-live').textContent=p.name+' · '+(cart.get(p.id)||0)+' шт. В корзине на '+money(total());
      sync();
    };
    const show=(title,body)=>{
      dlg.innerHTML=`<div class="ds-dialog-content">
        <div class="ds-top"><h2 id="ds-heading" tabindex="-1">${title}</h2><button type="button" data-donate="close" aria-label="Закрыть">${icon('close')}</button></div>
        ${body}</div>`;
      if(!dlg.open) dlg.showModal();
      dlg.scrollTop=0;
      dlg.querySelector('h2').focus({preventScroll:true});
    };
    const detail=p=>{
      show(p.name,`<div class="ds-details ds-${p.tone}">
        ${art(p)}<div class="ds-meta"><span>${labels[p.category]}</span><span>${p.term}</span></div>
        <p>${p.description}</p>
        <ul>${p.includes.map(s=>`<li>${s}</li>`).join('')}</ul>
        <small>${p.category==='items'?'Каждая копия — отдельное украшение профиля. В игровой инвентарь ничего не попадает.':'Каждая копия добавляет 30 дней оформления. Без автопродления и игровых преимуществ.'} Тестовый товар без выдачи.</small>
        <div class="ds-bottom"><b>${money(p.price)}</b>${addButton(p)}</div></div>`);
      sync();
    };
    const row=(id,n,review)=>{
      const p=byId.get(id);
      const adjust=(cmd,label,disabled=false)=>`<button type="button" data-donate="${cmd}" data-id="${id}" aria-label="${label} · ${p.name}" ${disabled?'disabled':''}>${icon(cmd==='remove'?'trash':cmd)}</button>`;
      return `<div class="ds-row" data-store-line="${id}">${art(p)}
        <div class="ds-name"><b>${p.name}</b><small>${duration(p,n)} · ${money(p.price)} × ${n}</small></div>
        <b>${money(n*p.price)}</b>
        ${review?'':`<div class="ds-qty">${adjust('minus','Уменьшить',n===1)}<span>${n}</span>${adjust('plus','Увеличить',n===9)}</div>${adjust('remove','Удалить')}`}
      </div>`;
    };
    const basket=(review=false)=>{
      if(!cart.size){
        show('Корзина',`<div class="ds-empty">${icon('cart')}<p>Корзина пока пуста</p><button type="button" data-donate="close" class="btn primary">К товарам</button></div>`);
        return;
      }
      show(review?'Оформление':'Корзина',`
        ${review?'<div class="ds-player">Тестовый профиль <b></b></div>':''}
        ${[...cart].map(([id,n])=>row(id,n,review)).join('')}
        <div class="ds-total"><span>Итого</span><strong data-store-total>${money(total())}</strong></div>
        <p class="ds-note">${review?'Проверка оформления без списания денег и выдачи товаров.':'Количество можно менять от 1 до 9. У временных товаров срок суммируется.'}</p>
        <div class="ds-actions">
          <button type="button" data-donate="${review?'cart':'close'}" class="ds-back">${icon('back')}${review?'В корзину':'К товарам'}</button>
          <button type="button" data-donate="${review?'pay':'checkout'}" class="btn primary">${review?'Оплатить '+money(total()):'Оформить'}</button>
        </div><div role="alert" data-store-message tabindex="-1" hidden></div>`);
      if(review) dlg.querySelector('.ds-player b').textContent=window.IRLY_DEMO_PLAYER?.()||'Гость';
    };
    root.addEventListener('click',event=>{
      if(event.target===dlg){dlg.close();return;}
      const btn=event.target.closest('button');
      if(!btn || !root.contains(btn)) return;
      const {id,donate}=btn.dataset;
      const p=byId.get(id);
      if(btn.dataset.filter){category=btn.dataset.filter;filter();return;}
      if(donate==='close') dlg.close();
      if(donate==='detail') detail(p);
      if(donate==='cart') basket();
      if(donate==='add'){
        if(!cart.has(id)) update(p,1);
        basket();
      }
      if(['minus','plus','remove'].includes(donate)){
        const scroll=dlg.scrollTop;
        update(p,donate==='remove'?0:cart.get(id)+(donate==='plus'?1:-1));
        basket();
        const line=dlg.querySelector('[data-store-line="'+id+'"]');
        (line?.querySelector('[data-donate="'+donate+'"]:enabled')||line?.querySelector('button:enabled')||dlg.querySelector('button')).focus({preventScroll:true});
        dlg.scrollTop=scroll;
      }
      if(donate==='checkout') basket(true);
      if(donate==='pay'){
        const message=dlg.querySelector('[data-store-message]');
        message.hidden=false;
        message.textContent='Раздел в разработке. Покупка недоступна.';
        message.focus();
        message.scrollIntoView({block:'nearest'});
      }
    });
    sync();
    filter();
    if(subsection==='cart'||subsection==='checkout') basket(subsection==='checkout');
    else if(byId.has(subsection)) detail(byId.get(subsection));
  };
})();
