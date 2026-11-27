import React, { useEffect, useState } from 'react'
import ModalComponent from '@/components/modals/ModalComponent'
import PermissionList from '@/components/permissions/ViewPermissionList'
import { Button } from '@/components/ui/button'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger
} from '@/components/ui/dialog'
import { useGetARoleApi } from '../api/get-a-role'
import { groupPermissions } from '@/utils/group-permission'
import { UseRoleHookType } from '../hook'
import { Permission, Role } from '@/types/role'

const ViewPermissionModal = ({ id }: { id: number; }) => {
    const [open, setOpen] = useState(false)
    const [permissions, setPermissions] = useState<Permission[]>([])
    const [fetchedRole, setFetchedRole] = useState<Role | null>(null)


    const { data: role } = useGetARoleApi(id.toString(), { enabled: open });
    useEffect(() => {
        //console.log({ role })
        //console.log("i ran here")
        if (role?.data?.permissions) {
            setPermissions(role?.data?.permissions)

        }
    }, [role, open])
    //console.log({ open }, { id })
    // Lazy fetch — only enable query when modal is open

    const groupedPermissions = groupPermissions(permissions ?? [])
    //console.log({ groupedPermissions })

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger data-no-row-click asChild>
                <Button data-no-row-click onClick={() => {
                    setOpen(true)
                }} variant="outline">View Permission</Button>
            </DialogTrigger>
            <DialogContent className="!p-6 max-h-[80%] overflow-y-auto">
                <DialogHeader className="font-semibold">
                    <DialogTitle>{fetchedRole?.name} Permissions</DialogTitle>
                    <DialogDescription></DialogDescription>
                </DialogHeader>

                {/* {groupedPermissions > 0 ? ( */}
                <PermissionList groupedPermissions={groupedPermissions} />
                {/* // ) : (
                //     <span className="text-center">No Permissions Assigned yet!</span>
                // )} */}
            </DialogContent>
        </Dialog>
    )
}

export default ViewPermissionModal
