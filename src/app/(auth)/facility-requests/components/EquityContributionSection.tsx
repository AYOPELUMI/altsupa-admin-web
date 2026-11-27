import { Badge, BadgeProps } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { formatCurrency } from "@/lib/utils";

import { LoanApplication } from "../api/get-all-loan-applications";

interface EquityContributionSectionProps {
    application: LoanApplication;
    className?: string;
}

const formatAmount = (amount: number | null | undefined) =>
    typeof amount === "number" ? formatCurrency(amount) : "Not available";

export function EquityContributionSection({
    application,
    className,
}: EquityContributionSectionProps) {
    const taggedEquityRequirement = application.requirements?.find(
        (requirement) =>
            requirement.metadata?.type?.toLowerCase() === "equity_contribution"
    );
    const aggregatedPaymentRequirement = application.requirements?.find(
        (requirement) =>
            requirement.satisfactionType === "PAYMENT" &&
            (requirement.requirementCategory?.toLowerCase() === "payment" ||
                (requirement.metadata?.breakdown?.length ?? 0) > 0)
    );
    const paymentRequirement =
        aggregatedPaymentRequirement ?? taggedEquityRequirement;
    const breakdown = paymentRequirement?.metadata?.breakdown ?? [];
    const paymentStatus = paymentRequirement?.status ?? "NOT_REQUIRED";
    const breakdownTotal =
        paymentRequirement?.metadata?.totalAmount ??
        paymentRequirement?.amountDue ??
        application.equityContributionAmount;

    return (
        <Card className={className}>
            <CardHeader>
                <CardTitle className="text-lg">Equity Contribution</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="rounded-lg border p-3">
                        <dt className="text-sm text-muted-foreground">
                            Purchase amount
                        </dt>
                        <dd className="font-semibold">
                            {formatAmount(application.purchaseAmount)}
                        </dd>
                    </div>
                    <div className="rounded-lg border p-3">
                        <dt className="text-sm text-muted-foreground">
                            Customer contribution
                        </dt>
                        <dd className="font-semibold">
                            {formatAmount(application.equityContributionAmount)}
                        </dd>
                    </div>
                    <div className="rounded-lg border p-3">
                        <dt className="text-sm text-muted-foreground">
                            Facility amount
                        </dt>
                        <dd className="font-semibold">
                            {formatAmount(application.requestedAmount)}
                        </dd>
                    </div>
                </dl>

                <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">
                        Payment status
                    </span>
                    <Badge
                        variant={
                            paymentStatus.toLowerCase() as BadgeProps["variant"]
                        }
                    >
                        {paymentStatus.replace(/_/g, " ")}
                    </Badge>
                </div>

                <Separator />
                <div className="space-y-2">
                    <h4 className="text-sm font-medium">
                        Payment requirement breakdown
                    </h4>
                    {breakdown.length > 0 ? (
                        <>
                            {breakdown.map((item, index) => (
                                <div
                                    key={`${item.name}-${index}`}
                                    className="flex items-center justify-between gap-4 text-sm"
                                >
                                    <span className="text-muted-foreground">
                                        {item.name}
                                    </span>
                                    <span className="font-medium">
                                        {formatAmount(item.amount)}
                                    </span>
                                </div>
                            ))}
                        </>
                    ) : (
                        <p className="text-sm text-muted-foreground">
                            No itemized payment breakdown was provided.
                        </p>
                    )}
                    <Separator />
                    <div className="flex items-center justify-between gap-4 font-semibold">
                        <span>Total Payment Requirements</span>
                        <span>{formatAmount(breakdownTotal)}</span>
                    </div>
                </div>

                {application.equityContributionAmount > 0 &&
                    !paymentRequirement && (
                        <p className="text-sm text-destructive">
                            No payment requirement breakdown is attached to this
                            application.
                        </p>
                    )}
            </CardContent>
        </Card>
    );
}
