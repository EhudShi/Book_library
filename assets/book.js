// Turns every book page into "התוכנית שלי": a progress line and three views (צעדים / רעיונות / סיכום).
// It works from the page's existing HTML: section .key lines become the ideas, .todo li become steps saved in this browser.
// Nothing needs to change in a book page to get these.
(function(){
  var slug = location.pathname.split('/').pop().replace(/\.html$/, '') || 'book';
  var store = {
    get: function(k){ try { return JSON.parse(localStorage.getItem(k)); } catch(e){ return null; } },
    set: function(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
  };
  var wrap = document.querySelector('.wrap'), header = document.querySelector('.wrap > header');
  if (!wrap || !header) return;

  // ---------- Collect ideas and steps ----------
  var sections = Array.prototype.slice.call(document.querySelectorAll('.wrap > section'));
  var ideas = [];
  sections.forEach(function(sec, si){
    if (!sec.id) sec.id = 's' + (si + 1);
    var h = sec.querySelector('h2'), title = h ? h.textContent.replace(/^\s*\d+\s*/, '').trim() : '';
    sec.querySelectorAll('.key').forEach(function(k){ ideas.push({ text: k.textContent.trim(), title: title, id: sec.id }); });
  });
  var todo = document.querySelector('.wrap > .todo');
  var items = todo ? todo.querySelectorAll('li') : [];

  // ---------- Panels ----------
  var views = [];
  if (items.length) views.push({ id: 'steps', label: 'צעדים' });
  if (ideas.length) views.push({ id: 'ideas', label: 'רעיונות' });
  views.push({ id: 'sum', label: 'סיכום' });

  var plan = document.createElement('div');
  plan.className = 'plan';
  header.after(plan);
  var panels = {};
  views.forEach(function(v){
    var p = document.createElement('div');
    p.className = 'panel'; p.id = 'v-' + v.id; p.setAttribute('role', 'tabpanel');
    panels[v.id] = p;
  });
  var anchor = plan;
  views.forEach(function(v){ anchor.after(panels[v.id]); anchor = panels[v.id]; });
  // Summary: every section (and anything else that was in the page body)
  Array.prototype.slice.call(wrap.children).forEach(function(el){
    if (el === header || el === plan || el.classList.contains('panel') || el === todo) return;
    panels.sum.appendChild(el);
  });
  if (todo) panels.steps.appendChild(todo);
  else if (plan.parentNode) plan.hidden = true;

  if (ideas.length){
    var ol = document.createElement('ol');
    ol.className = 'ideas';
    ideas.forEach(function(it){
      var li = document.createElement('li');
      li.innerHTML = '<span class="ch"></span><p class="idea"></p><a></a>';
      li.querySelector('.ch').textContent = it.title;
      li.querySelector('.idea').textContent = it.text;
      var a = li.querySelector('a'); a.href = '#' + it.id; a.textContent = 'לקרוא את הפרק המלא';
      a.addEventListener('click', function(e){ e.preventDefault(); history.replaceState(null, '', '#' + it.id); fromHash(); });
      ol.appendChild(li);
    });
    var ih = document.createElement('h2');
    ih.textContent = ideas.length === 1 ? 'הרעיון המרכזי' : ideas.length + ' רעיונות לזכור';
    panels.ideas.appendChild(ih);
    panels.ideas.appendChild(ol);
  }

  // ---------- Steps checklist + progress line ----------
  var boxes = [], row, meter, done;
  if (items.length){
    var key = 'lib:steps:' + slug, saved = store.get(key) || [];
    items.forEach(function(li, i){
      var label = document.createElement('label');
      label.className = 'step';
      var box = document.createElement('input');
      box.type = 'checkbox'; box.className = 'check'; box.checked = !!saved[i];
      var week = li.querySelector(':scope > b');
      var span = document.createElement('span');
      Array.prototype.slice.call(li.childNodes).forEach(function(n){ if (n !== week) span.appendChild(n); });
      label.appendChild(box); label.appendChild(span); li.appendChild(label);
      box.addEventListener('change', update);
      boxes.push(box);
    });
    done = document.createElement('p');
    done.className = 'todo-done';
    done.textContent = 'יישמת את כל הצעדים של הספר הזה.';
    todo.appendChild(done);
    plan.innerHTML = '<div class="plan-row"><b></b><span></span></div><div class="meter"><i></i></div>';
    row = plan.querySelector('.plan-row');
    meter = plan.querySelector('.meter i');
    function update(){
      var n = boxes.filter(function(b){ return b.checked; }).length;
      store.set(key, boxes.map(function(b){ return b.checked; }));
      store.set('lib:progress:' + slug, { done: n, total: boxes.length });
      meter.style.width = (100 * n / boxes.length) + '%';
      var first = boxes.findIndex(function(b){ return !b.checked; });
      Array.prototype.forEach.call(items, function(li, i){ li.classList.toggle('now', i === first && !!li.querySelector('b')); });
      var weekly = todo.querySelector('.weeks');
      row.querySelector('b').textContent = n === boxes.length ? 'הכול יושם' :
        weekly ? 'שבוע ' + (first + 1) + ' מתוך ' + boxes.length : n ? 'בתהליך' : 'עוד לא התחלת';
      row.querySelector('span').textContent = n + '/' + boxes.length + ' צעדים';
      done.hidden = n !== boxes.length;
    }
    update();
  }

  // ---------- View switcher ----------
  if (views.length > 1){
    var segWrap = document.createElement('div');
    segWrap.className = 'seg-wrap';
    var seg = document.createElement('div');
    seg.className = 'seg'; seg.setAttribute('role', 'tablist'); seg.setAttribute('aria-label', 'תצוגת הספר');
    views.forEach(function(v){
      var b = document.createElement('button');
      b.type = 'button'; b.id = 't-' + v.id; b.textContent = v.label;
      b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', 'v-' + v.id);
      panels[v.id].setAttribute('aria-labelledby', b.id);
      b.onclick = function(){ show(v.id, true); };
      seg.appendChild(b);
    });
    // Arrow keys move between tabs (RTL: left = next)
    seg.addEventListener('keydown', function(e){
      var i = views.findIndex(function(v){ return seg.children[views.indexOf(v)] === document.activeElement; });
      if (i < 0) return;
      var d = e.key === 'ArrowLeft' ? 1 : e.key === 'ArrowRight' ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      var j = (i + d + views.length) % views.length;
      show(views[j].id, false); seg.children[j].focus();
    });
    segWrap.appendChild(seg);
    plan.after(segWrap);  // a direct child of .wrap, so it can stay pinned while reading
  }
  function show(id, scroll){
    views.forEach(function(v, i){
      var on = v.id === id;
      panels[v.id].hidden = !on;
      if (seg){ seg.children[i].setAttribute('aria-selected', on); seg.children[i].tabIndex = on ? 0 : -1; }
    });
    store.set('lib:view:' + slug, id);
    if (scroll && seg && plan.getBoundingClientRect().bottom < 0) plan.scrollIntoView({ block: "start" });
  }
  function fromHash(){
    var t = location.hash && document.getElementById(location.hash.slice(1));
    if (t && panels.sum.contains(t)){ show('sum', false); t.scrollIntoView({ block: 'start' }); return true; }
    return false;
  }
  window.addEventListener('hashchange', fromHash);
  if (!fromHash()){
    // First visit opens the summary; after that the page remembers the last view.
    var last = store.get('lib:view:' + slug);
    show(panels[last] ? last : 'sum', false);
  }
})();
