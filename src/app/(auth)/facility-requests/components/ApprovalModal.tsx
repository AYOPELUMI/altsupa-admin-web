import { Button } from '@/components/ui/button'
import FormFieldTextArea from '@/components/form fields/formFieldTextArea'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Form } from '@/components/ui/form'
import { zodResolver } from '@hookform/resolvers/zod'
import React from 'react'
import { useForm } from 'react-hook-form'
import z from 'zod'
import { useApproveLoanApplicationApi } from '../api/approve-loan-application'
import toast from 'react-hot-toast'
import { LoanApplication, RuleInput } from '../api/get-all-loan-applications'
import { useRouter } from 'next/navigation'
import { EquityContributionSection } from './EquityContributionSection'

const approvalSchema = z.object({
    approvalNote: z.string().min(1, "approval Note is required"),

})
const ApprovalModal = ({ isOpen, toggle, rule, roleName, application, refetch }: { isOpen: boolean, toggle: (value: boolean) => void, rule?: RuleInput[], roleName: string, application: LoanApplication, refetch: any }) => {
    const approve = useApproveLoanApplicationApi()
    const router = useRouter()
    const form = useForm(
        {
            resolver: zodResolver(approvalSchema),
            defaultValues: {
                approvalNote: "",

            }
        }
    )

    const { control, handleSubmit } = form


    const onSubmit = async (data: z.infer<typeof approvalSchema>) => {
        try {
            console.log({ rule })
            if (!rule || rule.length === 0) {
                toast.error("no repayment schedule is found, make sure product manager has approved this facility request");
                return;
            }
            await approve.mutateAsync({ rule, roleName, id: application.id, ...data } as unknown as any);
            toast.success("Approved!")
            router.refresh();
            refetch();
            toggle(false)
        } catch (error) {

        }
    }
    return (
        <Dialog open={isOpen} onOpenChange={toggle}>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>
                        Approve Details
                    </DialogTitle>
                </DialogHeader>
                <EquityContributionSection application={application} />
                <Form {...form}>
                    <form onSubmit={handleSubmit(onSubmit)} className='space-y-5'>
                        <FormFieldTextArea
                            label='Approval Note'
                            name='approvalNote'
                            control={control}
                            placeholder="Add approval notes..."
                        />
                        <div className='flex items-center justify-end gap-3'>
                            <Button disabled={approve.isPending} type='button' onClick={() => toggle(false)} variant='secondary'>Cancel</Button>
                            <Button disabled={approve.isPending} variant='default'>Approve</Button>
                        </div>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    )
}

export default ApprovalModal
