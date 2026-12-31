let cart = JSON.parse(localStorage.getItem("destated_cart") || "[]");
let isSubmitting = false; // защита от повторной отправки

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

document.addEventListener("DOMContentLoaded", () => {
  if (window.emailjs) emailjs.init(SITE_CONFIG.emailjsPublicKey);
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

  $$(".filter-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const menu = document.getElementById(btn.dataset.target + "Menu");
      $$(".filter-menu").forEach(m => m !== menu && m.classList.remove("open"));
      menu.classList.toggle("open");
    });
  });
  document.addEventListener("click", () => $$(".filter-menu").forEach(m => m.classList.remove("open")));
});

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

  $("#productGrid").innerHTML = list.map(p => `
    <div class="product-card" data-id="${p.id}">
      <img src="${p.image}" alt="${p.name}">
      <div class="product-info">
        <div class="product-name">${p.name}</div>
        <div class="product-price">${p.price} ${SITE_CONFIG.currency}</div>
        <div class="swatches">
          ${p.colors.map(c => `<span class="swatch ${colorClass(c)}" title="${c}"></span>`).join("")}
        </div>
      </div>
    </div>
  `).join("");

  $$(".product-card").forEach(card => {
    card.addEventListener("click", () => openProductModal(+card.dataset.id));
  });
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
  $("#modalBody").innerHTML = `
    <img src="${p.image}" alt="${p.name}" style="width:100%;border-radius:6px;margin-bottom:12px;">
    <h2>${p.name}</h2>
    <p style="font-size:20px;font-weight:bold;margin:8px 0;">${p.price} ${SITE_CONFIG.currency}</p>
    <p>${p.description}</p>
    ${p.measurements ? `<p><strong>Замеры:</strong> ${p.measurements}</p>` : ""}
    ${p.colors.length ? `
      <p style="margin-top:8px;"><strong>Цвет:</strong></p>
      <select id="modalColor">${p.colors.map(c => `<option value="${c}">${c}</option>`).join("")}</select>
    ` : ""}
    ${p.sizes.length ? `
      <p style="margin-top:8px;"><strong>Размер:</strong></p>
      <select id="modalSize">${p.sizes.map(s => `<option value="${s}">${s}</option>`).join("")}</select>
      <div id="sizeMeasurements" style="margin-top:8px;color:#aaa;"></div>
    ` : ""}
    <button class="btn-primary" id="addToCartBtn" style="margin-top:12px;">В корзину</button>
  `;
  $("#productModal").classList.remove("hidden");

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
    const color = p.colors.length ? $("#modalColor").value : "";
    const size = p.sizes.length ? $("#modalSize").value : "";
    addToCart(p.id, color, size);
    $("#productModal").classList.add("hidden");
  });
}

function addToCart(id, color, size) {
  const existing = cart.find(i => i.id === id && i.color === color && i.size === size);
  if (existing) existing.qty++;
  else cart.push({ id, color, size, qty: 1 });
  saveCart();
  updateCartCount();
}

function saveCart() {
  localStorage.setItem("destated_cart", JSON.stringify(cart));
}

function updateCartCount() {
  $("#cartCount").textContent = cart.reduce((s, i) => s + i.qty, 0);
}

function openCart() {
  const container = $("#cartItems");
  if (!cart.length) {
    container.innerHTML = "<p>Корзина пуста.</p>";
    $("#cartTotal").textContent = "";
    $("#checkoutBtn").style.display = "none";
  } else {
    $("#checkoutBtn").style.display = "block";
    container.innerHTML = cart.map((item, idx) => {
      const p = PRODUCTS.find(x => x.id === item.id);
      const opts = [item.color, item.size].filter(Boolean).join(", ");
      return `
        <div class="cart-item">
          <div>
            <div>${p.name} ${opts ? `(${opts})` : ""}</div>
            <div>${p.price} ${SITE_CONFIG.currency} × ${item.qty}</div>
          </div>
          <button data-idx="${idx}" class="remove-item">✕</button>
        </div>`;
    }).join("");
    $$(".remove-item").forEach(btn => {
      btn.addEventListener("click", () => {
        cart.splice(+btn.dataset.idx, 1);
        saveCart();
        updateCartCount();
        openCart();
      });
    });
    const total = cart.reduce((s, i) => {
      const p = PRODUCTS.find(x => x.id === i.id);
      return s + p.price * i.qty;
    }, 0);
    $("#cartTotal").textContent = `Итого: ${total} ${SITE_CONFIG.currency}`;
  }
  $("#cartModal").classList.remove("hidden");
}

function openCheckout() {
  if (!cart.length) return;
  $("#cartModal").classList.add("hidden");
  $("#checkoutModal").classList.remove("hidden");
  validateForm();
}

function validateForm() {
  const file = $("#receiptInput").files[0];
  $("#submitOrderBtn").disabled = !file || isSubmitting;
}

function copyCard() {
  navigator.clipboard.writeText(SITE_CONFIG.cardNumber).then(() => {
    alert("Номер карты скопирован");
  });
}

async function submitOrder(e) {
  e.preventDefault();

  // ЗАЩИТА ОТ СПАМА: если уже отправляется — выходим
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

  // Проверка обязательных полей (на случай, если браузер пропустил)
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

  const total = cart.reduce((s, i) => {
    const p = PRODUCTS.find(x => x.id === i.id);
    return s + p.price * i.qty;
  }, 0);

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

  // Блокируем повторную отправку
  isSubmitting = true;
  $("#submitOrderBtn").disabled = true;
  $("#submitOrderBtn").textContent = "Отправка...";

  try {
    // 1. Текст заказа в Telegram
    await sendTelegram(orderText);

    // 2. Чек файлом в Telegram
    await sendTelegramFile(file, `Чек перевода по заказу #${orderId}`);

    // 3. Готовый текстовый чек в Telegram (для копипаста)
    await sendTelegram(receiptText);

    // 4. Письмо покупателю через EmailJS
    if (window.emailjs && SITE_CONFIG.emailjsServiceId && !SITE_CONFIG.emailjsServiceId.includes("ВСТАВЬТЕ")) {
      await emailjs.send(SITE_CONFIG.emailjsServiceId, SITE_CONFIG.emailjsTemplateId, {
        to_email: email,
        order_id: orderId,
        order_date: dateStr,
        fio, phone, email, telegram, city, pvz,
        items: itemsLines,
        total: String(total),
        comment: comment || "—"
      }, SITE_CONFIG.emailjsPublicKey);
    }

    // Очистка корзины и формы
    cart = [];
    saveCart();
    updateCartCount();
    $("#orderForm").reset();
    validateForm();
    $("#checkoutModal").classList.add("hidden");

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
  const url = `https://api.telegram.org/bot${SITE_CONFIG.telegramBotToken}/sendMessage`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: SITE_CONFIG.telegramChatId,
      text: text
    })
  });
  if (!res.ok) throw new Error("Telegram sendMessage failed");
}

async function sendTelegramFile(file, caption) {
  const url = `https://api.telegram.org/bot${SITE_CONFIG.telegramBotToken}/sendDocument`;
  const fd = new FormData();
  fd.append("chat_id", SITE_CONFIG.telegramChatId);
  fd.append("document", file);
  fd.append("caption", caption);
  const res = await fetch(url, { method: "POST", body: fd });
  if (!res.ok) throw new Error("Telegram sendDocument failed");
}
