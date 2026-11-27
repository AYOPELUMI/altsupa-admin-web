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
import { useApprovePendingRepaymentApi } from '../api/approve-pending-repayment'

const approvalSchema = z.object({
    note: z.string().min(1, "approval Note is required"),

})
const ApprovalModal = ({ isOpen, toggle, applicationId,refetch }: { isOpen: boolean, toggle: (value: boolean) => void, applicationId: string | number, refetch: any }) => {
    const approve = useApprovePendingRepaymentApi()
    const router = useRouter()
    const form = useForm(
        {
            resolver: zodResolver(approvalSchema),
            defaultValues: {
                note: "",

            }
        }
    )

    const { control, handleSubmit } = form


    const onSubmit = async (data: z.infer<typeof approvalSchema>) => {
        try {
        
            await approve.mutateAsync({ id: applicationId, ...data });
            toast.success("Approved!")
            router.refresh();
            refetch();
            toggle(false)
        } catch (error) {

        }
    }
    return (
        <Dialog open={isOpen} onOpenChange={toggle}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>
                        Approve Details
                    </DialogTitle>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={handleSubmit(onSubmit)} className='space-y-5'>
                        <FormFieldTextArea
                            label='Approval Note'
                            name='note'
                            control={control}
                            placeholder="Add approval notes..."
                        />
                        <div className='flex items-center justify-end gap-3'>
                            <Button disabled={approve.isPending} type='button' variant='secondary'>Cancel</Button>
                            <Button disabled={approve.isPending} variant='default'>Approve</Button>
                        </div>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    )
}

export default ApprovalModal