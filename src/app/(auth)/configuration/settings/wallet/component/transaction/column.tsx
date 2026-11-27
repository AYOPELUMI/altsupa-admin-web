import { ColumnDef, createColumnHelper } from "@tanstack/react-table";

import { TableAction } from "./tableAction";
import { Badge, BadgeProps } from "@/components/ui/badge";
import { dateFormatter, formatCurrency } from "@/lib/utils";
import { WalletTransactionDto } from "../../api/get-wallet-transactions";

const columnHelper = createColumnHelper<WalletTransactionDto>();

export const columns = (onRefresh: () => void) => {
    return [
        columnHelper.accessor("id", {
            header: "ID",
            cell: (info) => <p className="capitalize">{`${info.getValue() || "-"}`}</p>,
        }),

        columnHelper.accessor("reference", {
            header: "Reference",
            cell: (info) => <p className="  max-w-48 line-clamp-1">{`${info.getValue() || "-"}`}</p>,
        }),
        columnHelper.accessor("type", {
            header: "Type",
            cell: (info) => <p className="capitalize max-w-48 line-clamp-1">{`${info.getValue() || "-"}`}</p>,
        }),
        columnHelper.accessor("channel", {
            header: "Channel",
            cell: (info) => <p className="capitalize max-w-48 line-clamp-1">{`${info.getValue() || "-"}`}</p>,
        }),
        columnHelper.accessor("amount", {
            header: "Amount",
            cell: (info) => {
                return <p className="">{`${formatCurrency(info.getValue()) || "-"}`}</p>;
            },
        }),

        columnHelper.accessor("status", {
            header: "Status",
            cell: (info) => {
                return <Badge variant={info.getValue().toLocaleLowerCase() as BadgeProps["variant"]} className="">{`${info.getValue() || "false"}`}</Badge>;
            },
        }),
        columnHelper.accessor("narration", {
            header: "Narration",
            cell: (info) => {
                return <p className=" max-w-48 line-clamp-1 text-ellipsis">{`${info.getValue() || "-"}`}</p>;
            },
        }),

        columnHelper.accessor("failureReason", {
            header: "Failed Reason",
            cell: (info) => {
                return <p className=" max-w-48 line-clamp-1 text-ellipsis">{`${(info.getValue()) || "-"}`}</p>;
            },
        }),

        columnHelper.accessor("approvedAt", {
            header: "Approved At",
            cell: (info) => {
                return <p className="capitalize">{`${dateFormatter(info.getValue() || undefined) || "-"}`}</p>;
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
        columnHelper.display({
            id: "actions",
            header: "Actions",
            cell: (data) => <TableAction onRefresh={onRefresh} data={data?.row?.original} />,
        }),
    ] as ColumnDef<WalletTransactionDto, unknown>[];
} 
