export type CheckoutStatus = "DRAFT" | "ACTIVE" | "CLAIMED" | "APPLICATION_SUBMITTED" |
  "FINANCING_APPROVED" | "AWAITING_CHANNEL_APPROVAL" | "CHANNEL_APPROVED" |
  "AWAITING_EQUITY" | "READY_FOR_DISBURSEMENT" | "COMPLETED" | "EXPIRED" |
  "CANCELLED" | "CHANNEL_REJECTED" | "FINANCING_REJECTED" | "ABANDONED";

export interface PartnerCheckoutItem {
  id: number; reference?: string; name: string; description?: string;
  quantity: number; unitPrice: number; totalPrice: number;
}

export interface PartnerCheckout {
  id: number; checkoutNumber: string; publicToken: string; checkoutUrl: string;
  channelId: number; channelName: string; partnerReference?: string; currency: "NGN";
  purchaseAmount: number; customerEmail?: string; customerPhone?: string;
  claimedByUserId?: number; loanApplicationId?: number; kind: "DIRECT_CHECKOUT" | "SHAREABLE_INVOICE";
  source: "DASHBOARD" | "API"; status: CheckoutStatus; expiresAt: string;
  items: PartnerCheckoutItem[]; createdAt: string;
}

export interface PartnerSummary {
  activeCheckouts: number; pendingOrderApprovals: number; facilityApplications: number;
  checkoutValue: number; approvedFacilityValue: number;
}
export interface PartnerMember { id: number; userId: number; userName: string; email: string; status: string; permissions: string[] }
export interface PartnerApiKey { id: number; name: string; keyPrefix: string; environment: "TEST" | "LIVE"; scopes: string[]; lastUsedAt?: string; revokedAt?: string; secretKey?: string }
