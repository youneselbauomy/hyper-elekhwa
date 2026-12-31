/**
 * هايبر الإخوة - منطق الموقع، الفلترة، البحث، سلة الطلبات، وإرسال الطلب على واتساب
 */
(function () {
  "use strict";

  const CONFIG = window.STORE_CONFIG;
  const CATEGORIES = window.CATEGORIES || [];
  const OFFERS = window.OFFERS_DATA || [];

  const STORAGE_KEY = "hyper_elekhwa_cart_v1";

  const state = {
    category: "all",
    search: "",
    cart: loadCart(),
  };

  // DOM References
  const el = {
    categoryPills: document.getElementById("categoryPills"),
    offersGrid: document.getElementById("offersGrid"),
    resultsCount: document.getElementById("resultsCount"),
    emptyState: document.getElementById("emptyState"),
    searchInput: document.getElementById("searchInput"),
    clearSearchBtn: document.getElementById("clearSearchBtn"),
    resetFiltersBtn: document.getElementById("resetFiltersBtn"),
    disclaimerText: document.getElementById("disclaimerText"),
    deliveryNoteText: document.getElementById("deliveryNoteText"),

    headerCartCount: document.getElementById("headerCartCount"),
    mobileCartBar: document.getElementById("mobileCartBar"),
    mobileCartBarBtn: document.getElementById("mobileCartBarBtn"),
    mobileCartCount: document.getElementById("mobileCartCount"),
    mobileCartTotal: document.getElementById("mobileCartTotal"),

    openCartBtn: document.getElementById("openCartBtn"),
    heroOrderNowBtn: document.getElementById("heroOrderNowBtn"),
    closeCartBtn: document.getElementById("closeCartBtn"),
    clearCartBtn: document.getElementById("clearCartBtn"),
    cartBackdrop: document.getElementById("cartBackdrop"),
    cartDrawer: document.getElementById("cartDrawer"),
    cartHeaderSub: document.getElementById("cartHeaderSub"),
    cartBody: document.getElementById("cartBody"),
    cartFooter: document.getElementById("cartFooter"),
    cartTotalAmount: document.getElementById("cartTotalAmount"),
    cartTbdNote: document.getElementById("cartTbdNote"),

    checkoutForm: document.getElementById("checkoutForm"),
    customerName: document.getElementById("customerName"),
    customerAddress: document.getElementById("customerAddress"),
    customerNotes: document.getElementById("customerNotes"),
    formError: document.getElementById("formError"),

    menuToggleBtn: document.getElementById("menuToggleBtn"),
    mobileNav: document.getElementById("mobileNav"),
    toast: document.getElementById("toast"),
  };

  let toastTimer = null;

  // Helpers
  function loadCart() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  }

  function saveCart() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.cart));
    } catch {
      // Ignore storage quota errors
    }
  }

  function normalizeArabic(text) {
    return String(text || "")
      .trim()
      .toLowerCase()
      .replace(/[أإآ]/g, "ا")
      .replace(/ة/g, "ه")
      .replace(/ى/g, "ي")
      .replace(/[\u064B-\u0652]/g, "");
  }

  function getCategoryLabel(catId) {
    const found = CATEGORIES.find((c) => c.id === catId);
    return found ? found.label : "";
  }

  function calcDiscountPercent(offer) {
    if (typeof offer.price === "number" && typeof offer.oldPrice === "number" && offer.oldPrice > offer.price) {
      return Math.round(((offer.oldPrice - offer.price) / offer.oldPrice) * 100);
    }
    return null;
  }

  function getCartEntries() {
    return Object.entries(state.cart)
      .map(([id, qty]) => {
        const offer = OFFERS.find((o) => o.id === id);
        if (!offer || qty <= 0) return null;
        return { offer, qty };
      })
      .filter(Boolean);
  }

  function getCartSummary() {
    const entries = getCartEntries();
    let totalItems = 0;
    let totalPrice = 0;
    let hasTbd = false;

    entries.forEach(({ offer, qty }) => {
      totalItems += qty;
      if (typeof offer.price === "number") {
        totalPrice += offer.price * qty;
      } else {
        hasTbd = true;
      }
    });

    return { entries, totalItems, totalPrice, hasTbd };
  }

  function showToast(message) {
    el.toast.textContent = message;
    el.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.toast.hidden = true;
    }, 2000);
  }

  // Rendering: Categories
  function renderCategories() {
    el.categoryPills.innerHTML = CATEGORIES.map((cat) => {
      const isActive = state.category === cat.id;
      return `<button
        type="button"
        class="cat-pill${isActive ? " active" : ""}"
        data-category="${cat.id}"
        role="tab"
        aria-selected="${isActive}"
      >${cat.label}</button>`;
    }).join("");
  }

  // Rendering: Offers Grid
  function getFilteredOffers() {
    const q = normalizeArabic(state.search);
    return OFFERS.filter((offer) => {
      const matchCat = state.category === "all" || offer.category === state.category;
      if (!matchCat) return false;
      if (!q) return true;
      const haystack = normalizeArabic(
        `${offer.name} ${offer.subtitle || ""} ${getCategoryLabel(offer.category)}`
      );
      return haystack.includes(q);
    });
  }

  function renderOffers() {
    const filtered = getFilteredOffers();

    el.resultsCount.textContent = `عرض ${filtered.length} من أصل ${OFFERS.length} عروض`;

    if (filtered.length === 0) {
      el.offersGrid.innerHTML = "";
      el.emptyState.hidden = false;
      return;
    }

    el.emptyState.hidden = true;

    el.offersGrid.innerHTML = filtered
      .map((offer) => {
        const discount = calcDiscountPercent(offer);
        const qty = state.cart[offer.id] || 0;
        const catLabel = getCategoryLabel(offer.category);

        let badgeHtml = "";
        if (discount) {
          badgeHtml = `<span class="discount-badge">خصم ${discount}%</span>`;
        } else if (offer.badge) {
          badgeHtml = `<span class="discount-badge badge-gift">${offer.badge}</span>`;
        }

        let priceHtml = "";
        if (typeof offer.price === "number") {
          priceHtml = `
            <span class="price-now">${offer.price} <span class="price-currency">${CONFIG.currency}</span></span>
            ${
              typeof offer.oldPrice === "number"
                ? `<span class="price-old">بدلاً من ${offer.oldPrice} ${CONFIG.currency}</span>`
                : ""
            }
          `;
        } else {
          priceHtml = `<span class="price-tbd">${offer.priceLabel || "السعر يُحدد لاحقاً"}</span>`;
        }

        const actionHtml =
          qty > 0
            ? `<div class="qty-stepper" aria-label="تعديل الكمية">
                <button type="button" class="qty-btn" data-action="inc" data-id="${offer.id}" aria-label="زيادة الكمية">+</button>
                <span class="qty-val">${qty}</span>
                <button type="button" class="qty-btn" data-action="dec" data-id="${offer.id}" aria-label="إنقاص الكمية">−</button>
              </div>`
            : `<button type="button" class="btn-add-cart" data-action="add" data-id="${offer.id}">
                + أضف للسلة
              </button>`;

        return `
          <article class="offer-card">
            <div class="offer-media">
              <img src="${offer.image}" alt="${offer.name}" loading="lazy" width="600" height="450" />
              ${badgeHtml}
            </div>
            <div class="offer-body">
              <span class="offer-cat">${catLabel}</span>
              <h3 class="offer-title">${offer.name}</h3>
              ${offer.subtitle ? `<p class="offer-sub">${offer.subtitle}</p>` : ""}
              <div class="offer-pricing">${priceHtml}</div>
              <div class="offer-action">${actionHtml}</div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  // Rendering: Cart UI
  function renderCart() {
    const { entries, totalItems, totalPrice, hasTbd } = getCartSummary();

    el.headerCartCount.textContent = String(totalItems);
    el.cartHeaderSub.textContent = totalItems === 1 ? "منتج واحد" : `${totalItems} منتجات`;
    el.clearCartBtn.hidden = totalItems === 0;

    // Mobile bottom cart bar
    if (totalItems > 0) {
      el.mobileCartBar.hidden = false;
      document.body.classList.add("has-cart-bar");
      el.mobileCartCount.textContent = String(totalItems);
      el.mobileCartTotal.textContent = hasTbd
        ? `${totalPrice} ${CONFIG.currency} + عرض يُحدد سعره`
        : `${totalPrice} ${CONFIG.currency}`;
    } else {
      el.mobileCartBar.hidden = true;
      document.body.classList.remove("has-cart-bar");
    }

    if (entries.length === 0) {
      el.cartBody.innerHTML = `
        <div class="cart-empty">
          <strong>سلة الطلبات فارغة حالياً</strong>
          <p>أضف المنتجات التي تريدها من قسم العروض، ثم أرسل طلبك مباشرة على واتساب.</p>
        </div>
      `;
      el.cartFooter.hidden = true;
      return;
    }

    el.cartFooter.hidden = false;
    el.cartTotalAmount.textContent = `${totalPrice} ${CONFIG.currency}`;
    el.cartTbdNote.hidden = !hasTbd;

    el.cartBody.innerHTML = entries
      .map(({ offer, qty }) => {
        const linePrice =
          typeof offer.price === "number"
            ? `<span class="cart-item-price">${offer.price * qty} ${CONFIG.currency}</span>`
            : `<span class="cart-item-price tbd">${offer.priceLabel || "السعر يُحدد لاحقاً"}</span>`;

        return `
          <div class="cart-item">
            <img src="${offer.image}" alt="${offer.name}" class="cart-item-img" width="64" height="64" />
            <div>
              <div class="cart-item-top">
                <h3 class="cart-item-title">${offer.name}</h3>
                <button type="button" class="cart-remove-btn" data-cart-action="remove" data-id="${offer.id}" aria-label="حذف المنتج">حذف</button>
              </div>
              <div class="cart-item-bottom">
                ${linePrice}
                <div class="cart-qty">
                  <button type="button" data-cart-action="inc" data-id="${offer.id}" aria-label="زيادة">+</button>
                  <span>${qty}</span>
                  <button type="button" data-cart-action="dec" data-id="${offer.id}" aria-label="إنقاص">−</button>
                </div>
              </div>
            </div>
          </div>
        `;
      })
      .join("");
  }

  // Cart Actions
  function updateCartItem(id, delta) {
    const current = state.cart[id] || 0;
    const next = current + delta;
    if (next <= 0) {
      delete state.cart[id];
    } else {
      state.cart[id] = next;
    }
    saveCart();
    renderOffers();
    renderCart();
  }

  function removeCartItem(id) {
    delete state.cart[id];
    saveCart();
    renderOffers();
    renderCart();
  }

  function clearCart() {
    state.cart = {};
    saveCart();
    renderOffers();
    renderCart();
  }

  // Drawer Open / Close
  function openCart() {
    el.cartBackdrop.hidden = false;
    el.cartDrawer.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeCart() {
    el.cartBackdrop.hidden = true;
    el.cartDrawer.hidden = true;
    document.body.style.overflow = "";
  }

  // WhatsApp Message Builder
  function buildWhatsAppOrderUrl(name, address, notes) {
    const { entries, totalPrice, hasTbd } = getCartSummary();

    const lines = [
      `السلام عليكم، أريد طلب التالي من ${CONFIG.name}:`,
      "",
      "المنتجات المطلوبة:",
    ];

    entries.forEach(({ offer, qty }, idx) => {
      if (typeof offer.price === "number") {
        lines.push(`${idx + 1}. ${offer.name} × ${qty} = ${offer.price * qty} ${CONFIG.currency}`);
      } else {
        lines.push(`${idx + 1}. ${offer.name} × ${qty} (${offer.priceLabel || "السعر يُحدد لاحقاً"})`);
      }
    });

    lines.push("");
    if (hasTbd) {
      lines.push(`الإجمالي التقديري (بدون المنتجات التي يُحدد سعرها لاحقاً): ${totalPrice} ${CONFIG.currency}`);
    } else {
      lines.push(`الإجمالي: ${totalPrice} ${CONFIG.currency}`);
    }

    lines.push("");
    lines.push(`الاسم: ${name}`);
    lines.push(`العنوان: ${address}`);
    if (notes) {
      lines.push(`ملاحظات: ${notes}`);
    }

    const text = encodeURIComponent(lines.join("\n"));
    return `https://wa.me/${CONFIG.whatsappNumber}?text=${text}`;
  }

  // Event Listeners
  function bindEvents() {
    // Category filter
    el.categoryPills.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-category]");
      if (!btn) return;
      state.category = btn.dataset.category;
      renderCategories();
      renderOffers();
    });

    // Search
    el.searchInput.addEventListener("input", () => {
      state.search = el.searchInput.value;
      el.clearSearchBtn.hidden = !state.search.trim();
      renderOffers();
    });

    el.clearSearchBtn.addEventListener("click", () => {
      state.search = "";
      el.searchInput.value = "";
      el.clearSearchBtn.hidden = true;
      renderOffers();
      el.searchInput.focus();
    });

    el.resetFiltersBtn.addEventListener("click", () => {
      state.category = "all";
      state.search = "";
      el.searchInput.value = "";
      el.clearSearchBtn.hidden = true;
      renderCategories();
      renderOffers();
    });

    // Offers grid add/inc/dec
    el.offersGrid.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-action]");
      if (!btn) return;
      const { action, id } = btn.dataset;
      if (action === "add") {
        updateCartItem(id, 1);
        showToast("تمت الإضافة إلى سلة الطلبات");
      } else if (action === "inc") {
        updateCartItem(id, 1);
      } else if (action === "dec") {
        updateCartItem(id, -1);
      }
    });

    // Cart drawer item controls
    el.cartBody.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-cart-action]");
      if (!btn) return;
      const { cartAction, id } = btn.dataset;
      if (cartAction === "inc") updateCartItem(id, 1);
      if (cartAction === "dec") updateCartItem(id, -1);
      if (cartAction === "remove") removeCartItem(id);
    });

    // Open / close cart
    el.openCartBtn.addEventListener("click", openCart);
    el.mobileCartBarBtn.addEventListener("click", openCart);
    el.closeCartBtn.addEventListener("click", closeCart);
    el.cartBackdrop.addEventListener("click", closeCart);
    el.clearCartBtn.addEventListener("click", clearCart);

    // Hero "اطلب الآن": opens cart if items exist, else scrolls to offers
    el.heroOrderNowBtn.addEventListener("click", () => {
      const { totalItems } = getCartSummary();
      if (totalItems > 0) {
        openCart();
      } else {
        document.getElementById("offers").scrollIntoView({ behavior: "smooth" });
      }
    });

    // Checkout form submit
    el.checkoutForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = el.customerName.value.trim();
      const address = el.customerAddress.value.trim();
      const notes = el.customerNotes.value.trim();

      if (!name || !address) {
        el.formError.textContent = "يرجى إدخال الاسم والعنوان بالتفصيل قبل إرسال الطلب.";
        el.formError.hidden = false;
        if (!name) el.customerName.focus();
        else el.customerAddress.focus();
        return;
      }

      el.formError.hidden = true;
      const url = buildWhatsAppOrderUrl(name, address, notes);
      window.open(url, "_blank", "noopener,noreferrer");
    });

    // Mobile nav toggle
    el.menuToggleBtn.addEventListener("click", () => {
      const isHidden = el.mobileNav.hidden;
      el.mobileNav.hidden = !isHidden;
      el.menuToggleBtn.setAttribute("aria-expanded", String(isHidden));
    });

    el.mobileNav.addEventListener("click", (e) => {
      if (e.target.tagName === "A") {
        el.mobileNav.hidden = true;
        el.menuToggleBtn.setAttribute("aria-expanded", "false");
      }
    });

    // Escape closes cart
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !el.cartDrawer.hidden) {
        closeCart();
      }
    });
  }

  // Init
  function init() {
    if (CONFIG.disclaimer && el.disclaimerText) {
      el.disclaimerText.textContent = CONFIG.disclaimer;
    }
    if (CONFIG.deliveryFeeNote && el.deliveryNoteText) {
      el.deliveryNoteText.textContent = CONFIG.deliveryFeeNote;
    }
    renderCategories();
    renderOffers();
    renderCart();
    bindEvents();
  }

  init();
})();
