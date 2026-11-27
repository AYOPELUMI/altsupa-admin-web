import { z } from 'zod';

// Step 1: Bank Account Validation Schema
export const bankAccountSchema = z.object({
    accountNumber: z
        .string()
        .min(8, 'Account number must be at least 8 digits')
        .max(20, 'Account number must be at most 20 digits')
        .regex(/^\d+$/, 'Account number must contain only digits'),
});

export type BankAccountFormData = z.infer<typeof bankAccountSchema>;

// Step 2: OTP Verification Schema
export const otpSchema = z.object({
    otp: z
        .string()
        .length(6, 'OTP must be exactly 6 digits')
        .regex(/^\d+$/, 'OTP must contain only digits'),
});

export type OtpFormData = z.infer<typeof otpSchema>;

// Step 3: File Upload Schema
export const fileUploadSchema = z.object({
    file: z
        .instanceof(File)
        .refine(
            (file) => file.size <= 5 * 1024 * 1024,
            'File must be less than 5MB'
        )
        .refine(
            (file) =>
                file.type === 'application/pdf',
            'File must be a PDF'
        ),
});

export type FileUploadFormData = z.infer<typeof fileUploadSchema>;

// Credit Check State Schema
export const creditCheckStateSchema = z.object({
    step: z.number().int().min(1).max(5),
    bankAccountNumber: z.string().optional(),
    otpVerified: z.boolean().default(false).optional(),
    file: z.instanceof(File).optional(),
    fileName: z.string().optional(),
    submissionId: z.string().optional(),
    validationStatus: z.enum(['pending', 'validating', 'completed', 'failed']).default('pending'),
    pollingStartTime: z.number().optional(),
});

export type CreditCheckState = z.infer<typeof creditCheckStateSchema>;

// API Response Schemas
export const initiateCheckResponseSchema = z.object({
    requestId: z.string(),
    message: z.string(),
});

export const verifyOtpResponseSchema = z.object({
    success: z.boolean(),
    message: z.string(),
    verified: z.boolean(),
});

export const submitStatementResponseSchema = z.object({
    success: z.boolean(),
    submissionId: z.string(),
    message: z.string(),
});

export const validationStatusResponseSchema = z.object({
    status: z.enum(['pending', 'validating', 'completed', 'failed']),
    message: z.string(),
    progress: z.number().min(0).max(100).optional(),
    result: z.record(z.unknown()).optional(),
});
