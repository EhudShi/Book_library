// Display mode: auto / light / dark / e-ink. Loaded in <head> (not deferred) so the page never flashes the wrong theme.
// Any <select data-mode> on the page becomes the picker.
(function(){
  var KEY = 'lib:theme', root = document.documentElement;
  var LABELS = { auto: 'תצוגה: אוטומטית', light: 'תצוגה: בהירה', dark: 'תצוגה: כהה', eink: 'תצוגה: e-ink יום', 'eink-dark': 'תצוגה: e-ink לילה' };
  function get(){ try { var m = localStorage.getItem(KEY); return LABELS[m] ? m : 'auto'; } catch(e){ return 'auto'; } }
  function apply(m){
    if (m === 'auto') root.removeAttribute('data-theme'); else root.setAttribute('data-theme', m);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta){
      var dark = m === 'dark' || (m === 'auto' && window.matchMedia && matchMedia('(prefers-color-scheme:dark)').matches);
      meta.setAttribute('content', m === 'eink' ? '#ffffff' : m === 'eink-dark' ? '#000000' : dark ? '#0f1a22' : '#EAF5FA');
    }
  }
  apply(get());
  document.addEventListener('DOMContentLoaded', function(){
    apply(get());
    Array.prototype.forEach.call(document.querySelectorAll('select[data-mode]'), function(sel){
      sel.innerHTML = Object.keys(LABELS).map(function(k){ return '<option value="' + k + '">' + LABELS[k] + '</option>'; }).join('');
      sel.value = get();
      sel.addEventListener('change', function(){
        try { localStorage.setItem(KEY, sel.value); } catch(e){}
        apply(sel.value);
      });
    });
  });
})();

// ---------- Bottom tab bar (קריאה / ספרייה / צעדים) and a small toast, shared by every page ----------
(function(){
  var ICONS = {
    read: '<path d="M4 5h6a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h6z"/>',
    lib: '<path d="M5 4h4v16H5zM10 4h4v16h-4zM15 5l3.5-1 3 15.5-3.5 1z"/>',
    steps: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="m8.5 12 2.5 2.5 4.5-5"/>'
  };
  function openSteps(){
    var n = 0;
    try {
      for (var i = 0; i < localStorage.length; i++){
        var k = localStorage.key(i);
        if (k.indexOf('lib:progress:') === 0){ var p = JSON.parse(localStorage.getItem(k)); if (p && p.total) n += Math.max(0, p.total - p.done); }
      }
    } catch(e){}
    return n;
  }
  window.libBadge = function(){
    var b = document.querySelector('.tabbar .badge');
    if (b){ var n = openSteps(); b.textContent = n ? String(n) : ''; b.parentNode.setAttribute('aria-label', 'צעדים' + (n ? ', ' + n + ' פתוחים' : '')); }
  };
  window.libToast = function(msg){
    var t = document.querySelector('.toast');
    if (!t){ t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.innerHTML = '<i aria-hidden="true">✓</i><span></span>'; document.body.appendChild(t); }
    t.querySelector('span').textContent = msg;
    t.classList.add('on');
    clearTimeout(t._h); t._h = setTimeout(function(){ t.classList.remove('on'); }, 2200);
  };
  document.addEventListener('DOMContentLoaded', function(){
    var inBooks = /\/books\//.test(location.pathname), pre = inBooks ? '../' : '';
    var page = document.body.getAttribute('data-tab') || (inBooks ? 'lib' : '');
    if (!page) return;
    var tabs = [['read', '', 'קריאה'], ['lib', 'library', 'ספרייה'], ['steps', 'steps', 'צעדים']];
    var nav = document.createElement('nav');
    nav.className = 'tabbar'; nav.setAttribute('aria-label', 'ניווט ראשי');
    nav.innerHTML = tabs.map(function(t){
      return '<a href="' + (pre + t[1] || './') + '"' + (t[0] === page ? ' aria-current="page"' : '') + '>' +
        (t[0] === 'steps' ? '<span class="badge"></span>' : '') +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true">' + ICONS[t[0]] + '</svg>' + t[2] + '</a>';
    }).join('');
    document.body.appendChild(nav);
    document.body.classList.add('has-tabs');
    window.libBadge();
  });
})();
