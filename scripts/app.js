/**
 * هايبر الإخوة — محرك الواجهة والتفاعلات والسلة وقائمة البيت وواتساب
 */
(function () {
  "use strict";

  const CONFIG = window.STORE_CONFIG || {};
  const CATEGORIES = window.CATEGORIES || [];
  const ALL_OFFERS = Array.isArray(window.OFFERS) ? window.OFFERS : null;

  const KEYS = {
    cart: "hyper_elekhwa_cart_v2",
    notes: "hyper_elekhwa_notes_v2",
    customList: "hyper_elekhwa_list_v2",
    lastOrder: "hyper_elekhwa_last_order_v2",
    customer: "hyper_elekhwa_customer_v2",
    visited: "hyper_elekhwa_visited_v2",
  };

  const prefersReducedMotion = () =>
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const hasFinePointer = () =>
    window.matchMedia &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  // Safe localStorage wrapper (Section 28)
  const store = {
    get(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        if (!raw) return fallback;
        return JSON.parse(raw);
      } catch {
        return fallback;
      }
    },
    set(key, val) {
      try {
        localStorage.setItem(key, JSON.stringify(val));
      } catch {
        // Storage unavailable; continue seamlessly
      }
    },
    remove(key) {
      try {
        localStorage.removeItem(key);
      } catch {
        // Ignore
      }
    },
  };

  // Active offers only (available !== false)
  const OFFERS = ALL_OFFERS ? ALL_OFFERS.filter((o) => o && o.available !== false) : [];

  const state = {
    category: "الكل",
    search: "",
    cart: {},
    itemNotes: store.get(KEYS.notes, {}),
    customList: Array.isArray(store.get(KEYS.customList, [])) ? store.get(KEYS.customList, []) : [],
    lastRemovedCart: null,
    lastRemovedList: null,
    displayedTotal: 0,
    receiptPrintedOnce: false,
    lastFocusBeforeDrawer: null,
  };

  // Validate saved cart against current OFFERS (Section 28)
  (function hydrateCart() {
    const saved = store.get(KEYS.cart, {});
    if (!saved || typeof saved !== "object") return;
    let removedStale = false;
    Object.entries(saved).forEach(([id, qty]) => {
      const exists = OFFERS.find((o) => o.id === id);
      const numQty = Math.min(99, Math.max(0, parseInt(qty, 10) || 0));
      if (exists && numQty > 0) {
        state.cart[id] = numQty;
      } else if (numQty > 0) {
        removedStale = true;
      }
    });
    store.set(KEYS.cart, state.cart);
    if (removedStale) {
      setTimeout(() => showToast("تم حذف صنف لم يعد متاحاً من سلتك"), 600);
    }
  })();

  // DOM Cache
  const el = {
    scrollProgress: document.getElementById("scrollProgress"),
    cursorRing: document.getElementById("cursorRing"),
    srAnnouncer: document.getElementById("srAnnouncer"),
    siteHeader: document.getElementById("siteHeader"),
    mainNav: document.getElementById("mainNav"),
    navUnderline: document.getElementById("navUnderline"),
    openCartBtn: document.getElementById("openCartBtn"),
    headerCartCount: document.getElementById("headerCartCount"),
    menuToggleBtn: document.getElementById("menuToggleBtn"),
    mobileNav: document.getElementById("mobileNav"),

    heroSection: document.getElementById("heroSection"),
    heroStage: document.getElementById("heroStage"),
    stageSpotlight: document.getElementById("stageSpotlight"),
    confettiLayer: document.getElementById("confettiLayer"),

    tickerTrack: document.getElementById("tickerTrack"),
    tickerToggleBtn: document.getElementById("tickerToggleBtn"),
    tickerBand: document.querySelector(".ticker-band"),

    searchInput: document.getElementById("searchInput"),
    clearSearchBtn: document.getElementById("clearSearchBtn"),
    categoriesTrack: document.getElementById("categoriesTrack"),
    catSlider: document.getElementById("catSlider"),

    bestDealBtn: document.getElementById("bestDealBtn"),
    toggleBudgetBtn: document.getElementById("toggleBudgetBtn"),
    budgetPanel: document.getElementById("budgetPanel"),
    budgetForm: document.getElementById("budgetForm"),
    budgetInput: document.getElementById("budgetInput"),
    budgetResult: document.getElementById("budgetResult"),

    savingsMeter: document.getElementById("savingsMeter"),
    savingsMeterAmount: document.getElementById("savingsMeterAmount"),
    savingsMeterFill: document.getElementById("savingsMeterFill"),

    offersGrid: document.getElementById("offersGrid"),
    emptySearch: document.getElementById("emptySearch"),
    emptySearchQueryText: document.getElementById("emptySearchQueryText"),
    addMissingToListBtn: document.getElementById("addMissingToListBtn"),
    resetSearchBtn: document.getElementById("resetSearchBtn"),
    dataErrorState: document.getElementById("dataErrorState"),
    retryLoadBtn: document.getElementById("retryLoadBtn"),

    listInputForm: document.getElementById("listInputForm"),
    listItemInput: document.getElementById("listItemInput"),
    offerMatchBanner: document.getElementById("offerMatchBanner"),
    customListUl: document.getElementById("customListUl"),
    customListSummary: document.getElementById("customListSummary"),
    repeatLastOrderBtn: document.getElementById("repeatLastOrderBtn"),
    clearListBtn: document.getElementById("clearListBtn"),
    listUndoBar: document.getElementById("listUndoBar"),
    listUndoText: document.getElementById("listUndoText"),
    listUndoBtn: document.getElementById("listUndoBtn"),
    openCartFromListBtn: document.getElementById("openCartFromListBtn"),

    deliveryJourney: document.getElementById("deliveryJourney"),
    roadFill: document.getElementById("roadFill"),
    motoRider: document.getElementById("motoRider"),
    houseGoal: document.getElementById("houseGoal"),

    contactSection: document.getElementById("contact"),
    neonSign: document.getElementById("neonSign"),
    copyAddressBtn: document.getElementById("copyAddressBtn"),
    shareOffersBtn: document.getElementById("shareOffersBtn"),

    mobileCartBar: document.getElementById("mobileCartBar"),
    mobileCartBarBtn: document.getElementById("mobileCartBarBtn"),
    mobileBarCount: document.getElementById("mobileBarCount"),
    mobileBarTotal: document.getElementById("mobileBarTotal"),
    mobileBarSavings: document.getElementById("mobileBarSavings"),

    cartBackdrop: document.getElementById("cartBackdrop"),
    cartDrawer: document.getElementById("cartDrawer"),
    closeCartBtn: document.getElementById("closeCartBtn"),
    clearCartBtn: document.getElementById("clearCartBtn"),
    cartUndoBar: document.getElementById("cartUndoBar"),
    cartUndoText: document.getElementById("cartUndoText"),
    cartUndoBtn: document.getElementById("cartUndoBtn"),
    receiptBody: document.getElementById("receiptBody"),
    receiptSummary: document.getElementById("receiptSummary"),
    receiptTotalNum: document.getElementById("receiptTotalNum"),
    savingsStamp: document.getElementById("savingsStamp"),
    savingsStampText: document.getElementById("savingsStampText"),
    receiptTbdNote: document.getElementById("receiptTbdNote"),

    checkoutForm: document.getElementById("checkoutForm"),
    customerName: document.getElementById("customerName"),
    customerAddress: document.getElementById("customerAddress"),
    customerNotes: document.getElementById("customerNotes"),
    saveCustomerInfo: document.getElementById("saveCustomerInfo"),
    nameError: document.getElementById("nameError"),
    addressError: document.getElementById("addressError"),
    copyOrderBtn: document.getElementById("copyOrderBtn"),

    imageLightbox: document.getElementById("imageLightbox"),
    closeLightboxBtn: document.getElementById("closeLightboxBtn"),
    lightboxImg: document.getElementById("lightboxImg"),
    lightboxCaption: document.getElementById("lightboxCaption"),

    toast: document.getElementById("toast"),
  };

  let toastTimer = null;

  // ============================================================
  // Helpers
  // ============================================================
  function normalizeArabic(str) {
    return String(str || "")
      .trim()
      .toLowerCase()
      .replace(/[أإآ]/g, "ا")
      .replace(/ة/g, "ه")
      .replace(/ى/g, "ي")
      .replace(/[\u064B-\u0652]/g, "");
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function highlightMatch(text, query) {
    const safe = escapeHtml(text);
    const q = query.trim();
    if (!q) return safe;
    const normText = normalizeArabic(text);
    const normQ = normalizeArabic(q);
    const idx = normText.indexOf(normQ);
    if (idx === -1) return safe;
    const before = escapeHtml(text.slice(0, idx));
    const match = escapeHtml(text.slice(idx, idx + q.length));
    const after = escapeHtml(text.slice(idx + q.length));
    return `${before}<mark>${match}</mark>${after}`;
  }

  function getDiscountInfo(offer) {
    if (typeof offer.price === "number" && typeof offer.oldPrice === "number" && offer.oldPrice > offer.price) {
      const save = offer.oldPrice - offer.price;
      const pct = Math.round((save / offer.oldPrice) * 100);
      return { save, pct };
    }
    return { save: 0, pct: 0 };
  }

  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.hidden = false;
    el.srAnnouncer.textContent = msg;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.toast.hidden = true;
    }, 2200);
  }

  function copyText(text, successMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast(successMsg),
        () => fallbackCopy(text, successMsg)
      );
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      showToast(successMsg);
    } catch {
      showToast("تعذر النسخ التلقائي");
    }
    ta.remove();
  }

  function getCartSummary() {
    const entries = Object.entries(state.cart)
      .map(([id, qty]) => {
        const offer = OFFERS.find((o) => o.id === id);
        if (!offer || qty <= 0) return null;
        return { offer, qty };
      })
      .filter(Boolean);

    let offerCount = 0;
    let totalPrice = 0;
    let totalSavings = 0;
    let hasTbd = false;

    entries.forEach(({ offer, qty }) => {
      offerCount += qty;
      if (typeof offer.price === "number") {
        totalPrice += offer.price * qty;
        const { save } = getDiscountInfo(offer);
        totalSavings += save * qty;
      } else {
        hasTbd = true;
      }
    });

    const totalItems = offerCount + state.customList.length;
    return { entries, offerCount, totalItems, totalPrice, totalSavings, hasTbd };
  }

  // ============================================================
  // 1. Header Scroll, Progress, Nav Sliding Underline
  // ============================================================
  function initHeaderEffects() {
    let lastY = window.scrollY;

    function onScroll() {
      const y = window.scrollY;
      const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.min(1, Math.max(0, y / docH));
      el.scrollProgress.style.transform = `scaleX(${pct})`;

      if (y > 24) {
        el.siteHeader.classList.add("is-scrolled");
      } else {
        el.siteHeader.classList.remove("is-scrolled");
      }

      // Hide on scroll down, show on scroll up (mobile)
      if (window.innerWidth < 1024 && y > 140) {
        if (y > lastY + 8) {
          el.siteHeader.classList.add("is-hidden-mobile");
          document.body.classList.add("header-hidden");
          el.mobileNav.hidden = true;
          el.menuToggleBtn.setAttribute("aria-expanded", "false");
        } else if (y < lastY - 8) {
          el.siteHeader.classList.remove("is-hidden-mobile");
          document.body.classList.remove("header-hidden");
        }
      } else {
        el.siteHeader.classList.remove("is-hidden-mobile");
        document.body.classList.remove("header-hidden");
      }
      lastY = y;
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // Sliding yellow underline on desktop nav
    const links = el.mainNav.querySelectorAll(".nav-link");
    links.forEach((link) => {
      link.addEventListener("mouseenter", () => {
        const navRect = el.mainNav.getBoundingClientRect();
        const r = link.getBoundingClientRect();
        el.navUnderline.style.width = `${r.width}px`;
        el.navUnderline.style.transform = `translateX(${r.left - navRect.left}px)`;
        el.navUnderline.style.opacity = "1";
      });
    });
    el.mainNav.addEventListener("mouseleave", () => {
      el.navUnderline.style.opacity = "0";
    });

    // Mobile menu
    el.menuToggleBtn.addEventListener("click", () => {
      const next = el.mobileNav.hidden;
      el.mobileNav.hidden = !next;
      el.menuToggleBtn.setAttribute("aria-expanded", String(next));
    });

    el.mobileNav.addEventListener("click", (e) => {
      if (e.target.tagName === "A") {
        el.mobileNav.hidden = true;
        el.menuToggleBtn.setAttribute("aria-expanded", "false");
      }
    });
  }

  // ============================================================
  // 2. Hero Product Stage (Parallax, Drop-in, Confetti, Tap Hop)
  // ============================================================
  function initHeroStage() {
    const items = Array.from(el.heroStage.querySelectorAll(".stage-item"));

    if (!prefersReducedMotion()) {
      items.forEach((item) => item.classList.add("drop-in"));

      // One-time subtle paper confetti on first visit
      if (!store.get(KEYS.visited, false)) {
        store.set(KEYS.visited, true);
        spawnConfetti(el.confettiLayer, 20);
      }
    }

    // Click stage item -> scroll to offer card & highlight
    items.forEach((item) => {
      item.addEventListener("click", () => {
        if (!hasFinePointer() && !prefersReducedMotion()) {
          item.classList.remove("is-hop");
          void item.offsetWidth;
          item.classList.add("is-hop");
        }
        const targetId = item.dataset.targetOffer;
        jumpToOffer(targetId);
      });
    });

    if (prefersReducedMotion()) return;

    // Smooth rAF parallax (lerp 0.08)
    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;
    let stageVisible = true;

    const io = new IntersectionObserver(
      (entries) => {
        stageVisible = entries[0].isIntersecting;
      },
      { threshold: 0.05 }
    );
    io.observe(el.heroSection);

    function animateStage() {
      if (stageVisible) {
        curX += (targetX - curX) * 0.08;
        curY += (targetY - curY) * 0.08;

        el.heroStage.style.transform = `rotateX(${(-curY * 6).toFixed(2)}deg) rotateY(${(curX * 6).toFixed(2)}deg)`;
        items.forEach((item) => {
          const depth = Number(item.dataset.depth) || 12;
          const dx = (-curX * depth).toFixed(2);
          const dy = (-curY * depth).toFixed(2);
          item.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
        });
      }
      requestAnimationFrame(animateStage);
    }
    requestAnimationFrame(animateStage);

    if (hasFinePointer()) {
      el.heroSection.addEventListener("mousemove", (e) => {
        const rect = el.heroStage.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
        targetX = Math.max(-1, Math.min(1, nx));
        targetY = Math.max(-1, Math.min(1, ny));
        el.stageSpotlight.style.left = `${e.clientX - rect.left}px`;
        el.stageSpotlight.style.top = `${e.clientY - rect.top}px`;
      });
      el.heroSection.addEventListener("mouseleave", () => {
        targetX = 0;
        targetY = 0;
      });
    } else {
      // Mobile touch drag follows finger (no DeviceOrientation permission)
      el.heroStage.addEventListener(
        "touchmove",
        (e) => {
          const touch = e.touches[0];
          if (!touch) return;
          const rect = el.heroStage.getBoundingClientRect();
          targetX = Math.max(-1, Math.min(1, ((touch.clientX - rect.left) / rect.width - 0.5) * 2));
          targetY = Math.max(-1, Math.min(1, ((touch.clientY - rect.top) / rect.height - 0.5) * 2));
        },
        { passive: true }
      );
      el.heroStage.addEventListener(
        "touchend",
        () => {
          targetX = 0;
          targetY = 0;
        },
        { passive: true }
      );
    }
  }

  function spawnConfetti(container, count) {
    if (!container || prefersReducedMotion()) return;
    const colors = ["#FFC627", "#FFFFFF", "#1E8A52", "#D7262B"];
    for (let i = 0; i < count; i++) {
      const piece = document.createElement("span");
      piece.className = "confetti-piece";
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.backgroundColor = colors[i % colors.length];
      piece.style.setProperty("--dx", `${(Math.random() - 0.5) * 140}px`);
      piece.style.setProperty("--dur", `${900 + Math.random() * 700}ms`);
      container.appendChild(piece);
      setTimeout(() => piece.remove(), 1800);
    }
  }

  function jumpToOffer(offerId) {
    if (state.category !== "الكل" || state.search) {
      state.category = "الكل";
      state.search = "";
      el.searchInput.value = "";
      el.clearSearchBtn.hidden = true;
      renderCategories();
      renderOffers(false);
    }
    const card = el.offersGrid.querySelector(`[data-offer-id="${offerId}"]`);
    if (!card) return;
    card.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "center" });
    card.classList.add("is-highlighted");
    const tag = card.querySelector(".price-tag");
    if (tag && !prefersReducedMotion()) {
      tag.classList.remove("is-swinging");
      void tag.offsetWidth;
      tag.classList.add("is-swinging");
    }
    setTimeout(() => card.classList.remove("is-highlighted"), 1800);
  }

  // ============================================================
  // 3. Tilted Ticker
  // ============================================================
  function renderTicker() {
    if (!OFFERS.length) return;
    const makeItems = () =>
      OFFERS.map((o) => {
        const priceTxt = typeof o.price === "number" ? `${o.price} جنيه` : "السعر هنأكده معاك";
        return `<button type="button" class="ticker-item" data-jump="${o.id}">
          <span>${escapeHtml(o.name)}</span>
          <span class="ticker-price">${priceTxt}</span>
          <span class="ticker-sep" aria-hidden="true">★</span>
        </button>`;
      }).join("");

    // Duplicate for seamless marquee
    el.tickerTrack.innerHTML = makeItems() + makeItems();

    el.tickerTrack.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-jump]");
      if (btn) jumpToOffer(btn.dataset.jump);
    });

    el.tickerToggleBtn.addEventListener("click", () => {
      const paused = el.tickerBand.classList.toggle("is-paused");
      el.tickerToggleBtn.textContent = paused ? "▶" : "❚❚";
      el.tickerToggleBtn.setAttribute("aria-pressed", String(paused));
      el.tickerToggleBtn.setAttribute("aria-label", paused ? "تشغيل شريط العروض" : "إيقاف شريط العروض");
    });

    // Touch pauses ticker on mobile
    el.tickerTrack.addEventListener(
      "touchstart",
      () => el.tickerBand.classList.add("is-paused"),
      { passive: true }
    );
    el.tickerTrack.addEventListener(
      "touchend",
      () => {
        if (el.tickerToggleBtn.getAttribute("aria-pressed") !== "true") {
          el.tickerBand.classList.remove("is-paused");
        }
      },
      { passive: true }
    );
  }

  // ============================================================
  // 4. Categories Bar with Sliding Green Pill
  // ============================================================
  function renderCategories() {
    const existingSlider = el.catSlider;
    el.categoriesTrack.innerHTML = "";
    el.categoriesTrack.appendChild(existingSlider);

    CATEGORIES.forEach((cat) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `cat-btn${state.category === cat.id ? " is-active" : ""}`;
      btn.dataset.cat = cat.id;
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", String(state.category === cat.id));
      btn.innerHTML = `<img src="${cat.thumb}" alt="" class="cat-thumb" width="28" height="28" loading="lazy" /><span>${escapeHtml(cat.label)}</span>`;
      el.categoriesTrack.appendChild(btn);
    });

    requestAnimationFrame(positionCatSlider);
  }

  function positionCatSlider() {
    const active = el.categoriesTrack.querySelector(".cat-btn.is-active");
    if (!active) return;
    const trackRect = el.categoriesTrack.getBoundingClientRect();
    const btnRect = active.getBoundingClientRect();
    el.catSlider.style.width = `${btnRect.width}px`;
    const offsetFromRight = trackRect.right - btnRect.right;
    el.catSlider.style.transform = `translateX(${-offsetFromRight}px)`;
  }

  // ============================================================
  // 5. Offers Grid with FLIP, 3D Tilt, Pendulum Tags, Per-Product FX
  // ============================================================
  function getFilteredOffers() {
    const q = normalizeArabic(state.search);
    return OFFERS.filter((o) => {
      if (state.category !== "الكل" && o.category !== state.category) return false;
      if (!q) return true;
      const hay = normalizeArabic(
        `${o.name} ${o.category} ${(o.keywords || []).join(" ")}`
      );
      return hay.includes(q);
    });
  }

  function buildProductFxHtml(offer) {
    switch (offer.effect) {
      case "gift-pop":
        return `<span class="fx-gift-badge">+1 هدية!</span>`;
      case "chips-fan":
        return `<span class="fx-gift-badge">السادس هدية!</span>`;
      case "cans-fizz":
        return `
          <span class="fx-bubble" style="left:25%; animation-delay:0ms"></span>
          <span class="fx-bubble" style="left:50%; animation-delay:120ms"></span>
          <span class="fx-bubble" style="left:72%; animation-delay:220ms"></span>
        `;
      case "cold-drops":
        return `
          <span class="fx-drop" style="left:28%; animation-delay:0ms"></span>
          <span class="fx-drop" style="left:54%; animation-delay:160ms"></span>
          <span class="fx-drop" style="left:74%; animation-delay:90ms"></span>
        `;
      case "ice-scatter":
        return `
          <span class="fx-ice" style="--ix:-34px;--iy:-26px"></span>
          <span class="fx-ice" style="--ix:34px;--iy:-22px"></span>
          <span class="fx-ice" style="--ix:-22px;--iy:28px"></span>
          <span class="fx-ice" style="--ix:28px;--iy:24px"></span>
        `;
      default:
        return "";
    }
  }

  function renderOffers(useFlip = true) {
    if (!ALL_OFFERS) {
      el.offersGrid.innerHTML = "";
      el.dataErrorState.hidden = false;
      return;
    }
    el.dataErrorState.hidden = true;

    // FLIP First: capture old rects
    const firstRects = new Map();
    if (useFlip && !prefersReducedMotion()) {
      el.offersGrid.querySelectorAll(".offer-card").forEach((card) => {
        firstRects.set(card.dataset.offerId, card.getBoundingClientRect());
      });
    }

    const filtered = getFilteredOffers();
    if (filtered.length === 0) {
      el.offersGrid.innerHTML = "";
      el.emptySearch.hidden = false;
      el.emptySearchQueryText.textContent = state.search
        ? `مفيش عرض باسم «${state.search.trim()}» دلوقتي، لكن تقدر تضيفه لطلبك مكتوب.`
        : "";
      return;
    }

    el.emptySearch.hidden = true;

    el.offersGrid.innerHTML = filtered
      .map((offer) => {
        const qty = state.cart[offer.id] || 0;
        const { save, pct } = getDiscountInfo(offer);
        const spanClass = offer.featuredSpan && state.category === "الكل" && !state.search ? " span-2" : "";
        const inCartClass = qty > 0 ? " in-cart" : "";
        const savedNote = state.itemNotes[offer.id] || "";

        const priceBlock =
          typeof offer.price === "number"
            ? `<div class="price-tag" data-price-tag>
                <span class="price-tag-num">${offer.price}</span>
                <span class="price-tag-unit">${CONFIG.currency || "جنيه"}</span>
              </div>
              <div class="card-prices-meta">
                ${offer.oldPrice ? `<span class="old-price">${offer.oldPrice} جنيه</span>` : ""}
                ${save > 0 ? `<span class="save-badge">وفّر ${save} جنيه</span>` : ""}
              </div>`
            : `<div class="price-tbd-tag">السعر هنأكده معاك</div>
               <div class="card-prices-meta"></div>`;

        const noteHtml = offer.allowNote
          ? `<input
              type="text"
              class="card-note-input"
              data-note-for="${offer.id}"
              value="${escapeHtml(savedNote)}"
              placeholder="${escapeHtml(offer.notePlaceholder || "اكتب النوع أو النكهة المطلوبة")}"
              aria-label="النوع أو النكهة المطلوبة لـ ${escapeHtml(offer.name)}"
            />`
          : "";

        const actionHtml =
          qty > 0
            ? `<div class="card-stepper" aria-label="كمية ${escapeHtml(offer.name)}">
                <button type="button" data-card-action="inc" data-id="${offer.id}" aria-label="زود الكمية">+</button>
                <span>${qty}</span>
                <button type="button" data-card-action="dec" data-id="${offer.id}" aria-label="قلل الكمية">−</button>
              </div>`
            : `<button type="button" class="btn-add-offer" data-card-action="add" data-id="${offer.id}">أضف</button>`;

        return `
          <article
            class="offer-card${spanClass}${inCartClass}"
            data-offer-id="${offer.id}"
            data-effect="${offer.effect || ""}"
            style="--card-glow:${offer.glow || "rgba(255,198,39,0.2)"}"
          >
            <div class="card-media" data-zoom-id="${offer.id}" role="button" tabindex="0" aria-label="تكبير صورة ${escapeHtml(offer.name)}">
              <div class="card-media-glow" aria-hidden="true"></div>
              ${pct > 0 ? `<span class="discount-pill">-${pct}%</span>` : ""}
              ${qty > 0 ? `<span class="in-cart-check">✓ في السلة</span>` : ""}
              <img
                src="${offer.image}"
                alt="${escapeHtml(offer.name)}"
                class="card-img"
                width="600"
                height="450"
                loading="lazy"
                onerror="this.outerHTML='<div class=\\'img-fallback-plate\\'>${escapeHtml(offer.name)}</div>'"
              />
              <div class="fx-overlay" aria-hidden="true">${buildProductFxHtml(offer)}</div>
            </div>

            <h3 class="card-title">${highlightMatch(offer.name, state.search)}</h3>
            ${priceBlock}
            ${noteHtml}
            <div class="card-action-area">${actionHtml}</div>
          </article>
        `;
      })
      .join("");

    // Observe cards for reveal strike-through & initial pendulum swing
    observeCards();

    // FLIP Last + Invert + Play (350ms)
    if (useFlip && firstRects.size > 0 && !prefersReducedMotion()) {
      el.offersGrid.querySelectorAll(".offer-card").forEach((card) => {
        const oldRect = firstRects.get(card.dataset.offerId);
        if (!oldRect) return;
        const newRect = card.getBoundingClientRect();
        const dx = oldRect.left - newRect.left;
        const dy = oldRect.top - newRect.top;
        if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
          card.style.transition = "none";
          card.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
          requestAnimationFrame(() => {
            card.style.transition = "transform 350ms var(--ease-out)";
            card.style.transform = "";
            setTimeout(() => {
              card.style.transition = "";
            }, 360);
          });
        }
      });
    }

    bindCardHoverEffects();
  }

  let cardObserver = null;
  function observeCards() {
    if (cardObserver) cardObserver.disconnect();
    cardObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const card = entry.target;
          card.classList.add("is-revealed");
          const tag = card.querySelector("[data-price-tag]");
          if (tag && !prefersReducedMotion()) {
            tag.classList.add("is-swinging");
          }
          cardObserver.unobserve(card);
        });
      },
      { threshold: 0.2 }
    );
    el.offersGrid.querySelectorAll(".offer-card").forEach((c) => cardObserver.observe(c));
  }

  function bindCardHoverEffects() {
    const cards = el.offersGrid.querySelectorAll(".offer-card");
    cards.forEach((card) => {
      const tag = card.querySelector("[data-price-tag]");
      if (hasFinePointer() && !prefersReducedMotion()) {
        card.addEventListener("mouseenter", () => {
          if (tag) {
            tag.classList.remove("is-swinging");
            void tag.offsetWidth;
            tag.classList.add("is-swinging");
          }
        });

        const mediaBox = card.querySelector(".card-media");
        if (mediaBox) {
          mediaBox.addEventListener("mouseenter", () => el.cursorRing.classList.add("is-add"));
          mediaBox.addEventListener("mouseleave", () => el.cursorRing.classList.remove("is-add"));
        }

        card.addEventListener("mousemove", (e) => {
          const r = card.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width;
          const py = (e.clientY - r.top) / r.height;
          const rx = ((0.5 - py) * 16).toFixed(2); // up to 8deg
          const ry = ((px - 0.5) * 16).toFixed(2);
          card.style.transform = `perspective(700px) rotateX(${rx}deg) rotateY(${ry}deg)`;
          card.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
          card.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
        });

        card.addEventListener("mouseleave", () => {
          card.style.transform = "";
          el.cursorRing.classList.remove("is-add");
        });
      } else {
        // Mobile touch triggers pendulum swing & product FX
        card.addEventListener(
          "touchstart",
          () => {
            if (prefersReducedMotion()) return;
            card.classList.add("is-active-fx");
            if (tag) {
              tag.classList.remove("is-swinging");
              void tag.offsetWidth;
              tag.classList.add("is-swinging");
            }
            setTimeout(() => card.classList.remove("is-active-fx"), 700);
          },
          { passive: true }
        );
      }
    });
  }

  // Flying thumbnail animation to cart (500ms)
  function flyToCart(sourceCard, offer) {
    if (prefersReducedMotion() || !sourceCard) return;
    const img = sourceCard.querySelector(".card-img");
    if (!img) return;
    const srcRect = img.getBoundingClientRect();
    const targetEl =
      window.innerWidth < 1024 && !el.mobileCartBar.hidden
        ? el.mobileCartBarBtn
        : el.openCartBtn;
    const dstRect = targetEl.getBoundingClientRect();

    const clone = document.createElement("img");
    clone.src = offer.image;
    clone.className = "flying-thumb";
    clone.style.left = `${srcRect.left + srcRect.width / 2 - 27}px`;
    clone.style.top = `${srcRect.top + srcRect.height / 2 - 27}px`;
    document.body.appendChild(clone);

    requestAnimationFrame(() => {
      const dx = dstRect.left + dstRect.width / 2 - (srcRect.left + srcRect.width / 2);
      const dy = dstRect.top + dstRect.height / 2 - (srcRect.top + srcRect.height / 2);
      clone.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(0.35)`;
      clone.style.opacity = "0.2";
    });

    setTimeout(() => clone.remove(), 520);
  }

  // ============================================================
  // 6. Cart Logic, Animated Counter, Receipt Drawer, Undo
  // ============================================================
  function shakeCartIcon() {
    if (prefersReducedMotion()) return;
    el.openCartBtn.classList.remove("is-shaking");
    void el.openCartBtn.offsetWidth;
    el.openCartBtn.classList.add("is-shaking");
  }

  function addOrUpdateCart(id, delta, sourceCard = null) {
    const offer = OFFERS.find((o) => o.id === id);
    if (!offer) return;
    const current = state.cart[id] || 0;
    const next = Math.min(99, current + delta);

    if (next <= 0) {
      state.lastRemovedCart = { id, qty: current, name: offer.name };
      delete state.cart[id];
      el.cartUndoText.textContent = `اتمسح: ${offer.name}`;
      el.cartUndoBar.hidden = false;
    } else {
      state.cart[id] = next;
      if (delta > 0 && current === 0) {
        flyToCart(sourceCard, offer);
        shakeCartIcon();
        if (navigator.vibrate) navigator.vibrate(15);
        const { save } = getDiscountInfo(offer);
        const msg = typeof offer.price === "number" ? `وفّرت ${save} جنيه` : "السعر هنأكده معاك";
        showToast(msg);
      }
    }

    store.set(KEYS.cart, state.cart);
    renderOffers(false);
    renderCartUI();
  }

  function animateNumber(targetEl, from, to, suffix) {
    if (prefersReducedMotion() || from === to) {
      targetEl.textContent = `${to} ${suffix}`;
      return;
    }
    const start = performance.now();
    const duration = 400;
    function tick(now) {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = Math.round(from + (to - from) * eased);
      targetEl.textContent = `${val} ${suffix}`;
      if (t < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function renderCartUI() {
    const { entries, totalItems, totalPrice, totalSavings, hasTbd } = getCartSummary();

    el.headerCartCount.textContent = String(totalItems);
    el.clearCartBtn.hidden = totalItems === 0;

    // Savings meter above offers grid
    if (totalSavings > 0) {
      el.savingsMeter.hidden = false;
      el.savingsMeterAmount.textContent = `وفّرت ${totalSavings} جنيه`;
      const fillPct = Math.min(100, Math.max(12, Math.round((totalSavings / 250) * 100)));
      el.savingsMeterFill.style.width = `${fillPct}%`;
    } else {
      el.savingsMeter.hidden = true;
    }

    // Mobile bottom bar
    if (totalItems > 0) {
      el.mobileCartBar.hidden = false;
      document.body.classList.add("has-mobile-bar");
      el.mobileBarCount.textContent = String(totalItems);
      el.mobileBarTotal.textContent = `${totalPrice} جنيه`;
      if (totalSavings > 0) {
        el.mobileBarSavings.hidden = false;
        el.mobileBarSavings.textContent = `وفّرت ${totalSavings} جنيه`;
      } else {
        el.mobileBarSavings.hidden = true;
      }
    } else {
      el.mobileCartBar.hidden = true;
      document.body.classList.remove("has-mobile-bar");
    }

    // Empty cart state
    if (totalItems === 0) {
      el.receiptBody.innerHTML = `
        <div class="receipt-empty">
          <strong>السلة فاضية</strong>
          <p>اختار من عروض هايبر الإخوة أو اكتب قائمة البيت.</p>
          <button type="button" class="btn btn-primary" id="emptyBackToOffersBtn">شوف العروض</button>
        </div>
      `;
      el.receiptSummary.hidden = true;
      state.displayedTotal = 0;
      return;
    }

    el.receiptSummary.hidden = false;
    const shouldPrint = !state.receiptPrintedOnce && !prefersReducedMotion();

    let html = "";
    entries.forEach(({ offer, qty }, idx) => {
      const note = state.itemNotes[offer.id] || "";
      const priceHtml =
        typeof offer.price === "number"
          ? `<span class="receipt-price">${offer.price * qty} جنيه</span>`
          : `<span class="receipt-price tbd">السعر هنأكده معاك</span>`;

      html += `
        <div class="receipt-row${shouldPrint ? " print-line" : ""}" style="--line-delay:${idx * 55}ms">
          <img src="${offer.image}" alt="${escapeHtml(offer.name)}" class="receipt-row-img" width="52" height="52" />
          <div>
            <div class="receipt-row-top">
              <p class="receipt-row-title">${escapeHtml(offer.name)}</p>
              <button type="button" class="line-del-btn" data-receipt-action="remove" data-id="${offer.id}" aria-label="حذف">✕</button>
            </div>
            ${note ? `<p class="receipt-row-note">النوع/النكهة: ${escapeHtml(note)}</p>` : ""}
            <div class="receipt-row-bottom">
              ${priceHtml}
              <div class="receipt-qty">
                <button type="button" data-receipt-action="inc" data-id="${offer.id}" aria-label="زيادة">+</button>
                <span>${qty}</span>
                <button type="button" data-receipt-action="dec" data-id="${offer.id}" aria-label="إنقاص">−</button>
              </div>
            </div>
          </div>
        </div>
      `;
    });

    if (state.customList.length > 0) {
      html += `<p class="receipt-section-title">طلبات البيت المكتوبة (${state.customList.length}):</p>`;
      state.customList.forEach((item, i) => {
        html += `
          <div class="receipt-custom-item">
            <span>• ${escapeHtml(item)}</span>
            <button type="button" class="line-del-btn" data-receipt-custom-del="${i}" aria-label="حذف">✕</button>
          </div>
        `;
      });
    }

    el.receiptBody.innerHTML = html;

    animateNumber(el.receiptTotalNum, state.displayedTotal, totalPrice, "جنيه");
    state.displayedTotal = totalPrice;

    if (totalSavings > 0) {
      el.savingsStamp.hidden = false;
      el.savingsStampText.textContent = `وفّرت ${totalSavings} جنيه`;
    } else {
      el.savingsStamp.hidden = true;
    }

    el.receiptTbdNote.hidden = !hasTbd;
  }

  // Focus Trap & Open/Close Cart Drawer (Section 22 & 29.9)
  function openCart() {
    state.lastFocusBeforeDrawer = document.activeElement;
    el.cartBackdrop.hidden = false;
    el.cartDrawer.hidden = false;
    document.body.style.overflow = "hidden";
    renderCartUI();
    state.receiptPrintedOnce = true;
    el.closeCartBtn.focus();
  }

  function closeCart() {
    el.cartBackdrop.hidden = true;
    el.cartDrawer.hidden = true;
    document.body.style.overflow = "";
    el.cartUndoBar.hidden = true;
    if (state.lastFocusBeforeDrawer && typeof state.lastFocusBeforeDrawer.focus === "function") {
      state.lastFocusBeforeDrawer.focus();
    } else {
      el.openCartBtn.focus();
    }
  }

  function handleDrawerKeydown(e) {
    if (el.cartDrawer.hidden) return;
    if (e.key === "Escape") {
      e.preventDefault();
      closeCart();
      return;
    }
    if (e.key === "Tab") {
      const focusables = el.cartDrawer.querySelectorAll(
        'button:not([hidden]):not(:disabled), input:not([hidden]):not(:disabled), a[href]'
      );
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  }

  // ============================================================
  // 7. WhatsApp Message Builder (Section 13 & 28)
  // ============================================================
  function buildOrderMessage(name, address, notes) {
    const { entries, totalPrice, totalSavings, hasTbd } = getCartSummary();
    const lines = [
      `السلام عليكم، طلب جديد من ${CONFIG.name || "هايبر الإخوة"}:`,
      "",
    ];

    if (entries.length > 0) {
      lines.push("العروض المطلوبة:");
      entries.forEach(({ offer, qty }, idx) => {
        const note = state.itemNotes[offer.id] ? ` (${state.itemNotes[offer.id]})` : "";
        if (typeof offer.price === "number") {
          lines.push(`${idx + 1}. ${offer.name}${note} × ${qty} = ${offer.price * qty} جنيه`);
        } else {
          lines.push(`${idx + 1}. ${offer.name}${note} × ${qty} (السعر يُحدد عند التأكيد)`);
        }
      });
      lines.push("");
    }

    if (state.customList.length > 0) {
      lines.push("طلبات البيت المكتوبة:");
      state.customList.forEach((item, idx) => {
        lines.push(`${idx + 1}. ${item}`);
      });
      lines.push("");
    }

    if (entries.length > 0) {
      lines.push(`الإجمالي التقديري: ${totalPrice} جنيه${hasTbd ? " (لا يشمل الأصناف التي يُحدد سعرها عند التأكيد)" : ""}`);
      if (totalSavings > 0) {
        lines.push(`إجمالي التوفير: ${totalSavings} جنيه`);
      }
      lines.push("رسوم التوصيل تُحدد عند تأكيد الطلب.");
      lines.push("");
    }

    lines.push(`الاسم: ${name}`);
    lines.push(`العنوان: ${address}`);
    if (notes) {
      lines.push(`ملاحظات: ${notes}`);
    }
    return lines.join("\n");
  }

  // ============================================================
  // 8. Build Your Home List (Section 12)
  // ============================================================
  function renderCustomList() {
    el.customListSummary.textContent = `${state.customList.length} صنف مكتوب في الورقة`;
    el.clearListBtn.hidden = state.customList.length === 0;
    const hasLastOrder = Boolean(store.get(KEYS.lastOrder, null));
    el.repeatLastOrderBtn.hidden = !hasLastOrder;

    if (state.customList.length === 0) {
      el.customListUl.innerHTML = `<li class="ruled-line-empty">الورقة فاضية.. اكتب أول صنف أو اضغط على الأزرار السريعة فوق.</li>`;
      return;
    }

    el.customListUl.innerHTML = state.customList
      .map(
        (item, idx) => `
        <li class="ruled-line-item" data-list-idx="${idx}">
          <span>${idx + 1}. ${escapeHtml(item)}</span>
          <button type="button" class="line-del-btn" data-del-list="${idx}" aria-label="حذف ${escapeHtml(item)}">✕</button>
        </li>`
      )
      .join("");
  }

  function addCustomListItems(rawText) {
    const lines = String(rawText || "")
      .split(/\r?\n|،|,/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (!lines.length) return;
    lines.forEach((line) => state.customList.push(line));
    store.set(KEYS.customList, state.customList);
    renderCustomList();
    renderCartUI();
    showToast(lines.length > 1 ? `تمت إضافة ${lines.length} أصناف للورقة` : `تمت إضافة «${lines[0]}»`);
  }

  function initHomeList() {
    renderCustomList();

    el.listInputForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = el.listItemInput.value.trim();
      if (!val) return;
      addCustomListItems(val);
      el.listItemInput.value = "";
      el.offerMatchBanner.hidden = true;
    });

    // Paste multi-line list -> auto-split
    el.listItemInput.addEventListener("paste", (e) => {
      const pasted = (e.clipboardData || window.clipboardData).getData("text");
      if (pasted && /\r?\n/.test(pasted)) {
        e.preventDefault();
        addCustomListItems(pasted);
        el.listItemInput.value = "";
      }
    });

    // Suggest matching offer while typing
    el.listItemInput.addEventListener("input", () => {
      const q = normalizeArabic(el.listItemInput.value);
      if (q.length < 2) {
        el.offerMatchBanner.hidden = true;
        return;
      }
      const match = OFFERS.find((o) =>
        normalizeArabic(`${o.name} ${(o.keywords || []).join(" ")}`).includes(q)
      );
      if (match) {
        const priceTxt = typeof match.price === "number" ? `بـ ${match.price} جنيه` : "السعر هنأكده معاك";
        el.offerMatchBanner.innerHTML = `
          <span>موجود عليه عرض: ${escapeHtml(match.name)} (${priceTxt})</span>
          <button type="button" class="btn btn-primary" data-suggest-add="${match.id}">أضف العرض للسلة</button>
        `;
        el.offerMatchBanner.hidden = false;
      } else {
        el.offerMatchBanner.hidden = true;
      }
    });

    el.offerMatchBanner.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-suggest-add]");
      if (!btn) return;
      addOrUpdateCart(btn.dataset.suggestAdd, 1);
      el.listItemInput.value = "";
      el.offerMatchBanner.hidden = true;
    });

    // Quick essential buttons
    document.querySelectorAll("[data-quick-item]").forEach((btn) => {
      btn.addEventListener("click", () => addCustomListItems(btn.dataset.quickItem));
    });

    // Delete single line with Undo
    el.customListUl.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-del-list]");
      if (!btn) return;
      const idx = Number(btn.dataset.delList);
      const [removed] = state.customList.splice(idx, 1);
      state.lastRemovedList = { type: "single", item: removed, idx };
      store.set(KEYS.customList, state.customList);
      el.listUndoText.textContent = `اتمسح: ${removed}`;
      el.listUndoBar.hidden = false;
      renderCustomList();
      renderCartUI();
    });

    // Clear whole list with Undo
    el.clearListBtn.addEventListener("click", () => {
      state.lastRemovedList = { type: "all", items: [...state.customList] };
      state.customList = [];
      store.set(KEYS.customList, state.customList);
      el.listUndoText.textContent = "اتمسحت القائمة كلها";
      el.listUndoBar.hidden = false;
      renderCustomList();
      renderCartUI();
    });

    el.listUndoBtn.addEventListener("click", () => {
      if (!state.lastRemovedList) return;
      if (state.lastRemovedList.type === "all") {
        state.customList = state.lastRemovedList.items;
      } else {
        state.customList.splice(state.lastRemovedList.idx, 0, state.lastRemovedList.item);
      }
      state.lastRemovedList = null;
      el.listUndoBar.hidden = true;
      store.set(KEYS.customList, state.customList);
      renderCustomList();
      renderCartUI();
    });

    // Repeat last order with current prices from OFFERS (Section 12 & 29.8)
    el.repeatLastOrderBtn.addEventListener("click", () => {
      const last = store.get(KEYS.lastOrder, null);
      if (!last) return;
      if (last.cart && typeof last.cart === "object") {
        Object.entries(last.cart).forEach(([id, qty]) => {
          if (OFFERS.find((o) => o.id === id)) {
            state.cart[id] = Math.min(99, parseInt(qty, 10) || 1);
          }
        });
        store.set(KEYS.cart, state.cart);
      }
      if (Array.isArray(last.customList)) {
        state.customList = [...last.customList];
        store.set(KEYS.customList, state.customList);
      }
      renderOffers(false);
      renderCustomList();
      renderCartUI();
      showToast("تم تكرار طلبك السابق بأسعار اليوم");
      openCart();
    });

    el.openCartFromListBtn.addEventListener("click", openCart);
  }

  // ============================================================
  // 9. Fun Tools (Best Deal + Budget Suggester)
  // ============================================================
  function initFunTools() {
    el.bestDealBtn.addEventListener("click", () => {
      let best = null;
      let maxSave = -1;
      OFFERS.forEach((o) => {
        const { save } = getDiscountInfo(o);
        if (save > maxSave) {
          maxSave = save;
          best = o;
        }
      });
      if (!best) return;
      jumpToOffer(best.id);
      const card = el.offersGrid.querySelector(`[data-offer-id="${best.id}"]`);
      if (card && !prefersReducedMotion()) {
        card.classList.remove("is-flipped");
        void card.offsetWidth;
        card.classList.add("is-flipped");
      }
      showToast(`أكبر توفير: ${best.name} (وفّر ${maxSave} جنيه)`);
    });

    el.toggleBudgetBtn.addEventListener("click", () => {
      const open = el.budgetPanel.hidden;
      el.budgetPanel.hidden = !open;
      el.toggleBudgetBtn.setAttribute("aria-expanded", String(open));
      if (open) el.budgetInput.focus();
    });

    el.budgetForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const budget = parseInt(el.budgetInput.value, 10);
      if (!budget || budget < 10) {
        el.budgetResult.hidden = false;
        el.budgetResult.innerHTML = `<p>اكتب مبلغ 10 جنيه أو أكتر علشان نقترحلك عروض.</p>`;
        return;
      }

      // Greedy real offer combination sorted by highest savings first
      const priced = OFFERS.filter((o) => typeof o.price === "number").sort(
        (a, b) => getDiscountInfo(b).save - getDiscountInfo(a).save
      );

      let remaining = budget;
      const picks = [];
      priced.forEach((o) => {
        if (o.price <= remaining) {
          picks.push(o);
          remaining -= o.price;
        }
      });

      el.budgetResult.hidden = false;
      if (!picks.length) {
        el.budgetResult.innerHTML = `<p>أقل عرض حالياً بـ 10 جنيه.</p>`;
        return;
      }

      const sum = picks.reduce((acc, o) => acc + o.price, 0);
      const saveSum = picks.reduce((acc, o) => acc + getDiscountInfo(o).save, 0);

      el.budgetResult.innerHTML = `
        <p><strong>اقتراح بـ ${sum} جنيه (وفّرت ${saveSum} جنيه):</strong></p>
        <div class="budget-picks">
          ${picks.map((o) => `<span class="budget-pick-chip">${escapeHtml(o.name)} — ${o.price} جنيه</span>`).join("")}
        </div>
        <button type="button" class="btn btn-primary" id="addBudgetPicksBtn">أضفهم كلهم للسلة</button>
      `;

      document.getElementById("addBudgetPicksBtn").addEventListener("click", () => {
        picks.forEach((o) => {
          state.cart[o.id] = Math.min(99, (state.cart[o.id] || 0) + 1);
        });
        store.set(KEYS.cart, state.cart);
        renderOffers(false);
        renderCartUI();
        showToast(`تمت إضافة ${picks.length} عروض لسلتك`);
      });
    });
  }

  // ============================================================
  // 10. Delivery Motorcycle Journey, Neon 24h, Day/Night, Magnetic Buttons, Custom Cursor
  // ============================================================
  function initJourneyAndContactEffects() {
    // Day/night sky based on visitor device hour (Section 15)
    const hour = new Date().getHours();
    el.contactSection.classList.add(hour >= 6 && hour < 18 ? "is-day" : "is-night");

    // Neon 24h flicker on reveal
    const neonObserver = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          if (!prefersReducedMotion()) {
            el.neonSign.classList.add("is-flickering");
          }
          neonObserver.disconnect();
        }
      },
      { threshold: 0.4 }
    );
    neonObserver.observe(el.neonSign);

    // Motorcycle scroll progress
    const steps = Array.from(el.deliveryJourney.querySelectorAll(".journey-step"));
    function updateMoto() {
      const rect = el.deliveryJourney.getBoundingClientRect();
      const vh = window.innerHeight;
      let progress = prefersReducedMotion()
        ? 1
        : Math.max(0, Math.min(1, (vh * 0.72 - rect.top) / Math.max(1, rect.height)));

      const isDesktop = window.innerWidth >= 1024;
      if (isDesktop) {
        el.roadFill.style.width = `${progress * 100}%`;
        el.roadFill.style.height = "8px";
        el.motoRider.style.right = `${progress * 92}%`;
        el.motoRider.style.top = "50%";
      } else {
        el.roadFill.style.height = `${progress * 100}%`;
        el.roadFill.style.width = "6px";
        el.motoRider.style.top = `${progress * 88}%`;
        el.motoRider.style.right = "50%";
      }

      steps.forEach((step, idx) => {
        step.classList.toggle("is-lit", progress >= idx * 0.34);
      });
      el.houseGoal.classList.toggle("is-lit", progress >= 0.88);
    }

    window.addEventListener("scroll", updateMoto, { passive: true });
    window.addEventListener("resize", updateMoto);
    updateMoto();

    // Copy address & Share offers
    el.copyAddressBtn.addEventListener("click", () => {
      copyText(CONFIG.address || "حمد ياسين، الطوابق، فيصل، دائري مدينة النور، الهرم، الجيزة", "العنوان اتنسخ");
    });

    el.shareOffersBtn.addEventListener("click", () => {
      const shareData = {
        title: "عروض هايبر الإخوة — بيع بأسعار الجملة",
        text: "شوف عروض هايبر الإخوة في فيصل والهرم (مفتوح 24 ساعة وتوصيل للبيت):",
        url: window.location.href,
      };
      if (navigator.share) {
        navigator.share(shareData).catch(() => {});
      } else {
        copyText(window.location.href, "الرابط اتنسخ");
      }
    });

    // Magnetic buttons (desktop fine pointer only, up to 10px)
    if (hasFinePointer() && !prefersReducedMotion()) {
      document.querySelectorAll(".magnetic-btn").forEach((btn) => {
        btn.addEventListener("mousemove", (e) => {
          const r = btn.getBoundingClientRect();
          const dx = Math.max(-10, Math.min(10, ((e.clientX - r.left) / r.width - 0.5) * 20));
          const dy = Math.max(-10, Math.min(10, ((e.clientY - r.top) / r.height - 0.5) * 20));
          btn.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
        });
        btn.addEventListener("mouseleave", () => {
          btn.style.transform = "";
        });
      });

      // Desktop trailing cursor ring (keeps native cursor visible, subtle & never blocks controls)
      let cx = -100, cy = -100, tx = -100, ty = -100;
      document.addEventListener("mousemove", (e) => {
        tx = e.clientX;
        ty = e.clientY;
        el.cursorRing.classList.add("is-visible");
        const hideOver = e.target.closest("input, textarea, [contenteditable], button, a, .cart-drawer");
        el.cursorRing.classList.toggle("is-hidden", Boolean(hideOver));
      });
      document.addEventListener("mousedown", () => el.cursorRing.classList.add("is-pressed"));
      document.addEventListener("mouseup", () => el.cursorRing.classList.remove("is-pressed"));
      document.addEventListener("mouseleave", () => el.cursorRing.classList.remove("is-visible"));

      function tickCursor() {
        cx += (tx - cx) * 0.24;
        cy += (ty - cy) * 0.24;
        el.cursorRing.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
        requestAnimationFrame(tickCursor);
      }
      requestAnimationFrame(tickCursor);
    }
  }

  // ============================================================
  // 11. Main Event Bindings
  // ============================================================
  function bindEvents() {
    // Categories click
    el.categoriesTrack.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-cat]");
      if (!btn) return;
      state.category = btn.dataset.cat;
      renderCategories();
      renderOffers(true);
    });

    window.addEventListener("resize", () => requestAnimationFrame(positionCatSlider));

    // Search
    el.searchInput.addEventListener("input", () => {
      state.search = el.searchInput.value;
      el.clearSearchBtn.hidden = !state.search.trim();
      renderOffers(true);
    });

    el.clearSearchBtn.addEventListener("click", () => {
      state.search = "";
      el.searchInput.value = "";
      el.clearSearchBtn.hidden = true;
      renderOffers(true);
      el.searchInput.focus();
    });

    el.resetSearchBtn.addEventListener("click", () => {
      state.search = "";
      state.category = "الكل";
      el.searchInput.value = "";
      el.clearSearchBtn.hidden = true;
      renderCategories();
      renderOffers(true);
    });

    el.addMissingToListBtn.addEventListener("click", () => {
      const q = state.search.trim();
      if (q) {
        addCustomListItems(q);
        state.search = "";
        el.searchInput.value = "";
        el.clearSearchBtn.hidden = true;
        renderOffers(false);
        document.getElementById("home-list").scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
      }
    });

    el.retryLoadBtn.addEventListener("click", () => window.location.reload());

    // Offers grid interactions (add/inc/dec, flavor note, image zoom)
    el.offersGrid.addEventListener("click", (e) => {
      const actionBtn = e.target.closest("[data-card-action]");
      if (actionBtn) {
        const card = actionBtn.closest(".offer-card");
        const { cardAction, id } = actionBtn.dataset;
        if (cardAction === "add" || cardAction === "inc") addOrUpdateCart(id, 1, card);
        if (cardAction === "dec") addOrUpdateCart(id, -1, card);
        return;
      }

      const zoomBox = e.target.closest("[data-zoom-id]");
      if (zoomBox) {
        const offer = OFFERS.find((o) => o.id === zoomBox.dataset.zoomId);
        if (offer) openLightbox(offer);
      }
    });

    el.offersGrid.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        const zoomBox = e.target.closest("[data-zoom-id]");
        if (zoomBox) {
          e.preventDefault();
          const offer = OFFERS.find((o) => o.id === zoomBox.dataset.zoomId);
          if (offer) openLightbox(offer);
        }
      }
    });

    el.offersGrid.addEventListener("input", (e) => {
      const noteInput = e.target.closest("[data-note-for]");
      if (!noteInput) return;
      state.itemNotes[noteInput.dataset.noteFor] = noteInput.value.trim();
      store.set(KEYS.notes, state.itemNotes);
    });

    // Cart drawer buttons
    el.openCartBtn.addEventListener("click", openCart);
    el.mobileCartBarBtn.addEventListener("click", openCart);
    el.closeCartBtn.addEventListener("click", closeCart);
    el.cartBackdrop.addEventListener("click", closeCart);
    document.addEventListener("keydown", handleDrawerKeydown);

    el.clearCartBtn.addEventListener("click", () => {
      state.cart = {};
      state.customList = [];
      store.set(KEYS.cart, state.cart);
      store.set(KEYS.customList, state.customList);
      renderOffers(false);
      renderCustomList();
      renderCartUI();
      showToast("تم تفريغ السلة");
    });

    el.cartUndoBtn.addEventListener("click", () => {
      if (!state.lastRemovedCart) return;
      state.cart[state.lastRemovedCart.id] = state.lastRemovedCart.qty;
      state.lastRemovedCart = null;
      el.cartUndoBar.hidden = true;
      store.set(KEYS.cart, state.cart);
      renderOffers(false);
      renderCartUI();
    });

    el.receiptBody.addEventListener("click", (e) => {
      if (e.target.id === "emptyBackToOffersBtn") {
        closeCart();
        document.getElementById("offers-section").scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
        return;
      }
      const btn = e.target.closest("[data-receipt-action]");
      if (btn) {
        const { receiptAction, id } = btn.dataset;
        if (receiptAction === "inc") addOrUpdateCart(id, 1);
        if (receiptAction === "dec") addOrUpdateCart(id, -1);
        if (receiptAction === "remove") addOrUpdateCart(id, -(state.cart[id] || 1));
        return;
      }
      const customDel = e.target.closest("[data-receipt-custom-del]");
      if (customDel) {
        state.customList.splice(Number(customDel.dataset.receiptCustomDel), 1);
        store.set(KEYS.customList, state.customList);
        renderCustomList();
        renderCartUI();
      }
    });

    // Hydrate optional saved customer info
    const savedCustomer = store.get(KEYS.customer, null);
    if (savedCustomer) {
      el.customerName.value = savedCustomer.name || "";
      el.customerAddress.value = savedCustomer.address || "";
      el.saveCustomerInfo.checked = true;
    }

    function validateCheckout() {
      const name = el.customerName.value.trim();
      const address = el.customerAddress.value.trim();
      let ok = true;

      if (!name) {
        el.nameError.hidden = false;
        el.customerName.classList.add("has-error");
        ok = false;
      } else {
        el.nameError.hidden = true;
        el.customerName.classList.remove("has-error");
      }

      if (!address) {
        el.addressError.hidden = false;
        el.customerAddress.classList.add("has-error");
        ok = false;
      } else {
        el.addressError.hidden = true;
        el.customerAddress.classList.remove("has-error");
      }

      if (!ok) {
        if (!name) el.customerName.focus();
        else el.customerAddress.focus();
      }
      return ok ? { name, address, notes: el.customerNotes.value.trim() } : null;
    }

    el.checkoutForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = validateCheckout();
      if (!data) return;

      if (el.saveCustomerInfo.checked) {
        store.set(KEYS.customer, { name: data.name, address: data.address });
      } else {
        store.remove(KEYS.customer);
      }

      // Save order snapshot for "كرر طلبي اللي فات" (do NOT empty cart!)
      store.set(KEYS.lastOrder, { cart: { ...state.cart }, customList: [...state.customList] });
      renderCustomList();

      const msg = buildOrderMessage(data.name, data.address, data.notes);
      const url = `https://wa.me/${CONFIG.whatsappNumber || "201116005207"}?text=${encodeURIComponent(msg)}`;
      window.open(url, "_blank", "noopener,noreferrer");
    });

    el.copyOrderBtn.addEventListener("click", () => {
      const name = el.customerName.value.trim() || "(غير مكتوب)";
      const address = el.customerAddress.value.trim() || "(غير مكتوب)";
      const msg = buildOrderMessage(name, address, el.customerNotes.value.trim());
      copyText(msg, "تم نسخ نص الطلب");
    });

    // Lightbox
    function openLightbox(offer) {
      el.lightboxImg.src = offer.image;
      el.lightboxImg.alt = offer.name;
      el.lightboxCaption.textContent = offer.name;
      el.imageLightbox.hidden = false;
      el.closeLightboxBtn.focus();
    }

    function closeLightbox() {
      el.imageLightbox.hidden = true;
    }

    el.closeLightboxBtn.addEventListener("click", closeLightbox);
    el.imageLightbox.addEventListener("click", (e) => {
      if (e.target === el.imageLightbox) closeLightbox();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !el.imageLightbox.hidden) closeLightbox();
    });
  }

  // ============================================================
  // Init
  // ============================================================
  function init() {
    initHeaderEffects();
    initHeroStage();
    renderTicker();
    renderCategories();
    renderOffers(false);
    renderCartUI();
    initHomeList();
    initFunTools();
    initJourneyAndContactEffects();
    bindEvents();
  }

  init();
})();
