import { z } from 'zod';

// Shared sub-schemas (mirrors the edit schema)
const tenureRuleSchema = z.object({
    applicantType: z.string(),
    minTenorMonths: z.coerce.number().min(0),
    maxTenorMonths: z.coerce.number().min(0),
    maxLoanAmount: z.coerce.number().min(0),
    priority: z.coerce.number().min(0),
});

const markupRateSchema = z.object({
    minTenorMonths: z.coerce.number().min(0),
    maxTenorMonths: z.coerce.number().min(0),
    rate: z.coerce.number(),
    applicantType: z.string(),
    userRole: z.string(),
    priority: z.coerce.number(),
});

const requirementSchema = z.object({
    name: z.string().min(1, "Name is required"),
    description: z.string().min(1, "Description is required"),
    satisfaction: z.string().min(1, "Satisfaction type is required"),
    paymentType: z.string().optional(),
    amount: z.coerce.number().optional().nullable(),
    mandatory: z.boolean(),
    isActive: z.boolean().optional(),
    isEquityContribution: z.boolean().optional(),
}).superRefine((data, ctx) => {
    if (data.satisfaction === "PAYMENT") {
        if (!data.paymentType) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "Payment type is required for payment satisfaction",
                path: ["paymentType"],
            });
        }
        if (data.amount == null || data.amount <= 0) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: data.paymentType === "PERCENTAGE"
                    ? "Percentage is required and must be greater than zero"
                    : "Amount is required and must be greater than zero",
                path: ["amount"],
            });
        } else if (data.paymentType === "PERCENTAGE" && data.amount > 100) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "Percentage cannot exceed 100",
                path: ["amount"],
            });
        }
    }

    if (data.isEquityContribution) {
        if (data.satisfaction !== "PAYMENT") {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "Equity contribution must be payment-based",
                path: ["satisfaction"],
            });
        }
        if (!data.mandatory) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "Equity contribution must be mandatory",
                path: ["mandatory"],
            });
        }
        if (data.isActive !== true) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "Equity contribution must be active",
                path: ["isActive"],
            });
        }
    }
});

const requirementsSchema = z.array(requirementSchema).superRefine((requirements, ctx) => {
    const equityIndexes = requirements
        .map((requirement, index) => requirement.isEquityContribution ? index : -1)
        .filter((index) => index >= 0);
    if (equityIndexes.length > 1) {
        equityIndexes.forEach((index) => ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Only one requirement can be the equity contribution",
            path: [index, "isEquityContribution"],
        }));
    }
});

const configurationSchema = z.object({
    defaultMarkupRate: z.coerce.number(),
    minimumTenorMonths: z.coerce.number().min(0),
    maximumTenorMonths: z.coerce.number().min(0),
    maximumLoanAmount: z.coerce.number().min(0),
    minimumLoanAmount: z.coerce.number().min(0),
    requireOrderApprovalBeforeDisbursement: z.boolean().default(true),
    orderApprovalValidityMinutes: z.coerce.number().min(5).max(10080).default(2880),
});

export const channelCreateSchema = z.object({
    name: z.string().min(1, "Channel name is required"),
    slug: z.string().min(1, "Slug is required"),
    description: z.string().optional(),
    status: z.enum(["ACTIVE", "INACTIVE"]).default("ACTIVE"),
    isCartable: z.boolean().default(false),
    isExternalCheckoutEnabled: z.boolean().default(false),
    isListedOnMarketplace: z.boolean().default(true),
    allowDashboardInvoiceCreation: z.boolean().default(false),
    allowApiInvoiceCreation: z.boolean().default(false),
    featureFlag: z.boolean().default(false),
    self_request_require_invoice: z.boolean().default(false),
    isPlatformFeeBefore: z.boolean().default(false),
    image: z.instanceof(File).optional().nullable(),
    colors: z.array(z.object({ value: z.string() })).optional(),
    maximumTenures: z
        .coerce.number()
        .int("Maximum tenures must be a whole number")
        .positive("Maximum tenures must be greater than zero")
        .optional()
        .nullable(),
    configuration: configurationSchema,
    tenorRules: z.array(tenureRuleSchema).optional(),
    markupRates: z.array(markupRateSchema).optional(),
    requirements: requirementsSchema.optional(),
});

export type ChannelCreateFormData = z.infer<typeof channelCreateSchema>;
