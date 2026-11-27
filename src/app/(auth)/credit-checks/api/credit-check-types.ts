export type CreditCheckRecordType =
    | "CREDIT_ASSESSMENT"
    | "STATEMENT_PROCESSING";

export type CreditCheckStage =
    | "PENDING_STATEMENT_DOWNLOAD"
    | "PENDING_STATEMENT_ANALYSIS"
    | "PENDING_STATEMENT_ANALYSIS_RESULT"
    | "PENDING_MANUAL_REVIEW"
    | "CREDIT_DECISION_FAILED"
    | "EXPIRED";

export const CREDIT_CHECK_STAGE_LABELS: Record<CreditCheckStage, string> = {
    PENDING_STATEMENT_DOWNLOAD: "Downloading statement",
    PENDING_STATEMENT_ANALYSIS: "Pending statement analysis",
    PENDING_STATEMENT_ANALYSIS_RESULT: "Awaiting analysis result",
    PENDING_MANUAL_REVIEW: "Pending manual review",
    CREDIT_DECISION_FAILED: "Credit decision failed",
    EXPIRED: "Expired",
};

export interface CreditCheck {
    id: number | null;
    user: {
        id: number;
        firstName: string;
        lastName: string;
        email: string;
    };
    assessmentDate: string | Date;
    creditScore: number | null;
    eligibleAmount: number;
    status: "PENDING" | "COMPLETED" | "EXPIRED" | "FAILED";
    expiryDate: string | Date | null;
    unusedExpiresAt: string | Date | null;
    firstUsedAt: string | Date | null;
    isUsed: boolean;
    isExpired: boolean;
    createdAt: string | Date;
    updatedAt: string | Date;
    recordType: CreditCheckRecordType;
    statementProcessingRequestId: number | null;
    provider: string | null;
    currentStage: CreditCheckStage | null;
    referenceId?: string | null;
    errorClass?: string | null;
    failureReason?: string | null;
    statementPassword?: string | null;
    statementIdentity?: {
        expectedAccountName: string;
        extractedAccountName: string | null;
        extractedNameSource: string | null;
        matchStatus: "MATCHED" | "MISMATCH" | "UNAVAILABLE" | "NOT_EVALUATED" | "NOT_APPLICABLE";
        matchReason: string;
    } | null;
}

export const getCreditCheckStageLabel = (stage: CreditCheckStage | null) => {
    if (!stage) {
        return "-";
    }

    return CREDIT_CHECK_STAGE_LABELS[stage] ?? formatCreditCheckLabel(stage);
};

const formatCreditCheckLabel = (value: string) =>
    value
        .split("_")
        .filter(Boolean)
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join(" ");
