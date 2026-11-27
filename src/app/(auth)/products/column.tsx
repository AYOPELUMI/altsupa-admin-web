import { ColumnDef, createColumnHelper } from "@tanstack/react-table";

import { TableAction } from "./tableAction";
import { Badge, badgeVariants } from "@/components/ui/badge";
import { Product } from "./api/get-all-products";
import { dateFormatter, formatCurrency } from "@/lib/utils";
import { format } from "date-fns";

const columnHelper = createColumnHelper<Product>();

export const columns: ColumnDef<Product, any>[] = [
    columnHelper.accessor("id", {
        header: "ID",
        cell: (info) => <p className="capitalize">{`${info.getValue() || "-"}`}</p>,
    }),

    columnHelper.accessor("name", {
        header: "Name",
        cell: (info) => <p className="  max-w-48 line-clamp-1">{`${info.getValue() || "-"}`}</p>,
    }),
    columnHelper.accessor("description", {
        header: "Description",
        cell: (info) => <p className="capitalize max-w-48 line-clamp-1">{`${info.getValue() || "-"}`}</p>,
    }),
    columnHelper.accessor("price", {
        header: "Price",
        cell: (info) => {
            return <p className="">{`${formatCurrency(info.getValue()) || "-"}`}</p>;
        },
    }),
    columnHelper.accessor("stock", {
        header: "Stock",
        cell: (info) => {
            return <p className="">{`${info.getValue() || "0"}`}</p>;
        },
    }),
    columnHelper.accessor("status", {
        header: "Status",
        cell: (info) => {
            return <Badge variant={info.getValue() == "APPROVED" ? "verified" : info.getValue() == "REJECTED" ? "pending" : "draft"} className="">{`${info.getValue() || "false"}`}</Badge>;
        },
    }),
    columnHelper.accessor("state", {
        header: "State",
        cell: (info) => {
            return <Badge variant={info.getValue().toLowerCase() as keyof typeof badgeVariants} className="">{`${info.getValue() || "false"}`}</Badge>;
        },
    }),
    columnHelper.accessor("category.name", {
        header: "Category",
        cell: (info) => {
            return <p className=" max-w-48 line-clamp-1 text-ellipsis">{`${(info.getValue()) || "-"}`}</p>;
        },
    }),
    columnHelper.accessor("vendor.name", {
        header: "VeNdor",
        cell: (info) => {
            return <p className=" max-w-48 line-clamp-1 text-ellipsis">{`${(info.getValue()) || "-"}`}</p>;
        },
    }),
    columnHelper.accessor("filePaths", {
        header: "File Attached",
        cell: (info) => {
            return <p className="capitalize">{`${info.getValue().length || "0"}`}</p>;
        },
    }),
    // columnHelper.accessor("approvalLimit", {
    //     header: "Approval Limit",
    //     cell: (info) => {
    //         return <p className="capitalize">{`${info.getValue() || "-"}`}</p>;
    //     },
    // }),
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
        cell: (data) => <TableAction data={data?.row?.original} />,
    }),
];
