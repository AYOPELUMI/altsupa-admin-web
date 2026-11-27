export const API_KEYS = {
  PRODUCT: {
    PRODUCT: "product",
    PRODUCT_STATS: "product/stats",
    PRODUCT_BULK: "product/bulk"
  },
  STATUE: {
    STATUES: "work-requests/requests/all/statuses",
    // MY_STATUES: "blocks/my-blocks/all",
  },
  VENDOR: {
    VENDORS: "/vendor",
    VENDOR: "vendor",
    VENDOR_BULK: "vendor/bulk"
    // MY_STATUES: "blocks/my-blocks/all",
  },
  TRANSACTION: {
    TRANSACTION: "payment",
  },
  TECHNICIAN: {
    TECHNICIANS: "/technicians",
    // MY_STATUES: "blocks/my-blocks/all",
  },
  CATEGORY: {
    CATEGORIES: "/category/all",
    CATEGORY: "category",
    CATEGORY_BULK: "category/bulk",
    // MY_STATUES: "blocks/my-blocks/all",
  },
  SERVICE: {
    SERVICES: "service",
  },
  POWER: {
    POWERCATEGORY: "power-category",
    POWERCHARGES: "power-charges",
  },
  PAYMENT: {
    PAYMENTCATEGORY: "payment-category",
    ALL_BANKS: "payment/all-banks",
    VERIFY_BANK: "payment/verify-bank-detail",
  },
  USER: {
    ALLUSER: "users",
    CREATEUSER: "users/invite",
    RESETPASSWORDADMIN: "users/reset-password/admin",
    ONBOARDING_SOURCE: "users/onboarding-sources",
    USER_BULK: "users/bulk"
  },
  APPUSER: {
    CREATEUSER: "users/invite/app-user",
    ALLAPPUSER: "users/app-users"
  },
  KYC: {
    CREATEKYC: "kyc/admin",
    KYC: "/kyc",
    BVN_INITIATE: (userId: string) => `Kyc/admin/${userId}/bvn-initiate`,
    BVN_VERIFY_OTP: (userId: string) => `Kyc/admin/bvn-verify-otp`,
    BVN_AND_BANK_ACCOUNTS: (userId: string | number) => `Kyc/admin/${userId}/bvn-and-bank-accounts`
  },
  ROLE: {
    ROLE: "roles",
    ROLE_BULK: "roles/bulk",
    ROLE_BY_NAME: (name: string) => `roles/by-name/${name}`,
  },
  NOTIFICATION: {
    NOTIFICATION: "notification",
  },
  BILL: {
    ALLBILLS: "bills",
    MYBILLS: "bills/my-bills/all",
  },
  AUTH: {
    LOGIN: "auth/admin/login",
    RESEND_2FA_OTP: "auth/resend-2fa-otp",
    VERIFY_2FA: "auth/admin/verify-2fa",
    RESEND_EMAIL_OTP: "auth/resend-confirmation-otp",
    CONFIRM_EMAIL: "auth/confirm-email"
  },
  CHANNEL: {
    CHANNELS: "channels",
    CHANNELIMAGE: "channels/image"
  },
  TAG_CATEGORY: {
    TAG_CATEGORY: "tag-category",
    TAG_CATEGORY_BULK: "tag-category/bulk",
  },
  DASHBOARD: {
    DASHBOARD: "dashboard",
    DASHBOARD_STATS: "dashboard/user"
  },
  APPSETTINGS: {
    APPSETTINGS: "appsettings",
    PLATFORM_FEE: "appsettings/platform-fee",
    CALCULATE_PLATFORM_FEE: "appsettings/platform-fee/calculate",
    CREDIT_CHECK_EXPIRY: "Appsettings/credit-check-expiry"
  },
  CREDIT_CHECK: {
    CREDIT_CHECKS: "credit-check",
    MY_CREDIT_CHECKS: "my-credit-checks",
    CORE_BANKING_INITIATE: "statements/core-banking/initiate",
    STATEMENT_CREDIT_CHECK: (requestId: string | number) => `credit-check/statements/${requestId}`,
    DOWNLOAD_STATEMENT: (requestId: string | number) => `credit-check/statements/${requestId}/download`,
    STATEMENT_ANALYSIS: (requestId: string | number) => `credit-check/statements/${requestId}/analysis`,
    AFFORDABILITY_ANALYSIS_BY_REQUEST: (requestId: string | number) => `credit-check/statements/${requestId}/affordability-analysis`,
    EXPIRE_CREDIT_CHECK: (creditCheckId: string | number) => `credit-check/${creditCheckId}/expire`,
    EXPIRE_STATEMENT_WORKFLOW: (requestId: string | number) => `credit-check/statements/${requestId}/expire`,
    CHANNEL_ELIGIBILITIES: (creditCheckId: string | number) => `credit-check/${creditCheckId}/channel-eligibilities`,
    RECALCULATE_CHANNEL_ELIGIBILITIES: (creditCheckId: string | number) => `credit-check/${creditCheckId}/channel-eligibilities/recalculate`,
    LIMIT_REPORT: (creditCheckId: string | number) => `credit-check/${creditCheckId}/limit-report`,
    USER_CHECK: (userId: string | number) => `internal/credit-check/${userId}/check`,
    VERIFY_ACCOUNT: (userId: string | number) => `internal/credit-check/${userId}/verify-account`,
    VIA_BANK_ACCOUNT: (userId: string | number) => `internal/credit-check/${userId}/via-bank-account`,
    FILE_UPLOAD: (userId: string | number) => `internal/credit-check/${userId}/via-file-upload`,
    USER_CREDIT_CHECKS: (userId: string | number) => `internal/credit-check/user/${userId}`,
    RETRY: (userId: string | number) => `internal/credit-check/${userId}/retry`,
    MANUAL_STATEMENT_REVIEW_QUEUE: "internal/credit-check/manual-statements/review-queue",
    APPROVE_MANUAL_STATEMENT_REVIEW: (requestId: string | number) => `internal/credit-check/manual-statements/${requestId}/approve`,
    REJECT_MANUAL_STATEMENT_REVIEW: (requestId: string | number) => `internal/credit-check/manual-statements/${requestId}/reject`,
    CHANNEL_MANUAL_STATEMENT_REVIEW_QUEUE: (channelId: string | number) => `internal/credit-check/manual-statements/review-queue?channelId=${channelId}`,
    CHANNEL_APPROVE_MANUAL_STATEMENT_REVIEW: (channelId: string | number, requestId: string | number) =>
      `internal/credit-check/manual-statements/${requestId}/approve?channelId=${channelId}`,
    CHANNEL_REJECT_MANUAL_STATEMENT_REVIEW: (channelId: string | number, requestId: string | number) =>
      `internal/credit-check/manual-statements/${requestId}/reject?channelId=${channelId}`,
    BUSINESS_REVIEW_QUEUE: "internal/credit-check/business-review-queue",
    APPROVE_BUSINESS_REVIEW: (requestId: string | number) =>
      `internal/credit-check/business-reviews/${requestId}/approve`,
    REJECT_BUSINESS_REVIEW: (requestId: string | number) =>
      `internal/credit-check/business-reviews/${requestId}/reject`,
    BUSINESS_DOCUMENT: (requestId: string | number, documentIndex: number) =>
      `credit-check/statements/${requestId}/business-documents/${documentIndex}`
  },
  LOAN_APPLICATION: {
    LOAN_APPLICATIONS: "loan-application",
    LOAN_APPLICATION: "loan-application",
    USER_LOAN_APPLICATION: "loan-application/user-application",
    PROFORMA_INVOICE: "loan-application/proforma-invoice",
    REPAYMENT_DATA: "loan-application/repayment-data",
    VERIFY_REQUIREMENT: "loan-application/requirements/payment",
    REQUIREMENT: "loan-application/requirements",
    REPAYMENT_ACCOUNT_ADMIN: (id: string | number) =>
      `loan-application/${id}/repayment-account/admin`,
    BY_CREATOR: "loan-application/by-creator",
    ADMIN_EQUITY_CONTRIBUTION: (userId: string | number, applicationId: string | number) =>
      `internal/loan-application/${userId}/${applicationId}/equity-contribution`
  },
  PROFILE: {
    PROFILE_PICTURE: "profile/profile-picture"
  },
  REPAYMENT_SCHEDULE: {
    ALL_SCHEDULES: "repayment-schedule/all",
    USER_REPAYMENT_SCHEDULE: "repayment-schedule/user",
    LOAN_REPAYENT_SCHEDULE: "repayment-schedule/loan-application",
    SCHEDULE: "repayment-schedule"
  },
  FACILITY_IMPORT: {
    IMPORTS: "internal/facility-imports",
    TEMPLATE: "internal/facility-imports/template",
    DETAIL: (id: string | number) => `internal/facility-imports/${id}`,
    APPROVE: (id: string | number) => `internal/facility-imports/${id}/approve`,
    REJECT: (id: string | number) => `internal/facility-imports/${id}/reject`,
  },
  REFERRAL: {
    REFERRAL: "referral"
  },

  AUDIT_LOGS: {
    AUDIT_LOGS: "audit-logs"
  },
  LOAN_APPROVAL: {
    LOAN_APPROVAL: "loan-approval"
  },
  SELF_REQUEST: {
    ALTREQUEST: (userId: string | number, channelName: string) => `internal/self-request/${userId}/${channelName}`,
    NONALTREQUEST: (userId: string | number, channelName: string) => `internal/self-request/${userId}/${channelName}`,
    CONFIRMREQUEST: (userId: string | number, id: string | number) => `internal/self-request/${userId}/${id}/confirm`,
    CARTCONFIRMREQUEST: (userId: string | number) => `internal/cart/${userId}/checkout/confirm`,
    ADDTOCART: (userId: string | number) => `internal/cart/${userId}/add`,
    CHECKOUT: (userId: string | number) => `internal/cart/${userId}/checkout`,
    CLEARCART: (userId: string | number) => `internal/cart/${userId}/clear-cart`,
    GETUSERCART: (userId: string | number) => `internal/cart/${userId}/me`
  },
  BULK_OPERATIONS: {
    ACCOUNTS: "bulk-operation/accounts"
  },
  BANK_CREDIT_LIMIT_ASSIGNMENT: {
    ASSIGNMENTS: "bank-credit-limit-assignments",
    BY_EMAIL: "bank-credit-limit-assignments/by-email",
    BULK_BY_EMAIL: "bank-credit-limit-assignments/bulk-by-email",
    BULK_APPROVE: "bank-credit-limit-assignments/bulk-approve",
    DETAIL: (id: string | number) => `bank-credit-limit-assignments/${id}`,
    APPROVE: (id: string | number) => `bank-credit-limit-assignments/${id}/approve`,
    REJECT: (id: string | number) => `bank-credit-limit-assignments/${id}/reject`,
  },
  RELATION_MANAGER: {
    ASSIGN_USERS: "relation-manager/assign",
    USERS: "relation-manager/my-users"
  },
  PUBLIC: {
    APPROVAL_DOC: "public/approval-doc"
  },
  PERMISSION: {
    ALL_PERMISSIONS: "permissions"
  },
  WALLET: {
    VIRTUAL_WALLET: "virtual-wallet",
    FUND_WALLET: "virtual-wallet/fund",
    APPROVE_TRANSACTION: (transactionId: string | number) => `virtual-wallet/fund/${transactionId}/approve`,
    WALLET_TRANSACTIONS: "virtual-wallet/transactions",
    APPROVED_AMOUNT_SUMMARY: "virtual-wallet/transactions/approved-summary"
  },
  APPROVAL_DOCUMENT: {
    APPROVAL_DOCUMENT: (id: string | number, type: string) => `approval-documents/${id}/${type}`
  },
  CREDIT_POLICY: {
    CREDIT_POLICY: "credit-policy-configuration"
  }

} as const;
