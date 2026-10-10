/** Future server-only contract. No handler, checkout or webhook is active in RUN 01. */
export type VerifiedPurchaseConfirmation = {
  provider: 'kiwify';
  eventId: string;
  providerPurchaseId: string;
  userId: string;
  productId: string;
  status: 'paid' | 'refunded' | 'chargeback' | 'cancelled';
  amountCents: number;
  currency: 'BRL';
  occurredAt: string;
};
export interface FuturePurchaseProcessor {
  /** Verify provider authentication before parsing an event. Reject a missing/invalid signature. */
  verifyAuthenticity(rawBody: Uint8Array, headers: Headers): Promise<boolean>;
  /** Map only configured provider products to internal product IDs; never trust a browser price or user ID. */
  normalizeVerifiedEvent(rawBody: Uint8Array): Promise<VerifiedPurchaseConfirmation>;
  /** Atomic ledger + entitlement mutation, keyed by provider event/purchase IDs. Refunds revoke access. */
  applyIdempotently(event: VerifiedPurchaseConfirmation): Promise<{ duplicate: boolean; purchaseId: string }>;
}
