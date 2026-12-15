// Fixed, release-specific client links. Selecting a setup only changes this page.
(() => {
  'use strict';
  const files = [
    ['api','Fabric API','0.161.1+26.2','Библиотека для модов Fabric. Нужна в том числе для голосового чата.',
      'mod/fabric-api/version/0.161.1%2B26.2','fabric-api-0.161.1+26.2.jar'],
    ['fps','Sodium','0.9.2','Оптимизирует отрисовку мира. Начни с него, если при повороте камеры игра подтормаживает.',
      'mod/sodium/version/xJZxADzI','sodium-fabric-0.9.2+mc26.2.jar'],
    ['iris','Iris','1.11.4','Добавляет меню шейдеров. Эту версию ставь вместе с Sodium 0.9.2.',
      'mod/iris/version/gxZWWnKH','iris-fabric-1.11.4+mc26.2.jar'],
    ['talk','Plasmo Voice','2.1.17','Позволяет говорить с игроками рядом. Скачай клиентскую версию для Fabric.',
      'mod/plasmo-voice/version/lmQvyHuY','plasmovoice-fabric-26.2-2.1.17.jar'],
    ['pack','Complementary Reimagined','r5.9.3','Рисует отражения на воде, мягкие тени и лучи света. Оставь архив целым.',
      'shader/complementary-reimagined/version/r5.9.3','ComplementaryReimagined_r5.9.3.zip']
  ];
  const sets = [
    ['all','Всё вместе',['api','fps','iris','talk','pack']],
    ['smooth','Плавность',['api','fps']],
    ['light','Шейдеры',['api','fps','iris','pack']],
    ['voice','Только голос',['api','talk']]
  ];
  const link = (href,label) => '<a target="_blank" rel="noopener noreferrer" href="'+href+'">'+label+'</a>';
  const fabric = link('https://fabricmc.net/use/installer/','установщик Fabric');
  const tl = link('https://tlauncher.ru/how-install-fabric.html','Инструкция TLauncher');
  const folders = link('https://tlauncher.ru/news_26/modpack-system_5100.html','Папки сборок');
  const instructions = link('https://docs.fabricmc.net/ru_ru/players/installing-mods','Где найти папку модов');
  const voice = link('https://plasmovoice.com/','Справка Plasmo Voice');

  window.mountComfort = function(root,icon) {
    root.innerHTML = `
      <div class="cf-hero">
        <img src="assets/comfort.png" width="1672" height="941" alt="Иллюстрация к гайду. Игрок в наушниках и рыжий кот смотрят на закат над рекой.">
        <div class="cf-opening">
          <span class="cf-brow">Minecraft Java &nbsp;·&nbsp; 26.2</span>
          <h1>Minecraft без лишних хлопот</h1>
          <p>Хочешь видеть закат в отражении реки, слышать друзей у костра или просто играть плавнее? Выбери, что тебе нужно.</p>
          <b>На Irlyandia можно зайти и без модов.</b>
        </div>
      </div>
      <div class="cf-content">
        <section class="cf-picker" aria-labelledby="cf-select">
          <h2 id="cf-select">Что поставить</h2>
          <p>Мы проверили эти версии вместе на одном игровом профиле. Выбери вариант, и список файлов изменится.</p>
          <div class="cf-modes" role="group" aria-label="Подбор файлов">
            ${sets.map(([key,title])=>`<button type="button" aria-pressed="${key==='all'}" data-mode="${key}" aria-controls="cf-list">${title}</button>`).join('')}
          </div>
          <p id="cf-count" role="status" aria-live="polite"></p>
          <div id="cf-list">
            ${files.map(([id,name,version,note,path,filename])=>`<div class="cf-file" data-file="${id}">
              <div><h3>${name} <span>${version}</span></h3><p>${note}</p>
                <code>${id==='pack'?'shaderpacks':'mods'}/<wbr>${filename}</code></div>
              <a href="https://modrinth.com/${path}" target="_blank" rel="noopener noreferrer" aria-label="${name} ${version} на Modrinth, в новой вкладке">Modrinth ${icon('arrow',16)}</a>
            </div>`).join('')}
          </div>
        </section>
        <section class="cf-install">
          <h2>Как установить</h2>
          <p><strong>Fabric Loader</strong> запускает игру с модами. Его выбирают в лаунчере. <strong>Fabric API</strong> — отдельный файл для папки <code>mods</code>. Сам по себе он моды не запустит.</p>
          <div class="cf-modes cf-launchers" role="group" aria-label="Способ установки Fabric">
            <button type="button" aria-pressed="true" data-launcher="tl">TLauncher</button>
            <button type="button" aria-pressed="false" data-launcher="mc">Minecraft Launcher</button>
            <button type="button" aria-pressed="false" data-launcher="ready">Уже есть Fabric</button>
          </div>
          <ol>
            <li data-way="tl"><h3>Создай сборку в TLauncher</h3>
              <p>Нажми <strong>TL MODS → Создать</strong>. В поле «Тип версии» смени Forge на <strong>Fabric</strong>. Выбери Minecraft <strong>26.2</strong> и назови сборку, например, <code>Irlyandia</code>. Нажми «Создать».</p>
              <p>В списке версий появится сборка с твоим названием. Выбирай её при каждом запуске. Устанавливать второй лаунчер не нужно.</p>
              <p>Проверь вкладку «Моды». Если Fabric API уже добавлен для 26.2, второй экземпляр не скачивай.</p>
              <details><summary>В TL MODS нет Fabric 26.2</summary>
                <p>Сначала запусти обычную 26.2 до меню, закрой игру и TLauncher. Открой ${fabric}, выбери Client → Minecraft 26.2 → Loader 0.20.1. Укажи основную папку игры из настроек TLauncher и нажми Install. После открытия TLauncher найди в списке <code>fabric-loader</code> с версией 26.2.</p>
                <p>Если нужной версии в списке нет, проверь путь установки. Для ручного варианта на следующем шаге выбери «Уже есть Fabric».</p>
              </details>
              <p>${tl} · ${folders}</p>
            </li>
            <li data-way="mc" hidden><h3>Установи загрузчик</h3>
              <p>Запусти обычную 26.2 до главного меню. Закрой игру и Minecraft Launcher. Открой ${fabric}, выбери <strong>Client → Minecraft 26.2 → Loader 0.20.1</strong>, оставь галочку <strong>Create Profile</strong> и нажми <strong>Install</strong>.</p>
              <p>Снова открой лаунчер. В «Установках» найди появившийся профиль Fabric. Чтобы отделить моды от других сборок, в настройках профиля укажи для него свою папку игры.</p>
            </li>
            <li data-way="ready" hidden><h3>Проверь версию</h3>
              <p>Выбери профиль Fabric для Minecraft <strong>26.2</strong>. В нашем профиле стоит Fabric Loader 0.20.1. Если у тебя уже есть сборка с модами, проверь список перед добавлением файлов.</p>
            </li>
            <li><h3>Открой папку выбранного профиля</h3>
              <p>Запусти профиль Fabric один раз до главного меню и полностью закрой игру. Если нужно выбрать Java, укажи <strong>Java 25</strong>.</p>
              <p data-way="tl">В TLauncher нажми значок папки внизу справа. Открой <code>versions</code> и папку с названием созданной сборки. Для примера выше путь к модам будет таким — <code>versions/Irlyandia/mods</code>.</p>
              <p data-way="ready" hidden>Открой рабочую папку игры из настроек выбранного профиля. При ручной установке она часто общая для нескольких версий. У сборки TL MODS ищи её в <code>versions/имя_сборки</code>.</p>
              <p data-way="mc" hidden>В «Установках» нажми значок папки рядом с профилем Fabric. Если путь не менялся, на Windows папка игры обычно находится в <code>%AppData%/.minecraft</code>.</p>
              <p>${instructions} ${icon('arrow',15)}</p>
            </li>
            <li><h3>Разложи файлы по папкам</h3>
              <p>По ссылкам в подборке скачай недостающие файлы для <strong>Fabric 26.2</strong>. Перенеси выбранные <code>.jar</code> в <code>mods</code>.<span data-for="pack"> Архив Complementary положи в соседнюю папку <code>shaderpacks</code> без распаковки.</span> Если папки нет, создай её. Оставь только одну версию каждого мода.</p>
            </li>
            <li><h3>Запусти игру заново</h3>
              <p>Выбери тот же профиль Fabric и подключись к Irlyandia. Если добавил файлы при открытой игре, выйди из Minecraft полностью. Одного переподключения к серверу недостаточно.</p>
            </li>
          </ol>
        </section>
      </div>
      <section class="cf-settings" data-for="fps">
        <div><span class="cf-brow">В нашем профиле</span><h2>С чего начать настройку</h2>
          <p>Это значения из игры, с которыми мы зашли на сервер. Лимит кадров задаёт верхнюю границу. Реальная частота зависит от твоего компьютера.</p></div>
        <dl>
          <div><dt>Прорисовка</dt><dd>10 чанков</dd></div>
          <div><dt>Симуляция</dt><dd>10 чанков</dd></div>
          <div><dt>Лимит кадров</dt><dd>120 FPS</dd></div>
          <div><dt>VSync</dt><dd>Вкл.</dd></div>
          <div data-for="pack"><dt>Пресет</dt><dd>Medium</dd></div>
          <div data-for="pack"><dt>Дальность теней</dt><dd>128 блоков</dd></div>
        </dl>
      </section>
      <div class="cf-how">
        <section data-for="pack"><h2>Свет и вода</h2>
          <p>Открой меню Iris клавишей <kbd>I</kbd> или через настройки графики → «Наборы шейдеров». Выбери <strong>Complementary Reimagined</strong>, открой настройки набора и поставь <strong>Medium</strong>. Примени изменения.</p>
          <p>Для сравнения встань у воды и нажми <kbd>K</kbd> дважды с паузой. Увидишь мир без шейдеров и с ними. Если камера движется рывками, попробуй <strong>Low</strong> и прорисовку 8 чанков. Можно оставить только Sodium и Fabric API.</p>
        </section>
        <section data-for="talk"><h2>Голос рядом</h2>
          <p>После входа нажми латинскую <kbd>V</kbd>. Выбери микрофон и наушники, включи разговор по удержанию клавиши. Кнопку передачи проверь в настройках управления.</p>
          <p>Встаньте рядом с другом. У обоих должен быть Plasmo Voice. Если меню открывается, но связи нет, проверь отключение микрофона и попробуй <code>/vreconnect</code>. ${voice} ${icon('arrow',15)}</p>
        </section>
        <section data-for="smooth"><h2>Как проверить плавность</h2>
          <p>Пройдись по одному маршруту у спавна и пару раз плавно поверни камеру. Если на поворотах есть рывки, снизь дальность прорисовки до 8 чанков и повтори прогулку. Для сравнения меняй по одному параметру.</p>
        </section>
      </div>
      <div class="cf-help">
        <details><summary>Как понять, что запустился Fabric?</summary>
          <p>В главном меню проверь подпись с версией игры. Ещё один способ — после запуска открыть <code>logs/latest.log</code> и найти строку <code>Loading Minecraft 26.2 with Fabric Loader</code>. В нашем профиле указан загрузчик <strong>0.20.1</strong>. Сразу ниже перечислены загруженные моды. Публиковать журнал целиком не нужно.</p>
        </details>
        <details><summary>Игра закрывается при запуске</summary>
          <p>Проверь, что выбрал именно Fabric 26.2 и Java 25. В чистом профиле запусти сначала Fabric API, затем добавляй остальные моды по одному. Перед Iris поставь Sodium. Не смешивай файлы Fabric с Forge или NeoForge.</p>
        </details>
        <details><summary>Клавиши не открывают меню</summary>
          <p>В «Управлении» найди Iris или Plasmo Voice и проверь назначения. В нашем профиле используются латинские I, K и V. Если нужного раздела нет, проверь активную папку <code>mods</code>, состав выбранного набора и перезапусти клиент.</p>
        </details>
        <details data-for="pack"><summary>В списке нет Complementary</summary>
          <p>Открой папку наборов прямо из меню Iris. В ней должен лежать файл <code>ComplementaryReimagined_r5.9.3.zip</code>. Если он оказался в <code>mods</code> или в другой сборке, перенеси его сюда.</p>
        </details>
      </div>
      <aside class="cf-future">${icon('gem',26)}<div><h3>Свой лаунчер Irlyandia</h3>
        <p>В будущем хотим добавить в него эти моды и готовые настройки шейдеров. Планируем сохранить выбор за тобой. Уже сейчас можно играть с обычным клиентом.</p></div></aside>
      <div class="article-end">
        <a class="text-link" href="#/guides">${icon('back')}Все гайды</a>
        <a class="text-link" href="#/start">Как зайти на сервер ${icon('right')}</a>
      </div>`;
    const buttons = root.querySelectorAll('[data-mode]');
    function choose([key,,ids]) {
      const active = name => ids.includes(name);
      for (const button of buttons) button.setAttribute('aria-pressed',String(button.dataset.mode===key));
      for (const row of root.querySelectorAll('[data-file]')) row.hidden = !active(row.dataset.file);
      for (const part of root.querySelectorAll('[data-for]'))
        part.hidden = part.dataset.for==='smooth' ? key!=='smooth' : !active(part.dataset.for);
      const n = ids.length - Number(active('pack'));
      root.querySelector('#cf-count').textContent = n+' файла .jar в mods'+(active('pack')?'  ·  1 архив .zip в shaderpacks':'');
    }
    buttons.forEach((button,i)=>button.addEventListener('click',()=>choose(sets[i])));
    const launchers = root.querySelectorAll('[data-launcher]');
    for (const button of launchers) button.addEventListener('click',()=>{
      for (const entry of launchers) entry.setAttribute('aria-pressed',String(button===entry));
      for (const part of root.querySelectorAll('[data-way]'))
        part.hidden = part.dataset.way!==button.dataset.launcher;
    });
    choose(sets[0]);
  };
})();
