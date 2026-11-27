import { ColumnDef, createColumnHelper } from "@tanstack/react-table";

import { TableAction } from "./tableAction";
import { Role } from "@/types/role";
import { dateFormatter } from "@/lib/utils";

const columnHelper = createColumnHelper<Role>();

export const columns: ColumnDef<Role, any>[] = [


    columnHelper.accessor("name", {
        header: "Name",
        cell: (info) => <p className="capitalize">{`${info.getValue() || "-"}`}</p>,
    }),
    columnHelper.accessor("createdAt", {
        header: "Created At",
        cell: (info) => <p className="capitalize">{`${dateFormatter(info.getValue()) || "-"}`}</p>,
    }),
    columnHelper.accessor("userCount", {
        header: "Users",
        cell: (info) => {
            return <p className="capitalize">{`${info.getValue() || "-"}`}</p>;
        },
    }),
    columnHelper.display({
        id: "actions",
        header: "Actions",
        cell: (data) => <TableAction data={data?.row?.original} />,
    }),
];
