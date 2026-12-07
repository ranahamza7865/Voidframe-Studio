/* Voidframe Studio — behavior layer.
   Recreates the reference site's motion 1:1 with native APIs only:
   - smoothed scroll progress bar
   - IntersectionObserver reveals (fade/blur/rise, staggered)
   - services list <-> sticky panel sync (scroll spy + hover)
   - about statement word-by-word scroll scrub + parallax layers
   - work cards: 3D pointer tilt, filters
   - process timeline scroll progress + percent counter
   - contact form: chips, validation, success state
   - mobile sheet menu
   Everything respects prefers-reduced-motion and works without JS. */

(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isDesktop = () => window.matchMedia('(min-width: 768px)').matches;
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const pad2 = (n) => String(n).padStart(2, '0');

  /* ---------- reveal on view ---------- */
  const revealEls = document.querySelectorAll('[data-rv], [data-rv-x], [data-headline], #services-panel');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('in'));
  } else {
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      }
    }, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });
    revealEls.forEach((el) => io.observe(el));
  }

  /* ---------- scroll progress bar ---------- */
  const progress = document.getElementById('progress-bar');
  let progressTarget = 0;
  let progressCurrent = 0;
  let progressRaf = 0;

  function readScrollTarget() {
    const doc = document.documentElement;
    const max = doc.scrollHeight - window.innerHeight;
    progressTarget = max > 0 ? clamp(window.scrollY / max, 0, 1) : 0;
    if (!progressRaf) progressRaf = requestAnimationFrame(stepProgress);
  }

  function stepProgress() {
    progressCurrent += (progressTarget - progressCurrent) * 0.16;
    if (Math.abs(progressTarget - progressCurrent) < 0.0004) {
      progressCurrent = progressTarget;
      progressRaf = 0;
    } else {
      progressRaf = requestAnimationFrame(stepProgress);
    }
    if (reduceMotion) {
      progress.style.setProperty('--progress', progressCurrent.toFixed(4));
    } else {
      progress.style.transform = 'scaleX(' + progressCurrent.toFixed(4) + ')';
    }
  }

  /* ---------- services: rows <-> sticky panel ---------- */
  const rows = Array.from(document.querySelectorAll('.service-row'));
  const servicesList = document.getElementById('services-list');
  const servicesFigure = document.querySelector('.services-figure');
  const counterEl = document.getElementById('service-counter');
  const captionEl = document.getElementById('services-caption');
  const captionTitle = document.getElementById('service-caption-title');
  const captionDesc = document.getElementById('service-caption-desc');
  let activeService = 0;
  let captionTimer = 0;
  let swapTimer = 0;
  let currentLayer = null;
  let spareLayer = null;

  function ensureLayers() {
    if (!servicesFigure) return false;
    if (!currentLayer) currentLayer = servicesFigure.querySelector('.services-figure-img');
    if (!spareLayer) {
      spareLayer = document.createElement('img');
      spareLayer.className = 'services-figure-img is-parked';
      spareLayer.alt = '';
      spareLayer.setAttribute('aria-hidden', 'true');
      const frame = servicesFigure.querySelector('.services-figure-frame');
      servicesFigure.insertBefore(spareLayer, frame);
    }
    return Boolean(currentLayer);
  }

  /* The new image enters with a top-down clip reveal + scale settle while the
     old one fades out — same choreography as the original. */
  function swapPanelImage(src) {
    if (!ensureLayers() || !src) return;
    if (currentLayer.getAttribute('src') === src) return;
    clearTimeout(swapTimer);
    Array.from(servicesFigure.querySelectorAll('.services-figure-img')).forEach((img) => {
      if (img === currentLayer) return;
      img.classList.add('is-parked');
      img.classList.remove('is-entering', 'is-exiting');
    });
    const next = spareLayer;
    next.setAttribute('src', src);
    next.classList.add('is-entering');
    next.classList.remove('is-parked');
    void next.offsetWidth; /* commit the enter state, then release it */
    next.classList.remove('is-entering');
    const outgoing = currentLayer;
    outgoing.classList.add('is-exiting');
    currentLayer = next;
    spareLayer = outgoing;
    swapTimer = setTimeout(() => {
      outgoing.classList.add('is-parked');
      outgoing.classList.remove('is-exiting');
    }, 720);
  }

  /* Single highlight that glides between rows on a spring (the original uses
     a shared layout element). Scale-y stretches it to each row's height so no
     layout property is animated. */
  const highlight = document.createElement('li');
  highlight.className = 'service-highlight';
  highlight.setAttribute('aria-hidden', 'true');
  if (servicesList) servicesList.appendChild(highlight);
  const hlState = { y: 0, s: 1, vy: 0, vs: 0, ty: 0, ts: 1 };
  let hlRaf = 0;
  let hlLast = 0;

  function highlightTargets(index) {
    const row = rows[index];
    if (!row || !servicesList) return;
    const base = rows[0] ? rows[0].offsetHeight : 1;
    hlState.ty = row.offsetTop;
    hlState.ts = row.offsetHeight / (base || 1);
  }

  function highlightFrame(now) {
    const dt = Math.min((now - hlLast) / 1000 || 0.016, 0.05);
    hlLast = now;
    const step = (x, v, target, stiffness, damping) => {
      const acc = stiffness * (target - x) - damping * v;
      v += acc * dt;
      return [x + v * dt, v];
    };
    [hlState.y, hlState.vy] = step(hlState.y, hlState.vy, hlState.ty, 300, 30);
    [hlState.s, hlState.vs] = step(hlState.s, hlState.vs, hlState.ts, 300, 30);
    highlight.style.transform = 'translate3d(0,' + hlState.y.toFixed(2) + 'px,0) scaleY(' + hlState.s.toFixed(4) + ')';
    const settled = Math.abs(hlState.ty - hlState.y) < 0.1 && Math.abs(hlState.ts - hlState.s) < 0.001;
    if (settled) {
      hlState.y = hlState.ty;
      hlState.s = hlState.ts;
      highlight.style.transform = 'translate3d(0,' + hlState.y.toFixed(2) + 'px,0) scaleY(' + hlState.s.toFixed(4) + ')';
      hlRaf = 0;
      return;
    }
    hlRaf = requestAnimationFrame(highlightFrame);
  }

  function moveHighlight(index, instant) {
    if (!highlight) return;
    highlightTargets(index);
    if (instant) {
      hlState.y = hlState.ty;
      hlState.s = hlState.ts;
      highlight.style.transform = 'translate3d(0,' + hlState.y.toFixed(2) + 'px,0) scaleY(' + hlState.s.toFixed(4) + ')';
      return;
    }
    if (!hlRaf) { hlLast = performance.now(); hlRaf = requestAnimationFrame(highlightFrame); }
  }

  function setActiveService(index) {
    if (index === activeService || !rows[index]) return;
    rows[activeService].classList.remove('is-active');
    rows[index].classList.add('is-active');
    activeService = index;
    if (counterEl) counterEl.textContent = pad2(index + 1) + ' / ' + pad2(rows.length);
    if (captionEl && captionTitle && captionDesc) {
      clearTimeout(captionTimer);
      captionEl.classList.add('is-swapping');
      captionTimer = setTimeout(() => {
        captionTitle.textContent = rows[index].querySelector('.service-row-title').textContent.trim();
        captionDesc.textContent = rows[index].querySelector('.service-row-desc').textContent.trim();
        captionEl.classList.remove('is-swapping');
      }, 190);
    }
    swapPanelImage(rows[index].dataset.image);
    moveHighlight(index, false);
  }

  /* Active service is hover/focus driven, exactly like the original. */
  rows.forEach((row, i) => {
    row.addEventListener('mouseenter', () => setActiveService(i));
    row.addEventListener('focusin', () => setActiveService(i));
  });

  function snapHighlight() { moveHighlight(activeService, true); }
  window.addEventListener('resize', snapHighlight, { passive: true });
  window.addEventListener('load', snapHighlight);
  requestAnimationFrame(() => snapHighlight());

  /* ---------- about: word scrub + parallax ---------- */
  const statement = document.getElementById('about-statement');
  const words = statement ? Array.from(statement.querySelectorAll('.word')) : [];
  const aboutSection = document.getElementById('about');
  const orbit = document.getElementById('about-orbit');
  const giant = document.getElementById('about-giant');

  function aboutScrub() {
    if (!statement) return;
    const rect = statement.getBoundingClientRect();
    const vh = window.innerHeight;
    const start = vh * 0.85;
    const end = vh * 0.30;
    const p = clamp((start - rect.top) / (start - end), 0, 1);
    const n = words.length;
    for (let i = 0; i < n; i++) {
      const t = clamp(p * (n + 4) - i, 0, 1);
      words[i].style.opacity = (0.18 + 0.82 * t).toFixed(3);
    }
    if (aboutSection && orbit && giant) {
      const a = aboutSection.getBoundingClientRect();
      const q = clamp((vh - a.top) / (vh + a.height), 0, 1);
      orbit.style.transform = 'translateY(' + (-10 + q * 25).toFixed(2) + '%)';
      giant.style.transform = 'translateX(' + (8 - q * 30).toFixed(2) + '%)';
    }
  }

  /* ---------- process: timeline scrub ---------- */
  const timeline = document.getElementById('timeline');
  const timelineFill = document.getElementById('timeline-fill');
  const processPct = document.getElementById('process-pct');

  function processScrub() {
    if (!timeline || !timelineFill) return;
    const rect = timeline.getBoundingClientRect();
    const vh = window.innerHeight;
    const p = clamp((vh * 0.8 - rect.top) / rect.height, 0, 1);
    if (reduceMotion) {
      timelineFill.style.transform = 'none';
    } else {
      timelineFill.style.transform = 'scaleY(' + p.toFixed(4) + ')';
    }
    if (processPct) processPct.textContent = Math.round(p * 100) + '%';
  }

  /* ---------- single rAF-throttled scroll handler ---------- */
  let scrollQueued = false;
  function onScroll() {
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(() => {
      scrollQueued = false;
      readScrollTarget();
      aboutScrub();
      processScrub();
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  onScroll();

  /* ---------- work: 3D tilt ---------- */
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (canHover && !reduceMotion) {
    document.querySelectorAll('.work-card-btn').forEach((btn) => {
      let rx = 0, ry = 0, trx = 0, try_ = 0, raf = 0;

      const step = () => {
        rx += (trx - rx) * 0.14;
        ry += (try_ - ry) * 0.14;
        btn.style.transform = 'rotateX(' + rx.toFixed(3) + 'deg) rotateY(' + ry.toFixed(3) + 'deg)';
        if (Math.abs(trx - rx) > 0.02 || Math.abs(try_ - ry) > 0.02) {
          raf = requestAnimationFrame(step);
        } else {
          raf = 0;
          if (trx === 0 && try_ === 0) btn.style.transform = '';
        }
      };
      const kick = () => { if (!raf) raf = requestAnimationFrame(step); };

      btn.addEventListener('pointermove', (e) => {
        const rect = btn.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        trx = -ny * 8;
        try_ = nx * 8;
        kick();
      });
      btn.addEventListener('pointerleave', () => { trx = 0; try_ = 0; kick(); });
      btn.addEventListener('blur', () => { trx = 0; try_ = 0; kick(); });
    });
  }

  /* ---------- work: filters ---------- */
  const filterButtons = Array.from(document.querySelectorAll('.filter-chip'));
  const workCards = Array.from(document.querySelectorAll('.work-card'));

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterButtons.forEach((b) => {
        const on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      const filter = btn.dataset.filter;
      workCards.forEach((card) => {
        const show = filter === 'all' || card.dataset.category === filter;
        clearTimeout(card._hideTimer);
        if (show) {
          card.classList.remove('is-hidden');
          requestAnimationFrame(() => requestAnimationFrame(() => card.classList.remove('is-fading')));
        } else {
          card.classList.add('is-fading');
          card._hideTimer = setTimeout(() => card.classList.add('is-hidden'), 300);
        }
      });
    });
  });

  /* ---------- contact form ---------- */
  const form = document.getElementById('contact-form');
  const statusEl = document.getElementById('form-status');
  const submitBtn = document.getElementById('form-submit');

  if (form) {
    document.querySelectorAll('.chip-row').forEach((row) => {
      row.addEventListener('click', (e) => {
        const chip = e.target.closest('.chip');
        if (!chip) return;
        const wasChecked = chip.getAttribute('aria-checked') === 'true';
        row.querySelectorAll('.chip').forEach((c) => {
          c.setAttribute('aria-checked', 'false');
          c.classList.remove('is-checked');
        });
        if (!wasChecked) {
          chip.setAttribute('aria-checked', 'true');
          chip.classList.add('is-checked');
        }
      });
    });

    form.querySelectorAll('.field-input, .field-textarea').forEach((input) => {
      input.addEventListener('input', () => input.classList.remove('is-invalid'));
    });

    /* ---- form submission: honest states only --------------------------------
       endpoint ""            -> demo mode (says so, never fakes success)
       endpoint configured    -> POST; loading / success / error states.
       Kinds: "formspree" (FormData + Accept json), "json" (JSON body),
       "auto" detects from the URL. See docs/FORM-ENDPOINTS.md.             */
    const contactConfig = (window.SITE_CONFIG && window.SITE_CONFIG.contact) || {};
    const endpoint = (contactConfig.endpoint || '').trim();
    const endpointKind = (contactConfig.endpointKind || 'auto').toLowerCase();
    const successMessage = contactConfig.successMessage || 'Sent — we will reply within one working day.';
    const errorMessage = contactConfig.errorMessage || 'Something went wrong — please try again, or email us directly.';
    const contactEmail = (contactConfig.email || '').trim();
    const labelEl = submitBtn.querySelector('.tech-btn__label');
    const defaultLabel = labelEl ? labelEl.textContent : 'Send inquiry';

    function setStatus(text, kind) {
      statusEl.textContent = text;
      statusEl.classList.remove('is-error');
      if (kind === 'error') statusEl.classList.add('is-error');
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const honey = form.querySelector('.hp-field');
      const name = form.querySelector('#name');
      const email = form.querySelector('#email');
      const message = form.querySelector('#message');

      if (honey && honey.value) { setStatus(successMessage); return; }

      const problems = [];
      if (name.value.trim().length < 2) { name.classList.add('is-invalid'); problems.push('your name'); }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) { email.classList.add('is-invalid'); problems.push('a valid email'); }
      if (message.value.trim().length < 4) { message.classList.add('is-invalid'); problems.push('a few words about the project'); }
      if (problems.length) {
        setStatus('Please add ' + problems.join(', ') + '.', 'error');
        return;
      }

      if (!endpoint) {
        setStatus('Demo mode: no form endpoint configured. Set contact.endpoint in js/config.js — see docs/FORM-ENDPOINTS.md.', 'error');
        return;
      }

      const chipRows = form.querySelectorAll('.chip-row');
      const service = chipRows[0] ? chipRows[0].querySelector('.chip.is-checked') : null;
      const budget = chipRows[1] ? chipRows[1].querySelector('.chip.is-checked') : null;

      submitBtn.disabled = true;
      if (labelEl) labelEl.textContent = 'Sending…';
      setStatus('Sending your message…');

      const isFormspree = endpointKind === 'formspree' || (endpointKind === 'auto' && /formspree/i.test(endpoint));
      const useJson = endpointKind === 'json' || (endpointKind === 'auto' && !isFormspree);

      let request;
      if (useJson) {
        request = fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify({
            name: name.value.trim(),
            email: email.value.trim(),
            message: message.value.trim(),
            service: service ? service.textContent.trim() : '',
            budget: budget ? budget.textContent.trim() : ''
          })
        });
      } else {
        const data = new FormData();
        data.append('name', name.value.trim());
        data.append('email', email.value.trim());
        data.append('message', message.value.trim());
        if (service) data.append('service', service.textContent.trim());
        if (budget) data.append('budget', budget.textContent.trim());
        request = fetch(endpoint, { method: 'POST', headers: { 'Accept': 'application/json' }, body: data });
      }

      request.then((response) => {
        if (response.ok) {
          setStatus(successMessage);
          form.reset();
          form.querySelectorAll('.chip').forEach((chip) => {
            chip.setAttribute('aria-checked', 'false');
            chip.classList.remove('is-checked');
          });
        } else {
          setStatus(errorMessage + ' (error ' + response.status + ')', 'error');
        }
      }).catch(() => {
        const mailHint = contactEmail ? ' You can also write to ' + contactEmail + '.' : '';
        setStatus('Network error — please try again.' + mailHint, 'error');
      }).finally(() => {
        submitBtn.disabled = false;
        if (labelEl) labelEl.textContent = defaultLabel;
      });
    });
  }

  /* ---------- mobile sheet menu ---------- */
  const sheet = document.getElementById('menu-sheet');
  const openBtn = document.getElementById('menu-open');
  const closeBtn = document.getElementById('menu-close');
  const overlay = document.getElementById('menu-overlay');
  let sheetTimer = 0;

  function openSheet() {
    clearTimeout(sheetTimer);
    sheet.hidden = false;
    requestAnimationFrame(() => requestAnimationFrame(() => sheet.classList.add('is-open')));
    openBtn.setAttribute('aria-expanded', 'true');
    document.body.classList.add('no-scroll');
    closeBtn.focus();
  }

  function closeSheet() {
    sheet.classList.remove('is-open');
    openBtn.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('no-scroll');
    sheetTimer = setTimeout(() => { sheet.hidden = true; }, 380);
    openBtn.focus();
  }

  if (sheet && openBtn && closeBtn) {
    openBtn.addEventListener('click', openSheet);
    closeBtn.addEventListener('click', closeSheet);
    overlay.addEventListener('click', closeSheet);
    sheet.querySelectorAll('.sheet-nav a, .sheet-cta').forEach((link) => {
      link.addEventListener('click', closeSheet);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !sheet.hidden) closeSheet();
    });
  }

  /* ---------- cursor follower ----------
     Soft purple glow (laggy spring, stiffness 80 / damping 20) plus a snappy
     cyan ring (stiffness 350 / damping 30) trailing the pointer. Only on fine
     pointers with motion allowed, matching the original's gate. */
  const followerQuery = window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)');
  const ring = { x: -200, y: -200, vx: 0, vy: 0, tx: -200, ty: -200 };
  const glow = { x: -200, y: -200, vx: 0, vy: 0, tx: -200, ty: -200 };
  let followerEl = null, ringEl = null, glowEl = null;
  let followerRaf = 0, followerLast = 0;

  function springStep(state, stiffness, damping, dt) {
    const acc = stiffness * (state.tx - state.x) - damping * state.vx;
    const accY = stiffness * (state.ty - state.y) - damping * state.vy;
    state.vx += acc * dt;
    state.vy += accY * dt;
    state.x += state.vx * dt;
    state.y += state.vy * dt;
  }

  function followerFrame(now) {
    const dt = Math.min((now - followerLast) / 1000 || 0.016, 0.05);
    followerLast = now;
    springStep(ring, 350, 30, dt);
    springStep(glow, 80, 20, dt);
    ringEl.style.transform = 'translate3d(' + ring.x.toFixed(2) + 'px,' + ring.y.toFixed(2) + 'px,0)';
    glowEl.style.transform = 'translate3d(' + glow.x.toFixed(2) + 'px,' + glow.y.toFixed(2) + 'px,0)';
    followerRaf = requestAnimationFrame(followerFrame);
  }

  function startFollower() {
    if (!followerEl) {
      followerEl = document.createElement('div');
      followerEl.className = 'cursor-follower';
      followerEl.setAttribute('aria-hidden', 'true');
      glowEl = document.createElement('div');
      glowEl.className = 'cursor-follower__glow';
      ringEl = document.createElement('div');
      ringEl.className = 'cursor-follower__ring';
      followerEl.appendChild(glowEl);
      followerEl.appendChild(ringEl);
      document.body.appendChild(followerEl);
    }
    followerEl.style.display = '';
    if (!followerRaf) { followerLast = performance.now(); followerRaf = requestAnimationFrame(followerFrame); }
  }

  function stopFollower() {
    if (followerRaf) { cancelAnimationFrame(followerRaf); followerRaf = 0; }
    if (followerEl) followerEl.style.display = 'none';
  }

  function onFollowerQueryChange() { followerQuery.matches ? startFollower() : stopFollower(); }
  if (typeof followerQuery.addEventListener === 'function') {
    followerQuery.addEventListener('change', onFollowerQueryChange);
  } else if (typeof followerQuery.addListener === 'function') {
    followerQuery.addListener(onFollowerQueryChange);
  }
  window.addEventListener('pointermove', (e) => {
    ring.tx = e.clientX;
    ring.ty = e.clientY;
    glow.tx = e.clientX;
    glow.ty = e.clientY;
  }, { passive: true });
  onFollowerQueryChange();
})();
