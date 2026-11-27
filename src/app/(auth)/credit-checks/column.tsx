import { ColumnDef, createColumnHelper } from "@tanstack/react-table";

import { Badge } from "@/components/ui/badge";
import { dateFormatter, formatCurrency } from "@/lib/utils";
import { CreditCheck } from "./api/gett-all-credit-checks";
import { getCreditCheckStageLabel } from "./api/credit-check-types";
import { CreditCheckActionsMenu } from "./components/CreditCheckActionsMenu";

const columnHelper = createColumnHelper<CreditCheck>();

export const columns: ColumnDef<CreditCheck, any>[] = [
    columnHelper.accessor("id", {
        header: "ID",
        cell: (info) => <p className="capitalize">{`${info.getValue() || "-"}`}</p>,
    }),

    columnHelper.accessor("user", {
        header: "Name",
        cell: (info) => <p className=" text-ellipsis max-w-48 line-clamp-1">{`${info.getValue().firstName || "-"}  ${info.getValue().lastName || "-"}`}</p>,
    }),


    columnHelper.accessor("status", {
        header: "Status",
        cell: (info) => {
            const status = info.getValue();
            const variant =
                status === "COMPLETED"
                    ? "accepted"
                    : status === "PENDING"
                        ? "pending"
                        : status === "EXPIRED"
                            ? "closed"
                            : "rejected";

            return <Badge variant={variant} className="">{`${status || "false"}`}</Badge>;
        },
    }),
    columnHelper.accessor("currentStage", {
        header: "Current Stage",
        cell: (info) => <p>{getCreditCheckStageLabel(info.getValue())}</p>,
    }),
    columnHelper.accessor("assessmentDate", {
        header: "Assessment Date",
        cell: (info) => {
            return <p className="">{`${dateFormatter(info.getValue())}`}</p>;
        },
    }),
    columnHelper.accessor("eligibleAmount", {
        header: "Eligible Amount",
        cell: (info) => {
            return <p className="">{`${formatCurrency(info.getValue())}`}</p>;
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
        cell: ({ row }) => <CreditCheckActionsMenu creditCheck={row.original} />,
    }),
];
