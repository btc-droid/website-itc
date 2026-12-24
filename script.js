/* ==========================================================================
   ITC — IT Circle Makassar
   script.js · Navigasi seluler, scroll-spy, animasi reveal, sorot kartu
   Tanpa dependensi. Tanpa backend.
   ========================================================================== */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;

  var header = doc.getElementById('site-header');
  var nav = doc.getElementById('nav-menu');
  var navToggle = doc.getElementById('nav-toggle');
  var progressBar = doc.getElementById('scroll-progress-bar');
  var navLinks = Array.prototype.slice.call(doc.querySelectorAll('.nav__link'));
  var sections = Array.prototype.slice.call(doc.querySelectorAll('main section[id]'));

  var reduceMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  var mobileQuery = window.matchMedia('(max-width: 960px)');
  var finePointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');

  function prefersReducedMotion() {
    return reduceMotionQuery.matches;
  }

  /* ----------------------------------------------------------------------
     Navigasi seluler (buka / tutup)
     ---------------------------------------------------------------------- */
  function isNavOpen() {
    return navToggle.getAttribute('aria-expanded') === 'true';
  }

  function openNav() {
    if (isNavOpen()) return;
    nav.classList.add('is-open');
    navToggle.setAttribute('aria-expanded', 'true');
    navToggle.setAttribute('aria-label', 'Tutup menu navigasi');
    header.classList.add('menu-open');
    doc.body.classList.add('nav-locked');
  }

  function closeNav(returnFocus) {
    if (!isNavOpen()) return;
    nav.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Buka menu navigasi');
    header.classList.remove('menu-open');
    doc.body.classList.remove('nav-locked');
    if (returnFocus) {
      navToggle.focus();
    }
  }

  if (nav && navToggle) {
    navToggle.addEventListener('click', function () {
      if (isNavOpen()) {
        closeNav(false);
      } else {
        openNav();
      }
    });

    // Tutup setelah memilih tautan
    nav.addEventListener('click', function (event) {
      var link = event.target.closest ? event.target.closest('a') : null;
      if (link) closeNav(false);
    });

    // Tutup dengan Escape dan kembalikan fokus ke tombol
    doc.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && isNavOpen()) {
        closeNav(true);
      }
    });

    // Tutup saat klik di luar header
    doc.addEventListener('click', function (event) {
      if (!isNavOpen()) return;
      if (nav.contains(event.target) || navToggle.contains(event.target)) return;
      closeNav(false);
    });

    // Kembalikan ke tampilan desktop: pastikan panel tertutup
    var onBreakpointChange = function (event) {
      if (!event.matches) closeNav(false);
    };

    if (typeof mobileQuery.addEventListener === 'function') {
      mobileQuery.addEventListener('change', onBreakpointChange);
    } else if (typeof mobileQuery.addListener === 'function') {
      mobileQuery.addListener(onBreakpointChange);
    }
  }

  /* ----------------------------------------------------------------------
     Header, bilah kemajuan gulir, dan penanda bagian aktif
     ---------------------------------------------------------------------- */
  var ticking = false;

  function updateScrollUI() {
    ticking = false;

    var scrollY = window.pageYOffset || root.scrollTop || 0;
    var viewport = window.innerHeight || root.clientHeight || 0;
    var docHeight = Math.max(
      doc.body.scrollHeight,
      root.scrollHeight,
      doc.body.offsetHeight,
      root.offsetHeight,
      root.clientHeight
    );
    var maxScroll = Math.max(docHeight - viewport, 1);

    // Header berubah saat halaman mulai digulir
    if (header) {
      header.classList.toggle('is-scrolled', scrollY > 8);
    }

    // Bilah kemajuan
    if (progressBar) {
      var progress = Math.min(Math.max(scrollY / maxScroll, 0), 1);
      progressBar.style.transform = 'scaleX(' + progress.toFixed(4) + ')';
    }

    // Bagian aktif untuk navigasi: bagian terakhir yang tepinya sudah melewati
    // garis probe (sekitar 35% tinggi layar di bawah header).
    if (sections.length && navLinks.length) {
      var headerHeight = header ? header.offsetHeight : 0;
      var probe = headerHeight + viewport * 0.35;
      var activeId = sections[0].id;

      if (scrollY + viewport >= docHeight - 2) {
        activeId = sections[sections.length - 1].id;
      } else {
        for (var i = 0; i < sections.length; i += 1) {
          var top = sections[i].getBoundingClientRect().top;
          if (top <= probe) {
            activeId = sections[i].id;
          } else {
            break;
          }
        }
      }

      navLinks.forEach(function (link) {
        var href = link.getAttribute('href') || '';
        if (href === '#' + activeId) {
          link.setAttribute('aria-current', 'location');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    }
  }

  function requestScrollUpdate() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(updateScrollUI);
  }

  window.addEventListener('scroll', requestScrollUpdate, { passive: true });
  window.addEventListener('resize', requestScrollUpdate, { passive: true });
  window.addEventListener('load', function () {
    requestScrollUpdate();
    // Muat ulang di tengah halaman: hitung ulang posisi setelah font & gambar siap
    if (window.location.hash) requestScrollUpdate();
  });
  if (doc.fonts && doc.fonts.ready) {
    doc.fonts.ready.then(requestScrollUpdate);
  }
  updateScrollUI();

  /* ----------------------------------------------------------------------
     Animasi muncul saat digulir
     ---------------------------------------------------------------------- */
  var revealItems = Array.prototype.slice.call(doc.querySelectorAll('.reveal'));

  function revealAll() {
    revealItems.forEach(function (item) {
      item.classList.add('is-visible');
    });
  }

  if (!revealItems.length) {
    // tidak ada yang perlu dianimasikan
  } else if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
    revealAll();
  } else {
    var revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -7% 0px' }
    );

    // Tampilkan isi yang sudah berada di layar sejak awal, tanpa menunggu
    // ambang batas, agar bagian pertama langsung terbaca.
    revealItems.forEach(function (item) {
      if (item.getBoundingClientRect().top < window.innerHeight * 0.9) {
        item.classList.add('is-visible');
      } else {
        revealObserver.observe(item);
      }
    });

    // Jika preferensi berubah menjadi "kurangi gerakan", tampilkan semuanya
    var onMotionChange = function (event) {
      if (event.matches) {
        revealAll();
        revealObserver.disconnect();
      }
    };

    if (typeof reduceMotionQuery.addEventListener === 'function') {
      reduceMotionQuery.addEventListener('change', onMotionChange);
    } else if (typeof reduceMotionQuery.addListener === 'function') {
      reduceMotionQuery.addListener(onMotionChange);
    }
  }

  /* ----------------------------------------------------------------------
     Sorot lembut mengikuti kursor pada kartu (khusus perangkat bertetikus)
     ---------------------------------------------------------------------- */
  if (finePointerQuery.matches && !prefersReducedMotion()) {
    var glowCards = Array.prototype.slice.call(doc.querySelectorAll('.glow'));

    glowCards.forEach(function (card) {
      card.addEventListener(
        'pointermove',
        function (event) {
          var rect = card.getBoundingClientRect();
          card.style.setProperty('--mx', (event.clientX - rect.left).toFixed(1) + 'px');
          card.style.setProperty('--my', (event.clientY - rect.top).toFixed(1) + 'px');
        },
        { passive: true }
      );
    });
  }
})();
