// schemas/tagCategorySchema.ts
import { number, z } from 'zod';

export const tagCategorySchema = z.object({
    name: z.string()
        .min(1, 'Name is required')
        .max(50, 'Name must be less than 50 characters')
        .regex(/^[a-zA-Z0-9\s\-_]+$/, 'Name can only contain letters, numbers, spaces, hyphens, and underscores'),

    channelId: z.coerce.number()
        .int('Channel ID must be an integer')
        .positive('Channel ID must be a positive number'),

    description: z.string()
        .min(1, 'Description is required')
        .max(500, 'Description must be less than 500 characters'),

    tags: z.array(z.string())
        .max(20, 'Maximum 20 tags allowed')
        .default([]),
    id: z.number().optional().nullable()
});

export type TagCategoryFormData = z.infer<typeof tagCategorySchema>;