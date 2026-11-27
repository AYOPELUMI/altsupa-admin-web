"use client"

import { ColumnDef, createColumnHelper } from '@tanstack/react-table';
import { Badge } from '@/components/ui/badge';
import { RepaymnetSchedule } from '@/app/(auth)/repayments/api/get-all-repayment-schedules';
import { dateFormatter, formatCurrency, formatDate } from '@/lib/utils';

const columnHelper = createColumnHelper<RepaymnetSchedule>();

export const repaymentScheduleDetailColumns: ColumnDef<RepaymnetSchedule, any>[] = [
    columnHelper.accessor("id", {
        header: "ID",
        cell: (info) => <p className="capitalize">{`${info.getValue() || "-"}`}</p>,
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

    columnHelper.accessor("createdAt", {
        header: "Created At",
        cell: (info) => {
            return (
                <p className="capitalize">{`${dateFormatter(info.getValue()) || "-"}`}</p>
            );
        },
    }),

    columnHelper.accessor("updatedAt", {
        header: "Updated At",
        cell: (info) => {
            return (
                <p className="capitalize">{`${dateFormatter(info.getValue()) || "-"}`}</p>
            );
        },
    }),
];
