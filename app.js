(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const { guides, news: initialNews, rules, discordInvite } = window.IRLY_CONTENT;
  const news = [...(window.IRLY_UPDATES || []),...initialNews].sort((a,b)=>b.date.localeCompare(a.date));
  const config = window.IRLY_CONFIG;
  const app = $('#main');
  const dialog = $('#viewer');
  const escape = value => String(value).replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const date = value => new Date(value).toLocaleDateString('ru-RU', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Moscow'
  }).replace(' г.', '');
  const icons = {
    profile: 'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2z',
    gem: 'M2 9l5-6h10l5 6-10 12zM2 9h20M12 3 8 9l4 12 4-12z',
    right: 'M5 12h14m-6-6 6 6-6 6',
    back: 'M19 12H5m6-6-6 6 6 6',
    arrow: 'M5 19 19 5M6 5h13v13',
    prev: 'm15 6-6 6 6 6',
    next: 'm9 6 6 6-6 6',
    down: 'm6 9 6 6 6-6',
    menu: 'M3 5h18M3 12h18M3 19h18',
    close: 'M5 5l14 14M19 5 5 19',
    help: 'M3 14v-3a9 9 0 0 1 18 0v5a2 2 0 0 1-2 2h-2v-8h4M3 10h4v8H5a2 2 0 0 1-2-2v-6m16 8v1a2 2 0 0 1-2 2h-5',
    play: 'M6 4.5q0-2 2-1l12 7.3q1.6 1.2 0 2.4L8 20.5q-2 1-2-1z',
    map: 'M2 5l6-3 8 3 6-3v17l-6 3-8-3-6 3zM8 2v17M16 5v17',
    home: 'm2 11 10-9 10 9m-17-2v12h5v-7h4v7h5V9',
    gear: 'm10 2h4l.5 2.8 2.3 1.3 2.6-.9 2 3.5-2 1.9v2.8l2 1.9-2 3.5-2.6-.9-2.3 1.3L14 22h-4l-.5-2.8-2.3-1.3-2.6.9-2-3.5 2-1.9v-2.8l-2-1.9 2-3.5 2.6.9 2.3-1.3zM15 12a3 3 0 1 0-6 0 3 3 0 0 0 6 0',
    compass: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0m-5-5-3 7-7 3 3-7z',
    coin: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 6l4 6-4 6-4-6z',
    city: 'M2 21h20M4 21V8h7v13m0-16V3h8v18M7 12h1m-1 4h1m7-9h1m-1 4h1m-1 4h1',
    shop: 'M5 3h14l3 6H2zM4 9v12h16V9M9 21v-7h6v7',
    book: 'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15',
    search: 'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0m-2 6 6 6',
    copy: 'M9 9h12v12H9zm6-4V3H3v12h2',
    clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 6v6l4 2',
    server: 'M3 3h18v7H3zM3 14h18v7H3zM7 6.5h1M7 17.5h1',
    users: 'M14 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M2 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2m-1-18a4 4 0 0 1 0 8m2 3q3 1 3 5v2',
    expand: 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
    list: 'M4 4h16v16H4zm4 5h8m-8 4h8m-8 4h4',
    check: 'm4 12 5 5L20 6',
  };
  function icon(id, size = 20) {
    return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${id === 'play' ? 'currentColor':'none'}" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[id]}"/></svg>`;
  }
  function discordLink(label = 'Discord', withIcon = false) {
    if (typeof discordInvite !== 'string' ||
        !/^https:\/\/(?:discord\.gg\/|discord\.com\/invite\/)[a-zA-Z0-9_-]{2,64}\/?$/.test(discordInvite)) return '';
    return `<a class="discord-link" href="${escape(discordInvite)}" target="_blank" rel="noopener noreferrer"
      aria-label="${escape(label)} (в новой вкладке)">${withIcon ? icon('users', 20) : ''}${escape(label)}${icon('arrow', 15)}</a>`;
  }

  const nav = { '': 'Главная', guides: 'Путеводитель', map: 'Карта сада', news: 'Новости', gallery: 'Галерея', players: 'Игроки', rules: 'Правила', donate: 'Донат' };
  const names = { ...nav, start: 'Как начать играть', support: 'Обратная связь', appeal: 'Обжалование наказания', account: 'Личный кабинет' };
  const gameAddress = config.address ? escape(config.address) : '';
  const addressButton = (label = '') => gameAddress ? `<button type="button" class="address-link"
    data-copy="${gameAddress}" aria-label="Скопировать адрес сервера ${gameAddress}" title="Скопировать адрес сервера">
    ${label ? `<span>${label}</span>` : ''}<code>${gameAddress}</code>${icon('copy',16)}</button>` : '';
  const brand = `<div class="brand-block"><a href="#/" class="brand"><img width="44" height="44" src="assets/portal.svg" alt="">Irlyandia</a>${addressButton()}</div>`;
  $('#header').innerHTML = `<div class="wrap top">${brand}
    <nav id="nav" aria-label="Основное меню">${Object.entries(nav).map(([id, title]) =>
      `<a data-page="${id}" href="#/${id}">${id==='donate'?icon('gem',18):''}${title}</a>`).join('')}${discordLink()}</nav>
    <div class="top-tools"><a class="support-link" title="Поддержка" aria-label="Поддержка" href="#/support" data-page="support">${icon('help',20)}</a>
    <a class="account-link" title="Личный кабинет" aria-label="Личный кабинет" href="#/account" data-page="account">${icon('profile',19)} Кабинет</a></div>
    <button id="burger" aria-controls="nav" aria-label="Меню" aria-expanded="false">${icon('menu',24)}</button>
  </div>`;
  $('#footer').innerHTML = `<div class="wrap">
    <div class="bottom">${brand}<div class="bottom-links">
      <a href="#/start">Как войти</a><a href="#/rules">Правила</a><a href="#/players">Игроки</a><a href="#/account">Личный кабинет</a><a href="#/donate">Донат</a>
      <a href="#/support">Обратная связь</a><a href="#/appeal">Обжалование</a>${discordLink()}
    </div></div>
    <div class="fineprint"><p>Irlyandia — неофициальный сервер Minecraft. Проект не связан с Mojang или Microsoft и не одобрен ими.</p>
    <span>${config.preview ? 'Демоверсия сайта' : config.service ? 'Irlyandia' : 'Локальный просмотр'}</span></div></div>`;

  const menu = open => {
    $('#nav').classList.toggle('is-open',open);
    $('#burger').setAttribute('aria-expanded',String(open));
    $('#burger').innerHTML = icon(open ? 'close' : 'menu',24);
    if (open) $('#nav a').focus({ preventScroll:true });
  };
  document.addEventListener('click', event => {
    if (event.target.closest('#burger')) menu(!$('#nav').classList.contains('is-open'));
    else if ($('#nav').classList.contains('is-open')) menu(false);
    if (event.target.closest('.skip')) {
      event.preventDefault();
      app.focus();
    }
  });
  const panels = [
    ['irly','Город у водопадов'],
    ['portal','Лесной портал'],
    ['lab','Мастерская с кристаллами']
  ];
  const photos = [
    ['dawn','Рассвет над садом'],
    ['terrace','Ступени в утреннем свете'],
    ['end-gate','Аметистовая арка'],
    ['canopy','Древо с высоты'],
    ['blooms','Цветущая терраса'],
    ['trading','Восточный рынок'],
    ['great-hall','Под сводами Древа'],
    ['compass','Компас на площади'],
    ['pond','Лунная заводь'],
    ['geode','Зеркало недр'],
    ['twilight','Фонари у лестницы'],
    ['last-light','Последние лучи']
  ];
  function hero() {
    return `<section class="hero" aria-label="Знакомство с Irlyandia">
      <div class="landscape irly" role="img" aria-label="Иллюстрация. ${panels[0][1]}"></div>
      <div class="wrap hero-inner">
        <div class="hero-info">
          <div class="edition"><img src="assets/block.svg" width="24" height="26" alt="">Minecraft Java Edition <span>26.2</span>${config.preview ? '<span>Демо</span>' : ''}</div>
          <h1><img src="assets/wordmark.svg" alt="Irlyandia" width="640" height="116"></h1>
          <p>Сервер выживания с городами, квестами и&nbsp;технологиями Slimefun.</p>
          <div class="buttons">
            <a class="btn primary" href="#/start">${icon('play',19)}Начать играть</a>
            <a class="btn secondary" href="#/map">${icon('map',21)}Карта сада</a>
          </div>
          ${discordLink('Найти компанию в Discord', true)}
          ${addressButton()}
        </div>
        <div class="slides" role="group" aria-label="Сменить иллюстрацию">
          <button data-turn="-1" aria-label="Предыдущая иллюстрация">${icon('prev')}</button>
          <div class="dots">${panels.map(([,label],i)=>`<button data-scene="${i}" aria-label="${label}" aria-pressed="${i===0}"></button>`).join('')}</div>
          <button data-turn="1" aria-label="Следующая иллюстрация">${icon('next')}</button>
        </div>
      </div>
    </section>`;
  }
  function changeScene(i) {
    const [theme, label] = panels[(i + panels.length) % panels.length];
    const scene = $('.landscape');
    scene.className = 'landscape ' + theme;
    scene.setAttribute('aria-label','Иллюстрация. ' + label);
    $$('.dots button').forEach((el,k)=>el.setAttribute('aria-pressed',String(theme === panels[k][0])));
  }

  const featureArt = ['portal','town','lab'];
  const comfort = {id:'comfort',icon:'gear',title:'Моды и шейдеры',
    summary:'Как настроить плавную картинку, свет, воду и голосовой чат в Minecraft Java 26.2.',
    steps:['Minecraft без лишних хлопот Fabric API Sodium Iris Complementary Reimagined Plasmo Voice FPS настройки шейдеры шейдеров микрофон графика лаунчер'],commands:[]};
  const books = window.IRLY_HANDBOOK?.guides || [];
  const catalogGuides = [comfort,...books,...guides.filter(g=>g.id!=='decor'||!books.length)];
  const guideURL = g => g.id==='comfort' ? '#/comfort' : g.id==='tech' ? '#/slimefun' : '#/guides/'+g.id;
  const featured = g => `<a class="feature" href="${guideURL(g)}">
    <div class="feature-art ${featureArt[guides.indexOf(g)]}"></div>
    <span class="feature-icon">${icon(g.icon,23)}</span>
    <div class="feature-foot"><h3>${escape(g.title)}</h3>${icon('arrow',21)}</div>
  </a>`;
  const sectionHead = (title,href,action,art) => `<div class="section-head">
    <h2>${art}${title}</h2><a href="#/${href}">${action} ${icon('right')}</a>
  </div>`;
  const postArt = {garden:'dawn',portal:'end-gate',market:'trading',cave:'pond'};
  const cover = n => /^\.\/assets\/(?:news-|gallery\/)[a-z0-9-]+\.(?:png|webp|jpg)$/.test(n.imageSrc) ?
    n.imageSrc : 'assets/gallery/'+(postArt[n.image] || 'canopy')+'.png';
  const story = n => `<a class="story" href="#/news/${n.id}">
    <img class="news-pic" src="${cover(n)}" alt="" loading="lazy">
    <div class="story-copy"><div class="meta">${escape(n.category)}<time datetime="${n.date}">${date(n.date)}</time></div>
    <h3>${escape(n.title)}</h3><p>${escape(n.summary)}</p></div>${icon('next')}</a>`;
  function home() {
    return hero() + `<div class="wrap home">
      <section>${sectionHead('Путеводитель','guides','Все гайды','<img width="34" height="32" src="assets/book.svg" alt="">')}
        <div class="features">${guides.slice(0,3).map(featured).join('')}</div>
      </section>
      ${statusBlock({showReset:false})}
      <section>${sectionHead('Новости','news','Все новости',icon('list',28))}
        <div class="stories">${news.slice(0,3).map(story).join('')}</div>
      </section>
    </div>`;
  }

  function statusBlock({showReset=true}={}) {
    const rulesLink = `<a href="#/rules">${icon('list',24)}<div><span>Правила игры</span><strong>Что важно знать</strong></div>${icon('next',18)}</a>`;
    if (config.preview) return `<section class="status-block" aria-label="Знакомство с проектом">
      ${addressButton('Адрес сервера')}
      <a href="#/slimefun">${icon('book',24)}<div><span>Справочник Slimefun</span><strong>С чего начать</strong></div>${icon('next',18)}</a>
      <a href="#/gallery">${icon('expand',24)}<div><span>Галерея</span><strong>12 видов сада</strong></div>${icon('next',18)}</a>
      ${showReset ? `<a href="#/rules/worlds">${icon('clock',24)}<div><span>Миры и вайпы</span><strong>Как сохранить вещи</strong></div>${icon('next',18)}</a>` : rulesLink}
    </section>`;
    return `<section class="status-block" aria-label="Информация о сервере">
      ${addressButton('Адрес сервера')}
      <div>${icon('server',24)}<div><span>Статус сервера</span><strong id="status">Нет данных</strong></div></div>
      <div>${icon('users',24)}<div><span>Игроков онлайн</span><strong id="players">Нет данных</strong></div></div>
      ${showReset ? `<a href="#/rules/worlds">${icon('clock',24)}<div><span id="reset-label">Первый вайп Ада и Энда</span>
        <strong id="reset">Дата не объявлена</strong></div>${icon('next',18)}</a>` : rulesLink}
    </section>`;
  }
  function updateTimer() {
    // All resets in the calendar are at 06:00 Moscow (UTC+3). Never infer a first date.
    if (!/^\d{4}-(0[1-9]|1[012])-01$/.test(config.firstReset)) return;
    const now = Date.now();
    const msk = new Date(now + 3 * 3600000);
    const first = Date.parse(config.firstReset+'T06:00:00+03:00');
    let target = Date.UTC(msk.getUTCFullYear(),msk.getUTCMonth(),1,3);
    if (target <= now) target = Date.UTC(msk.getUTCFullYear(),msk.getUTCMonth()+1,1,3);
    target = Math.max(first,target);
    const sec = Math.ceil((target - now) / 1000);
    const clock = [Math.floor(sec/3600)%24,Math.floor(sec/60)%60,sec%60].map(n=>String(n).padStart(2,'0')).join(':');
    $('#reset-label').textContent = 'Вайп Ада и Энда · ' + date(target).replace(/ \d{4}$/,'') + ', 06:00 МСК';
    $('#reset').textContent = Math.floor(sec/86400) + ' д. ' + clock;
  }
  function watchStatus() {
    const showTimer = config.firstReset && $('#reset');
    if (showTimer) updateTimer();
    const timer = showTimer ? setInterval(updateTimer,1000) : null;
    const controller = new AbortController();
    const renderStatus = async () => {
      let status = 'Нет данных', players = 'Нет данных';
      try {
        const response = await fetch(config.service ? './api/status' : './assets/status.json',
          {cache:'no-store',mode:'same-origin',redirect:'error',signal:controller.signal});
        if (!response.ok) throw Error();
        const data = await response.json();
        const age = config.service ? data.ageMs : Date.now() - Date.parse(data.updatedAt);
        if (age >= 0 && age < 90000 && typeof data.online === 'boolean') {
          status = data.online ? 'Работает' : 'Остановлен';
          if (data.online && Number.isSafeInteger(data.players) && data.players >= 0)
            players = Number.isSafeInteger(data.max) && data.max > 0 ? data.players+' / '+data.max : data.players;
        }
      } catch { /* Missing or invalid local data must never imply zero players. */ }
      if (!controller.signal.aborted) {
        $('#status').textContent = status;
        $('#players').textContent = players;
      }
    };
    let poll;
    if (!config.preview && ((config.service && location.protocol === 'https:') ||
        (config.readLocalStatus && location.protocol === 'http:' && location.hostname === '127.0.0.1'))) {
      renderStatus();
      poll = setInterval(renderStatus,30000);
    }
    return () => { controller.abort(); clearInterval(timer); clearInterval(poll); };
  }

  const crumb = (parent = '',title = nav[parent]) => `<a class="crumb" href="#/${parent}">${icon('back',17)}${title}</a>`;
  const heading = (title, description = '', parent = '') => `${crumb(parent)}<h1>${escape(title)}</h1>${description ? `<p class="lead">${escape(description)}</p>`:''}`;
  const paragraphs = strings => strings.map(s => `<p>${escape(s)}</p>`).join('');
  const copy = text => `<button class="copy" data-copy="${escape(text)}" aria-label="Скопировать ${escape(text)}"><code>${escape(text)}</code>${icon('copy',17)}</button>`;
  const steps = texts => `<ol class="steps">${texts.map(text=>`<li>${escape(text)}</li>`).join('')}</ol>`;
  function startPage() {
    return `${heading('Как начать играть','Для входа подойдёт любая копия Minecraft Java Edition 26.2. Лицензия не обязательна.')}
      <div class="start-grid">
        <section>
          <h2>Подключение</h2>
          ${steps([
            'Запусти игру версии 26.2. Сборка модов и отдельный лаунчер не нужны. Совместимость с другими версиями пока проверяем.',
            'Открой «Сетевая игра» → «Добавить сервер». В поле «Название» напиши Irlyandia.',
            'Нажми на адрес на этой странице, вставь его в поле «Адрес сервера» и нажми «Готово». Выбери Irlyandia в списке и нажми «Подключиться».',
            'При первом входе следуй подсказкам в игре. Придумай отдельный пароль и никому его не сообщай. Разреши загрузку ресурспака для мебели и значков.'
          ])}
        </section>
        <aside class="notice">
          <div class="cover portal"></div>
          <div><h2>Адрес сервера</h2>
            ${addressButton()}
            <a class="text-link" href="#/news">Новости проекта ${icon('right',18)}</a>
          </div>
        </aside>
      </div>
      <div class="buttons"><a class="btn primary" href="#/guides/garden">${icon('compass')}Первые шаги в саду</a><a class="btn secondary" href="#/rules">Правила игры</a><a class="btn secondary" href="#/comfort">${icon('gear')}Моды и шейдеры</a></div>
      ${statusBlock()}`;
  }

  function guideList() {
    return `${heading('Путеводитель','Ищи по теме, названию плагина или команде. Нажми на команду в гайде, чтобы скопировать её в игру.')}
      <a href="#/slimefun" class="sf-entry"><span>Справочник Slimefun</span>
        <strong>От первого верстака до автоматизации</strong>
        <span>Схемы станков, рецепты и все 9 дополнений ${icon('right')}</span></a>
      <label class="search">${icon('search',22)}<input type="search" autocomplete="off" placeholder="Например, приват или /shop" aria-label="Поиск по гайдам"></label>
      <div class="catalog">${catalogGuides.map(g=>g.cover || g===comfort ? `<a class="guide book-card" data-guide="${g.id}" href="${guideURL(g)}">
        <img src="${g.cover || 'assets/comfort.png'}" loading="lazy" alt="">
        <div><h2>${escape(g.title)}</h2><p>${escape(g.summary)}</p></div>
        <span>Читать гайд ${icon('right',17)}</span></a>` : `<a class="guide" data-guide="${g.id}" href="${guideURL(g)}">
        <span class="mark">${icon(g.icon,25)}</span><div><h2>${escape(g.title)}</h2><p>${escape(g.summary)}</p></div>${icon('next')}</a>`).join('')}
      </div><div class="no-results" role="status" hidden>Подходящих гайдов пока нет. Попробуй другое слово. <button class="text-link" id="clear-search">Сбросить поиск</button></div>`;
  }
  let query = '';
  function filterGuides() {
    const normalize = s => s.toLowerCase().replaceAll('ё','е');
    const words = normalize(query.trim()).split(/\s+/);
    $$('[data-guide]').forEach((el,i) => {
      const item = catalogGuides[i];
      const body = normalize([item.title,item.summary,item.keywords,...(item.steps||[]),
        ...(item.commands||[]).flatMap(c=>[c.cmd,c.note]),
        ...(item.sections||[]).flatMap(s=>[s.title,...s.paragraphs,...(s.steps||[]),s.tip]),
        ...(item.faq||[]).flatMap(f=>[f.q,f.a])].join(' ').replaceAll('`',''));
      el.hidden = words.some(word=>!body.includes(word));
    });
    $('.no-results').hidden = !!$('.guide:not([hidden])');
  }
  function guideDetail(g) {
    const picture = {garden:'portal',home:'town',tech:'lab',town:'town',coins:'town',shop:'town',decor:'lab',help:'irly'}[g.id];
    const next = guides[(guides.indexOf(g)+1)%guides.length];
    return `${heading(g.title,g.summary,'guides')}
      <div class="guide-body"><div>
        <div class="cover ${picture}"></div>${steps(g.steps)}
        ${g.id==='garden' ? '<a href="#/map" class="btn secondary">Открыть карту сада</a>' : ''}
        ${g.id==='coins' ? '<a href="#/guides/jobs" class="btn secondary">Профессии и расчёт зарплаты</a>' : ''}
        ${g.id==='shop' ? '<a href="#/guides/auction/3" class="btn secondary">Рассчитать минимум на аукционе</a>' : ''}
      </div><aside class="command-box"><h2>Команды</h2>
        ${g.commands.map(c=>`<div>${copy(c.cmd)}<p>${escape(c.note)}</p></div>`).join('')}</aside></div>
      <div class="article-end"><a class="text-link" href="#/guides">${icon('back')}Все гайды</a>
      <a class="text-link" href="${guideURL(next)}">${escape(next.title)}${icon('right')}</a></div>`;
  }
  const ruleKeys = ['login','pvp','property','worlds','chat','conduct','complaints','appeals'];
  function ruleList(open) {
    return `${heading('Правила сервера','Редакция к открытию Irlyandia. Перед первым входом загляни в разделы о PvP, защите построек и вайпах.')}
      ${addressButton('Адрес сервера')}
      <div class="rules">${rules.map((r,i)=>`<details id="rule-${ruleKeys[i]}" ${open===ruleKeys[i]?'open':''}>
        <summary><span>0${i+1}</span>${escape(r.title)}${icon('down')}</summary>
        <div>${paragraphs(r.paragraphs)}
        ${i===2?'<a class="text-link" href="#/guides/home">Как создать приват</a>':''}
        ${i===7?'<a class="text-link" href="#/appeal">Подготовить обжалование</a>':''}</div>
      </details>`).join('')}</div>
      <a class="btn secondary" href="#/support">${icon('help')}Задать вопрос</a>`;
  }
  function newsPost(n) {
    return `<article class="article">${crumb('news')}<div class="meta">${escape(n.category)}<time datetime="${n.date}">${date(n.date)}</time></div>
      <h1>${escape(n.title)}</h1><p class="lead">${escape(n.summary)}</p>
      <img class="cover" src="${cover(n)}" alt="">${window.IrlyReader?.news(n,{escape,icon}) || paragraphs(n.paragraphs)}
      ${initialNews.includes(n) ? `
      <a class="text-link" href="#/${({garden:'map',portal:'rules/worlds',market:'guides/shop',cave:'support'})[n.image]}">
        ${({garden:'Карта сада',portal:'Правила вайпов',market:'Как найти товар',cave:'Обратная связь'})[n.image]} ${icon('right')}</a>` :
        '<a class="text-link" href="#/news">Все новости</a>'}
      </article>`;
  }

  function gallery() {
    return `${heading('Галерея','От рассвета над Древом до огней подземной заводи. Все 12 кадров сняты в 3D-модели сада с шейдерами WebGL. Нажми на кадр, чтобы рассмотреть детали.')}
      <div class="photo-grid">${photos.map(([id,title],i)=>`<button data-photo="${i}" aria-label="Открыть кадр «${title}»">
        <div class="thumb"><img loading="lazy" src="assets/gallery/${id}.png" alt="${title}"></div><span>${title} ${icon('expand',17)}</span></button>`).join('')}</div>
      <a class="btn secondary" href="#/map">${icon('map')}Найти места на карте</a>`;
  }
  let currentPhoto;
  function showPhoto(i) {
    currentPhoto = (i+photos.length)%photos.length;
    const [id,title] = photos[currentPhoto];
    if (!dialog.open) {
      dialog.innerHTML = `<div class="viewer-body">
        <div class="viewer-head"><h2 id="picture-name" aria-live="polite"></h2>
        <button data-close aria-label="Закрыть">${icon('close')}</button></div>
        <div class="photo-frame"><img class="full-photo" alt=""></div>
        <div class="viewer-controls"><button data-picture="-1" aria-label="Предыдущий кадр">${icon('prev')}</button>
        <span></span><button data-picture="1" aria-label="Следующий кадр">${icon('next')}</button>
        <button data-zoom aria-label="Исходный размер" title="Исходный размер" aria-pressed="false">${icon('expand',18)}</button></div></div>`;
      dialog.showModal();
    }
    $('#picture-name').textContent = title;
    zoomPhoto(false);
    $('.full-photo').alt = title;
    $('.full-photo').src = 'assets/gallery/'+id+'.png';
    $('.viewer-controls span').textContent = (currentPhoto+1) + ' / ' + photos.length;
  }
  function zoomPhoto(on) {
    $('.photo-frame').classList.toggle('zoom',on);
    $('[data-zoom]').setAttribute('aria-pressed',String(on));
    $('.photo-frame').scrollTo(0,0);
  }
  function formPage(appeal) {
    return `${heading(appeal ? names.appeal : names.support,appeal ?
       'Можно подготовить обращение даже во время блокировки. Вход в игру не нужен.' :
       'Расскажи о проблеме, предложи идею или задай вопрос команде Irlyandia.')}
       <div class="tabs"><a href="#/support" ${!appeal?'aria-current="page"':''}>Обратная связь</a>
       <a href="#/appeal" ${appeal?'aria-current="page"':''}>Обжалование</a></div>
       <div id="support-form"></div>`;
  }

  let toastTimer;
  async function copyText(button) {
    const text = button.dataset.copy;
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {
      const selection = getSelection();
      selection.selectAllChildren($('code',button) || button);
      try { ok = document.execCommand('copy'); } catch { /* selection remains available */ }
      if (ok) selection.removeAllRanges();
    }
    $('#toast').textContent = ok ? 'Скопировано' : 'Текст выделен. Скопируй его вручную.';
    $('#toast').classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(()=>$('#toast').classList.remove('visible'),2400);
  }
  document.addEventListener('keydown',e => {
    if (e.key==='Escape' && $('#nav').classList.contains('is-open')) {
      menu(false);
      $('#burger').focus();
    }
    if (!dialog.open) return;
    if (e.key==='ArrowRight') showPhoto(currentPhoto+1);
    if (e.key==='ArrowLeft') showPhoto(currentPhoto-1);
  });
  document.addEventListener('click',e => {
    if (e.target===dialog || e.target.closest('[data-close]')) dialog.close();
    if (e.target.closest('[data-zoom],.full-photo')) zoomPhoto(!$('.photo-frame').classList.contains('zoom'));
    const button = e.target.closest('button');
    if (!button) return;
    const data = button.dataset;
    if (data.scene!==undefined) changeScene(Number(data.scene));
    if (data.turn) changeScene(Number($('.dots [aria-pressed=true]').dataset.scene)+Number(data.turn));
    if (data.copy) copyText(button);
    if (data.photo!==undefined) showPhoto(Number(data.photo));
    if (data.picture) showPhoto(currentPhoto+Number(data.picture));
    if (button.id==='clear-search') {
      query = $('.search input').value = '';
      filterGuides();
      $('.search input').focus();
    }
  });

  let dispose;
  function route(event) {
    if (dispose) dispose();
    dispose = undefined;
    if (dialog.open) dialog.close();
    const [page, id, key] = location.hash.slice(1).replace(/^\/+/,'').split('/');
    const guide = guides.find(g => g.id===id);
    const book = page==='guides' && books.find(g => g.id===(id==='decor'?'furniture':id));
    const post = news.find(n => n.id===id);
    let title = names[page], body;
    switch(page) {
      case '': body = home(); break;
      case 'guides':
        if (book) {
          title = book.title;
          body = crumb('guides') + window.IrlyReader.article(book,{escape,icon});
          break;
        }
        if (id==='tech') {
          title = 'Slimefun';
          body = '<div id="sf-manual"></div>';
          break;
        }
        body = guide ? guideDetail(guide) : guideList();
        if (guide) title = guide.title;
        break;
      case 'news':
        body = post ? newsPost(post) : heading('Новости и обновления') + `<div class="stories">${news.map(story).join('')}</div>`;
        if (post) title = post.title;
        break;
      case 'gallery': body = gallery(); break;
      case 'start': body = startPage(); break;
      case 'comfort':
        title = 'Моды и шейдеры для Minecraft 26.2';
        body = crumb('guides') + '<article class="comfort" id="comfort"></article>';
        break;
      case 'slimefun':
        title = 'Slimefun';
        body = '<div id="sf-manual"></div>';
        break;
      case 'players':
        body = crumb(id?'players':'') + '<div id="module-root"></div>';
        break;
      case 'account': case 'donate':
        body = heading(names[page]) + '<div id="module-root"></div>';
        break;
      case 'map':
        body = heading('Карта сада','Выбирай ориентиры и приближай схему спавна. На ней показаны места в саду без позиций игроков.') +
          '<div id="garden-map"></div>';
        break;
      case 'rules': body = ruleList(id); break;
      case 'support': case 'appeal': body = formPage(page==='appeal'); break;
      default: title = 'Страница не найдена'; body = heading(title,'Вернись на главную или выбери раздел в меню.');
    }
    app.innerHTML = page ? `<div class="wrap page">${body}</div>` : body;
    document.title = page ? title + ' — Irlyandia' : 'Irlyandia — сервер выживания Minecraft Java';
    $$('[data-page]').forEach(link => {
      if (link.dataset.page === (page==='appeal'?'support':['slimefun','comfort'].includes(page)?'guides':page)) link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    });
    if ($('#garden-map')) dispose = window.mountGardenMap($('#garden-map'));
    if (page==='comfort') window.mountComfort($('#comfort'),icon);
    if ($('#sf-manual')) window.mountSlimefun($('#sf-manual'),id,key,{icon,copy,escape,steps});
    if (page==='players') dispose = window.mountPlayers($('#module-root'),id,key);
    if (page==='account') dispose = window.mountAccount($('#module-root'), id);
    if (page==='donate') dispose = window.mountDonate($('#module-root'), id, key);
    if ($('#support-form')) window.mountSupport($('#support-form'),page==='appeal',discordLink('Открыть Discord'));
    if ($('#status')) dispose = watchStatus();
    if ($('.catalog') && $('.search')) {
      const input = $('.search input');
      input.value = query;
      input.oninput = () => { query = input.value; filterGuides(); };
      filterGuides();
    }
    if (page!=='guides') query = '';
    if (event) app.focus({preventScroll:true});
    if (book) window.IrlyReader.mount(book);
    const selected = book && key && /^([1-9]|faq)$/.test(key) ? document.getElementById('chapter-'+key) : $('.rules details[open]');
    if (selected && book) selected.focus({preventScroll:true});
    if (selected) selected.scrollIntoView({block:'start'});
    else window.scrollTo(0,0);
  }
  window.addEventListener('hashchange',route);
  route();
})();
