'use strict';
const S = MoonScheduler, WORDS = window.MOON_WORDS, SENTENCES = window.MOON_SENTENCES || [], KEY = 'turkish-moon-v1';
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid = () => crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
const fresh = name => ({id:uid(), name, cards:{}, history:{}, limit:10, audio:true});
let storageError = '', state, session = null, page = 1, query = '', filter = 'all', toastTimer;
try {
  const saved = localStorage.getItem(KEY);
  state = saved ? validate(JSON.parse(saved)) : {version:1, active:'', profiles:[fresh('Русалка')]};
  if (!state.active) state.active = state.profiles[0].id;
} catch (e) {
  storageError = 'Не удалось прочитать сохранение. Старые данные не перезаписаны. Экспортируйте их или откройте сайт в обычном режиме браузера.';
  state = {version:1, active:'', profiles:[fresh('Временный профиль')]}; state.active = state.profiles[0].id;
}
function profile() { return state.profiles.find(p => p.id === state.active); }
function validate(data) {
  if (data?.version !== 1 || !Array.isArray(data.profiles) || !data.profiles.length || data.profiles.length > 100) throw Error('Неверный формат копии');
  const ids = new Set(), words = new Set(WORDS.map(w => w.id));
  const plain = x => x && typeof x === 'object' && !Array.isArray(x) && Object.getPrototypeOf(x) === Object.prototype;
  data.profiles.forEach(p => {
    if (!plain(p) || typeof p.id !== 'string' || !p.id || ids.has(p.id) || typeof p.name !== 'string' || !p.name.trim() || p.name.length > 60 || !plain(p.cards) || !plain(p.history) || !Number.isInteger(p.limit) || p.limit < 0 || p.limit > 50 || typeof p.audio !== 'boolean') throw Error('Неверные данные профиля');
    ids.add(p.id);
    const validateCards = (table, allowed) => Object.entries(table).forEach(([id,c]) => {
      if (!allowed.has(id) || !plain(c)) throw Error('Неизвестное слово или предложение');
      for (const k of ['ease','interval','successes','lapses','reviews','last','due','introduced']) {
        if (!Number.isFinite(c[k]) || c[k] < 0 || c[k] > 1e14) throw Error('Некорректный прогресс');
      }
      if (c.ease < 1.3 || c.ease > 100 || c.interval > 365) throw Error('Некорректный интервал');
    });
    validateCards(p.cards, words);
    if (p.translations !== undefined) {
      if (!plain(p.translations) || Object.keys(p.translations).some(k => !['ruTr','trRu'].includes(k))) throw Error('Неверные направления перевода');
      const sentenceIds = new Set(SENTENCES.map(s => s.id));
      Object.values(p.translations).forEach(table => {
        if (!plain(table)) throw Error('Неверный прогресс предложений');
        validateCards(table, sentenceIds);
      });
    }
    if (p.listeningCards !== undefined) {
      if (!plain(p.listeningCards)) throw Error('Неверный прогресс аудирования');
      validateCards(p.listeningCards, new Set(SENTENCES.map(s => s.id)));
    }
    Object.entries(p.history).forEach(([key,h]) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(key) || !plain(h) || !Number.isInteger(h.total) || !Number.isInteger(h.correct) || h.correct < 0 || h.total < h.correct || h.total > 1e7) throw Error('Некорректная история');
    });
  });
  if (data.active && !ids.has(data.active)) throw Error('Не найден активный профиль');
  return data;
}
function save() {
  if (storageError) { toast('Сохранение недоступно. Скачайте резервную копию!'); return false; }
  try { localStorage.setItem(KEY, JSON.stringify(state)); return true; }
  catch (e) { storageError = 'Браузер не разрешает сохранить прогресс. Скачайте резервную копию перед закрытием.'; toast(storageError); return false; }
}
function toast(text) { $('#toast').textContent = text; $('#toast').classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => $('#toast').classList.remove('show'), 5500); }
function dueCards() { return WORDS.filter(w => profile().cards[w.id]?.due <= Date.now()).sort((a,b) => profile().cards[a.id].due - profile().cards[b.id].due); }
function stats() {
  const p = profile(), cards = Object.values(p.cards), today = S.dayKey();
  return {due:dueCards().length, started:cards.length, learned:cards.filter(c => c.interval >= 21 && c.successes >= 3).length, newCount:Math.min(p.limit, WORDS.length-cards.length), today:p.history[today]?.total || 0};
}
function streak() {
  let n = 0, d = new Date();
  if (!profile().history[S.dayKey(d.getTime())]?.total) d.setDate(d.getDate()-1);
  while (profile().history[S.dayKey(d.getTime())]?.total) { n++; d.setDate(d.getDate()-1); }
  return n;
}
const art = `<svg viewBox="0 0 440 350" aria-hidden="true"><defs><linearGradient id="sea" x2="0" y2="1"><stop stop-color="#67b6a8"/><stop offset="1" stop-color="#188382"/></linearGradient></defs><circle cx="230" cy="150" r="116" fill="#cee5d8"/><circle cx="258" cy="105" r="55" fill="#fff8dc"/><circle cx="280" cy="87" r="49" fill="#cee5d8"/><g fill="#8bb7a1"><path d="m126 88 3 8 8 3-8 3-3 8-3-8-8-3 8-3Z"/><path d="m328 133 3 8 8 3-8 3-3 8-3-8-8-3 8-3Z"/><circle cx="166" cy="61" r="2"/><circle cx="321" cy="70" r="2"/><circle cx="102" cy="156" r="2"/></g><path d="M71 236q45-38 95-10t92 0 114 0v51H71Z" fill="#afd5c5"/><path d="M61 257q47-30 99-7t98-1 126-2v48H61Z" fill="#85bfae"/><path d="M218 146q-28-31-36-4t9 48l-27 25 30 13 17-38q-4-12 7-44" fill="#175c60"/><path d="M214 147q17 16 2 43l-8 15-24-9 10-18-4-21Z" fill="#eed3b1"/><path d="m189 194 25 9q5 18 25 29t-3 41q-12 7-30 0l-20 16-10-8 18-28q10-5 22-4l-21-18q-18-12-6-37" fill="url(#sea)"/><path d="M206 271q-31-4-35 22 19 1 35-22m0 0q13 23 36 19-9-21-36-19" fill="#126e73"/><path d="m207 169 20 14 23-10" fill="none" stroke="#eed3b1" stroke-width="9" stroke-linecap="round"/><path d="m233 168 23-8 7 23-24 7Z" fill="#fff9e6" stroke="#6a9d8d" stroke-width="2"/><path d="m248 163 7 23" stroke="#6a9d8d"/><path d="M82 288q46-23 95-5t96-1 91 0" fill="none" stroke="#e4f1e9" stroke-width="3"/></svg><span class="art-caption">HER GÜN BİRAZ DAHA · КАЖДЫЙ ДЕНЬ ЧУТЬ БОЛЬШЕ</span>`;
function render() {
  const route = location.hash.slice(1) || 'home';
  document.querySelectorAll('nav a').forEach(a => a.classList.toggle('active', a.hash === `#${route}`));
  let content = route === 'listen-gist' && window.MoonListening ? MoonListening.render() : route.startsWith('sentences-') && window.MoonTranslation ? MoonTranslation.render(route) : route === 'dictionary' ? dictionary() : route === 'settings' ? settings() : route === 'about' ? about() : route === 'study' && session ? study() : home();
  $('#app').innerHTML = (storageError ? `<div class="notice" role="alert">${esc(storageError)} <button class="btn" data-action="export">Скачать копию</button></div>` : '') + content;
  if (route === 'home' || !location.hash) {
    $('.mode-grid')?.insertAdjacentHTML('beforeend', `<a class="mode" href="#listen-gist"><span class="mode-icon">◉</span><h3>Послушай и пойми</h3><p>Прослушайте предложение и выберите его смысл из четырёх вариантов.</p><span class="tag">Смысл и грамматика на слух</span><span class="arrow">↗</span></a>`);
    $('.mode-grid')?.insertAdjacentHTML('beforeend', `<a class="mode" href="#sentences-ruTr"><span class="mode-icon">⇢</span><h3>С русского на турецкий</h3><p>Переведите предложение, сравните с образцом и разберите грамматику.</p><span class="tag">Самопроверка · ${SENTENCES.length} предложений</span><span class="arrow">↗</span></a><a class="mode" href="#sentences-trRu"><span class="mode-icon">⇠</span><h3>С турецкого на русский</h3><p>Проверьте понимание предложения и сравните свой перевод с образцом.</p><span class="tag">Самопроверка · ${SENTENCES.length} предложений</span><span class="arrow">↗</span></a>`);
  }
}
function home() {
  const s = stats();
  return `<section class="hero"><div class="hero-copy"><div class="eyebrow">ТВОЯ МАЛЕНЬКАЯ ТУРЕЦКАЯ ПРИВЫЧКА</div><h1>Слово за словом —<br>ближе к Турции.</h1><p>Merhaba! Новые слова, знакомые смыслы и немного лунной магии. Начнём с короткого занятия?</p><button class="btn primary" data-start="cards">Начать занятие <span>↗</span></button> <span class="muted" style="font-size:11px">&nbsp; 5–10 минут для себя</span></div><div class="hero-art">${art}</div></section>
  <section class="stats" aria-label="Ваш прогресс"><div class="stat"><span class="stat-icon">↻</span><small>Пора повторить</small><strong>${s.due}</strong><small>слов ждут встречи</small></div><div class="stat"><span class="stat-icon">＋</span><small>Новых за тур — до</small><strong>${s.newCount}</strong><small>число туров не ограничено</small></div><div class="stat"><span class="stat-icon">✧</span><small>Закреплено</small><strong>${s.learned}<small> / ${WORDS.length}</small></strong><small>интервал от 21 дня</small></div><div class="stat"><span class="stat-icon">☼</span><small>Дней подряд</small><strong>${streak()}</strong><small>сегодня ответов: ${s.today}</small></div></section>
  <section><div class="section-head"><h2>Как будем учиться?</h2><small>Сначала повторы, потом новое</small></div><div class="mode-grid"><button class="mode" data-start="cards"><span class="mode-icon">▱</span><h3>Вспомнить по карточке</h3><p>Попробуйте вспомнить перевод до того, как перевернёте карточку.</p><span class="tag">Мягкий старт</span><span class="arrow">↗</span></button><button class="mode" data-start="write"><span class="mode-icon">✎</span><h3>Написать по-турецки</h3><p>Вспомните слово без подсказок. Буквы ı, ş и ğ — под рукой.</p><span class="tag">Активное вспоминание</span><span class="arrow">↗</span></button><button class="mode" data-start="listen"><span class="mode-icon">♫</span><h3>Услышать и написать</h3><p>Послушайте турецкое слово и запишите его. Нужен голос tr-TR.</p><span class="tag">Слушаем внимательно</span><span class="arrow">↗</span></button></div></section><aside class="bottom-note"><span>✦</span><div><strong>Не зубрить, а вспоминать.</strong> Мы вернём слово, когда придёт время повторения. Ошибаться нормально: трудные слова встретятся раньше. <a href="#about">Подробнее →</a></div></aside>`;
}
function status(c) { return !c ? 'Новое' : c.interval >= 21 && c.successes >= 3 ? 'Закреплено' : 'В процессе'; }
function dictionary() {
  const items = WORDS.filter(w => (!query || `${w.tr} ${w.ru} ${w.pos}`.toLocaleLowerCase('ru').includes(query.toLocaleLowerCase('ru')) || w.tr.toLocaleLowerCase('tr').includes(query.toLocaleLowerCase('tr'))) && (filter === 'all' || (filter === 'new' ? !profile().cards[w.id] : filter === 'due' ? profile().cards[w.id]?.due <= Date.now() : status(profile().cards[w.id]) === 'Закреплено')));
  const pages = Math.max(1,Math.ceil(items.length/30)); page = Math.min(page,pages);
  return `<div class="page-title"><div class="eyebrow">ВАША КОЛЛЕКЦИЯ</div><h1>Словарь</h1><p class="muted">${WORDS.length} слова из юнитов 1–4 Yedi İklim B2. Найдено: ${items.length}.</p></div><div class="toolbar"><input type="search" id="search" placeholder="Слово на турецком или русском…" aria-label="Поиск в словаре" value="${esc(query)}"><select id="filter" aria-label="Фильтр слов">${[['all','Все слова'],['new','Новые'],['due','Пора повторить'],['learned','Закреплённые']].map(([v,t]) => `<option value="${v}" ${filter===v?'selected':''}>${t}</option>`).join('')}</select></div><div class="word-list">${items.slice((page-1)*30,page*30).map(w => {
    const c = profile().cards[w.id];
    return `<article class="word-row"><div><strong lang="tr">${esc(w.tr)}</strong><small>${esc(w.pos)} · ${status(c)}</small>${c ? `<small>Повтор: ${new Date(c.due).toLocaleString('ru-RU',{dateStyle:'short',timeStyle:'short'})}</small>` : ''}</div><p>${esc(w.ru)}</p><div class="row"><button class="btn" data-speak="${w.id}" aria-label="Послушать ${esc(w.tr)}">♫</button>${!c ? `<button class="btn" data-known="${w.id}">Уже знаю</button>` : ''}</div></article>`;
  }).join('') || '<div class="empty">Ничего не найдено. Попробуйте другой запрос.</div>'}</div><div class="pagination"><button class="btn" data-page="-1" ${page===1?'disabled':''}>←</button><span>${page} / ${pages}</span><button class="btn" data-page="1" ${page===pages?'disabled':''}>→</button></div><p class="hint">«Уже знаю» пропускает первое изучение и назначает проверку через 4 дня. Слово считается закреплённым только после успешных повторений.</p>`;
}
function settings() {
  const p = profile();
  const week = Array.from({length:7},(_,i) => { const d = new Date(); d.setDate(d.getDate()-6+i); const n = p.history[S.dayKey(d.getTime())]?.total || 0; return `<div class="day">${n}<i style="height:${Math.min(85,8+n*3)}px"></i>${d.toLocaleDateString('ru',{weekday:'short'})}</div>`; }).join('');
  return `<div class="narrow"><div class="page-title"><div class="eyebrow">СВОЙ РИТМ, СВОЙ ПУТЬ</div><h1>Мой профиль</h1></div>
  <section class="panel"><h2>Кто сегодня учится?</h2><label for="profiles">Локальный профиль</label>
  <div class="row"><select id="profiles">${state.profiles.map(x => `<option value="${esc(x.id)}" ${p.id===x.id?'selected':''}>${esc(x.name)}</option>`).join('')}</select><button class="btn" data-action="new-profile">＋ Новый профиль</button></div>
  <p class="hint">У каждого профиля — свои слова и расписание. Это не защищённые паролем аккаунты.</p>
  <form id="preferences"><div class="field"><label for="name">Ваше имя</label><input id="name" name="name" value="${esc(p.name)}" maxlength="60" required></div>
  <div class="field"><label for="limit">Новых слов за тур — до (0–50)</label><input id="limit" name="limit" type="number" min="0" max="50" value="${p.limit}" required><p class="hint">По умолчанию тур — 10 слов, сначала срочные повторы, затем новые. Можно проходить сколько угодно туров подряд. 0 — только повторы.</p></div>
  <div class="checkline"><input id="audio" name="audio" type="checkbox" ${p.audio?'checked':''}><label for="audio">Разрешить озвучивание</label></div><button class="btn primary" type="submit">Сохранить настройки</button></form></section>
  <section class="panel"><h2>Последние семь дней</h2><p class="muted">Количество ответов, а не уникальных слов.</p><div class="week">${week}</div></section>
  <section class="panel"><h2>Ваш прогресс — у вас</h2><p>Данные хранятся только в этом браузере. При очистке данных сайта они исчезнут. Регулярно скачивайте копию, особенно перед сменой устройства.</p><div class="row"><button class="btn primary" data-action="export">↓ Скачать резервную копию</button><button class="btn" data-action="import">↑ Загрузить копию</button><input type="file" id="backup-file" accept=".json,application/json" hidden></div><p class="hint">Копия содержит все профили. При импорте они добавляются отдельно, без замены текущих. Автоматической синхронизации между устройствами нет.</p></section></div>`;
}
function about() {
  return `<div class="narrow about"><div class="page-title"><div class="eyebrow">ОСМЫСЛЕННОЕ ОБУЧЕНИЕ</div><h1>Меньше зубрёжки.<br>Больше вспоминания.</h1></div>
  <section class="panel"><h2>Как устроено занятие</h2><ol>
  <li>По умолчанию каждый тур — до 10 слов: сначала самые срочные повторы, затем новые, случайно выбранные из всего неизученного словаря. Количество туров в день не ограничено. После завершения нажмите «Следующий тур» — ждать не нужно.</li>
  <li>Количество новых слов за тур можно изменить в профиле. 0 — только повторы. Уже отвеченные слова вернутся по расписанию, а не сразу в следующем туре.</li>
  <li>В карточках сначала вспомните ответ самостоятельно. «Трудно» означает, что вы всё-таки вспомнили. Если не вспомнили — «Снова».</li>
  <li>После ошибки в написании введите правильный ответ. Ошибка всё равно назначает раннее повторение: перепечатать — не значит вспомнить.</li>
  <li>«Снова» — повтор этого слова через 10 минут, а не обязательный перерыв в занятиях. Первое успешное вспоминание — через день, «Легко» — через 4 дня. Следующие интервалы растут с учётом ответов; максимум — год.</li>
  <li>Закреплённые слова: не менее 3 успешных ответов подряд и интервал от 21 дня. Их всё равно нужно повторять.</li></ol>
  <p>Используется прозрачный упрощённый алгоритм по мотивам SM-2, а не FSRS и не точная модель вашей памяти. Он не гарантирует определённый процент запоминания. Пропуски не обнуляют прогресс.</p></section>
  <section class="panel"><h2>Что взято из референсов</h2><ul><li><a href="https://docs.ankiweb.net/deck-options.html" target="_blank" rel="noopener">Anki</a>: интервалы, приоритет повторов, честная оценка трудности и дозирование новых слов.</li><li><a href="https://help.quizlet.com/hc/en-us/articles/360030986971-Studying-with-Learn" target="_blank" rel="noopener">Quizlet Learn</a>: сочетание карточек и письменного воспроизведения, исправление ошибок.</li><li><a href="https://duocards.com/en/" target="_blank" rel="noopener">DuoCards</a>: короткие занятия и личная коллекция слов.</li></ul>
  <p>Для турецкого важны отдельные буквы: i ≠ ı, s ≠ ş, g ≠ ğ. Проверка учитывает турецкий регистр, но не прощает замену букв. Пробелы и регистр не мешают правильному ответу.</p><p>Озвучивание — системный синтез речи, не запись носителя. Голос tr-TR зависит от устройства. Если его нет, используйте карточки и написание; установка турецкого голоса в ОС может помочь.</p></section>
  <section class="panel"><h2>Предложения и самопроверка</h2><p>${SENTENCES.length} авторских пар предложений — по одной на каждое слово словаря. Это не цитаты из учебника. Два направления перевода используют те же пары, но отдельное расписание; оценки не меняют прогресс карточек слов.</p><p>Переведите предложение, затем покажите образец и разбор. Образец — не единственно допустимый перевод. По смыслу и грамматике оцените свой ответ сами.</p><p>Учтены конструкции тем 1–4: косвенная речь, причастия (в том числе -mış), деепричастия и временные конструкции. Возвратный и страдательный залоги включены дополнительно по запросу. Исходные леммы всех турецких слов проверены по словарю; разрешены их грамматические формы и образование залогов. Корпус подготовлен с помощью ИИ: проверка покрытия и словарного состава не заменяет независимую экспертную проверку преподавателем.</p></section>
  <section class="panel"><h2>Послушай и пойми</h2><p>Прослушайте предложение до конца и выберите наиболее точный смысл из четырёх русских вариантов. Турецкий текст и разбор появятся после ответа. Верный ответ назначает обычное повторение, ошибка — через 10 минут; можно сразу учить другие предложения. Прогресс этого упражнения отдельный.</p><p>Можно слушать повторно и медленнее. Нужны включённое озвучивание и доступный голос tr-TR на устройстве. Готовые аудиозаписи пока не добавлялись.</p></section>
  <section class="panel"><h2>О словаре и приватности</h2><p>Источник: «B2_1 Лексика.xlsx», ${WORDS.length} слов, юниты 1–4. Словарь составлен по скану; возможны единичные пропуски. У многозначных слов значения объединены. Предложения для упражнений составлены отдельно; видео не добавлялись.</p><p>Сервера с профилями, аналитики и регистрации нет. Google Fonts может загружать шрифты; при отсутствии сети используются системные. Синтез речи может зависеть от онлайн-сервисов ОС.</p></section></div>`;
}
function start(mode) {
  if (mode === 'listen' && (!profile().audio || !turkishVoice())) { toast('Для аудирования включите звук и установите турецкий голос tr-TR. Пока выберите написание или карточки.'); return; }
  const queue = S.buildQueue(WORDS, profile().cards, profile().limit);
  session = {mode, queue, index:0, done:0, correct:0, revealed:false, checked:false, wrong:false, corrected:false};
  location.hash = 'study'; render();
}
function study() {
  const x = session, w = x.queue[x.index];
  if (!w) {
    const canContinue = S.buildQueue(WORDS, profile().cards, profile().limit).length > 0;
    return `<div class="narrow panel empty"><div class="serif">☾</div><h2>${x.done ? 'Ещё немного ближе к цели' : 'На сейчас всё!'}</h2><p>${x.done ? `Ответов: ${x.done}. Успешных: ${x.correct}.` : 'Новых слов и повторов на эту минуту нет.'}</p><p class="muted">${canContinue ? 'Можно сразу начать следующий тур. Количество туров в день не ограничено.' : 'Доступных новых слов и срочных повторов нет. Расписание сохранено.'}</p>${nextDueText()}<div class="row" style="justify-content:center"><a class="btn" href="#home">На главную</a>${canContinue ? `<button class="btn primary" data-start="${x.mode}">Следующий тур →</button>` : ''}</div></div>`;
  }
  const c = profile().cards[w.id], reverse = x.mode === 'cards' && (c?.reviews || 0)%2 === 1;
  const prompt = x.mode === 'listen' ? 'Послушайте и запишите слово' : x.mode === 'write' || reverse ? w.ru : w.tr;
  return `<div class="narrow"><div class="row spread study-top"><a href="#home" class="muted">← Закончить позже</a><span class="tag">${{cards:'Карточки',write:'Написание',listen:'Аудирование'}[x.mode]} · ${x.index+1} / ${x.queue.length}</span></div><div class="progress-track"><span style="width:${x.index/x.queue.length*100}%"></span></div><section class="panel flashcard"><div class="eyebrow">${c ? 'ВРЕМЯ ВСПОМНИТЬ' : 'НОВОЕ СЛОВО'}</div><div class="prompt" ${x.mode==='cards'&&!reverse?'lang="tr"':''}>${esc(prompt)}</div>${x.mode==='listen' || x.mode==='cards'&&!reverse ? `<button class="btn quiet" data-speak="${w.id}">♫ Послушать</button>` : ''}${x.mode==='cards' ? x.revealed ? `<div class="translation">${esc(reverse?w.tr:w.ru)}</div><small>${esc(w.pos)}</small>${reverse?`<button class="btn quiet" data-speak="${w.id}">♫ Послушать</button>`:''}${ratings(c)}` : `<p class="hint">Сначала произнесите ответ про себя или вслух.</p><button class="btn primary" data-action="reveal">Показать ответ</button>` : written(w,c)}</section><p class="hint">${x.mode==='cards' ? 'Отвечайте честно: «Снова», если не вспомнили. «Легко» — только если ответ пришёл сразу.' : 'Введите турецкое слово целиком, с правильными буквами. Перевод может содержать несколько значений.'}</p></div>`;
}
function ratings(c) {
  return `<div class="rating-grid">${[['again','Снова'],['hard','Трудно'],['good','Помню'],['easy','Легко']].map(([v,t]) => `<button class="btn ${v==='good'?'primary':''}" data-rate="${v}">${t}<small>${v==='again'?'10 минут':`${S.schedule(c,v).interval} дн.`}</small></button>`).join('')}</div>`;
}
function written(w,c) {
  const x = session;
  if (x.checked && !x.wrong) return `<div class="feedback">Верно! <strong lang="tr">${esc(w.tr)}</strong><br>${esc(w.ru)}</div>${ratings(c)}`;
  if (x.checked && x.wrong && x.corrected) return `<div class="feedback error">Исправление принято. Слово вернётся через 10 минут.</div><button class="btn primary" data-rate="again">Дальше →</button>`;
  return `${x.wrong ? `<div class="feedback error">Правильный ответ: <strong lang="tr">${esc(w.tr)}</strong><br>${esc(w.ru)}<br>Напишите его ещё раз для закрепления.</div>` : ''}<form id="answer-form" class="answer-form"><label for="answer">${x.wrong?'Введите правильный ответ':'Ваш ответ по-турецки'}</label><input id="answer" lang="tr" autocomplete="off" autocapitalize="none" spellcheck="false" aria-describedby="keyboard-help" required autofocus>
  <p class="hint" id="keyboard-help">Пишите с клавиатуры. Кнопки ниже — дополнительные буквы, если нет турецкой раскладки.</p>
  <div class="keyboard" aria-label="Дополнительные турецкие буквы">${['ç','ğ','ı','ö','ş','ü','â','î','û'].map(c => `<button type="button" data-letter="${c}">${c}</button>`).join('')}</div><button class="btn primary" type="submit">${x.wrong?'Закрепить':'Проверить'}</button>${!x.wrong?'<button type="button" class="btn quiet" data-action="dont-know">Не знаю</button>':''}</form>`;
}
function nextDueText() {
  const times = Object.values(profile().cards).map(c => c.due).filter(t => t>Date.now());
  return times.length ? `<p class="hint">Ближайший повтор: ${new Date(Math.min(...times)).toLocaleString('ru-RU')}.</p>` : '';
}
function rate(rating) {
  const x = session;
  if (!x || !x.queue[x.index] || !['again','hard','good','easy'].includes(rating)) return;
  if (x.mode==='cards' ? !x.revealed : !x.checked || (x.wrong && (!x.corrected || rating!=='again'))) return;
  const w = x.queue[x.index], p = profile(), now = Date.now(), previous = p.cards[w.id];
  p.cards[w.id] = {...S.schedule(previous,rating,now),introduced:previous?.introduced ?? now};
  const day = S.dayKey(now); p.history[day] ||= {total:0,correct:0};
  p.history[day].total++; if (rating!=='again') { p.history[day].correct++; x.correct++; }
  x.done++; x.index++; x.revealed=false; x.checked=false; x.wrong=false; x.corrected=false;
  save(); render(); $('#answer')?.focus();
}
function turkishVoice() { return 'speechSynthesis' in window ? speechSynthesis.getVoices().find(v => /^tr(?:-|_|$)/i.test(v.lang)) : null; }
function speak(id) {
  const w = WORDS.find(w => w.id === id), voice = turkishVoice();
  if (!profile().audio) return toast('Озвучивание отключено в профиле.');
  if (!w || !voice) return toast('Турецкий голос пока недоступен. Установите голос tr-TR в системе или попробуйте другой браузер.');
  speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(w.tr); u.lang = 'tr-TR'; u.voice=voice; u.rate=.85;
  u.onerror = () => toast('Не удалось воспроизвести речь. Проверьте звук и доступность голоса.'); speechSynthesis.speak(u);
}
if ('speechSynthesis' in window) speechSynthesis.getVoices();
function exportBackup() {
  const blob = new Blob([JSON.stringify({...state,exportedAt:new Date().toISOString()},null,2)],{type:'application/json'});
  const url = URL.createObjectURL(blob), a = document.createElement('a'); a.href=url; a.download=`turkish-moon-${S.dayKey()}.json`; a.click(); setTimeout(()=>URL.revokeObjectURL(url),1000);
}
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.start) return start(b.dataset.start);
  if (b.dataset.speak) return speak(b.dataset.speak);
  if (b.dataset.rate) return rate(b.dataset.rate);
  if (b.dataset.page) { page+=Number(b.dataset.page); render(); window.scrollTo(0,0); return; }
  if (b.dataset.letter) { const i=$('#answer'); const start=i.selectionStart, end=i.selectionEnd; i.setRangeText(b.dataset.letter,start,end,'end'); i.focus(); return; }
  if (b.dataset.known) {
    const p=profile(), now=Date.now(); p.cards[b.dataset.known]={...S.schedule(null,'easy',now),introduced:now}; save(); render(); toast('Проверим это слово через 4 дня.'); return;
  }
  switch (b.dataset.action) {
    case 'reveal': session.revealed=true; render(); break;
    case 'dont-know': session.checked=true; session.wrong=true; render(); $('#answer')?.focus(); break;
    case 'export': exportBackup(); break;
    case 'import': $('#backup-file').click(); break;
    case 'new-profile': {
      const name=prompt('Имя нового локального профиля:'); if (!name?.trim()) return;
      if(state.profiles.length>=100) return toast('Максимум 100 профилей.');
      const p=fresh(name.trim().slice(0,60)); state.profiles.push(p); state.active=p.id; session=null; save(); render(); break;
    }
  }
});
document.addEventListener('submit', e => {
  e.preventDefault();
  if (e.target.id==='preferences') {
    const name=$('#name').value.trim(), limit=Number($('#limit').value);
    if (!name || !Number.isInteger(limit) || limit<0 || limit>50) return toast('Проверьте имя и лимит слов.');
    Object.assign(profile(),{name,limit,audio:$('#audio').checked}); save(); render(); toast('Настройки сохранены.');
  }
  if (e.target.id==='answer-form') {
    const w=session.queue[session.index], ok=S.normalize($('#answer').value)===S.normalize(w.tr);
    if (session.wrong) { if (!ok) return toast('Перепишите правильное слово с учётом турецких букв.'); session.corrected=true; }
    else { session.checked=true; session.wrong=!ok; }
    render(); $('#answer')?.focus();
  }
});
document.addEventListener('input', e => {
  if (e.target.id==='search') {
    const position=e.target.selectionStart; query=e.target.value; page=1; render(); $('#search').focus(); $('#search').setSelectionRange(position,position);
  }
});
document.addEventListener('change', async e => {
  if(e.target.id==='filter') { filter=e.target.value; page=1; render(); }
  if(e.target.id==='profiles') { state.active=e.target.value; session=null; save(); render(); }
  if(e.target.id==='backup-file') {
    const file=e.target.files[0]; if(!file) return;
    try {
      if(file.size>10*1024*1024) throw Error('Файл больше 10 МБ');
      const data=validate(JSON.parse(await file.text()));
      if(state.profiles.length+data.profiles.length>100) throw Error('Слишком много профилей');
      if(!confirm(`Добавить профили из копии (${data.profiles.length})? Текущие останутся на месте.`)) return;
      const imported=data.profiles.map(p=>({...p,id:uid(),name:`${p.name.slice(0,48)} (копия)`}));
      state.profiles.push(...imported); state.active=imported[0].id; session=null; save(); render(); toast('Копия загружена в отдельные профили.');
    } catch(error) { toast(`Импорт отменён: ${error.message}`); }
  }
});
window.addEventListener('hashchange',()=>{ render(); window.scrollTo(0,0); });
window.addEventListener('storage',e=>{
  if(e.key===KEY) { storageError='Прогресс изменился в другой вкладке. Экспортируйте текущую копию при необходимости и перезагрузите страницу перед продолжением.'; render(); }
});
render();
