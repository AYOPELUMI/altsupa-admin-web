// schemas/product-schema.ts
import { z } from "zod";

// Base schema for common validation
const baseProductSchema = {
  Name: z
    .string()
    .min(1, "Product name is required")
    .min(2, "Product name must be at least 2 characters")
    .max(100, "Product name must be less than 100 characters"),

  Description: z
    .string()
    .min(1, "Description is required")
    .min(10, "Description must be at least 10 characters")
    .max(500, "Description must be less than 500 characters"),

  Price: z.coerce
    .number()
    .min(0.01, "Price must be greater than 0")
    .max(99999999.99, "Price must be less than 100,000,000"),

  Stock: z.coerce
    .number()
    .int("Stock must be an integer")
    .min(1, "Stock cannot be less than 1")
    .max(999999, "Stock must be less than 1,000,000"),

  IsFeatured: z.boolean().default(false),
  IsCartable: z.boolean().default(true),
  channelId: z.coerce.number(),

  // Status: z.enum(["ACCEPTED", "REJECTED"], {
  //   errorMap: () => ({ message: "Please select a valid status" }),
  // }),

  CategoryId: z.coerce
    .number()
    .int("Category ID must be an integer")
    .min(1, "Please select a category"),

  VendorId: z.coerce
    .number()
    .int("Vendor ID must be an integer")
    .min(1, "Please select a vendor")
    .optional()
    .nullable(),

  id: z.string().optional().nullable(),
  tags: z.array(z.coerce.number())
    .max(30, 'Maximum 30 tags allowed').optional()
    .nullable(),
};

// Image validation for new products
const newProductImageSchema = z.array(z.instanceof(File))
  .min(1, 'At least one image is required')
  .max(5, 'Maximum 5 images allowed')
  .refine(
    (files) => files.every(file =>
      ['image/jpeg', 'image/png', 'image/webp', 'image/avif'].includes(file.type)
    ),
    'Only JPEG, PNG, AVIF and WebP images are allowed'
  );

// Image validation for editing products (optional if existing images are present)
const editProductImageSchema = z.array(z.instanceof(File))
  .max(5, 'Maximum 5 images allowed')
  .refine(
    (files) => files.every(file =>
      ['image/jpeg', 'image/png', 'image/webp'].includes(file.type)
    ),
    'Only JPEG, PNG, and WebP images are allowed'
  );

// Conditional schema based on whether we're editing
export const productSchema = z.object({
  ...baseProductSchema,
  Images: z.union([newProductImageSchema, editProductImageSchema])
}).refine((data) => {
  // For new products (no id), require at least one image
  if (!data.id) {
    return data.Images.length >= 1;
  }
  // For editing, either existing images (handled separately) or new images are acceptable
  return true;
}, {
  message: "At least one image is required",
  path: ["Images"]
});

export type ProductFormData = z.infer<typeof productSchema>;
