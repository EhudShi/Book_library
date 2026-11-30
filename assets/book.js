// Turns every book page into "ספרייה לקריאה": a book header with reading progress, three tabs
// (פרקים / רעיונות / צעדים) and a chapter-by-chapter reader with swipe to the next chapter.
// It works from the page's existing HTML: <section> = chapter, .key = idea, .todo li = step.
// Nothing needs to change in a book page to get these.
(function(){
  var slug = location.pathname.split('/').pop().replace(/\.html$/, '') || 'book';
  var store = {
    get: function(k){ try { return JSON.parse(localStorage.getItem(k)); } catch(e){ return null; } },
    set: function(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
  };
  var wrap = document.querySelector('.wrap'), header = document.querySelector('.wrap > header');
  if (!wrap || !header) return;
  var title = (header.querySelector('h1') || {}).textContent || '';

  // ---------- Chapters, ideas, steps ----------
  var sections = Array.prototype.slice.call(wrap.querySelectorAll(':scope > section'));
  var chapters = sections.map(function(sec, i){
    if (!sec.id) sec.id = 's' + (i + 1);
    var h = sec.querySelector('h2');
    var words = sec.textContent.trim().split(/\s+/).length;
    return { el: sec, id: sec.id, title: h ? h.textContent.replace(/^\s*\d+\s*/, '').trim() : 'פרק ' + (i + 1), min: Math.max(1, Math.round(words / 180)) };
  });
  var ideas = [];
  chapters.forEach(function(c){ c.el.querySelectorAll('.key').forEach(function(k){ ideas.push({ text: k.textContent.trim(), ch: c }); }); });
  var todo = wrap.querySelector(':scope > .todo');
  var items = todo ? Array.prototype.slice.call(todo.querySelectorAll('li')) : [];
  if (!chapters.length) return;
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  var readKey = 'lib:read:' + slug;
  var rs = store.get(readKey) || {};
  rs.read = rs.read || [];
  function readCount(){ return chapters.filter(function(c, i){ return rs.read[i]; }).length; }
  function saveRead(){
    store.set(readKey, rs);
    store.set('lib:readp:' + slug, { done: readCount(), total: chapters.length, last: rs.last || 0 });
  }
  var totalMin = chapters.reduce(function(a, c){ return a + c.min; }, 0);

  // ---------- Book view ----------
  var book = document.createElement('div'); book.className = 'book';
  var stats = document.createElement('p'); stats.className = 'stats';
  var go = document.createElement('a'); go.className = 'go';
  header.appendChild(stats); header.appendChild(go);
  wrap.insertBefore(book, header); book.appendChild(header);

  var views = [{ id: 'toc', label: 'פרקים' }];
  if (ideas.length) views.push({ id: 'ideas', label: 'רעיונות' });
  if (items.length) views.push({ id: 'steps', label: 'צעדים' });
  var seg = document.createElement('div');
  seg.className = 'seg'; seg.setAttribute('role', 'tablist'); seg.setAttribute('aria-label', 'תצוגת הספר');
  book.appendChild(seg);
  var panels = {};
  views.forEach(function(v, i){
    var b = document.createElement('button');
    b.type = 'button'; b.id = 't-' + v.id; b.textContent = v.label; b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', 'v-' + v.id);
    b.onclick = function(){ showView(v.id); };
    seg.appendChild(b);
    var p = document.createElement('div'); p.className = 'panel'; p.id = 'v-' + v.id; p.setAttribute('role', 'tabpanel'); p.setAttribute('aria-labelledby', b.id);
    panels[v.id] = p; book.appendChild(p);
  });
  seg.addEventListener('keydown', function(e){
    var i = Array.prototype.indexOf.call(seg.children, document.activeElement);
    var d = e.key === 'ArrowLeft' ? 1 : e.key === 'ArrowRight' ? -1 : 0;
    if (i < 0 || !d) return;
    e.preventDefault(); var j = (i + d + views.length) % views.length; showView(views[j].id); seg.children[j].focus();
  });
  function showView(id){
    views.forEach(function(v, i){ var on = v.id === id; panels[v.id].hidden = !on; seg.children[i].setAttribute('aria-selected', on); seg.children[i].tabIndex = on ? 0 : -1; });
    store.set('lib:view:' + slug, id);
  }

  // Table of contents
  var toc = document.createElement('ol'); toc.className = 'toc';
  panels.toc.appendChild(toc);
  function renderToc(){
    var cur = firstUnread();
    toc.innerHTML = '';
    chapters.forEach(function(c, i){
      var li = document.createElement('li');
      li.className = rs.read[i] ? 'done' : i === cur ? 'now' : '';
      li.innerHTML = '<a href="#' + c.id + '"><span class="st" aria-hidden="true"></span><b></b><small></small></a>';
      li.querySelector('.st').textContent = rs.read[i] ? '✓' : String(i + 1);
      li.querySelector('b').textContent = c.title;
      li.querySelector('small').textContent = c.min + ' דק׳';
      li.querySelector('a').setAttribute('aria-label', 'פרק ' + (i + 1) + ': ' + c.title + (rs.read[i] ? ', נקרא' : ''));
      toc.appendChild(li);
    });
    var n = readCount();
    stats.textContent = chapters.length + ' פרקים · ' + totalMin + ' דקות קריאה · ' + (n === chapters.length ? 'קראת הכול' : n ? 'קראת ' + n : 'עוד לא התחלת');
    var target = n === chapters.length ? 0 : (rs.last != null && !rs.read[rs.last] ? rs.last : cur);
    go.href = '#' + chapters[target].id;
    go.textContent = n === chapters.length ? 'לקרוא שוב מההתחלה' : n || rs.last ? 'להמשיך לקרוא: פרק ' + (target + 1) : 'להתחיל לקרוא';
  }
  function firstUnread(){ for (var i = 0; i < chapters.length; i++) if (!rs.read[i]) return i; return 0; }

  // Ideas
  if (ideas.length){
    var ih = document.createElement('h2'); ih.textContent = ideas.length === 1 ? 'הרעיון המרכזי' : ideas.length + ' רעיונות לזכור';
    var ol = document.createElement('ol'); ol.className = 'ideas';
    ideas.forEach(function(it){
      var li = document.createElement('li');
      li.innerHTML = '<span class="ch"></span><p class="idea"></p><a></a>';
      li.querySelector('.ch').textContent = 'פרק ' + (chapters.indexOf(it.ch) + 1) + ' · ' + it.ch.title;
      li.querySelector('.idea').textContent = it.text;
      var a = li.querySelector('a'); a.href = '#' + it.ch.id; a.textContent = 'לקרוא את הפרק';
      ol.appendChild(li);
    });
    panels.ideas.appendChild(ih); panels.ideas.appendChild(ol);
  }

  // Steps
  var boxes = [], key = 'lib:steps:' + slug, row;
  if (items.length){
    var saved = store.get(key) || [];
    row = document.createElement('div'); row.className = 'plan-row'; row.innerHTML = '<b></b><span></span>';
    var meter = document.createElement('div'); meter.className = 'meter'; meter.innerHTML = '<i></i>';
    panels.steps.appendChild(row); panels.steps.appendChild(meter); panels.steps.appendChild(todo);
    items.forEach(function(li, i){
      var label = document.createElement('label'); label.className = 'step';
      var box = document.createElement('input'); box.type = 'checkbox'; box.className = 'check'; box.checked = !!saved[i];
      var week = li.querySelector(':scope > b'), span = document.createElement('span');
      Array.prototype.slice.call(li.childNodes).forEach(function(n){ if (n !== week) span.appendChild(n); });
      label.appendChild(box); label.appendChild(span); li.appendChild(label);
      box.addEventListener('change', function(){ updateSteps(box.checked); });
      boxes.push(box);
    });
    var allDone = document.createElement('p'); allDone.className = 'todo-done'; allDone.textContent = 'יישמת את כל הצעדים של הספר הזה.';
    todo.appendChild(allDone);
  }
  function stepText(i){ var s = items[i].querySelector('.step span'); return s ? s.textContent.trim() : ''; }
  function updateSteps(justChecked){
    if (!boxes.length) return;
    var n = boxes.filter(function(b){ return b.checked; }).length;
    store.set(key, boxes.map(function(b){ return b.checked; }));
    store.set('lib:progress:' + slug, { done: n, total: boxes.length });
    panels.steps.querySelector('.meter i').style.width = (100 * n / boxes.length) + '%';
    var first = boxes.findIndex(function(b){ return !b.checked; });
    items.forEach(function(li, i){ li.classList.toggle('now', i === first && !!li.querySelector(':scope > b')); });
    row.querySelector('b').textContent = n === boxes.length ? 'הכול יושם' : todo.querySelector('.weeks') ? 'שבוע ' + (first + 1) + ' מתוך ' + boxes.length : n ? 'בתהליך' : 'עוד לא התחלת';
    row.querySelector('span').textContent = n + '/' + boxes.length + ' צעדים';
    todo.querySelector('.todo-done').hidden = n !== boxes.length;
    if (justChecked && window.libToast) libToast('הצעד סומן. ' + n + ' מתוך ' + boxes.length + ' בספר הזה');
    if (window.libBadge) libBadge();
  }
  updateSteps(false);

  // ---------- Reader ----------
  var reader = document.createElement('div'); reader.className = 'reader'; reader.hidden = true;
  reader.innerHTML = '<div class="readbar" aria-hidden="true"><i></i></div>' +
    '<div class="rhead"><span></span><button type="button">תוכן עניינים</button></div><div class="rbody"></div>' +
    '<div class="try" hidden><b>צעד לנסות מהספר</b><label><input type="checkbox" class="check"><span></span></label><small></small></div>' +
    '<div class="next"><button type="button" class="back"></button><button type="button" class="fwd"></button></div>';
  wrap.appendChild(reader);
  var rbody = reader.querySelector('.rbody');
  sections.forEach(function(s){ rbody.appendChild(s); });
  var rhead = reader.querySelector('.rhead span'), bar = reader.querySelector('.readbar i');
  var tryBox = reader.querySelector('.try'), tryCheck = tryBox.querySelector('input');
  var back = reader.querySelector('.back'), fwd = reader.querySelector('.fwd');
  reader.querySelector('.rhead button').onclick = function(){ location.hash = ''; showView('toc'); };
  var cur = -1, tryIdx = -1;
  tryCheck.addEventListener('change', function(){ if (boxes[tryIdx]){ boxes[tryIdx].checked = tryCheck.checked; updateSteps(tryCheck.checked); } });

  function open(i){
    cur = i;
    book.hidden = true; reader.hidden = false;
    var topnav = document.querySelector('.topnav'); if (topnav) topnav.hidden = true;
    sections.forEach(function(s, j){ s.hidden = j !== i; });
    rhead.textContent = 'פרק ' + (i + 1) + ' מתוך ' + chapters.length + ' · ' + chapters[i].min + ' דק׳';
    rs.last = i; saveRead();
    store.set('lib:last', { slug: slug, ch: i, t: Date.now() });
    // One open step of the book, as a small bonus at the end of the chapter
    tryIdx = boxes.findIndex(function(b){ return !b.checked; });
    tryBox.hidden = tryIdx < 0;
    if (tryIdx >= 0){
      tryCheck.checked = false;
      tryBox.querySelector('label span').textContent = stepText(tryIdx);
      var wk = items[tryIdx].querySelector(':scope > b');
      tryBox.querySelector('small').textContent = (wk ? wk.textContent + ' · ' : '') + 'כל הצעדים בלשונית "צעדים"';
    }
    var last = i === chapters.length - 1;
    fwd.innerHTML = last ? 'סיימתי את הספר' : '<span class="hint">הפרק הבא</span><b></b> ←';
    if (!last) fwd.querySelector('b').textContent = chapters[i + 1].title;
    back.textContent = i ? '→ הפרק הקודם' : '→ לדף הספר';
    // The browser also jumps to the #anchor; start every chapter at its top instead
    window.scrollTo(0, 0); requestAnimationFrame(function(){ window.scrollTo(0, 0); setTimeout(function(){ window.scrollTo(0, 0); progress(); }, 0); });
    progress();
  }
  function close(){
    if (cur < 0) return;
    cur = -1; reader.hidden = true; book.hidden = false;
    var topnav = document.querySelector('.topnav'); if (topnav) topnav.hidden = false;
    document.body.classList.remove('bar-hidden');
    renderToc();
  }
  function markRead(i){ if (!rs.read[i]){ rs.read[i] = true; saveRead(); } }
  function go2(i){ location.hash = chapters[i].id; }
  fwd.onclick = function(){
    markRead(cur);
    if (cur === chapters.length - 1){ location.hash = ''; showView(boxes.length && boxes.some(function(b){ return !b.checked; }) ? 'steps' : 'toc'); }
    else go2(cur + 1);
  };
  back.onclick = function(){ if (cur > 0) go2(cur - 1); else location.hash = ''; };

  // Reading progress line, chapter counts as read at the end, tab bar hides while scrolling down
  var lastY = 0;
  function progress(){
    if (cur < 0) return;
    var h = document.documentElement.scrollHeight - innerHeight, y = scrollY;
    var p = h > 0 ? Math.min(1, y / h) : 1;
    bar.style.width = (p * 100) + '%';
    if (p > 0.97) markRead(cur);
    if (Math.abs(y - lastY) > 8){ document.body.classList.toggle('bar-hidden', y > lastY && y > 80); lastY = y; }
  }
  addEventListener('scroll', progress, { passive: true });

  // Swipe between chapters (Hebrew books turn the page to the right, so a swipe to the right is "next")
  var sx = 0, sy = 0, st = 0;
  reader.addEventListener('touchstart', function(e){ var t = e.touches[0]; sx = t.clientX; sy = t.clientY; st = Date.now(); }, { passive: true });
  reader.addEventListener('touchend', function(e){
    var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
    if (Date.now() - st > 600 || Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    if (dx > 0 && cur < chapters.length - 1){ markRead(cur); go2(cur + 1); }
    else if (dx < 0 && cur > 0) go2(cur - 1);
  }, { passive: true });
  document.addEventListener('keydown', function(e){
    if (cur < 0 || e.target.closest('input,select,textarea,button,a')) return;
    if (e.key === 'ArrowLeft' && cur < chapters.length - 1){ markRead(cur); go2(cur + 1); }
    if (e.key === 'ArrowRight' && cur > 0) go2(cur - 1);
  });

  function route(){
    var id = location.hash.slice(1), i = chapters.findIndex(function(c){ return c.id === id; });
    if (i >= 0) open(i); else close();
  }
  window.addEventListener('hashchange', route);
  renderToc();
  var lastView = store.get('lib:view:' + slug);
  showView(panels[lastView] ? lastView : 'toc');
  saveRead();
  route();
})();
