/* Fenyx Club - retorno de toque, estado de carregamento, guarda de duplo toque,
   menu sempre visivel e validacao imediata de campos. Sem dependencias. */
(function () {
  if (window.__fxUx) return;
  window.__fxUx = 1;

  var GUARD = 1300;
  var lastTime = 0;
  var lastEl = null;
  var CTA = 'a.cta,a.cta2,a.qbtn,a.nav-cta,a.fx-wa-float,.fx-btn-primary,.fx-btn-big,a[href*="wa.me"],a[href*="tally.so"],a[href^="/pedido"]';

  function ctaOf(el) {
    if (!el || !el.closest) return null;
    try { return el.closest(CTA); } catch (e) { return null; }
  }

  /* 1 + 2 + 4: retorno no toque, estado de carregamento e um clique por vez */
  document.addEventListener('click', function (e) {
    var a = ctaOf(e.target);
    if (!a) return;
    var now = Date.now();
    var sameTarget = lastEl && a.href && lastEl.href && a.href === lastEl.href;
    if (now - lastTime < GUARD && (a === lastEl || sameTarget)) {
      e.preventDefault();
      e.stopPropagation();
      return false;
    }
    lastTime = now;
    lastEl = a;
    a.classList.add('fx-busy');
    a.setAttribute('aria-busy', 'true');
    var blank = a.target === '_blank';
    var internal = a.origin === location.origin && !blank;
    if (internal) document.documentElement.classList.add('fx-loading');
    setTimeout(function () {
      a.classList.remove('fx-busy');
      a.removeAttribute('aria-busy');
    }, blank ? GUARD : 3000);
  }, true);

  /* 3: menu fixo sempre acessivel, com sombra ao rolar */
  var nav = document.querySelector('body>nav');
  if (nav) {
    var onScroll = function () {
      nav.classList.toggle('fx-nav-scrolled', (window.scrollY || 0) > 8);
    };
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* 5: qualquer campo valida e avisa na hora */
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
    var box = holder.querySelector('.fx-err');
    if (msg) {
      f.classList.add('fx-invalid');
      f.setAttribute('aria-invalid', 'true');
      if (!box) {
        box = document.createElement('span');
        box.className = 'fx-err';
        box.setAttribute('role', 'alert');
        f.insertAdjacentElement('afterend', box);
      }
      box.textContent = msg;
    } else {
      f.classList.remove('fx-invalid');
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
    if (f && f.classList && f.classList.contains('fx-invalid')) show(f, msgFor(f));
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
