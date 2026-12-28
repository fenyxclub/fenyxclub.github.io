/* MUNDO - retorno no toque, estado de carregamento, guarda de duplo toque,
   menu sempre visivel e validacao imediata de campos. Sem dependencias. */
(function () {
  if (window.__mwUx) return;
  window.__mwUx = 1;

  var GUARD = 1300;
  var lastTime = 0;
  var lastEl = null;
  /* Botoes de acao: abrem WhatsApp, navegam ou levam a uma secao.
     Os botoes de abrir/fechar servico ficam de fora: sao alternancia, nao acao. */
  var CTA = '.mw-button,.mw-lite,.mw-buy,.mw-small-button,.mw-navlink,a[href*="wa.me"],a[href$=".html"],a[href="/"]';

  function ctaOf(el) {
    if (!el || !el.closest) return null;
    try { return el.closest(CTA); } catch (e) { return null; }
  }

  document.addEventListener('click', function (e) {
    var a = ctaOf(e.target);
    if (!a) return;
    var now = Date.now();
    var href = a.getAttribute('href') || '';
    var sameTarget = lastEl && href && lastEl.getAttribute('href') === href;
    if (now - lastTime < GUARD && (a === lastEl || sameTarget)) {
      e.preventDefault();
      e.stopPropagation();
      return false;
    }
    lastTime = now;
    lastEl = a;
    a.classList.add('mw-fx-busy');
    a.setAttribute('aria-busy', 'true');
    var blank = a.getAttribute('target') === '_blank';
    var internal = href && !blank && (href.charAt(0) === '/' || href.indexOf('.html') > -1) && href.indexOf('wa.me') === -1;
    if (internal) document.documentElement.classList.add('mw-fx-loading');
    setTimeout(function () {
      a.classList.remove('mw-fx-busy');
      a.removeAttribute('aria-busy');
    }, blank ? GUARD : 3000);
  }, true);

  /* menu fixo: sombra quando a pagina rola */
  var nav = document.querySelector('.mw-nav');
  if (nav) {
    var onScroll = function () {
      nav.classList.toggle('mw-fx-scrolled', (window.scrollY || 0) > 8);
    };
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  function msgFor(f) {
    var v = (f.value || '').trim();
    var name = (f.name || '') + ' ' + (f.id || '');
    if (f.required && !v) return 'Preencha este campo.';
    if (f.type === 'tel' || /whatsapp|telefone|celular|phone/i.test(name)) {
      var d = v.replace(/\D/g, '');
      if (d.length < 10 || d.length > 13) return 'Digite o WhatsApp com DDD, ex.: 71 99999-9999.';
    }
    if (f.type === 'email' && v && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'Digite um e-mail valido.';
    return '';
  }
  function show(f, msg) {
    var holder = f.parentElement || f;
    var box = holder.querySelector('.mw-fx-err');
    if (msg) {
      f.classList.add('mw-fx-invalid');
      f.setAttribute('aria-invalid', 'true');
      if (!box) {
        box = document.createElement('span');
        box.className = 'mw-fx-err';
        box.setAttribute('role', 'alert');
        f.insertAdjacentElement('afterend', box);
      }
      box.textContent = msg;
    } else {
      f.classList.remove('mw-fx-invalid');
      f.removeAttribute('aria-invalid');
      if (box) box.remove();
    }
  }
  var FIELDS = 'input:not([type=hidden]):not([type=file]):not([type=submit]):not([type=button]),textarea';
  document.addEventListener('blur', function (e) {
    var f = e.target;
    if (f && f.matches && f.matches(FIELDS)) show(f, msgFor(f));
  }, true);
  document.addEventListener('input', function (e) {
    var f = e.target;
    if (f && f.classList && f.classList.contains('mw-fx-invalid')) show(f, msgFor(f));
  }, true);
  document.addEventListener('submit', function (e) {
    var form = e.target;
    if (!form || !form.querySelectorAll) return;
    var bad = null;
    [].forEach.call(form.querySelectorAll(FIELDS), function (f) {
      var m = msgFor(f);
      if (m) { show(f, m); if (!bad) bad = f; }
    });
    if (bad) {
      e.preventDefault();
      e.stopPropagation();
      try { bad.focus(); } catch (err) {}
    }
  }, true);
})();
