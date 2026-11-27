// components/self-request-form.tsx
'use client';

import { useState, useEffect, useRef } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, Send, Upload, CheckCircle2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { AltChannelFields } from './components/alt-channel-field';
import { NonAltChannelFields } from './components/non-alt-channel-field';
import { RepaymentSummary } from './components/repayment-summary';
import { altChannelSchema, nonAltChannelSchema, AltChannelFormData, NonAltChannelFormData, RepaymentData, BaseSchema, baseSchema } from './schema';
import toast from 'react-hot-toast';
import { useGetRepaymentDataApi } from './api/get-repayment-data';
import { useAltSelfRequestApi } from './api/alt-self-request';
import { useNonAltSelfRequestApi } from './api/non-alt-request';
import { LoanApplication } from '@/app/(auth)/facility-requests/api/get-all-loan-applications';
import LoanApplicationPreviewModal from './components/LoanApplicationPreviewModal';
import { useConfirmSelfRequestApi } from './api/confirm-self-request';
import FormFieldSelect from '@/components/form fields/formFieldSelect';
import { useSelfRequestCartApi } from '../../../users/api/add-to-self-request-cart';
import { useSelfRequestCheckoutApi } from '../../../users/api/self-request-checkout';
import { SelectedProduct } from './components/ProductSelectionModal';
import { useConfirmCheckoutSelfRequestApi } from './api/confirm-checkout-self-request';


interface SelfRequestFormProps {
    requestType: string;
    maxTenureMonths?: number;
    minTenureMonths?: number;
    channelId: number;
    showInvoice: boolean
    isCartable: boolean
}

export function SelfRequestForm({
    requestType,
    maxTenureMonths = 24,
    minTenureMonths = 1,
    channelId,
    isCartable,
    showInvoice
}: SelfRequestFormProps) {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState<'alt' | 'non-alt'>(
        isCartable ? 'alt' : 'non-alt'
    );
    const [repaymentData, setRepaymentData] = useState<RepaymentData | null>(null);
    const [repaymentPlan, setRepaymentPlan] = useState<any | null>(null);
    const [isLoadingRepayment, setIsLoadingRepayment] = useState(false);
    const getRepaymentData = useGetRepaymentDataApi()
    const [result, setResult] = useState<LoanApplication | null>(null)
    const userId = useParams().id;
    const [selectedProducts, setSelectedProducts] = useState<SelectedProduct[]>([])
    const [checkoutApplicationIds, setCheckoutApplicationIds] = useState<number[]>([])


    // Add refs to track previous values and prevent unnecessary calls
    const prevAmountRef = useRef<number | undefined>(0);
    const prevTenureRef = useRef<number | undefined>(0);
    const isFetchingRef = useRef(false);

    const isAltChannel = activeTab === 'alt';
    const [currentTab, setCurrentTab] = useState("product")
    const schema = isAltChannel ? currentTab == "product" ? baseSchema : altChannelSchema : nonAltChannelSchema;
    const altRequest = useAltSelfRequestApi()
    const nonAltRequest = useNonAltSelfRequestApi()

    const addToCart = useSelfRequestCartApi()
    const cartCheckout = useSelfRequestCheckoutApi()

    const params = useParams()
    const confirmRequest = useConfirmSelfRequestApi()
    const confirmCartCheckout = useConfirmCheckoutSelfRequestApi()

    const form = useForm<AltChannelFormData | NonAltChannelFormData | BaseSchema>({
        resolver: zodResolver(schema),
        defaultValues: isAltChannel
            ? currentTab == "product" ? {
                tenureMonths: undefined,
            } : {
                tenureMonths: undefined,
                ProductName: '',
                ProductPrice: undefined,
                ProductDescription: '',
                ProductQuantity: undefined,
                VendorName: '',
                VendorEmail: '',
            }
            : {
                tenureMonths: undefined,
                purpose: '',
                requestedAmount: undefined,
            },
        mode: 'onChange',
    });



    // Watch for amount/tenure changes to update repayment plan
    const watchedValues = form.watch([
        isAltChannel ? 'ProductPrice' : 'requestedAmount',
        'tenureMonths'
    ]);

    console.log(form.formState.errors)

    useEffect(() => {
        const [amount, tenure] = watchedValues;

        // Check if values are valid and have actually changed
        const amountNum = currentTab == "product" ? selectedProducts.reduce((total, product) => {
            return total + (product.price * product.quantity);
        }, 0) : amount ? Number(amount) : undefined;
        const tenureNum = tenure ? Number(tenure) : undefined;

        // Only fetch if all values are valid and at least one has changed
        if (amountNum && tenureNum && !isNaN(amountNum) && tenureNum > 0) {
            // Check if values are different from previous fetch
            const hasAmountChanged = prevAmountRef.current !== amountNum;
            const hasTenureChanged = prevTenureRef.current !== tenureNum;

            // Only fetch if values have changed and we're not already fetching
            if ((hasAmountChanged || hasTenureChanged) && !isFetchingRef.current) {
                fetchRepaymentPlan(amountNum, tenureNum);
            }
        } else {
            // Clear repayment data if values are invalid
            setRepaymentData(null);
            setRepaymentPlan(null);
        }
    }, [watchedValues]); // Remove fetchRepaymentPlan from dependencies

    const fetchRepaymentPlan = async (amount: number, tenure: number) => {
        // Prevent concurrent requests
        if (isFetchingRef.current) return;

        setIsLoadingRepayment(true);
        isFetchingRef.current = true;

        try {
            // Update refs with current values
            prevAmountRef.current = amount;
            prevTenureRef.current = tenure;

            const response = await getRepaymentData.mutateAsync({
                channelId,
                tenor: tenure,
                totalCost: amount,
                contractType: 'SELF_REQUEST'
            })

            const data = await response.data;
            setRepaymentData(data);
            setRepaymentPlan({
                monthlyAmount: data.repaymentAmount / tenure,
                durationMonths: tenure,
                totalAmount: data.repaymentAmount,
            });
        } catch (error) {
            console.error('Failed to fetch repayment plan:', error);
            toast.error('Failed to calculate repayment plan');
        } finally {
            setIsLoadingRepayment(false);
            isFetchingRef.current = false;
        }
    };


    const onSubmit = async (data: AltChannelFormData | NonAltChannelFormData | BaseSchema) => {
        try {
            if (isAltChannel) {

                if (currentTab == "product") {
                    console.log("it is in product function")
                    try {
                        console.log("selectedProducts:", selectedProducts);

                        await addToCart.mutateAsync({
                                userId: userId as string,
                                product: selectedProducts.map((product) => ({
                                    productId: product.id,
                                    quantity: product.quantity
                                }))
                            });
                        const checkoutResponse = await cartCheckout.mutateAsync({
                            userId: userId as string,
                            tenure: data.tenureMonths
                        })

                        setCheckoutApplicationIds(checkoutResponse.data?.map((application) => application.id) ?? [])
                        setResult(checkoutResponse.data?.[0] ?? null)

                        return;

                    } catch (cartError) {
                        console.error("Error in add to cart:", cartError);
                        throw cartError;
                    }
                }
                // For FormData, send it directly
                const formData = new FormData();

                // Append all fields to FormData
                const contractFieldNames: Record<string, string> = {
                    ProductName: 'productName', ProductPrice: 'productPrice',
                    ProductDescription: 'productDescription', ProductQuantity: 'productQuantity',
                    VendorName: 'vendorName', VendorEmail: 'vendorEmail',
                    VendorPhoneCountryCode: 'vendorPhoneCountryCode', VendorPhoneNumber: 'vendorPhoneNumber',
                    InvoiceFile: 'invoiceFile',
                };
                Object.entries(data).forEach(([key, value]) => {
                    const fieldName = contractFieldNames[key] ?? key;
                    if (value instanceof File) {
                        formData.append(fieldName, value);
                    } else if (typeof value === 'object' && value !== null) {
                        formData.append(fieldName, JSON.stringify(value));
                    } else if (value !== undefined && value !== null) {
                        formData.append(fieldName, String(value));
                    }
                });

                // Send FormData directly
                const result = await altRequest.mutateAsync({
                    userId: params.id as string,
                    channelName: requestType,
                    formData: formData  // This should work if your API expects this structure
                });

                setResult(result.data)
            } else {
                // For non-alt channel, send data as is
                const result = await nonAltRequest.mutateAsync({
                    userId: params.id as string,
                    channelName: requestType, ...data as NonAltChannelFormData
                });

                setResult(result.data)

            }
        } catch (error) {
            console.error('Submission error:', error);
            // Handle error appropriately
        }
    };

    const tenureOptions = Array.from(
        { length: maxTenureMonths - minTenureMonths + 1 },
        (_, i) => i + minTenureMonths
    );

    const handleTabChange = (value: string) => {
        setCurrentTab(value)
        console.log(value)
    }
    const handleProductsChange = (value: SelectedProduct[]) => {
        console.log("i got here")
        setSelectedProducts(value)
    }

    return (
        <FormProvider {...form}>
            {result && (<LoanApplicationPreviewModal loading={confirmRequest.isPending || confirmCartCheckout.isPending} isOpen={result != null} onClose={() => {
                setResult(null)
                router.push(`/user-management/profile/${params.id}`)
            }} application={result} onSubmit={async () => {
                try {
                    if (result.loanType === "BUY_FACILITY") {
                        await confirmCartCheckout.mutateAsync({
                            userId: params.id as string,
                            loanApplicationIds: checkoutApplicationIds.length ? checkoutApplicationIds : [result.id]
                        })
                    } else {
                        await confirmRequest.mutateAsync({ userId: params.id as string, id: result?.id })
                    }

                    toast.success("Request Confirmed!")
                    router.push(`/user-management/profile/${params.id}`)
                    setResult(null)

                } catch (error) {

                }
            }} />)}
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                {/* Progress Indicator */}
                <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                        <span>Form Completion</span>
                        <span>
                            {Object.keys(form.formState.dirtyFields).length + 1} /{' '}
                            {Object.keys(schema.shape).length} fields
                        </span>
                    </div>
                    <Progress
                        value={
                            ((Object.keys(form.formState.dirtyFields).length + 1) /
                                Object.keys(schema.shape).length) *
                            100
                        }
                        className="h-2"
                    />
                </div>

                {/* Channel Type Indicator */}
                <Card className="bg-muted/50">
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-4">
                            <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                                {isAltChannel ? '🛒' : '💰'}
                            </div>
                            <div>
                                <h3 className="font-semibold">
                                    {isAltChannel ? requestType : 'Cash'} Request
                                </h3>
                                <p className="text-sm text-muted-foreground">
                                    {isAltChannel
                                        ? 'Request financing for a specific product'
                                        : 'Request a direct cash request'}
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Conditional Form Fields */}
                <AnimatePresence mode="wait">
                    <motion.div
                        key={activeTab}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.2 }}
                        className="space-y-6"
                    >
                        {isAltChannel ? (
                            <AltChannelFields initialProducts={selectedProducts} channelName={requestType} updateProducts={handleProductsChange} onTabChange={handleTabChange} />
                        ) : (
                            <NonAltChannelFields />
                        )}
                    </motion.div>
                </AnimatePresence>

                {/* Tenure Selection */}
                <FormFieldSelect
                    control={form.control}
                    name="tenureMonths"
                    label="Tenure (Months)"
                    placeholder="Select repayment period"
                    values={tenureOptions.map((months) => (
                        {
                            label: `${months} ${months == 1 ? "month" : "months"}`,
                            value: months
                        }
                    ))}

                />

                {/* Repayment Summary */}
                <AnimatePresence>
                    {(repaymentPlan || isLoadingRepayment) && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                        >
                            <RepaymentSummary
                                plan={repaymentPlan}
                                data={repaymentData}
                                isLoading={isLoadingRepayment}
                            />
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Submit Button */}
                <Button
                    type="submit"
                    className="w-full h-12 text-base font-semibold"
                    disabled={altRequest.isPending || nonAltRequest.isPending || cartCheckout.isPending || addToCart.isPending}
                >
                    {(altRequest.isPending || nonAltRequest.isPending || cartCheckout.isPending || addToCart.isPending) ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Submitting Request...
                        </>
                    ) : (
                        <>
                            <Send className="mr-2 h-4 w-4" />
                            Submit Request
                        </>
                    )}
                </Button>
            </form>
        </FormProvider>
    );
}
