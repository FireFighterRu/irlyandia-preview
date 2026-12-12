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
  const avatar = `<svg class="ac-avatar" viewBox="0 0 16 16" aria-hidden="true" shape-rendering="crispEdges">
    <path fill="#0c494d" d="M0 0h16v16H0z"/><path fill="#1c7978" d="M2 1h12v2h2v11H0V3h2z"/>
    <path fill="#50edbb" d="M2 1h9v2H4v2H2zM0 5h2v6H0z"/>
    <path fill="#103239" d="M2 5h12v7H2z"/><path fill="#efb07f" d="M3 6h10v6H3z"/>
    <path fill="#5a382c" d="M3 5h10v2h-1v1h-2V6H7v1H5v1H3z"/>
    <path fill="#fff" d="M4 8h3v2H4zm5 0h3v2H9z"/><path fill="#123d49" d="M5 8h2v2H5zm4 0h2v2H9z"/>
    <path fill="#35b3a5" d="M1 11h4v1h6v-1h4v3h-4v2H5v-2H1z"/>
    <path fill="#ffdb83" d="M7 12h2v2H7zM7 2h2v2H7z"/></svg>`;

  function profile() {
    return `<div class="ac-banner">
      ${avatar}
      <div>
        <span class="ac-kicker">${state.linked ? 'Ник привязан локально' : 'Тестовый игрок'}</span>
        <h2>${PLAYER}</h2>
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
