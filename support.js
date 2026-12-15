(() => {
  'use strict';

  const deadlines = new Map([
    ['Мут', 12],
    ['Временный бан', 24],
    ['Бессрочный бан', 72],
    ['Жалоба на действия администрации', 72],
  ]);
  const topics = new Map([
    ['Вопрос об игре', 'Расскажи, что хочешь сделать в игре и на каком шаге нужна помощь.'],
    ['Проблема со входом', 'Укажи версию игры и текст ошибки. Не прикладывай снимок экрана авторизации.'],
    ['Ошибка в игре', 'Опиши шаги до ошибки, ожидаемый результат и что произошло на самом деле.'],
    ['Идея или пожелание', 'Расскажи, что предлагаешь изменить и как это поможет игрокам.'],
    ['Жалоба на игрока', 'Укажи игровой ник участника, время и место события. Опиши конкретные действия.'],
    ['Жалоба на действия администрации', 'Укажи, когда и что произошло. Такую жалобу рассматривает лично владелец.'],
  ]);
  const drawings = {
    note: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z M14 3v6h6 M8 13h8 M8 17h5"/>',
    clip: '<path d="m20 11-8.8 8.8a6 6 0 0 1-8.5-8.5l8.8-8.8a4 4 0 1 1 5.7 5.7l-8.8 8.7a2 2 0 0 1-2.8-2.8l8.2-8.2"/>',
    save: '<path d="M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
    copy: '<rect x="8" y="8" width="13" height="13" rx="3"/><path d="M15 5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2"/>',
  };
  const icon = key => `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24"
    fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"
    stroke-linejoin="round">${drawings[key]}</svg>`;
  const options = items => Array.from(items, item => `<option>${item}</option>`).join('');

  window.mountSupport = (container, appeal, discordLink = '') => {
    const kinds = appeal ? [...deadlines.keys(), 'Предупреждение', 'Другое наказание'] : topics.keys();
    const replies = appeal ? ['В ответ на обращение', 'По электронной почте'] :
      ['Ответ не нужен', 'В игре по нику', 'В ответ на обращение', 'По электронной почте'];
    const topicLabel = appeal ? 'Что обжалуешь' : 'Тема обращения';
    const day = new Date();
    const today = new Date(day - day.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

    // All interpolated strings here are fixed UI copy. Draft text and names stay in DOM properties.
    container.innerHTML = `
      <div class="sup-layout">
        <form class="sup-form" autocomplete="off" novalidate>
          <div class="sup-local">
            ${icon('note')}<div><strong>Локальный черновик</strong>
            <p>Сайт ничего не отправляет. Сохрани текст до перехода на другую страницу.</p></div>
          </div>
          <div class="sup-fields">
            <label class="sup-field">${topicLabel}
              <select name="topic" required aria-describedby="sup-advice">
                <option value="">${appeal ? 'Выбери наказание' : 'Выбери тему'}</option>
                ${options(kinds)}
              </select>
            </label>
            ${appeal ? `<label class="sup-field">Дата события
              <input type="date" name="when" required max="${today}">
            </label>` : ''}
            <label class="sup-field"><span>Игровой ник <small>обязательно</small></span>
              <input name="nick" placeholder="Твой ник в игре" autocapitalize="off" spellcheck="false" required>
            </label>
            <label class="sup-field ${appeal ? '' : 'sup-wide'}">Как получить ответ
              <select name="reply" required>
                ${appeal ? '<option value="">Выбери способ связи</option>' : ''}
                ${options(replies)}
              </select>
              <small id="sup-mail" hidden>Почту можно добавить при отправке. Здесь адрес не нужен.</small>
            </label>
            <label class="sup-field sup-wide">${appeal ? 'Почему ты не согласен с решением?' : 'Описание'}
              <textarea name="details" rows="5" spellcheck="false" required aria-describedby="sup-advice"
                placeholder="${appeal ? 'Что произошло и что стоит проверить при пересмотре?' : 'Опиши ситуацию своими словами'}"></textarea>
              <small id="sup-advice"></small>
            </label>
          </div>
          <div class="sup-evidence">
            <strong>Доказательства</strong> <small>по желанию</small>
            <label class="sup-file">${icon('clip')} Выбрать файлы
              <input type="file" multiple aria-describedby="sup-files-help">
            </label>
            <ul class="sup-list" aria-live="polite"></ul>
            <small id="sup-files-help">В текст попадут только названия. Сами файлы приложи отдельно. Скрой личные данные на снимках и в названиях файлов.</small>
          </div>
          <div class="sup-actions">
            <button type="submit" class="sup-primary" value="save">${icon('save')} Скачать черновик</button>
            <button type="submit" value="copy">${icon('copy')} Скопировать</button>
          </div>
          <p class="sup-status" role="status"></p>
          <label class="sup-field sup-preview" hidden>Текст черновика
            <textarea rows="7" readonly spellcheck="false"></textarea>
          </label>
        </form>
        <aside class="sup-aside">
          <div class="sup-box">
            <h2>Как отправить сейчас</h2>
            <p>Скопируй черновик и <a href="https://docs.google.com/forms/d/e/1FAIpQLSd4Ga6BDUTSoMF0nVEV74rZHEbRyPgtMNH1Y6dY0dfOsemIPg/viewform" target="_blank" rel="noopener noreferrer" aria-label="Открыть форму Google в новой вкладке">открой форму Google</a>. Выбери тему и заполни обязательное поле «Ваш игровой ник». Вставь текст и нажми «Отправить» в форме.</p>
            <p>Команда может видеть текст обычного обращения, игровой ник и контакт в Discord. Контакт указывай по желанию.</p>
            <p>Если жалуешься на сотрудника, в самой форме выбери «Жалоба на команду — только владельцу».</p>
          </div>
          ${discordLink ? `<div class="sup-box">
            <h2>Помощь в Discord</h2>
            <p>Открой <a href="https://discord.com/channels/1581271772723019880/1581273113478430740/1581290801013723137" target="_blank" rel="noopener noreferrer">«🎫・создать-обращение»</a> и следуй подсказке Искорки. Канал доступен гостям. Привязывать персонажа не нужно.</p>
            <p>Игровой ник обязателен. Не публикуй подробности в общем чате. Основатели видят все закрытые каналы Discord.</p>
            ${discordLink}
          </div>` : ''}
          <div class="sup-box">
            <h2>${appeal ? 'Кто пересмотрит решение' : 'Как обжаловать наказание'}</h2>
            <p>${appeal ?
              'Решение принимает владелец или уполномоченный администратор, который не назначал наказание.' :
              'Подготовь <a href="#/appeal">обжалование</a>. Это можно сделать даже во время бана.'}</p>
          </div>
          ${appeal ? `<div class="sup-box">
            <h2>Сроки рассмотрения</h2>
            <dl class="sup-times">${Array.from(deadlines, ([kind, hours]) =>
              `<div><dt>${kind}</dt><dd>до ${hours} ч</dd></div>`).join('')}</dl>
            <p>Отсчёт начинается, когда администрация получает обращение. Сохранение черновика срок не запускает.</p>
          </div>` : ''}
          <div class="sup-box">
            <h2>Конфиденциальность</h2>
            <p>Не указывай пароли, коды входа, телефон и реальные имена. Не прикладывай снимки экрана авторизации.</p>
          </div>
        </aside>
      </div>`;

    const find = selector => container.querySelector(selector);
    const form = find('.sup-form');
    const { topic, when, nick, reply, details } = form.elements;
    const files = find('input[type="file"]');
    const list = find('.sup-list');
    const preview = find('.sup-preview');
    const output = preview.querySelector('textarea');
    const status = find('.sup-status');
    const names = new Set();

    function update() {
      find('#sup-mail').hidden = reply.value !== 'По электронной почте';
      find('#sup-advice').textContent = topics.get(topic.value) ||
        (appeal ? 'Укажи примерное время и место события. Не включай личные данные.' :
          'Выбери тему, чтобы увидеть подсказку.');
      for (const row of container.querySelectorAll('.sup-times div')) {
        row.classList.toggle('sup-active', row.firstElementChild.textContent === topic.value);
      }
    }

    function resetResult() {
      status.textContent = '';
      status.classList.remove('sup-error');
      preview.hidden = true;
      output.value = '';
      for (const field of form.querySelectorAll('[aria-invalid]')) field.removeAttribute('aria-invalid');
    }

    function renderFiles() {
      list.replaceChildren();
      for (const name of names) {
        const row = document.createElement('li');
        row.textContent = name;
        const remove = document.createElement('button');
        remove.type = 'button';
        remove.textContent = 'Убрать';
        remove.setAttribute('aria-label', `Убрать файл ${name}`);
        remove.onclick = () => {
          names.delete(name);
          resetResult();
          renderFiles();
          files.focus();
        };
        row.append(remove);
        list.append(row);
      }
    }

    files.addEventListener('change', () => {
      for (const file of files.files) names.add(file.name.replace(/[\p{Cc}\p{Cf}]/gu, ''));
      files.value = '';
      renderFiles();
    });
    form.addEventListener('input', resetResult);
    form.addEventListener('change', () => { resetResult(); update(); });
    update();

    function invalid(field, message) {
      field.setAttribute('aria-invalid', 'true');
      status.classList.add('sup-error');
      status.textContent = message;
      field.focus();
      field.setCustomValidity(message);
      field.reportValidity();
      field.setCustomValidity('');
    }

    form.addEventListener('submit', async event => {
      event.preventDefault();
      resetResult();
      update();
      const nickname = nick.value.trim();
      const text = details.value.trim();
      if (!topic.value) return invalid(topic, appeal ? 'Выбери вид наказания.' : 'Выбери тему обращения.');
      if (when && (!when.value || !when.validity.valid)) return invalid(when, 'Укажи дату события не позднее сегодняшнего дня.');
      if (!nickname) return invalid(nick, 'Укажи игровой ник.');
      if (!/^[a-zA-Z0-9_]{1,16}$/.test(nickname)) {
        return invalid(nick, 'Нужен игровой ник до 16 символов. Используй латиницу, цифры и подчёркивание.');
      }
      if (!reply.value) return invalid(reply, 'Выбери способ получения ответа.');
      if (!text) return invalid(details, 'Добавь описание ситуации.');
      if (/\/(?:l|login|reg|register|changepassword)\s+\S|(?:пароль|password)\s*[:=]\s*\S/i.test(text)) {
        return invalid(details, 'Удали пароль или команду входа из описания.');
      }

      const draft = [
        appeal ? 'Irlyandia — Обжалование' : 'Irlyandia — Обратная связь',
        `${topicLabel} — ${topic.value}`,
        ...(when ? [`Дата события — ${when.value.split('-').reverse().join('.')}`] : []),
        `Игровой ник — ${nickname}`,
        `Способ ответа — ${reply.value}`,
        '', text,
        ...(names.size ? ['', 'Доказательства (файлы отдельно)', ...Array.from(names, n => `• ${n}`)] : []),
      ].join('\n');

      output.value = draft;
      preview.hidden = false;
      if (event.submitter?.value === 'copy') {
        try {
          await navigator.clipboard.writeText(draft);
          if (output.value === draft) status.textContent = 'Текст скопирован. Обращение не отправлено.';
        } catch {
          if (output.value !== draft) return;
          output.focus();
          output.select();
          status.textContent = 'Скопируй выделенный текст вручную. Обращение не отправлено.';
        }
        return;
      }
      const link = document.createElement('a');
      link.href = URL.createObjectURL(new Blob([draft], { type: 'text/plain;charset=utf-8' }));
      link.download = appeal ? 'irlyandia-appeal.txt' : 'irlyandia-support.txt';
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 10000);
      status.textContent = 'Черновик готов в формате TXT. Обращение не отправлено.';
    });
  };
})();
