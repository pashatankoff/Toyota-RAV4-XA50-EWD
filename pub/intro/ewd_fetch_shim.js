/* EWD fetch shim: file://-режим без сервера.
   На file:// браузер блокирует fetch к локальным файлам — shim отдаёт данные
   из window.__EWD_DATA (ewd_data.js) и чанков pos_svgs/*.js.
   На http(s) всё работает как раньше.
   Также: ewdMarkHi() — мигающая чёткая окантовка выноски в окне «Расположение». */
(function () {
  var isFile = location.protocol === 'file:';
  var orig = window.fetch ? window.fetch.bind(window) : null;

  window.fetch = function (input, init) {
    var url = String(input instanceof Request ? input.url : input);
    var base = url.split('?')[0].split('/').pop();
    var D = window.__EWD_DATA;
    if (D && Object.prototype.hasOwnProperty.call(D, base)) {
      var body = JSON.stringify(D[base]);
      return Promise.resolve(new Response(body, {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      }));
    }
    if (orig) return orig(input, init);
    return Promise.reject(new Error('fetch недоступен на file://: ' + url));
  };

  /* fetchPageText(page): текст HTML-страницы (для openFitBody).
     file:// -> ленивая подгрузка pos_svgs/<page>.js; http -> обычный fetch. */
  window.fetchPageText = function (page) {
    var base = String(page).split('?')[0];
    if (!isFile) {
      return fetch(base).then(function (r) { return r.text(); });
    }
    return new Promise(function (res, rej) {
      window.__POS_SVG = window.__POS_SVG || {};
      if (window.__POS_SVG[base]) return res(window.__POS_SVG[base]);
      var s = document.createElement('script');
      s.src = 'pos_svgs/' + base.replace(/\.html$/, '') + '.js';
      s.onload = function () {
        if (window.__POS_SVG[base]) res(window.__POS_SVG[base]);
        else rej(new Error('SVG-чанк пуст: ' + base));
      };
      s.onerror = function () { rej(new Error('SVG-чанк не найден: ' + base)); };
      document.head.appendChild(s);
    });
  };

  /* ewdMarkHi(svg, el): мигающая ЧЁТКАЯ окантовка самой выноски (без rect —
     не захватывает соседей). Контур 1px (drop-shadow без размытия) + мигание. */
  function ensureStyle() {
    if (document.getElementById('ewdHiStyle')) return;
    var st = document.createElement('style');
    st.id = 'ewdHiStyle';
    st.textContent =
      '.ewdHiMark{filter:drop-shadow(1px 0 0 #ff1a1a) drop-shadow(-1px 0 0 #ff1a1a) drop-shadow(0 1px 0 #ff1a1a) drop-shadow(0 -1px 0 #ff1a1a);animation:ewdHiBlink .55s step-start infinite}' +
      '.ewdHiText{fill:#f00;font-weight:700;animation:ewdHiBlink .55s step-start infinite}' +
      '@keyframes ewdHiBlink{0%,100%{opacity:1}50%{opacity:.28}}';
    document.head.appendChild(st);
  }
  window.ewdMarkHi = function (svg, el) {
    if (!el) return;
    ensureStyle();
    el.classList.add('ewdHiMark');
  };
})();
