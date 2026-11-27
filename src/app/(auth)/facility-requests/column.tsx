import { ColumnDef, createColumnHelper } from "@tanstack/react-table";

import { Badge } from "@/components/ui/badge";
import { dateFormatter, formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { LoanApplication } from "./api/get-all-loan-applications";

const columnHelper = createColumnHelper<LoanApplication>();

export const columns: ColumnDef<LoanApplication, any>[] = [
    columnHelper.accessor("applicationNumber", {
        header: "Application Number",
        cell: (info) => <p className="capitalize">{`${info.getValue() || "-"}`}</p>,
    }),
    columnHelper.accessor("coreBankingDealNumber", {
        header: "Core Banking Deal Number",
        cell: (info) => <p>{info.getValue() || "-"}</p>,
    }),

    columnHelper.accessor("userName", {
        header: "Applicant Name",
        cell: (info) => <p>{info.getValue() || "-"}</p>,
    }),

    columnHelper.accessor("internalStatus", {
        header: "Status",
        cell: (info) => {
            return <Badge variant={info.getValue().toLocaleLowerCase()} className="">{`${info.getValue() || "false"}`}</Badge>;
        },
    }),
    columnHelper.accessor("loanType", {
        header: "Request Type",
        cell: (info) => {
            return <p className="">{info.getValue()}</p>;
        },
    }),
    columnHelper.accessor("channel.name", {
        header: "Channel",
        cell: (info) => {
            return <p className="">{info.getValue()}</p>;
        },
    }),
    columnHelper.accessor("tenureMonths", {
        header: "Tenure",
        cell: (info) => {
            return <p className="">{info.getValue()}</p>;
        },
    }),
    columnHelper.accessor("purchaseAmount", {
        header: "Purchase Amount",
        cell: (info) => {
            return <p className="">{`${formatCurrency(info.getValue())}`}</p>;
        },
    }),
    columnHelper.accessor("equityContributionAmount", {
        header: "Customer Equity",
        cell: (info) => {
            return <p className="">{`${formatCurrency(info.getValue())}`}</p>;
        },
    }),
    columnHelper.accessor("requestedAmount", {
        header: "Facility Amount",
        cell: (info) => {
            return <p className="">{`${formatCurrency(info.getValue())}`}</p>;
        },
    }),
    columnHelper.accessor("approvedAmount", {
        header: "Approved Amount",
        cell: (info) => {
            return <p className="">{`${formatCurrency(info.getValue())}`}</p>;
        },
    }),
    columnHelper.accessor("interestRate", {
        header: "Markup",
        cell: (info) => {
            return <p className="">{`${formatCurrency(info.getValue(), { showCurrency: false })}`}</p>;
        },
    }),
    columnHelper.accessor("totalAmount", {
        header: "Total Amount",
        cell: (info) => {
            return <p className="">{`${formatCurrency(info.getValue())}`}</p>;
        },
    }),
    columnHelper.accessor("createdAt", {
        header: "Created At",
        cell: (info) => {
            return <p className="capitalize">{`${dateFormatter(info?.getValue()) || "-"}`}</p>;
        },
    }),
    columnHelper.accessor("submittedAt", {
        header: "Submitted At",
        cell: (info) => {
            return <p className="capitalize">{`${dateFormatter(info?.getValue()) || "-"}`}</p>;
        },
    }),
    columnHelper.accessor("approvedAt", {
        header: "Approved At",
        cell: (info) => {
            return <p className="capitalize">{`${dateFormatter(info?.getValue()) || "-"}`}</p>;
        },
    }),
    columnHelper.display({
        id: "actions",
        header: "Actions",
        cell: (data) => <>
            <Button variant={"ghost"} size={"sm"} className="cursor-pointer">
                <Link href={`/facility-requests/${data.row.original.id}`}>
                    View
                </Link>
            </Button>
        </>,
    }),
];
