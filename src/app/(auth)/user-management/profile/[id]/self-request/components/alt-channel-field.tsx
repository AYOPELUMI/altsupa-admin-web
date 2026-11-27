// components/alt-channel-fields.tsx
import { Controller, useFormContext, useWatch } from 'react-hook-form';
import {
    FormField,
    FormItem,
    FormLabel,
    FormControl,
    FormMessage,
} from '@/components/ui/form';
import { AltChannelFormData } from '../schema';
import { FileUpload } from './file-upload';
import FormFieldInput from '@/components/form fields/formFieldInput';
import FormFieldAmountInput from '@/components/form fields/formFieldAmountInput';
import FormFieldCountryCode from '@/components/form fields/FormFieldCountryCode';
import { useParams, useSearchParams } from 'next/navigation';
import FormFieldTextArea from '@/components/form fields/formFieldTextArea';
import { formatCurrency } from '@/lib/utils';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useMemo, useState, useEffect } from 'react';
import ProductSelectionModal, { SelectedProduct } from './ProductSelectionModal';
import { Button } from '@/components/ui/button';
import { useGetUserCartApi } from '../api/get-user-cart';
import { useClearUserCartApi } from '../api/clear-user-cart';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import toast from 'react-hot-toast';

export function AltChannelFields({ initialProducts, onTabChange, updateProducts, channelName }: {
    onTabChange: (arg0: string) => void,
    updateProducts: (args: SelectedProduct[]) => void,
    channelName: string,
    initialProducts: SelectedProduct[]
}) {
    const { control } = useFormContext<AltChannelFormData>();
    const searchParams = useSearchParams();
    const userId = useParams().id as string;
    const { data: cartData, isLoading: isCartLoading, refetch: refetchCart } = useGetUserCartApi(userId);
    const clearCartMutation = useClearUserCartApi();

    const [selectedProducts, setSelectedProducts] = useState<SelectedProduct[]>([]);
    const [showClearCartDialog, setShowClearCartDialog] = useState(false);
    const [pendingProducts, setPendingProducts] = useState<SelectedProduct[]>([]);
    const [totalPrice, setTotalPrice] = useState(0);

    // Check if current channel matches cart channel
    const cartChannelName = cartData?.channels?.[0]?.channelName;
    const hasCartItems = (cartData?.channels?.length ?? 0) > 0;
    const isDifferentChannel = hasCartItems && cartChannelName?.toLocaleLowerCase() !== channelName.toLocaleLowerCase();

    console.log({ cartChannelName }, { hasCartItems }, { cartData }, { isDifferentChannel })



    // Load cart data into selected products when component mounts
    useEffect(() => {
        if (cartData?.channels[0]) {
            const cartProducts = cartData.channels[0].products.map(product => ({
                ...product,
                quantity: product?.quantity || 1
            })) || []
            console.log({ cartProducts })
            setSelectedProducts(cartProducts);
        }
    }, [cartData]);

    // Calculate total price whenever selectedProducts change
    useEffect(() => {
        console.log({ selectedProducts })
        const total = selectedProducts.reduce((sum, product) => {
            return sum + (product.price * product.quantity);
        }, 0);
        setTotalPrice(total);
        updateProducts(selectedProducts);
    }, [selectedProducts]);

    const handleProductSelection = (products: SelectedProduct[]) => {
        // Check if cart has items from a different channel
        if (isDifferentChannel && products.length > 0) {
            setPendingProducts(products);
            setShowClearCartDialog(true);
        } else {
            // Same channel or no cart items, proceed normally
            setSelectedProducts(products);
        }
    };

    const handleClearCartAndProceed = async () => {
        try {
            await clearCartMutation.mutateAsync({ userId, id: userId });

            // Clear cart and set new products
            setSelectedProducts(pendingProducts);
            setShowClearCartDialog(false);
            setPendingProducts([]);

            // Refetch cart to update UI
            await refetchCart();

            toast.success("Previous cart has been cleared and new products added.",
            );
        } catch (error) {
            toast.error("Failed to clear cart. Please try again.",
            );
        }
    };

    const handleCancelClear = () => {
        setShowClearCartDialog(false);
        console.log("i got here in the  handle cancel clear")
        setPendingProducts([]);
        // Reset to previous selection
        if (cartData?.channels) {
            const cartProducts = cartData.channels.flatMap(channel =>
                channel.products?.map(product => ({
                    ...product,
                    quantity: product.quantity || 1
                })) || []
            );
            setSelectedProducts(cartProducts);
        }
    };

    // Get eligibility amount from searchParams
    const eligibilityAmount = searchParams?.get('eligibilityamount');
    const parsedEligibilityAmount = eligibilityAmount ? parseFloat(eligibilityAmount) : 0;

    // Watch the requested amount field
    const requestedAmount = useWatch({
        control,
        name: 'ProductPrice',
    }) || 0;

    const calculateEquityContribution = () => {
        const requested = Number(requestedAmount) || 0;
        const eligible = parsedEligibilityAmount || 0;
        const equity = (requested - eligible) + (0.2 * eligible);
        return equity > 0 ? formatCurrency(equity) : formatCurrency(0);
    };

    const renderMajorField = () => {
        return (<>
            <FormFieldInput
                control={control}
                name="ProductName"
                label="Product Name"
                placeholder="e.g., iPhone 15 Pro"
            />

            <FormFieldAmountInput
                control={control}
                name="ProductPrice"
                label={`Price (₦)  Eligible Amount: ${formatCurrency(Number(eligibilityAmount))}`}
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
                name="ProductDescription"
                label="Description"
                placeholder="Describe the product"
            />

            <div className="grid grid-cols-2 gap-4">
                <FormFieldInput
                    control={control}
                    name="ProductQuantity"
                    label="Quantity"
                    type="number"
                    placeholder="1"
                />
            </div>

            <FormFieldInput
                control={control}
                name="VendorName"
                label="Vendor Name"
                placeholder="Enter vendor/seller name"
            />

            <FormFieldInput
                control={control}
                name="VendorEmail"
                label="Vendor Email"
                type="email"
                placeholder="vendor@example.com"
            />
            {/* Phone Number Field */}
            <div className="grid grid-cols-3 gap-4">
                <FormFieldCountryCode
                    control={control}
                    name="VendorPhoneCountryCode"
                    label="Country Code"
                />
                <div className="col-span-2">
                    <FormFieldInput
                        control={control}
                        name={`VendorPhoneNumber`}
                        label="Phone Number"
                        placeholder="Enter phone number"
                        type="tel"
                    />
                </div>
            </div>
        </>)
    }
    console.log({ selectedProducts })
    return (
        <div className="space-y-6">
            {/* Channel mismatch warning */}
            {isDifferentChannel && (
                <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-4">
                    <div className="flex">
                        <div className="flex-shrink-0">
                            <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                            </svg>
                        </div>
                        <div className="ml-3">
                            <p className="text-sm text-yellow-700">
                                You have items from <span className="font-bold">{cartChannelName}</span> in your cart.
                                Adding products from <span className="font-bold">{channelName}</span> will require clearing your current cart.
                            </p>
                        </div>
                    </div>
                </div>
            )}

            <Tabs onValueChange={onTabChange} defaultValue={"product"}>
                <TabsList>
                    <TabsTrigger value='product'>
                        Product
                    </TabsTrigger>
                    <TabsTrigger value='custom'>
                        Custom
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="custom">
                    <div className="space-y-6">
                        {renderMajorField()}
                        <FormField
                            control={control}
                            name="InvoiceFile"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Upload Invoice</FormLabel>
                                    <FormControl>
                                        <FileUpload
                                            value={field.value}
                                            onChange={field.onChange}
                                            accept=".jpg,.jpeg,.png,.pdf"
                                            maxSize={5 * 1024 * 1024} // 5MB
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>
                </TabsContent>

                <TabsContent value="product">
                    <div className="space-y-6">
                        <div className="flex items-center justify-between">
                            <ProductSelectionModal
                                trigger={<Button disabled={isCartLoading}>
                                    {isCartLoading ? "Loading..." : "Select Products"}
                                </Button>}
                                onConfirm={(products) => {
                                    handleProductSelection(products);
                                }}
                                onStateChange={(products) => {
                                    // Track state changes in real-time
                                    handleProductSelection(products);
                                }}
                                initialSelectedProducts={selectedProducts}
                                maxSelections={10}
                            />

                            {/* Total Price Display */}
                            {selectedProducts.length > 0 && (
                                <div className="text-right">
                                    <p className="text-sm text-muted-foreground">Total Price</p>
                                    <p className="text-2xl font-bold text-primary">
                                        {formatCurrency(totalPrice)}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        Total Items: {selectedProducts.reduce((sum, p) => sum + p.quantity, 0)}
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Display selected products */}
                        {selectedProducts.length > 0 && (
                            <div className="mt-4 border rounded-lg overflow-hidden">
                                <div className="bg-muted/50 px-4 py-2 font-medium">
                                    Selected Products
                                </div>
                                <ul className="divide-y">
                                    {selectedProducts.map(product => (
                                        <li key={product.id} className='flex justify-between items-center p-4 hover:bg-muted/30'>
                                            <div className="flex-1">
                                                <p className="font-medium">{product.name}</p>
                                                <p className="text-sm text-muted-foreground">
                                                    {formatCurrency(product.price)} each
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <span className="text-sm">Qty: {product.quantity}</span>
                                                <span className="font-medium min-w-[100px] text-right">
                                                    {formatCurrency(product.price * product.quantity)}
                                                </span>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                                <div className="bg-muted/30 px-4 py-3 flex justify-between items-center">
                                    <span className="font-medium">Grand Total</span>
                                    <span className="font-bold text-lg">{formatCurrency(totalPrice)}</span>
                                </div>
                            </div>
                        )}
                    </div>
                </TabsContent>
            </Tabs>

            {/* Clear Cart Confirmation Dialog */}
            <Dialog open={showClearCartDialog} onOpenChange={setShowClearCartDialog}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Clear existing cart?</DialogTitle>
                        <DialogDescription>
                            You have items from <span className="font-bold">{cartChannelName}</span> in your cart.
                            To add products from <span className="font-bold">{channelName}</span>, we need to clear your current cart.
                            This action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant={"secondary"} onClick={handleCancelClear}>
                            Keep current cart
                        </Button>
                        <Button variant={"destructive"}
                            onClick={handleClearCartAndProceed}
                        >
                            Clear cart and continue
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}