export type FacilityImportStatus = "PENDING" | "APPROVED" | "REJECTED";

export type PreviewRow = Record<string, unknown>;

export interface FacilityImportBatch {
  id: number;
  fileName: string;
  fileHash: string;
  facilityCount: number;
  scheduleCount: number;
  existingUserCount: number;
  newUserCount: number;
  totalRepaymentAmount: number;
  totalPaidAmount: number;
  totalOutstandingAmount: number;
  status: FacilityImportStatus;
  requestedByUserId: number;
  requestedByName: string;
  reviewedByUserId: number | null;
  reviewedByName: string | null;
  reviewComment: string | null;
  reviewedAt: string | null;
  createdAt: string;
  updatedAt: string;
  preview?: {
    facilities: PreviewRow[];
    repaymentSchedules: PreviewRow[];
  };
}

export interface FacilityImportList {
  data: FacilityImportBatch[];
  pagination: {
    page: number;
    pageSize: number;
    paginate: boolean;
    totalCount: number;
    totalPages: number;
  };
}
