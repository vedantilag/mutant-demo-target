export interface CartItem {
  price: number;
  qty: number;
}

export function calculateCartTotal(items: CartItem[], taxRate = 0.1): number {
  if (items.length === 0) return 0;

  let subtotal = 0;
  for (const item of items) {
    if (item.price < 0 || item.qty <= 0) {
      throw new Error("Invalid cart item");
    }
    subtotal += item.price * item.qty;
  }

  if (subtotal >= 500) {
    subtotal *= 0.9; // 10% bulk discount
  }

  return Math.round(subtotal * (1 + taxRate) * 100) / 100;
}
