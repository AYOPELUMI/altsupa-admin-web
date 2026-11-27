export type AffordabilityAction = "minimum" | "decline";

export interface CreditPolicyRules {
  requireCreditHistory: boolean;
  requireSalary: boolean;
  salaryLimitRatio: number;
  cashflowLimitRatio: number;
  minSalaryPayments: number;
  minimumCreditScore: number;
  minimumCreditLimit: number;
  maximumCreditLimit: number;
  expenseOverInflowPenaltyThreshold: number;
  expenseOverInflowPenalty: number;
  maxExpenseOverInflowRatio: number;
  blockGambling: boolean;
  maxGamblingRate: number;
  maxBettingTransactions: number;
  blockAccountSweep: boolean;
  minAccountActivity: number;
  maxInflowIrregularity: number;
  inflowIrregularityPenalty: number;
  maxLoanToInflowRate: number;
  repaymentBonusFactor: number;
  requireAffordabilitySuccess: boolean;
  affordabilityUnavailableAction: AffordabilityAction;
  minAffordabilityAmount: number;
  minAffordabilityCoverageRatio: number;
  affordabilityFailureAction: AffordabilityAction;
  capEligibleAmountByAffordability: boolean;
  affordabilityCapRatio: number;
  metadata: Record<string, unknown> | null;
}

export interface CreditPolicyConfiguration {
  id: number;
  name: string;
  // Backend may still return `productId` even when this is channel-scoped.
  channelId?: number | null;
  productId?: number | null;
  isDefault: boolean;
  isActive: boolean;
  isSystemGenerated: boolean;
  policy: CreditPolicyRules;
  createdAt: string;
  updatedAt: string;
}

export interface CreditPolicyPayload {
  name: string;
  channelId: number;
  productId: number | null;
  isDefault: boolean;
  isActive: boolean;
  policy: CreditPolicyRules;
}

export const DEFAULT_CREDIT_POLICY_RULES: CreditPolicyRules = {
  requireCreditHistory: true,
  requireSalary: false,
  salaryLimitRatio: 0.3,
  cashflowLimitRatio: 0.2,
  minSalaryPayments: 3,
  minimumCreditScore: 0,
  minimumCreditLimit: 5000,
  maximumCreditLimit: 0,
  expenseOverInflowPenaltyThreshold: 1,
  expenseOverInflowPenalty: 0.2,
  maxExpenseOverInflowRatio: 0,
  blockGambling: false,
  maxGamblingRate: 0.05,
  maxBettingTransactions: 2147483647,
  blockAccountSweep: false,
  minAccountActivity: 0.1,
  maxInflowIrregularity: 0.5,
  inflowIrregularityPenalty: 0.1,
  maxLoanToInflowRate: 1,
  repaymentBonusFactor: 0.1,
  requireAffordabilitySuccess: false,
  affordabilityUnavailableAction: "minimum",
  minAffordabilityAmount: 0,
  minAffordabilityCoverageRatio: 0,
  affordabilityFailureAction: "minimum",
  capEligibleAmountByAffordability: false,
  affordabilityCapRatio: 1,
  metadata: null,
};
