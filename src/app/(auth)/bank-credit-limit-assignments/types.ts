export type BankCreditLimitAssignmentStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface BankChannelLimit {
  id: number;
  channelId: number;
  channelName: string;
  eligibleAmount: number;
  rawEligibleAmount: number;
  channelMinimumAmount: number;
  channelMaximumAmount: number;
  isEligible: boolean;
  reason: string;
  creditLimitSource: "BANK_ASSIGNED";
  affordabilityWaived: boolean;
  expiryDate: string;
}

export interface BankCreditLimitAssignment {
  id: number;
  userId: number;
  userEmail: string;
  userName: string;
  eligibleAmount: number;
  isClean: boolean;
  creditScore: number;
  expiresAt: string;
  reason: string;
  sourceReference: string | null;
  status: BankCreditLimitAssignmentStatus;
  requestedByUserId: number;
  requestedByName: string;
  reviewedByUserId: number | null;
  reviewedByName: string | null;
  reviewComment: string | null;
  reviewedAt: string | null;
  creditStatusId: number | null;
  creditCheckId: number | null;
  createdAt: string;
  updatedAt: string;
  channelLimits: BankChannelLimit[];
}

export interface BankCreditLimitAssignmentList {
  data: BankCreditLimitAssignment[];
  pagination: {
    currentPage: number;
    pageSize: number;
    totalCount: number;
    totalPages: number;
    hasPrevious: boolean;
    hasNext: boolean;
  };
}

export type BulkApprovalErrorCode =
  | "NOT_FOUND"
  | "CONFLICT"
  | "BAD_REQUEST"
  | "INTERNAL_ERROR";

export interface BulkApprovalResultItem {
  assignmentId: number;
  success: boolean;
  status: string | null;
  creditStatusId: number | null;
  creditCheckId: number | null;
  errorCode: BulkApprovalErrorCode | null;
  errorMessage: string | null;
}

export interface BulkApprovalResult {
  requestedCount: number;
  approvedCount: number;
  failureCount: number;
  results: BulkApprovalResultItem[];
}

export interface ExistingUserLimitAssignmentInput {
  email: string;
  eligibleAmount: number;
  isClean: boolean;
  creditScore: number;
  expiresAt?: string;
  reason?: string;
  sourceReference?: string;
}

export type BulkCreationErrorCode =
  | "USER_NOT_FOUND"
  | "VALIDATION_ERROR"
  | "DUPLICATE_EMAIL"
  | "CONFLICT"
  | "INTERNAL_ERROR";

export interface BulkCreationResultItem {
  index: number;
  email: string;
  success: boolean;
  userId: number | null;
  assignmentId: number | null;
  status: "PENDING" | null;
  errorCode: BulkCreationErrorCode | null;
  errorMessage: string | null;
}

export interface BulkCreationResult {
  requestedCount: number;
  createdCount: number;
  failureCount: number;
  results: BulkCreationResultItem[];
}
