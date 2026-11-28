/* ==========================================================
   Hayamax - script.js
   Interações do site institucional
   ========================================================== */

(function () {
  'use strict';

  var FOUNDATION = new Date(1997, 1, 28); // 28/02/1997
  var CONTACT_EMAIL = 'auditoria@hayamax.com.br';

  /* ---------- Utilitários ---------- */
  function $(selector, scope) {
    return (scope || document).querySelector(selector);
  }
  function $all(selector, scope) {
    return Array.prototype.slice.call((scope || document).querySelectorAll(selector));
  }
  function safeStorage(action, key, value) {
    try {
      if (action === 'get') return window.localStorage.getItem(key);
      if (action === 'set') window.localStorage.setItem(key, value);
    } catch (e) {
      return null;
    }
    return null;
  }

  /* ---------- Tempo de empresa ---------- */
  function companyAge() {
    var now = new Date();
    var years = now.getFullYear() - FOUNDATION.getFullYear();
    var months = now.getMonth() - FOUNDATION.getMonth();
    if (now.getDate() < FOUNDATION.getDate()) months -= 1;
    if (months < 0) {
      years -= 1;
      months += 12;
    }
    return { years: years, months: months };
  }

  function renderCompanyAge() {
    var age = companyAge();
    var el = $('#companyAge');
    if (el) {
      var txt = age.years + (age.years === 1 ? ' ano' : ' anos');
      if (age.months > 0) txt += ' e ' + age.months + (age.months === 1 ? ' mês' : ' meses');
      el.textContent = txt;
    }
    var stat = $('#statYears');
    if (stat) stat.setAttribute('data-target', String(age.years));
  }

  /* ---------- Ano no rodapé ---------- */
  function renderYear() {
    var y = $('#year');
    if (y) y.textContent = new Date().getFullYear();
  }

  /* ---------- Cabeçalho, progresso e botão topo ---------- */
  function initScrollUI() {
    var header = $('#header');
    var progress = $('#progress');
    var toTop = $('#toTop');

    function onScroll() {
      var scrollTop = window.pageYOffset || document.documentElement.scrollTop;
      var height = document.documentElement.scrollHeight - window.innerHeight;
      var pct = height > 0 ? (scrollTop / height) * 100 : 0;

      if (header) header.classList.toggle('scrolled', scrollTop > 40);
      if (progress) progress.style.width = pct + '%';
      if (toTop) toTop.classList.toggle('visible', scrollTop > 500);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (toTop) {
      toTop.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  }

  /* ---------- Menu mobile ---------- */
  function initMenu() {
    var toggle = $('#menuToggle');
    var nav = $('#nav');
    if (!toggle || !nav) return;

    function setOpen(open) {
      nav.classList.toggle('open', open);
      toggle.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', String(open));
      document.body.classList.toggle('no-scroll', open);
    }

    toggle.addEventListener('click', function () {
      setOpen(!nav.classList.contains('open'));
    });

    $all('a', nav).forEach(function (link) {
      link.addEventListener('click', function () {
        setOpen(false);
      });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setOpen(false);
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 1080) setOpen(false);
    });
  }

  /* ---------- Link ativo no menu ---------- */
  function initActiveNav() {
    var links = $all('.nav__link');
    var map = {};
    links.forEach(function (link) {
      var id = link.getAttribute('href').replace('#', '');
      map[id] = link;
    });

    var sections = Object.keys(map)
      .map(function (id) { return document.getElementById(id); })
      .filter(Boolean);

    if (!('IntersectionObserver' in window)) return;

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          links.forEach(function (l) { l.classList.remove('active'); });
          var link = map[entry.target.id];
          if (link) link.classList.add('active');
        }
      });
    }, { rootMargin: '-40% 0px -55% 0px', threshold: 0 });

    sections.forEach(function (s) { observer.observe(s); });
  }

  /* ---------- Animação de entrada ---------- */
  function initReveal() {
    var selectors = [
      '.section__head', '.about__text', '.mvv', '.card--icon', '.feature',
      '.step', '.state', '.data-card', '.accordion__item', '.contact__item',
      '.form', '.map', '.policy', '.privacy__toc', '.stat'
    ];
    var items = $all(selectors.join(','));

    if (!('IntersectionObserver' in window)) return;

    items.forEach(function (el, i) {
      el.classList.add('reveal');
      el.style.transitionDelay = (i % 4) * 70 + 'ms';
    });

    var observer = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var target = entry.target;
          target.classList.add('in-view');
          obs.unobserve(target);
          // remove o atraso escalonado depois da entrada, para não atrasar o hover
          window.setTimeout(function () { target.style.transitionDelay = ''; }, 1000);
        }
      });
    }, { threshold: 0.12 });

    items.forEach(function (el) { observer.observe(el); });
  }

  /* ---------- Contadores ---------- */
  function initCounters() {
    var counters = $all('.stat__number');
    if (!counters.length) return;

    function animate(el) {
      var target = parseInt(el.getAttribute('data-target'), 10) || 0;
      var suffix = el.getAttribute('data-suffix') || '';
      var duration = 1600;
      var start = null;

      function step(ts) {
        if (!start) start = ts;
        var progress = Math.min((ts - start) / duration, 1);
        var eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(target * eased) + suffix;
        if (progress < 1) window.requestAnimationFrame(step);
      }
      window.requestAnimationFrame(step);
    }

    if (!('IntersectionObserver' in window)) {
      counters.forEach(function (el) {
        el.textContent = (el.getAttribute('data-target') || '0') + (el.getAttribute('data-suffix') || '');
      });
      return;
    }

    var observer = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animate(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    counters.forEach(function (el) { observer.observe(el); });
  }

  /* ---------- Abas de estados ---------- */
  function initTabs() {
    var wrapper = $('#stateTabs');
    if (!wrapper) return;

    var tabs = $all('.tab', wrapper);
    var panels = $all('.tabs__panel', wrapper);

    function activate(tab) {
      var id = tab.getAttribute('data-tab');
      tabs.forEach(function (t) {
        var on = t === tab;
        t.classList.toggle('active', on);
        t.setAttribute('aria-selected', String(on));
      });
      panels.forEach(function (p) {
        var on = p.id === 'tab-' + id;
        p.classList.toggle('active', on);
        p.hidden = !on;
      });
    }

    tabs.forEach(function (tab, index) {
      tab.addEventListener('click', function () { activate(tab); });
      tab.addEventListener('keydown', function (e) {
        var next = null;
        if (e.key === 'ArrowRight') next = tabs[(index + 1) % tabs.length];
        if (e.key === 'ArrowLeft') next = tabs[(index - 1 + tabs.length) % tabs.length];
        if (next) {
          e.preventDefault();
          next.focus();
          activate(next);
        }
      });
    });
  }

  /* ---------- Copiar dados ---------- */
  var toastTimer = null;
  function showToast(message) {
    var toast = $('#toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'toast';
      toast.className = 'toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    toast.innerHTML = '<i class="fa-solid fa-circle-check"></i> ' + message;
    toast.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove('show');
    }, 2200);
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand('copy') ? resolve() : reject();
      } catch (e) {
        reject(e);
      }
      document.body.removeChild(area);
    });
  }

  function initCopy() {
    $all('.copy').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var text = btn.getAttribute('data-copy');
        var icon = $('i', btn);
        copyText(text).then(function () {
          showToast('Copiado para a área de transferência');
          btn.classList.add('copied');
          if (icon) icon.className = 'fa-solid fa-check';
          window.setTimeout(function () {
            btn.classList.remove('copied');
            if (icon) icon.className = 'fa-regular fa-copy';
          }, 1600);
        }).catch(function () {
          showToast('Não foi possível copiar');
        });
      });
    });
  }

  /* ---------- FAQ (acordeão) ---------- */
  function initAccordion() {
    var items = $all('.accordion__item');

    items.forEach(function (item) {
      var head = $('.accordion__head', item);
      var body = $('.accordion__body', item);
      if (!head || !body) return;

      head.addEventListener('click', function () {
        var isOpen = item.classList.contains('open');

        items.forEach(function (other) {
          var oBody = $('.accordion__body', other);
          var oHead = $('.accordion__head', other);
          other.classList.remove('open');
          if (oBody) oBody.style.maxHeight = null;
          if (oHead) oHead.setAttribute('aria-expanded', 'false');
        });

        if (!isOpen) {
          item.classList.add('open');
          head.setAttribute('aria-expanded', 'true');
          body.style.maxHeight = body.scrollHeight + 'px';
        }
      });
    });
  }

  /* ---------- Formulário de contato ---------- */
  function maskPhone(value) {
    var d = value.replace(/\D/g, '').slice(0, 11);
    if (d.length <= 2) return d.length ? '(' + d : '';
    if (d.length <= 6) return '(' + d.slice(0, 2) + ') ' + d.slice(2);
    if (d.length <= 10) return '(' + d.slice(0, 2) + ') ' + d.slice(2, 6) + '-' + d.slice(6);
    return '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7);
  }

  function isEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
  }

  function initForm() {
    var form = $('#contactForm');
    if (!form) return;

    var status = $('#formStatus');
    var phone = $('#phone');

    if (phone) {
      phone.addEventListener('input', function () {
        phone.value = maskPhone(phone.value);
      });
    }

    function setStatus(message, type) {
      if (!status) return;
      status.textContent = message;
      status.className = 'form__status ' + (type || '');
    }

    function markInvalid(field, invalid) {
      var wrap = field.closest('.field') || field.closest('.check');
      if (wrap) wrap.classList.toggle('invalid', invalid);
    }

    $all('input, textarea, select', form).forEach(function (field) {
      field.addEventListener('input', function () { markInvalid(field, false); });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var name = $('#name');
      var email = $('#email');
      var message = $('#message');
      var consent = $('#consent');
      var company = $('#company');
      var subject = $('#subject');
      var valid = true;

      [name, email, message, consent].forEach(function (f) { markInvalid(f, false); });

      if (!name.value.trim()) { markInvalid(name, true); valid = false; }
      if (!isEmail(email.value.trim())) { markInvalid(email, true); valid = false; }
      if (message.value.trim().length < 10) { markInvalid(message, true); valid = false; }
      if (!consent.checked) { markInvalid(consent, true); valid = false; }

      if (!valid) {
        setStatus('Revise os campos destacados e tente novamente.', 'error');
        return;
      }

      var lines = [
        'Nome: ' + name.value.trim(),
        'Empresa: ' + (company.value.trim() || '-'),
        'E-mail: ' + email.value.trim(),
        'Telefone: ' + (phone.value.trim() || '-'),
        '',
        message.value.trim()
      ];

      var mailto = 'mailto:' + CONTACT_EMAIL +
        '?subject=' + encodeURIComponent('[Site] ' + subject.value) +
        '&body=' + encodeURIComponent(lines.join('\n'));

      setStatus('Abrindo seu aplicativo de e-mail...', 'success');
      window.location.href = mailto;
    });
  }

  /* ---------- Índice da política de privacidade ---------- */
  function initPrivacyToc() {
    var toc = $('#privacyToc');
    if (!toc || !('IntersectionObserver' in window)) return;

    var links = $all('a', toc);
    var map = {};
    links.forEach(function (a) { map[a.getAttribute('href').replace('#', '')] = a; });

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          links.forEach(function (l) { l.classList.remove('active'); });
          var link = map[entry.target.id];
          if (link) link.classList.add('active');
        }
      });
    }, { rootMargin: '-25% 0px -65% 0px', threshold: 0 });

    $all('.policy').forEach(function (p) { observer.observe(p); });
  }

  /* ---------- Aviso de cookies ---------- */
  function initCookies() {
    var banner = $('#cookieBanner');
    if (!banner) return;

    if (safeStorage('get', 'hayamax_cookies')) return;

    window.setTimeout(function () {
      banner.hidden = false;
      window.requestAnimationFrame(function () { banner.classList.add('show'); });
    }, 1200);

    function close(choice) {
      safeStorage('set', 'hayamax_cookies', choice);
      banner.classList.remove('show');
      window.setTimeout(function () { banner.hidden = true; }, 400);
    }

    var accept = $('#cookieAccept');
    var decline = $('#cookieDecline');
    if (accept) accept.addEventListener('click', function () { close('accepted'); });
    if (decline) decline.addEventListener('click', function () { close('declined'); });
  }

  /* ---------- Inicialização ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    renderCompanyAge();
    renderYear();
    initScrollUI();
    initMenu();
    initActiveNav();
    initReveal();
    initCounters();
    initTabs();
    initCopy();
    initAccordion();
    initForm();
    initPrivacyToc();
    initCookies();
  });
})();
