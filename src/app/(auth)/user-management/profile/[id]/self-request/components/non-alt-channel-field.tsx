// components/non-alt-channel-fields.tsx
import { useFormContext } from 'react-hook-form';
import {
    FormField,
    FormItem,
    FormLabel,
    FormControl,
    FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { NonAltChannelFormData } from '../schema';
import FormFieldInput from '@/components/form fields/formFieldInput';
import FormFieldAmountInput from '@/components/form fields/formFieldAmountInput';
import { formatCurrency } from '@/lib/utils';
import { useSearchParams } from 'next/navigation';
import FormFieldTextArea from '@/components/form fields/formFieldTextArea';

export function NonAltChannelFields() {
    const { control, watch } = useFormContext<NonAltChannelFormData>();
    const searchParams = useSearchParams();

    // Get eligibility amount from searchParams
    const eligibilityAmount = searchParams?.get('eligibilityamount');
    const parsedEligibilityAmount = eligibilityAmount ? parseFloat(eligibilityAmount) : 0;

    // Watch the requested amount field
    const requestedAmount = watch('requestedAmount') || 0;

    const calculateEquityContribution = () => {
        const requested = Number(requestedAmount) || 0;
        const eligible = parsedEligibilityAmount || 0;
        const equity = (requested - eligible) + (0.2 * eligible);
        return equity > 0 ? formatCurrency(equity) : formatCurrency(0);
    };

    return (
        <div className="space-y-6">
            <FormFieldAmountInput
                control={control}
                name="requestedAmount"
                label={`Requested Amount Eligible Amount: ${formatCurrency(Number(eligibilityAmount))}`}
                placeholder="Enter amount in naira"
                description={
                    <div className="space-y-1">

                        {Number(requestedAmount) > 0 && (
                            <p className="text-sm text-muted-foreground">
                                Equity Contribution: {calculateEquityContribution()}
                            </p>
                        )}
                    </div>
                }
            />

            <FormFieldTextArea
                control={control}
                name="purpose"
                label="Purpose"
                placeholder="Describe what you need the funds for"
            />
        </div>
    );
}