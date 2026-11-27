// schemas/channel.ts
import { z } from 'zod';

export const channelUpdateSchema = z.object({
    slug: z.union([
        z.literal(""),
        z.string()
            .max(150, "Slug cannot exceed 150 characters")
            .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and single hyphens only"),
    ]).optional(),
    description: z.string().optional(),
    featureFlag: z.boolean().optional(),
    isCartable: z.boolean().optional(),
    isExternalCheckoutEnabled: z.boolean().optional(),
    isListedOnMarketplace: z.boolean().optional(),
    allowDashboardInvoiceCreation: z.boolean().optional(),
    allowApiInvoiceCreation: z.boolean().optional(),
    self_request_require_invoice: z.boolean().optional(),
    isPlatformFeeBefore: z.boolean().optional(),
    image: z.instanceof(File).optional().nullable(),
    maximumTenures: z
        .coerce.number()
        .int("Maximum tenures must be a whole number")
        .positive("Maximum tenures must be greater than zero")
        .optional()
        .nullable(),
});

export type ChannelUpdateFormData = z.infer<typeof channelUpdateSchema>;
// Helper schemas for nested objects
// const metadataSchema = z.record(z.union([z.string(), z.number(), z.boolean()])).optional().nullable();

// Tenure Rule Schema
const tenureRuleSchema = z.object({
    applicantType: z.string(),
    minTenorMonths: z.coerce.number().min(0),
    maxTenorMonths: z.coerce.number().min(0),
    maxLoanAmount: z.coerce.number().min(0),
    priority: z.coerce.number().min(0),
});
// Markup Rate Schema
const markupRateSchema = z.object({
    minTenorMonths: z.coerce.number().min(0),
    maxTenorMonths: z.coerce.number().min(0),
    rate: z.coerce.number(),
    applicantType: z.string(),
    userRole: z.string(),
    priority: z.coerce.number(),
});

// Requirement Schema
const requirementSchema = z.object({
    name: z.string().min(1, "Name is required"),
    description: z.string().min(1, "Description is required"),
    satisfaction: z.string().min(1, "Satisfaction type is required"),
    paymentType: z.string().optional(),
    amount: z.coerce.number().optional().nullable(),
    mandatory: z.boolean(),
    isActive: z.boolean().optional(),
    isEquityContribution: z.boolean().optional(),
    // When true, this requirement must be satisfied before any other step of the
    // application can proceed, instead of the default (satisfied at the end).
    isFirstStep: z.boolean().optional(),
    // Arbitrary tags (e.g. { type: "global_standing_instruction" }) that the backend
    // and this app use to route document generation/upload for a requirement. Must be
    // preserved on submit or a channel save silently strips it from every requirement.
    // Value union matches the `Requirement.metadata` API type (get-all-channels.ts).
    metadata: z.record(z.string(), z.union([z.string(), z.number(), z.boolean(), z.undefined(), z.null()])).optional().nullable(),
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

    if (data.isFirstStep && !data.mandatory) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "A first-step requirement must also be mandatory",
            path: ["mandatory"],
        });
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

// Configuration Schema
const configurationSchema = z.object({
    defaultMarkupRate: z.coerce.number(),
    minimumTenorMonths: z.coerce.number().min(0),
    maximumTenorMonths: z.coerce.number().min(0),
    maximumLoanAmount: z.coerce.number().min(0),
    minimumLoanAmount: z.coerce.number().min(0),
    allowFullEquityContribution: z.boolean().default(false),
    requireOrderApprovalBeforeDisbursement: z.boolean().default(true),
    orderApprovalValidityMinutes: z.coerce.number().min(5).max(10080).default(2880),
});

export const extendedChannelUpdateSchema = channelUpdateSchema.extend({
    colors: z.array(z.object({ value: z.string() })).optional(),
    configuration: configurationSchema,
    tenorRules: z.array(tenureRuleSchema).optional(),
    markupRates: z.array(markupRateSchema).optional(),
    requirements: requirementsSchema.optional(),
    maximumTenures: z
        .coerce.number()
        .int("Maximum tenures must be a whole number")
        .positive("Maximum tenures must be greater than zero")
        .optional()
        .nullable(),
});

export type ExtendedChannelUpdateFormData = z.infer<typeof extendedChannelUpdateSchema>;
