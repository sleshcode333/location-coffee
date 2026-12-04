export interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

export interface PreorderPayload {
  customerName: string;
  phone: string;
  pickupTime: string;
  comment: string;
  items: OrderItem[];
  total: number;
}

export interface OrderResult {
  ok: boolean;
  mode: 'webhook' | 'demo';
  orderId: string;
  message: string;
}

const STORAGE_KEY = 'location_coffee_last_preorder';

/**
 * Отправка предзаказа.
 * Если задана переменная окружения VITE_ORDER_WEBHOOK_URL, отправляет реальный POST-запрос.
 * В противном случае честно работает в демонстрационном режиме с сохранением в localStorage.
 */
export async function submitPreorder(payload: PreorderPayload): Promise<OrderResult> {
  const webhookUrl = import.meta.env.VITE_ORDER_WEBHOOK_URL as string | undefined;
  const orderId = `LC-${Date.now().toString().slice(-5)}`;

  if (webhookUrl) {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId, ...payload }),
    });

    if (!response.ok) {
      throw new Error('Не удалось отправить заказ. Пожалуйста, позвоните нам напрямую.');
    }

    return {
      ok: true,
      mode: 'webhook',
      orderId,
      message: `Заказ ${orderId} передан бариста. Ждём вас к ${payload.pickupTime}.`,
    };
  }

  // Демо-режим: имитация сетевой задержки и сохранение в localStorage без ложной отправки
  await new Promise((resolve) => setTimeout(resolve, 450));
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ orderId, createdAt: new Date().toISOString(), ...payload })
    );
  } catch {
    // Игнорируем ошибки квоты localStorage
  }

  return {
    ok: true,
    mode: 'demo',
    orderId,
    message: `Демо-заявка ${orderId} сформирована (для приёма реальных заказов нужно подключить Telegram-бот или Webhook).`,
  };
}
