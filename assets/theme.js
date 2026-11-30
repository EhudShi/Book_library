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
