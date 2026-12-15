(() => {
  'use strict';
  const {details} = window.IRLY_HANDBOOK;
  const discord = 'https://discord.com/channels/1581271772723019880/';
  const recommendations = {
    pets:['kits','Наборы в дорогу'], furniture:['home','Как защитить дом'],
    jobs:['auction','Как продать добычу'], auction:['jobs','Как заработать Coins'], kits:['tech','Справочник Slimefun']
  };
  const more = {
    'garden-three-homes':['jobs','Как заработать Coins на профессиях'],
    'garden-claims-trade':['home','Как создать приват'],
    'garden-ten-secrets':['garden','Первые шаги в Саду'],
    'auction-price-floor-20261212':['auction/3','Рассчитать цену своего лота'],
    'pet-courier-20261212':['pets/4','Как научить Тихоню собирать вещи'],
    'pet-friends-20261212':['pets','Все занятия с питомцами'],
    'garden-quiet-wings-20261212':['pets/2','Как получить ключ от кейса'],
    'plasmo-voice-fabric-262':['comfort','Установка по шагам для своего лаунчера']
  };
  function link([id,label],icon) {
    const url = id==='comfort' ? '#/comfort' : id==='tech' ? '#/slimefun' : '#/guides/'+id;
    return `<a class="text-link" href="${url}">${label} ${icon('right',17)}</a>`;
  }
  function external(path,label,icon){
    return `<a class="text-link" target="_blank" rel="noopener noreferrer" href="${discord+path}">${label} ${icon('arrow',15)}</a>`;
  }
  function inline(s,{escape,icon}){
    return s.split('\x60').map((part,i)=>{
      const value=escape(part);
      return i%2 ? `<button type="button" class="book-copy" data-copy="${value}" aria-label="Скопировать ${value}" title="Скопировать команду"><code>${value}</code>${icon('copy',13)}</button>` : value;
    }).join('');
  }
  const paragraphs = (list,helpers)=>list.map(text=>`<p>${inline(text,helpers)}</p>`).join('');
  // All calculations in hundredths. Round a single item upwards before multiplying.
  function minimum(price,count,missing=false) {
    if(!/^(?:[1-9]|[1-5]\d|6[0-4])$/.test(count)) return null;
    if(missing) return {unit:1,total:Number(count)};
    if(!/^\d{1,7}([.,]\d{1,2})?$/.test(price)) return null;
    const [whole,fraction='']=price.split(/[.,]/);
    const cents=Number(whole)*100+Number(fraction.padEnd(2,'0'));
    if(!cents) return null;
    const unit=Math.ceil(cents*2/5);
    return {unit,total:unit*Number(count)};
  }
  const coins = value=>(value/100).toLocaleString('ru-RU',{minimumFractionDigits:2,maximumFractionDigits:2});
  function calculator(){
    return `<div class="book-calc" role="group" aria-labelledby="minimum">
      <h3 id="minimum">Минимум за стопку</h3>
      <div class="book-fields">
        <label>За штуку в /shop<input id="unit-price" inputmode="decimal" maxlength="10" value="6"></label>
        <label>Количество<input id="unit-count" inputmode="numeric" maxlength="2" value="16"></label>
      </div>
      <label class="book-check"><input id="no-price" type="checkbox"> Материала нет в /shop</label>
      <output for="unit-price unit-count no-price" aria-live="polite"></output>
      <small>Для обычных предметов. Шалкер с содержимым проверь через /ah.</small>
    </div>`;
  }
  function mount(book) {
    document.querySelector('.book-toc').addEventListener('click',event=>{
      const link=event.target.closest('a');
      if(!link || link.hash!==location.hash || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const target=document.getElementById('chapter-'+link.hash.split('/').at(-1));
      if(target){
        event.preventDefault();
        target.focus({preventScroll:true});
        target.scrollIntoView({block:'start'});
      }
    });
    if (book.id!=='auction') return;
    const box=document.querySelector('.book-calc');
    const price=box.querySelector('#unit-price'), count=box.querySelector('#unit-count'), missing=box.querySelector('#no-price');
    function update(){
      price.disabled=missing.checked;
      const v=minimum(price.value.trim(),count.value.trim(),missing.checked);
      box.querySelector('output').textContent=!v
        ? 'Укажи от 1 до 64 предметов и цену больше нуля с точностью до сотых.'
        : v.total>100000000 ? 'Минимум выше 1 000 000 Coins. Раздели лот на части.'
        : `${coins(v.unit)} × ${Number(count.value)} = ${coins(v.total)} Coins`;
    }
    box.addEventListener('input',update);
    update();
  }
  function article(g,helpers) {
    const {escape,icon}=helpers;
    const base='#/guides/'+g.id;
    const chapter=(n,label)=>`<a href="${base}/${n}"><span>${n==='faq'?'?':'0'+n}</span>${escape(label)}</a>`;
    return `<article class="book">
      <div class="book-heading">
        <div><div class="book-label">Справочник Ирляндии</div>
          <h1>${escape(g.title)}</h1><p class="lead">${escape(g.summary)}</p>
          ${external('1581378753429250049/'+g.message,'Памятка в Discord',icon)}
        </div><img src="${g.cover}" alt="${escape(g.alt)}">
      </div>
      <div class="book-body">
        <nav class="book-toc" aria-label="Разделы статьи">
          <h2>В этой статье</h2>
          ${g.sections.map((s,i)=>chapter(i+1,s.title)).join('')}${chapter('faq','Частые вопросы')}
          <small>Нажми на команду в тексте, чтобы скопировать её.</small>
        </nav>
        <div class="book-text">
        ${g.sections.map((s,i)=>`<section><h2 tabindex="-1" id="chapter-${i+1}">${escape(s.title)}</h2>
          ${paragraphs(s.paragraphs,helpers)}
          ${s.steps?`<ol class="steps">${s.steps.map(step=>`<li><div>${inline(step,helpers)}</div></li>`).join('')}</ol>`:''}
          ${g.id==='auction' && i===2 ? calculator() : ''}
          ${s.tip ? `<aside class="book-tip">${inline(s.tip,helpers)}</aside>` : ''}
          </section>`).join('')}
        <section><h2 tabindex="-1" id="chapter-faq">Частые вопросы</h2>
        ${g.faq.map(f=>`<details><summary>${escape(f.q)} ${icon('down',18)}</summary><p>${inline(f.a,helpers)}</p></details>`).join('')}
        </section></div>
      </div>
      <div class="article-end"><a href="#/guides" class="text-link">${icon('back',17)}Все гайды</a>
      ${link(recommendations[g.id],icon)}</div></article>`;
  }
  const normalizeShop=s=>s.toLowerCase().replaceAll('ё','е').replace(/[_\s-]+/g,' ').trim();
  function pricePanel({icon}) {
    const rows=window.IRLY_HANDBOOK.shopPrices;
    if(!rows?.length) return '';
    if(window.customElements && !window.customElements.get('irly-shop-prices')) {
      // The article is rendered via innerHTML. Bind only to this element on this page.
      window.customElements.define('irly-shop-prices',class extends HTMLElement {
        connectedCallback() {
          if(this.ready) return;
          this.ready=true;
          const el=sel=>this.querySelector(sel);
          const query=el('[type=search]'), count=el('[type=number]');
          const prev=el('[data-prev]'), next=el('[data-next]');
          const catalog=rows.map(row=>({row,key:normalizeShop(row[0]),name:normalizeShop(row[1])}));
          const oak=catalog.findIndex(item=>item.row[0]==='OAK_LOG');
          let matches=catalog, index=oak;
          function show(){
            const item=matches[index];
            prev.disabled=next.disabled=matches.length<2;
            el('[data-position]').textContent=item?(index+1)+' из '+matches.length:'0 из 0';
            const result=el('output');
            el('[data-name]').textContent=item?item.row[1]:'Нет совпадений';
            el('[data-key]').textContent=item?item.row[0]:'Попробуй часть названия или ID';
            const valid=/^(?:[1-9]|[1-5]\d|6[0-4])$/.test(count.value);
            count.setAttribute('aria-invalid',String(!valid));
            if(!valid || !item) {
              result.textContent=valid?'':'Укажи целое число от 1 до 64.';
              return;
            }
            const [, ,old,price,auction,back]=item.row, qty=Number(count.value);
            result.innerHTML=`
              <span class="ir-price-totals">
                <span>Было за ${qty} шт.<b>${coins(old*qty)}</b></span>
                <span>Стало за ${qty} шт.<b>${coins(price*qty)}</b></span>
                <span>Экономия<b>${coins((old-price)*qty)}</b></span>
              </span>
              <span class="ir-price-unit">За штуку в Coins</span>
              <span class="ir-price-rates"><span>/shop · ${coins(price)}</span><span>/ah · от ${coins(auction)}</span><span>/buyback · ${back===null?'не принимают':coins(back)}</span></span>
              <span class="ir-price-unit">За ${qty} шт. в Coins</span>
              <span class="ir-price-rates"><span>Минимум на аукционе · ${coins(auction*qty)}</span>${back===null?'':'<span>Скупка при доступном лимите · '+coins(back*qty)+'</span>'}</span>`;
          }
          function move(step){
            if(matches.length<2) return;
            index=(index+step+matches.length)%matches.length;
            show();
          }
          query.addEventListener('input',()=>{
            const q=normalizeShop(query.value), words=q.split(' ');
            const rank=it=>it.key===q?0:it.name===q?1:it.name.startsWith(q)||it.key.startsWith(q)?2:3;
            matches=q?catalog.filter(it=>words.every(w=>it.name.includes(w)||it.key.includes(w)))
              .sort((a,b)=>rank(a)-rank(b)):catalog;
            index=q?0:oak;
            show();
          });
          query.addEventListener('keydown',e=>{
            if(e.isComposing || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
            if(e.key==='ArrowDown' || e.key==='ArrowUp'){
              e.preventDefault();
              move(e.key==='ArrowDown'?1:-1);
            }
          });
          count.addEventListener('input',show);
          prev.addEventListener('click',()=>move(-1));
          next.addEventListener('click',()=>move(1));
          show();
        }
      });
    }
    return `<irly-shop-prices role="group" aria-labelledby="ir-shop-title">
      <h3 id="ir-shop-title">Сравни цены в Coins</h3>
      <div class="ir-price-fields">
        <label>Товар или ID<input type="search" autocapitalize="off" autocomplete="off" maxlength="80" placeholder="Дубовое бревно" aria-describedby="ir-shop-help"></label>
        <label>Штук<input type="number" min="1" max="64" step="1" inputmode="numeric" value="16" required></label>
      </div>
      <small id="ir-shop-help">Листай совпадения кнопками или клавишами ↑ и ↓ в поиске. Для аукциона учитывай размер стопки в игре.</small>
      <div class="ir-price-match">
        <span aria-live="polite" aria-atomic="true"><strong data-name></strong><small data-key></small></span>
        <div><button type="button" data-prev aria-label="Предыдущий товар">${icon('back',17)}</button>
        <small data-position></small><button type="button" data-next aria-label="Следующий товар">${icon('right',17)}</button></div>
      </div>
      <output aria-live="polite" aria-atomic="true"></output>
    </irly-shop-prices>`;
  }
  function news(n,helpers){
    if (!Object.hasOwn(details,n.id)) return '';
    const {icon,escape}=helpers;
    const lead=n.paragraphs.slice(0,-1);
    return `<div class="book-news">
      ${paragraphs(lead,helpers)}
      <aside class="book-tip">${escape(n.paragraphs.at(-1))}</aside>
      ${details[n.id].map((s,i)=>`<h2>${escape(s.title)}</h2>${paragraphs(s.paragraphs,helpers)}${n.id==='garden-three-homes' && !i ? pricePanel(helpers) : ''}`).join('')}
      <div class="book-more">${more[n.id]?link(more[n.id],icon):''}
      ${n.id==='garden-three-homes'?'<a class="text-link" href="#/news/garden-atlas-trails">Тропы Атласа '+icon('right',17)+'</a><a class="text-link" href="#/news/lantern-playhouse">Игротека и искры '+icon('right',17)+'</a>':''}
      ${n.id==='plasmo-voice-fabric-262'?external('1581273025041408020/1581625007614988380','Файл .mrpack в Discord',icon):''}</div></div>`;
  }
  window.IrlyReader={article,news,mount,minimum};
})();
