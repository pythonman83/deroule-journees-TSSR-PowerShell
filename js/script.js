(function () {
      'use strict';

      // 1. Barre de progression
      const progressBar = document.getElementById('progressBar');
      function updateProgress() {
        const pct = document.documentElement.scrollHeight - window.innerHeight > 0
          ? (window.pageYOffset / (document.documentElement.scrollHeight - window.innerHeight)) * 100 : 0;
        progressBar.style.width = pct + '%';
        progressBar.setAttribute('aria-valuenow', Math.round(pct));
      }
      window.addEventListener('scroll', updateProgress, { passive: true });

      // 2. Bouton retour en haut
      const scrollTopBtn = document.getElementById('scrollTop');
      window.addEventListener('scroll', () => {
        scrollTopBtn.classList.toggle('visible', window.pageYOffset > 400);
      }, { passive: true });
      scrollTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

      // 3. Toggle thème
      const themeToggle = document.getElementById('themeToggle');
      const themeIcon   = document.getElementById('themeIcon');
      const html        = document.documentElement;
      const savedTheme  = localStorage.getItem('ps-theme') || 'dark';
      html.setAttribute('data-bs-theme', savedTheme);
      updateThemeIcon(savedTheme);
      themeToggle.addEventListener('click', () => {
        const next = html.getAttribute('data-bs-theme') === 'dark' ? 'light' : 'dark';
        html.setAttribute('data-bs-theme', next);
        localStorage.setItem('ps-theme', next);
        updateThemeIcon(next);
      });
      function updateThemeIcon(t) {
        themeIcon.className = t === 'dark' ? 'bi bi-moon-stars-fill' : 'bi bi-sun-fill';
      }

      // 4. Navigation active
      const navLinks = document.querySelectorAll('.nav-link-custom');
      const sections = document.querySelectorAll('main section[id]');
      function updateActiveNav() {
        const pos = window.pageYOffset + 120;
        sections.forEach(s => {
          const link = document.querySelector('.nav-link-custom[href="#' + s.id + '"]');
          if (link) link.classList.toggle('active', pos >= s.offsetTop && pos < s.offsetTop + s.offsetHeight);
        });
      }
      window.addEventListener('scroll', updateActiveNav, { passive: true });

      // 5. Fermer menu mobile après clic
      const navCollapse = document.getElementById('mainNav');
      navLinks.forEach(l => l.addEventListener('click', () => {
        if (navCollapse.classList.contains('show')) new bootstrap.Collapse(navCollapse).hide();
      }));

      // 6. Fade-in au scroll
      if ('IntersectionObserver' in window) {
        const obs = new IntersectionObserver(entries => {
          entries.forEach(e => {
            if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); }
          });
        }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
        document.querySelectorAll('.fade-in').forEach(el => obs.observe(el));
      } else {
        document.querySelectorAll('.fade-in').forEach(el => el.classList.add('visible'));
      }

      // 7. Sons retour en haut
      let _ctx = null;
      function getCtx() {
        if (!_ctx) _ctx = new (window.AudioContext || window.webkitAudioContext)();
        if (_ctx.state === 'suspended') _ctx.resume();
        return _ctx;
      }
      function getMaster(ctx) {
        const comp = ctx.createDynamicsCompressor();
        comp.threshold.value = -6; comp.knee.value = 3; comp.ratio.value = 4;
        comp.attack.value = 0.001; comp.release.value = 0.15;
        comp.connect(ctx.destination); return comp;
      }
      function playDepart() {
        const ctx = getCtx(), out = getMaster(ctx), now = ctx.currentTime;
        const p = ctx.createOscillator(), pg = ctx.createGain();
        p.type = 'sine'; p.frequency.setValueAtTime(120, now); p.frequency.exponentialRampToValueAtTime(38, now + 0.18);
        pg.gain.setValueAtTime(0.85, now); pg.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        p.connect(pg); pg.connect(out); p.start(now); p.stop(now + 0.25);
        const s = ctx.createOscillator(), sg = ctx.createGain(), hpf = ctx.createBiquadFilter();
        s.type = 'sawtooth'; s.frequency.setValueAtTime(160, now + 0.02); s.frequency.exponentialRampToValueAtTime(1800, now + 0.42);
        sg.gain.setValueAtTime(0, now); sg.gain.linearRampToValueAtTime(0.55, now + 0.06); sg.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
        hpf.type = 'highpass'; hpf.frequency.setValueAtTime(300, now); hpf.frequency.exponentialRampToValueAtTime(1400, now + 0.42);
        s.connect(hpf); hpf.connect(sg); sg.connect(out); s.start(now + 0.02); s.stop(now + 0.46);
      }
      function playArrival() {
        const ctx = getCtx(), out = getMaster(ctx), now = ctx.currentTime;
        [523.25,659.25,783.99,1046.50].forEach((f, i) => {
          const t = now + [0,0.09,0.18,0.28][i], o = ctx.createOscillator(), g = ctx.createGain();
          o.type = 'triangle'; o.frequency.setValueAtTime(f, t);
          g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.65, t + 0.018); g.gain.exponentialRampToValueAtTime(0.001, t + 0.95);
          o.connect(g); g.connect(out); o.start(t); o.stop(t + 1);
        });
      }
      let _scrolling = false, _arrived = false, _last = window.pageYOffset || 0;
      scrollTopBtn.addEventListener('click', () => { _scrolling = true; _arrived = false; playDepart(); });
      window.addEventListener('scroll', () => {
        if (!_scrolling || _arrived) return;
        const pos = Math.round(window.pageYOffset || 0);
        if (pos <= 3) { _arrived = true; _scrolling = false; playArrival(); return; }
        if (pos > _last) _scrolling = false;
        _last = pos;
      }, { passive: true });

      // Init
      updateProgress();
      updateActiveNav();
      console.log('%c✓ Synthèse Déroulé PowerShell TSSR chargée', 'color:#f0c674;font-weight:bold;font-size:14px;');
    })();
 

  
  
    const JOURS_FR = ["dimanche","lundi","mardi","mercredi","jeudi","vendredi","samedi"];
    const MOIS_FR  = ["janvier","février","mars","avril","mai","juin",
                      "juillet","août","septembre","octobre","novembre","décembre"];

    document.querySelectorAll(".section-number[data-day]").forEach(function(el) {
      var jourIndex = parseInt(el.getAttribute("data-day"), 10) - 1;
      var date = new Date();
      date.setDate(date.getDate() + jourIndex);
      var nomJour = JOURS_FR[date.getDay()];
      nomJour = nomJour.charAt(0).toUpperCase() + nomJour.slice(1);
      var dateFormatee = nomJour + " " + date.getDate() + " " + MOIS_FR[date.getMonth()] + " " + date.getFullYear();
      el.innerHTML = "Jour " + (jourIndex + 1) + " \u2014 " + dateFormatee;
    });

    /* ============================================
       CHECKBOXES — TRANCHES HORAIRES
       Injection dynamique + persistance localStorage
       ============================================ */
    (function () {
      'use strict';

      document.querySelectorAll('.schedule-item').forEach(function (item, globalIdx) {
        // Clé unique : section + index local dans la liste
        var section   = item.closest('section');
        var sectionId = section ? section.id : 'global';
        var list      = section ? section.querySelectorAll('.schedule-item') : document.querySelectorAll('.schedule-item');
        var localIdx  = Array.prototype.indexOf.call(list, item);
        var storageKey = 'ps-done-' + sectionId + '-' + localIdx;

        // Récupérer le titre pour l'aria-label
        var titleEl = item.querySelector('.sched-title');
        var titleText = titleEl ? titleEl.textContent.trim() : 'tranche horaire';

        // Créer la checkbox
        var cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.className = 'sched-check';
        cb.setAttribute('aria-label', 'Marquer comme effectué : ' + titleText);
        cb.setAttribute('title', 'Cocher pour barrer cette tranche');

        // Restaurer l'état persisté
        if (localStorage.getItem(storageKey) === '1') {
          cb.checked = true;
          item.classList.add('done');
        }

        // Écouter le changement
        cb.addEventListener('change', function () {
          item.classList.toggle('done', cb.checked);
          try {
            localStorage.setItem(storageKey, cb.checked ? '1' : '0');
          } catch (e) { /* quota dépassé, silencieux */ }
        });

        // Insérer en premier enfant du schedule-item
        item.insertBefore(cb, item.firstChild);
      });

      console.log('%c✓ Checkboxes tranches horaires initialisées', 'color:#10b981;font-weight:bold;font-size:12px;');
    })();
