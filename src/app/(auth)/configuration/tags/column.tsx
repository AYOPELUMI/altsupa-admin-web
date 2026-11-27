import { ColumnDef, createColumnHelper } from "@tanstack/react-table";

import { TableAction } from "./tableAction";
import { Badge } from "@/components/ui/badge";
import { dateFormatter, formatCurrency } from "@/lib/utils";
import { format } from "date-fns";
import { TagCategory } from "./api/get-all-tag-categories";
import { ChannelType } from "../../channels/api/get-all-channels";

const columnHelper = createColumnHelper<TagCategory>();

export const columns: ColumnDef<TagCategory, any>[] = [
    columnHelper.accessor("id", {
        header: "ID",
        cell: (info) => <p className="capitalize">{`${info.getValue() || "-"}`}</p>,
    }),

    columnHelper.accessor("name", {
        header: "Name",
        cell: (info) => <p className=" text-ellipsis max-w-48 line-clamp-1">{`${info.getValue() || "-"}`}</p>,
    }),


    columnHelper.accessor("status", {
        header: "Status",
        cell: (info) => {
            return <Badge variant={info.getValue() == "ACTIVE" ? "active" : "inactive"} className="">{`${info.getValue() || "false"}`}</Badge>;
        },
    }),
    columnHelper.accessor("tags", {
        header: "Tags",
        cell: (info) => {
            return <p className="">{`${(info.getValue()?.length) || "0"}`}</p>;
        },
    }),

    columnHelper.accessor("channels", {
        header: "Channel Name",
        cell: (info) => {
            return <p className="capitalize  max-w-48 line-clamp-1 text-ellipsis">{`${info.getValue().map((channel: ChannelType) => channel.name).join(",") || "-"}`}</p>;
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
        cell: (data) => <TableAction data={data?.row?.original} />,
    }),
];


