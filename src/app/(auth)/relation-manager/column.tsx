import { ColumnDef, createColumnHelper } from "@tanstack/react-table";

import { UserProfile } from "@/store/auth";
import { Badge } from "@/components/ui/badge";
import { dateFormatter } from "@/lib/utils";
import { RelationManagerUser } from "./api/get-relation-manager-users";

const columnHelper = createColumnHelper<RelationManagerUser>();

export const columns: ColumnDef<RelationManagerUser, any>[] = [
    columnHelper.accessor("id", {
        header: "ID",
        cell: (info) => <p className="capitalize">{`${info.getValue() || "-"}`}</p>,
    }),

    columnHelper.accessor("userFirstName", {
        header: "First Name",
        cell: (info) => <p className="capitalize">{`${info.getValue() || "-"}`}</p>,
    }),
    columnHelper.accessor("userLastName", {
        header: "Last Name",
        cell: (info) => <p className="capitalize">{`${info.getValue() || "-"}`}</p>,
    }),
    columnHelper.accessor("userEmail", {
        header: "Email",
        cell: (info) => {
            return <p className=" max-w-2xl text-ellipsis line-clamp-1">{`${info.getValue() || "-"}`}</p>;
        },
    }),
    columnHelper.accessor("managerId", {
        header: "Manager ID",
        cell: (info) => <p className="capitalize">{`${info.getValue() || "-"}`}</p>,
    }),
    columnHelper.accessor("managerFirstName", {
        header: " Manager First Name",
        cell: (info) => <p className="capitalize">{`${info.getValue() || "-"}`}</p>,
    }),
    columnHelper.accessor("managerLastName", {
        header: "Manager Last Name",
        cell: (info) => <p className="capitalize">{`${info.getValue() || "-"}`}</p>,
    }),

    columnHelper.accessor("createdAt", {
        header: "Date Created",
        cell: (info) => {
            return <p className="capitalize">{`${dateFormatter(info.getValue()) || "-"}`}</p>;
        },
    }),
    // columnHelper.display({
    //     id: "actions",
    //     header: "Actions",
    //     cell: (data) => <TableAction data={data?.row?.original} />,
    // }),
];
