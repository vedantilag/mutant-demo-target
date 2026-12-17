export function calculateDiscount(price: number, isVip: boolean): number {
  if (price <= 0) {
    throw new Error("Price must be positive");
  }

  let discountRate = 0;
  if (price >= 100) {
    discountRate = 0.1;
  }
  if (isVip) {
    discountRate += 0.15;
  }
  if (discountRate > 0.2) {
    discountRate = 0.2;
  }

  return Number((price * (1 - discountRate)).toFixed(2));
}

export function isEligibleForFreeShipping(total: number, itemCount: number): boolean {
  if (total >= 50 || itemCount >= 5) {
    return true;
  }
  return false;
}
