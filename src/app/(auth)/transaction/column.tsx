import { ColumnDef, createColumnHelper } from "@tanstack/react-table";

import { Badge } from "@/components/ui/badge";
import { dateFormatter, formatCurrency } from "@/lib/utils";
import { TransactionInterface } from "./api/reverse-transaction";

const columnHelper = createColumnHelper<TransactionInterface>();

export const columns: ColumnDef<TransactionInterface, any>[] = [
    columnHelper.accessor("id", {
        header: "ID",
        cell: (info) => <p className="capitalize">{`${info.getValue() || "-"}`}</p>,
    }),

    columnHelper.accessor("paymentReference", {
        header: "Payment Reference",
        cell: (info) => <p className="  max-w-48 line-clamp-1">{`${info.getValue() || "-"}`}</p>,
    }),
    columnHelper.accessor("category", {
        header: "Category",
        cell: (info) => <p className="capitalize max-w-48 line-clamp-1">{`${info.getValue() || "-"}`}</p>,
    }),
    columnHelper.accessor("amount", {
        header: "Price",
        cell: (info) => {
            return <p className="">{`${formatCurrency(info.getValue()) || "-"}`}</p>;
        },
    }),
    columnHelper.accessor("paymentProvider", {
        header: "Payment Provider",
        cell: (info) => {
            return <p className="">{`${info.getValue() || "0"}`}</p>;
        },
    }),
    columnHelper.accessor("status", {
        header: "Status",
        cell: (info) => {
            return <Badge variant={info.getValue().toLocaleLowerCase()} className="">{`${info.getValue() || "false"}`}</Badge>;
        },
    }),
    columnHelper.accessor("paymentMethod", {
        header: "Payment Method",
        cell: (info) => {
            return <p className=" max-w-48 line-clamp-1 text-ellipsis">{`${(info.getValue()) || "-"}`}</p>;
        },
    }),
    columnHelper.accessor("purpose", {
        header: "Purpose",
        cell: (info) => {
            return <p className=" max-w-48 line-clamp-1 text-ellipsis">{`${(info.getValue()) || "-"}`}</p>;
        },
    }),
    columnHelper.accessor("failureReason", {
        header: "Failure Reason",
        cell: (info) => {
            return <p className=" max-w-48 line-clamp-1 text-ellipsis">{`${info.getValue() || "-"}`}</p>;
        },
    }),
    // columnHelper.accessor("approvalLimit", {
    //     header: "Approval Limit",
    //     cell: (info) => {
    //         return <p className="capitalize">{`${info.getValue() || "-"}`}</p>;
    //     },
    // }),
    columnHelper.accessor("completedAt", {
        header: "Completed At",
        cell: (info) => {
            return <p className="capitalize">{`${dateFormatter(info.getValue()) || "-"}`}</p>;
        },
    }),
    columnHelper.accessor("failedAt", {
        header: "Failed At",
        cell: (info) => {
            return <p className="capitalize">{`${dateFormatter(info.getValue()) || "-"}`}</p>;
        },
    }),
    columnHelper.accessor("createdAt", {
        header: "Created At",
        cell: (info) => {
            return <p className="capitalize">{`${dateFormatter(info.getValue()) || "-"}`}</p>;
        },
    }),
    columnHelper.accessor("updatedAt", {
        header: "Updated At",
        cell: (info) => {
            return <p className="capitalize">{`${dateFormatter(info.getValue()) || "-"}`}</p>;
        },
    }),

];
