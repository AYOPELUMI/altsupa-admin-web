import { Button } from '@/components/ui/button'
import FormFieldTextArea from '@/components/form fields/formFieldTextArea'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Form } from '@/components/ui/form'
import { zodResolver } from '@hookform/resolvers/zod'
import React from 'react'
import { useForm } from 'react-hook-form'
import z from 'zod'
import { useRejectLoanApplicationApi } from '../api/reject-loan-application'
import toast from 'react-hot-toast'
import { useRouter } from 'next/navigation'

const rejectionSchema = z.object({
    rejectionReason: z.string().min(1, "rejection reason is required"),
    notes: z.string().optional(),

})
const RejectModal = ({ isOpen, toggle, roleName, applicationId, refetch }: { isOpen: boolean, toggle: () => void, roleName: string, applicationId: string | number, refetch: any }) => {
    const reject = useRejectLoanApplicationApi()
    const router = useRouter()
    const form = useForm(
        {
            resolver: zodResolver(rejectionSchema),
            defaultValues: {
                rejectionReason: "",
                notes: ""
            }
        }
    )
    const { control, handleSubmit } = form

    const onSubmit = async (data: z.infer<typeof rejectionSchema>) => {
        try {
            await reject.mutateAsync({ roleName, id: applicationId, ...data } as unknown as any);
            toast.success("Rejected!")
            refetch()
            toggle();
        } catch (error) {

        }
    }
    return (
        <Dialog onOpenChange={toggle} open={isOpen} >
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>
                        Reject Facility Request
                    </DialogTitle>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={handleSubmit(onSubmit)}>
                        <FormFieldTextArea
                            label='Reason for Rejection'
                            name='rejectionReason'
                            control={control}
                            placeholder="Provide reason for rejecting this facility request..." />

                        <FormFieldTextArea
                            label='Rejection Notes'
                            name='notes'
                            control={control}
                            placeholder="Add any additional notes..." />
                        <div className='flex items-center justify-end gap-3'>
                            <Button disabled={reject.isPending} type='button' onClick={() => toggle()} variant='secondary'>Cancel</Button>
                            <Button disabled={reject.isPending} variant='destructive'>Reject</Button>
                        </div>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    )
}

export default RejectModal