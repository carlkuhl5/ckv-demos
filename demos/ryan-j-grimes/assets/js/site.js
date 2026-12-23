/* RyanJGrimes.com — CKV Media. */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Streamline links ----------
     One address, set in assets/js/config.js. Every link marked with
     data-streamline is pointed at it, so the domain changes in one place. */
  var slBase = (window.SITE_CONFIG || {}).STREAMLINE_BASE;
  if (slBase) {
    if (slBase.charAt(slBase.length - 1) !== '/') slBase += '/';
    document.querySelectorAll('[data-streamline]').forEach(function (a) {
      a.setAttribute('href', slBase + (a.getAttribute('data-streamline') || ''));
    });
  }

  /* ---------- Mobile nav ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('primary-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      nav.classList.toggle('open', !open);
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        toggle.setAttribute('aria-expanded', 'false');
        nav.classList.remove('open');
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        toggle.setAttribute('aria-expanded', 'false');
        nav.classList.remove('open');
        toggle.focus();
      }
    });
  }

  /* ---------- Disclosure ("See more" proof points) ---------- */
  document.querySelectorAll('[data-disclosure]').forEach(function (btn) {
    var panel = document.getElementById(btn.getAttribute('aria-controls'));
    if (!panel) return;
    var moreLabel = btn.getAttribute('data-label-more') || 'See more';
    var lessLabel = btn.getAttribute('data-label-less') || 'See less';
    var text = btn.querySelector('.disclosure-text');

    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      panel.setAttribute('data-open', String(!open));
      panel.hidden = false;
      if (text) text.textContent = open ? moreLabel : lessLabel;
    });
  });

  /* ---------- Special Events tabs ---------- */
  var eventTabs = Array.prototype.slice.call(document.querySelectorAll('[data-event-tab]'));
  if (eventTabs.length) {
    var activateEvent = function (tab) {
      eventTabs.forEach(function (t) {
        var selected = t === tab;
        t.setAttribute('aria-selected', String(selected));
        t.tabIndex = selected ? 0 : -1;
        t.classList.toggle('is-active', selected);
        var panel = document.getElementById(t.getAttribute('aria-controls'));
        if (!panel) return;
        panel.classList.toggle('is-active', selected);
        panel.hidden = !selected;
      });
    };

    activateEvent(eventTabs.filter(function (t) { return t.getAttribute('aria-selected') === 'true'; })[0] || eventTabs[0]);

    eventTabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { activateEvent(tab); });
      tab.addEventListener('keydown', function (e) {
        var next = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = eventTabs[(i + 1) % eventTabs.length];
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = eventTabs[(i - 1 + eventTabs.length) % eventTabs.length];
        if (e.key === 'Home') next = eventTabs[0];
        if (e.key === 'End') next = eventTabs[eventTabs.length - 1];
        if (!next) return;
        e.preventDefault();
        activateEvent(next);
        next.focus();
      });
    });
  }

  /* ---------- Video testimonial cards ----------
     Desktop: load on scroll into view, play muted on hover.
     Touch:   tap to play / pause.
     Click:   would open the full video with sound in the full build.   */
  var cards = document.querySelectorAll('[data-vid]');
  if (cards.length) {
    var canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    var load = function (card) {
      var v = card.querySelector('video');
      if (!v || v.dataset.loaded === '1') return v;
      var src = v.getAttribute('data-src');
      if (src) {
        v.setAttribute('src', src);
        v.load();
      }
      v.dataset.loaded = '1';
      return v;
    };

    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            load(en.target);
            io.unobserve(en.target);
          }
        });
      }, { rootMargin: '200px' });
      cards.forEach(function (c) { io.observe(c); });
    } else {
      cards.forEach(load);
    }

    var play = function (card) {
      var v = load(card);
      if (!v || !v.getAttribute('src')) return;
      card.classList.add('is-playing');
      var p = v.play();
      if (p && p.catch) p.catch(function () { card.classList.remove('is-playing'); });
    };
    var stop = function (card) {
      var v = card.querySelector('video');
      card.classList.remove('is-playing');
      if (v && !v.paused) { v.pause(); v.currentTime = 0; }
    };

    cards.forEach(function (card) {
      if (canHover && !reduceMotion) {
        card.addEventListener('mouseenter', function () { play(card); });
        card.addEventListener('mouseleave', function () { stop(card); });
        card.addEventListener('focus', function () { play(card); });
        card.addEventListener('blur', function () { stop(card); });
      }
      card.addEventListener('click', function () {
        if (card.classList.contains('is-playing')) { stop(card); } else { play(card); }
      });
    });
  }

  /* ---------- Video sign-up form ---------- */
  var form = document.getElementById('video-form');
  if (form) {
    var live = document.querySelector('.form-live');
    var thanks = document.getElementById('thanks');

    var setError = function (input, message) {
      var field = input.closest('.field');
      var err = field ? field.querySelector('.err') : null;
      input.setAttribute('aria-invalid', message ? 'true' : 'false');
      if (err) {
        err.textContent = message || '';
        err.classList.toggle('show', !!message);
      }
      return !message;
    };

    var validate = function (input) {
      var v = input.value.trim();
      if (!v) return setError(input, (input.dataset.label || 'This field') + ' is required.');
      if (input.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) {
        return setError(input, 'Enter an email address we can send the link to.');
      }
      if (input.type === 'tel' && (v.replace(/\D/g, '').length < 10)) {
        return setError(input, 'Enter a phone number with area code.');
      }
      return setError(input, '');
    };

    var inputs = Array.prototype.slice.call(form.querySelectorAll('input[required]'));
    inputs.forEach(function (input) {
      input.addEventListener('blur', function () { validate(input); });
      input.addEventListener('input', function () {
        if (input.getAttribute('aria-invalid') === 'true') validate(input);
      });
    });

    var cfg = window.SITE_CONFIG || {};
    var endpoint = (cfg.FORM_ENDPOINT || '').trim();
    var status = document.getElementById('form-status');
    var submitBtn = form.querySelector('button[type="submit"]');

    // Connected? Then the two "not connected yet" notes are no longer true.
    if (endpoint) {
      ['form-demo-note', 'thanks-demo-note'].forEach(function (id) {
        var n = document.getElementById(id);
        if (n && n.parentNode) n.parentNode.removeChild(n);
      });
    }

    var setStatus = function (message) {
      if (!status) return;
      status.textContent = message || '';
      status.classList.toggle('show', !!message);
    };

    var showThanks = function () {
      if (live) live.setAttribute('data-hidden', 'true');
      if (thanks) {
        thanks.classList.add('show');
        thanks.setAttribute('tabindex', '-1');
        thanks.focus({ preventScroll: true });
        thanks.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
      }
    };

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (form.querySelector('.hp input') && form.querySelector('.hp input').value) return;

      var ok = true;
      var firstBad = null;
      inputs.forEach(function (input) {
        if (!validate(input)) { ok = false; if (!firstBad) firstBad = input; }
      });
      if (!ok) { if (firstBad) firstBad.focus(); return; }

      setStatus('');

      // No endpoint configured: validate and show the panel, send nothing.
      if (!endpoint || typeof window.fetch !== 'function') { showThanks(); return; }

      var restore = submitBtn ? submitBtn.innerHTML : '';
      if (submitBtn) { submitBtn.disabled = true; submitBtn.innerHTML = 'Sending…'; }

      var controller = ('AbortController' in window) ? new AbortController() : null;
      var timer = setTimeout(function () { if (controller) controller.abort(); }, 15000);

      var payload = {
        name: form.querySelector('#f-name').value.trim(),
        email: form.querySelector('#f-email').value.trim(),
        phone: form.querySelector('#f-phone').value.trim(),
        source: window.location.href,
        submittedAt: new Date().toISOString(),
        company_url: (form.querySelector('.hp input') || {}).value || ''
      };

      fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller ? controller.signal : undefined
      }).then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        clearTimeout(timer);
        showThanks();
      }).catch(function () {
        clearTimeout(timer);
        if (submitBtn) { submitBtn.disabled = false; submitBtn.innerHTML = restore; }
        setStatus('That did not go through. Try again, or book a call and we will send the link.');
      });
    });
  }

  /* ---------- Reveal on scroll ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if (reveals.length && 'IntersectionObserver' in window && !reduceMotion) {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); ro.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    reveals.forEach(function (el, i) {
      el.style.transitionDelay = (Math.min(i % 4, 3) * 70) + 'ms';
      ro.observe(el);
    });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }
})();
