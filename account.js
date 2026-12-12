/* Built by node tools/players/build.cjs. Demo data only. */
(() => {
  'use strict';

  const PLAYER = 'Iskra_Demo';
  const KEY = 'irlyandia.demo.account.v1';
  const defaults = { linked: false, hideBalance: false, hidePlaces: false, history: true };
  const state = { ...defaults };
  const events = [];
  let persistent = true;

  // Read only booleans. A local demo flag is never proof of a player's identity.
  function restore() {
    if (!persistent) return;
    try {
      const raw = localStorage.getItem(KEY);
      let saved;
      try { saved = JSON.parse(raw); } catch { saved = null; }
      for (const [k, fallback] of Object.entries(defaults)) {
        state[k] = typeof saved?.[k] === 'boolean' ? saved[k] : fallback;
      }
    } catch { persistent = false; }
  }
  function save() {
    if (!persistent) return;
    try { localStorage.setItem(KEY, JSON.stringify(state)); }
    catch { persistent = false; }
  }
  function record(message) {
    if (!state.history) return;
    const time = new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
    events.unshift({ message, time });
    if (events.length > 20) events.pop();
  }
  window.IRLY_DEMO_PLAYER = () => {
    restore();
    return state.linked ? PLAYER : '';
  };

  // Disposable simulator. No game command, user-supplied identity or browser storage.
  function createDemoAdapter() {
    let code = '', until = 0, attempts = 0, verified = false;
    function cancel() {
      code = '';
      until = 0;
      attempts = 0;
      verified = false;
    }
    function issue() {
      cancel();
      attempts = 3;
      code = String(100000 + crypto.getRandomValues(new Uint32Array(1))[0] % 900000);
      until = Date.now() + 120000;
      return code;
    }
    const seconds = () => Math.max(0, Math.ceil((until - Date.now()) / 1000));
    function verify(value) {
      if (!code || !seconds()) return 0;
      if (value !== code) {
        if (--attempts === 0) cancel();
        return attempts;
      }
      code = '';
      verified = true;
      return true;
    }
    function confirm() {
      const valid = verified && seconds() > 0;
      cancel();
      return valid;
    }
    return { issue, verify, confirm, seconds, cancel };
  }

  const tabs = [
    ['', 'Профиль'], ['activity', 'История'], ['settings', 'Настройки'], ['security', 'Безопасность'], ['link', 'Игровой сервер'],
  ];
  const settings = [
    ['hideBalance', 'Скрывать баланс', 'Вместо количества Coins в профиле будут точки.'],
    ['hidePlaces', 'Скрывать владения', 'Спрячь названия города, домов и личных приватов.'],
    ['history', 'История действий', 'До 20 последних событий в этой вкладке. Отключение очищает список.'],
  ];
  const action = (id, text, style = '') =>
    `<button type="button" class="ac-button ${style}" data-ac="${id}">${text}</button>`;
  const help = `<a class="ac-link" href="#/support">Обратиться в поддержку ↗</a>`;


  function profile() {
    const {portrait,cover,title}=window.playerPreview();
    return `<div class="ac-banner ps-cover ps-bg-${cover}">
      ${portrait}
      <div>
        <span class="ac-kicker">${state.linked ? 'Ник привязан локально' : 'Тестовый игрок'}</span>
        <h2><a href="#/players/Iskra_Demo">${PLAYER}</a></h2>
        <p class="ps-ac-title">${title}</p>
        <p>${state.linked ? 'Житель · Основной мир' : 'Ник пока не привязан'}</p>
      </div>
      ${state.linked ? '<a href="#/account/security" class="ac-button">Управлять привязкой</a>' :
        action('start', 'Привязать ник', 'ac-primary')}
    </div>`;
  }

  function overview() {
    const places = [['Город', 'Мшистый берег'], ['Дома', 'Мастерская, Маяк'], ['Личные приваты', 'Сад, Причал']];
    return `${profile()}
      ${state.linked ? `<div class="ac-stats">
        <div><p>Время в игре</p><strong>38 ч 24 мин</strong></div>
        <div><p>Баланс</p><strong>${state.hideBalance ? '••••' : '1 840'} Coins</strong></div>
        <div><p>Точки дома</p><strong>2</strong></div>
        <div><p>Личные приваты</p><strong>2</strong></div>
      </div>` : ''}
      <div class="ac-cols">
        <section class="ac-panel">
          ${state.linked ? `<h2>Мои места</h2>
            <dl class="ac-places">${places.map(([name, value]) => `<div><dt>${name}</dt>
              <dd>${state.hidePlaces ? 'Скрыто' : value}</dd></div>`).join('')}</dl>
            <a class="ac-link" href="#/account/settings">Настроить видимость →</a>` :
            `<h2>Как привязать ник</h2>
            <ol class="ac-steps">
              <li>Получи одноразовый код на две минуты.</li>
              <li>Введи его здесь в симуляторе игры за ${PLAYER}.</li>
              <li>Проверь ник и подтверди привязку.</li>
            </ol>
            <p>Откроются пример баланса Coins, время в игре, город, дома и приваты.</p>`}
        </section>
        <aside class="ac-panel">
          <h2>Быстрые ссылки</h2>
          <a class="ac-row" href="#/players/Iskra_Demo">Статистика и оформление <span>→</span></a>
          <a class="ac-row" href="#/players">Рейтинги игроков <span>→</span></a>
          <a class="ac-row" href="#/donate">Витрина <span>→</span></a>
          <a class="ac-row" href="#/guides">Игровой справочник <span>→</span></a>
          <a class="ac-row" href="#/support">Обратная связь <span>→</span></a>
          <a class="ac-row" href="#/appeal">Обжаловать наказание <span>→</span></a>
        </aside>
      </div>`;
  }

  function preferences() {
    return `<div class="ac-cols"><section class="ac-panel"><h2>Отображение профиля</h2>
      ${settings.map(([key, label, note]) => `<label class="ac-choice">
        <span><strong>${label}</strong><small>${note}</small></span>
        <input type="checkbox" role="switch" aria-label="${label}" name="${key}" ${state[key] ? 'checked' : ''}>
      </label>`).join('')}
      ${action('reset', 'Вернуть исходные настройки')}
    </section><aside class="ac-panel"><h2>Только для этого браузера</h2>
      <p>Настройки применяются сразу. Видимость меняется только здесь. Сведения на игровом сервере остаются прежними.</p>
      <a class="ac-link" href="#/account">Посмотреть профиль →</a></aside></div>`;
  }

  function security(unlinking) {
    return `<div class="ac-cols"><section class="ac-panel">
      <h2>${unlinking ? 'Отвязать ' + PLAYER + '?' : 'Привязка игрового ника'}</h2>
      ${unlinking ? `<p>Тестовая статистика скроется. Настройки останутся. Для повторной привязки понадобится новый код.</p>
        <div class="ac-actions">${action('keep', 'Оставить привязку') + action('detach', 'Да, отвязать', 'ac-danger')}</div>` :
        state.linked ? `<p>В этом браузере привязан тестовый игрок <b>${PLAYER}</b>.</p>
          ${action('unlink', 'Отвязать ник', 'ac-danger')}` :
          `<p>Привязанного игрока нет. Доступен только учебный профиль ${PLAYER}.</p>
          <a class="ac-button ac-primary" href="#/account">Перейти к профилю</a>`}
      </section>
      <aside class="ac-panel"><h2>Безопасность</h2>
        <p>Сайт не запрашивает игровой пароль. Не сообщай коды другим людям и не вводи их в чат.</p>
        <p>В браузере хранятся только настройки и отметка о тестовой привязке. Коды исчезают при выходе из раздела.</p>
        ${help}
      </aside></div>`;
  }

  function logView() {
    return `<section class="ac-panel"><h2>Действия в этой вкладке</h2>
      <p>${!state.history ? 'Запись истории отключена.' : events.length ?
        'Записи исчезнут при обновлении страницы. Время указано по часам устройства.' :
        'Пока нет действий. Здесь появятся этапы привязки и изменения настроек.'}</p>
      ${events.length ? `<ol class="ac-log">${events.map(({message, time}) =>
        `<li><time>${time}</time> ${message}</li>`).join('')}</ol>${action('clear', 'Очистить историю')}` : ''}
      <a class="ac-link" href="#/account/settings">Настроить историю →</a></section>`;
  }

  function challenge(code) {
    return `<div class="ac-cols">
      <section class="ac-panel">
        <span class="ac-kicker">Шаг 1 из 2</span><h2>Код для ${PLAYER}</h2>
        <output class="ac-code" data-ac-code>${code}</output>
        <p>Осталось <b data-ac-time>02:00</b>. При выходе из раздела код будет отменён.</p>
        ${action('cancel', 'Отменить привязку')}
      </section>
      <section class="ac-panel ac-simulator">
        <span class="ac-kicker">Симулятор игры</span><h2>Подтверждение в игре</h2>
        <p>Введи код из кабинета от лица ${PLAYER}. Настоящий сервер для этого не нужен.</p>
        <form class="ac-form" autocomplete="off" novalidate>
          <label>Одноразовый код
            <input name="gameCode" inputmode="numeric" placeholder="6 цифр" autocomplete="off" spellcheck="false"
              maxlength="6" required aria-describedby="ac-hint">
          </label>
          <p id="ac-hint" role="status">Доступно 3 попытки</p>
          <button class="ac-button ac-primary" data-ac="verify" type="submit">Подтвердить в игре</button>
        </form>
      </section></div>`;
  }

  function lastStep() {
    return `<section class="ac-panel">
      <span class="ac-kicker">Шаг 2 из 2 · Симулятор игры</span>
      <h2>Привязать ${PLAYER}?</h2>
      <p>Код принят и больше не действует. Проверь ник и подтверди привязку в этом браузере.</p>
      <p>До завершения проверки <b data-ac-time></b></p>
      <div class="ac-actions">${action('confirm', 'Подтвердить привязку', 'ac-primary') + action('cancel', 'Отменить')}</div>
    </section>`;
  }

  window.mountAccount = (container, subsection) => {
    restore();
    if (!state.history) events.length = 0;
    const adapter = createDemoAdapter();
    const page = tabs.some(([id]) => id === subsection) ? subsection : '';
    const find = selector => container.querySelector(selector);
    let timer;
    container.innerHTML = `<div class="ac-root">
      <nav class="ac-nav" aria-label="Разделы личного кабинета">
        ${tabs.map(([id,label]) => `<a href="#/account${id ? '/' + id : ''}" ${page === id ? 'aria-current="page"' : ''}>${label}</a>`).join('')}
      </nav>
      ${page==='link' ? '' : '<p class="ac-demo"><b>Учебный профиль</b> Здесь можно проверить кабинет на вымышленном игроке. <a class="ac-link" href="#/account/link">Привязка через сервер →</a></p>'}
      <p class="ac-warning" hidden>Хранилище браузера недоступно. После обновления страницы изменения исчезнут.</p>
      <p class="ac-message" role="status"></p><div class="ac-view"></div>
    </div>`;
    const root = find('.ac-root');
    const view = find('.ac-view');
    if (page === 'link') return window.mountServerLink(view);
    const message = find('.ac-message');

    function notice(text) {
      message.textContent = text;
      find('.ac-warning').hidden = persistent;
    }
    function render(text = '', unlinking = false) {
      notice(text);
      view.innerHTML = page === 'settings' ? preferences() : page === 'security' ?
        security(unlinking) : page === 'activity' ? logView() : overview();
    }
    function stop() {
      clearInterval(timer);
      adapter.cancel();
    }
    function end(text) {
      stop();
      record(text);
      render(text);
      find('[data-ac=start]')?.focus({ preventScroll: true });
    }
    function tick() {
      const remaining = adapter.seconds();
      if (!remaining) {
        end('Время истекло. Получи новый код.');
        return false;
      }
      find('[data-ac-time]').textContent = [Math.floor(remaining / 60), remaining % 60]
        .map(n => String(n).padStart(2, '0')).join(':');
      return true;
    }
    function onSubmit(event) {
      event.preventDefault();
      if (!tick()) return;
      const input = event.target.elements.gameCode;
      const code = input.value.trim();
      const valid = /^\d{6}$/.test(code);
      const result = valid ? adapter.verify(code) : null;
      input.value = '';
      if (result === 0) return end('Попытки закончились. Получи новый код.');
      if (result !== true) {
        find('#ac-hint').textContent = valid ? `Код неверный. Осталось попыток — ${result}.` : 'Введи ровно шесть цифр.';
        input.setAttribute('aria-invalid', 'true');
        input.focus();
        return;
      }
      view.innerHTML = lastStep();
      if (tick()) find('[data-ac=confirm]').focus();
    }
    function onClick(event) {
      const button = event.target.closest('[data-ac]');
      if (!button) return;
      switch (button.dataset.ac) {
        case 'start':
          notice('');
          view.innerHTML = challenge(adapter.issue());
          record('Получен тестовый код');
          timer = setInterval(tick, 500);
          find('[name=gameCode]').focus({ preventScroll: true });
          break;
        case 'cancel': end('Привязка отменена. Код недействителен.'); break;
        case 'confirm':
          if (!adapter.confirm()) return end('Время истекло. Получи новый код.');
          state.linked = true;
          save();
          end(`Тестовый ник ${PLAYER} привязан.`);
          break;
        case 'unlink':
          render('', true);
          find('[data-ac=keep]').focus();
          break;
        case 'keep':
          render();
          find('[data-ac=unlink]').focus();
          break;
        case 'detach':
          state.linked = false;
          save();
          end('Тестовый ник отвязан.');
          break;
        case 'reset':
          Object.assign(state, defaults, { linked: state.linked });
          save();
          record('Восстановлены исходные настройки');
          render('Настройки восстановлены.');
          break;
        case 'clear':
          events.length = 0;
          render('История очищена.');
          break;
      }
    }
    function onChange(event) {
      const field = event.target;
      const entry = settings.find(([key]) => key === field.name);
      if (!entry) return;
      state[field.name] = field.checked;
      if (!state.history) events.length = 0;
      else record(`«${entry[1]}» — ${field.checked ? 'включено' : 'выключено'}`);
      save();
      notice('Настройки применены.');
    }
    function sync(event) {
      if (!persistent || (event.key !== KEY && event.key !== null)) return;
      stop();
      restore();
      if (!state.history) events.length = 0;
      render('Состояние профиля изменилось в другой вкладке.');
    }
    root.addEventListener('click', onClick);
    root.addEventListener('change', onChange);
    root.addEventListener('submit', onSubmit);
    window.addEventListener('storage', sync);
    render();
    return () => {
      stop();
      root.removeEventListener('click', onClick);
      root.removeEventListener('change', onChange);
      root.removeEventListener('submit', onSubmit);
      window.removeEventListener('storage', sync);
      root.remove();
    };
  };
})();

(() => {
"use strict";

const statsMetrics=[
  ['active','Активное время','Путешествия','Время без отдыха и простоя, которое учитывают награды.','clock'],
  ['played','Время в игре','Путешествия','Всё время в игре, в том числе без движения.','clock'],
  ['distance','Пройдено пешком','Путешествия','Обычная ходьба. Бег, подкрадывание, плавание и поездки не учитываются.','steps'],
  ['research','Исследования Slimefun','Открытия','Число открытых исследований. Одно исследование может объединять несколько рецептов.','atom'],
  ['garden','Истории Сада','Открытия','Разные завершённые истории Сада. Повторное прохождение не увеличивает счётчик.','book',13],
  ['courses','Курсы Академии','Открытия','Завершённые курсы Академии.','book',5],
  ['finds','Находки Академии','Открытия','Собранные находки на территории Академии.','gem',10],
  ['pets','Питомцы','Открытия','Разные открытые виды из общей коллекции, включая бесплатного кота.','paw',40],
  ['mining','Горное дело','Навыки','Уровень горного дела в AuraSkills.','gem'],
  ['farming','Земледелие','Навыки','Уровень земледелия в AuraSkills.','leaf'],
  ['fighting','Бой','Навыки','Уровень боевого навыка в AuraSkills.','star'],
  ['blocks','Добыто блоков','Занятия','Суммарное число добытых блоков всех типов.','block'],
  ['fish','Поймано рыбы','Занятия','Удачные уловы рыбы по игровой статистике.','fish'],
  ['mobs','Побеждено мобов','Занятия','Побеждённые мобы. Сражения между игроками сюда не входят.','star']
].map(([id,label,group,help,icon,max])=>({id,label,group,help,icon,max}));
const periods={total:'Всё время',month:'30 дней',week:'7 дней'};
const demoRows=[
 ['Iskra_Demo','Инженер','Ловец комет','tide','crystal','fox',['lamp','ship','sf-grid'],
  [1938,2304,34512,46,8,4,7,5,21,15,12,7830,62,317],
  [1173,1430,18431,25,5,3,5,3,11,7,6,4352,42,183],
  [343,387,5104,12,1,1,2,1,4,3,1,1097,9,47]],
 ['MiraBloom','Садовница','Фея рассвета','crown','crown','axolotl',['tree','sf-muffin','lamp'],
  [5884,6821,78300,61,13,5,10,16,24,49,9,9325,109,245],
  [1678,1810,24601,15,3,1,1,3,3,12,1,1775,33,51],
  [309,347,4805,3,0,0,0,1,1,4,0,404,17,14]],
 ['OchreTrail','Путешественник','Ловец комет','tide','tide','fox',['ship','sf-pan','record'],
  [7624,8265,187096,94,12,4,9,9,41,20,26,20153,387,670],
  [1381,1590,47742,21,2,0,1,1,8,3,4,4192,98,148],
  [419,492,13367,5,1,0,0,0,2,1,1,1090,17,21]],
 ['VegaCraft','Изобретательница','Хранительница росы','aurora','crystal','owl',['sf-jet','sf-scan','record'],
  [6477,8001,67043,163,9,5,10,11,45,19,21,24396,76,967],
  [2249,2684,15310,47,3,1,2,5,15,4,6,7332,20,239],
  [635,782,4890,13,1,1,1,2,4,1,2,1681,6,66]],
 ['RustyTail','Коллекционер','Ловец комет','sun','tide','fox',['tree','sf-eye','lamp'],
  [4537,5092,77331,75,11,5,9,27,24,18,31,10791,194,1014],
  [892,1058,11557,10,1,1,2,6,4,1,4,1959,26,164],
  [248,279,3112,1,0,0,1,1,1,0,1,313,8,42]],
 ['RiverMint','Рыбак','Хранительница росы','tide','crystal','jelly',['ship','sf-pan','sf-pack'],
  [4070,4698,35924,33,7,3,6,8,16,24,16,5381,974,306],
  [2750,3061,22820,16,4,2,3,5,10,12,9,3657,539,197],
  [770,831,5793,6,1,0,1,2,3,3,2,976,134,41]],
 ['LumiTea','Архитектор','Фея рассвета','crown','crown','axolotl',['tree','lamp','sf-muffin'],
  [5171,6490,94086,80,13,5,10,15,43,32,14,31674,129,296],
  [1925,2276,30154,32,2,1,3,5,9,6,2,10407,47,93],
  [387,449,7290,8,0,0,0,1,2,0,1,2668,12,23]],
 ['FernStep','Фермер','Хранительница росы','tide','tide','fox',['lamp','tree','sf-cargo'],
  [2624,2938,31538,34,8,4,6,7,16,36,13,8079,201,245],
  [2070,2370,24846,18,7,3,4,5,12,26,8,5638,123,136],
  [501,594,8073,1,1,0,1,1,2,5,2,1107,29,25]],
 ['Starberry','Исследовательница','Ловец комет','moon','crystal','owl',['sf-eye','record','sf-scan'],
  [3692,4123,57145,110,13,5,10,6,33,22,44,15611,80,1682],
  [1500,1723,23041,51,4,2,2,2,10,9,18,5933,38,690],
  [461,490,7191,21,1,1,1,0,3,3,6,2260,9,214]],
 ['AmberVale','Шахтёр','Фея рассвета','sun','sun','jelly',['sf-grid','sf-pan','ship'],
  [8196,9084,81226,121,11,5,8,19,58,16,38,38689,72,1035],
  [2015,2134,19226,28,2,0,2,3,9,4,8,9154,13,199],
  [483,508,5230,7,0,0,1,1,3,1,1,3056,3,54]]
];
function values(row){
  if(row.length!==statsMetrics.length)throw Error('Missing demo metric');
  return Object.fromEntries(statsMetrics.map((m,i)=>[m.id,row[i]]));
}
const players=demoRows.map(([name,job,title,cover,frame,pet,shelf,a,b,c],face)=>({
  name,job,face,look:{title,cover,frame,pet,shelf,mark:face%3===0?'bee':'',flair:face%2?'feather':''},
  total:values(a),month:values(b),week:values(c)
}));
const byName=name=>players.find(p=>p.name.toLowerCase()===String(name).toLowerCase());
const myPlayer=players[0];
const metricBy=id=>statsMetrics.find(m=>m.id===id)||statsMetrics[0];
const periodBy=id=>Object.hasOwn(periods,id)?id:'total';
function ranking(key,period,query=''){
  const id=metricBy(key).id,at=periodBy(period);
  const rows=players.map(p=>({p,value:p[at][id]})).sort((a,b)=>b.value-a.value || a.p.name.localeCompare(b.p.name,'en'));
  let rank=0;
  return rows.map(({p,value},i)=>{
    if(!i||value!==rows[i-1].value)rank=i+1;
    return {p,value,rank};
  }).filter(({p})=>p.name.toLowerCase().includes(query.trim().toLowerCase()));
}
function amount(m,n,at='total',delta=false){
  if(n==null)return '—';
  const num=v=>v.toLocaleString('ru-RU');
  const lead=at!=='total'&&!delta&&n>0?'+':'';
  if(m.id==='active'||m.id==='played')return lead+(n<60?num(n)+' мин':num(Math.floor(n/60))+' ч'+(n%60?' '+n%60+' мин':''));
  if(m.id==='distance')return lead+(n<1000?num(n)+' м':num(n/1000)+' км');
  if(m.max&&at==='total'&&!delta)return num(n)+' / '+m.max;
  return lead+num(n)+(['mining','farming','fighting'].includes(m.id)?' ур.':'');
}
function pairing(key){
  const [left,right]=String(key||'').split('~');
  const a=byName(left)||myPlayer, b=byName(right);
  return [a,b&&b!==a?b:players.find(p=>p!==a)];
}
const compareURL=(a,b)=>'#/players/compare/'+a.name+'~'+b.name;

// Пиксельные портреты для профилей. Рисунок, включая палитру, целиком задаётся номером.
function playerPortrait(index) {
  const who = Number.isInteger(index) && index >= 0 && index < 10 ? index : 0;
  // Цвета от тени к свету. Три оттенка ткани, три волос, радужка и блик.
  const [ink,shade,cloth,lit,hair,mid,tip,eye,iris] = [
    '193049 11536a 159c9b 5bf1cd 201f36 373a55 525a7d 127779 73f3cd',
    '45233f 953562 dc5988 ffa4b8 953752 d85873 ff92a3 398458 8aea9b',
    '352433 984734 e79334 ffda65 412431 73382d b56032 966130 ffc863',
    '251a45 523086 8853cc ca95ff 46306b 9e8bcc e6dcff 7940bf d690ff',
    '462336 a43729 ed6328 ffaf3e 5e2a2a 9a4424 e88133 90512d ffd478',
    '162743 204787 207ec2 60d6ef 212239 383456 555782 188aae 88f1ff',
    '462140 ac3667 ef628e ffacce 54293b 813b49 b76059 7159a7 d6adff',
    '102f34 145241 22865a 78ce77 142833 203c42 466350 0e8352 bbf678',
    '29214a 573590 9f69e9 e1acff 583477 956dc8 d2a4f5 256caf 81edff',
    '46272c 974329 c86537 f5b968 793125 b94d29 f9873a 226364 52deba'
  ][who].split(' ');
  const [shadow,skin,light,blush] = [
    'bd6650 f19c6b ffc58a f88369', 'd87a74 ffb895 ffdbaf ff8b91',
    '904437 c57144 ea995b d86142', 'bd686d f1a38b ffd2b2 ec8092',
    'b85538 ed8852 ffbd79 f47a4e', '8d413c cc7047 f29e65 d15840',
    'c96357 fea07c ffca97 ff767e', '6f3234 9e5035 cb7850 af483b',
    'cc766d f7ab8f ffcea5 fd878a', 'ae5638 e08950 f7b773 f16e43'
  ][who].split(' ');
  const white='fff9ed', cream='ffe4a8', gold='ffb438', brass='a75026';
  const mint='76f5cf', grape='6641a5', berry='e95681', black='211927';
  const grid=Array.from({length:36},()=>Array(36).fill(''));
  const r=(c,x,y,w=1,h=1)=>{
    for (let j=y;j<y+h;j++) grid[j].fill(c,x,x+w);
  };
  const pair=(c,x,y,w=1,h=1)=>{ r(c,x,y,w,h); r(c,36-x-w,y,w,h); };
  const block=(c,x,y,w,h,d=1)=>{
    for (let j=0;j<h;j++) {
      const cut=Math.max(0,d-Math.min(j,h-1-j));
      r(c,x+cut,y+j,w-2*cut);
    }
  };
  const shine=(c,x,y)=>{
    r(c,x-2,y,5); r(c,x,y-2,1,5); r(white,x,y);
  };
  const gem=(x,y,c)=>{
    block(brass,x-2,y-3,5,7,2); block(gold,x-2,y-3,5,6,2);
    block(c,x-1,y-2,3,4); r(white,x-1,y-1);
  };

  // Плечи, ткань и воротник. Низ одежды доходит до края изображения.
  for (let j=0;j<9;j++) {
    const d=Math.max(0,6-j);
    r(ink,d,27+j,36-2*d);
    if (j) {
      r(shade,d+1,27+j,34-2*d); r(cloth,d+2,27+j,28-2*d);
      r(lit,d+2,27+j,j<5?5:2);
    }
  }
  r(ink,11,26,14,10);
  r(shadow,14,25,8,7); r(skin,15,28,5,4);
  switch (who) {
    case 0:
      pair(ink,7,28,5,8); pair('975237',8,28,3,8); pair(gold,8,32,3,2);
      r(mint,12,29,3,4); r(lit,21,29,3,4); r(cloth,15,32,6,4); r(white,17,33,1,3);
      break;
    case 1:
      r(cream,11,29,14,7); pair('237452',9,29,4,7); pair('5ac070',10,30,1,6);
      r('388758',11,33,14,3); pair(gold,11,33,2,2);
      break;
    case 2:
    case 5:
    case 9: {
      const scarf=who===2?gold:who===5?'85c7db':'ecae65';
      const trim=who===2?'fff399':who===5?white:cream;
      pair(ink,7,29,4,7); pair(who===5?gold:brass,8,29,2,7);
      block(shade,9,27,18,8,2); block(scarf,9,27,18,6,2);
      r(scarf,13,31,6,5); r(trim,10,29,14,2); r(trim,13,32,3,2);
      r(shade,20,32,4); r(trim,25,29);
      break;
    }
    case 3:
    case 7:
      for(let j=0;j<6;j++) {
        pair(shade,8+j,28+j,6); pair(who===7?lit:gold,8+j,28+j,2);
      }
      gem(18,32,who===7?'b2e750':mint);
      break;
    case 4:
      block(cream,10,27,16,6); pair(white,11,28,5,3);
      r(cream,15,31,6,4); r(ink,17,33,2,3);
      break;
    case 6:
      block(shade,8,27,20,7,2); block(lit,8,27,20,5,2);
      r(white,9,29,13,2); r(cloth,20,30,5,6); r(cream,20,33,5);
      break;
    case 8:
      r(lit,11,28,4,5); r(cloth,21,28,4,5);
      r(ink,15,31,6,5); pair(mint,12,33,1,3);
      break;
  }

  // Силуэт головы. Удлинённые пряди, уши и объёмная тень под чёлкой.
  block(ink,4,3,28,24,5); block(hair,5,3,26,22,4);
  if (who===1 || who===3 || who===6 || who===8) {
    pair(hair,4,12,7,18); pair(mid,5,14,4,14); pair(tip,5,18,1,7);
    pair(hair,3,23,3,6); pair(mid,4,24,2,6);
  }
  pair(ink,4,17,4,6); pair(shadow,5,18,3,4); pair(skin,5,18,2,2);
  block(ink,6,8,24,21,4); block(shadow,7,8,22,20,3);
  block(skin,8,9,20,18,2); block(light,8,11,18,14,2);
  r(skin,8,11,20,3); r(light,12,13,12,2); r(skin,8,22,1,3);
  pair(blush,9,21,4,2); r(skin,17,19,2,3); r(shadow,17,21,2);
  if ([1,2,4,7,9].includes(who)) {
    pair(shadow,9,21); pair(shadow,11,22); pair(shadow,13,21);
  }
  const happy=who===4 || who===5;
  for (const x of [10,21]) {
    const ix=x===10?x+1:x;
    r(hair,x,14,5,1);
    if (who===0 || who===2 || who===5 || who===7 || who===9) r(mid,x,13,5);
    if (happy) {
      r(black,x,17,5,2); r(black,x+1,16,3); r(light,x+1,18,3);
    } else {
      r(black,x,16,5,2); r(white,x,17,5,3);
      r(eye,ix,17,4,3); r(black,ix+1,17,2,2); r(iris,ix+1,19,2);
      r(white,ix,17);
      if ([1,3,6,8].includes(who)) r(hair,x===10?9:26,16);
    }
  }
  r(ink,16,24,4);
  if (happy || who===1 || who===7) {
    r(ink,15,23,6,2); r(white,16,23,4); r(berry,17,24,2);
  } else if (who!==3) r(ink,20,23);

  switch (who) {
    case 0: // Инженер в защитных очках с мятными стёклами.
      block(hair,5,2,26,10,3); r(hair,9,1,7,3); r(mid,11,1,5,2);
      r(hair,19,1,6,3); r(mid,18,3,10,3); r(mid,6,5,5,7);
      r(tip,11,1,4); r(mid,19,1,4); r(mid,5,10,2,6);
      r(hair,6,9,4,8); r(hair,26,9,4,7); r(mid,7,12,2,3);
      r(hair,11,10,5,3); r(hair,15,10,4,5); r(mid,16,11,2,3);
      r(hair,22,10,4,3); r(tip,23,11,2);
      r(brass,4,6,28,4); r(gold,5,7,26,1);
      for (const x of [7,19]) {
        block(ink,x,3,10,9,2); block(gold,x,3,10,8,2);
        block(shade,x+1,4,8,6); block(cloth,x+2,4,6,5);
        r(mint,x+2,5,4,2); r(white,x+3,4,2,2); r(lit,x+5,7,2);
        r(cream,x+1,4,1,3);
      }
      r(shade,29,18,2,4); r(gold,29,20,2);
      break;
    case 1: // Садовница. Коса, лента и цветы в волосах.
      block(hair,4,2,28,11,4); block(mid,5,2,25,9,3);
      r(tip,9,3,13,2); r(tip,6,6,4,4);
      for (let j=0;j<4;j++) {
        r(mid,6+j*3,9,5,6-j); r(tip,7+j*3,9,3,4-j);
      }
      r(hair,24,10,6,4); r(mid,26,12,4,7);
      for (const [x,y] of [[5,17],[6,22],[7,27]]) {
        block(hair,x-2,y,7,7,2); block(mid,x-1,y,5,5); r(tip,x,y,2,3);
      }
      r('348856',5,31,5,2); r(mid,6,33,3,3);
      r('368250',20,5,11,4); r('8dd770',25,2,2,5); r('86d85b',30,4,3,3);
      for(const [x,y,hue] of [[20,5,cream],[28,11,white],[27,6,'ffd8de']]) {
        r(hue,x-2,y-1,5,3); r(hue,x-1,y-2,3,5); r(gold,x-1,y-1,2,2);
      }
      r(gold,29,21,1,3); r(cream,28,23,2,2);
      break;
    case 2: // Путешественник в широкополой шляпе.
      pair(hair,6,12,3,5); pair(mid,7,12,2,3);
      r(hair,12,11,4,2); r(hair,17,11,2,3);
      block(ink,5,2,26,11,3); block(brass,6,2,24,10,3);
      block(cloth,7,2,21,8,2); r(lit,9,3,14,2); r('c1752d',13,4,9);
      r(shade,6,7,24,3); r(hair,7,8,22,2);
      r('388758',26,5,3,3); r('5fc883',28,3,2,3); r(mint,29,2,2,2);
      r(gold,22,6,5,4); r(shade,23,7,3,2);
      block(ink,1,10,34,4); block(cloth,1,9,34,4); r(lit,3,9,29,2); r(cream,4,9,11);
      pair(mid,8,22,1,3); pair(hair,10,25,2,2); r(mid,13,26,10,2);
      r(hair,16,26,4); pair(brass,12,24); r(gold,24,26,2,2);
      break;
    case 3: // Лиловый капюшон, звёздные серьги, пряди серебристых волос.
      block(ink,3,1,30,12,5); block(shade,4,1,28,11,5); block(cloth,5,2,25,10,4);
      r(lit,11,2,11,2); r(lit,7,5,6,2);
      pair(shade,3,9,5,18); pair(cloth,3,9,3,14);
      pair(lit,4,9,1,9); pair(gold,6,10,1,11);
      for (let j=0;j<5;j++) {
        pair(mid,7+j*2,8,3,8-j); pair(tip,8+j*2,8,2,6-j);
        pair(gold,6+j*2,9-j,3);
      }
      r(mid,8,14,1,6); r(mid,26,12,2,4);
      gem(18,9,mint); shine(cream,6,24); gem(29,23,grape);
      r(lit,21,11,2); r(cream,23,21); r(cream,25,22);
      break;
    case 4: // Рыжий капюшон с лисьими ушами.
      for (let i=0;i<10;i++) {
        pair(ink,3,i+1,i+2); pair(cloth,4,i+2,i+1);
        if (i>=3) pair(cream,5,i+2,i-2);
      }
      pair(shade,3,1,3,3); pair(lit,4,2,2,4); pair(cream,5,4,2,3);
      block(shade,4,6,28,9,3); block(cloth,5,5,26,8,3);
      r(lit,11,6,12,2);
      pair(shade,4,12,4,14); pair(cloth,4,11,3,13); pair(cream,5,18,2,6);
      pair(ink,11,9,2,2); pair(white,11,9);
      block(cream,14,9,8,5); r(black,16,10,4,2); r(black,17,12,2);
      r(hair,7,12,4,4); r(hair,23,12,5,2); r(tip,23,12,3);
      pair(white,7,24,3,3); pair(cream,6,23,2,4);
      break;
    case 5: // Рыбак. Морская вязаная шапка и борода.
      block(ink,4,2,28,12,4); block(shade,5,2,26,10,3); block(cloth,6,2,22,9,3);
      for(let x=9;x<28;x+=4) r(lit,x,4,2,3);
      block(ink,3,7,30,6); block(shade,4,7,28,5);
      r(cloth,5,8,26,3); r(lit,5,8,19); r(cream,5,10,26);
      block(ink,20,5,9,8,2); block(shade,20,5,8,7);
      r(gold,23,6,2,5); r(gold,21,9,6); r(gold,21,8); r(gold,26,8);
      r(cream,23,6,2); pair(ink,7,13,2,5);
      for (let j=0;j<5;j++) pair(hair,7+j,19+j,2,6);
      block(hair,10,25,16,5,2); r(mid,12,26,11,2); r(tip,14,26,2,2);
      r(mid,9,23,2,3); r(mid,24,24,2,2); pair(hair,12,22,5); pair(mid,12,23,3);
      r(white,15,23,6); r(berry,16,24,4); r(gold,5,21,2,2);
      break;
    case 6: // Малиновая шапка с помпоном и сердечком.
      block(ink,4,5,28,10,3); block(shade,5,4,26,10,3);
      block(cloth,6,4,22,8,3);
      block(lit,13,0,10,6,2); block('ffe4eb',14,0,7,4); r(white,16,1,3);
      for(let x=8;x<29;x+=4) r(lit,x,6,2,3);
      block(shade,3,8,30,5); block(lit,4,8,28,4); r('ffd4df',5,8,20);
      r(white,21,8,3,3); r(white,25,8,3,3); r(white,23,9,3,3); r(white,24,12);
      r(mid,7,13,4,2); r(mid,12,13,4); r(hair,18,13,2,2);
      pair(hair,6,17,3,13); pair(mid,5,16,2,12); pair(tip,5,17,1,5);
      pair(cloth,5,24,4,2); pair(cream,6,24,1,2);
      break;
    case 7: // Лесной следопыт с кудрями и веточкой на ободке.
      block(hair,4,3,28,10,3);
      for (const [x,y] of [[4,7],[7,4],[12,2],[18,1],[24,3],[27,7],[6,10],[13,7],[21,7]]) {
        block(hair,x-1,y,8,7,2); block(mid,x,y,6,5); r(tip,x+1,y+1,3);
      }
      r('6e9363',14,3,3); r('6e9363',19,2,3); r('6e9363',5,8,2);
      r(shade,6,10,24,3); r(cloth,7,10,22,2);
      for (const [x,y] of [[23,10],[25,8],[28,6],[27,11]]) {
        block(cloth,x,y,5,4); r(lit,x+1,y,3,2); r('cced83',x+2,y,2);
      }
      gem(24,11,lit);
      pair(hair,6,13,3,4); r(gold,5,21,2,2); r(gold,29,21,2,2);
      r(lit,28,23,2,3); r(cloth,29,24,1,3); r(cream,8,19);
      break;
    case 8: // Сиреневая чёлка, наушники и маленький микрофон.
      block(hair,4,2,28,12,4); block(mid,5,2,25,10,4);
      block(tip,8,2,19,7,3); r('ebc8ff',11,4,11,2);
      for (let j=0;j<6;j++) {
        r(mid,6+2*j,8,3,9-j); r(tip,7+2*j,7,3,8-j);
      }
      r(mid,23,10,6,4); r(tip,24,8,4,5);
      pair(ink,4,7,3,10); pair(grape,5,7,2,9); pair(lit,6,6,3,2);
      for (const x of [2,28]) {
        block(ink,x,14,6,10,2); block(shade,x+1,15,4,8);
        r(cloth,x+1,16,3,5); r(mint,x+2,17,2,4); r(white,x+2,17);
      }
      r(ink,29,22,2,4); r(ink,24,25,6,1); block(ink,22,24,5,3);
      r(mint,23,24,2); shine(cream,24,9); r(white,20,8);
      break;
    case 9: // Медные оправы и песочная повязка картографа.
      block(hair,4,3,28,12,4); block(mid,5,2,25,10,3);
      r(mid,19,1,6,4); r(tip,20,1,4,2); r(mid,11,2,10,3);
      r(tip,8,4,10,2); r(cream,7,6,3);
      block(brass,4,6,28,6); block(lit,4,6,27,5); r(cream,6,7,22,2);
      r(cream,29,9,4,5); r(brass,30,11,2,6); r(gold,30,10,2,5);
      for(let j=0;j<4;j++) {
        r(hair,9+j*3,9,4,6-j); r(mid,9+j*3,8,4,6-j); r(tip,10+j*3,9,3,2);
      }
      r(hair,6,12,3,5); r(hair,27,12,3,5);
      for (const x of [8,20]) {
        r(hair,x+1,15,7); r(hair,x+1,21,7);
        r(hair,x,16,1,5); r(hair,x+8,16,1,5);
        r(gold,x,16,1,3); r(cream,x+1,15,3); r(gold,x+3,21,4);
      }
      r(brass,16,17,4); r(cream,17,17);
      pair(hair,8,22,2,2); pair(mid,10,24,2,2); r(mid,15,26,6,2);
      break;
  }

  // Полосы одного цвета образуют один путь. В SVG нет внешних ссылок или данных игрока.
  const paths = new Map();
  for (let y=0;y<36;y++) {
    for (let x=0;x<36;) {
      const color=grid[y][x], left=x;
      while (x<36 && grid[y][x]===color) ++x;
      if (color) paths.set(color,(paths.get(color)||'')+'M'+left+' '+y+'H'+x+'v1H'+left+'z');
    }
  }
  const layers=Array.from(paths,([color,d])=>'<path fill="#'+color+'" d="'+d+'"/>');
  return '<svg class="ps-avatar" viewBox="0 0 36 36" aria-hidden="true" shape-rendering="crispEdges">'+
    layers.join('')+'</svg>';
}


const dressKey='irlyandia.demo.look.v1';
const artBy=id=>window.irlyLookbook?.find(item=>item.id===id);
const iconArt=(id,size='')=>`<span aria-hidden="true" class="ps-art ${size}">${artBy(id)?.icon()||''}</span>`;
const slotLabels={cover:'Обложка',frame:'Рамка',title:'Титул',mark:'Значок',flair:'Подпись',pet:'Спутник',shelf:'Полка'};
const slots=()=>({
  cover:['tide','sun','crown','aurora','moon'],
  frame:['crystal','tide','sun','crown'],
  title:window.irlyLookbook.filter(i=>i.category==='titles').map(i=>i.name),
  mark:['bee'],flair:['feather'],pet:['fox','axolotl','jelly','owl'],
  shelf:window.irlyLookbook.filter(i=>['items','sf'].includes(i.category)).map(i=>i.id)
});
function cleanLook(data){
  const valid=slots(),look={};
  for(const [key,allowed] of Object.entries(valid)){
    const value=data?.[key];
    if(key==='shelf'){
      look.shelf=Array.isArray(value)?[...new Set(value.filter(id=>allowed.includes(id)))].slice(0,3):[...myPlayer.look.shelf];
    }else if(allowed.includes(value)||value===''&&key!=='cover')look[key]=value;
    else look[key]=myPlayer.look[key];
  }
  return look;
}
let memoryLook;
function getLook(p){
  if(p!==myPlayer)return p.look;
  if(memoryLook)return cleanLook(memoryLook);
  try{return cleanLook(JSON.parse(localStorage.getItem(dressKey)));}catch{return cleanLook(null);}
}
function applyLook(look){
  memoryLook=cleanLook(look);
  try{localStorage.setItem(dressKey,JSON.stringify(memoryLook));return true;}catch{return false;}
}
function tryLook(id){
  const item=artBy(id),look=getLook(myPlayer);
  if(!item)return null;
  const change={};
  const add=deco=>{change.shelf=[deco,...look.shelf.filter(k=>k!==deco)].slice(0,3);};
  if(id==='blossom-set'){add('tree');change.title=artBy('fairy').name;}
  else if(id==='orbit-set'){change.cover='moon';change.title=artBy('comet').name;}
  else if(['items','sf'].includes(item.category))add(id);
  else if(item.category==='titles')change.title=item.name;
  else for(const [key,allowed] of Object.entries(slots()))if(allowed.includes(id))change[key]=id;
  if(!Object.keys(change).length)return null;
  return {item,look:cleanLook({...look,...change})};
}
window.profileTryURL=(id,kind)=>{
  if(kind==='item'||!artBy(id)||!tryLook(id))return '';
  return '#/players/'+myPlayer.name+'/try-'+id;
};
const portrait=(p,look=getLook(p))=>`<div class="ps-face ps-frame-${look.frame||'none'}">${playerPortrait(p.face)}</div>`;
const namePlate=(p,look)=>`<span class="ps-name">${p.name}${iconArt(look.mark,'ps-badge')}</span>`;
window.playerPreview=()=>{
  const look=getLook(myPlayer);
  return {portrait:portrait(myPlayer,look),cover:look.cover,title:look.title};
};
const linkFor=p=>'#/players/'+p.name;
const shelfItems=look=>look.shelf.map(id=>`<a href="#/donate/${id}${artBy(id).category==='sf'?'/replica':''}" class="ps-object" aria-label="На витрине · ${artBy(id).name}">${iconArt(id)}<span>${artBy(id).name.replace('Миниатюра «','').replace('»','')}</span></a>`).join('');
function identity(p,look,edit=false){
  return `<section class="ps-cover ps-bg-${look.cover} ps-person">
    <div class="ps-person-core">${portrait(p,look)}
      <div class="ps-bio">
        <h2>${namePlate(p,look)}</h2>
        <div class="ps-subtitle">${look.title?`<span>${look.title}</span> · `:''}${p.job}${iconArt(look.flair,'ps-flair')}</div>
      </div>
    </div>
    ${look.pet?`<div class="ps-companion">${iconArt(look.pet)}<span>${artBy(look.pet).name}</span></div>`:''}
    ${!edit?`<div class="ps-person-actions">${p===myPlayer?'<button type="button" class="ps-action" data-style-open>Оформить профиль</button>':''}
    <a class="ps-action ps-glass" href="${compareURL(myPlayer,p===myPlayer?players[1]:p)}">Сравнить${p===myPlayer?'':' со мной'}</a></div>`:''}
  </section>
  <div class="ps-shelf"><div><h3>Полка коллекции</h3><span>${look.shelf.length} из 3 мест</span></div>
    ${shelfItems(look)||'<span>На полке пока пусто</span>'}</div>`;
}
function editor(look){
  return `<section class="ps-box ps-editor"><h2>Оформление профиля</h2>
    <p>Примеряй свободно. Изменения видны только в этом браузере и не оформляют покупку.</p>
    <div class="ps-choices">${Object.entries(slots()).filter(([k])=>k!=='shelf').map(([key,values])=>`<label>${slotLabels[key]}
    <select data-slot="${key}">${key==='cover'?'':'<option value="">Не показывать</option>'}${values.map(id=>`<option value="${id}" ${look[key]===id?'selected':''}>${artBy(id)?.name||id}</option>`).join('')}</select>
    </label>`).join('')}</div>
    <div class="ps-row-head"><h3>Что поставить на полку</h3><span data-capacity>${look.shelf.length} / 3</span></div>
    <p>Чтобы освободить место, нажми на выбранный предмет ещё раз.</p>
    <div class="ps-inventory">${slots().shelf.map(id=>`<button type="button" data-piece="${id}" title="${artBy(id).name}" aria-label="${artBy(id).name}" aria-pressed="${look.shelf.includes(id)}">${iconArt(id)}</button>`).join('')}</div>
    <div class="ps-buttons"><button type="button" data-keep class="ps-action">Сохранить в демо</button>
    <button type="button" data-cancel class="ps-action ps-quiet">Отменить</button>
    <button type="button" data-reset-look class="ps-inline">Исходный образ</button></div>
  </section>`;
}


const glyphs={
 clock:'M12 3a9 9 0 1 1-9 9 9 9 0 0 1 9-9 M12 7v5l3 2',
 steps:'M5 10c0-4 2-7 4-7s3 4 2 7zM5 13h6v2a3 3 0 0 1-6 0zM14 14c-1-3 0-7 2-7s4 4 4 7zM14 17h6v1a3 3 0 0 1-6 0z',
 atom:'M5 5c4-5 19 10 14 14S1 10 5 5zm14 0C15 0 0 15 5 19S23 10 19 5zM12 12h.1',
 book:'M12 6Q6 3 3 5v14q3-2 9 1 6-3 9-1V5q-3-2-9 1v14',
 leaf:'M4 20 15 9M6 17C0 7 11 5 20 4q2 18-14 13z',
 paw:'M8 13q4-6 8 0c6 7 0 8-4 6-5 2-10 1-4-6zM4 9v1M9 5V4m6 1V4m5 5v1',
 star:'m12 2 3 7 7 .5-5 5 1 7-6-3-6 3 1-7-5-5L9 9z',
 block:'m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10',
 fish:'M7 12q9-11 15 0-6 11-15 0zm0 0-5-5v10zM17 11h.3',
 gem:'m7 4-5 7 10 10 10-10-5-7zM2 11h20M12 4l-4 7 4 10 4-10z',
 swap:'M4 8h16l-4-4M20 16H4l4 4', search:'M11 3a8 8 0 1 1-8 8 8 8 0 0 1 8-8zm6 14 4 4',
 chart:'M4 10h4v11H4zM10 3h4v18h-4zM16 13h4v8h-4z',
 profile:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0zM4 21c0-9 16-9 16 0',
 link:'M10 13a4 4 0 0 0 6 0l4-4a4 4 0 0 0-6-6l-2 2M14 11a4 4 0 0 0-6 0l-4 4a4 4 0 0 0 6 6l2-2'
};
const svg=id=>`<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${glyphs[id]}"/></svg>`;
const historyView={metric:'active',at:'total',pair:[myPlayer,players[1]]};
const groups=[...new Set(statsMetrics.map(m=>m.group))];
const band=(width,color='')=>`<div aria-hidden="true" class="ps-band ${color}"><span style="width:${Math.max(0,Math.min(width,100)).toFixed(2)}%"></span></div>`;
const periodBar=at=>`<div class="ps-period" role="group" aria-label="Период статистики">${Object.entries(periods).map(([k,v])=>`<button type="button" aria-pressed="${at===k}" data-period="${k}">${v}</button>`).join('')}</div>`;
const dateNote=at=>at==='total'?'За всё время игры':at==='week'?'Прирост за последние 7 дней':'Прирост за последние 30 дней';
function metricList(current){
  return `<select aria-label="Показатель рейтинга" data-metric>${groups.map(group=>`<optgroup label="${group}">${statsMetrics.filter(m=>m.group===group).map(m=>`<option value="${m.id}" ${m.id===current?'selected':''}>${m.label}</option>`).join('')}</optgroup>`).join('')}</select>`;
}
function heroPlayer({p,value,rank},m,at){
  const look=getLook(p);
  return `<a class="ps-podium ps-cover ps-bg-${look.cover}" href="${linkFor(p)}">
    <strong class="ps-medal ps-medal-${rank}">№ ${rank}</strong>
    ${portrait(p,look)}
    <div class="ps-win-info">${namePlate(p,look)}<span>${look.title||p.job}</span></div>
    <div class="ps-win-total">${svg(m.icon)} ${amount(m,value,at)}</div>
  </a>`;
}
function boardRows(m,at,query){
  const all=ranking(m.id,at),rows=ranking(m.id,at,query);
  if(!rows.length)return `<div class="ps-empty"><h3>Игрок не найден</h3><button type="button" class="ps-inline" data-clear>Показать всех</button></div>`;
  return `<div class="ps-count" role="status">${query?'Найдено '+rows.length+' из '+all.length:'Все игроки · '+all.length}</div>
    <ol class="ps-table" aria-label="Места игроков">${rows.map(({p,value,rank})=>{
      const look=getLook(p);
      const rival=p===myPlayer?historyView.pair.find(q=>q!==p)||players[1]:p;
      return `<li class="ps-row">
        <span class="ps-place">${rank}</span>
        <a class="ps-entry" href="${linkFor(p)}">${portrait(p,look)}<span>${namePlate(p,look)}<small>${look.title||p.job}</small></span></a>
        <div class="ps-bar-cell">${band(all[0].value?100*value/all[0].value:0)}<strong>${amount(m,value,at)}</strong></div>
        <a href="${compareURL(myPlayer,rival)}" class="ps-versus" aria-label="Сравнить ${myPlayer.name} и ${rival.name}">${svg('swap')}<span>Сравнить</span></a></li>`;
    }).join('')}</ol>`;
}
function board(m,at){
  return `<div class="ps-toolbar">${metricList(m.id)}${periodBar(at)}</div>
    <p class="ps-hint">${dateNote(at)} · ${m.help}</p>
    <div class="ps-podiums">${ranking(m.id,at).slice(0,3).map(row=>heroPlayer(row,m,at)).join('')}</div>
    <section class="ps-box ps-board">
      <div class="ps-row-head"><h2>${m.label}</h2><label class="ps-search">${svg('search')}<input type="search" aria-label="Поиск по нику" placeholder="Найти игрока" autocomplete="off"></label></div>
      <div data-rows>${boardRows(m,at,'')}</div>
    </section>`;
}
function scoreBlocks(p,at){
  return `<div class="ps-row-head ps-stats-toolbar"><h2>Показатели</h2>${periodBar(at)}</div>
    <p class="ps-hint">${dateNote(at)}. Выбери показатель, чтобы открыть его рейтинг.</p>
    <div class="ps-groups">${groups.map(g=>`<section class="ps-box ps-group"><h3>${g}</h3>
      ${statsMetrics.filter(m=>m.group===g).map(m=>{
        const rows=ranking(m.id,at), rank=rows.find(row=>row.p===p).rank;
        const max=m.max&&at==='total'?m.max:rows[0].value;
        return `<a class="ps-score" href="#/players/top/${m.id}~${at}" title="${m.help}">
          <span>${svg(m.icon)}${m.label}</span><b>${amount(m,p[at][m.id],at)}</b>
          ${band(max?100*p[at][m.id]/max:0)}<small>№ ${rank} в рейтинге</small></a>`;
      }).join('')}</section>`).join('')}</div>`;
}
function picker(p,i){
  return `<div class="ps-pick">${portrait(p)}<div>
    <select data-who="${i}" aria-label="${i?'Второй':'Первый'} игрок">${players.map(q=>`<option ${p===q?'selected':''} value="${q.name}">${q.name}</option>`).join('')}</select>
    <a href="${linkFor(p)}">В профиль →</a></div></div>`;
}
function comparePair([a,b],at){
  const diff=(m,x,y)=>{
    if(x===y)return 'Поровну';
    const value=amount(m,Math.abs(x-y),at,true);
    return x>y?'← '+value:value+' →';
  };
  return `<section class="ps-box ps-compare">
    <div class="ps-pickers">${picker(a,0)}<button type="button" aria-label="Поменять игроков местами" data-swap>${svg('swap')}</button>${picker(b,1)}</div>
    <div class="ps-toolbar"><div><h2>${dateNote(at)}</h2><p class="ps-hint">Стрелка показывает, у кого больше, число рядом — разницу.</p></div>${periodBar(at)}</div>
    <div class="ps-rivals" aria-label="Стороны сравнения"><span>${a.name}</span><span>${b.name}</span></div>
    ${groups.map(g=>`<h3 class="ps-vs-group">${g}</h3>
      ${statsMetrics.filter(m=>m.group===g).map(m=>{
        const x=a[at][m.id], y=b[at][m.id],max=Math.max(x,y)||1;
        return `<div class="ps-vs-row"><a href="#/players/top/${m.id}~${at}" title="${m.help}">${svg(m.icon)}${m.label}</a>
        <div class="ps-numbers"><strong>${amount(m,x,at)}</strong>
        <span class="${x>y?'ps-a':y>x?'ps-b':''}">${diff(m,x,y)}</span><strong>${amount(m,y,at)}</strong></div>
        <div class="ps-vs-bars">${band(100*x/max,'ps-left')}${band(100*y/max,'ps-right')}</div></div>`;
      }).join('')}`).join('')}
  </section>`;
}


window.mountPlayers=(root,id,key)=>{
  const mode=!id||id==='top'?'board':id==='compare'?'compare':'profile';
  const p=byName(id);
  const mine=p===myPlayer;
  if(mode==='profile'&&!p){
    root.innerHTML='<h1>Профиль не найден</h1><a class="ps-inline" href="#/players">Открыть рейтинг</a>';
    return;
  }
  if(mode==='compare')historyView.pair=pairing(key);
  if(mode==='profile'&&Object.hasOwn(periods,key))historyView.at=periodBy(key);
  if(id==='top'){
    const [metric,period]=String(key||'').split('~');
    historyView.metric=metricBy(metric).id;
    historyView.at=periodBy(period);
  }
  let trial=mine&&key?.startsWith('try-')?tryLook(key.slice(4)):null;
  let draft=trial?.look,editing=false;
  const title=mode==='profile'?'Профиль игрока':mode==='compare'?'Сравнение игроков':'Статистика игроков';
  document.title=(mode==='profile'?p.name:title)+' — Irlyandia';
  const find=s=>root.querySelector(s);
  function trail(){
    const t=historyView, {pair:[a,b]}=t;
    const tabs=[
      ['board','chart','Рейтинг','#/players'],
      ['compare','swap','Сравнить',compareURL(a,b)],
      ['profile','profile','Мой профиль',linkFor(myPlayer)]
    ];
    return `<nav aria-label="Статистика игроков" class="ps-tabs">${tabs.map(([k,icon,name,url])=>`<a href="${url}" ${mode===k&&(k!=='profile'||mine)?'aria-current="page"':''}>${svg(icon)}${name}</a>`).join('')}</nav>`;
  }
  const sample=`<p class="ps-label">Демо · вымышленные игроки</p>`;
  const profilePart=()=>{
    if(!p)return '';
    const look=draft||getLook(p);
    return `${trial?`<section class="ps-banner"><p>Примерка · <b>${trial.item.name}</b></p>
      <p>${trial.item.category==='sets'?'Показаны элементы для сайта. Эффект в игре смотри в карточке набора. ':''}${trial.item.category==='sf'||trial.item.category==='items'?('Миниатюра займёт первое место на полке. '+(getLook(myPlayer).shelf.length===3&&!getLook(myPlayer).shelf.includes(trial.item.id)?'Последняя миниатюра будет снята с полки. ':'')):''}Только в этом браузере, без покупки.</p>
      <div class="ps-buttons"><button type="button" class="ps-action" data-keep>Оставить в демо</button>
      <button type="button" class="ps-inline" data-cancel>Отменить</button>
      <a class="ps-inline" href="#/donate/${trial.item.id}">К товару →</a></div></section>`:''}
      <div data-identity>${identity(p,look,editing||!!trial)}</div>
      ${editing?editor(draft):scoreBlocks(p,historyView.at)}`;
  };
  function render(){
    const {at,metric,pair}=historyView;
    root.innerHTML=`<div class="ps">
      <div class="ps-title"><h1>${title}</h1>${sample}</div>
      <div class="ps-strip">${trail()}<button type="button" class="ps-share" data-share>${svg('link')}Скопировать ссылку</button></div>
      <div class="ps-flash" role="status" hidden></div>
      <div class="ps-body">${mode==='board'?board(metricBy(metric),at):mode==='compare'?comparePair(pair,at):profilePart()}</div>
      <p class="ps-foot">Пример на 10 персонажах. Игровая статистика пока не подключена. В рейтингах нет баланса, координат и истории входов.</p>
    </div>`;
  }
  function announce(text){
    const status=find('.ps-flash');
    if(!status)return;
    status.hidden=false;status.textContent=text;
  }
  function boardPath(){return '#/players/top/'+historyView.metric+'~'+historyView.at;}
  const pairPath=()=>compareURL(...historyView.pair)+'~'+historyView.at;
  const profilePath=()=>linkFor(p)+'/'+historyView.at;
  function changePair(a,b){
    historyView.pair=[a,b];
    history.replaceState(null,'',pairPath());
    render();
  }
  function selectTime(at){
    const query=find('.ps-search input')?.value||'';
    historyView.at=periodBy(at);
    history.replaceState(null,'',mode==='board'?boardPath():mode==='compare'?pairPath():profilePath());
    const before=find('.ps-period').getBoundingClientRect().top;
    render();
    if(query){find('.ps-search input').value=query;updateRows(query);}
    const after=find('.ps-period').getBoundingClientRect().top;
    if(Math.abs(before-after)>1)window.scrollBy(0,after-before);
    find('[data-period][aria-pressed=true]').focus({preventScroll:true});
  }
  function updateRows(q){
    find('[data-rows]').innerHTML=boardRows(metricBy(historyView.metric),historyView.at,q);
  }
  function dress(){
    find('[data-identity]').innerHTML=identity(myPlayer,draft,true);
    find('[data-capacity]').textContent=draft.shelf.length+' / 3';
    root.querySelectorAll('[data-piece]').forEach(btn=>{
      const chosen=draft.shelf.includes(btn.dataset.piece);
      btn.setAttribute('aria-pressed',String(chosen));
      btn.disabled=!chosen&&draft.shelf.length>=3;
    });
  }
  const ctrl=new AbortController(),on=(name,cb)=>root.addEventListener(name,cb,{signal:ctrl.signal});
  on('input',e=>{if(e.target.matches('.ps-search input'))updateRows(e.target.value);});
  on('change',e=>{
    const d=e.target.dataset,v=e.target.value;
    if(d.metric!==undefined){
      historyView.metric=metricBy(v).id;
      history.replaceState(null,'',boardPath());
      const query=find('.ps-search input').value;
      render();
      if(query){find('.ps-search input').value=query;updateRows(query);}
      find('[data-metric]').focus({preventScroll:true});
    }
    if(d.who!==undefined&&byName(v)){
      const pair=[...historyView.pair],i=Number(d.who);
      if(pair[1-i]===byName(v))pair.reverse();else pair[i]=byName(v);
      changePair(...pair);
      find(`[data-who="${i}"]`).focus({preventScroll:true});
    }
    if(mine&&editing&&d.slot){
      draft=cleanLook({...draft,[d.slot]:v});dress();
    }
  });
  on('click',async e=>{
    const btn=e.target.closest('button');
    if(!btn)return;
    const d=btn.dataset;
    if(d.period)selectTime(d.period);
    if(d.clear!==undefined){
      const input=find('.ps-search input');input.value='';updateRows('');input.focus();
    }
    if(d.swap!==undefined){
      changePair(historyView.pair[1],historyView.pair[0]);find('[data-swap]').focus({preventScroll:true});
    }
    if(d.share!==undefined){
      const page=mode==='board'?boardPath():mode==='compare'?pairPath():profilePath();
      const url=location.href.split('#')[0]+page;
      try{
        await navigator.clipboard.writeText(url);
        announce('Ссылка скопирована. Локальная примерка в неё не входит.');
      }catch{announce('Ссылка для копирования — '+url);}
    }
    if(!mine)return;
    if(d.styleOpen!==undefined){
      draft=getLook(myPlayer);editing=true;render();dress();
      find('.ps-editor').scrollIntoView({block:'nearest'});
      find('[data-slot]').focus({preventScroll:true});
    }
    if(d.piece&&editing){
      const arr=draft.shelf;
      if(arr.includes(d.piece))draft.shelf=arr.filter(x=>x!==d.piece);
      else if(arr.length<3&&slots().shelf.includes(d.piece))arr.push(d.piece);
      dress();
    }
    if(d.resetLook!==undefined&&editing){
      draft=cleanLook(myPlayer.look);render();dress();find('[data-reset-look]').focus({preventScroll:true});
    }
    if((d.keep!==undefined||d.cancel!==undefined)&&draft){
      const saved=d.keep!==undefined&&applyLook(draft);
      draft=null;trial=null;editing=false;
      history.replaceState(null,'',profilePath());
      render();
      if(d.keep!==undefined)announce(saved?'Образ сохранён в этом браузере. Посмотри его в кабинете и рейтинге.':'Образ доступен до перезагрузки вкладки.');
      find('.ps-strip').scrollIntoView({block:'start'});
      find('[data-style-open]').focus({preventScroll:true});
    }
  });
  if(mode==='compare'&&String(key).split('~').length===3)historyView.at=periodBy(key.split('~')[2]);
  render();
  return ()=>ctrl.abort();
};
})();
