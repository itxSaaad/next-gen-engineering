export function calculateTotal(lines, currency, discountPolicy) {
  if (!Array.isArray(lines) || !currency) throw new Error('Invalid order');
  let subtotal = 0;
  for (const line of lines) {
    if (line.currency !== currency || !Number.isSafeInteger(line.quantity) ||
        line.quantity < 0 || !Number.isSafeInteger(line.unitPrice) || line.unitPrice < 0) {
      throw new Error('Invalid line');
    }
    subtotal += line.quantity * line.unitPrice;
    if (!Number.isSafeInteger(subtotal)) throw new Error('Order too large');
  }
  const discount = discountPolicy(subtotal);
  if (!Number.isSafeInteger(discount) || discount < 0 || discount > subtotal) {
    throw new Error('Invalid discount');
  }
  return { currency, subtotal, discount, total: subtotal - discount };
}

export function thresholdDiscount(subtotal) {
  return subtotal >= 10000 ? 500 : 0;
}

export function createCheckout({ repository, discountPolicy }) {
  return async function checkout(lines, currency) {
    const order = calculateTotal(lines, currency, discountPolicy);
    const id = await repository.save(order);
    return { id, ...order };
  };
}
