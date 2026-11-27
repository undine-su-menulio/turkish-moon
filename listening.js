/* Sentence listening comprehension. Audio stays hidden until the user answers. */
(function () {
  const data = new Map((window.MOON_LISTENING || []).map(item => [item.id, item]));
  const examples = SENTENCES.filter(s => data.has(s.id));
  let lesson = null, playToken = 0;

  function optionsFor(example, distractors, random = Math.random) {
    const options = [{text:example.ru, correct:true}, ...distractors.map(text=>({text,correct:false}))];
    for (let i=options.length-1;i>0;i--) {
      const j=Math.floor(random()*(i+1));
      [options[i],options[j]]=[options[j],options[i]];
    }
    return options;
  }
  function table() { return profile().listeningCards ||= {}; }
  function stop() {
    playToken++;
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    if (lesson) lesson.playing=false;
  }
  function prepare() {
    const example=lesson.queue[lesson.index];
    lesson.options=example?optionsFor(example,data.get(example.id).distractors):[];
    lesson.heard=false;lesson.selected=null;lesson.playing=false;lesson.message='';
  }
  function start() {
    stop();
    lesson={profileId:profile().id,queue:S.buildQueue(examples,table(),profile().limit),index:0,done:0,correct:0};
    prepare();
  }
  function voiceAvailable() {
    return profile().audio && typeof SpeechSynthesisUtterance !== 'undefined' && !!turkishVoice();
  }
  function renderListening() {
    if(!lesson||lesson.profileId!==profile().id)start();
    const x=lesson,example=x.queue[x.index];
    const header=`<div class="narrow"><div class="row spread study-top"><a href="#home" class="muted">← На главную</a><span class="tag">Послушай и пойми</span></div><p class="hint">${examples.length} предложений — по одному на каждое слово словаря. Отдельный прогресс; туры можно проходить без дневного ограничения.</p>`;
    if(!example){
      const available=S.buildQueue(examples,table(),profile().limit).length>0;
      const times=Object.values(table()).map(c=>c.due).filter(t=>t>Date.now());
      return `${header}<section class="panel empty"><h2>${x.done?'Тур завершён':'На сейчас всё'}</h2><p>Ответов: ${x.done}. Верно: ${x.correct}.</p><p>${available?'Можно сразу продолжить следующим туром.':'Новых заданий и срочных повторов пока нет.'}</p>${times.length?`<p class="hint">Ближайший повтор: ${new Date(Math.min(...times)).toLocaleString('ru-RU')}.</p>`:''}<div class="row" style="justify-content:center">${available?'<button class="btn primary" data-listening-next-tour>Следующий тур →</button>':''}<a class="btn" href="#sentences-trRu">Перевод с самопроверкой</a></div></section></div>`;
    }
    const answered=x.selected!==null,correct=answered&&x.options[x.selected].correct;
    return `${header}<div class="row spread"><small>${x.index+1} / ${x.queue.length}</small><span class="tag">Понимание на слух</span></div><div class="progress-track"><span style="width:${x.index/x.queue.length*100}%"></span></div>
    <section class="panel"><h1 class="sentence-prompt">Что означает предложение?</h1><p>Послушайте до конца, затем выберите наиболее точный перевод. Текст появится после ответа.</p>
    <div class="row"><button class="btn primary" data-listening-play="normal">♫ ${x.playing?'Слушать заново':'Послушать'}</button><button class="btn" data-listening-play="slow">♫ Медленнее</button></div>
    <p class="hint" role="status" aria-live="polite">${esc(x.message || (x.heard?'Можно выбрать ответ. Повторное прослушивание не ограничено.':'Сначала прослушайте предложение.'))}</p>
    ${!voiceAvailable()?`<div class="notice">${!profile().audio?'Озвучивание отключено. Включите его в «Моём профиле».':'Турецкий голос tr-TR пока недоступен. Если он установлен, попробуйте нажать «Послушать» ещё раз или открыть сайт в другом браузере.'} Без голоса доступны <a href="#sentences-trRu">переводы с самопроверкой</a>.</div>`:''}
    <div class="listening-options" role="group" aria-label="Выберите смысл услышанного предложения">${x.options.map((option,i)=>`<button class="btn listening-option ${answered?(option.correct?'answer-correct':i===x.selected?'answer-wrong':''):''}" data-listening-choice="${i}" ${!x.heard||answered?'disabled':''}><span class="option-number">${i+1}</span><span>${esc(option.text)}${answered&&option.correct?' ✓':answered&&i===x.selected?' ✕':''}</span></button>`).join('')}</div>
    ${answered?`<div class="feedback ${correct?'':'error'}" role="status"><h3>${correct?'Верно!':'Не совсем. Сравните смысл.'}</h3><p lang="tr" class="listening-transcript">${esc(example.tr)}</p><p>${esc(example.ru)}</p><p><strong>${esc(example.grammar)}</strong><br>${esc(example.note)}</p><p class="hint">${correct?'Повтор назначен по расписанию.':'Это предложение вернётся через 10 минут. Другие можно учить сразу.'}</p></div><button class="btn primary" data-listening-next>Дальше →</button>`:''}</section></div>`;
  }
  function play(speed) {
    if(!lesson||location.hash!=='#listen-gist')return;
    const example=lesson.queue[lesson.index];if(!example)return;
    if(!voiceAvailable()) {lesson.message='Не удалось включить озвучивание. Проверьте настройку звука и доступность турецкого голоса.';render();return;}
    stop();
    const token=playToken, current=lesson;
    const utterance=new SpeechSynthesisUtterance(example.tr);
    utterance.lang='tr-TR';utterance.voice=turkishVoice();utterance.rate=speed==='slow'?.65:.9;
    lesson.playing=true;lesson.message='Слушаем…';render();
    const valid=()=>token===playToken&&lesson===current&&location.hash==='#listen-gist'&&lesson.queue[lesson.index]?.id===example.id&&lesson.profileId===profile().id;
    utterance.onend=()=>{if(!valid())return;lesson.playing=false;lesson.heard=true;lesson.message='Теперь выберите смысл предложения.';render();};
    utterance.onerror=()=>{if(!valid())return;lesson.playing=false;lesson.message='Не удалось воспроизвести речь. Попробуйте ещё раз; проверьте звук и голос tr-TR.';render();};
    try {speechSynthesis.speak(utterance);} catch(error) {utterance.onerror();}
  }
  function choose(index) {
    if(!lesson||!lesson.heard||lesson.selected!==null||!Number.isInteger(index)||index<0||index>=lesson.options.length)return;
    const example=lesson.queue[lesson.index];if(!example)return;
    stop();lesson.selected=index;
    const correct=lesson.options[index].correct, cards=table(),now=Date.now(),previous=cards[example.id];
    cards[example.id]={...S.schedule(previous,correct?'good':'again',now),introduced:previous?.introduced??now};
    const p=profile(),day=S.dayKey(now);p.history[day]||={total:0,correct:0};p.history[day].total++;
    lesson.done++;if(correct){lesson.correct++;p.history[day].correct++;}
    lesson.message='Ответ сохранён. Ниже — текст и разбор.';
    save();render();
  }
  document.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b||location.hash!=='#listen-gist')return;
    if(b.dataset.listeningPlay)return play(b.dataset.listeningPlay);
    if(b.hasAttribute('data-listening-choice'))return choose(Number(b.dataset.listeningChoice));
    if(b.hasAttribute('data-listening-next')&&lesson&&lesson.selected!==null){stop();lesson.index++;prepare();render();}
    if(b.hasAttribute('data-listening-next-tour')){start();render();}
  });
  window.addEventListener('hashchange',()=>{if(location.hash!=='#listen-gist'){stop();lesson=null;}});
  window.addEventListener('pagehide',stop);
  window.MoonListening={render:renderListening,optionsFor};
  if(location.hash==='#listen-gist')render();
})();
