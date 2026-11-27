import z from "zod";

export const relationManagerSchema = z.object({
    userIds: z.array(z.coerce.number()), // Fixed: use z.string() instead of string()
    managerId: z.coerce.number()
});