import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-primary text-primary-foreground shadow hover:bg-primary/80",
        secondary:
          "border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80",
        destructive:
          "border-transparent bg-destructive text-white shadow hover:bg-destructive/80",
        destructive_outline:
          "border-destructive bg-bacground text-destructive-foregorund shadow hover:bg-destructive/80",
        outline: "text-foreground",
        verified: "text-[#1E8449] bg-[#D4EFDF]",
        active: "text-[#036B26] bg-[#E7F6EC]",
        inactive: "text-[#B76E00] bg-[#FFAB0014]",
        pending: "text-[#FF8C00] bg-[#FFEFD5]",
        initiated: "text-[#FF8C00] bg-[#FFEFD5]",
        rejected: "text-[#C0392B] bg-[#FADBD8]",
        closed: "text-[#5D6D7E] bg-[#D6DBDF]",
        reopened: "text-[#0E6655] bg-[#D1F2EB]",
        accepted: "text-[#1E8449] bg-[#D4EFDF]",
        completed: "text-[#1E8449] bg-[#D4EFDF]",
        approved: "text-[#1E8449] bg-[#D4EFDF]",
        awaiting_user_acceptance: "text-[#7D6608] bg-[#FCF3CF]",
        application_approved: "text-[#1E8449] bg-[#D4EFDF]",
        success: "text-[#1E8449] bg-[#D4EFDF]",
        draft: "text-[#7D6608] bg-[#FCF3CF]",
        created: "text-[#7D6608] bg-[#FCF3CF]",
        submitted: "text-blue-500 bg-blue-50",
        sharia_compliance: "text-blue-500 bg-blue-50",
        executive_director: "text-purple-700 bg-purple-100",
        user_accepted: "bg-purple-100 text-purple-800",
        user_rejected: "bg-red-100 text-red-800",
        under_review: "bg-yellow-100 text-yellow-800"
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
  VariantProps<typeof badgeVariants> { }

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { Badge, badgeVariants }
