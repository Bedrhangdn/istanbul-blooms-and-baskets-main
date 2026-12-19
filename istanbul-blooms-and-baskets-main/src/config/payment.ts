/**
 * Payment configuration.
 *
 * Card payments stay OFF until a real provider is connected. To go live with a Turkish
 * provider (iyzico or PayTR):
 *   1. Store the provider's API key / secret as server secrets (never in this file).
 *   2. Add a server function that creates the provider's checkout session for an order and a
 *      server route under src/routes/api/public/ that verifies the provider's signed callback
 *      and sets orders.payment_status = 'paid'.
 *   3. Allow 'card' in the place_order database routine and set `cardProvider` below.
 * Orders are never marked as paid from the browser.
 */
export type CardProvider = "iyzico" | "paytr";

export const paymentConfig: { currency: "TRY"; cardProvider: CardProvider | null } = {
  currency: "TRY",
  cardProvider: null,
};

export type PaymentMethod = "bank_transfer" | "cash_on_delivery" | "card";

export function isPaymentMethodAvailable(method: PaymentMethod): boolean {
  if (method === "card") return paymentConfig.cardProvider !== null;
  return true;
}
