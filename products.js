// ================== НАСТРОЙКИ САЙТА ==================
const SITE_CONFIG = {
  brandName: "DESTATED",
  bannerTitle: "DESTATED — официальный каталог",
  supportTelegram: "its_loony",
  supportEmail: "destated.shop@gmail.com",
  cardNumber: "2200 1536 4374 4544",
  currency: "руб.",

  // === ВСТАВЬТЕ СВОИ ДАННЫЕ ИЗ ЧАСТИ 1 ===
  telegramBotToken: "9190493542:AAFGtkMDC-oaM42t3HBL8zv1dq6HXRET_i8",
  telegramChatId: "7440454154",

  emailjsServiceId: "service_4l2o0p4",
  emailjsTemplateId: "template_vupz8lp",
  emailjsPublicKey: "gHwUcmUYtUT_h3N4H"
};

// ================== ТОВАРЫ ==================
// Чтобы добавить товар — скопируйте блок { ... } и измените значения.
const PRODUCTS = [
  {
    id: 1,
    name: 'Сумка "dysmorphophobia"',
    category: "Сумки",
    collection: "phobias",
    price: 1990,
    colors: ["Черная"],
    sizes: [],
    measurements: "21х16х7, ремень 130",
    description: 'Все принты выполнены в виде нашивок с качественной сублимационной печатью. Люверсы держатся надежно, отверстия сквозные, но ничего не выпадает.',
    image: "images/products/placeholder.svg"
  },
  {
    id: 2,
    name: 'Браслет "double zipper"',
    category: "Аксессуары",
    collection: "default",
    price: 1290,
    colors: ["Черная"],
    sizes: [],
    measurements: "",
    description: "Браслет состоящий из двух молний. Обшит джинсой 100% хлопок.",
    image: "images/products/placeholder.svg"
  },
  {
    id: 3,
    name: 'Сумка "camo t-1"',
    category: "Сумки",
    collection: "camouflage",
    price: 2490,
    colors: ["Белая", "Черная"],
    sizes: [],
    measurements: "21х16х7, ремень 130",
    description: "На передней стенке сумки нашита камуфляжная ткань. Череп изображен методом качественной сублимационной печати. Люверсы держатся надежно, отверстия сквозные, но ничего не выпадает.",
    image: "images/products/placeholder.svg"
  },
  {
    id: 4,
    name: 'Сумка "geometric nightmare"',
    category: "Сумки",
    collection: "nightmares",
    price: 2290,
    colors: ["Черная"],
    sizes: [],
    measurements: "21х16х7, ремень 130",
    description: "Шнурки не снимаются. Люверсы держатся надежно, отверстия сквозные, но ничего не выпадает.",
    image: "images/products/placeholder.svg"
  },
  {
    id: 5,
    name: 'Кепка "trypophobia"',
    category: "Кепки",
    collection: "phobias",
    price: 2250,
    colors: ["Серая"],
    sizes: [],
    measurements: "",
    description: "Шипы надежно крепятся болтами. Люверсы держатся надежно, отверстия сквозные, но ничего не выпадает.",
    image: "images/products/placeholder.svg"
  },
  {
    id: 6,
    name: 'Сумка "trypophobia"',
    category: "Сумки",
    collection: "phobias",
    price: 1990,
    colors: ["Черная", "Белая"],
    sizes: [],
    measurements: "21х16х7, ремень 130",
    description: "Люверсы держатся надежно, отверстия сквозные, но ничего не выпадает.",
    image: "images/products/placeholder.svg"
  },
  {
    id: 7,
    name: 'Кепка 5-panel "wert x destated"',
    category: "Кепки",
    collection: "wert x destated",
    price: 1590,
    colors: ["Черная"],
    sizes: [],
    measurements: "",
    description: "Все надписи выполнены качественными машинными вышивками.",
    image: "images/products/placeholder.svg"
  },
  {
    id: 8,
    name: 'Подарочный набор "default"',
    category: "Наборы",
    collection: "default",
    price: 390,
    colors: [],
    sizes: [],
    measurements: "",
    description: "В набор входит: 3 наклейки, подарочный сертификат, 1 значок.",
    image: "images/products/placeholder.svg"
  },
  {
    id: 9,
    name: 'Подарочный набор "wert x destated"',
    category: "Наборы",
    collection: "wert x destated",
    price: 490,
    colors: [],
    sizes: [],
    measurements: "",
    description: "В набор входит: 2 маленьких тега destated и wertoz, 2 больших граффити destated и wertoz.",
    image: "images/products/placeholder.svg"
  },
  {
    id: 10,
    name: 'Браслет "one zipper"',
    category: "Аксессуары",
    collection: "default",
    price: 990,
    colors: ["Черная"],
    sizes: [],
    measurements: "",
    description: "Браслет состоящий из одной молнии. Обшит джинсой 100% хлопок.",
    image: "images/products/placeholder.svg"
  }
];

// Список разделов для фильтра (можно дополнять)
const CATEGORIES = [
  "Аксессуары", "Кепки", "Наборы", "Сумки",
  "Ветровки", "Лонгсливы", "Перчатки/Шарфы/Шапки", "Плащи",
  "Толстовки", "Трусы", "Футболки", "Шорты", "Штаны"
];

// Как добавить будущий товар с размерами (одежду): в блоке товара укажите:
// sizes: ["S", "M", "L"],
// measurementsBySize: {
//   "S": "длина 66, ширина 50, рукав 60",
//   "M": "длина 68, ширина 52, рукав 61",
//   "L": "длина 70, ширина 54, рукав 62"
// },