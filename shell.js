/* ============================================================================
   shell.js — global shell progressive enhancements (SPLASH)

   Loaded with `defer`; every behaviour degrades gracefully if it never runs:
   - the header is styled at rest without .is-scrolled,
   - the mobile nav simply wraps under the brand without the drawer,
   - the footer year falls back to the static value already in the markup.
   ========================================================================== */
(function () {
  'use strict';

  /* Footer copyright year — keep it current without editing markup. */
  var year = String(new Date().getFullYear());
  Array.prototype.forEach.call(document.querySelectorAll('[data-year]'), function (el) {
    el.textContent = year;
  });

  /* Header scroll-state: hairline border, ambient shadow, condense on scroll. */
  var nav = document.querySelector('.topnav');
  if (nav) {
    var syncScroll = function () {
      nav.classList.toggle('is-scrolled', window.scrollY > 8);
    };
    syncScroll();
    window.addEventListener('scroll', syncScroll, { passive: true });
  }

  /* Mobile navigation drawer. */
  var toggle = document.querySelector('.nav-toggle');
  var menu = document.getElementById('nav-menu');
  if (toggle && menu) {
    var setOpen = function (open) {
      menu.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    };

    toggle.addEventListener('click', function () {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });

    /* Close after choosing a destination. */
    menu.addEventListener('click', function (event) {
      if (event.target.closest('a')) setOpen(false);
    });

    /* Escape closes the drawer and returns focus to the toggle. */
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });

    /* Growing past the mobile breakpoint clears any open drawer state. */
    var wide = window.matchMedia('(min-width: 721px)');
    var onChange = function () { if (wide.matches) setOpen(false); };
    if (wide.addEventListener) wide.addEventListener('change', onChange);
    else if (wide.addListener) wide.addListener(onChange);
  }

  /* ------------------------------------------------------------------ *
   * Trailer facades → inline player.
   *
   * Each case-study trailer ships as an <a class="cs-video"> facade: a
   * poster + play button that, without JS, links out to YouTube (the safe
   * fallback — and the only behaviour a popup-blocked/sandboxed frame would
   * otherwise get). With JS we upgrade it in place: clicking swaps the link
   * for a real embed that plays *on the page*, so the trailer works even
   * where opening a new tab is blocked. The embed carries the full `allow`
   * permission set (incl. encrypted-media + autoplay) that YouTube requires
   * to play inside an iframe.
   * ------------------------------------------------------------------ */
  var videoId = function (href) {
    var m = /[?&]v=([^&]+)/.exec(href || '');
    return m ? m[1] : '';
  };

  Array.prototype.forEach.call(document.querySelectorAll('a.cs-video'), function (link) {
    link.addEventListener('click', function (event) {
      var id = videoId(link.getAttribute('href'));
      if (!id) return; /* nothing to embed — let the link do its thing */
      event.preventDefault();

      var frame = document.createElement('iframe');
      frame.className = 'cs-embed';
      frame.src = 'https://www.youtube.com/embed/' + id + '?autoplay=1&rel=0';
      frame.title = link.getAttribute('aria-label') || 'Trailer';
      frame.setAttribute(
        'allow',
        'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share'
      );
      frame.setAttribute('allowfullscreen', '');
      frame.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');

      link.parentNode.replaceChild(frame, link);
      if (typeof frame.focus === 'function') frame.focus();
    });
  });

  /* ------------------------------------------------------------------ *
   * Game-jam gallery → in-page detail lightbox.
   *
   * Each cover ships as an <a class="jam-card"> pointing straight at its
   * itch.io page — the no-JS (and popup-blocked) fallback. With JS we
   * intercept the click and open a single reusable dialog populated from the
   * card's data-* attributes: a larger cover, the title, a one-line note, and
   * a real "Play on itch.io" link. The dialog is keyboard-accessible (focus
   * moves in, is trapped, Escape / scrim / close button dismiss it, and focus
   * returns to the card that opened it).
   * ------------------------------------------------------------------ */
  var lightbox = document.querySelector('[data-jam-lightbox]');
  var cards = document.querySelectorAll('.jam-card');

  if (lightbox && cards.length) {
    var lbImg = lightbox.querySelector('#jam-lb-img');
    var lbIdx = lightbox.querySelector('#jam-lb-idx');
    var lbTitle = lightbox.querySelector('#jam-lb-title');
    var lbDesc = lightbox.querySelector('#jam-lb-desc');
    var lbLink = lightbox.querySelector('#jam-lb-link');
    var lbClose = lightbox.querySelector('.jam-lightbox-close');
    var lastFocused = null;

    var focusables = function () {
      return lightbox.querySelectorAll('a[href], button:not([disabled])');
    };

    var closeLightbox = function () {
      lightbox.setAttribute('hidden', '');
      document.removeEventListener('keydown', onKeydown, true);
      if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
      lastFocused = null;
    };

    var onKeydown = function (event) {
      if (event.key === 'Escape') { event.preventDefault(); closeLightbox(); return; }
      if (event.key !== 'Tab') return;
      /* keep Tab inside the dialog */
      var items = focusables();
      if (!items.length) return;
      var first = items[0];
      var last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };

    var openLightbox = function (card) {
      var src = card.getAttribute('data-jam-img') || '';
      var title = card.getAttribute('data-jam-title') || '';
      if (lbImg) { lbImg.setAttribute('src', src); lbImg.setAttribute('alt', title ? title + ' cover art' : ''); }
      if (lbIdx) lbIdx.textContent = card.getAttribute('data-jam-idx') || '';
      if (lbTitle) lbTitle.textContent = title;
      if (lbDesc) lbDesc.textContent = card.getAttribute('data-jam-desc') || '';
      if (lbLink) lbLink.setAttribute('href', card.getAttribute('data-jam-link') || card.getAttribute('href') || '#');

      lastFocused = card;
      lightbox.removeAttribute('hidden');
      document.addEventListener('keydown', onKeydown, true);
      if (lbClose && typeof lbClose.focus === 'function') lbClose.focus();
    };

    Array.prototype.forEach.call(cards, function (card) {
      card.addEventListener('click', function (event) {
        /* let modified clicks (new tab / middle click) hit itch.io directly */
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.button === 1) return;
        event.preventDefault();
        openLightbox(card);
      });
    });

    Array.prototype.forEach.call(lightbox.querySelectorAll('[data-jam-close]'), function (el) {
      el.addEventListener('click', closeLightbox);
    });
  }
})();
