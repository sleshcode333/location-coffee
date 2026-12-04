import { useEffect, useMemo, useState } from 'react';
import {
  Clock,
  Coffee,
  ExternalLink,
  MapPin,
  Menu,
  Minus,
  Phone,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { CATEGORY_LABELS, MENU_ITEMS, type MenuCategory } from './data/menu';
import { submitPreorder, type OrderResult } from './services/orderService';
import './App.css';

function isCoffeeShopOpen(date = new Date()): boolean {
  const hour = date.getHours();
  return hour >= 8 && hour < 23;
}

export function App() {
  const [selectedCategory, setSelectedCategory] = useState<MenuCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState<Record<string, number>>({});
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  // Форма предзаказа
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [pickupTime, setPickupTime] = useState('Через 15 минут');
  const [comment, setComment] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ name?: string; phone?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderResult, setOrderResult] = useState<OrderResult | null>(null);

  const openNow = useMemo(() => isCoffeeShopOpen(), []);

  const closeDrawer = () => {
    setIsDrawerOpen(false);
    if (orderResult) {
      setOrderResult(null);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isDrawerOpen) {
        closeDrawer();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isDrawerOpen, orderResult]);

  const filteredMenu = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MENU_ITEMS.filter((item) => {
      const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
      const matchesQuery =
        !q || item.name.toLowerCase().includes(q) || item.description.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [selectedCategory, searchQuery]);

  const cartItems = useMemo(() => {
    return Object.entries(cart)
      .filter(([, qty]) => qty > 0)
      .map(([id, qty]) => {
        const item = MENU_ITEMS.find((m) => m.id === id);
        return item ? { ...item, quantity: qty } : null;
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [cart]);

  const totalCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const totalPrice = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cartItems]
  );

  const updateQty = (id: string, delta: number) => {
    setOrderResult(null);
    setCart((prev) => {
      const next = (prev[id] ?? 0) + delta;
      if (next <= 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: next };
    });
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const nextErrors: { name?: string; phone?: string } = {};

    if (cartItems.length === 0) {
      setFormError('Добавьте хотя бы одну позицию из меню.');
      return;
    }

    if (customerName.trim().length < 2) {
      nextErrors.name = 'Пожалуйста, укажите ваше имя.';
    }

    const digits = phone.replace(/\D/g, '');
    if (digits.length < 10) {
      nextErrors.phone = 'Укажите корректный номер телефона для подтверждения.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }
    setFieldErrors({});

    setIsSubmitting(true);
    try {
      const result = await submitPreorder({
        customerName: customerName.trim(),
        phone: phone.trim(),
        pickupTime,
        comment: comment.trim(),
        items: cartItems.map((i) => ({
          id: i.id,
          name: i.name,
          price: i.price,
          quantity: i.quantity,
        })),
        total: totalPrice,
      });
      setOrderResult(result);
      setCart({});
      setComment('');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Произошла ошибка при оформлении.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <header className="header">
        <div className="container header-inner">
          <a href="#top" className="brand" aria-label="Локация Кофе — на главную">
            <span className="brand-name">Локация Кофе</span>
            <span className="brand-sub">ЖК «Панорама» · Краснодар</span>
          </a>

          <nav className="nav" aria-label="Основная навигация">
            <a href="#menu" className="nav-link">
              Меню
            </a>
            <a href="#about" className="nav-link">
              О кофейне
            </a>
            <a href="#contacts" className="nav-link">
              Как добраться
            </a>
          </nav>

          <div className="header-actions">
            <button
              type="button"
              className="btn btn-primary btn-sm cart-btn"
              onClick={() => setIsDrawerOpen(true)}
              aria-label={`Открыть предзаказ, позиций в корзине: ${totalCount}`}
            >
              <ShoppingBag size={16} aria-hidden="true" />
              <span>Предзаказ</span>
              {totalCount > 0 && <span className="cart-badge">{totalCount}</span>}
            </button>

            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setIsMobileNavOpen((v) => !v)}
              aria-label={isMobileNavOpen ? 'Закрыть меню' : 'Открыть меню'}
              aria-expanded={isMobileNavOpen}
            >
              {isMobileNavOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {isMobileNavOpen && (
          <nav className="mobile-nav" aria-label="Мобильная навигация">
            <a href="#menu" className="nav-link" onClick={() => setIsMobileNavOpen(false)}>
              Меню
            </a>
            <a href="#about" className="nav-link" onClick={() => setIsMobileNavOpen(false)}>
              О кофейне
            </a>
            <a href="#contacts" className="nav-link" onClick={() => setIsMobileNavOpen(false)}>
              Как добраться
            </a>
          </nav>
        )}
      </header>

      <main id="top">
        <section className="hero">
          <div className="container hero-grid">
            <div>
              <span className="section-eyebrow">Кофейня-кондитерская · ул. им. Жлобы, 139</span>
              <h1 className="hero-title">Кофе, десерты и завтраки у парка Галицкого</h1>
              <p className="hero-desc">
                Готовим спешелти-кофе, авторские напитки и свежие десерты каждый день с 08:00 до
                23:00. Заходите на утренний завтрак или забирайте напитки с собой перед прогулкой.
              </p>
              <div className="hero-cta">
                <a href="#menu" className="btn btn-primary">
                  Смотреть меню
                </a>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setIsDrawerOpen(true)}
                >
                  Оформить предзаказ с собой
                </button>
              </div>
            </div>

            <aside className="hero-card" aria-label="Информация о работе кофейни">
              <div className={`status-pill ${openNow ? 'open' : 'closed'}`}>
                <span className="status-dot" aria-hidden="true" />
                {openNow ? 'Сейчас открыто · до 23:00' : 'Сейчас закрыто · откроемся в 08:00'}
              </div>

              <ul className="hero-card-list">
                <li className="hero-card-item">
                  <MapPin size={18} aria-hidden="true" />
                  <div>
                    <strong>ул. имени Жлобы, 139</strong>
                    <span>ЖК «Панорама», в пешей доступности от парка Галицкого</span>
                  </div>
                </li>
                <li className="hero-card-item">
                  <Clock size={18} aria-hidden="true" />
                  <div>
                    <strong>Ежедневно с 08:00 до 23:00</strong>
                    <span>Без перерывов и выходных</span>
                  </div>
                </li>
                <li className="hero-card-item">
                  <Phone size={18} aria-hidden="true" />
                  <div>
                    <strong>
                      <a href="tel:+79649312097">+7 (964) 931-20-97</a>
                    </strong>
                    <span>Быстрая связь с бариста и уточнение наличия десертов</span>
                  </div>
                </li>
              </ul>

              <div className="hero-card-footer">
                <a
                  href="https://yandex.ru/maps/?text=Краснодар%20ул.%20Жлобы%20139%20Локация%20Кофе"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary btn-sm"
                >
                  Яндекс Карты <ExternalLink size={14} aria-hidden="true" />
                </a>
                <a
                  href="https://vk.com/public212635061"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary btn-sm"
                >
                  ВКонтакте <ExternalLink size={14} aria-hidden="true" />
                </a>
              </div>
            </aside>
          </div>
        </section>

        <section id="menu" className="section">
          <div className="container">
            <span className="section-eyebrow">Меню кофейни</span>
            <h2 className="section-title">Напитки и кондитерская витрина</h2>
            <p className="section-subtitle">
              Выберите позиции и добавьте их в предзаказ — мы приготовим всё к вашему приходу.
            </p>

            <div className="menu-controls">
              <div className="category-tabs" role="tablist" aria-label="Категории меню">
                {(Object.keys(CATEGORY_LABELS) as MenuCategory[]).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={selectedCategory === cat}
                    className={`tab-btn ${selectedCategory === cat ? 'active' : ''}`}
                    onClick={() => setSelectedCategory(cat)}
                  >
                    {CATEGORY_LABELS[cat]}
                  </button>
                ))}
              </div>

              <div className="search-box">
                <Search size={16} className="search-icon" aria-hidden="true" />
                <input
                  type="search"
                  className="search-input"
                  placeholder="Поиск по меню..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  aria-label="Поиск по меню"
                />
              </div>
            </div>

            {filteredMenu.length === 0 ? (
              <p className="section-subtitle">
                По вашему запросу ничего не найдено. Попробуйте сбросить фильтр.
              </p>
            ) : (
              <div className="menu-grid">
                {filteredMenu.map((item) => {
                  const qty = cart[item.id] ?? 0;
                  return (
                    <article key={item.id} className="menu-card">
                      <div>
                        <div className="menu-card-top">
                          <h3 className="menu-card-title">{item.name}</h3>
                          {item.tag && <span className="menu-tag">{item.tag}</span>}
                        </div>
                        <p className="menu-card-desc">{item.description}</p>
                      </div>

                      <div className="menu-card-bottom">
                        <div className="menu-price-block">
                          <span className="menu-price">{item.price} ₽</span>
                          {item.volume && <span className="menu-volume">{item.volume}</span>}
                        </div>

                        {qty === 0 ? (
                          <button
                            type="button"
                            className="btn btn-dark btn-sm"
                            onClick={() => updateQty(item.id, 1)}
                          >
                            <Plus size={15} aria-hidden="true" /> В заказ
                          </button>
                        ) : (
                          <div className="qty-control" aria-label={`Количество: ${item.name}`}>
                            <button
                              type="button"
                              className="qty-btn"
                              onClick={() => updateQty(item.id, -1)}
                              aria-label={`Уменьшить количество ${item.name}`}
                            >
                              <Minus size={14} />
                            </button>
                            <span className="qty-value">{qty}</span>
                            <button
                              type="button"
                              className="qty-btn"
                              onClick={() => updateQty(item.id, 1)}
                              aria-label={`Увеличить количество ${item.name}`}
                            >
                              <Plus size={14} />
                            </button>
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            <p className="menu-note">
              * Представлен базовый ассортимент. Актуальное наличие десертов на витрине и цены
              подтверждаются бариста при оформлении заказа.
            </p>
          </div>
        </section>

        <section id="about" className="section about-section">
          <div className="container">
            <span className="section-eyebrow">О месте</span>
            <h2 className="section-title">Уютная точка в ЖК «Панорама»</h2>
            <p className="section-subtitle">
              Кофейня-кондитерская для жителей района и гостей, направляющихся в парк Галицкого.
            </p>

            <div className="features-grid">
              <article className="feature-card">
                <div className="feature-icon">
                  <MapPin size={20} aria-hidden="true" />
                </div>
                <h3>По пути в парк</h3>
                <p>
                  Удобно зайти за стаканчиком кофе или десертом с собой перед прогулкой по парку
                  Краснодар.
                </p>
              </article>

              <article className="feature-card">
                <div className="feature-icon">
                  <Clock size={20} aria-hidden="true" />
                </div>
                <h3>С 08:00 до 23:00</h3>
                <p>
                  Открываемся рано для тех, кто спешит на работу, и работаем допоздна для вечерних
                  встреч.
                </p>
              </article>

              <article className="feature-card">
                <div className="feature-icon">
                  <Coffee size={20} aria-hidden="true" />
                </div>
                <h3>Напитки и выпечка</h3>
                <p>
                  Классический эспрессо-бар, сезонные авторские напитки и свежая кондитерская
                  витрина каждый день.
                </p>
              </article>
            </div>
          </div>
        </section>

        <section id="contacts" className="section contacts-section">
          <div className="container">
            <span className="section-eyebrow">Контакты и маршрут</span>
            <h2 className="section-title">Ждём вас в «Локация Кофе»</h2>
            <p className="section-subtitle">
              Звоните, пишите ВКонтакте или стройте маршрут в удобном навигаторе.
            </p>

            <div className="contacts-grid">
              <div className="contact-list">
                <div className="contact-item">
                  <MapPin size={22} aria-hidden="true" />
                  <div>
                    <span className="contact-item-label">Адрес</span>
                    <span className="contact-item-value">
                      г. Краснодар, ул. имени Жлобы, 139 (ЖК «Панорама»)
                    </span>
                  </div>
                </div>

                <div className="contact-item">
                  <Phone size={22} aria-hidden="true" />
                  <div>
                    <span className="contact-item-label">Телефон</span>
                    <a href="tel:+79649312097" className="contact-item-value">
                      +7 (964) 931-20-97
                    </a>
                  </div>
                </div>

                <div className="contact-item">
                  <Clock size={22} aria-hidden="true" />
                  <div>
                    <span className="contact-item-label">Режим работы</span>
                    <span className="contact-item-value">Ежедневно, 08:00 – 23:00</span>
                  </div>
                </div>

                <div className="contact-links">
                  <a
                    href="https://yandex.ru/maps/?text=Краснодар%20ул.%20Жлобы%20139%20Локация%20Кофе"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-outline-light btn-sm"
                  >
                    Открыть в Яндекс Картах <ExternalLink size={14} aria-hidden="true" />
                  </a>
                  <a
                    href="https://www.google.com/maps/search/?api=1&query=Краснодар+ул.+Жлобы+139+Локация+Кофе"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-outline-light btn-sm"
                  >
                    Открыть в Google Картах <ExternalLink size={14} aria-hidden="true" />
                  </a>
                  <a
                    href="https://vk.com/public212635061"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-outline-light btn-sm"
                  >
                    Группа ВКонтакте <ExternalLink size={14} aria-hidden="true" />
                  </a>
                </div>
              </div>

              <div className="location-box">
                <h3>Предзаказ к вашему приходу</h3>
                <p>
                  Если вы идёте с прогулки или торопитесь утром, соберите заказ на сайте — мы
                  приготовим напитки и упакуем десерты к выбранному времени.
                </p>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setIsDrawerOpen(true)}
                >
                  <Sparkles size={16} aria-hidden="true" /> Открыть корзину предзаказа
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container footer-inner">
          <span>© {new Date().getFullYear()} Локация Кофе · Краснодар, ул. им. Жлобы, 139</span>
          <span>Ежедневно с 08:00 до 23:00</span>
        </div>
      </footer>

      {isDrawerOpen && (
        <div
          className="drawer-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="drawer-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeDrawer();
          }}
        >
          <div className="drawer">
            <div className="drawer-header">
              <h2 id="drawer-title" className="drawer-title">
                Предзаказ с собой
              </h2>
              <button
                type="button"
                className="icon-btn"
                onClick={closeDrawer}
                aria-label="Закрыть корзину"
              >
                <X size={18} />
              </button>
            </div>

            <div className="drawer-body">
              {orderResult ? (
                <div className="order-success" role="status">
                  <strong>Заявка {orderResult.orderId} принята</strong>
                  <p style={{ margin: '8px 0 0' }}>{orderResult.message}</p>
                </div>
              ) : cartItems.length === 0 ? (
                <p style={{ color: 'var(--text-secondary)' }}>
                  Корзина пока пуста. Выберите напитки или десерты в разделе меню.
                </p>
              ) : (
                <>
                  <div style={{ marginBottom: '24px' }}>
                    {cartItems.map((item) => (
                      <div key={item.id} className="cart-item">
                        <div>
                          <div className="cart-item-name">{item.name}</div>
                          <div className="cart-item-price">
                            {item.price} ₽ × {item.quantity} = {item.price * item.quantity} ₽
                          </div>
                        </div>
                        <div className="qty-control">
                          <button
                            type="button"
                            className="qty-btn"
                            onClick={() => updateQty(item.id, -1)}
                            aria-label={`Уменьшить ${item.name}`}
                          >
                            <Minus size={14} />
                          </button>
                          <span className="qty-value">{item.quantity}</span>
                          <button
                            type="button"
                            className="qty-btn"
                            onClick={() => updateQty(item.id, 1)}
                            aria-label={`Увеличить ${item.name}`}
                          >
                            <Plus size={14} />
                          </button>
                          <button
                            type="button"
                            className="qty-btn"
                            onClick={() => updateQty(item.id, -item.quantity)}
                            aria-label={`Удалить ${item.name}`}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <form id="preorder-form" onSubmit={handleSubmitOrder} noValidate>
                    <div className="form-group">
                      <label htmlFor="customer-name" className="form-label">
                        Ваше имя *
                      </label>
                      <input
                        id="customer-name"
                        type="text"
                        className={`form-input ${fieldErrors.name ? 'invalid' : ''}`}
                        placeholder="Например, Анна"
                        value={customerName}
                        onChange={(e) => {
                          setCustomerName(e.target.value);
                          if (fieldErrors.name) setFieldErrors((p) => ({ ...p, name: undefined }));
                        }}
                        required
                      />
                      {fieldErrors.name && (
                        <div className="form-error" role="alert">
                          {fieldErrors.name}
                        </div>
                      )}
                    </div>

                    <div className="form-group">
                      <label htmlFor="customer-phone" className="form-label">
                        Телефон *
                      </label>
                      <input
                        id="customer-phone"
                        type="tel"
                        className={`form-input ${fieldErrors.phone ? 'invalid' : ''}`}
                        placeholder="+7 (999) 000-00-00"
                        value={phone}
                        onChange={(e) => {
                          setPhone(e.target.value);
                          if (fieldErrors.phone) setFieldErrors((p) => ({ ...p, phone: undefined }));
                        }}
                        required
                      />
                      {fieldErrors.phone && (
                        <div className="form-error" role="alert">
                          {fieldErrors.phone}
                        </div>
                      )}
                    </div>

                    <div className="form-group">
                      <label htmlFor="pickup-time" className="form-label">
                        Когда заберёте
                      </label>
                      <select
                        id="pickup-time"
                        className="form-input"
                        value={pickupTime}
                        onChange={(e) => setPickupTime(e.target.value)}
                      >
                        <option value="Через 15 минут">Через 15 минут</option>
                        <option value="Через 30 минут">Через 30 минут</option>
                        <option value="Через 1 час">Через 1 час</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label htmlFor="order-comment" className="form-label">
                        Пожелания (молоко, сироп, без сахара)
                      </label>
                      <textarea
                        id="order-comment"
                        rows={2}
                        className="form-input"
                        placeholder="Например: капучино на овсяном молоке"
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                      />
                    </div>

                    {formError && (
                      <div className="form-error" role="alert">
                        {formError}
                      </div>
                    )}
                  </form>
                </>
              )}
            </div>

            {cartItems.length > 0 && !orderResult && (
              <div className="drawer-footer">
                <div className="total-row">
                  <span>Итого</span>
                  <span>{totalPrice} ₽</span>
                </div>
                <button
                  type="submit"
                  form="preorder-form"
                  className="btn btn-primary"
                  style={{ width: '100%' }}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Отправляем заявку...' : 'Оформить предзаказ'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

export default App;
