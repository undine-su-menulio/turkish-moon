/* Authored sentence pairs, self-assessment and independent directional schedules. */
(function () {
  let lesson = null;
  const directions = {ruTr:{source:'ru',target:'tr',label:'Русский → турецкий'},trRu:{source:'tr',target:'ru',label:'Турецкий → русский'}};
  function table(direction) {
    const p = profile();
    p.translations ||= {};
    p.translations[direction] ||= {};
    return p.translations[direction];
  }
  function start(direction) {
    const cards = table(direction);
    lesson = {direction,profileId:profile().id,queue:S.buildQueue(SENTENCES,cards,profile().limit),index:0,done:0,correct:0,answer:'',revealed:false,unknown:false};
  }
  function keyboard() {
    return `<p class="hint" id="sentence-keyboard-help">Пишите с клавиатуры. Кнопки ниже — дополнительные буквы, если нет турецкой раскладки.</p><div class="keyboard" aria-label="Дополнительные турецкие буквы">${['ç','ğ','ı','ö','ş','ü','â','î','û'].map(c=>`<button type="button" data-sentence-letter="${c}">${c}</button>`).join('')}</div>`;
  }
  function renderTranslation(route) {
    const direction = route.slice('sentences-'.length);
    if (!directions[direction]) return '<div class="panel"><h1>Направление не найдено</h1><a href="#home">На главную</a></div>';
    if (!lesson || lesson.direction!==direction || lesson.profileId!==profile().id) start(direction);
    const x = lesson, d = directions[direction], example=x.queue[x.index], cards=table(direction);
    const header = `<div class="narrow"><div class="row spread study-top"><a href="#home" class="muted">← На главную</a><span class="tag">${d.label} · самопроверка</span></div><p class="hint">${SENTENCES.length} пар предложений — по одной на каждое слово словаря. В обоих направлениях используются те же пары; прогресс направлений отдельный.</p>`;
    if (!example) {
      const available = S.buildQueue(SENTENCES,cards,profile().limit).length > 0;
      const times=Object.values(cards).map(c=>c.due).filter(t=>t>Date.now());
      return `${header}<section class="panel empty"><h2>${x.done?'Тур завершён':'На сейчас всё'}</h2><p>Ответов: ${x.done}. По вашей оценке успешных: ${x.correct}.</p><p>${available?'Можно сразу продолжить следующим туром.':'Новых предложений и срочных повторов пока нет.'}</p>${times.length?`<p class="hint">Ближайший повтор: ${new Date(Math.min(...times)).toLocaleString('ru-RU')}.</p>`:''}<div class="row" style="justify-content:center">${available?'<button class="btn primary" data-translation-next>Следующий тур →</button>':''}<a class="btn" href="#sentences-${direction==='ruTr'?'trRu':'ruTr'}">Обратное направление</a></div></section></div>`;
    }
    const c = cards[example.id];
    return `${header}<div class="row spread"><small>${x.index+1} / ${x.queue.length}</small><span class="tag">${esc(example.grammar)}</span></div><div class="progress-track"><span style="width:${x.index/x.queue.length*100}%"></span></div>
    <section class="panel"><h1 class="sentence-prompt" lang="${d.source}">${esc(example[d.source])}</h1><p class="hint">Переведите ${direction==='ruTr'?'на турецкий':'на русский'}. Другой порядок слов или равноценная формулировка могут быть правильными.</p>
    ${x.revealed?`<div class="translation-answer"><h3>Ваш перевод</h3><p lang="${d.target}">${esc(x.answer||'Не знаю')}</p></div><div class="feedback"><h3>Один из возможных переводов</h3><p lang="${d.target}">${esc(example[d.target])}</p><p><strong>Целевое слово:</strong> <span lang="tr">${esc(example.target)}</span> — ${esc(WORDS.find(w=>w.id===example.id).ru)}</p><p><strong>Разбор:</strong> ${esc(example.note)}</p></div><p class="hint">Это самопроверка, не автоматический вердикт. Оцените смысл и грамматику. «Трудно» — перевели верно, но с усилием; не смогли — «Снова».</p><div class="rating-grid">${[['again','Снова'],['hard','Трудно'],['good','Получилось'],['easy','Легко']].map(([v,t])=>`<button class="btn ${v==='good'?'primary':''}" data-sentence-rate="${v}" ${x.unknown&&v!=='again'?'disabled':''}>${t}<small>${v==='again'?'10 минут':S.schedule(c,v).interval+' дн.'}</small></button>`).join('')}</div>`:
    `<form id="translation-form"><label for="sentence-answer">Ваш перевод ${direction==='ruTr'?'по-турецки':'по-русски'}</label><textarea id="sentence-answer" lang="${d.target}" rows="4" autocomplete="off" spellcheck="false" ${direction==='ruTr'?'aria-describedby="sentence-keyboard-help"':''} required>${esc(x.answer)}</textarea>${direction==='ruTr'?keyboard():''}<div class="row"><button type="submit" class="btn primary">Показать образец</button><button type="button" class="btn quiet" data-translation-unknown>Не знаю</button></div></form>`}</section></div>`;
  }
  function rate(rating) {
    if (!lesson?.revealed || !['again','hard','good','easy'].includes(rating) || (lesson.unknown&&rating!=='again')) return;
    const example=lesson.queue[lesson.index]; if (!example) return;
    const cards=table(lesson.direction), previous=cards[example.id], now=Date.now(), p=profile();
    cards[example.id]={...S.schedule(previous,rating,now),introduced:previous?.introduced??now};
    const day=S.dayKey(now);p.history[day]||={total:0,correct:0};p.history[day].total++;
    if(rating!=='again'){p.history[day].correct++;lesson.correct++;}
    lesson.done++;lesson.index++;lesson.answer='';lesson.revealed=false;lesson.unknown=false;
    save();render();$('#sentence-answer')?.focus();
  }
  document.addEventListener('input',e=>{if(e.target.id==='sentence-answer'&&lesson)lesson.answer=e.target.value;});
  document.addEventListener('submit',e=>{
    if(e.target.id!=='translation-form')return;
    e.preventDefault();if(!lesson||!$('#sentence-answer').value.trim())return;
    lesson.answer=$('#sentence-answer').value;lesson.revealed=true;render();
  });
  document.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b||!lesson)return;
    if(b.dataset.sentenceRate)return rate(b.dataset.sentenceRate);
    if(b.hasAttribute('data-translation-next')){start(lesson.direction);render();$('#sentence-answer')?.focus();}
    if(b.hasAttribute('data-translation-unknown')){lesson.answer=$('#sentence-answer')?.value||'';lesson.unknown=true;lesson.revealed=true;render();}
    if(b.dataset.sentenceLetter){const i=$('#sentence-answer');if(!i)return;i.setRangeText(b.dataset.sentenceLetter,i.selectionStart,i.selectionEnd,'end');lesson.answer=i.value;i.focus();}
  });
  window.addEventListener('hashchange',()=>{if(!location.hash.startsWith('#sentences-'))lesson=null;});
  window.MoonTranslation={render:renderTranslation};
  if(location.hash.startsWith('#sentences-'))render();
})();
