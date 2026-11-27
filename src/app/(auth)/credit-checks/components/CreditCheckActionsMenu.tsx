"use client";

import Link from "next/link";
import { Eye } from "lucide-react";

import { Button } from "@/components/ui/button";
import { CreditCheck } from "../api/gett-all-credit-checks";

interface CreditCheckActionsMenuProps {
    creditCheck: CreditCheck;
}

export const CreditCheckActionsMenu = ({ creditCheck }: CreditCheckActionsMenuProps) => {
    if (creditCheck.recordType === "CREDIT_ASSESSMENT" && creditCheck.id === null) {
        return (
            <Button variant="secondary" size="sm" disabled>
                View
            </Button>
        );
    }

    if (
        creditCheck.recordType === "STATEMENT_PROCESSING" &&
        creditCheck.statementProcessingRequestId === null
    ) {
        return (
            <Button variant="secondary" size="sm" disabled>
                View
            </Button>
        );
    }

    const href = creditCheck.recordType === "CREDIT_ASSESSMENT"
        ? `/credit-checks/${creditCheck.id}`
        : `/credit-checks/statement-${creditCheck.statementProcessingRequestId}`;

    return (
        <Button asChild variant="secondary" size="sm">
            <Link href={href} className="inline-flex items-center gap-2">
                <Eye className="h-4 w-4" />
                View
            </Link>
        </Button>
    );
};
