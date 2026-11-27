import { z } from "zod"

const phoneSchema = z.object({
  countryCode: z.string().min(1, "Country code is required"),
  number: z.string().min(5, "Phone number must be at least 5 digits")
})

const accommodationSchema = z.object({
  address: z.string().min(1, "Address is required"),
  city: z.string().min(1, "City is required"),
  state: z.string().min(1, "State is required"),
  country: z.string().min(1, "Country is required"),
  postalCode: z.string().optional(),
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().optional().nullable(),
  isCurrentAccommodation: z.boolean(),
  accommodationType: z.string()
})

const employmentSchema = z.object({
  role: z.string().min(1, "Role is required"),
  companyName: z.string().min(1, "Company name is required"),
  companyAddress: z.string().min(1, "Company address is required"),
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().optional().nullable(),
  isCurrentEmployment: z.boolean()
})

const dependantSchema = z.object({
  fullName: z.string().min(1, "Full name is required"),
  phone: phoneSchema,
  relationShip: z.string(),
  isPrimary: z.boolean()
})

export const kycSchema = z.object({
  bvn: z.string().length(11, "BVN must be exactly 11 characters"),
  maritalStatus: z.string().min(1, "Marital status is required").default("SINGLE"),
  accommodations: z.array(accommodationSchema),
  employments: z.array(employmentSchema),
  dependants: z.array(dependantSchema)
})

export type KycValues = z.infer<typeof kycSchema> 
