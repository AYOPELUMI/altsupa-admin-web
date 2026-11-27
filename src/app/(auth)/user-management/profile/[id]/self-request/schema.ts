// types/self-request.types.ts
import { CollateralRule, Fee, MarkupRate } from '@/app/(auth)/channels/api/get-all-channels';
import { z } from 'zod';

// Phone number type
export interface PhoneNumber {
    completeNumber: string;
    countryCode: string;
    number: string;
}





export interface Requirement {
    name: string;
    description: string;
    mandatory: boolean;
    isActive: boolean;
    satisfaction: string;
    paymentType: string;
    amount: number | null;
    percentage: number | null;
    applicableTenors: number[] | null;
    metadata: Record<string, string | number | null>;
}

export interface RepaymentData {
    repaymentAmount: number;
    interestRate: number;
    fees?: Fee[];
    collateralRules?: CollateralRule[];
    markupRate?: MarkupRate[];
    requirements?: Requirement[];
}

export interface RepaymentPlan {
    monthlyAmount: number;
    durationMonths: number;
    totalAmount: number;
}



export const baseSchema = z.object({
    tenureMonths: z.number({
        required_error: 'Please select a tenure',
        invalid_type_error: 'Tenure must be a number',
    }).min(1, 'Tenure must be at least 1 month'),
});

export const altChannelSchema = baseSchema.extend({
    ProductName: z.string().min(2, 'Product name must be at least 2 characters'),
    ProductPrice: z.coerce.number({
        required_error: 'Price is required',
        invalid_type_error: 'Price must be a number',
    }).positive('Price must be greater than 0'),
    ProductDescription: z.string().min(10, 'Description must be at least 10 characters'),
    ProductQuantity: z.coerce.number({
        required_error: 'Quantity is required',
        invalid_type_error: 'Quantity must be a number',
    }).int().positive('Quantity must be at least 1'),
    VendorName: z.string().min(2, 'Vendor name must be at least 2 characters').optional().nullable(),
    VendorEmail: z.string().email('Invalid email address').optional().nullable(),
    VendorPhoneCountryCode: z.string().optional().nullable(),
    VendorPhoneNumber: z.string().optional().nullable(),
    InvoiceFile: z.instanceof(File).optional().nullable(),
});

export const nonAltChannelSchema = baseSchema.extend({
    purpose: z.string().min(10, 'Purpose must be at least 10 characters'),
    requestedAmount: z.coerce.number({
        required_error: 'Amount is required',
        invalid_type_error: 'Amount must be a number',
    }).positive('Amount must be greater than 0'),
    VendorName: z.string().min(2, 'Vendor name must be at least 2 characters').optional().nullable(),
    VendorEmail: z.string().email('Invalid email address').optional().nullable(),
    VendorPhoneCountryCode: z.string().optional().nullable(),
    VendorPhoneNumber: z.string().optional().nullable(),
    InvoiceFile: z.instanceof(File).optional().nullable(),
});

export type AltChannelFormData = z.infer<typeof altChannelSchema>;
export type NonAltChannelFormData = z.infer<typeof nonAltChannelSchema>;
export type BaseSchema = z.infer<typeof baseSchema>;
export type SelfRequestFormData = AltChannelFormData | NonAltChannelFormData;
