import { ColumnDef, createColumnHelper } from "@tanstack/react-table";

import { TableAction } from "./tableAction";
import { Badge } from "@/components/ui/badge";
import { Category } from "./api/get-all-categories";

const columnHelper = createColumnHelper<Category>();

export const columns: ColumnDef<Category, any>[] = [
    columnHelper.accessor("id", {
        header: "ID",
        cell: (info) => <p className="capitalize">{`${info.getValue() || "-"}`}</p>,
    }),
    columnHelper.accessor("categoryName", {
        header: "Name",
        cell: (info) => <p className="capitalize">{`${info.getValue() || "-"}`}</p>,
    }),
    columnHelper.accessor("status", {
        header: "Status",
        cell: (info) => {
            return <Badge variant={info.getValue().toLocaleLowerCase() as "draft" | "active"} className="">{`${info.getValue()}`}</Badge>;
        },
    }),
    // columnHelper.accessor("isCartable", {
    //     header: "Cartable",
    //     cell: (info) => {
    //         return <Badge variant={info.getValue() ? "verified" : "pending"} className="">{`${info.getValue() || "false"}`}</Badge>;
    //     },
    // }),
    // columnHelper.accessor("featureFlag", {
    //     header: "Feature",
    //     cell: (info) => {
    //         return <Badge variant={info.getValue() ? "verified" : "pending"} className="">{`${info.getValue() || "false"}`}</Badge>;
    //     },
    // }),
    columnHelper.accessor("createdAt", {
        header: "Last Login",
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
