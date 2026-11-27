// schemas/categorySchema.ts
import { z } from 'zod';

export const categorySchema = z.object({
    ChannelId: z.coerce.string()
        .min(1, 'Channel  is required'),
    Name: z.string()
        .min(1, 'Name is required')
        .max(100, 'Name must be less than 100 characters'),
    Description: z.string()
        .min(1, 'Description is required')
        .max(500, 'Description must be less than 500 characters'),
    Status: z.enum(['ACTIVE', 'INACTIVE'], {
        errorMap: () => ({ message: 'Status must be active, inactive, or pending' })
    }),
    Image: z.instanceof(File)
        .refine((file) => file.size <= 5 * 1024 * 1024, 'Image must be less than 5MB')
        .refine((file) =>
            ['image/jpeg', 'image/png', 'image/gif', 'image/webp'].includes(file.type),
            'Image must be JPEG, PNG, GIF, or WebP'
        )
        .optional()
        .nullable(),
    id: z.string().optional().nullable()
});

export type CategoryFormData = z.infer<typeof categorySchema>;