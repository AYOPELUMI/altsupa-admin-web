import { ColumnDef, createColumnHelper } from "@tanstack/react-table";

import { TableAction } from "./tableAction";
import { UseUserHookType } from "./hook";
import { UserProfile } from "@/store/auth";
import { Badge } from "@/components/ui/badge";
import { dateFormatter } from "@/lib/utils";

const columnHelper = createColumnHelper<UserProfile>();

export const columns: ColumnDef<UserProfile, any>[] = [
    columnHelper.accessor("id", {
        header: "ID",
        cell: (info) => <p className="capitalize">{`${info.getValue() || "-"}`}</p>,
    }),

    columnHelper.accessor("firstName", {
        header: "First Name",
        cell: (info) => <p className="capitalize">{`${info.getValue() || "-"}`}</p>,
    }),
    columnHelper.accessor("lastName", {
        header: "Last Name",
        cell: (info) => <p className="capitalize">{`${info.getValue() || "-"}`}</p>,
    }),
    columnHelper.accessor("email", {
        header: "Email",
        cell: (info) => {
            return <p className=" max-w-2xl text-ellipsis line-clamp-1">{`${info.getValue() || "-"}`}</p>;
        },
    }),
    columnHelper.accessor("isActive", {
        header: "Status",
        cell: (info) => {
            return <Badge variant={info.getValue() ? "active" : "rejected"} className="">{`${info.getValue() || "false"}`}</Badge>;
        },
    }),
    columnHelper.accessor("isSystemUser", {
        header: "App User",
        cell: (info) => {
            return <Badge variant={info.getValue() ? "pending" : "verified"} className="capitalize text-nowrap">{`${!info.getValue()}`}</Badge>;
        },
    }),
    columnHelper.accessor("emailVerified", {
        header: "Email Verified",
        cell: (info) => {
            return <Badge variant={info.getValue() ? "verified" : "pending"} className="">{`${info.getValue() || "false"}`}</Badge>;
        },
    }),
    columnHelper.accessor("lastLoginAt", {
        header: "Last Login",
        cell: (info) => {
            return <p className="">{`${(dateFormatter(info.getValue())) || "-"}`}</p>;
        },
    }),
    columnHelper.accessor("createdAt", {
        header: "Date Created",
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
