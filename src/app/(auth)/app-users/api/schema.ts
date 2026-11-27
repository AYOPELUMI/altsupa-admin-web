import { differenceInYears } from "date-fns";
import { z } from "zod";

const optionalNumber = z.preprocess(
    (value) => value === "" || value === null || value === undefined ? undefined : value,
    z.coerce.number().min(0, "Value cannot be negative").optional(),
);

export const appUserSchema = z.object({
    id: z.string().or(z.number()).optional().nullable(),
    firstName: z.string().trim().min(1, "First name is required"),
    lastName: z.string().trim().min(1, "Last name is required"),
    email: z.string().trim().email("Enter a valid email address"),
    dateOfBirth: z.date({
        required_error: "Date of birth is required",
        invalid_type_error: "Select a valid date of birth",
    }).refine((date) => differenceInYears(new Date(), date) >= 18, {
        message: "User must be at least 18 years old",
    }),
    // phoneCountryCode: z.string().trim().min(1, "Country code is required"),
    // phoneNumber: z.string().trim().min(1, "Phone number is required"),
    gender: z.string().min(1, "Gender is required"),
    maritalStatus: z.enum(["SINGLE", "MARRIED", "DIVORCED", "WIDOWED"]),
    onboardingSource: z.string().trim().min(1, "Onboarding source is required"),
    bvn: z.string().trim().regex(/^\d{11}$/, "BVN must contain exactly 11 digits"),
    accountNumber: z.string().trim().min(1, "Account number is required"),
    isClean: z.boolean().optional(),
    creditScore: optionalNumber,
    eligibleAmount: optionalNumber,
    creditLimitExpiresAt: z.date({
        invalid_type_error: "Select a valid credit limit expiry date",
    }).optional(),
    creditLimitReason: z.string().trim().max(1000).optional(),
    creditLimitReference: z.string().trim().max(255).optional(),
});

export type AppUserFormValues = z.infer<typeof appUserSchema>;
