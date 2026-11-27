/* Small, transparent SM-2-inspired scheduler. Not FSRS. Shared with tests. */
(function (root) {
  const DAY = 86400000;
  function dayKey(time = Date.now()) {
    const d = new Date(time);
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  }
  function schedule(previous, rating, now = Date.now()) {
    const p = previous || {};
    let ease = p.ease || 2.5, interval = p.interval || 0;
    let successes = p.successes || 0, lapses = p.lapses || 0;
    if (rating === 'again') {
      ease = Math.max(1.3, ease - .2); interval = 0; successes = 0; lapses++;
    } else {
      successes++;
      if (rating === 'hard') { ease = Math.max(1.3, ease - .15); interval = interval ? Math.max(1, interval * 1.2) : 1; }
      else if (rating === 'easy') { ease += .15; interval = interval ? Math.max(4, interval * ease * 1.3) : 4; }
      else interval = interval ? (successes === 2 ? Math.max(3, interval * 2) : interval * ease) : 1;
      interval = Math.min(365, Math.round(interval));
    }
    return { ...p, ease, interval, successes, lapses, reviews: (p.reviews || 0) + 1,
      last: now, due: now + (rating === 'again' ? 10 * 60000 : interval * DAY) };
  }
  function normalize(value) { return value.normalize('NFC').trim().toLocaleLowerCase('tr-TR').replace(/\s+/g, ' '); }
  function buildQueue(words, cards, newLimit = 10, now = Date.now(), random = Math.random) {
    const size = Math.max(10, newLimit);
    const due = words.filter(w => cards[w.id]?.due <= now)
      .sort((a, b) => cards[a.id].due - cards[b.id].due).slice(0, size);
    const fresh = words.filter(w => !cards[w.id]);
    // Fisher–Yates: shuffle a separate array, leaving dictionary order intact.
    for (let i = fresh.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [fresh[i], fresh[j]] = [fresh[j], fresh[i]];
    }
    return [...due, ...fresh.slice(0, Math.min(newLimit, size - due.length))];
  }
  const api = { DAY, dayKey, schedule, normalize, buildQueue };
  root.MoonScheduler = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
