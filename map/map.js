(function () {
  'use strict';

  // These are positions in the illustration, independent of world coordinates.
  const places = [
    [480, 480, 'Компас под Древом', 'Здесь начинается прогулка. Чтобы вернуться на площадь из любой части сада, набери /spawn.'],
    [548, 528, 'Обсерватория', 'Поднимись по спирали вокруг Древа. С верхней площадки удобно рассмотреть сад.'],
    [712, 426, 'Восточный рынок', 'От компаса иди на восток. Там вдоль галереи стоят три дома с мастерскими.'],
    [252, 484, 'Фонарный грот', 'Ищи спуск в западной части сада. Внизу, у воды, находятся пристань и насосная.'],
    [552, 658, 'Водная лестница', 'На юге сада вода спускается по трём каскадам в канал. Лестница рядом с библиотекой.'],
    [306, 616, 'Кузница', 'На юго-западе, у пруда, стоит кузница. Здесь можно найти наковальню для ремонта.'],
    [654, 616, 'Библиотека', 'К югу от рынка загляни в переплётную мастерскую. В библиотеке есть место для зачарования.'],
    [516, 256, 'Арка в дикий мир', 'Пройди на север от площади. Арка перенесёт тебя в случайное место в мире выживания.'],
    [300, 288, 'Портал в Ад', 'На северной аллее сверни на запад. Портал стоит в базальтовом дворе.'],
    [660, 288, 'Портал в Край', 'На северной аллее сверни на восток. Ориентир у портала — жеода.'],
    [194, 924, 'Серебряный ключ', 'Выйди из сада на юг и поверни на запад. Через лес к источнику ведёт тропа над водой.']
  ];
  const number = i => String(i + 1).padStart(2, '0');
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const symbol = path => `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24"
    fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"
    stroke-linejoin="round"><path d="${path}"/></svg>`;
  const control = (type, label, icon) => `<button type="button" class="igmap-control"
    data-action="${type}" aria-label="${label}" title="${label}">${symbol(icon)}</button>`;

  window.mountGardenMap = function mountGardenMap(container) {
    const frame = document.createElement('div');
    frame.className = 'igmap';
    frame.innerHTML = `
      <div class="igmap-layout">
        <div class="igmap-view">
          <div class="igmap-canvas" tabindex="0" role="group"
               aria-label="Схема сада. Стрелки перемещают карту, плюс и минус меняют масштаб. Клавиша Home возвращает общий вид.">
            <div class="igmap-board">
              ${places.map(([x, y, name], i) => `
                <button class="igmap-pin" type="button" style="left:${x / 9.6}%;top:${y / 9.6}%"
                  data-id="${i}" tabindex="-1" aria-label="${name}" title="${name}">${number(i)}</button>`).join('')}
            </div>
          </div>
          <div class="igmap-north" aria-label="Север сверху">
            С
            <svg width="22" height="27" viewBox="0 0 22 27" aria-hidden="true">
              <path d="M11 1 1 25 11 19 21 25Z" fill="#42e2c4"/>
              <path d="M11 1 1 25 11 19Z" fill="#f3fcf8"/>
            </svg>
          </div>
          <div class="igmap-controls" role="group" aria-label="Масштаб карты">
            ${control('in', 'Приблизить', 'M5 12h14M12 5v14')}
            ${control('out', 'Отдалить', 'M5 12h14')}
            ${control('reset', 'Показать весь сад', 'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5')}
          </div>
        </div>
        <div class="igmap-panel">
          <div class="igmap-legend" role="group" aria-label="Места в саду">
            <div class="igmap-caption">Места в саду</div>
            ${places.map(([, , name], i) => `
              <button type="button" class="igmap-item" data-id="${i}">
                <span>${number(i)}</span>${name}${symbol('M9 6l6 6-6 6')}
              </button>`).join('')}
          </div>
          <div class="igmap-chooser">
            ${control('prev', 'Предыдущее место', 'M15 6l-6 6 6 6')}
            <div class="igmap-picker">
              <select aria-label="Выбери место в саду">
                ${places.map(([, , name], i) => `<option value="${i}">${number(i)}. ${name}</option>`).join('')}
              </select>
              ${symbol('M6 9l6 6 6-6')}
            </div>
            ${control('next', 'Следующее место', 'M9 6l6 6-6 6')}
          </div>
          <div class="igmap-details" role="status" aria-atomic="true">
            <strong></strong><p></p>
          </div>
        </div>
      </div>`;
    container.replaceChildren(frame);

    const canvas = frame.querySelector('.igmap-canvas');
    const board = frame.querySelector('.igmap-board');
    const picker = frame.querySelector('select');
    const pins = frame.querySelectorAll('.igmap-pin');
    const items = frame.querySelectorAll('.igmap-item');
    const closer = frame.querySelector('[data-action="in"]');
    const farther = frame.querySelector('[data-action="out"]');
    const title = frame.querySelector('.igmap-details strong');
    const details = frame.querySelector('.igmap-details p');
    let active = 0;
    let scale = 1;
    let cx = 0.5;
    let cy = 0.5;
    const maxScale = 4;
    const zoomFactor = 1.45;
    const size = () => Math.min(canvas.clientWidth, canvas.clientHeight - 22) * scale;

    function redraw() {
      const side = size();
      if (side <= 0) return;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      // The drawing has an extra forest border to fill the margins at any aspect ratio.
      const bounds = length => Math.max(0, Math.min(0.5, 1 - length / (2 * side), (scale - 1) * 0.55));
      const bx = bounds(w);
      const by = bounds(h);
      cx = clamp(cx, 0.5 - bx, 0.5 + bx);
      cy = clamp(cy, 0.5 - by, 0.5 + by);
      board.style.width = `${side}px`;
      board.style.height = `${side}px`;
      board.style.transform = `translate(${w / 2 - cx * side}px, ${h / 2 - cy * side}px)`;
      canvas.classList.toggle('igmap-zoomed', scale > 1);
      closer.disabled = scale >= maxScale;
      farther.disabled = scale <= 1;
    }

    function choose(index, bringIntoView = true) {
      active = (index + places.length) % places.length;
      const [x, y, name, description] = places[active];
      picker.selectedIndex = active;
      title.textContent = name;
      details.textContent = description;
      [pins, items].forEach(group => group.forEach((element, i) => {
        element.setAttribute('aria-pressed', String(i === active));
      }));
      if (bringIntoView && scale > 1) {
        cx = x / 960;
        cy = y / 960;
      }
      redraw();
    }

    function changeScale(next, x = 0, y = 0) {
      const before = size();
      scale = clamp(next, 1, maxScale);
      // Preserve the point under the cursor or the midpoint of a pinch.
      const delta = 1 / before - 1 / size();
      cx += x * delta;
      cy += y * delta;
      redraw();
    }

    function stepZoom(direction) {
      if (scale === 1 && direction > 0) {
        cx = places[active][0] / 960;
        cy = places[active][1] / 960;
      }
      changeScale(scale * zoomFactor ** direction);
    }

    picker.addEventListener('change', () => choose(picker.selectedIndex));
    frame.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button) return;
      if (button.hasAttribute('data-id')) {
        const isPin = button.classList.contains('igmap-pin');
        if (isPin && dragged && event.detail) return;
        choose(Number(button.dataset.id), !isPin);
        return;
      }
      switch (button.dataset.action) {
        case 'in': stepZoom(1); break;
        case 'out': stepZoom(-1); break;
        case 'reset': changeScale(1); break;
        case 'prev': choose(active - 1); break;
        case 'next': choose(active + 1); break;
      }
    });

    canvas.addEventListener('keydown', event => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const distance = 55 / size();
      switch (event.key) {
        case 'ArrowLeft': cx -= distance; break;
        case 'ArrowRight': cx += distance; break;
        case 'ArrowUp': cy -= distance; break;
        case 'ArrowDown': cy += distance; break;
        case '+': case '=': stepZoom(1); break;
        case '-': stepZoom(-1); break;
        case 'Home': changeScale(1); break;
        default: return;
      }
      event.preventDefault();
      redraw();
    });

    // Keep ordinary page scrolling available until the visitor focuses the map.
    canvas.addEventListener('wheel', event => {
      if (!event.deltaY || (!event.ctrlKey && !canvas.contains(document.activeElement))) return;
      if (!event.ctrlKey && ((scale === 1 && event.deltaY > 0) || (scale === maxScale && event.deltaY < 0))) return;
      event.preventDefault();
      const bounds = canvas.getBoundingClientRect();
      const factor = Math.exp(clamp(-event.deltaY * 0.002, -0.5, 0.5));
      changeScale(scale * factor, event.clientX - bounds.left - bounds.width / 2,
        event.clientY - bounds.top - bounds.height / 2);
    }, { passive: false });

    const touches = new Map();
    let dragged = false;
    let start;
    const gesture = () => {
      const [a, b = a] = touches.values();
      return {
        x: (a.clientX + b.clientX) / 2,
        y: (a.clientY + b.clientY) / 2,
        gap: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)
      };
    };
    canvas.addEventListener('pointerdown', event => {
      if (event.button !== 0 || touches.size >= 2) return;
      touches.set(event.pointerId, event);
      event.target.setPointerCapture(event.pointerId);
      dragged = touches.size === 2;
      start = gesture();
    });
    canvas.addEventListener('pointermove', event => {
      if (!touches.has(event.pointerId)) return;
      touches.set(event.pointerId, event);
      const next = gesture();
      const dx = next.x - start.x;
      const dy = next.y - start.y;
      if (!dragged && Math.hypot(dx, dy) < 5) return;
      dragged = true;
      canvas.classList.add('igmap-dragging');
      cx -= dx / size();
      cy -= dy / size();
      if (start.gap) {
        const rect = canvas.getBoundingClientRect();
        changeScale(scale * next.gap / start.gap, next.x - rect.left - rect.width / 2,
          next.y - rect.top - rect.height / 2);
      } else {
        redraw();
      }
      start = next;
    });
    function endGesture(event) {
      if (!touches.delete(event.pointerId)) return;
      if (touches.size) start = gesture();
      else canvas.classList.remove('igmap-dragging');
    }
    canvas.addEventListener('lostpointercapture', endGesture);
    canvas.addEventListener('pointerup', endGesture);
    canvas.addEventListener('pointercancel', endGesture);

    const observer = new ResizeObserver(() => {
      if (!canvas.isConnected) observer.disconnect();
      else redraw();
    });
    observer.observe(canvas);
    choose(0);
    return () => observer.disconnect();
  };
})();
