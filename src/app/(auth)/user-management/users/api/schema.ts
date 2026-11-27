import { z } from "zod";
import { differenceInYears } from "date-fns";

// Custom date of birth validator — must be at least 18 years old
const dateOfBirthSchema = z
    .date({
        required_error: "Date of birth is required",
        invalid_type_error: "Invalid date format",
    })
    .refine((date) => differenceInYears(new Date(), date) >= 18, {
        message: "You must be at least 18 years old",
    }).or(z.string());

export const userSchema = z.object({
    firstName: z.string().min(1, "First name is required"),
    middleName: z.string().optional().default(""),
    lastName: z.string().min(1, "Last name is required"),
    email: z.string().min(1, "Email is required").email("Invalid email"),
    portal: z.enum(["ADMIN", "PARTNER", "USER"]),
    roleIds: z.array(z.string()).min(1, "At least one role is required"),
    id: z.string().or(z.number()).optional().nullable().default(null),
    dateOfBirth: dateOfBirthSchema,
    phoneCountryCode: z.string().min(1, "Country code is required"),
    phoneNumber: z.string().min(1, "Phone number is required"),
    gender: z.coerce.string(),
    maritalStatus: z.coerce.string().default("SINGLE"),
    onboardingSource: z.string().trim().optional().default("")
}).superRefine((user, context) => {
    if (user.portal === "USER" && !user.onboardingSource) {
        context.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["onboardingSource"],
            message: "Onboarding source is required for app users",
        });
    }
});
