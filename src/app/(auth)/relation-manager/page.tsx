"use client"
import React from 'react'
import { columns } from './column'
import { DataTable } from '@/components/datatable'
import { useRouter } from "next/navigation"
import { useGetRelationManagerUsersApi } from './api/get-relation-manager-users'
import RelationManagerForm from './RelationManagerForm'
import useModal from '@/hooks/useModal'
import { Button } from '@/components/ui/button'
import PermissionGuard from '@/components/permissions/permission-protected-components'

const page = () => {

    const { data, isLoading, refetch } = useGetRelationManagerUsersApi()
    const router = useRouter();
    const { isOpen, toggle } = useModal()
    return (
        < >

            {/* <ModalComponent onOpen={() => {
                if (centralState) {
                    setUserCentralState(null)
                }
                else {
                    setUserCentralState(STATE_KEYS.RESET_PASSWORD)

                }
            }} isOpen={centralState == STATE_KEYS.RESET_PASSWORD} title={'Reset Password'} buttonText={'Reset Password'}>

                <ResetPassword
                    id={selected?.id?.toString() ?? ""}
                />
            </ModalComponent> */}
            {isOpen && (<RelationManagerForm isOpen={isOpen} toggle={toggle} onRefresh={() => refetch()}
                key={"form"}

            />)}
            <PermissionGuard requiredPermissions={["create_relationmanager:assign"]}>

                <div className='flex justify-end'>
                    <Button onClick={() => toggle()}>
                        Assign User
                    </Button>
                </div>
            </PermissionGuard>
            <DataTable
                columns={columns}
                data={data || []}
                isLoading={isLoading}

                onRowClick={(id) => router.push(`/user-management/profile/${id.id}`)}
                tableHeader={{
                    isSearchable: false,
                    isExportable: false,
                    isFilter: false,
                    isSortBy: false,


                }}

            />



            {/* <ActionModalCompoenent
                title={`Are you sure want to ${selected?.isDeactivated ? "Activate" : "Deactivate"
                    } ${selected?.firstName} ${selected?.lastName}`}
                detail={"This action is reversible"}
                modalState={actionDisclosure.isOpen}
                setModalState={actionDisclosure.onClose}
                takeAction={handleAction}
                isLoading={actionIsLoading}
            ></ActionModalCompoenent> */}

        </>
    )
}

export default page