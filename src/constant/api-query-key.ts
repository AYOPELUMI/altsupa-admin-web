export const QUERY_KEYS = {
  SUBSCRIBTION_PLANS: "subscription-plans",
  SUBSCRIBTION_FEATURES: "subscription-features",
  SUBSCRIBTION_SUBSCRIBERS: "subscription-subscribers",
  BLOCKS: "blocks",
  MY_BLOCKS: "my-blocks",
  UNITS: "units",
  MYUNITS: "my-units",
  UNIT: "unit",
  FACILITY: "facility",
  MYFACILITIES: "my-facilities",
  SERVICES: "services",
  READ_METER: "read-meter",
  VERIFY_METER: "verify-meter",
  PAYMENT_REQUISITION: "payment-requisition",
  UNIT_REPORT: "unit-report",
  WORKORDERS: "workorders",
  MYWORKORDERS: "my-work-orders",
  VENDOR: "vendor",
  NOTIFICATIONS: "notifications",

  //vemdor
  ALLVENDORS: "vendors",
  VENDOR_PRODUCTS: "vendor-products",
  WOSTATUSES: "work-order-statuses",
  TECHNICIANS: "technicians",
  CATEGORIES: "categories",
  POWER: "power-type",
  POWER_APPORTIONMENT: "power-apportionment",
  POWER_TYPE: "power-type",
  ALLROLES: "all-roles",
  ALLBILLS: "all-bills",
  MYBILLS: "my-bills",

  ALLUSERS: "all-users",
  USER: "user",
  ROLEUSER: "role-user",
  ONBOARDING_SOURCE: "onaboarding_source",

  kYC: "kyc",
  KYC_BANK_ACCOUNTS: "kyc-bank-accounts",

  ROLE: "role",
  AROLE: "a-role",
  ROLE_BY_NAME: "role-by-name",

  ALLCHANNELS: "all-channels",
  CHANNEL: "a-channel",

  ALLCATEGORIES: "all-categories",
  CATEGORY: "category",

  ALLPRODUCTS: "all-products",
  PRODUCT: "product",
  PRODUCTIMAGE: "product-image",
  PRODUCT_STATS: "product-stats",

  ALLTAGCATEGORIES: "all-tag-categories",
  TAG_CATEGORY: "tag-category",

  TRANSACTION: "transaction",
  ALLTRANSACTIONS: "all-transactions",
  TRANSACTIONREFERENCE: "transaction-reference",
  TRANSACTONANALYTICS: "transaction-analytics",

  //Credit-checks
  CREDIT_CHECKS: "all-credit-checks",
  CREDIT_CHECK: "credit-check",
  MY_CREDIT_CHECK: "my-credit-checks",
  USER_CREDIT_CHECK: "user-credit-checks",
  MANUAL_STATEMENT_REVIEW_QUEUE: "manual-statement-review-queue",
  CHANNEL_MANUAL_STATEMENT_REVIEW_QUEUE: "channel-manual-statement-review-queue",
  BUSINESS_CREDIT_CHECK_REVIEW_QUEUE: "business-credit-check-review-queue",


  //loan-applications
  ALL_LOAN_APPLICATIONS: "all-loan-applications",
  LOAN_APPLICATIONS: "loan-application",
  USER_LOAN_APPLICATIONS: "user-loan-applications",
  VERIFY_REQUIREMENT: "loan-application/requirements/payment",
  VERIFY_LOAN_APPLICATION_REQUIREMENT: "verify-loan-application-requirements",


  //Daashboard stats
  DASHBOARD_STATS: "dashboard-stats",

  //repayment schedules
  ALL_REPAYMENT_SCHEDULES: "all-repayment-schedules",
  A_REPAYMENT_SCHEDULE: "a-repayment-schedule",
  LOAN_REPAYMENT_SCHEDULE: "loan-application-schedules",
  USER_REPAUMENT_SCHEDULES: "user_repayment_schedules",
  PENDING_REPAYMENTS: "pending-repayment-approvals",

  //referral
  ALL_REFERRALS: "all-reerrals",
  REFERRAL: "a-referral",


  //audit-logs
  ALL_AUDIT_LOGS: "all-audit-logs",
  AUDIT_LOG: "audit-log",

  //banks
  ALL_BANKS: "all-banks",

  //my requests (loan applications created by authenticated user on behalf of others)
  MY_REQUESTS: "my-requests",

  //relation manager
  RELATION_MANAGER_USERS: "relation-managers-users",

  //permissions
  ALLPERMISSIONS: "all-permissions",

  USER_CART: "user-cart",

  //virtual wallet
  VIRTUAL_WALLET: "virtual-wallet",
  WALLET_TRANSACTIONS: "wallet-transactions",
  APPROVED_WALLET_AMOUNT_SUMMARY: "approved-wallet-amount-summary",

  CREDIT_POLICIES: "credit-policies",
  CREDIT_POLICY: "credit-policy"
} as const;
