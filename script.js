const PROXY_URL = "https://destated-proxy.destated-shop.workers.dev";

let cart = JSON.parse(localStorage.getItem("destated_cart") || "[]");
let orders = JSON.parse(localStorage.getItem("destated_orders") || "[]");
let isSubmitting = false;

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

document.addEventListener("DOMContentLoaded", () => {
  if (window.emailjs) emailjs.init(SITE_CONFIG.emailjsPublicKey);

  initPageFlash();
  initBannerTyping();
  initMarqueeGlitch();
  initRevealObserver();

  if ($("#productGrid")) {
    renderFilters();
    renderProducts();
    updateCartCount();
    $("#cardNumber").textContent = SITE_CONFIG.cardNumber;

    $("#searchInput").addEventListener("input", renderProducts);
    $("#sortSelect").addEventListener("change", renderProducts);
    $("#cartBtn").addEventListener("click", openCart);
    $("#cartClose").addEventListener("click", () => $("#cartModal").classList.add("hidden"));
    $("#checkoutClose").addEventListener("click", () => $("#checkoutModal").classList.add("hidden"));
    $("#modalClose").addEventListener("click", () => $("#productModal").classList.add("hidden"));
    $("#successClose").addEventListener("click", () => $("#successModal").classList.add("hidden"));
    $("#checkoutBtn").addEventListener("click", openCheckout);
    $("#copyCardBtn").addEventListener("click", copyCard);
    $("#receiptInput").addEventListener("change", validateForm);
    $("#orderForm").addEventListener("submit", submitOrder);

    $("#ordersLink").addEventListener("click", (e) => { e.preventDefault(); openOrders(); });
    const ordersLinkMobile = $("#ordersLinkMobile");
    if (ordersLinkMobile) {
      ordersLinkMobile.addEventListener("click", (e) => {
        e.preventDefault();
        const menu = document.getElementById("mobileMenu");
        if (menu) menu.classList.remove("open");
        openOrders();
      });
    }
    $("#ordersClose").addEventListener("click", () => $("#ordersModal").classList.add("hidden"));
    $("#clearOrdersBtn").addEventListener("click", clearOrders);

    const lb = $("#lightbox");
    if (lb) lb.addEventListener("click", () => lb.classList.add("hidden"));

    $$(".filter-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const menu = document.getElementById(btn.dataset.target + "Menu");
        $$(".filter-menu").forEach(m => m !== menu && m.classList.remove("open"));
        menu.classList.toggle("open");
      });
    });
    document.addEventListener("click", () => $$(".filter-menu").forEach(m => m.classList.remove("open")));

    let scrollTimeout;
    window.addEventListener("scroll", () => {
      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        $$(".product-card, .review-card, .section-title").forEach(el => {
          const rect = el.getBoundingClientRect();
          if (rect.top < window.innerHeight && rect.bottom > 0) {
            el.classList.add("glitch-scroll");
            setTimeout(() => el.classList.remove("glitch-scroll"), 240);
          }
        });
      }, 60);
    });

    let screamerShown = false;
    window.addEventListener("scroll", () => {
      if (screamerShown) return;
      if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 20) {
        screamerShown = true;
        showScreamer("#screamer", 650);
      }
    });
  }

  const burger = $("#burgerBtn");
  if (burger) {
    burger.addEventListener("click", () => {
      burger.classList.remove("glitching");
      void burger.offsetWidth;
      burger.classList.add("glitching");
      setTimeout(() => burger.classList.remove("glitching"), 400);
    });
  }

  const logo = $("#logoLink");
  if (logo) {
    logo.addEventListener("click", (e) => {
      e.preventDefault();
      logo.classList.add("logo-hit");
      setTimeout(() => logo.classList.remove("logo-hit"), 200);
      if ($("#catalog")) $("#catalog").scrollIntoView({ behavior: "smooth" });
      else window.location.href = "index.html";
    });
  }
});

function initPageFlash() {
  const flash = $("#pageFlash");
  if (!flash) return;
  document.querySelectorAll("a.page-link").forEach(a => {
    a.addEventListener("click", (e) => {
      const href = a.getAttribute("href");
      if (!href || href.startsWith("#")) return;
      e.preventDefault();
      flash.classList.remove("flash");
      void flash.offsetWidth;
      flash.classList.add("flash");
      setTimeout(() => { window.location.href = href; }, 170);
    });
  });
}

function initBannerTyping() {
  const title = $("#bannerTitle");
  if (!title) return;
  const full = title.getAttribute("data-text") || title.textContent;
  title.textContent = "";
  let i = 0;

  const triggerGlitch = () => {
    title.classList.add("glitching");
    setTimeout(() => title.classList.remove("glitching"), 500);
  };

  title.addEventListener("click", triggerGlitch);

  const typeTimer = setInterval(() => {
    title.textContent = full.slice(0, ++i);
    if (i >= full.length) {
      clearInterval(typeTimer);
      title.setAttribute("data-text", full);
      setInterval(triggerGlitch, 5000);
    }
  }, 55);
}

function initMarqueeGlitch() {
  const track = document.querySelector(".marquee-track");
  if (!track) return;
  const trigger = () => {
    track.classList.add("glitching");
    setTimeout(() => track.classList.remove("glitching"), 450);
  };
  trigger();
  setInterval(trigger, 2600);
}

function initRevealObserver() {
  const els = $$(".product-card, .review-card");
  if (!els.length) return;
  if (!("IntersectionObserver" in window)) {
    els.forEach(el => el.classList.add("reveal"));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("reveal");
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
  els.forEach(el => io.observe(el));
}

function showScreamer(elementOrSelector, duration = 650) {
  const sc = typeof elementOrSelector === "string"
    ? document.querySelector(elementOrSelector)
    : elementOrSelector;
  if (!sc) return;
  sc.classList.remove("hidden");
  sc.classList.add("show");
  if (navigator.vibrate) navigator.vibrate([60, 40, 120]);
  setTimeout(() => {
    sc.classList.remove("show");
    setTimeout(() => sc.classList.add("hidden"), 200);
  }, duration);
}

function renderFilters() {
  const collections = [...new Set(PRODUCTS.map(p => p.collection))];
  $("#collectionsMenu").innerHTML = collections.map(c =>
    `<label><input type="checkbox" value="${c}" class="filter-collection"> ${c}</label>`
  ).join("");
  $("#categoriesMenu").innerHTML = CATEGORIES.map(c =>
    `<label><input type="checkbox" value="${c}" class="filter-category"> ${c}</label>`
  ).join("");
  $("#collectionsMenu").addEventListener("change", renderProducts);
  $("#categoriesMenu").addEventListener("change", renderProducts);
}

function renderProducts() {
  const search = $("#searchInput").value.toLowerCase().trim();
  const sort = $("#sortSelect").value;
  const activeCollections = [...$$(".filter-collection:checked")].map(i => i.value);
  const activeCategories = [...$$(".filter-category:checked")].map(i => i.value);

  let list = PRODUCTS.filter(p => {
    if (search && !p.name.toLowerCase().includes(search) && !p.description.toLowerCase().includes(search)) return false;
    if (activeCollections.length && !activeCollections.includes(p.collection)) return false;
    if (activeCategories.length && !activeCategories.includes(p.category)) return false;
    return true;
  });

  if (sort === "priceAsc") list.sort((a, b) => a.price - b.price);
  if (sort === "priceDesc") list.sort((a, b) => b.price - a.price);

  $("#productGrid").innerHTML = list.map(p => {
    const firstImg = p.soldOut && p.soldOutImage ? p.soldOutImage : (getProductImages(p)[0] || "images/products/placeholder.svg");
    const oldPrice = p.oldPrice || p.price + 500;
    const badge = p.soldOut ? `<span class="badge soldout">НЕТ В НАЛИЧИИ</span>`
      : p.isNew ? `<span class="badge new">НОВИНКА</span>` : "";
    return `
    <div class="product-card ${p.soldOut ? "soldout" : ""}" data-id="${p.id}">
      ${badge}
      <img src="${firstImg}" alt="${p.name}">
      <div class="product-info">
        <div class="product-name">${p.name}</div>
        <div class="product-price-row">
          <span class="product-price">${p.price} ${SITE_CONFIG.currency}</span>
          ${!p.soldOut ? `<span class="product-old-price">${oldPrice} ${SITE_CONFIG.currency}</span>` : ""}
        </div>
        <div class="swatches">
          ${p.colors.map(c => `<span class="swatch ${colorClass(c)}" title="${c}"></span>`).join("")}
        </div>
      </div>
    </div>`;
  }).join("");

  initRevealObserver();

  $$(".product-card").forEach(card => {
    card.addEventListener("click", () => openProductModal(+card.dataset.id));
  });
}

function getProductImages(p) {
  if (Array.isArray(p.images) && p.images.length) return p.images;
  return p.image ? [p.image] : [];
}

function colorClass(color) {
  if (color === "Белая" || color === "Белый") return "white";
  if (color === "Черная" || color === "Черный") return "black";
  if (color === "Серая" || color === "Серый") return "grey";
  return "";
}

function openProductModal(id) {
  const p = PRODUCTS.find(x => x.id === id);
  if (!p) return;

  const images = getProductImages(p);
  const galleryHTML = images.length > 1 ? `
    <div class="product-gallery">
      <img id="mainProductImage" src="${images[0]}" alt="${p.name}" class="modal-main-img">
      <div class="gallery-thumbs">
        ${images.map((src, i) => `<img src="${src}" data-idx="${i}" class="gallery-thumb ${i===0?'active':''}">`).join("")}
      </div>
    </div>
  ` : `<img src="${p.soldOut && p.soldOutImage ? p.soldOutImage : (images[0] || 'images/products/placeholder.svg')}" alt="${p.name}" class="modal-main-img" style="width:100%;border-radius:6px;margin-bottom:12px;">`;

  const colorSwatches = p.colors.length ? `
    <div class="color-picker">
      <p><strong>Цвет:</strong></p>
      <div class="color-options">
        ${p.colors.map((c, i) => `
          <button type="button" class="color-option ${i === 0 ? "active" : ""}" data-color="${c}" title="${c}">
            <span class="swatch ${colorClass(c)}"></span>
          </button>
        `).join("")}
      </div>
      <p class="selected-color" id="selectedColorLabel">Выбран: ${p.colors[0]}</p>
    </div>
  ` : "";

  const oldPrice = p.oldPrice || p.price + 500;

  $("#modalBody").innerHTML = `
    ${galleryHTML}
    <h2>${p.name}</h2>
    <p style="font-size:20px;font-weight:bold;margin:8px 0;">
      ${p.price} ${SITE_CONFIG.currency}
      ${!p.soldOut ? `<span class="product-old-price">${oldPrice} ${SITE_CONFIG.currency}</span>` : ""}
    </p>
    <p>${p.description}</p>
    ${p.measurements ? `<p><strong>Замеры:</strong> ${p.measurements}</p>` : ""}
    ${p.soldOut ? `<p style="color:#ff5555;"><strong>Нет в наличии</strong></p>` : ""}
    ${colorSwatches}
    ${p.sizes.length ? `
      <p style="margin-top:8px;"><strong>Размер:</strong></p>
      <select id="modalSize">${p.sizes.map(s => `<option value="${s}">${s}</option>`).join("")}</select>
      <div id="sizeMeasurements" style="margin-top:8px;color:#aaa;"></div>
    ` : ""}
    <button class="btn-primary" id="addToCartBtn" style="margin-top:12px;" ${p.soldOut ? "disabled" : ""}>${p.soldOut ? "Нет в наличии" : "В корзину"}</button>
  `;
  $("#productModal").classList.remove("hidden");

  $$(".modal-main-img, .gallery-thumb").forEach(img => {
    img.style.cursor = "zoom-in";
    img.addEventListener("click", () => {
      $("#lightboxImg").src = img.src;
      $("#lightbox").classList.remove("hidden");
    });
  });

  if (images.length > 1) {
    const mainImg = $("#mainProductImage");
    $$(".gallery-thumb").forEach(t => {
      t.addEventListener("click", (e) => {
        e.stopPropagation();
        $$(".gallery-thumb").forEach(x => x.classList.remove("active"));
        t.classList.add("active");
        mainImg.src = t.src;
      });
    });
  }

  let selectedColor = p.colors.length ? p.colors[0] : "";
  if (p.colors.length) {
    $$(".color-option").forEach(btn => {
      btn.addEventListener("click", () => {
        $$(".color-option").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        selectedColor = btn.dataset.color;
        $("#selectedColorLabel").textContent = `Выбран: ${selectedColor}`;
      });
    });
  }

  if (p.sizes.length) {
    const sizeSelect = $("#modalSize");
    const updateM = () => {
      const size = sizeSelect.value;
      const m = p.measurementsBySize ? p.measurementsBySize[size] : "";
      $("#sizeMeasurements").textContent = m ? `Замеры (${size}): ${m}` : "";
    };
    sizeSelect.addEventListener("change", updateM);
    updateM();
  }

  $("#addToCartBtn").addEventListener("click", () => {
    if (p.soldOut) return;
    const size = p.sizes.length ? $("#modalSize").value : "";
    addToCart(p.id, selectedColor, size);
    $("#productModal").classList.add("hidden");
  });
}

function addToCart(id, color, size) {
  const existing = cart.find(i => i.id === id && i.color === color && i.size === size);
  if (existing) existing.qty++;
  else cart.push({ id, color, size, qty: 1 });
  saveCart();
  updateCartCount();
  bumpCart();
  showToast("Товар добавлен в корзину");
}

function bumpCart() {
  const btn = $("#cartBtn");
  if (!btn) return;
  btn.classList.remove("bump");
  void btn.offsetWidth;
  btn.classList.add("bump");
}

function saveCart() { localStorage.setItem("destated_cart", JSON.stringify(cart)); }
function saveOrders() { localStorage.setItem("destated_orders", JSON.stringify(orders)); }

function updateCartCount() {
  const el = $("#cartCount");
  if (el) el.textContent = cart.reduce((s, i) => s + i.qty, 0);
}

function calcTotal() {
  return cart.reduce((s, i) => {
    const p = PRODUCTS.find(x => x.id === i.id);
    return s + p.price * i.qty;
  }, 0);
}

function animateNumber(el, from, to, duration = 350) {
  const start = performance.now();
  function tick(now) {
    const t = Math.min(1, (now - start) / duration);
    const val = Math.round(from + (to - from) * t);
    el.textContent = `Итого: ${val} ${SITE_CONFIG.currency}`;
    if (t < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

let lastTotalShown = 0;

function openCart() {
  if (!cart.length) {
    showScreamer("#screamerCart", 600);
  }

  const container = $("#cartItems");
  if (!cart.length) {
    container.innerHTML = `<div class="cart-empty">Корзина пуста.</div>`;
    $("#cartTotal").textContent = "";
    $("#checkoutBtn").style.display = "none";
    lastTotalShown = 0;
  } else {
    $("#checkoutBtn").style.display = "block";
    container.innerHTML = cart.map((item, idx) => {
      const p = PRODUCTS.find(x => x.id === item.id);
      const opts = [item.color, item.size].filter(Boolean).join(", ");
      const thumb = getProductImages(p)[0] || "images/products/placeholder.svg";
      return `
        <div class="cart-item">
          <img class="cart-thumb" src="${thumb}" alt="${p.name}">
          <div class="cart-item-info">
            <div>${p.name} ${opts ? `(${opts})` : ""}</div>
            <div>${p.price} ${SITE_CONFIG.currency} × ${item.qty}</div>
            <div class="cart-qty">
              <button class="qty-btn" data-idx="${idx}" data-action="minus">−</button>
              <span>${item.qty}</span>
              <button class="qty-btn" data-idx="${idx}" data-action="plus">+</button>
            </div>
          </div>
          <button data-idx="${idx}" class="cart-item-remove remove-item">✕</button>
        </div>`;
    }).join("");

    $$(".qty-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const idx = +btn.dataset.idx;
        const action = btn.dataset.action;
        if (action === "plus") cart[idx].qty++;
        if (action === "minus") {
          cart[idx].qty--;
          if (cart[idx].qty <= 0) cart.splice(idx, 1);
        }
        saveCart();
        updateCartCount();
        openCart();
      });
    });

    $$(".remove-item").forEach(btn => {
      btn.addEventListener("click", () => {
        if (confirm("Удалить товар из корзины?")) {
          cart.splice(+btn.dataset.idx, 1);
          saveCart();
          updateCartCount();
          openCart();
        }
      });
    });

    const total = calcTotal();
    const totalEl = $("#cartTotal");
    animateNumber(totalEl, lastTotalShown, total);
    lastTotalShown = total;
  }
  $("#cartModal").classList.remove("hidden");
}

function openCheckout() {
  if (!cart.length) return;
  $("#cartModal").classList.add("hidden");
  renderCheckoutSummary();
  $("#checkoutModal").classList.remove("hidden");
  validateForm();
}

function renderCheckoutSummary() {
  const box = $("#checkoutSummary");
  if (!box) return;
  const rows = cart.map(item => {
    const p = PRODUCTS.find(x => x.id === item.id);
    const opts = [item.color, item.size].filter(Boolean).join(", ");
    return `<div class="cs-row"><span>${p.name}${opts ? ` (${opts})` : ""} × ${item.qty}</span><span>${p.price * item.qty} ${SITE_CONFIG.currency}</span></div>`;
  }).join("");
  const total = calcTotal();
  box.innerHTML = `
    ${rows}
    <div class="cs-row cs-total"><span>К оплате</span><span>${total} ${SITE_CONFIG.currency}</span></div>
  `;
}

function validateForm() {
  const file = $("#receiptInput").files[0];
  $("#submitOrderBtn").disabled = !file || isSubmitting;
}

function copyCard() {
  navigator.clipboard.writeText(SITE_CONFIG.cardNumber).then(() => alert("Номер карты скопирован"));
}

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.remove("hidden");
  toast.classList.add("show");
  setTimeout(() => {
    toast.classList.remove("show");
    setTimeout(() => toast.classList.add("hidden"), 300);
  }, 2500);
}

function openOrders() {
  const list = $("#ordersList");
  if (!orders.length) {
    list.innerHTML = "<p>Заказов пока нет.</p>";
  } else {
    list.innerHTML = orders.map(o => `
      <div class="cart-item" style="flex-direction:column;align-items:flex-start;">
        <div><strong>Заказ #${o.id}</strong> — ${o.date}</div>
        <div style="font-size:13px;color:#aaa;">${o.items}</div>
        <div style="font-size:13px;">Итого: ${o.total} руб.</div>
      </div>
    `).join("");
  }
  $("#ordersModal").classList.remove("hidden");
}

function clearOrders() {
  if (confirm("Очистить все ваши заказы?")) {
    orders = [];
    saveOrders();
    openOrders();
  }
}

async function submitOrder(e) {
  e.preventDefault();
  if (isSubmitting) return;

  const file = $("#receiptInput").files[0];
  if (!file) return;

  const fio = $("#fio").value.trim();
  const phone = $("#phone").value.trim();
  const email = $("#email").value.trim();
  const telegram = $("#telegram").value.trim();
  const city = $("#city").value.trim();
  const pvz = $("#pvz").value.trim();
  const comment = $("#comment").value.trim();

  if (!fio || !phone || !email || !telegram || !city || !pvz) {
    alert("Пожалуйста, заполните все обязательные поля.");
    return;
  }

  const now = new Date();
  const dateStr = now.toLocaleDateString("ru-RU");
  const rand = String(Math.floor(1000 + Math.random() * 9000));
  const orderId = `${String(now.getFullYear()).slice(2)}${String(now.getMonth()+1).padStart(2,"0")}${String(now.getDate()).padStart(2,"0")}-${rand}`;

  const itemsLines = cart.map((item, i) => {
    const p = PRODUCTS.find(x => x.id === item.id);
    const opts = [item.color, item.size].filter(Boolean).join(", ");
    const optsStr = opts ? ` (${opts})` : "";
    return `${i+1}. ${p.name}${optsStr} × ${item.qty} = ${p.price * item.qty} руб.`;
  }).join("\n");

  const total = calcTotal();

  const orderText =
`Заказ #${orderId} DESTATED

ФИО: ${fio}
Телефон: ${phone}
Email: ${email}
Telegram: ${telegram}
Город: ${city}
Пункт СДЭК: ${pvz}

Товары:
${itemsLines}

Итого: ${total} руб.
Комментарий: ${comment}`;

  const receiptText =
`════════════════════════════════════════
              DESTATED
        СПАСИБО ЗА ПОКУПКУ!
════════════════════════════════════════

ЧЕК / ПОДТВЕРЖДЕНИЕ ЗАКАЗА
Заказ №: ${orderId}
Дата: ${dateStr}
────────────────────────────────────────

ПОКУПАТЕЛЬ
ФИО: ${fio}
Телефон: ${phone}
Email: ${email}
Telegram: ${telegram}
────────────────────────────────────────

ДОСТАВКА (СДЭК)
Город: ${city}
Пункт СДЭК: ${pvz}
────────────────────────────────────────

СОСТАВ ЗАКАЗА
${itemsLines}
────────────────────────────────────────
ИТОГО К ОПЛАТЕ: ${total} руб.
Оплата товара: перевод на карту
${SITE_CONFIG.cardNumber}
Чек перевода: прикреплён ✅
────────────────────────────────────────

Ваш комментарий: ${comment || "—"}

Поддержка: @${SITE_CONFIG.supportTelegram}
Почта: ${SITE_CONFIG.supportEmail}
════════════════════════════════════════`;

  isSubmitting = true;
  $("#submitOrderBtn").disabled = true;
  $("#submitOrderBtn").textContent = "Отправка...";

  try {
    await sendTelegramFile(file, `Чек перевода по заказу #${orderId}`);
    await sendTelegram(orderText);
    await sendTelegram(receiptText);

    if (window.emailjs && SITE_CONFIG.emailjsServiceId && !SITE_CONFIG.emailjsServiceId.includes("ВСТАВЬТЕ")) {
      try {
        await emailjs.send(SITE_CONFIG.emailjsServiceId, SITE_CONFIG.emailjsTemplateId, {
          to_email: email,
          order_id: orderId,
          order_date: dateStr,
          fio, phone, email, telegram, city, pvz,
          items: itemsLines,
          total: String(total),
          comment: comment || "—"
        }, SITE_CONFIG.emailjsPublicKey);
      } catch (mailErr) {
        console.warn("EmailJS error (не критично):", mailErr);
      }
    }

    orders.push({ id: orderId, date: dateStr, items: itemsLines, total });
    saveOrders();

    cart = [];
    saveCart();
    updateCartCount();
    $("#orderForm").reset();
    $("#checkoutModal").classList.add("hidden");

    showToast(`Спасибо за покупку! Заказ #${orderId} оформлен.`);
    $("#successText").textContent = `Заказ #${orderId} успешно оформлен. Чек отправлен на почту ${email}.`;
    $("#successModal").classList.remove("hidden");
  } catch (err) {
    console.error(err);
    alert("Ошибка при отправке заказа. Напишите в поддержку @its_loony.");
  } finally {
    isSubmitting = false;
    $("#submitOrderBtn").disabled = false;
    $("#submitOrderBtn").textContent = "Оформить заказ";
    validateForm();
  }
}

async function sendTelegram(text) {
  const url = `${PROXY_URL}/bot${SITE_CONFIG.telegramBotToken}/sendMessage`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: SITE_CONFIG.telegramChatId, text: text })
  });
  if (!res.ok) throw new Error("Telegram sendMessage failed");
}

async function sendTelegramFile(file, caption) {
  const url = `${PROXY_URL}/bot${SITE_CONFIG.telegramBotToken}/sendDocument`;
  const fd = new FormData();
  fd.append("chat_id", SITE_CONFIG.telegramChatId);
  fd.append("document", file);
  fd.append("caption", caption);
  const res = await fetch(url, { method: "POST", body: fd });
  if (!res.ok) throw new Error("Telegram sendDocument failed");
}
