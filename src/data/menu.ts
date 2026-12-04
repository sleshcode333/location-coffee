export type MenuCategory = 'all' | 'coffee' | 'signature' | 'desserts' | 'breakfast';

export interface MenuItem {
  id: string;
  name: string;
  category: Exclude<MenuCategory, 'all'>;
  description: string;
  volume?: string;
  price: number;
  tag?: string;
}

export const CATEGORY_LABELS: Record<MenuCategory, string> = {
  all: 'Всё меню',
  coffee: 'Классика кофе',
  signature: 'Авторские напитки',
  desserts: 'Десерты и выпечка',
  breakfast: 'Завтраки',
};

/**
 * Базовое меню кофейни-кондитерской.
 * При передаче сайта владельцу позиции и цены синхронизируются с актуальной кассой/меню.
 */
export const MENU_ITEMS: MenuItem[] = [
  {
    id: 'espresso',
    name: 'Эспрессо',
    category: 'coffee',
    description: 'Плотный, сбалансированный шот на зерне свежей обжарки с нотами тёмного шоколада и ореха.',
    volume: '35 мл',
    price: 160,
  },
  {
    id: 'cappuccino',
    name: 'Капучино',
    category: 'coffee',
    description: 'Классический баланс эспрессо и шелковистой молочной пены. Доступен на альтернативном молоке.',
    volume: '250 / 350 мл',
    price: 230,
    tag: 'Хит',
  },
  {
    id: 'flat-white',
    name: 'Флэт Уайт',
    category: 'coffee',
    description: 'Двойной ристретто и тонкий слой глянцевого молока для тех, кто любит выраженный кофейный вкус.',
    volume: '200 мл',
    price: 250,
  },
  {
    id: 'latte',
    name: 'Латте',
    category: 'coffee',
    description: 'Мягкий молочный напиток с деликатным кофейным послевкусием.',
    volume: '350 мл',
    price: 250,
  },
  {
    id: 'raf-halva',
    name: 'Раф Халва-Кардамон',
    category: 'signature',
    description: 'Фирменный сливочный раф с натуральной подсолнечной халвой и лёгкой пряностью кардамона.',
    volume: '300 мл',
    price: 310,
    tag: 'Фирменный',
  },
  {
    id: 'bumble-orange',
    name: 'Бамбл Апельсин-Карамель',
    category: 'signature',
    description: 'Освежающий микс свежевыжатого апельсинового сока, эспрессо и солёной карамели.',
    volume: '300 мл',
    price: 320,
  },
  {
    id: 'matcha-tonic',
    name: 'Матча-Тоник',
    category: 'signature',
    description: 'Церемониальная японская матча с тоником и долькой грейпфрута. Бодрит мягче кофе.',
    volume: '300 мл',
    price: 290,
  },
  {
    id: 'san-sebastian',
    name: 'Чизкейк Сан-Себастьян',
    category: 'desserts',
    description: 'Карамелизированная корочка и нежная кремовая середина. Подаётся с тёплым шоколадом.',
    volume: '160 г',
    price: 340,
    tag: 'Хит',
  },
  {
    id: 'croissant-almond',
    name: 'Миндальный круассан',
    category: 'desserts',
    description: 'Слоёная выпечка на сливочном масле с миндальным кремом франжипан и лепестками миндаля.',
    volume: '120 г',
    price: 240,
  },
  {
    id: 'napoleon',
    name: 'Домашний Наполеон',
    category: 'desserts',
    description: 'Хрустящие коржи с заварным кремом на натуральной ванили.',
    volume: '150 г',
    price: 290,
  },
  {
    id: 'syrniki',
    name: 'Сырники из фермерского творога',
    category: 'breakfast',
    description: 'Нежные сырники с минимальным количеством муки, подаются со сметаной и ягодным соусом.',
    volume: '220 г',
    price: 350,
    tag: 'До 13:00',
  },
  {
    id: 'avocado-toast',
    name: 'Тост с авокадо и яйцом пашот',
    category: 'breakfast',
    description: 'На ремесленном хлебе на закваске с творожным сыром, спелым авокадо и микрозеленью.',
    volume: '240 г',
    price: 390,
  },
];
