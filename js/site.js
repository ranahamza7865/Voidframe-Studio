/* ============================================================================
   VOIDFRAME STUDIO — CONFIGURATION APPLIER (do not edit)
   ----------------------------------------------------------------------------
   Reads window.SITE_CONFIG (js/config.js) and renders every customizable
   region of the page: brand, colors, hero, ticker bands, services, about,
   portfolio, process, contact, social links and footer.

   Script order matters (all deferred, executed in document order):
     1. js/config.js       — your settings
     2. js/site.js         — this file, applies settings to the DOM
     3. vendor/three.min.js
     4. js/hero-scene.js   — 3D hero (reads the configured colors)
     5. js/main.js         — behavior (wires the rendered markup)
   ========================================================================== */

(function () {
  'use strict';

  const config = window.SITE_CONFIG || {};
  const root = document.documentElement;

  /* ---------- small helpers ---------- */
  const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const pad2 = (n) => String(n).padStart(2, '0');

  const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

  /* ---------- 1. colors ---------- */
  if (config.colors) {
    const map = {
      '--background': config.colors.background,
      '--foreground': config.colors.foreground,
      '--primary': config.colors.accent1,
      '--chart-2': config.colors.accent2,
      '--red': config.colors.accent3
    };
    Object.keys(map).forEach((key) => {
      if (map[key]) root.style.setProperty(key, map[key]);
    });
  }

  /* ---------- 2. meta ---------- */
  if (config.meta) {
    if (config.meta.title) document.title = config.meta.title;
    if (config.meta.description) {
      const meta = document.querySelector('meta[name="description"]');
      if (meta) meta.setAttribute('content', config.meta.description);
    }
  }

  /* ---------- 3. brand wordmarks ---------- */
  const brand = config.brand || {};
  const brandName = brand.name || 'Voidframe';
  const brandSuffix = brand.suffix || '';
  const wordmarkHTML = brand.logoUrl
    ? '<img class="brand-logo" src="' + esc(brand.logoUrl) + '" alt="' + esc(brandName) + '" />'
    : esc(brandName) + '<span class="wordmark-dim">' + esc(brandSuffix) + '</span>';
  document.querySelectorAll('.wordmark').forEach((el) => { el.innerHTML = wordmarkHTML; });
  const footerMark = document.querySelector('.footer-wordmark');
  if (footerMark) footerMark.textContent = (brandName + brandSuffix).trim();

  /* ---------- 4. hero ---------- */
  const hero = config.hero || {};
  const badge = document.querySelector('.hero-badge');
  if (badge && hero.badge != null) {
    badge.innerHTML = '<span class="pulse-dot pulse-dot--cyan" aria-hidden="true"></span>' + esc(hero.badge);
  }
  const title = document.querySelector('.hero-title');
  if (title && Array.isArray(hero.headingLines)) {
    title.innerHTML = hero.headingLines.map((line, i) => {
      const isGradient = i === (hero.gradientLine || 0);
      const delay = (0.10 + i * 0.12).toFixed(2);
      return '<span class="hero-line' + (isGradient ? ' hero-line--gradient' : '') + '" style="--hd:' + delay + 's">' + esc(line) + '</span>';
    }).join('');
  }
  const heroSub = document.querySelector('.hero-sub');
  if (heroSub && hero.description != null) heroSub.textContent = hero.description;
  const heroCtas = document.querySelectorAll('.hero-actions .tech-btn');
  if (heroCtas[0] && hero.primaryCta) {
    heroCtas[0].setAttribute('href', hero.primaryCta.href || '#contact');
    const label = heroCtas[0].querySelector('.tech-btn__label');
    if (label) label.textContent = hero.primaryCta.label;
  }
  if (heroCtas[1] && hero.secondaryCta) {
    heroCtas[1].setAttribute('href', hero.secondaryCta.href || '#work');
    const label = heroCtas[1].querySelector('.tech-btn__label');
    if (label) label.textContent = hero.secondaryCta.label;
  }

  /* ---------- 5. ticker bands ---------- */
  if (config.marquee) {
    const bands = document.querySelectorAll('.marquee');
    const fill = (band, words) => {
      const groups = band.querySelectorAll('.marquee-group');
      const items = words.map((word, i) =>
        '<span class="marquee-item"><span class="marquee-word' + (i % 2 === 1 ? ' marquee-word--stroke' : '') + '">' + esc(word) + '</span><span class="marquee-diamond"></span></span>'
      ).join('');
      groups.forEach((group) => { group.innerHTML = items; });
      const track = band.querySelector('.marquee-track');
      if (track && config.marquee.durationSeconds) {
        track.style.animationDuration = config.marquee.durationSeconds + 's';
      }
    };
    if (bands[0] && Array.isArray(config.marquee.services)) fill(bands[0], config.marquee.services);
    if (bands[1] && Array.isArray(config.marquee.loop)) fill(bands[1], config.marquee.loop);
  }

  /* ---------- 6. services ---------- */
  const services = config.services || {};
  const servicesSection = document.getElementById('services');
  if (servicesSection && Array.isArray(services.items)) {
    const h2 = servicesSection.querySelector('.h2');
    if (h2 && services.heading != null) h2.textContent = services.heading;
    const sub = servicesSection.querySelector('.section-sub');
    if (sub && services.description != null) sub.textContent = services.description;

    const list = document.getElementById('services-list');
    const arrowSVG = '<svg class="service-row-arrow" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg>';
    if (list) {
      list.innerHTML = services.items.map((item, i) =>
        '<li class="service-row' + (i === 0 ? ' is-active' : '') + '" data-index="' + i + '"' + (item.image ? ' data-image="' + esc(item.image) + '"' : '') + '>' +
        '<a href="#contact" class="service-row-link">' +
        '<span class="service-row-num">' + pad2(i + 1) + '</span>' +
        '<span class="service-row-title">' + esc(item.title) + '</span>' +
        arrowSVG +
        '<span class="service-row-desc">' + esc(item.description) + '</span>' +
        '</a></li>'
      ).join('');
    }
    const counter = document.getElementById('service-counter');
    if (counter) counter.textContent = pad2(1) + ' / ' + pad2(services.items.length);
    const first = services.items[0];
    if (first) {
      const img = document.querySelector('.services-figure-img');
      if (img && first.image) img.setAttribute('src', first.image);
      const captionTitle = document.getElementById('service-caption-title');
      if (captionTitle) captionTitle.textContent = first.title;
      const captionDesc = document.getElementById('service-caption-desc');
      if (captionDesc) captionDesc.textContent = first.description;
    }
  }

  /* ---------- 7. about ---------- */
  const about = config.about || {};
  const aboutSection = document.getElementById('about');
  if (aboutSection) {
    const label = aboutSection.querySelector('.section-head span:last-child');
    if (label && about.label != null) label.textContent = about.label;
    const statement = document.getElementById('about-statement');
    if (statement && about.statement != null) {
      statement.innerHTML = about.statement.split(/\s+/).filter(Boolean)
        .map((word) => '<span class="word">' + esc(word) + '</span>').join(' ');
    }
    const cards = document.querySelector('.about-cards');
    if (cards && Array.isArray(about.cards)) {
      cards.innerHTML = about.cards.map((card, i) => {
        const offset = i === 1 ? ' about-card-col--mid' : (i === about.cards.length - 1 && i > 0 ? ' about-card-col--last' : '');
        return '<div class="about-card-col' + offset + ' rv" data-rv style="--rv-d:' + (i * 0.12).toFixed(2) + 's">' +
          '<div class="about-card">' +
          '<div class="about-card-top"><span class="about-card-num">' + pad2(i + 1) + '</span><span class="about-card-line" aria-hidden="true"></span></div>' +
          '<h3 class="about-card-title">' + esc(card.title) + '</h3>' +
          '<p class="about-card-desc">' + esc(card.description) + '</p>' +
          '</div></div>';
      }).join('');
    }
  }

  /* ---------- 8. portfolio ---------- */
  const work = config.work || {};
  const workSection = document.getElementById('work');
  if (workSection && Array.isArray(work.items)) {
    const h2 = workSection.querySelector('.h2');
    if (h2 && work.heading != null) h2.textContent = work.heading;
    const sub = workSection.querySelector('.section-sub');
    if (sub && work.description != null) sub.textContent = work.description;

    const filters = document.getElementById('work-filters');
    if (filters) {
      const counts = {};
      work.items.forEach((item) => { counts[item.category] = (counts[item.category] || 0) + 1; });
      const seen = [];
      work.items.forEach((item) => { if (seen.indexOf(item.category) === -1) seen.push(item.category); });
      let html = '<button type="button" class="filter-chip is-active" data-filter="all" aria-pressed="true">All<sup>' + work.items.length + '</sup></button>';
      seen.forEach((category) => {
        html += '<button type="button" class="filter-chip" data-filter="' + esc(category) + '" aria-pressed="false">' + esc(cap(category)) + '<sup>' + counts[category] + '</sup></button>';
      });
      filters.innerHTML = html;
    }

    const grid = document.getElementById('work-grid');
    const badgeSVG = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg>';
    if (grid) {
      grid.innerHTML = work.items.map((item, i) =>
        '<li class="work-card" data-category="' + esc(item.category) + '" data-rv style="--rv-d:' + (i * 0.08).toFixed(2) + 's">' +
        '<button type="button" class="work-card-btn" aria-label="View ' + esc(item.title) + '">' +
        '<span class="work-card-media">' +
        '<img src="' + esc(item.image) + '" alt="' + esc(item.title) + ' concept" loading="lazy" />' +
        '<span class="work-card-glow" aria-hidden="true"></span>' +
        '<span class="work-card-scan" aria-hidden="true"></span>' +
        '<span class="work-card-tag">' + esc(cap(item.category)) + '</span>' +
        '<span class="work-card-badge" aria-hidden="true">' + badgeSVG + '</span>' +
        '</span>' +
        '<span class="work-card-meta">' +
        '<span class="work-card-names"><span class="work-card-title">' + esc(item.title) + '</span><span class="work-card-sub">' + esc(cap(item.category)) + '</span></span>' +
        '<span class="work-card-num">' + pad2(i + 1) + '</span>' +
        '</span>' +
        '</button></li>'
      ).join('');
    }
  }

  /* ---------- 9. process ---------- */
  const process = config.process || {};
  const processSection = document.getElementById('process');
  if (processSection && Array.isArray(process.stages)) {
    const h2 = processSection.querySelector('.h2');
    if (h2 && process.heading != null) h2.textContent = process.heading;
    const timeline = document.getElementById('timeline');
    if (timeline) {
      timeline.querySelectorAll('li.stage').forEach((el) => el.remove());
      process.stages.forEach((stage, i) => {
        const li = document.createElement('li');
        li.className = 'stage rv';
        li.setAttribute('data-rv-x', '');
        li.style.setProperty('--rv-d', (i * 0.1).toFixed(1) + 's');
        li.innerHTML =
          '<span class="stage-marker" aria-hidden="true"><span class="stage-marker-dot"></span></span>' +
          '<div class="stage-body">' +
          '<span class="stage-label">Stage ' + pad2(i + 1) + '</span>' +
          '<h3 class="stage-title">' + esc(stage.title) + '</h3>' +
          '<p class="stage-desc">' + esc(stage.description) + '</p>' +
          '</div>';
        timeline.appendChild(li);
      });
    }
  }

  /* ---------- 10. contact ---------- */
  const contact = config.contact || {};
  const contactSection = document.getElementById('contact');
  if (contactSection) {
    const h2 = contactSection.querySelector('.contact-title');
    if (h2) h2.innerHTML = esc(contact.headingStart || 'Start your') + ' <span class="text-gradient">' + esc(contact.headingAccent || 'project.') + '</span>';
    const sub = contactSection.querySelector('.contact-sub');
    if (sub && contact.description != null) sub.textContent = contact.description;
    if (contact.email) {
      const emailLine = document.createElement('p');
      emailLine.className = 'contact-email';
      emailLine.innerHTML = 'Prefer email? Write to <a href="mailto:' + esc(contact.email) + '">' + esc(contact.email) + '</a>';
      if (sub && sub.parentNode) sub.parentNode.insertBefore(emailLine, sub.nextSibling);
    }
  }

  /* ---------- 11. footer ---------- */
  const footerText = document.querySelector('.footer-copy');
  if (footerText && config.footer && config.footer.text != null) footerText.textContent = config.footer.text;
  if (Array.isArray(config.social) && config.social.length) {
    const row = document.querySelector('.footer-row');
    const meta = document.querySelector('.footer-meta');
    if (row && meta) {
      const social = document.createElement('ul');
      social.className = 'footer-social';
      social.innerHTML = config.social.map((link) =>
        '<li><a href="' + esc(link.url) + '" target="_blank" rel="noopener noreferrer">' + esc(link.label) + '</a></li>'
      ).join('');
      row.insertBefore(social, meta);
    }
  }
})();
