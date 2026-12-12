(() => {
  'use strict';
  const courses = {
    begin:window.IRLY_SF_START, energy:window.IRLY_SF_POWER, addons:window.IRLY_SF_ADDONS
  };
  const path = '#/slimefun/';
  const topics = Object.values(courses).flat();
  const articles = new Map(topics.map(t=>[t.id,t]));
  const items = window.IRLY_SF_INDEX;
  const byID = new Map(items.map(item=>[item.id,item]));
  const materials = {...window.IRLY_SF_MATERIALS, OAK_FENCE:'Дубовый забор', NETHER_BRICK_FENCE:'Незерский забор',
    IRON_BARS:'Железная решётка', FIRE:'Огонь'};
  const sections = {begin:'Первые шаги',energy:'Энергия и грузы',addons:'Дополнения',catalog:'Предметы и рецепты',saved:'Закладки'};
  const lessons = {ENHANCED_CRAFTING_TABLE:'bench',GOLD_PAN:'pan',ORE_WASHER:'washer',SMELTERY:'smelt',
    MAKESHIFT_SMELTERY:'smelt',GRIND_STONE:'crush',ORE_CRUSHER:'crush',BRONZE_INGOT:'bronze',
    ENERGY_REGULATOR:'power-grid',COAL_GENERATOR:'power-grid',ELECTRIC_FURNACE:'power-line',
    CARGO_MANAGER:'cargo',CARGO_NODE_INPUT:'cargo',CARGO_NODE_OUTPUT:'cargo'};
  const normalize = value => String(value).normalize('NFKC').toLowerCase().replace(/ё/g,'е').replace(/[^a-zа-я0-9]+/g,' ').trim();
  const armor = id=>id.match(/^(.+)_(HELMET|CHESTPLATE|LEGGINGS|BOOTS)$/)?.[1];
  const aliases = t=>armor(t.id)?'броня брони доспехи комплект armor':
    /слиток/i.test(t.title)||/^(?:HARDENED_METAL_INGOT|GILDED_IRON|FERROSILICON|REDSTONE_ALLOY|IE_(?:MAGSTEEL|TITANIUM|MYTHRIL|ADAMANTITE|MAGNONIUM))$/.test(t.id)?'слиток слитки слитков ingots':'';
  const records = new Map([...topics,...items].map(t=>[t.id,normalize([t.title,t.id,t.addon,t.en,t.keywords,t.summary,t.steps?.join(' '),t.example,aliases(t)].join(' '))]));
  const key = 'irlyandia.slimefun.v1';
  const marked = new Set(), done = new Set();
  try {
    const saved=JSON.parse(localStorage.getItem(key));
    if(Array.isArray(saved?.marked)) saved.marked.filter(id=>articles.has(id)||byID.has(id)).forEach(id=>marked.add(id));
    if(Array.isArray(saved?.done)) saved.done.filter(id=>articles.has(id)).forEach(id=>done.add(id));
  } catch { /* The guide also works in a storage-free tab. */ }
  const filters = {text:'',addon:'',recipes:false,offset:0};
  const pageSize = 24;
  const label = id => byID.get(id)?.title || materials[id] || id;
  const route = id => path + (byID.has(id)?'catalog/':'')+id;
  const fmt = n => n.toLocaleString('ru-RU');
  const shaped = new Set(['ENHANCED_CRAFTING_TABLE','MAGIC_WORKBENCH']);
  const layout = {
    bench:[['','CRAFTING_TABLE','','','DISPENSER',''],'Вид сбоку. Выбери верстак, чтобы запустить крафт.'],
    pan:[['','','','STONE','BOWL','STONE','STONE','STONE','STONE'],'Внутри раздатчика улучшенного верстака. Верхний ряд оставь пустым.'],
    washer:[['','DISPENSER','','','OAK_FENCE','','','CAULDRON',''],'Вид сбоку. Загрузи руду сверху и нажми на забор посередине.'],
    smelt:[['','NETHER_BRICK_FENCE','','NETHER_BRICKS','DISPENSER','NETHER_BRICKS','','FIRE',''],'Вид сбоку. Под огнём можно поставить незерак. Для запуска нажми на верхний забор.'],
    crush:[['','NETHER_BRICK_FENCE','','IRON_BARS','DISPENSER','IRON_BARS'],'Вид сбоку. Схема рудной дробилки. Для жерновов убери решётки и замени забор на дубовый.']
  };
  // Match illustrations by registry ID. Display names can repeat across add-ons.
  const lessonItems = {
    book:['ENHANCED_CRAFTING_TABLE','GOLD_PAN','BRONZE_INGOT'],
    bench:['ENHANCED_CRAFTING_TABLE','OUTPUT_CHEST','GOLD_PAN'],
    pan:['GOLD_PAN','GRAVEL','SIFTED_ORE','FLINT','ENHANCED_CRAFTING_TABLE'],
    washer:['ORE_WASHER','SIFTED_ORE','COPPER_DUST','TIN_DUST','ZINC_DUST','OUTPUT_CHEST'],
    smelt:['SMELTERY','MAKESHIFT_SMELTERY','FLINT_AND_STEEL','COPPER_DUST','COPPER_INGOT'],
    bronze:['BRONZE_INGOT','COPPER_INGOT','SMELTERY'],
    crush:['ORE_CRUSHER','GRIND_STONE','OUTPUT_CHEST','ORE_WASHER'],
    fix:['OUTPUT_CHEST','DISPENSER','SMELTERY'],
    'power-grid':['ENERGY_REGULATOR','COAL_GENERATOR','SMALL_CAPACITOR','ENERGY_CONNECTOR','MULTIMETER',
      'ELECTRIC_FURNACE','ELECTRIC_MOTOR','SILVER_INGOT','DAMASCUS_STEEL_INGOT','NICKEL_INGOT','HEATING_COIL'],
    'power-line':['ELECTRIC_FURNACE','COAL_GENERATOR','ENERGY_REGULATOR','ELECTRIC_MOTOR','GILDED_IRON',
      'HEATING_COIL','FURNACE','GLASS'],
    cargo:['CARGO_MANAGER','CARGO_NODE_INPUT','CARGO_NODE_OUTPUT','CARGO_NODE','CHEST','ELECTRIC_FURNACE'],
    'cargo-sorting':['CARGO_NODE_OUTPUT_ADVANCED','CARGO_MANAGER','CARGO_NODE_INPUT','CARGO_NODE_OUTPUT',
      'NTW_CONTROLLER','NTW_GRID','ELECTRIC_FURNACE','GLASS'],
    jeg:['ELECTRIC_FURNACE','ENHANCED_CRAFTING_TABLE'],
    sfa:['PORTABLE_CRAFTER','ENERGY_REGULATOR'],
    dynatech:['DYNATECH_FOOD_GENERATOR','ENERGY_REGULATOR','SMALL_CAPACITOR','COOKED_BEEF'],
    fluffy:['WATERING_CAN','WHEAT'],
    networks:['NTW_GRID','NTW_CONTROLLER','NTW_CELL','NTW_BRIDGE','NTW_MONITOR'],
    tinker:['SMELTERY_CONTROLLER','SPOUT','SEARED_TANK'],
    ie2:['IE_COBBLESTONE_GENERATOR','IE_COBBLESTONE_GENERATOR_2','IE_COBBLESTONE_GENERATOR_3',
      'IE_COBBLESTONE_GENERATOR_4','IE_QUARRY','IE_GEO_QUARRY'],
    glue:['CHEST','GLASS'],
    garden:['BLUEBERRY_MUFFIN','BLUEBERRY_BUSH','BLUEBERRY','KITCHEN','BLUEBERRY_PANCAKES']
  };
  const lessonCovers = {book:'BOOK',jeg:'WRITABLE_BOOK',tinker:'DIAMOND_PICKAXE'};
  const pictureID = t=>byID.has(t.id)?t.id:lessonCovers[t.id]||lessonItems[t.id][0];
  const stamp = (id,size=34)=>`<img class="sf-art" src="assets/sf/${id}.svg" width="${size}" height="${size}" alt="" decoding="async" loading="${size>=80?'eager':'lazy'}">`;
  const portrait = (t,size)=>`<span class="sf-portrait">${stamp(pictureID(t),size)}</span>`;
  const star = `<svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M6 3H18V21L12 17L6 21Z"/></svg>`;

  window.mountSlimefun = (root,slug,itemID,{icon,copy,escape:esc,steps}) => {
    const $ = sel=>root.querySelector(sel);
    const article = articles.get(slug);
    const item = slug==='catalog'?byID.get(itemID):null;
    const course = article ? Object.keys(courses).find(k=>courses[k].includes(article)) :
      Object.hasOwn(sections,slug) ? slug : 'begin';
    const overview = !article&&!item;
    const total = items.filter(x=>x.recipe).length;
    const current = item||article;
    const crumb = (href,label)=>`<a class="crumb" href="${href}">${icon('back',17)}${label}</a>`;
    const link = (href,label)=>`<a class="text-link" href="${href}">${esc(label)} ${icon('right',17)}</a>`;
    const itemLink = id=>byID.has(id)?
      `<a class="text-link sf-item-link" href="${route(id)}">${stamp(id)}<span>${esc(label(id))}</span>${icon('right',16)}</a>`:
      `<span class="sf-item-link">${stamp(id)}<span>${esc(label(id))}<small>Minecraft</small></span></span>`;
    const tabs = `<nav class="sf-tabs" aria-label="Разделы Slimefun">${Object.entries(sections).map(([id,title])=>
      `<a href="${path}${id}" ${course===id?'aria-current="page"':''}>${id==='saved'?star:''}${title}</a>`).join('')}</nav>`;
    const favorite = id=>`<button class="sf-fav" data-sf-save="${id}" aria-pressed="${marked.has(id)}">${star} <span>${marked.has(id)?'В закладках':'В закладки'}</span></button>`;
    const row = t => {
      const group = Object.values(courses).find(list=>list.includes(t));
      const pos = group.indexOf(t)+1;
      const isAddon = group===courses.addons;
      return `<a class="sf-row" href="${route(t.id)}">
        <span class="sf-step">${portrait(t,52)}<span class="sf-num ${done.has(t.id)?'sf-done':''}">${done.has(t.id)?icon('check',16):String(pos).padStart(2,'0')}</span></span>
        <div>${isAddon?`<small>${esc(t.addon)} · ${esc(t.version)}</small>`:''}
        <h3>${esc(t.title)}${marked.has(t.id)?star:''}</h3>
        <p>${esc(t.summary)}</p></div>${icon('next',21)}</a>`;
    };
    const product = t=>`<a class="sf-entry-item" href="${route(t.id)}">
      ${portrait(t,64)}
      <div><small>${esc(t.addon)}${t.recipe?' · Рецепт':''}</small>
      <h3>${esc(t.title)}${marked.has(t.id)?star:''}</h3>
      <p>${esc(t.en)}</p></div></a>`;
    const progress = () => {
      const next = topics.find(t=>!done.has(t.id));
      return `<div class="sf-box sf-progress">
        <h3>Мой прогресс</h3>
        <p>Пройдено тем <b>${done.size} из ${topics.length}</b></p>
        <progress value="${done.size}" max="${topics.length}"></progress>
        ${next ? link(route(next.id),done.size?'Продолжить':'Начать с нуля'):'<p>Все темы изучены. Можно вернуться к сохранённым рецептам.</p>'}
        <small>Отметки сохраняются в этом браузере и не влияют на исследования в игре.</small>
      </div>`;
    };
    const starter = `<div class="sf-box"><h3>Попробуй найти</h3>
      ${['GOLD_PAN','BRONZE_INGOT','COPPER_DUST','ORE_WASHER'].map(itemLink).join('')}</div>`;
    const refs = `<div class="sf-box sf-references"><h3>О справочнике</h3>
      <p>Основа — вики Slimefun4 и сборка Irlyandia с Slimefun Legacy 4.1.60. У дополнений свои версии и условия. В спорных случаях сверяйся с книгой на сервере.</p>
      ${copy('/sf guide')}
      <a href="https://github.com/Slimefun/Slimefun4/wiki/Getting-Started" target="_blank" rel="noopener noreferrer">Официальная вики ${icon('arrow',15)}</a>
      <a href="https://github.com/wickidcow/Slimefun-Legacy" target="_blank" rel="noopener noreferrer">Slimefun Legacy ${icon('arrow',15)}</a>
      </div>`;
    function header() {
      if(course!=='begin') return crumb('#/slimefun','Мастерская Slimefun')+
        `<h1 class="sf-heading">${sections[course]}</h1>`+tabs;
      return crumb('#/guides','Путеводитель')+`<section class="sf-banner">
        <div><small>Irlyandia &nbsp; / &nbsp; Slimefun Legacy 4.1.60</small><h1>Мастерская Slimefun</h1>
        <p>Собери первый станок, освой сплавы и настрой доставку ресурсов. ${topics.length} тема, 9 дополнений и ${total} рецептов из нашей сборки.</p>
        <div class="buttons"><a class="btn primary" href="${path}book">${icon('book')}Первый урок</a>
        <a class="btn secondary" href="${path}catalog">${icon('search')}Найти предмет</a></div></div></section>`+tabs;
    }
    function controls(){
      return `<div class="sf-query"><label class="search">${icon('search')}<input type="search" aria-label="Поиск по Slimefun" placeholder="${course==='catalog'?'Поиск по названию или ID':'Поиск по Slimefun'}" autocomplete="off"></label>
        ${course==='catalog'?`<select aria-label="Выбери дополнение" data-sf-filter><option value="">Все плагины</option>
          ${[...new Set(items.map(x=>x.addon))].map(x=>`<option>${esc(x)}</option>`).join('')}</select>
          <label class="sf-checkbox"><input type="checkbox" data-sf-only> С рецептом</label>`:''}
        <button class="sf-clear" data-sf-action="clear">Сбросить</button></div>
        <div id="sf-results"></div>`;
    }
    function results() {
      const search = normalize(filters.text);
      const choice = course==='catalog', saved = course==='saved';
      const match = list=> list.filter(t=>(!saved||marked.has(t.id))&&search.split(' ').every(s=>records.get(t.id).includes(s)));
      const articlesInView = choice?[]:match(search||saved?topics:courses[course]);
      const list = (choice||search||saved)?match(items).filter(t=>!choice||((!filters.addon||filters.addon===t.addon)&&(!filters.recipes||t.recipe))):[];
      const start = filters.offset>=list.length?0:filters.offset;
      const end = Math.min(start+pageSize,list.length);
      const navigation = `<div class="sf-pages">
        <button class="sf-fav" data-sf-action="prev" ${start?'':'disabled'}>${icon('prev',16)}Назад</button>
        <span>${start+1}–${end} из ${fmt(list.length)}</span>
        <button class="sf-fav" data-sf-action="next" ${end===list.length?'disabled':''}>Дальше ${icon('next',16)}</button></div>`;
      const found = articlesInView.length || list.length;
      const coursesHTML = articlesInView.length ? `<div class="sf-lessons">${articlesInView.map(row).join('')}</div>`:'';
      const directory = list.length?`<div class="sf-directory"><h2>${choice?'Каталог':'Предметы'} <small>${fmt(list.length)}</small></h2>
        ${choice?'<p>Это выборка предметов с русскими названиями из семи плагинов. Ищи по русскому или английскому названию либо по ID. В карточках без схемы указан путь к рецепту в игре.</p>':''}
        <div class="sf-items">${list.slice(start,end).map(product).join('')}</div>${list.length>pageSize?navigation:''}</div>`:'';
      const empty = `<div class="sf-box"><h3>${saved&&!search?'Здесь будут твои закладки':'Совпадений нет'}</h3>
        <p>${saved&&!search?'Открой урок или предмет и нажми «В закладки».':'Попробуй одно слово, например «олово», или сбрось фильтры. Полный каталог доступен в игровой книге.'}</p>
        ${link(path+(saved?'book':'jeg'),saved?'Открыть первый урок':'Поиск в книге')}</div>`;
      const title=search?'Материалы по запросу':({addons:'Плагины Irlyandia',energy:'Автоматизация',saved:'Сохранено'})[course]||sections[course];
      const intro = {begin:'Начни с книги и дойди до первого слитка бронзы. Отмечай пройденные уроки и возвращайся к следующему шагу.',
        energy:'Сначала подключи один потребитель, затем переходи к доставке и сортировке ресурсов.',
        addons:'Выбери задачу. Для каждого дополнения указана версия, с которой составлена инструкция.',
        saved:'Твои сохранённые статьи и предметы на этом устройстве.'};
      $('#sf-results').innerHTML=choice ? (found?directory:empty) :
        `<div class="sf-split"><section>
          <h2>${title} <small>${articlesInView.length+list.length}</small></h2>
          ${search?'':`<p class="sf-explain">${intro[course]}</p>`}${found?coursesHTML+directory:empty}
          </section><aside>${progress()}${starter}${refs}</aside></div>`;
    }

    const cell = id=>{
      if(!id)return '<span class="sf-cell blank"></span>';
      const name=esc(label(id));
      const body=`${stamp(id,46)}<span>${name}</span>`;
      return byID.has(id)?`<a class="sf-cell" href="${route(id)}" title="${name}">${body}</a>`:
        `<span class="sf-cell" title="${name}">${body}</span>`;
    };
    const diagram = id=>{
      const [grid,caption]=layout[id];
      return `<section class="sf-box"><h3>${id==='pan'?'Рецепт лотка':'Постройка в мире'}</h3>
        <div class="sf-grid">${grid.map(cell).join('')}</div>
        <p>${caption}</p></section>`;
    };
    const calculator=`<section class="sf-box sf-calculator"><h3>Расчёт бронзы</h3>
      <label>Сколько нужно слитков
        <input type="number" value="4" min="1" max="4096" step="1" inputmode="numeric" id="sf-quantity"></label>
      <output for="sf-quantity" id="sf-total"></output></section>`;
    function calculate() {
      const n = $('#sf-quantity').valueAsNumber;
      $('#sf-total').innerHTML = !Number.isInteger(n)||n<1||n>4096 ? 'Введи целое число от 1 до 4096.' :
        `<span>${itemLink('COPPER_DUST')} <b>${fmt(2*n)} шт.</b></span><span>${itemLink('TIN_DUST')} <b>${fmt(n)} шт.</b></span>
          <p>Из ${fmt(n)} порций медной пыли сделай слитки. Оставшиеся ${fmt(n)} порций используй в сплаве.</p>`;
    }
    const detailHead = (title,eyebrow,back,raw) => crumb(back,raw) +
      `<div class="sf-detail">${portrait(current,100)}
        <div><small>${esc(eyebrow)}</small><h1>${esc(title)}</h1></div>${favorite(current.id)}</div>`;
    function read(t) {
      const set = courses[course];
      const pos=topics.indexOf(t), next=topics[pos+1],previous=topics[pos-1];
      const sidebar = [
        t.diagram&&diagram(t.diagram),t.calc&&calculator,
        t.xp&&`<section class="sf-box sf-xp"><h3>${t.xp} уровней опыта</h3><p>Стоимость исследования в сборке Irlyandia. Списывается при изучении, один раз. Перед подтверждением сверь сумму в игровой книге.</p></section>`,
        `<section class="sf-box"><h3>В игре</h3>${(t.commands||['/sf guide']).map(copy).join('')}
          ${(t.links||[]).map(([id,title])=>link(id.startsWith('#')?id:route(id),title)).join('')}</section>`,
        `<section class="sf-box sf-kit"><h3>${t.id==='tinker'?'Литьё в SlimeTinker':'Предметы урока'}</h3>
          ${lessonItems[t.id].map(itemLink).join('')}</section>`,
        `<div class="sf-box sf-references"><h3>Первоисточники</h3>${t.sources.map(s=>`<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.label)} ${icon('arrow',15)}</a>`).join('')}</div>`
      ].filter(Boolean).join('');
      return detailHead(t.title,[t.addon,t.version,'Урок '+(set.indexOf(t)+1)+' из '+set.length].filter(Boolean).join(' · '),path+course,'Slimefun · '+sections[course])+
      `<p class="lead">${esc(t.summary)}</p>
      <div class="sf-split sf-reading"><article class="sf-lesson">
        <h2>Порядок действий</h2>${steps(t.steps)}
        <section class="sf-box"><h3>Пример</h3><p>${esc(t.example)}</p></section>
        <section class="sf-box sf-issue"><h3>Если не получается</h3><p>${esc(t.problem)}</p></section>
        <button class="btn primary" data-sf-action="done" aria-pressed="${done.has(t.id)}">${icon('check')}<span>${done.has(t.id)?'Изучено · снять отметку':'Отметить как изученное'}</span></button>
        </article><aside>${sidebar}</aside></div>
        <div class="article-end">
          <a class="text-link" href="${previous?route(previous.id):path+'begin'}">${icon('back',17)}${previous?'Назад':'Все темы'}</a>
          ${next?link(route(next.id),next.title):link(path+'saved','Мои закладки')}
        </div>`;
    }
    function entry(t) {
      const machine=byID.get(t.station);
      const lesson=lessons[t.id]||lessons[t.station]||courses.addons.find(a=>a.addon===t.addon&&lessonItems[a.id]?.includes(t.id))?.id;
      const used = items.filter(c=>c.recipe?.includes(t.id));
      const here = items.filter(c=>c.station===t.id);
      const suit = armor(t.id);
      const pieces = suit?items.filter(c=>c!==t&&armor(c.id)===suit):[];
      const ids=t.recipe?.filter(Boolean)||[];
      const sums=new Map();
      for(const id of ids)sums.set(id,(sums.get(id)||0)+1);
      const stack=[...sums].map(([id,n])=>`<li>${itemLink(id)}<b>× ${n}</b></li>`).join('');
      const random=['GOLD_PAN','ORE_WASHER'].includes(t.station);
      const grid=shaped.has(t.station)?`<div class="sf-grid">${t.recipe.map(cell).join('')}</div>`:'';
      const related = (list,title)=>list.length?`<section class="sf-related"><h2>${title} <small>${list.length}</small></h2>
        <div class="sf-items">${list.map(product).join('')}</div></section>`:'';
      return detailHead(t.title,t.addon+' · '+t.en,path+'catalog','Slimefun · Каталог')+
        `<div class="sf-split sf-reading"><section>
          ${machine?`<h2>${grid?'Схема крафта':'Способ получения'}</h2>
            <div class="sf-box sf-craft">
              ${itemLink(machine.id)}
              ${grid}
              ${random?'<p class="sf-chance">Это один из возможных результатов. Получение предмета за одну попытку не гарантировано.</p>':''}
              <h3>${grid?'Что собрать':'Что потребуется'}</h3><ul>${stack}</ul>
              <p>${grid?'Повтори расположение по ячейкам. ':'Список показывает состав. '}Число предметов на выходе сверь в книге сервера.</p>
            </div>`:`<h2>Где найти в игре</h2>
              <div class="sf-box"><p>${lessons[t.id]?'Для этого устройства есть отдельный урок. ':'Для этой позиции схема на сайт пока не перенесена. '}Открой /sf guide и найди «${esc(t.title)}» через поиск. Сверь название дополнения и тип станка в книге.</p>
              ${link(route('jeg'),'Как пользоваться поиском')}</div>`}
        </section><aside><section class="sf-box"><h3>Поиск в книге</h3>
            <p>Название предмета</p>${copy(t.title)}<p>Идентификатор Slimefun</p>${copy(t.id)}
            ${lesson?link(route(lesson),articles.get(lesson).title):''}
            ${t.recipe?'<a class="ac-link" href="https://github.com/wickidcow/Slimefun-Legacy/blob/v4.1.60/src/main/java/io/github/thebusybiscuit/slimefun4/implementation/setup/SlimefunItemSetup.java" target="_blank" rel="noopener noreferrer">Источник · Legacy 4.1.60 ↗</a>':''}
          </section></aside>
        </div>${related(pieces,'Другие части комплекта')}${related(used,'Где используется')}${related(here,'Что можно получить')}`;
    }

    root.innerHTML = overview ? header()+controls() : article?read(article):entry(item);
    document.title=(current?.title||'Мастерская Slimefun')+' — Irlyandia';
    if(overview){
      if(filters.from!==course) {
        filters.from=course;filters.text='';filters.offset=0;filters.addon='';filters.recipes=false;
      }
      $('.sf-query input').value=filters.text;
      if($('[data-sf-filter]')){
        $('[data-sf-filter]').value=filters.addon;
        $('[data-sf-only]').checked=filters.recipes;
      }
      results();
    }
    if($('#sf-quantity'))calculate();
    root.oninput=e=>{
      if(e.target.id==='sf-quantity') return calculate();
      if(!e.target.closest('.sf-query'))return;
      filters.text=$('.sf-query input').value;
      filters.addon=$('[data-sf-filter]')?.value||'';
      filters.recipes=$('[data-sf-only]')?.checked||false;
      filters.offset=0;
      results();
    };
    root.onclick=e=>{
      const b=e.target.closest('button');
      if(!b)return;
      const {sfAction:action,sfSave:save}=b.dataset;
      if(!action&&!save)return;
      if(save||action==='done'){
        const set=save?marked:done;
        const id=current.id;
        if(set.has(id))set.delete(id);else set.add(id);
        b.setAttribute('aria-pressed',String(set.has(id)));
        b.querySelector('span').textContent=save?(set.has(id)?'В закладках':'В закладки'):(set.has(id)?'Изучено · снять отметку':'Отметить как изученное');
        try {localStorage.setItem(key,JSON.stringify({done:[...done],marked:[...marked]}));}
        catch {
          if(!$('.sf-storage')) b.insertAdjacentHTML('afterend','<small class="sf-storage">Отметки доступны до закрытия страницы.</small>');
        }
        return;
      }
      if(action==='clear'){
        $('.sf-query input').value='';
        if($('[data-sf-filter]'))$('[data-sf-filter]').value='';
        if($('[data-sf-only]'))$('[data-sf-only]').checked=false;
        $('.sf-query input').dispatchEvent(new Event('input',{bubbles:true}));
        $('.sf-query input').focus();
      } else {
        filters.offset=Math.max(0,filters.offset+(action==='next'?pageSize:-pageSize));
        results();
        $('.sf-directory').scrollIntoView();
        $('.sf-entry-item')?.focus({preventScroll:true});
      }
    };
  };
})();
