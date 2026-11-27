import { z } from 'zod';

// Zod schema for password reset validation
export const resetPasswordSchema = z.object({
    otp: z.string()
        .min(4, 'otp must be at least 4 characters long')
        .max(6, 'Otp must must not exceed 6 characters long'),
    password: z.string()
        .min(6, 'Password must be at least 6 characters long')
        .regex(/(?=.*[a-z])/, 'Password must contain at least one lowercase letter')
        .regex(/(?=.*[A-Z])/, 'Password must contain at least one uppercase letter')
        .regex(/(?=.*\d)/, 'Password must contain at least one number'),
    confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
});

export type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;