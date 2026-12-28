(function () {
  "use strict";

  var STORAGE_KEY = "ask_saved_properties";
  var saved = [];
  try {
    saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    if (!Array.isArray(saved)) saved = [];
  } catch (e) {
    saved = [];
  }

  function saveStore() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
    } catch (e) {}
  }
  function isSaved(slug) {
    return saved.indexOf(slug) !== -1;
  }
  function toggleSaved(slug) {
    if (!slug) return false;
    var i = saved.indexOf(slug);
    if (i === -1) saved.push(slug);
    else saved.splice(i, 1);
    saveStore();
    syncSavedUi();
    return isSaved(slug);
  }

  function refreshSavedButtons() {
    document.querySelectorAll("[data-ask-save]").forEach(function (btn) {
      var slug = btn.getAttribute("data-ask-save");
      var on = isSaved(slug);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
      if (btn.classList.contains("ask-card-save") || btn.classList.contains("ask-detail-save") || btn.classList.contains("ask-detail-save-mobile")) {
        btn.classList.toggle("bg-crimson", on);
        btn.classList.toggle("text-white", on);
        btn.classList.toggle("bg-surface/90", !on);
        btn.classList.toggle("bg-surface/92", !on);
        btn.classList.toggle("text-ask-ink", !on);
      }
      var icon = btn.querySelector("svg");
      if (icon) icon.style.fill = on ? "currentColor" : "none";
      var label = btn.querySelector("[data-ask-save-label]");
      if (label) label.textContent = on ? "Tersimpan" : "Simpan Unit";
      var aria = btn.getAttribute("data-ask-save-aria");
      if (aria) btn.setAttribute("aria-label", on ? "Hapus dari tersimpan" : "Simpan properti");
    });
    document.querySelectorAll("[data-ask-saved-count]").forEach(function (el) {
      el.textContent = String(saved.length);
    });
  }

  function refreshSavedFilter() {
    var toggle = document.querySelector("[data-ask-saved-toggle]");
    if (!toggle) return;
    var active = toggle.getAttribute("aria-pressed") === "true";
    var items = document.querySelectorAll("[data-ask-katalog-item]");
    var visible = 0;
    items.forEach(function (item) {
      var show = !active || isSaved(item.getAttribute("data-slug") || "");
      item.style.display = show ? "" : "none";
      if (show) visible++;
    });
    var empty = document.querySelector("[data-ask-saved-empty]");
    if (empty) empty.classList.toggle("hidden", !(active && visible === 0));
    var grid = document.querySelector("[data-ask-katalog-grid]");
    if (grid) grid.classList.toggle("hidden", active && visible === 0);
    var count = document.querySelector("[data-ask-visible-count]");
    if (count && active) count.textContent = String(visible);
  }

  function syncSavedUi() {
    refreshSavedButtons();
    refreshSavedFilter();
  }

  // Toast notifications (matches frontend/app/components/ui/toast.tsx)
  var toastContainer = null;
  function getToastContainer() {
    if (toastContainer && toastContainer.parentNode) return toastContainer;
    toastContainer = document.createElement("div");
    toastContainer.setAttribute("aria-live", "polite");
    toastContainer.setAttribute("aria-atomic", "true");
    toastContainer.className = "pointer-events-none fixed right-4 top-20 z-50 flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2";
    document.body.appendChild(toastContainer);
    return toastContainer;
  }
  function makeSvgIcon(pathMarkup, cls) {
    var ns = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(ns, "svg");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("class", cls);
    svg.innerHTML = pathMarkup;
    return svg;
  }
  function showToast(message, variant) {
    var v = variant || "success";
    var wrap = getToastContainer();
    while (wrap.children.length >= 3) wrap.removeChild(wrap.firstChild);
    var styles = v === "error"
      ? "border-[#F5C5C4] bg-[#FFF0EF] text-crimson"
      : v === "info"
        ? "border-ask-border bg-surface text-ask-ink"
        : "border-[#CFE4E2] bg-seafoam-soft text-petrol-dark";
    var iconPath = v === "error"
      ? '<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>'
      : v === "info"
        ? '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>'
        : '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>';
    var item = document.createElement("div");
    item.setAttribute("role", v === "error" ? "alert" : "status");
    item.className = "pointer-events-auto flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-xs font-semibold shadow-lg ask-card-enter " + styles;
    var left = document.createElement("div");
    left.className = "flex items-center gap-2";
    left.appendChild(makeSvgIcon(iconPath, "h-4 w-4 shrink-0"));
    var text = document.createElement("span");
    text.textContent = message;
    left.appendChild(text);
    var closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.setAttribute("aria-label", "Tutup notifikasi");
    closeBtn.className = "inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full hover:bg-black/5";
    closeBtn.appendChild(makeSvgIcon('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>', "h-3.5 w-3.5"));
    var remove = function () {
      if (item.parentNode) item.parentNode.removeChild(item);
    };
    closeBtn.addEventListener("click", remove);
    item.appendChild(left);
    item.appendChild(closeBtn);
    wrap.appendChild(item);
    setTimeout(remove, 4000);
  }

  // Unified SlidingTabs controller (matches frontend/app/components/sliding-tabs.tsx)
  var fallbackGradClasses = ["bg-gradient-to-br", "from-petrol-dark", "via-[#265D6F]", "to-ask-ink"];
  function syncSlidingTabs(container, animate) {
    if (!container) return;
    var pill = container.querySelector("[data-ask-tab-pill]");
    var items = container.querySelectorAll("[data-ask-tab-item]");
    var activeItem = container.querySelector('[data-ask-tab-item][aria-selected="true"]');
    if (!pill || !activeItem) {
      if (pill) pill.style.opacity = "0";
      return;
    }
    var w = activeItem.offsetWidth;
    var l = activeItem.offsetLeft;
    if (w <= 0) return;
    if (animate) {
      pill.classList.add("transition-[transform,width]", "duration-300", "ease-[cubic-bezier(0.22,1,0.36,1)]");
    } else {
      pill.classList.remove("transition-[transform,width]", "duration-300", "ease-[cubic-bezier(0.22,1,0.36,1)]");
    }
    pill.style.width = w + "px";
    pill.style.transform = "translate3d(" + l + "px, 0, 0)";
    pill.style.opacity = "1";
    items.forEach(function (el) {
      fallbackGradClasses.forEach(function (cls) { el.classList.remove(cls); });
      var on = el === activeItem;
      el.classList.toggle("text-white", on);
      el.classList.toggle("text-ask-muted", !on);
      el.classList.toggle("hover:text-ask-ink", !on);
    });
  }
  function setActiveTabButton(container, activeBtn) {
    if (!container || !activeBtn) return;
    container.querySelectorAll("[data-ask-tab-item]").forEach(function (el) {
      el.setAttribute("aria-selected", el === activeBtn ? "true" : "false");
    });
    syncSlidingTabs(container, true);
  }
  var allTabContainers = document.querySelectorAll("[data-ask-sliding-tabs]");
  function measureAllTabs(animate) {
    allTabContainers.forEach(function (c) { syncSlidingTabs(c, animate); });
  }
  if (allTabContainers.length) {
    measureAllTabs(false);
    requestAnimationFrame(function () {
      measureAllTabs(false);
      requestAnimationFrame(function () {
        allTabContainers.forEach(function (c) {
          var pill = c.querySelector("[data-ask-tab-pill]");
          if (pill) pill.classList.add("transition-[transform,width]", "duration-300", "ease-[cubic-bezier(0.22,1,0.36,1)]");
        });
      });
    });
    window.addEventListener("resize", function () { measureAllTabs(false); });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { measureAllTabs(false); });
    }
  }

  // Header + nav underline
  var header = document.getElementById("ask-site-header");
  function onScroll() {
    if (header) {
      var scrolled = window.scrollY > 12;
      header.classList.toggle("border-[#E5DDD9]", scrolled);
      header.classList.toggle("bg-[#FFF7F5]/92", scrolled);
      header.classList.toggle("backdrop-blur-xl", scrolled);
      header.classList.toggle("shadow-[0_8px_30px_-20px_rgba(24,41,47,0.35)]", scrolled);
      header.classList.toggle("border-[#ECE3DF]/80", !scrolled);
      header.classList.toggle("bg-[#FFF7F5]/82", !scrolled);
      header.classList.toggle("backdrop-blur-lg", !scrolled);
    }
    var top = document.getElementById("ask-scroll-top");
    if (top) {
      var hideTop = window.scrollY <= 360;
      top.classList.toggle("hidden", hideTop);
      top.classList.toggle("inline-flex", !hideTop);
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });

  var nav = document.getElementById("ask-desktop-nav");
  var underline = document.getElementById("ask-nav-underline");
  if (nav && underline) {
    var moveTo = function (el, show) {
      if (!el) return;
      var navRect = nav.getBoundingClientRect();
      var r = el.getBoundingClientRect();
      underline.style.width = r.width + "px";
      underline.style.transform = "translate3d(" + (r.left - navRect.left) + "px,0,0)";
      underline.style.opacity = show ? "1" : "0";
    };
    var activeLink = nav.querySelector('[aria-current="page"]') || nav.querySelector(".ask-nav-active");
    var links = nav.querySelectorAll("a");
    links.forEach(function (link) {
      link.addEventListener("mouseenter", function () { moveTo(link, true); });
      link.addEventListener("focus", function () { moveTo(link, true); });
    });
    nav.addEventListener("mouseleave", function () {
      if (activeLink) moveTo(activeLink, true);
      else underline.style.opacity = "0";
    });
    if (activeLink) {
      requestAnimationFrame(function () { moveTo(activeLink, true); });
      window.addEventListener("resize", function () { moveTo(activeLink, true); });
    }
  }

  // Mobile menu (animated open/close matching site-header.tsx)
  var sheet = document.getElementById("mobile-nav-sheet");
  var overlay = document.getElementById("ask-mobile-overlay");
  var menuOpen = document.getElementById("ask-menu-open");
  var menuOpenLabel = document.getElementById("ask-menu-open-label");
  var menuClose = document.getElementById("ask-menu-close");
  var menuLine1 = menuOpen ? menuOpen.querySelector("[data-ask-menu-line-1]") : null;
  var menuLine2 = menuOpen ? menuOpen.querySelector("[data-ask-menu-line-2]") : null;
  var mobileItems = sheet ? sheet.querySelectorAll("[data-ask-mobile-item]") : [];
  var menuCloseTimer = null;

  function syncMenuTrigger(isOpen) {
    if (!menuOpen) return;
    menuOpen.setAttribute("aria-expanded", isOpen ? "true" : "false");
    menuOpen.setAttribute("aria-label", isOpen ? "Tutup menu navigasi" : "Buka menu navigasi");
    menuOpen.classList.toggle("border-[#18292F]", isOpen);
    menuOpen.classList.toggle("bg-[#18292F]", isOpen);
    menuOpen.classList.toggle("text-white", isOpen);
    menuOpen.classList.toggle("border-[#E3DAD6]", !isOpen);
    menuOpen.classList.toggle("bg-white/90", !isOpen);
    menuOpen.classList.toggle("text-[#18292F]", !isOpen);
    menuOpen.classList.toggle("shadow-xs", !isOpen);
    menuOpen.classList.toggle("hover:border-[#2B687B]", !isOpen);
    if (menuOpenLabel) menuOpenLabel.textContent = isOpen ? "Tutup" : "Menu";
    if (menuLine1) {
      menuLine1.classList.toggle("translate-y-0", isOpen);
      menuLine1.classList.toggle("rotate-45", isOpen);
      menuLine1.classList.toggle("bg-white", isOpen);
      menuLine1.classList.toggle("-translate-y-[3.25px]", !isOpen);
      menuLine1.classList.toggle("bg-[#18292F]", !isOpen);
    }
    if (menuLine2) {
      menuLine2.classList.toggle("w-4", isOpen);
      menuLine2.classList.toggle("translate-y-0", isOpen);
      menuLine2.classList.toggle("-rotate-45", isOpen);
      menuLine2.classList.toggle("bg-white", isOpen);
      menuLine2.classList.toggle("w-2.5", !isOpen);
      menuLine2.classList.toggle("translate-y-[3.25px]", !isOpen);
      menuLine2.classList.toggle("bg-[#DB1B1A]", !isOpen);
    }
  }
  function openMenu() {
    if (!sheet) return;
    if (menuCloseTimer) { clearTimeout(menuCloseTimer); menuCloseTimer = null; }
    sheet.style.display = "flex";
    if (overlay) overlay.style.display = "block";
    sheet.setAttribute("data-state", "open");
    if (overlay) overlay.setAttribute("data-state", "open");
    sheet.setAttribute("aria-hidden", "false");
    mobileItems.forEach(function (el) {
      var delay = Number(el.getAttribute("data-delay")) || 0;
      el.style.animationDelay = delay + "ms";
      el.classList.remove("ask-menu-item-out");
      void el.offsetWidth;
      el.classList.add("ask-menu-item-in");
    });
    document.body.style.overflow = "hidden";
    syncMenuTrigger(true);
    if (menuClose) menuClose.focus();
  }
  function closeMenu() {
    if (!sheet || sheet.style.display === "none") return;
    if (menuCloseTimer) { clearTimeout(menuCloseTimer); menuCloseTimer = null; }
    sheet.setAttribute("data-state", "closed");
    if (overlay) overlay.setAttribute("data-state", "closed");
    sheet.setAttribute("aria-hidden", "true");
    mobileItems.forEach(function (el, idx) {
      el.style.animationDelay = (idx * 20) + "ms";
      el.classList.remove("ask-menu-item-in");
      void el.offsetWidth;
      el.classList.add("ask-menu-item-out");
    });
    syncMenuTrigger(false);
    document.body.style.overflow = "";
    menuCloseTimer = setTimeout(function () {
      sheet.style.display = "none";
      if (overlay) overlay.style.display = "none";
      menuCloseTimer = null;
    }, 260);
  }
  if (menuOpen) menuOpen.addEventListener("click", function () {
    if (sheet && sheet.getAttribute("data-state") === "open") closeMenu();
    else openMenu();
  });
  if (menuClose) menuClose.addEventListener("click", closeMenu);
  if (overlay) overlay.addEventListener("click", closeMenu);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      closeMenu();
      var waPopup = document.getElementById("ask-wa-popup");
      if (waPopup) waPopup.classList.add("hidden");
      var sheetEl = document.getElementById("ask-gallery-sheet");
      if (sheetEl) sheetEl.style.display = "none";
      var lb = document.getElementById("ask-lightbox");
      if (lb) lb.style.display = "none";
    }
  });

  // Back to top
  var topBtn = document.getElementById("ask-scroll-top");
  if (topBtn) {
    topBtn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // Floating WhatsApp popup
  var waRoot = document.querySelector("[data-ask-wa-root]");
  if (waRoot) {
    var waTrigger = document.getElementById("ask-wa-trigger");
    var waClose = document.getElementById("ask-wa-close");
    var waPopup = document.getElementById("ask-wa-popup");
    var waLink = document.getElementById("ask-wa-link");
    var waTopics = [];
    try { waTopics = JSON.parse(waRoot.getAttribute("data-ask-topics") || "[]"); } catch (e) {}
    var activeTopic = 0;
    var updateWa = function () {
      if (!waLink || !waTopics[activeTopic]) return;
      var url = waTopics[activeTopic].wa;
      var noteEl = document.getElementById("wa-popup-note");
      var note = noteEl ? noteEl.value.trim() : "";
      if (note) url += encodeURIComponent(" Catatan: " + note);
      waLink.setAttribute("href", url);
    };
    if (waLink && waPopup) {
      waLink.addEventListener("click", function () {
        waPopup.classList.add("hidden");
        if (waTrigger) waTrigger.setAttribute("aria-expanded", "false");
      });
    }
    waRoot.querySelectorAll("[data-ask-wa-topic]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeTopic = Number(btn.getAttribute("data-ask-wa-topic")) || 0;
        waRoot.querySelectorAll("[data-ask-wa-topic]").forEach(function (b) {
          var on = b === btn;
          b.classList.toggle("bg-petrol", on);
          b.classList.toggle("text-white", on);
          b.classList.toggle("border", !on);
          b.classList.toggle("border-[#E5DDD9]", !on);
          b.classList.toggle("bg-canvas", !on);
          b.classList.toggle("text-ask-ink", !on);
          b.classList.toggle("hover:border-seafoam", !on);
        });
        updateWa();
      });
    });
    var noteInput = document.getElementById("wa-popup-note");
    if (noteInput) noteInput.addEventListener("input", updateWa);
    if (waTrigger && waPopup) {
      waTrigger.addEventListener("click", function () {
        var isOpen = !waPopup.classList.contains("hidden");
        waPopup.classList.toggle("hidden", isOpen);
        waTrigger.setAttribute("aria-expanded", !isOpen ? "true" : "false");
      });
    }
    if (waClose && waPopup) {
      waClose.addEventListener("click", function () {
        waPopup.classList.add("hidden");
        if (waTrigger) waTrigger.setAttribute("aria-expanded", "false");
      });
    }
    updateWa();
  }

  // Home tabs
  var homeTabs = document.querySelectorAll("[data-ask-home-tab]");
  if (homeTabs.length) {
    var homeCards = Array.prototype.slice.call(document.querySelectorAll("[data-ask-home-card]"));
    var homeEmpty = document.querySelector("[data-ask-home-empty]");
    homeTabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        var key = tab.getAttribute("data-ask-home-tab");
        setActiveTabButton(tab.closest("[data-ask-sliding-tabs]"), tab);
        var shown = 0;
        homeCards.forEach(function (card) {
          var tags = (card.getAttribute("data-tags") || "").split(" ");
          var match = tags.indexOf(key) !== -1;
          var show = match && shown < 6;
          card.style.display = show ? "" : "none";
          if (show) shown++;
        });
        if (homeEmpty) homeEmpty.style.display = shown === 0 ? "" : "none";
      });
    });
  }

  // Titip Jual form tabs
  document.querySelectorAll("[data-ask-titip-form]").forEach(function (form) {
    var input = form.querySelector("[data-ask-titip-tujuan]");
    var label = form.querySelector("[data-ask-titip-submit]");
    form.querySelectorAll("[data-ask-titip-tab]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var val = btn.getAttribute("data-ask-titip-tab");
        if (input) input.value = val;
        if (label) label.textContent = val === "sewa" ? "Ajukan Titip Sewa Properti" : "Ajukan Titip Jual Properti";
        setActiveTabButton(btn.closest("[data-ask-sliding-tabs]"), btn);
      });
    });
  });

  // Approach deck (drag/swipe, hover/focus pause, keyboard arrows)
  var deck = document.querySelector("[data-ask-deck]");
  if (deck) {
    var deckStage = deck.querySelector("[data-ask-deck-stage]") || deck;
    var deckCards = Array.prototype.slice.call(deck.querySelectorAll("[data-ask-deck-card]"));
    var count = deckCards.length;
    var active = count >= 5 ? 2 : count > 1 ? 1 : 0;
    var timer = null;
    var deckPaused = false;
    var isDraggingDeck = false;
    var deckDragStartX = null;
    var deckDragOffset = 0;
    var deckReducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var slotClasses = {
      front: "z-30 opacity-100 shadow-2xl shadow-ask-ink/20 cursor-grab active:cursor-grabbing translate-x-0 translate-y-0 scale-100 rotate-0",
      right: "z-20 opacity-92 shadow-xl shadow-ask-ink/12 cursor-pointer hover:opacity-100 translate-x-[14%] sm:translate-x-[38%] md:translate-x-[44%] lg:translate-x-[46%] translate-y-3 sm:translate-y-4 scale-[0.87] sm:scale-[0.86] rotate-[5deg] hover:rotate-[3deg]",
      left: "z-20 opacity-92 shadow-xl shadow-ask-ink/12 cursor-pointer hover:opacity-100 -translate-x-[14%] sm:-translate-x-[38%] md:-translate-x-[44%] lg:-translate-x-[46%] translate-y-3 sm:translate-y-4 scale-[0.87] sm:scale-[0.86] -rotate-[5deg] hover:-rotate-[3deg]",
      "far-right": "z-10 opacity-75 shadow-lg shadow-ask-ink/10 cursor-pointer hover:opacity-95 translate-x-[26%] sm:translate-x-[72%] md:translate-x-[82%] lg:translate-x-[88%] translate-y-6 sm:translate-y-9 scale-[0.74] rotate-[10deg] hover:rotate-[7.5deg]",
      "far-left": "z-10 opacity-75 shadow-lg shadow-ask-ink/10 cursor-pointer hover:opacity-95 -translate-x-[26%] sm:-translate-x-[72%] md:-translate-x-[82%] lg:-translate-x-[88%] translate-y-6 sm:translate-y-9 scale-[0.74] -rotate-[10deg] hover:-rotate-[7.5deg]",
      back: "z-0 pointer-events-none opacity-0 translate-x-0 translate-y-8 scale-[0.68] rotate-0"
    };
    var allSlots = Object.keys(slotClasses);
    function renderDeck() {
      deckCards.forEach(function (card, idx) {
        var diff = (idx - active + count) % count;
        var slot = diff === 0 ? "front" : diff === 1 ? "right" : diff === count - 1 ? "left" : diff === 2 ? "far-right" : diff === count - 2 ? "far-left" : "back";
        var isFront = slot === "front";
        var isFar = slot === "far-left" || slot === "far-right";
        allSlots.forEach(function (s) {
          slotClasses[s].split(" ").forEach(function (cls) { card.classList.remove(cls); });
        });
        slotClasses[slot].split(" ").forEach(function (cls) { card.classList.add(cls); });
        card.setAttribute("aria-hidden", slot === "back" ? "true" : "false");
        if (isFront && isDraggingDeck) {
          card.style.transitionDuration = "0ms";
          card.style.transitionProperty = "none";
          card.style.transform = "translate3d(" + deckDragOffset + "px, " + (Math.abs(deckDragOffset) * 0.04) + "px, 0) rotate(" + (deckDragOffset * 0.045) + "deg)";
        } else {
          card.style.transitionDuration = "600ms";
          card.style.transitionProperty = "transform, translate, scale, rotate, opacity, box-shadow";
          card.style.transform = "translate3d(0, 0, 0) rotate(0deg)";
        }
        var img = card.querySelector("[data-ask-deck-img]");
        if (img) {
          img.classList.toggle("scale-100", isFront);
          img.classList.toggle("scale-[1.06]", !isFront);
        }
        var grad = card.querySelector("[data-ask-deck-grad]");
        if (grad) {
          ["from-ask-ink/95", "via-ask-ink/35", "to-ask-ink/15"].forEach(function (c) { grad.classList.toggle(c, isFront); });
          ["from-ask-ink/85", "via-ask-ink/50", "to-ask-ink/30"].forEach(function (c) { grad.classList.toggle(c, !isFront); });
        }
        var arrowBtn = card.querySelector("[data-ask-deck-link-btn]");
        if (arrowBtn) {
          ["bg-white", "text-ask-ink", "hover:bg-petrol-dark", "hover:text-white"].forEach(function (c) { arrowBtn.classList.toggle(c, isFront); });
          ["bg-white/25", "text-white", "hover:bg-white/40"].forEach(function (c) { arrowBtn.classList.toggle(c, !isFront); });
          arrowBtn.setAttribute("tabindex", slot === "back" ? "-1" : "0");
        }
        var body = card.querySelector("[data-ask-deck-body]");
        if (body) {
          body.classList.toggle("translate-y-0", isFront);
          body.classList.toggle("opacity-100", isFront);
          body.classList.toggle("translate-y-4", isFar);
          body.classList.toggle("opacity-45", isFar);
          body.classList.toggle("translate-y-3", !isFront && !isFar);
          body.classList.toggle("opacity-65", !isFront && !isFar);
        }
      });
      var num = deck.querySelector("[data-ask-deck-num]");
      var bar = deck.querySelector("[data-ask-deck-bar]");
      if (num) num.textContent = String(active + 1).padStart(2, "0");
      if (bar) bar.style.width = ((active + 1) / count * 100) + "%";
    }
    function stepDeck(dir) {
      active = (active + dir + count) % count;
      renderDeck();
    }
    function startDeckTimer() {
      clearInterval(timer);
      if (count < 2 || deckPaused || isDraggingDeck || deckReducedMotion) return;
      timer = setInterval(function () { stepDeck(1); }, 3000);
    }
    var prevBtn = deck.querySelector("[data-ask-deck-prev]");
    var nextBtn = deck.querySelector("[data-ask-deck-next]");
    if (prevBtn) prevBtn.addEventListener("click", function () { stepDeck(-1); startDeckTimer(); });
    if (nextBtn) nextBtn.addEventListener("click", function () { stepDeck(1); startDeckTimer(); });
    deckCards.forEach(function (card, idx) {
      var arrowBtn = card.querySelector("[data-ask-deck-link-btn]");
      if (arrowBtn) {
        arrowBtn.addEventListener("click", function (e) {
          if (idx !== active) {
            e.preventDefault();
            e.stopPropagation();
            active = idx;
            renderDeck();
            startDeckTimer();
          }
        });
      }
      card.addEventListener("click", function (e) {
        if (Math.abs(deckDragOffset) > 10 || e.target.closest("a,button")) return;
        var diff = (idx - active + count) % count;
        if (diff === 1) { stepDeck(1); startDeckTimer(); }
        else if (diff === count - 1) { stepDeck(-1); startDeckTimer(); }
        else if (diff !== 0 && (diff === 2 || diff === count - 2)) { active = idx; renderDeck(); startDeckTimer(); }
      });
    });
    deckStage.addEventListener("pointerdown", function (e) {
      if (e.target.closest("a, button")) return;
      deckDragStartX = e.clientX;
      isDraggingDeck = true;
      deckDragOffset = 0;
      clearInterval(timer);
    });
    deckStage.addEventListener("pointermove", function (e) {
      if (!isDraggingDeck || deckDragStartX === null) return;
      var dx = e.clientX - deckDragStartX;
      deckDragOffset = Math.max(-140, Math.min(140, dx));
      renderDeck();
    });
    function endDeckDrag() {
      if (!isDraggingDeck) return;
      var offset = deckDragOffset;
      deckDragStartX = null;
      isDraggingDeck = false;
      deckDragOffset = 0;
      if (offset < -55) stepDeck(1);
      else if (offset > 55) stepDeck(-1);
      else renderDeck();
      startDeckTimer();
    }
    deckStage.addEventListener("pointerup", endDeckDrag);
    deckStage.addEventListener("pointercancel", endDeckDrag);
    deckStage.addEventListener("pointerleave", endDeckDrag);
    deck.addEventListener("mouseenter", function () { deckPaused = true; clearInterval(timer); });
    deck.addEventListener("mouseleave", function () { deckPaused = false; startDeckTimer(); });
    deck.addEventListener("focusin", function () { deckPaused = true; clearInterval(timer); });
    deck.addEventListener("focusout", function () { deckPaused = false; startDeckTimer(); });
    deck.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); stepDeck(1); startDeckTimer(); }
      if (e.key === "ArrowLeft") { e.preventDefault(); stepDeck(-1); startDeckTimer(); }
    });
    renderDeck();
    startDeckTimer();
  }

  // Services accordion
  document.querySelectorAll("[data-ask-service-btn]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var idx = btn.getAttribute("data-ask-service-btn");
      var container = btn.closest("[data-ask-services]");
      if (!container) return;
      var rows = Array.prototype.slice.call(container.children);
      rows.forEach(function (row, rowIdx) {
        var open = String(rowIdx) === idx;
        row.querySelectorAll('[data-ask-service-btn="' + rowIdx + '"]').forEach(function (b) {
          if (b.hasAttribute("aria-expanded")) b.setAttribute("aria-expanded", open ? "true" : "false");
          if (b.hasAttribute("aria-label")) {
            b.classList.toggle("h-56", open);
            b.classList.toggle("sm:h-64", open);
            b.classList.toggle("h-20", !open);
            b.classList.toggle("sm:h-24", !open);
          }
        });
        var panel = row.querySelector(".ask-accordion-panel");
        if (panel) panel.setAttribute("data-open", open ? "true" : "false");
        var num = row.querySelector("button[aria-expanded] span:first-child");
        if (num) {
          num.classList.toggle("text-crimson", open);
          num.classList.toggle("text-ask-muted", !open);
        }
        var title = row.querySelector("button[aria-expanded] span:last-child");
        if (title) {
          title.classList.toggle("text-ask-ink", open);
          title.classList.toggle("text-ask-muted", !open);
        }
      });
    });
  });

  // Accordion panels (katalog advanced filter) via data-open attr
  document.querySelectorAll("[data-ask-advanced-toggle]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var panel = document.getElementById("katalog-advanced-filter");
      if (!panel) return;
      var open = panel.getAttribute("data-open") !== "true";
      panel.setAttribute("data-open", open ? "true" : "false");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.classList.toggle("border-petrol", open);
      btn.classList.toggle("bg-petrol", open);
      btn.classList.toggle("text-white", open);
      btn.classList.toggle("border-[#DDD4CF]", !open);
      btn.classList.toggle("bg-surface", !open);
      btn.classList.toggle("text-ask-ink", !open);
    });
  });

  // Save buttons & katalog saved filter
  document.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-ask-save]");
    if (btn) {
      e.preventDefault();
      var nowSaved = toggleSaved(btn.getAttribute("data-ask-save"));
      var popTarget = btn.querySelector("[data-ask-save-icon]") || btn.querySelector("svg");
      if (popTarget) {
        popTarget.classList.remove("ask-pop");
        void popTarget.offsetWidth;
        popTarget.classList.add("ask-pop");
      }
      showToast(nowSaved ? "Properti disimpan." : "Properti dihapus dari tersimpan.", "info");
      return;
    }
    var toggle = e.target.closest("[data-ask-saved-toggle]");
    if (toggle) {
      var activeNow = toggle.getAttribute("aria-pressed") !== "true";
      toggle.setAttribute("aria-pressed", activeNow ? "true" : "false");
      toggle.classList.toggle("border-crimson", activeNow);
      toggle.classList.toggle("bg-crimson", activeNow);
      toggle.classList.toggle("text-white", activeNow);
      toggle.classList.toggle("border-ask-border", !activeNow);
      toggle.classList.toggle("bg-canvas", !activeNow);
      toggle.classList.toggle("text-ask-ink", !activeNow);
      var icon = toggle.querySelector("svg");
      if (icon) icon.style.fill = activeNow ? "currentColor" : "none";
      refreshSavedFilter();
    }
  });

  // Property card galleries
  document.querySelectorAll("[data-ask-gallery]").forEach(function (root) {
    var track = root.querySelector("[data-ask-gallery-track]");
    var slides = root.querySelectorAll("[data-ask-gallery-track] > *");
    if (!track || slides.length < 2) return;
    var idx = 0;
    var dots = root.querySelectorAll("[data-ask-gallery-dot]");
    var prev = root.querySelector("[data-ask-gallery-prev]");
    var next = root.querySelector("[data-ask-gallery-next]");
    function render() {
      track.style.transform = "translateX(-" + (idx * 100) + "%)";
      slides.forEach(function (s, i) {
        if (i === idx) {
          s.removeAttribute("aria-hidden");
          s.removeAttribute("tabindex");
        } else {
          s.setAttribute("aria-hidden", "true");
          s.setAttribute("tabindex", "-1");
        }
      });
      dots.forEach(function (d, i) {
        d.setAttribute("aria-current", i === idx ? "true" : "false");
        var bar = d.querySelector("[data-ask-gallery-bar]");
        if (bar) {
          bar.classList.toggle("w-4", i === idx);
          bar.classList.toggle("bg-white", i === idx);
          bar.classList.toggle("w-1.5", i !== idx);
          bar.classList.toggle("bg-white/60", i !== idx);
        }
      });
    }
    if (prev) prev.addEventListener("click", function (e) { e.preventDefault(); idx = (idx - 1 + slides.length) % slides.length; render(); });
    if (next) next.addEventListener("click", function (e) { e.preventDefault(); idx = (idx + 1) % slides.length; render(); });
    dots.forEach(function (d) {
      d.addEventListener("click", function (e) { e.preventDefault(); idx = Number(d.getAttribute("data-ask-gallery-dot")) || 0; render(); });
    });
  });

  // Property detail
  var prop = document.querySelector("[data-ask-property]");
  if (prop) {
    var dataEl = document.getElementById("ask-property-gallery-data");
    var gallery = [];
    try { gallery = JSON.parse(dataEl ? dataEl.textContent : "[]"); } catch (e) {}
    var mainImgs = prop.querySelectorAll("[data-ask-gallery-main]");
    var thumbs = prop.querySelectorAll("[data-ask-gallery-thumb]");
    var posEls = prop.querySelectorAll("[data-ask-photo-pos]");
    var numEls = prop.querySelectorAll("[data-ask-photo-num]");
    var lb = document.getElementById("ask-lightbox");
    var lbImg = lb ? lb.querySelector("[data-ask-lightbox-img]") : null;
    var lbCount = lb ? lb.querySelector("[data-ask-lightbox-count]") : null;
    var lbThumbs = lb ? lb.querySelectorAll("[data-ask-lightbox-thumb]") : [];
    var sheetEl = document.getElementById("ask-gallery-sheet");
    var idx = 0;
    function renderGallery() {
      if (gallery[idx]) {
        mainImgs.forEach(function (img) {
          img.src = gallery[idx].url;
          img.alt = gallery[idx].alt || "";
        });
        if (lbImg) {
          lbImg.src = gallery[idx].url;
          lbImg.alt = gallery[idx].alt || "";
        }
      }
      thumbs.forEach(function (t, i) {
        var on = i === idx;
        t.classList.toggle("border-crimson", on);
        t.classList.toggle("scale-[1.03]", on);
        t.classList.toggle("opacity-100", on);
        t.classList.toggle("border-transparent", !on);
        t.classList.toggle("opacity-65", !on);
      });
      lbThumbs.forEach(function (t, i) {
        var on = i === idx;
        t.classList.toggle("border-white", on);
        t.classList.toggle("opacity-100", on);
        t.classList.toggle("border-transparent", !on);
        t.classList.toggle("opacity-60", !on);
      });
      posEls.forEach(function (el) { el.textContent = String(idx + 1); });
      numEls.forEach(function (el) { el.textContent = String(idx + 1).padStart(2, "0"); });
      if (lbCount) lbCount.textContent = (idx + 1) + " / " + gallery.length;
    }
    function stepGallery(dir) {
      if (gallery.length < 2) return;
      idx = (idx + dir + gallery.length) % gallery.length;
      renderGallery();
    }
    prop.querySelectorAll("[data-ask-gallery-prev]").forEach(function (b) { b.addEventListener("click", function (e) { e.preventDefault(); stepGallery(-1); }); });
    prop.querySelectorAll("[data-ask-gallery-next]").forEach(function (b) { b.addEventListener("click", function (e) { e.preventDefault(); stepGallery(1); }); });
    thumbs.forEach(function (t) {
      t.addEventListener("click", function () { idx = Number(t.getAttribute("data-ask-gallery-thumb")) || 0; renderGallery(); });
    });
    var mobileStage = prop.querySelector("[data-ask-mobile-gallery-stage]");
    if (mobileStage && gallery.length > 1) {
      var galStartX = null;
      mobileStage.addEventListener("pointerdown", function (e) {
        if (e.target.closest("button, a")) return;
        galStartX = e.clientX;
      });
      mobileStage.addEventListener("pointerup", function (e) {
        if (galStartX === null) return;
        var dx = e.clientX - galStartX;
        galStartX = null;
        if (dx < -45) stepGallery(1);
        else if (dx > 45) stepGallery(-1);
      });
      mobileStage.addEventListener("pointercancel", function () { galStartX = null; });
    }
    function openLightbox(i) {
      if (!lb) return;
      if (typeof i === "number") idx = i;
      if (sheetEl) sheetEl.style.display = "none";
      lb.style.display = "block";
      document.body.style.overflow = "hidden";
      renderGallery();
    }
    function closeLightbox() {
      if (lb) lb.style.display = "none";
      document.body.style.overflow = "";
    }
    prop.querySelectorAll("[data-ask-open-lightbox]").forEach(function (b) {
      b.addEventListener("click", function (e) {
        e.preventDefault();
        var attr = b.getAttribute("data-ask-open-lightbox");
        openLightbox(attr !== null && attr !== "" ? Number(attr) : idx);
      });
    });
    prop.querySelectorAll("[data-ask-open-gallery]").forEach(function (b) {
      b.addEventListener("click", function () {
        if (!sheetEl) return;
        sheetEl.style.display = "block";
        document.body.style.overflow = "hidden";
      });
    });
    prop.querySelectorAll("[data-ask-close-gallery]").forEach(function (b) {
      b.addEventListener("click", function () { sheetEl.style.display = "none"; document.body.style.overflow = ""; });
    });
    if (lb) {
      lb.querySelectorAll("[data-ask-close-lightbox]").forEach(function (b) { b.addEventListener("click", closeLightbox); });
      lb.querySelectorAll("[data-ask-lightbox-prev]").forEach(function (b) { b.addEventListener("click", function () { stepGallery(-1); }); });
      lb.querySelectorAll("[data-ask-lightbox-next]").forEach(function (b) { b.addEventListener("click", function () { stepGallery(1); }); });
      lbThumbs.forEach(function (t) {
        t.addEventListener("click", function () { idx = Number(t.getAttribute("data-ask-lightbox-thumb")) || 0; renderGallery(); });
      });
      lb.addEventListener("click", function (e) {
        if (e.target === lb || e.target.classList.contains("flex-1")) closeLightbox();
      });
      document.addEventListener("keydown", function (e) {
        if (lb.style.display === "none") return;
        if (e.key === "ArrowLeft") stepGallery(-1);
        if (e.key === "ArrowRight") stepGallery(1);
      });
    }

    // Share
    prop.querySelectorAll("[data-ask-share]").forEach(function (b) {
      b.addEventListener("click", function () {
        var url = window.location.href;
        if (navigator.share) {
          navigator.share({ title: document.title, url: url }).catch(function () {});
          return;
        }
        if (navigator.clipboard) {
          navigator.clipboard.writeText(url).then(function () {
            showToast("Tautan properti berhasil disalin.", "success");
            b.querySelectorAll("[data-ask-share-label]").forEach(function (el) { el.textContent = "Tautan Disalin"; });
            setTimeout(function () {
              b.querySelectorAll("[data-ask-share-label]").forEach(function (el) { el.textContent = "Bagikan"; });
            }, 2000);
          }).catch(function () {
            showToast("Gagal menyalin tautan.", "error");
          });
        }
      });
    });

    // Tabs
    var tabButtons = prop.querySelectorAll("[data-ask-tab]");
    var tabPanels = prop.querySelectorAll("[data-ask-tab-panel]");
    function selectTab(name) {
      var targetBtn = null;
      tabButtons.forEach(function (b) {
        if (b.getAttribute("data-ask-tab") === name) targetBtn = b;
      });
      if (targetBtn) setActiveTabButton(targetBtn.closest("[data-ask-sliding-tabs]"), targetBtn);
      tabPanels.forEach(function (p) {
        p.style.display = p.getAttribute("data-ask-tab-panel") === name ? "" : "none";
      });
    }
    tabButtons.forEach(function (b) {
      b.addEventListener("click", function () { selectTab(b.getAttribute("data-ask-tab")); });
    });
    prop.querySelectorAll("[data-ask-open-kpr]").forEach(function (b) {
      b.addEventListener("click", function () {
        selectTab("kpr");
        var tabsEl = prop.querySelector("[data-ask-tabs]");
        if (tabsEl) tabsEl.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });

    // KPR calculator
    var kpr = prop.querySelector("[data-ask-kpr]");
    if (kpr) {
      var price = Number(kpr.getAttribute("data-price")) || 0;
      var waNumber = kpr.getAttribute("data-wa") || "";
      var propTitle = kpr.getAttribute("data-title") || "";
      var dp = 20, tenor = 15, rate = 7.5;
      function fmtShort(n) {
        if (n >= 1e9) return "Rp " + (n / 1e9).toLocaleString("id-ID", { maximumFractionDigits: 2 }) + " M";
        if (n >= 1e6) return "Rp " + (n / 1e6).toLocaleString("id-ID", { maximumFractionDigits: 1 }) + " Jt";
        return "Rp " + Math.round(n).toLocaleString("id-ID");
      }
      function fmtFull(n) {
        return "Rp " + Math.round(n).toLocaleString("id-ID");
      }
      function calc() {
        var dpAmount = Math.round(price * dp / 100);
        var principal = Math.max(0, price - dpAmount);
        var months = tenor * 12;
        var mr = Math.max(0, rate) / 100 / 12;
        var monthly = 0;
        if (principal > 0 && months > 0) {
          monthly = mr > 0 ? Math.round(principal * mr * Math.pow(1 + mr, months) / (Math.pow(1 + mr, months) - 1)) : Math.round(principal / months);
        }
        kpr.querySelectorAll("[data-ask-kpr-monthly]").forEach(function (el) { el.textContent = fmtFull(monthly); });
        prop.querySelectorAll("[data-ask-kpr-monthly-short]").forEach(function (el) { el.textContent = fmtShort(monthly); });
        kpr.querySelectorAll("[data-ask-kpr-principal]").forEach(function (el) { el.textContent = fmtFull(principal); });
        kpr.querySelectorAll("[data-ask-kpr-dp-amount]").forEach(function (el) { el.textContent = fmtShort(dpAmount); });
        prop.querySelectorAll("[data-ask-kpr-dp-label]").forEach(function (el) { el.textContent = String(dp); });
        var waBtn = kpr.querySelector("[data-ask-kpr-wa]");
        if (waBtn && waNumber) {
          var msg = 'Halo Amanah Selaras Karya, saya ingin berkonsultasi mengenai proses KPR untuk properti "' + propTitle + '" (estimasi DP ' + dp + '%, tenor ' + tenor + ' tahun, perkiraan cicilan ' + fmtFull(monthly) + '/bln).';
          waBtn.href = "https://wa.me/" + waNumber.replace(/[^0-9]/g, "") + "?text=" + encodeURIComponent(msg);
        }
      }
      var dpInput = kpr.querySelector("[data-ask-kpr-dp]");
      var rateInput = kpr.querySelector("[data-ask-kpr-rate]");
      if (dpInput) dpInput.addEventListener("input", function () { dp = Number(dpInput.value) || 0; calc(); });
      if (rateInput) rateInput.addEventListener("input", function () { rate = Number(rateInput.value) || 0; calc(); });
      kpr.querySelectorAll("[data-tenor]").forEach(function (b) {
        b.addEventListener("click", function () {
          tenor = Number(b.getAttribute("data-tenor")) || 15;
          kpr.querySelectorAll("[data-tenor]").forEach(function (o) {
            var on = o === b;
            o.classList.toggle("bg-surface", on);
            o.classList.toggle("text-petrol-dark", on);
            o.classList.toggle("bg-white/10", !on);
            o.classList.toggle("text-white", !on);
            o.classList.toggle("hover:bg-white/20", !on);
          });
          calc();
        });
      });
      calc();
    }
  }

  // Testimonial slider (front-page)
  var storyRoot = document.querySelector("[data-ask-stories]");
  if (storyRoot) {
    var storyDataEl = document.getElementById("ask-testimonials-data");
    var stories = [];
    try { stories = JSON.parse(storyDataEl ? storyDataEl.textContent : "[]"); } catch (e) {}
    if (Array.isArray(stories) && stories.length > 1) {
      var storyIdx = 0;
      var storyTimer = null;
      var storyPaused = false;
      var reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      var storyBgs = storyRoot.querySelectorAll("[data-ask-story-bg]");
      var storyCard = storyRoot.querySelector("[data-ask-story-card]");
      var storyImg = storyRoot.querySelector("[data-ask-story-img]");
      var storyStarsWrap = storyRoot.querySelector("[data-ask-story-stars]");
      var storyStars = storyRoot.querySelectorAll("[data-ask-star]");
      var storyQuote = storyRoot.querySelector("[data-ask-story-quote]");
      var storyAvatar = storyRoot.querySelector("[data-ask-story-avatar]");
      var storyName = storyRoot.querySelector("[data-ask-story-name]");
      var storyRole = storyRoot.querySelector("[data-ask-story-role]");
      var storyDots = storyRoot.querySelectorAll("[data-ask-story-dot]");

      function renderStory(dir) {
        var s = stories[storyIdx];
        if (!s) return;
        var bgIndex = storyBgs.length ? storyIdx % storyBgs.length : 0;
        storyBgs.forEach(function (bg, i) {
          var on = i === bgIndex;
          bg.classList.toggle("scale-100", on);
          bg.classList.toggle("opacity-100", on);
          bg.classList.toggle("pointer-events-none", !on);
          bg.classList.toggle("scale-[1.04]", !on);
          bg.classList.toggle("opacity-0", !on);
        });
        if (storyCard) {
          storyCard.classList.remove("ask-slide-next", "ask-slide-prev");
          void storyCard.offsetWidth;
          storyCard.classList.add(dir < 0 ? "ask-slide-prev" : "ask-slide-next");
        }
        if (storyImg) {
          storyImg.src = s.backdrop || "";
          storyImg.alt = "Ilustrasi transaksi " + (s.name || "");
          storyImg.classList.remove("ask-image-reveal");
          void storyImg.offsetWidth;
          storyImg.classList.add("ask-image-reveal");
        }
        var rating = Math.max(1, Math.min(5, Number(s.rating) || 5));
        if (storyStarsWrap) storyStarsWrap.setAttribute("aria-label", "Rating " + rating + " dari 5 bintang");
        storyStars.forEach(function (star, i) {
          var filled = i < rating;
          star.classList.toggle("fill-[#F59E0B]", filled);
          star.classList.toggle("text-[#F59E0B]", filled);
          star.classList.toggle("fill-transparent", !filled);
          star.classList.toggle("text-[#D4CBC7]", !filled);
        });
        if (storyQuote) storyQuote.textContent = "\u201C" + (s.quote || "") + "\u201D";
        if (storyAvatar) {
          while (storyAvatar.firstChild) storyAvatar.removeChild(storyAvatar.firstChild);
          if (s.avatarUrl) {
            var img = document.createElement("img");
            img.src = s.avatarUrl;
            img.alt = "Foto " + (s.name || "");
            img.width = 40;
            img.height = 40;
            img.loading = "lazy";
            img.className = "h-10 w-10 shrink-0 rounded-full border-2 border-white object-cover shadow";
            storyAvatar.appendChild(img);
          } else {
            var badge = document.createElement("span");
            badge.setAttribute("aria-hidden", "true");
            badge.className = "flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-petrol text-xs font-bold text-white";
            badge.textContent = s.initials || "AS";
            storyAvatar.appendChild(badge);
          }
        }
        if (storyName) storyName.textContent = s.name || "";
        if (storyRole) {
          storyRole.textContent = s.role || "";
          storyRole.style.display = s.role ? "" : "none";
        }
        storyDots.forEach(function (d, i) {
          var on = i === storyIdx;
          d.setAttribute("aria-current", on ? "true" : "false");
          d.classList.toggle("w-6", on);
          d.classList.toggle("bg-petrol", on);
          d.classList.toggle("w-2", !on);
          d.classList.toggle("bg-[#D4CBC7]", !on);
          d.classList.toggle("hover:bg-seafoam", !on);
        });
      }
      function stepStory(dir) {
        storyIdx = (storyIdx + dir + stories.length) % stories.length;
        renderStory(dir);
      }
      function restartStoryTimer() {
        clearInterval(storyTimer);
        if (reducedMotion || storyPaused) return;
        storyTimer = setInterval(function () { stepStory(1); }, 3000);
      }
      var storyPrev = storyRoot.querySelector("[data-ask-story-prev]");
      var storyNext = storyRoot.querySelector("[data-ask-story-next]");
      if (storyPrev) storyPrev.addEventListener("click", function () { stepStory(-1); restartStoryTimer(); });
      if (storyNext) storyNext.addEventListener("click", function () { stepStory(1); restartStoryTimer(); });
      storyDots.forEach(function (dot) {
        dot.addEventListener("click", function () {
          var nextIdx = Number(dot.getAttribute("data-ask-story-dot")) || 0;
          var dir = nextIdx >= storyIdx ? 1 : -1;
          storyIdx = nextIdx;
          renderStory(dir);
          restartStoryTimer();
        });
      });
      storyRoot.addEventListener("mouseenter", function () { storyPaused = true; clearInterval(storyTimer); });
      storyRoot.addEventListener("mouseleave", function () { storyPaused = false; restartStoryTimer(); });
      storyRoot.addEventListener("focusin", function () { storyPaused = true; clearInterval(storyTimer); });
      storyRoot.addEventListener("focusout", function () { storyPaused = false; restartStoryTimer(); });
      restartStoryTimer();
    }
  }

  // Kontak quick topic pills
  document.querySelectorAll("[data-ask-topic-group]").forEach(function (group) {
    var form = group.closest("form");
    var input = form ? form.querySelector("[data-ask-topic-input]") : null;
    var buttons = group.querySelectorAll("[data-ask-topic]");
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var val = btn.getAttribute("data-ask-topic") || "";
        if (input) input.value = val;
        buttons.forEach(function (b) {
          var on = b === btn;
          b.setAttribute("aria-pressed", on ? "true" : "false");
          b.classList.toggle("border-petrol", on);
          b.classList.toggle("bg-petrol", on);
          b.classList.toggle("text-white", on);
          b.classList.toggle("shadow-xs", on);
          b.classList.toggle("border-ask-border", !on);
          b.classList.toggle("bg-canvas", !on);
          b.classList.toggle("text-[#425A63]", !on);
          b.classList.toggle("hover:border-seafoam", !on);
        });
      });
    });
  });

  // Kontak FAQ category tabs & single-open accordion
  var faqRoot = document.querySelector("[data-ask-faq-root]");
  if (faqRoot) {
    var faqItems = Array.prototype.slice.call(faqRoot.querySelectorAll("[data-ask-faq-item]"));
    var faqCats = faqRoot.querySelectorAll("[data-ask-faq-cat]");
    function setFaqOpen(targetId) {
      faqItems.forEach(function (item) {
        var btn = item.querySelector("[data-ask-faq-btn]");
        var panel = item.querySelector(".ask-accordion-panel");
        var icon = btn ? btn.querySelector("svg") : null;
        var open = btn && btn.getAttribute("data-ask-faq-btn") === String(targetId);
        if (btn) btn.setAttribute("aria-expanded", open ? "true" : "false");
        if (panel) panel.setAttribute("data-open", open ? "true" : "false");
        if (icon) {
          icon.classList.toggle("rotate-180", open);
          icon.classList.toggle("text-petrol", open);
          icon.classList.toggle("text-ask-muted", !open);
        }
      });
    }
    faqItems.forEach(function (item) {
      var btn = item.querySelector("[data-ask-faq-btn]");
      if (!btn) return;
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-ask-faq-btn");
        var isOpen = btn.getAttribute("aria-expanded") === "true";
        setFaqOpen(isOpen ? "" : id);
      });
    });
    faqCats.forEach(function (tab) {
      tab.addEventListener("click", function () {
        var cat = tab.getAttribute("data-ask-faq-cat") || "Semua";
        setActiveTabButton(tab.closest("[data-ask-sliding-tabs]"), tab);
        var firstVisibleId = "";
        faqItems.forEach(function (item) {
          var match = cat === "Semua" || item.getAttribute("data-cat") === cat;
          item.style.display = match ? "" : "none";
          if (match && !firstVisibleId) {
            var btn = item.querySelector("[data-ask-faq-btn]");
            if (btn) firstVisibleId = btn.getAttribute("data-ask-faq-btn") || "";
          }
        });
        if (firstVisibleId) setFaqOpen(firstVisibleId);
      });
    });
  }

  // Artikel category tabs, live search & reset
  var artRoot = document.querySelector("[data-ask-articles-root]");
  if (artRoot) {
    var artCards = Array.prototype.slice.call(artRoot.querySelectorAll("[data-ask-art-card]"));
    var artCats = artRoot.querySelectorAll("[data-ask-art-cat]");
    var artSearch = artRoot.querySelector("[data-ask-art-search]");
    var artResets = artRoot.querySelectorAll("[data-ask-art-reset]");
    var artCount = artRoot.querySelector("[data-ask-art-count]");
    var artCatWrap = artRoot.querySelector("[data-ask-art-cat-wrap]");
    var artCatLabel = artRoot.querySelector("[data-ask-art-cat-label]");
    var artEmpty = artRoot.querySelector("[data-ask-art-empty]");
    var artGrid = artRoot.querySelector("[data-ask-art-grid]");
    var activeArtCat = "Semua";

    function filterArticles() {
      var q = artSearch ? artSearch.value.trim().toLowerCase() : "";
      var visible = 0;
      artCards.forEach(function (card) {
        var matchCat = activeArtCat === "Semua" || card.getAttribute("data-cat") === activeArtCat;
        var blob = card.getAttribute("data-search") || "";
        var matchQ = !q || blob.indexOf(q) !== -1;
        var show = matchCat && matchQ;
        card.style.display = show ? "" : "none";
        if (show) visible++;
      });
      if (artCount) artCount.textContent = String(visible);
      var hasFilter = activeArtCat !== "Semua" || Boolean(q);
      artResets.forEach(function (btn) {
        if (btn.closest("[data-ask-art-empty]")) return;
        btn.style.display = hasFilter ? "" : "none";
      });
      if (artCatWrap) artCatWrap.style.display = activeArtCat !== "Semua" ? "" : "none";
      if (artCatLabel) artCatLabel.textContent = activeArtCat;
      if (artCards.length > 0) {
        if (artEmpty) artEmpty.style.display = visible === 0 ? "" : "none";
        if (artGrid) artGrid.style.display = visible === 0 ? "none" : "";
      }
    }
    artCats.forEach(function (tab) {
      tab.addEventListener("click", function () {
        activeArtCat = tab.getAttribute("data-ask-art-cat") || "Semua";
        setActiveTabButton(tab.closest("[data-ask-sliding-tabs]"), tab);
        filterArticles();
      });
    });
    if (artSearch) artSearch.addEventListener("input", filterArticles);
    artResets.forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeArtCat = "Semua";
        if (artSearch) artSearch.value = "";
        var allTab = artRoot.querySelector('[data-ask-art-cat="Semua"]');
        if (allTab) setActiveTabButton(allTab.closest("[data-ask-sliding-tabs]"), allTab);
        filterArticles();
      });
    });
  }

  // Initialize saved state
  refreshSavedButtons();
  refreshSavedFilter();
  onScroll();
})();
