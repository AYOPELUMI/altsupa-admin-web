// // components/alt-channel-fields.tsx
// import { Controller, useFormContext, useWatch, useFieldArray } from 'react-hook-form';
// import {
//     FormField,
//     FormItem,
//     FormLabel,
//     FormControl,
//     FormMessage,
// } from '@/components/ui/form';
// import { Input } from '@/components/ui/input';
// import { Textarea } from '@/components/ui/textarea';
// import { AltChannelFormData } from '../schema';
// import { FileUpload } from './file-upload';
// import PhoneInputWithCountry from "react-phone-number-input/react-hook-form";
// import FormFieldInput from '@/components/form fields/formFieldInput';
// import { useSearchParams } from 'next/navigation';
// import FormFieldTextArea from '@/components/form fields/formFieldTextArea';
// import { formatCurrency } from '@/lib/utils';
// import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
// import { CustomSelect } from '@/components/form fields/custom-select';
// import { Product, useGetAllProductsApi } from '@/app/(auth)/products/api/get-all-products';
// import { useMemo, useState, useEffect } from 'react';
// import { Button } from '@/components/ui/button';
// import { Plus, X, ChevronDown, ChevronUp } from 'lucide-react';
// import { Badge } from '@/components/ui/badge';
// import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
// import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

// // Product Item Component
// function ProductItem({ index, product, onRemove }: {
//     index: number;
//     product: Product;
//     onRemove: () => void;
// }) {
//     const [isOpen, setIsOpen] = useState(true);
//     const { control } = useFormContext<AltChannelFormData>();

//     return (
//         <Card className="relative border border-gray-200">
//             <CardHeader className="py-3 px-4 bg-gray-50">
//                 <div className="flex items-center justify-between">
//                     <div className="flex items-center gap-2">
//                         <Badge variant="outline" className="bg-white">
//                             Product {index + 1}
//                         </Badge>
//                         <CardTitle className="text-sm font-medium">
//                             {product.name}
//                         </CardTitle>
//                     </div>
//                     <div className="flex items-center gap-2">

//                         <Button
//                             type="button"
//                             variant="ghost"
//                             size="sm"
//                             onClick={onRemove}
//                             className="h-8 w-8 p-0 text-red-500 hover:text-red-700 hover:bg-red-50"
//                         >
//                             <X className="h-4 w-4" />
//                         </Button>
//                     </div>
//                 </div>
//             </CardHeader>
//             <Collapsible open={isOpen} onOpenChange={setIsOpen}>
//                 <CollapsibleTrigger>
//                     <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
//                         {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
//                     </Button>
//                 </CollapsibleTrigger>
//                 <CollapsibleContent>
//                     <CardContent className="p-4 space-y-4">
//                         <div className="grid grid-cols-2 gap-4">
//                             <FormFieldInput
//                                 control={control}
//                                 name={`selectedProducts.${index}.name`}
//                                 label="Product Name"
//                                 defaultValue={product.name}
//                                 placeholder="Product name"
//                             />
//                             <FormFieldInput
//                                 control={control}
//                                 name={`selectedProducts.${index}.price`}
//                                 label="Price (₦)"
//                                 type="number"
//                                 defaultValue={product.price}
//                                 placeholder="0.00"
//                             />
//                         </div>

//                         <FormFieldTextArea
//                             control={control}
//                             name={`selectedProducts.${index}.description`}
//                             label="Description"
//                             placeholder="Product description"
//                             rows={2}
//                         />

//                         <div className="grid grid-cols-2 gap-4">
//                             <FormFieldInput
//                                 control={control}
//                                 name={`selectedProducts.${index}.quantity`}
//                                 label="Quantity"
//                                 type="number"
//                                 defaultValue={1}
//                                 placeholder="1"
//                             />
//                             <FormFieldInput
//                                 control={control}
//                                 name={`selectedProducts.${index}.vendorName`}
//                                 label="Vendor Name"
//                                 defaultValue={product.vendor?.name || ''}
//                                 placeholder="Vendor name"
//                             />
//                         </div>

//                         <div className="grid grid-cols-3 gap-4">
//                             <FormFieldInput
//                                 control={control}
//                                 name={`selectedProducts.${index}.vendorCountryCode`}
//                                 label="Country Code"
//                                 defaultValue={product.vendor?.phoneCountryCode || ''}
//                                 placeholder="+234"
//                             />
//                             <div className="col-span-2">
//                                 <FormFieldInput
//                                     control={control}
//                                     name={`selectedProducts.${index}.vendorPhone`}
//                                     label="Phone Number"
//                                     defaultValue={product.vendor?.phoneNumber || ''}
//                                     placeholder="Phone number"
//                                     type="tel"
//                                 />
//                             </div>
//                         </div>

//                         <FormFieldInput
//                             control={control}
//                             name={`selectedProducts.${index}.vendorEmail`}
//                             label="Vendor Email"
//                             defaultValue={product.vendor?.email || ''}
//                             placeholder="vendor@example.com"
//                             type="email"
//                         />
//                     </CardContent>
//                 </CollapsibleContent>
//             </Collapsible>
//         </Card>
//     );
// }

// // Main Component
// export function AltChannelFields() {
//     const { control, formState: { errors }, watch, setValue, getValues } = useFormContext<AltChannelFormData>();
//     const searchParams = useSearchParams();
//     const [search, setSearch] = useState("");
//     const [selectedProductsList, setSelectedProductsList] = useState<any[]>([]);
//     const [activeTab, setActiveTab] = useState<"product" | "custom">("product");

//     const channelName = searchParams.get("name") as string;
//     const { data: products, isLoading } = useGetAllProductsApi({
//         name: channelName?.toLocaleLowerCase(),
//         pageSize: 100,
//         search
//     });

//     // Create a map for quick product lookup
//     const productsMap = useMemo(() => {
//         const map = new Map();
//         (products?.data ?? []).forEach((product) => {
//             map.set(product.id, product);
//         });
//         return map;
//     }, [products]);

//     const productsOptions = useMemo(() => {
//         return (products?.data ?? []).map((product) => ({
//             label: product.name,
//             value: product.id,
//         }));
//     }, [products]);

//     // Get eligibility amount from searchParams
//     const eligibilityAmount = searchParams?.get('eligibilityamount');
//     const parsedEligibilityAmount = eligibilityAmount ? parseFloat(eligibilityAmount) : 0;

//     // Calculate total requested amount from all products
//     const totalRequestedAmount = useMemo(() => {
//         return selectedProductsList.reduce((sum, product) => {
//             return sum + (Number(product.price) || 0) * (Number(product.quantity) || 1);
//         }, 0);
//     }, [selectedProductsList]);

//     // Handle product selection
//     const handleProductSelect = (selectedOptionValues: string[]) => {
//         // Get the actual product objects from the map using the selected values
//         const newProducts = selectedOptionValues
//             .map(id => productsMap.get(id))
//             .filter(product => product !== undefined);

//         // Add new products to the list
//         setSelectedProductsList(prev => {
//             // Filter out duplicates
//             const existingIds = new Set(prev.map(p => p.id));
//             const uniqueNewProducts = newProducts.filter(p => !existingIds.has(p.id));

//             // Create new products with default quantity
//             const productsToAdd = uniqueNewProducts.map(product => ({
//                 ...product,
//                 quantity: 1,
//                 // Store as separate fields for the form array
//                 formId: `${product.id}-${Date.now()}-${Math.random()}`, // Unique identifier
//             }));

//             return [...prev, ...productsToAdd];
//         });

//         // Update the main form fields with aggregated data
//         updateAggregatedFormFields([...selectedProductsList, ...newProducts]);
//     };

//     // Handle removing a single product
//     const handleRemoveProduct = (productId: string) => {
//         const updatedProducts = selectedProductsList.filter(p => p.id !== productId);
//         setSelectedProductsList(updatedProducts);
//         updateAggregatedFormFields(updatedProducts);
//     };

//     // Handle updating a product's details
//     const handleUpdateProduct = (productId: string, updatedFields: any) => {
//         const updatedProducts = selectedProductsList.map(p =>
//             p.id === productId ? { ...p, ...updatedFields } : p
//         );
//         setSelectedProductsList(updatedProducts);
//         updateAggregatedFormFields(updatedProducts);
//     };

//     // Update aggregated form fields based on all products
//     const updateAggregatedFormFields = (products: any[]) => {
//         if (products.length === 0) {
//             // Clear all fields
//             setValue('ProductName', '');
//             setValue('ProductPrice', '' as any);
//             setValue('ProductDescription', '');
//             setValue('ProductQuantity', 1 as any);
//             setValue('VendorName', '');
//             setValue('VendorEmail', '');
//             setValue('VendorPhoneCountryCode', '');
//             setValue('VendorPhoneNumber', '');
//         } else if (products.length === 1) {
//             const product = products[0];
//             setValue('ProductName', product.name);
//             setValue('ProductPrice', product.price);
//             setValue('ProductDescription', product.description || '');
//             setValue('ProductQuantity', product.quantity || 1);
//             setValue('VendorName', product.vendor?.name || '');
//             setValue('VendorEmail', product.vendor?.email || '');
//             setValue('VendorPhoneCountryCode', product.vendor?.phoneCountryCode || '');
//             setValue('VendorPhoneNumber', product.vendor?.phoneNumber || '');
//         } else {
//             // For multiple products, aggregate data
//             const totalPrice = products.reduce((sum, product) => sum + ((product.price || 0) * (product.quantity || 1)), 0);
//             const totalQuantity = products.reduce((sum, product) => sum + (product.quantity || 1), 0);

//             setValue('ProductName', 'Multiple Products');
//             setValue('ProductPrice', totalPrice);
//             setValue('ProductDescription', `${products.length} products selected: ${products.map(p => p.name).join(', ')}`);
//             setValue('ProductQuantity', totalQuantity);

//             // Clear vendor fields as they might differ
//             setValue('VendorName', '');
//             setValue('VendorEmail', '');
//             setValue('VendorPhoneCountryCode', '');
//             setValue('VendorPhoneNumber', '');
//         }
//     };

//     // Handle tab change
//     const handleTabChange = (value: string) => {
//         setActiveTab(value as "product" | "custom");

//         if (value === "custom") {
//             // When switching to custom, clear selected products
//             setSelectedProductsList([]);
//             updateAggregatedFormFields([]);
//         }
//     };

//     // Calculate equity contribution
//     const calculateEquityContribution = () => {
//         const requested = totalRequestedAmount || 0;
//         const eligible = parsedEligibilityAmount || 0;
//         const equity = (requested - eligible) + (0.2 * eligible);
//         return equity > 0 ? formatCurrency(equity) : formatCurrency(0);
//     };

//     // Render selected products as components
//     const renderSelectedProducts = () => {
//         if (selectedProductsList.length === 0) return null;

//         return (
//             <div className="mt-6 space-y-4">
//                 <div className="flex items-center justify-between">
//                     <h3 className="text-lg font-medium">Selected Products ({selectedProductsList.length})</h3>
//                     <div className="text-right">
//                         <p className="text-sm text-gray-600">
//                             Total Amount: <span className="font-semibold">{formatCurrency(totalRequestedAmount)}</span>
//                         </p>
//                         <p className="text-xs text-gray-500">
//                             Eligible Amount: {formatCurrency(parsedEligibilityAmount)}
//                         </p>
//                         {totalRequestedAmount > 0 && (
//                             <p className="text-xs text-gray-500">
//                                 Equity Contribution: {calculateEquityContribution()}
//                             </p>
//                         )}
//                     </div>
//                 </div>

//                 <div className="space-y-3">
//                     {selectedProductsList.map((product, index) => (
//                         <ProductItem
//                             key={product.formId || product.id}
//                             index={index}
//                             product={product}
//                             onRemove={() => handleRemoveProduct(product.id)}
//                         />
//                     ))}
//                 </div>
//             </div>
//         );
//     };

//     const renderMajorField = () => {
//         return (
//             <>
//                 <FormFieldInput
//                     control={control}
//                     name="ProductName"
//                     label="Product Name"
//                     placeholder="e.g., iPhone 15 Pro"
//                     disabled={selectedProductsList.length > 1}
//                 />

//                 <FormFieldInput
//                     control={control}
//                     name="ProductPrice"
//                     label={`Price (₦)`}
//                     type="number"
//                     placeholder="Enter amount in naira"
//                     disabled={selectedProductsList.length > 1}
//                 />

//                 <FormFieldTextArea
//                     control={control}
//                     name="ProductDescription"
//                     label="Description"
//                     placeholder="Describe the product"
//                     disabled={selectedProductsList.length > 1}
//                 />

//                 <div className="grid grid-cols-2 gap-4">
//                     <FormFieldInput
//                         control={control}
//                         name="ProductQuantity"
//                         label="Quantity"
//                         type="number"
//                         placeholder="1"
//                         disabled={selectedProductsList.length > 1}
//                     />
//                 </div>

//                 <FormFieldInput
//                     control={control}
//                     name="VendorName"
//                     label="Vendor Name"
//                     placeholder="Enter vendor/seller name"
//                     disabled={selectedProductsList.length > 1}
//                 />

//                 <FormFieldInput
//                     control={control}
//                     name="VendorEmail"
//                     label="Vendor Email"
//                     type="email"
//                     placeholder="vendor@example.com"
//                     disabled={selectedProductsList.length > 1}
//                 />

//                 {/* Phone Number Field */}
//                 <div className="grid grid-cols-3 gap-4">
//                     <FormFieldInput
//                         control={control}
//                         name="VendorPhoneCountryCode"
//                         label="Country Code"
//                         placeholder="e.g., +234"
//                         disabled={selectedProductsList.length > 1}
//                     />
//                     <div className="col-span-2">
//                         <FormFieldInput
//                             control={control}
//                             name="VendorPhoneNumber"
//                             label="Phone Number"
//                             placeholder="Enter phone number"
//                             type="tel"
//                             disabled={selectedProductsList.length > 1}
//                         />
//                     </div>
//                 </div>
//             </>
//         );
//     };

//     return (
//         <div className="space-y-6">
//             <Tabs defaultValue="product" onValueChange={handleTabChange}>
//                 <TabsList className="grid w-full grid-cols-2">
//                     <TabsTrigger value="product">
//                         Product Selection
//                     </TabsTrigger>
//                     <TabsTrigger value="custom">
//                         Manual Entry
//                     </TabsTrigger>
//                 </TabsList>

//                 <TabsContent value="product" className="space-y-6">
//                     <div className="space-y-4">
//                         <CustomSelect
//                             label="Select Products"
//                             data={productsOptions}
//                             onChange={(selected) => {
//                                 if (selected) {
//                                     // Convert to array of values
//                                     const values = [selected as string];
//                                     handleProductSelect(values);
//                                 }
//                             }}
//                             selectProp={{
//                                 placeholder: "Search and select products...",
//                                 isClearable: false,
//                                 isSearchable: true,
//                                 isLoading: isLoading,
//                                 onInputChange: (value) => setSearch(value),
//                             }}
//                         />

//                         {renderSelectedProducts()}

//                         {selectedProductsList.length > 0 && (
//                             <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
//                                 <p className="text-sm text-blue-800">
//                                     <span className="font-medium">📝 Note:</span> You can edit each product's details individually.
//                                     Click on a product to expand/collapse its details.
//                                 </p>
//                             </div>
//                         )}
//                     </div>
//                 </TabsContent>

//                 <TabsContent value="custom" className="space-y-6">
//                     <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
//                         <p className="text-sm text-blue-800">
//                             Enter product details manually. For multiple products, you can upload an invoice below.
//                         </p>
//                     </div>

//                     <div className="space-y-6">
//                         {renderMajorField()}

//                         <FormField
//                             control={control}
//                             name="InvoiceFile"
//                             render={({ field }) => (
//                                 <FormItem>
//                                     <FormLabel>Upload Invoice</FormLabel>
//                                     <FormControl>
//                                         <FileUpload
//                                             value={field.value}
//                                             onChange={field.onChange}
//                                             accept=".jpg,.jpeg,.png,.pdf"
//                                             maxSize={5 * 1024 * 1024} // 5MB
//                                         />
//                                     </FormControl>
//                                     <FormMessage />
//                                 </FormItem>
//                             )}
//                         />
//                     </div>
//                 </TabsContent>
//             </Tabs>
//         </div>
//     );
// }