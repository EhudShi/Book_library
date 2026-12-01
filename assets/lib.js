// Shared helpers for the home, library and steps pages: local storage, and reading a book page
// (chapters with reading time, ideas, steps) straight from its HTML so adding a book stays zero-effort.
(function(){
  var store = {
    get: function(k){ try { return JSON.parse(localStorage.getItem(k)); } catch(e){ return null; } },
    set: function(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
  };
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(ch){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]; }); }
  var cache = {};
  function pageOf(b){
    if (cache[b.slug]) return cache[b.slug];
    return cache[b.slug] = fetch('books/' + b.slug + '.html').then(function(r){ if (!r.ok) throw 0; return r.text(); }).then(function(html){
      var doc = new DOMParser().parseFromString(html, 'text/html'), chapters = [], ideas = [], steps = [];
      Array.prototype.forEach.call(doc.querySelectorAll('.wrap > section'), function(sec, si){
        var h = sec.querySelector('h2'), t = h ? h.textContent.replace(/^\s*\d+\s*/, '').trim() : 'פרק ' + (si + 1);
        var id = sec.id || 's' + (si + 1), words = sec.textContent.trim().split(/\s+/).length;
        chapters.push({ title: t, id: id, min: Math.max(1, Math.round(words / 180)) });
        Array.prototype.forEach.call(sec.querySelectorAll('.key'), function(k){ ideas.push({ text: k.textContent.trim(), chapter: t, id: id }); });
      });
      Array.prototype.forEach.call(doc.querySelectorAll('.todo li'), function(li){
        var w = li.querySelector('b'), week = w ? w.textContent.trim() : '';
        if (w) w.remove();
        steps.push({ text: li.textContent.trim(), week: week });
      });
      return { chapters: chapters, ideas: ideas.length ? ideas : [{ text: b.blurb, chapter: '', id: '' }], steps: steps };
    }).catch(function(){ return { chapters: [], ideas: [{ text: b.blurb, chapter: '', id: '' }], steps: [] }; });
  }
  // Reading state of one book: which chapters were read, where to continue, minutes left
  function readingOf(b, page){
    var rs = store.get('lib:read:' + b.slug) || {}, read = rs.read || [], ch = page.chapters;
    var done = ch.filter(function(c, i){ return read[i]; }).length, next = 0;
    for (var i = 0; i < ch.length; i++){ if (!read[i]){ next = i; break; } }
    if (rs.last != null && rs.last < ch.length && !read[rs.last]) next = rs.last;
    var left = ch.reduce(function(a, c, i){ return a + (read[i] ? 0 : c.min); }, 0);
    return { done: done, total: ch.length, next: next, left: left, started: done > 0 || rs.last != null, finished: ch.length > 0 && done === ch.length };
  }
  function ring(pct, label){
    return '<span class="ring' + (pct ? '' : ' zero') + '" role="img" aria-label="' + esc(label) + '">' +
      '<svg viewBox="0 0 36 36" aria-hidden="true"><circle class="t" cx="18" cy="18" r="15"/>' +
      (pct ? '<circle class="p" cx="18" cy="18" r="15" pathLength="100" stroke-dasharray="' + pct + ' 100"/>' : '') + '</svg>' +
      '<span aria-hidden="true">' + pct + '%</span></span>';
  }
  // Ticking a step from the home or steps page writes the same keys the book page uses
  function setStep(slug, i, on, total){
    var k = 'lib:steps:' + slug, saved = store.get(k) || [];
    saved[i] = on; store.set(k, saved);
    var n = 0; for (var j = 0; j < total; j++) if (saved[j]) n++;
    store.set('lib:progress:' + slug, { done: n, total: total });
    if (window.libBadge) libBadge();
    return n;
  }
  window.LIB = { store: store, esc: esc, pageOf: pageOf, readingOf: readingOf, ring: ring, setStep: setStep, books: window.BOOKS || [] };
})();
