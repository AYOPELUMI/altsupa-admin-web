import { Button } from '@/components/ui/button'
import FormFieldTextArea from '@/components/form fields/formFieldTextArea'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Form } from '@/components/ui/form'
import { zodResolver } from '@hookform/resolvers/zod'
import React from 'react'
import { useForm } from 'react-hook-form'
import z from 'zod'
import toast from 'react-hot-toast'
import { useRouter } from 'next/navigation'
import { useRejectPendingRepaymentApi } from '../api/reject-pending-repayment'

const rejectionSchema = z.object({
    reason: z.string().min(1, "rejection reason is required"),


})
const RejectModal = ({ isOpen, toggle, applicationId, refetch }: { isOpen: boolean, toggle: () => void, applicationId: string | number, refetch: any }) => {
    const reject = useRejectPendingRepaymentApi()
    const router = useRouter()
    const form = useForm(
        {
            resolver: zodResolver(rejectionSchema),
            defaultValues: {
                reason: "",

            }
        }
    )
    const { control, handleSubmit } = form

    const onSubmit = async (data: z.infer<typeof rejectionSchema>) => {
        try {
            await reject.mutateAsync({ id: applicationId, ...data });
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


                        <div className='flex items-center justify-end gap-3'>
                            <Button disabled={reject.isPending} type='button' variant='secondary'>Cancel</Button>
                            <Button disabled={reject.isPending} variant='destructive'>Reject</Button>
                        </div>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    )
}

export default RejectModal