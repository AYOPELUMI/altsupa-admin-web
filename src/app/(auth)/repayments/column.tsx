import { ColumnDef, createColumnHelper } from "@tanstack/react-table";

import { Badge } from "@/components/ui/badge";
import { dateFormatter, formatCurrency, formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { RepaymnetSchedule } from "./api/get-all-repayment-schedules";

const columnHelper = createColumnHelper<RepaymnetSchedule>();

export const columns: ColumnDef<RepaymnetSchedule, any>[] = [
    columnHelper.accessor("id", {
        header: "ID",
        cell: (info) => <p className="capitalize">{`${info.getValue() || "-"}`}</p>,
    }),

    columnHelper.accessor("loanApplicationId", {
        header: "Request ID",
        cell: (info) => {
            return <p className="">{info.getValue()}</p>;
        },
    }),

    columnHelper.accessor("scheduleDate", {
        header: "Schedule Date",
        cell: (info) => <p className="capitalize">{`${formatDate(info.getValue()) || "-"}`}</p>,
    }),

    columnHelper.accessor((row) => {
        return row?.amount ?? row.payment?.amount ?? row.loanApplication?.approvedAmount ?? 0;
    }, {
        header: "Amount",
        cell: (info) => (
            <p className="capitalize max-w-48 line-clamp-1">
                {`${formatCurrency(info.getValue()) || "-"}`}
            </p>
        ),
    }),

    columnHelper.accessor("isPaid", {
        header: "Status",
        cell: (info) => {
            return (
                <Badge
                    variant={info.getValue() ? "completed" : "pending"}
                    className=""
                >{`${info.getValue() ? "PAID" : "PENDING"}`}</Badge>
            );
        },
    }),

    columnHelper.accessor("isArchived", {
        header: "Archived",
        cell: (info) => {
            return <Badge variant={info.getValue() ? "active" : "inactive"}>{info.getValue() ? "TRUE" : "FALSE"}</Badge>;
        },
    }),

    columnHelper.accessor("archivedAt", {
        header: "Archived At",
        cell: (info) => {
            return <p className="capitalize">{`${dateFormatter(info?.getValue()) || "-"}`}</p>;
        },
    }),

    columnHelper.accessor("createdAt", {
        header: "Created At",
        cell: (info) => {
            return <p className="capitalize">{`${dateFormatter(info?.getValue()) || "-"}`}</p>;
        },
    }),

    columnHelper.accessor("updatedAt", {
        header: "Updated At",
        cell: (info) => {
            return <p className="capitalize">{`${dateFormatter(info?.getValue()) || "-"}`}</p>;
        },
    }),

    columnHelper.display({
        id: "actions",
        header: "Actions",
        cell: (data) => <>
            <Button variant={"ghost"} size={"sm"} className="cursor-pointer">
                <Link href={`/repayments/${data.row.original.id}`}>
                    View
                </Link>
            </Button>
        </>,
    }),
];

// Re-export for convenience
export { columnHelper };
