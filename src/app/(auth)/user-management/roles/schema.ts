import { z } from "zod";

export const roleSchema = z.object({
    id: z.string().optional(),
    description: z.string().optional(),
    portal: z.enum(["ADMIN", "PARTNER", "USER"]),
    name: z.string()
        .min(1, "Role name is required") // This makes it required
        .min(2, "Role name must be at least 2 characters")
        .max(50, "Role name must be less than 50 characters")
        .regex(/^[a-zA-Z0-9\s_-]+$/, "Role name can only contain letters, numbers, spaces, hyphens, and underscores"),
    permissionIds: z.array(z.number()).optional()
});
