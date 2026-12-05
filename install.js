// Botão "INSTALAR APP": mostra o pedido de instalação do navegador
// ou, quando o navegador não oferece, explica o caminho certo para cada aparelho.
// Se algo der errado ao abrir o jogo, mostra o erro na tela (para descobrir a causa no celular).
(function () {
  function show(msg) {
    var d = document.getElementById('errbox');
    if (!d) {
      d = document.createElement('div'); d.id = 'errbox';
      d.style.cssText = 'position:fixed;left:8px;right:8px;bottom:8px;z-index:99;background:#3a0d16;color:#fff;border:2px solid #ff6fae;border-radius:8px;padding:10px;font:12px/1.5 monospace;white-space:pre-wrap;word-break:break-word';
      (document.body || document.documentElement).appendChild(d);
      d.textContent = 'ERRO (tire um print e mande):\n';
    }
    d.textContent += msg + '\n';
  }
  addEventListener('error', function (e) { show((e.message || 'erro ao carregar ' + (e.target && (e.target.src || e.target.href) || '')) + (e.lineno ? ' (linha ' + e.lineno + ')' : '')); }, true);
  addEventListener('unhandledrejection', function (e) { show('promise: ' + (e.reason && e.reason.message || e.reason)); });
  addEventListener('load', function () {
    setTimeout(function () {
      var cv = document.getElementById('c');
      if (!cv) show('canvas não encontrado');
      else if (!cv.offsetWidth || !cv.offsetHeight) show('tela do jogo com tamanho zero: ' + innerWidth + 'x' + innerHeight);
    }, 2500);
  });
})();

(function () {
  var standalone = matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches || navigator.standalone;
  if (standalone || location.protocol === 'file:') return;
  var deferred = null;
  addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; });
  addEventListener('appinstalled', function () { var b = document.getElementById('inst'); if (b) b.remove(); });

  var ua = navigator.userAgent;
  var ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var inApp = /FBAN|FBAV|Instagram|WhatsApp|Line\/|; wv\)/.test(ua);
  var android = /Android/.test(ua);
  var edge = /Edg\//.test(ua);
  var samsung = /SamsungBrowser/.test(ua);
  var firefox = /Firefox\//.test(ua);

  function help() {
    if (inApp) return 'Este link foi aberto dentro de outro app (WhatsApp, Instagram...).<br><br>Toque nos 3 pontinhos e escolha <b>"Abrir no navegador"</b> (Chrome ou Safari). Depois toque em INSTALAR APP de novo.';
    if (ios) return 'No iPhone:<br><br>1. Toque no botão <b>Compartilhar</b> (quadrado com seta para cima)<br>2. Role e toque em <b>"Adicionar à Tela de Início"</b><br>3. Toque em <b>Adicionar</b>';
    if (samsung) return 'No Samsung Internet:<br><br>Toque no menu <b>☰</b> e em <b>"Adicionar página a"</b> → <b>"Tela inicial"</b>.';
    if (firefox && !android) return 'O Firefox do computador não instala apps.<br><br>Abra este link no <b>Chrome</b> ou no <b>Edge</b>.';
    if (android) return 'No Android (Chrome):<br><br>Toque nos <b>3 pontinhos ⋮</b> e escolha <b>"Instalar app"</b> ou <b>"Adicionar à tela inicial"</b> → <b>Instalar</b>.';
    if (edge) return 'No Edge:<br><br>Clique nos <b>3 pontinhos …</b> → <b>Apps</b> → <b>"Instalar ESCALA"</b>.';
    return 'No Chrome:<br><br>Clique nos <b>3 pontinhos ⋮</b> → <b>"Transmitir, salvar e compartilhar"</b> → <b>"Instalar página como app"</b>.<br><br>Ou clique no ícone de instalar no fim da barra de endereço.';
  }

  function ready() {
    var st = document.createElement('style');
    st.textContent = '#inst{position:absolute;top:10px;left:max(10px,env(safe-area-inset-left,0px));z-index:20;font:inherit;font-size:8px;padding:9px 11px;border-radius:8px;background:rgba(255,204,102,.16);border:2px solid rgba(255,204,102,.7);color:#ffcc66;cursor:pointer}' +
      '@media (orientation:portrait) and (pointer:coarse){#inst{top:auto;bottom:calc(260px + env(safe-area-inset-bottom,0px));left:50%;transform:translateX(-50%)}}' +
      '#insth{position:fixed;inset:0;z-index:30;background:rgba(7,6,15,.92);display:flex;align-items:center;justify-content:center;padding:20px}' +
      '#insth div{max-width:420px;font-size:10px;line-height:2;color:#f4ead5;text-align:left}#insth b{color:#ffcc66;font-weight:normal}' +
      '#insth button{display:block;margin:22px auto 0;font:inherit;font-size:9px;padding:10px 16px;border-radius:8px;background:none;border:2px solid #f4ead5;color:#f4ead5;cursor:pointer}';
    document.head.appendChild(st);
    var b = document.createElement('button');
    b.id = 'inst'; b.textContent = '⬇ INSTALAR APP';
    var stop = function (e) { e.stopPropagation(); };
    ['touchstart', 'pointerdown', 'mousedown', 'keydown'].forEach(function (t) { b.addEventListener(t, stop); });
    b.addEventListener('click', function (e) {
      e.stopPropagation(); b.blur();
      if (deferred) { deferred.prompt(); deferred.userChoice.then(function (r) { if (r.outcome === 'accepted') b.remove(); deferred = null; }); return; }
      var h = document.createElement('div'); h.id = 'insth';
      h.innerHTML = '<div>' + help() + '<button>OK</button></div>';
      ['touchstart', 'pointerdown', 'mousedown'].forEach(function (t) { h.addEventListener(t, stop); });
      h.addEventListener('click', function (ev) { ev.stopPropagation(); if (ev.target.tagName === 'BUTTON' || ev.target === h) h.remove(); });
      document.body.appendChild(h);
    });
    document.getElementById('wrap').appendChild(b);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
})();
