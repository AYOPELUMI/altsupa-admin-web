import { ColumnDef, createColumnHelper } from "@tanstack/react-table";

import { TableAction } from "./tableAction";
import { Badge } from "@/components/ui/badge";
import { Category } from "../configuration/categories/api/get-all-categories";
import { ChannelType } from "./api/get-all-channels";

const columnHelper = createColumnHelper<ChannelType>();

export const columns: ColumnDef<ChannelType, any>[] = [
    columnHelper.accessor("id", {
        header: "ID",
        cell: (info) => <p className="capitalize">{`${info.getValue() || "-"}`}</p>,
    }),
    columnHelper.accessor("name", {
        header: "Name",
        cell: (info) => <p className="capitalize">{`${info.getValue() || "-"}`}</p>,
    }),

    columnHelper.accessor("status", {
        header: "Status",
        cell: (info) => {
            return <Badge variant={info.getValue().toLocaleLowerCase() as "draft" | "active"} className="">{`${info.getValue()}`}</Badge>;
        },
    }),
    columnHelper.accessor("isCartable", {
        header: "Cartable",
        cell: (info) => {
            return <Badge variant={info.getValue() ? "verified" : "pending"} className="">{`${info.getValue() || "false"}`}</Badge>;
        },
    }),
    columnHelper.accessor("featureFlag", {
        header: "Feature",
        cell: (info) => {
            return <Badge variant={info.getValue() ? "verified" : "pending"} className="">{`${info.getValue() || "false"}`}</Badge>;
        },
    }),
    columnHelper.accessor("self_request_require_invoice", {
        header: "Self Request Require Invoice",
        cell: (info) => {
            return <Badge variant={info.getValue() ? "verified" : "pending"} className="">{`${info.getValue() || "false"}`}</Badge>;
        },
    }),
    columnHelper.accessor("tenorRulesCount", {
        header: "Tenure Rules Count",
        cell: (info) => {
            const value = info.getValue();
            return <p className="">{value ?? "-"}</p>;
        },
    }),
    columnHelper.accessor("markupRatesCount", {
        header: "Markup Rate Count",
        cell: (info) => {
            const value = info.getValue();
            return <p className="">{value ?? "-"}</p>;
        },
    }),
    columnHelper.accessor("collateralRulesCount", {
        header: "Collateral Rules Count",
        cell: (info) => {
            const value = info.getValue();
            return <p className="">{value ?? "-"}</p>;
        },
    }),
    columnHelper.accessor("feesCount", {
        header: "Fees Count",
        cell: (info) => {
            const value = info.getValue();
            return <p className="">{value ?? "-"}</p>;
        },
    }),
    columnHelper.accessor("createdAt", {
        header: "Created At",
        cell: (info) => {
            return <p className="">{`${(info.getValue()) || "-"}`}</p>;
        },
    }),
    // columnHelper.accessor("approvalLimit", {
    //     header: "Approval Limit",
    //     cell: (info) => {
    //         return <p className="capitalize">{`${info.getValue() || "-"}`}</p>;
    //     },
    // }),
    // columnHelper.accessor("createdAt", {
    //     header: "Created At",
    //     cell: (info) => {
    //         return <p className="capitalize">{`${info.getValue() || "-"}`}</p>;
    //     },
    // }),
    columnHelper.display({
        id: "actions",
        header: "Actions",
        cell: (data) => <TableAction data={data?.row?.original} />,
    }),
];
