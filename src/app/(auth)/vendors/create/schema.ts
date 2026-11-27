// Updated vendor schema
import { z } from "zod";

// Helper for file validation
const fileSchema = z.instanceof(File, { message: 'File is required' })
    .refine((file) => file.size <= 5 * 1024 * 1024, 'File must be less than 5MB')
    .optional();

const imageFileSchema = fileSchema
    .refine((file) =>
        !file || ['image/jpeg', 'image/png', 'image/gif', 'image/webp'].includes(file.type),
        'Image must be JPEG, PNG, GIF, or WebP'
    );

const documentFileSchema = fileSchema
    .refine((file) =>
        !file || [
            'application/pdf',
            'image/jpeg',
            'image/png',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        ].includes(file.type),
        'Document must be PDF, JPEG, PNG, or Word document'
    );

export const vendorSchema = z.object({
    // Basic Information
    BusinessName: z.string().min(1, "Business name is required"),
    Description: z.string().optional(),

    // Registration Information
    BusinessRegistrationNumber: z.string().min(1, "Business registration number is required"),

    // Tax Information
    TaxIdentificationNumber: z.string().min(1, "Tax identification number is required"),

    // Address
    Address: z.string().min(1, "Address is required"),

    // Logo
    Logo: imageFileSchema,

    // Type
    Type: z.string().min(1, "Type is required"),

    // Status
    IsActive: z.union([z.boolean(), z.string()])
        .transform(val => {
            if (typeof val === 'boolean') return val;
            return val === 'true';
        })
        .default(true),

    // User assignment
    userId: z.string().optional(),
    id: z.string().optional().nullable(),

    // New fields for registration documents
    RegisterationDocument: z.object({
        CacRegisteration: documentFileSchema,
        Others: z.array(z.instanceof(File)).optional().default([]),
    }).optional().default({ CacRegisteration: undefined, Others: [] }),
});