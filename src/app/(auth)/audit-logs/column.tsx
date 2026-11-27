import { ColumnDef, createColumnHelper } from "@tanstack/react-table";

import { Badge } from "@/components/ui/badge";
import { dateFormatter, formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { AuditLog, useGetAllAuditLogsApi } from "./api/get-all-audit-logs";
import DescriptionContent from "@/constant/description-content";
import PermissionGuard from "@/components/permissions/permission-protected-components";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { STATE_KEYS } from "@/constant/state_key";
import useModal from "@/hooks/useModal";
import { useDeleteAuditLogsApi } from "./api/delete-audit-log";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";

const columnHelper = createColumnHelper<AuditLog>();

export const columns: ColumnDef<AuditLog, any>[] = [
    columnHelper.accessor("id", {
        header: "ID",
        cell: (info) => <p className="capitalize">{`${info.getValue() || "-"}`}</p>,
    }),




    columnHelper.accessor("action", {
        header: "Action",
        cell: (info) => {
            return <p className="">{info.getValue()}</p>;
        },
    }),
    columnHelper.accessor("userId", {
        header: "User Id",
        cell: (info) => {
            return <p className="">{info.getValue()}</p>;
        },
    }),
    columnHelper.accessor("details.Method", {
        header: "Method",
        cell: (info) => {
            return <p className="">{info.getValue()}</p>;
        },
    }),
    columnHelper.accessor("details.Path", {
        header: "Path",
        cell: (info) => {
            return <DescriptionContent description={`${info.getValue()}`} />;

        },
    }),
    columnHelper.accessor("details.QueryString", {
        header: "Query String",
        cell: (info) => {
            return <DescriptionContent description={`${info.getValue()}`} />;
        },
    }),
    columnHelper.accessor("details.StatusCode", {
        header: "Status Code",
        cell: (info) => {
            return <p className="">{`${info.getValue()}`}</p>;
        },
    }),
    columnHelper.accessor("details.HasException", {
        header: "Exception",
        cell: (info) => {
            return <p className="">{`${info.getValue()}`}</p>;
        },
    }),
    columnHelper.accessor("details.Timestamp", {
        header: "Time of action",
        cell: (info) => {
            return <p className="">{`${dateFormatter(info.getValue())}`}</p>;
        },
    }),
    columnHelper.accessor("createdAt", {
        header: "Created At",
        cell: (info) => {
            return <p className="capitalize">{`${dateFormatter(info?.getValue()) || "-"}`}</p>;
        },
    }),

    // columnHelper.display({
    //     id: "actions",
    //     header: "Actions",
    //     cell: (data) => {
    //         const { isOpen, toggle, close } = useModal()
    //         const deleteAudit = useDeleteAuditLogsApi()
    //         const selected = data.row.original;
    //         const allData = useGetAllAuditLogsApi({})
    //         return (
    //             <>
    //                 {isOpen && (
    //                     <ConfirmDialog
    //                         title={"Delete Audit Log"}
    //                         description={`Do you want to ? delete  ${selected?.id}?`}
    //                         confirmText={"Delete"}
    //                         cancelText="Cancel"
    //                         loading={deleteAudit.isPending}
    //                         onOpenChange={toggle}
    //                         isOpen={isOpen}
    //                         onConfirm={async () => {
    //                             //console.log("i am running")
    //                             try {
    //                                 await deleteAudit.mutateAsync([selected.id]);
    //                                 toast.success("Audit Deleted")
    //                                 close();
    //                                 allData.refetch()
    //                                 // setIsOpen(false); // close after success
    //                             } catch (e) { }
    //                         }}
    //                         buttonText={"Delete Tag Category"} />)}
    //                 <PermissionGuard requiredPermissions={["delete_auditlogs:bulkdelete"]}>
    //                     <Button onClick={() => { toggle(); console.log(" i am running ") }} variant={"destructive"} size={"sm"} className="cursor-pointer">
    //                         Delete
    //                     </Button>

    //                 </PermissionGuard>
    //             </>
    //         )
    //     }
    // }),
];
