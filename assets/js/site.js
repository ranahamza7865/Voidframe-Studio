/* Voidform — static rebuild. Motion timings mirror the reference bundle:
   ease [.22,1,.36,1], reveals .7–1.1s, accordion .3s, panel swap .6s, marquee 40s (CSS). */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var raf = window.requestAnimationFrame;

  /* ---------- hero + load reveals ---------- */

  function revealNow(el) { el.classList.add("revealed"); }

  function heroReveal() {
    document.querySelectorAll(".hero-line").forEach(revealNow);
    document.querySelectorAll(".hero [data-reveal]").forEach(revealNow);
  }

  if (reduceMotion) {
    document.querySelectorAll(".hero-line, [data-reveal], .work-item, .process-step").forEach(revealNow);
  } else {
    // two frames so initial styles are committed before the transition runs
    raf(function () { raf(heroReveal); });
  }

  /* ---------- in-view reveals ---------- */

  if (!reduceMotion && "IntersectionObserver" in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("revealed");
        observer.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -60px 0px", threshold: 0.15 });

    document.querySelectorAll(".work-item, .process-step").forEach(function (el) {
      if (el.classList.contains("process-step")) return; // steps use a deeper threshold
      observer.observe(el);
    });

    var deepObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("revealed");
        deepObserver.unobserve(entry.target);
      });
    }, { threshold: 0.55 });

    document.querySelectorAll(".process-step").forEach(function (el) { deepObserver.observe(el); });

    var softObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("revealed");
        softObserver.unobserve(entry.target);
      });
    }, { threshold: 0.5 });

    document.querySelectorAll("[data-reveal]").forEach(function (el) {
      if (el.closest(".hero")) return; // hero runs on load
      softObserver.observe(el);
    });
  } else {
    document.querySelectorAll("[data-reveal], .work-item, .process-step").forEach(revealNow);
  }

  /* ---------- scroll: progress bar, parallax, process rail ---------- */

  var progress = document.querySelector(".scroll-progress");
  var parallaxImgs = reduceMotion ? [] : Array.prototype.slice.call(document.querySelectorAll("[data-parallax]"));
  var aboutImg = reduceMotion ? null : document.querySelector("[data-parallax-about]");
  var processSteps = document.getElementById("process-steps");
  var railFill = document.getElementById("process-rail-fill");
  var ticking = false;

  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    raf(function () {
      ticking = false;
      var vh = window.innerHeight;
      var doc = document.documentElement;
      var max = doc.scrollHeight - vh;

      if (progress) {
        progress.style.setProperty("--progress", max > 0 ? clamp01(window.scrollY / max).toFixed(4) : "0");
      }

      if (!reduceMotion) {
        parallaxImgs.forEach(function (img) {
          var card = img.closest(".work-item");
          if (!card || card.classList.contains("filtered-out")) return;
          var rect = card.getBoundingClientRect();
          if (rect.bottom < -80 || rect.top > vh + 80) return;
          var p = clamp01((vh - rect.top) / (vh + rect.height));
          var x = lerp(-6, 6, p);
          var y = lerp(14, -14, p);
          img.style.transform = "translate3d(" + x.toFixed(2) + "px," + y.toFixed(2) + "px,0)";
        });

        if (aboutImg) {
          var wrap = aboutImg.parentElement.getBoundingClientRect();
          if (wrap.bottom > -80 && wrap.top < vh + 80) {
            var p2 = clamp01((vh - wrap.top) / (vh + wrap.height));
            aboutImg.style.transform = "translateY(" + lerp(2, -14, p2).toFixed(2) + "%)";
          }
        }
      }

      if (processSteps && railFill) {
        var rect = processSteps.getBoundingClientRect();
        var p3 = clamp01((vh * 0.8 - rect.top) / rect.height);
        railFill.style.setProperty("--rail", p3.toFixed(4));
      }
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  onScroll();

  /* ---------- services: accordion rows + sticky panel swap ---------- */

  var serviceRows = Array.prototype.slice.call(document.querySelectorAll(".service-row"));
  var panelLine = document.getElementById("service-panel-line");
  var panelTags = document.getElementById("service-panel-tags");
  var panelCard = panelLine ? panelLine.closest(".service-panel-card") : null;
  var panelImgs = Array.prototype.slice.call(document.querySelectorAll("[data-panel-img]"));
  var swapTimer = null;

  function activateRow(row) {
    if (!row || row.classList.contains("active")) return;

    serviceRows.forEach(function (other) {
      other.classList.toggle("active", other === row);
      var btn = other.querySelector(".service-btn");
      if (btn) btn.setAttribute("aria-pressed", other === row ? "true" : "false");
    });

    // desktop panel: crossfade image, fade text swap
    var imgKey = row.getAttribute("data-img");
    panelImgs.forEach(function (img) {
      img.classList.toggle("active", img.getAttribute("data-panel-img") === imgKey);
    });

    if (panelLine && panelTags && panelCard) {
      panelCard.classList.add("swapping");
      window.clearTimeout(swapTimer);
      swapTimer = window.setTimeout(function () {
        panelLine.textContent = row.getAttribute("data-line") || "";
        panelTags.innerHTML = "";
        (row.getAttribute("data-tags") || "").split("|").forEach(function (t) {
          var li = document.createElement("li");
          li.className = "tag";
          li.textContent = t;
          panelTags.appendChild(li);
        });
        panelCard.classList.remove("swapping");
      }, 200);
    }
  }

  serviceRows.forEach(function (row) {
    var btn = row.querySelector(".service-btn");
    if (!btn) return;
    btn.addEventListener("click", function () { activateRow(row); });
    btn.addEventListener("mouseenter", function () {
      if (window.matchMedia("(min-width: 64em)").matches) activateRow(row);
    });
  });

  /* ---------- work: filters ---------- */

  var filterButtons = Array.prototype.slice.call(document.querySelectorAll("#work-filters .filter-btn"));
  var workItems = Array.prototype.slice.call(document.querySelectorAll(".work-item"));

  filterButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var filter = btn.getAttribute("data-filter");
      filterButtons.forEach(function (b) {
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
      workItems.forEach(function (item) {
        var show = filter === "all" || item.getAttribute("data-category") === filter;
        item.classList.toggle("filtered-out", !show);
        if (show && !reduceMotion) {
          item.classList.remove("revealed");
          void item.offsetWidth; // reflow restarts the reveal transition
          item.classList.add("revealed");
        }
      });
    });
  });

  /* ---------- work: dialog ---------- */

  var dialog = document.getElementById("work-dialog");
  var dialogImg = document.getElementById("work-dialog-img");
  var dialogTitle = document.getElementById("work-dialog-title");
  var dialogServices = document.getElementById("work-dialog-services");
  var dialogBrief = document.getElementById("work-dialog-brief");
  var dialogTags = document.getElementById("work-dialog-tags");

  document.querySelectorAll(".work-card").forEach(function (card) {
    card.addEventListener("click", function () {
      if (!dialog || typeof dialog.showModal !== "function") return;
      var img = card.getAttribute("data-img");
      dialogImg.src = "assets/img/" + img + ".jpg";
      dialogImg.alt = card.querySelector(".card-img") ? card.querySelector(".card-img").alt : "";
      dialogTitle.textContent = card.getAttribute("data-title") || "";
      dialogServices.textContent = card.getAttribute("data-services") || "";
      dialogBrief.textContent = card.getAttribute("data-brief") || "";
      dialogTags.innerHTML = "";
      (card.getAttribute("data-deliverables") || "").split("|").forEach(function (t) {
        var li = document.createElement("li");
        li.className = "tag";
        li.textContent = t;
        dialogTags.appendChild(li);
      });
      dialog.showModal();
    });
  });

  if (dialog) {
    dialog.addEventListener("click", function (e) {
      if (e.target === dialog) dialog.close(); // backdrop click
    });
    document.querySelectorAll("[data-dialog-close]").forEach(function (btn) {
      btn.addEventListener("click", function () { dialog.close(); });
    });
  }

  /* ---------- mobile menu ---------- */

  var menuRoot = document.getElementById("mobile-menu");
  var menuOpenBtn = document.querySelector("[data-menu-open]");
  var lastFocus = null;

  function openMenu() {
    if (!menuRoot) return;
    lastFocus = document.activeElement;
    menuRoot.hidden = false;
    raf(function () { menuRoot.classList.add("open"); });
    if (menuOpenBtn) menuOpenBtn.setAttribute("aria-expanded", "true");
    var first = menuRoot.querySelector("a, button");
    if (first) first.focus();
  }

  function closeMenu() {
    if (!menuRoot || menuRoot.hidden) return;
    menuRoot.classList.remove("open");
    if (menuOpenBtn) menuOpenBtn.setAttribute("aria-expanded", "false");
    window.setTimeout(function () {
      menuRoot.hidden = true;
      if (lastFocus) lastFocus.focus();
    }, reduceMotion ? 0 : 300);
  }

  if (menuRoot && menuOpenBtn) {
    menuOpenBtn.addEventListener("click", openMenu);
    menuRoot.querySelectorAll("[data-menu-close]").forEach(function (el) {
      el.addEventListener("click", closeMenu);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !menuRoot.hidden) closeMenu();
    });
  }

  /* ---------- contact form ---------- */

  var form = document.getElementById("project-form");
  if (form) {
    var note = document.getElementById("form-note");

    form.querySelectorAll("[data-chip]").forEach(function (chip) {
      chip.addEventListener("click", function () {
        chip.setAttribute("aria-pressed", chip.getAttribute("aria-pressed") === "true" ? "false" : "true");
      });
    });

    var budgetChips = Array.prototype.slice.call(form.querySelectorAll("[data-budget]"));
    budgetChips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        budgetChips.forEach(function (c) { c.setAttribute("aria-checked", c === chip ? "true" : "false"); });
      });
    });

    function validate() {
      var ok = true;
      form.querySelectorAll("[data-required]").forEach(function (field) {
        var item = field.closest("[data-field-item]");
        var value = field.value.trim();
        var valid = value.length > 0;
        if (valid && field.getAttribute("data-type") === "email") {
          valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
        }
        if (item) item.classList.toggle("invalid", !valid);
        field.setAttribute("aria-invalid", valid ? "false" : "true");
        if (!valid) ok = false;
      });
      return ok;
    }

    form.querySelectorAll("[data-required]").forEach(function (field) {
      field.addEventListener("input", function () {
        var item = field.closest("[data-field-item]");
        if (item && item.classList.contains("invalid") && field.value.trim().length > 0) {
          item.classList.remove("invalid");
          field.setAttribute("aria-invalid", "false");
        }
      });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (form.querySelector('[name="website"]').value) return; // honeypot
      if (note) note.classList.remove("shown");
      if (!validate()) {
        var firstInvalid = form.querySelector('[aria-invalid="true"]');
        if (firstInvalid) firstInvalid.focus();
        return;
      }
      // no endpoint wired: say so plainly, send nothing
      if (note) {
        note.classList.add("shown");
        note.focus && note.setAttribute("tabindex", "-1");
        note.focus();
      }
    });
  }
})();
