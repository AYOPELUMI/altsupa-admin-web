"use client"
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useForm, useFieldArray, useFormContext, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from '@/components/ui/form';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Upload, X, Plus, Trash2 } from 'lucide-react';
import { ChannelUpdateFormData, channelUpdateSchema, ExtendedChannelUpdateFormData, extendedChannelUpdateSchema } from '../schema';
import { useChannelContext } from '../../../context/channelContextProvider';
import { useUpdateChannelApi } from '../../../api/update-channel';
import { useGetAChannelApi } from '../../../api/get-a-channel';
import { useParams, useRouter } from 'next/navigation';
import { ModernImageDisplay } from '@/components/image/ImageDisplay';
import { useChannelImage } from '../../../api/get-channel-image';
import toast from 'react-hot-toast';
import { Input } from '@/components/ui/input';
import FormFieldTextArea from '@/components/form fields/formFieldTextArea';
import FormFieldInput from '@/components/form fields/formFieldInput';
import FormFieldAmountInput from '@/components/form fields/formFieldAmountInput';
import FormFieldCheckbox from '@/components/form fields/FormFieldCheckbox';
import { ChannelBankInfo, ChannelType } from '../../../api/get-all-channels';
import { Separator } from '@/components/ui/separator';
import FormFieldSelect from '@/components/form fields/formFieldSelect';
import { useUpdateChannelBankInfoApi } from '../../../api/update-channel-bank-info';
import { dateFormatter } from '@/lib/utils';
import { ChannelOwnerSelect } from '../../../components/ChannelOwnerSelect';
import { useAssignChannelOwnerApi, useGetChannelOwnerApi } from '../../../api/channel-owner';

// Component for managing arrays of items
interface ArrayFieldSectionProps {
    title: string;
    description: string;
    items: any[];
    onAdd: () => void;
    onRemove: (index: number) => void;
    children: (index: number) => React.ReactNode;
}

const ArrayFieldSection: React.FC<ArrayFieldSectionProps> = ({
    title,
    description,
    items,
    onAdd,
    onRemove,
    children
}) => (
    <div className="space-y-4 border rounded-md p-4">
        <div className="flex justify-between items-center">
            <div>
                <h3 className="text-lg font-semibold">{title}</h3>
                <p className="text-sm text-gray-500">{description}</p>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={onAdd}>
                <Plus className="h-4 w-4 mr-2" />
                Add {title}
            </Button>
        </div>
        <Separator />
        {items.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
                No {title.toLowerCase()} added yet
            </div>
        ) : (
            <div className="space-y-6">
                {items.map((item, index) => (
                    <div key={item.id} className="border rounded-lg p-4 relative">
                        <div className="flex justify-between items-center mb-4">
                            <h4 className="font-medium">{title} #{index + 1}</h4>
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => onRemove(index)}
                                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </div>
                        {children(index)}
                    </div>
                ))}
            </div>
        )}
    </div>
);

// Tenor Rules Child Component
const TenorRuleFields: React.FC<{ control: any; index: number }> = ({ control, index }) => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormFieldSelect
            values={[{ label: "APPLICANT", value: "Applicant" }, { label: "CORPORATE", value: "Corporate" }]}
            control={control}
            name={`tenorRules.${index}.applicantType`}
            label="Applicant Type"
            placeholder="e.g., INDIVIDUAL, CORPORATE"
        />
        <FormFieldInput
            control={control}
            name={`tenorRules.${index}.minTenorMonths`}
            label="Min Tenor Months"
            type="number"
            min={0}
            placeholder="Min Tenure Months"
        />
        <FormFieldInput
            control={control}
            name={`tenorRules.${index}.maxTenorMonths`}
            label="Max Tenor Months"
            type="number"
            min={0}
            placeholder="Maximum Tenure Months"
        />
        <FormFieldAmountInput
            control={control}
            name={`tenorRules.${index}.maxLoanAmount`}
            label="Max Facility Amount"
            placeholder="Max Facility Amount"
            min={0}
        />
        <FormFieldInput
            control={control}
            name={`tenorRules.${index}.priority`}
            label="Priority"
            type="number"
            min={0}
            placeholder="Priority Level"
        />


    </div>
);

// Markup Rates Child Component
const MarkupRateFields: React.FC<{ control: any; index: number }> = ({ control, index }) => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormFieldInput
            control={control}
            name={`markupRates.${index}.minTenorMonths`}
            label="Min Tenure Months"
            type="number"
            placeholder="Min Tenure Months"
            min={0}
        />
        <FormFieldInput
            control={control}
            name={`markupRates.${index}.maxTenorMonths`}
            label="Max Tenor Months"
            type="number"
            min={0}
            placeholder="Max Tenure Months"
        />
        <FormFieldInput
            control={control}
            name={`markupRates.${index}.rate`}
            label="Rate (%)"
            type="number"
            placeholder="MarkUp Rate"

        />
        <FormFieldSelect
            values={[{ label: "APPLICANT", value: "Applicant" }, { label: "CORPORATE", value: "Corporate" }]}

            control={control}
            name={`markupRates.${index}.applicantType`}
            label="Applicant Type"
            placeholder="e.g., INDIVIDUAL, CORPORATE"
        />
        <FormFieldInput
            control={control}
            name={`markupRates.${index}.userRole`}
            label="User Role"
            placeholder="e.g., ADMIN, USER"
        />
        <FormFieldInput
            control={control}
            name={`markupRates.${index}.priority`}
            label="Priority"
            type="number"
            min={0}
            placeholder="Priority Level"
        />

    </div>
);

// Requirements Child Component
const RequirementFields: React.FC<{ control: any; index: number }> = ({ control, index }) => {
    const { setValue, getValues } = useFormContext<ExtendedChannelUpdateFormData>();
    const satisfaction = useWatch({ control, name: `requirements.${index}.satisfaction` });
    const paymentType = useWatch({ control, name: `requirements.${index}.paymentType` });
    const isPayment = satisfaction === "PAYMENT";
    const isPercentage = paymentType === "PERCENTAGE";

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormFieldInput
                control={control}
                name={`requirements.${index}.name`}
                label="Name"
                placeholder="e.g., Proof of Income"
            />
            <FormFieldSelect
                values={[
                    { label: "DOCUMENT UPLOAD", value: "DOCUMENT_UPLOAD" },
                    { label: "PAYMENT", value: "PAYMENT" },
                ]}
                control={control}
                name={`requirements.${index}.satisfaction`}
                label="Satisfaction Type"
                placeholder="Select satisfaction type"
            />
            {isPayment && (
                <>
                    <FormFieldSelect
                        values={[
                            { label: "PERCENTAGE", value: "PERCENTAGE" },
                            { label: "FIXED AMOUNT", value: "FIXED_AMOUNT" },
                        ]}
                        control={control}
                        name={`requirements.${index}.paymentType`}
                        label="Payment Type"
                        placeholder="Select payment type"
                    />
                    {isPercentage ? (
                        <FormFieldInput
                            control={control}
                            name={`requirements.${index}.amount`}
                            label="Percentage (%)"
                            type="number"
                            min={0}
                            max={100}
                            placeholder="Enter percentage"
                        />
                    ) : (
                        <FormFieldAmountInput
                            control={control}
                            name={`requirements.${index}.amount`}
                            label="Amount"
                            min={0}
                            placeholder="Enter amount"
                        />
                    )}
                </>
            )}
            <FormField
                control={control}
                name={`requirements.${index}.mandatory`}
                render={({ field }) => (
                    <FormItem className="flex flex-row items-center space-x-3 space-y-0 pt-6">
                        <FormControl>
                            <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                            />
                        </FormControl>
                        <FormLabel>Mandatory</FormLabel>
                    </FormItem>
                )}
            />
            <FormField
                control={control}
                name={`requirements.${index}.isActive`}
                render={({ field }) => (
                    <FormItem className="flex flex-row items-center space-x-3 space-y-0 pt-6">
                        <FormControl>
                            <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                        </FormControl>
                        <FormLabel>Active</FormLabel>
                        <FormMessage />
                    </FormItem>
                )}
            />
            <FormField
                control={control}
                name={`requirements.${index}.isFirstStep`}
                render={({ field }) => (
                    <FormItem className="col-span-2 flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                        <FormControl>
                            <Checkbox
                                checked={field.value}
                                onCheckedChange={(checked) => {
                                    field.onChange(checked);
                                    if (checked) {
                                        setValue(`requirements.${index}.mandatory`, true);
                                    }
                                }}
                            />
                        </FormControl>
                        <div className="space-y-1">
                            <FormLabel>First Step Requirement</FormLabel>
                            <FormDescription>
                                Blocks the rest of the application until this requirement is
                                satisfied, instead of being collected at the end like most
                                requirements. Forces Mandatory on.
                            </FormDescription>
                            <FormMessage />
                        </div>
                    </FormItem>
                )}
            />
            <FormField
                control={control}
                name={`requirements.${index}.isEquityContribution`}
                render={({ field }) => (
                    <FormItem className="col-span-2 flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                        <FormControl>
                            <Checkbox
                                checked={field.value}
                                onCheckedChange={(checked) => {
                                    field.onChange(checked);
                                    if (checked) {
                                        getValues("requirements")?.forEach((_, requirementIndex) => {
                                            if (requirementIndex !== index) {
                                                setValue(`requirements.${requirementIndex}.isEquityContribution`, false);
                                            }
                                        });
                                        setValue(`requirements.${index}.satisfaction`, "PAYMENT");
                                        setValue(`requirements.${index}.mandatory`, true);
                                        setValue(`requirements.${index}.isActive`, true);
                                    }
                                }}
                            />
                        </FormControl>
                        <div className="space-y-1">
                            <FormLabel>Equity Contribution Requirement</FormLabel>
                            <FormDescription>
                                Sends metadata.type as equity_contribution. The requirement name is only a display label.
                            </FormDescription>
                            <FormMessage />
                        </div>
                    </FormItem>
                )}
            />
            {satisfaction === "DOCUMENT_UPLOAD" && (
                <div className="col-span-2">
                    <FormFieldSelect
                        values={[
                            { label: "None — plain upload (no generated template)", value: "none" },
                            { label: "Global Standing Instruction (GSI)", value: "global_standing_instruction" },
                            { label: "Offer Letter", value: "signed_offer_letter" },
                            { label: "Qard Facility Agreement", value: "qard_facility_agreement" },
                        ]}
                        control={control}
                        name={`requirements.${index}.metadata.type`}
                        label="Document Type"
                        placeholder="Select document type"
                        description="Only set this if a document should be generated for the applicant to sign. Choose 'None' for a plain upload requirement."
                    />
                </div>
            )}
            <div className="col-span-2">
                <FormFieldTextArea
                    control={control}
                    name={`requirements.${index}.description`}
                    placeholder="Enter requirement description"
                    label="Description"
                />
            </div>
        </div>
    );
};

export function ChannelUpdateForm() {
    const [convertedFile, setConvertedFile] = useState<File | undefined>(undefined);
    const [channelData, setChannelData] = useState<ChannelType | null>(null);
    const [ownerUserId, setOwnerUserId] = useState("");

    // Track whether form has already been seeded with API data so background
    // refetches don't overwrite edits the user has made.
    const hasInitialised = useRef(false);
    // Bank details local state
    const [accountNumber, setAccountNumber] = useState("");
    const [bankInfo, setBankInfo] = useState<ChannelBankInfo | null>(null);

    const id = useParams();
    const router = useRouter();
    const { selected } = useChannelContext();

    const form = useForm<ExtendedChannelUpdateFormData>({
        resolver: zodResolver(extendedChannelUpdateSchema),
        defaultValues: {
            slug: selected?.slug || '',
            description: selected?.description || '',
            featureFlag: selected?.featureFlag || false,
            isPlatformFeeBefore: selected?.isPlatformFeeBefore ?? false,
            isExternalCheckoutEnabled: selected?.isExternalCheckoutEnabled ?? false,
            isListedOnMarketplace: selected?.isListedOnMarketplace ?? true,
            allowDashboardInvoiceCreation: selected?.allowDashboardInvoiceCreation ?? false,
            allowApiInvoiceCreation: selected?.allowApiInvoiceCreation ?? false,
            image: null,
            colors: (selected?.colors || []).map((c) => ({ value: c })),
            maximumTenures: selected?.maximumTenures ?? null,
            configuration: selected?.configuration ? {
                defaultMarkupRate: selected.configuration.defaultMarkupRate,
                minimumTenorMonths: selected.configuration.minimumTenorMonths,
                maximumTenorMonths: selected.configuration.maximumTenorMonths,
                maximumLoanAmount: selected.configuration.maximumLoanAmount,
                minimumLoanAmount: selected.configuration.minimumLoanAmount,
                allowFullEquityContribution: selected.configuration.allowFullEquityContribution ?? false,
                requireOrderApprovalBeforeDisbursement: selected.configuration.requireOrderApprovalBeforeDisbursement ?? true,
                orderApprovalValidityMinutes: selected.configuration.orderApprovalValidityMinutes ?? 2880,

            } : {
                defaultMarkupRate: 0,
                minimumTenorMonths: 0,
                maximumTenorMonths: 0,
                maximumLoanAmount: 0,
                minimumLoanAmount: 0,
                allowFullEquityContribution: false,
                requireOrderApprovalBeforeDisbursement: true,
                orderApprovalValidityMinutes: 2880,

            },
            tenorRules: selected?.tenorRules || [],
            markupRates: selected?.markupRates || [],
            requirements: selected?.requirements || [],
            self_request_require_invoice: selected?.self_request_require_invoice || false,
        },
    });

    // Field arrays for dynamic forms
    const { fields: tenorRulesFields, append: appendTenorRule, remove: removeTenorRule } = useFieldArray({
        control: form.control,
        name: "tenorRules"
    });

    const { fields: markupRatesFields, append: appendMarkupRate, remove: removeMarkupRate } = useFieldArray({
        control: form.control,
        name: "markupRates"
    });

    const { fields: requirementsFields, append: appendRequirement, remove: removeRequirement } = useFieldArray({
        control: form.control,
        name: "requirements"
    });

    const { fields: colorsFields, append: appendColor, remove: removeColor } = useFieldArray({
        control: form.control,
        name: "colors"
    });

    const { getChannelImage } = useChannelImage();
    const { setValue, watch, register, control, formState: { errors } } = form;

    const selectedImage = watch("image");
    const updateChannel = useUpdateChannelApi();
    const channel = useGetAChannelApi(id?.id as string ?? "", { gcTime: 0, staleTime: 0 });
    const channelOwner = useGetChannelOwnerApi(id?.id as string);
    const assignChannelOwner = useAssignChannelOwnerApi();
    const isLoading = updateChannel.isPending || assignChannelOwner.isPending;

    useEffect(() => {
        if (channelOwner.data) setOwnerUserId(channelOwner.data.userId.toString());
    }, [channelOwner.data]);

    // Bank details APIs
    const updateBankInfo = useUpdateChannelBankInfoApi();
    const isBankLoading = updateBankInfo.isPending;

    // ✅ Safe ImageFile function with error handling
    const ImageFile = useCallback((file: File | undefined) => {
        if (!file) return null;
        try {
            return {
                url: URL.createObjectURL(file),
                file: file,
            };
        } catch (error) {
            console.error("Error creating object URL:", error);
            return null;
        }
    }, []);

    // console.log({ form }, form.formState.errors)

    useEffect(() => {
        if (channel.data && !hasInitialised.current) {
            hasInitialised.current = true;
            setChannelData(channel.data);
            if (channel.data.bank) {
                setAccountNumber(channel.data.bank.accountNumber ?? "");
                setBankInfo(channel.data.bank);
            }
            form.reset({
                slug: channel.data.slug ?? "",
                description: channel.data.description ?? "",
                featureFlag: channel.data.featureFlag,
                isPlatformFeeBefore: channel.data.isPlatformFeeBefore ?? false,
                isCartable: channel.data.isCartable ?? false,
                isExternalCheckoutEnabled: channel.data.isExternalCheckoutEnabled ?? false,
                isListedOnMarketplace: channel.data.isListedOnMarketplace ?? true,
                allowDashboardInvoiceCreation: channel.data.allowDashboardInvoiceCreation ?? false,
                allowApiInvoiceCreation: channel.data.allowApiInvoiceCreation ?? false,
                self_request_require_invoice: channel.data.self_request_require_invoice ?? false,
                colors: (channel.data.colors || []).map((c) => ({ value: c })),
                maximumTenures: channel.data.maximumTenures ?? selected?.maximumTenures ?? null,
                image: form.getValues("image") ?? null,
                configuration: {
                    defaultMarkupRate: channel.data.configuration?.defaultMarkupRate ?? 0,
                    minimumTenorMonths: channel.data.configuration?.minimumTenorMonths ?? 0,
                    maximumTenorMonths: channel.data.configuration?.maximumTenorMonths ?? 0,
                    maximumLoanAmount: channel.data.configuration?.maximumLoanAmount ?? 0,
                    minimumLoanAmount: channel.data.configuration?.minimumLoanAmount ?? 0,
                    allowFullEquityContribution: channel.data.configuration?.allowFullEquityContribution ?? false,
                    requireOrderApprovalBeforeDisbursement: channel.data.configuration?.requireOrderApprovalBeforeDisbursement ?? true,
                    orderApprovalValidityMinutes: channel.data.configuration?.orderApprovalValidityMinutes ?? 2880,

                },
                tenorRules: channel.data.tenorRules || [],
                markupRates: channel.data.markupRates || [],
                requirements: (channel.data.requirements || []).map((req) => ({
                    ...req,
                    amount: req.paymentType === "PERCENTAGE" ? req.percentage : req.amount,
                    isActive: req.isActive ?? true,
                    isEquityContribution:
                        req.metadata?.type === "equity_contribution",
                })),
            });
        }
    }, [channel?.data]);

    // ✅ Convert URL to File inside useEffect
    useEffect(() => {
        const convert = async () => {
            if (channelData?.iconUrl) {
                try {
                    const file = (await getChannelImage(channelData.iconUrl)) as File;
                    setConvertedFile(file ?? undefined);
                } catch (error) {
                    console.error("Error converting URL to file:", error);
                    setConvertedFile(undefined);
                }
            } else {
                setConvertedFile(undefined);
            }
        };
        convert();
    }, [channelData]);

    // ✅ Update Image field when convertedFile is ready
    useEffect(() => {
        if (convertedFile) {
            setValue("image", convertedFile);
        }
    }, [convertedFile]);

    const onSubmit = async (data: ExtendedChannelUpdateFormData) => {
        try {
            const formData = new FormData();

            // Append all fields according to API requirements
            if (data.slug) {
                formData.append("slug", data.slug);
            }
            if (data.description !== undefined) {
                formData.append("Description", data.description);
            }

            if (data.featureFlag !== undefined) {
                formData.append("FeatureFlag", data.featureFlag.toString());
            }
            if (data.isCartable !== undefined) {
                formData.append("IsCartable", data.isCartable.toString());
            }
            if (data.isExternalCheckoutEnabled !== undefined) formData.append("is_external_checkout_enabled", data.isExternalCheckoutEnabled.toString());
            if (data.isListedOnMarketplace !== undefined) formData.append("is_listed_on_marketplace", data.isListedOnMarketplace.toString());
            if (data.allowDashboardInvoiceCreation !== undefined) formData.append("allow_dashboard_invoice_creation", data.allowDashboardInvoiceCreation.toString());
            if (data.allowApiInvoiceCreation !== undefined) formData.append("allow_api_invoice_creation", data.allowApiInvoiceCreation.toString());
            if (data.self_request_require_invoice !== undefined) {
                formData.append("self_request_require_invoice", data.self_request_require_invoice.toString());
            }

            if (data.isPlatformFeeBefore !== undefined) {
                formData.append(
                    "isPlatformFeeBefore",
                    data.isPlatformFeeBefore.toString()
                );
            }

            if (data.image instanceof File) {
                formData.append("Image", data.image);
            }

            if (data.colors && data.colors.length > 0) {
                data.colors.forEach((color) => {
                    formData.append("Colors", color.value);
                });
            }

            if (data.maximumTenures !== undefined && data.maximumTenures !== null) {
                formData.append("MaximumTenures", data.maximumTenures.toString());
            }

            // Configuration
            if (data.configuration) {
                formData.append("configuration", JSON.stringify(data.configuration));
            }

            // Arrays with proper index keys
            if (data.tenorRules && data.tenorRules.length > 0) {
                data.tenorRules.forEach((rule, index) => {
                    formData.append(`TenorRules[${index}].ApplicantType`, rule.applicantType);
                    formData.append(`TenorRules[${index}].MinTenorMonths`, rule.minTenorMonths.toString());
                    formData.append(`TenorRules[${index}].MaxTenorMonths`, rule.maxTenorMonths.toString());
                    formData.append(`TenorRules[${index}].MaxLoanAmount`, rule.maxLoanAmount.toString());
                    formData.append(`TenorRules[${index}].Priority`, rule.priority.toString());
                    // Add metadata if exists

                });
            }

            if (data.markupRates && data.markupRates.length > 0) {
                data.markupRates.forEach((rate, index) => {
                    formData.append(`MarkupRates[${index}].MinTenorMonths`, rate.minTenorMonths.toString());
                    formData.append(`MarkupRates[${index}].MaxTenorMonths`, rate.maxTenorMonths.toString());
                    formData.append(`MarkupRates[${index}].Rate`, rate.rate.toString());
                    formData.append(`MarkupRates[${index}].ApplicantType`, rate.applicantType);
                    formData.append(`MarkupRates[${index}].UserRole`, rate.userRole);
                    formData.append(`MarkupRates[${index}].Priority`, rate.priority.toString());

                });
            }

            if (data.requirements && data.requirements.length > 0) {
                data.requirements.forEach((req, index) => {
                    formData.append(`Requirements[${index}].Name`, req.name);
                    formData.append(`Requirements[${index}].Description`, req.description);
                    formData.append(`Requirements[${index}].Satisfaction`, req.satisfaction);
                    formData.append(`Requirements[${index}].Mandatory`, req.mandatory.toString());
                    if (req.isActive !== undefined) {
                        formData.append(`Requirements[${index}].IsActive`, req.isActive.toString());
                    }
                    formData.append(`Requirements[${index}].IsFirstStep`, (req.isFirstStep ?? false).toString());
                    // Round-trip whatever metadata this requirement already carries (e.g.
                    // type: "global_standing_instruction" / "signed_offer_letter" /
                    // "qard_facility_agreement") so saving the channel doesn't silently
                    // wipe the tag other parts of the app key off of. Equity contribution
                    // still forces its own type, same as before.
                    const requirementMetadata: Record<string, string | number | boolean | undefined> = {
                        ...(req.metadata ?? {}),
                        ...(req.isEquityContribution ? { type: "equity_contribution" } : {}),
                    };
                    Object.entries(requirementMetadata).forEach(([key, value]) => {
                        // "none" is the explicit "plain upload" choice in the Document Type
                        // select (Radix Select can't use an empty string as an item value).
                        if (value === "" || value === undefined || value === null || value === "none") return;
                        formData.append(`Requirements[${index}].Metadata[${key}]`, String(value));
                    });
                    if (req.satisfaction === "PAYMENT") {
                        if (req.paymentType) {
                            formData.append(`Requirements[${index}].PaymentType`, req.paymentType);
                        }
                        if (req.amount != null) {
                            const amountKey = req.paymentType === "PERCENTAGE" ? "Percentage" : "Amount";
                            formData.append(`Requirements[${index}].${amountKey}`, req.amount.toString());
                        }
                    }
                });
            }

            await updateChannel.mutateAsync({ id: id?.id as string, formData: formData });
            if (ownerUserId) {
                await assignChannelOwner.mutateAsync({
                    channelId: Number(id?.id),
                    userId: Number(ownerUserId),
                });
            }
            toast.success("Channel Updated!");
            router.push(`/channels/${id?.id}`);

        } catch (error) {
            console.error("Error updating channel:", error);
            toast.error("Failed to update channel");
        }
    }

    const handleImageChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            setValue("image", file, { shouldValidate: true });
        }
    }, [setValue]);

    const handleRemoveImage = useCallback(() => {
        setValue("image", undefined);
    }, [setValue]);

    const handleClearAll = useCallback(() => {
        setValue("image", undefined);
    }, [setValue]);

    // Default values for new items
    const defaultTenorRule = {
        applicantType: "",
        minTenorMonths: 0,
        maxTenorMonths: 0,
        maxLoanAmount: 0,
        priority: 0,

    };

    const defaultMarkupRate = {
        minTenorMonths: 0,
        maxTenorMonths: 0,
        rate: 0,
        applicantType: "",
        userRole: "",
        priority: 0,

    };

    const defaultRequirement = {
        name: "",
        description: "",
        satisfaction: "DOCUMENT_UPLOAD",
        paymentType: undefined,
        amount: null,
        mandatory: false,
        isActive: true,
        isEquityContribution: false,
    };

    // ✅ Safe image display logic with useMemo
    const displayImage = useMemo(() => {
        return selectedImage ? ImageFile(selectedImage) : null;
    }, [selectedImage, ImageFile]);

    return (
        <Card className="w-full">
            <CardHeader>
                <CardTitle>Update {channelData?.name} Channel</CardTitle>
                <CardDescription>
                    Update your channel settings and information
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                        {/* Basic Information */}
                        <div className="space-y-4 border rounded-md p-4">
                            <h3 className="text-lg font-semibold">Basic Information</h3>

                            <FormFieldInput
                                control={form.control}
                                name="slug"
                                label="Slug"
                                placeholder="e.g., salary-advance"
                                maxLength={150}
                                description="Lowercase letters, numbers, and hyphens only. Must be unique."
                            />

                            <FormFieldTextArea
                                control={form.control}
                                name="description"
                                label='Description'
                                placeholder='Enter channel description'
                                description='A brief description of your channel' />

                            {/* IsCartable */}
                            <FormFieldCheckbox
                                control={control}
                                name="isCartable"
                                label='Is Cartable'
                                description='Allow products in this channel to be added to cart'

                            />
                            <FormFieldCheckbox control={control} name="isExternalCheckoutEnabled" label="External partner checkout" description="Allow external checkout and invoice flows" />
                            <FormFieldCheckbox control={control} name="isListedOnMarketplace" label="Listed on AltSupa" description="Show this channel and its products in AltSupa mobile and web discovery" />
                            {watch("isExternalCheckoutEnabled") && (
                                <ChannelOwnerSelect
                                    value={ownerUserId}
                                    onChange={setOwnerUserId}
                                    initialOwner={channelOwner.data}
                                    disabled={isLoading}
                                />
                            )}
                            <FormFieldCheckbox control={control} name="allowDashboardInvoiceCreation" label="Dashboard invoices" description="Allow invoices from the partner dashboard" />
                            <FormFieldCheckbox control={control} name="allowApiInvoiceCreation" label="API invoices" description="Allow programmatic invoice generation" />

                            {/* Feature Flag */}
                            <FormFieldCheckbox
                                control={control}
                                name="featureFlag"
                                label='Feature Flag'
                                description='Enable or disable this feature for your channel'
                            />

                            {/* self_request_require_invoice */}
                            <FormFieldCheckbox
                                control={control}
                                name="self_request_require_invoice"
                                label='Self Request Require Invoice'
                                description='Require invoice for self requests'

                            />

                            <FormField
                                control={form.control}
                                name="isPlatformFeeBefore"
                                render={({ field }) => (
                                    <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md p-4">
                                        <FormControl>
                                            <Checkbox
                                                checked={field.value}
                                                onCheckedChange={field.onChange}
                                            />
                                        </FormControl>
                                        <div className="space-y-1 leading-none">
                                            <FormLabel>Platform Fee Before</FormLabel>
                                            <FormDescription>
                                                Apply the platform fee before processing applications for this channel.
                                            </FormDescription>
                                        </div>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {/* Maximum Tenures */}
                            <FormFieldInput
                                control={form.control}
                                label='Maximum Tenure (Optional)'
                                name="maximumTenures"
                                type="number"
                                inputMode="numeric"
                                placeholder='Leave empty if not applicable'
                                description='Enter a positive whole number (optional).'
                                pattern="[0-9]"
                                min={1} />
                        </div>

                        {/* Configuration Fields */}
                        <div className="space-y-4 border rounded-md p-4">
                            <h3 className="text-lg font-semibold">Configuration</h3>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <FormFieldInput
                                    control={form.control}
                                    label='Default Markup Rate (%)'
                                    name="configuration.defaultMarkupRate"
                                    type="number"
                                    placeholder='Enter default markup rate'

                                />

                                <FormFieldInput
                                    control={form.control}
                                    label='Minimum Tenor (Months)'
                                    name="configuration.minimumTenorMonths"
                                    type="number"
                                    placeholder='Enter minimum tenor'
                                    min={1}
                                />

                                <FormFieldInput
                                    control={form.control}
                                    label='Maximum Tenor (Months)'
                                    name="configuration.maximumTenorMonths"
                                    type="number"
                                    placeholder='Enter maximum tenor'
                                    min={1}
                                />

                                <FormFieldAmountInput
                                    control={form.control}
                                    label='Minimum Facility Amount'
                                    name="configuration.minimumLoanAmount"
                                    placeholder='Enter minimum Facility amount'
                                />

                                <FormFieldAmountInput
                                    control={form.control}
                                    label='Maximum Facility Amount'
                                    name="configuration.maximumLoanAmount"
                                    placeholder='Enter maximum Facility amount'
                                />
                                <FormFieldCheckbox
                                    control={form.control}
                                    name="configuration.allowFullEquityContribution"
                                    label="Allow customer to pay the full purchase amount (outright purchase)"
                                />
                                <FormFieldInput control={form.control}
                                    name="configuration.orderApprovalValidityMinutes"
                                    label="Order approval validity (minutes)" type="number" min={5} placeholder="2880" />
                            </div>
                        </div>

                        {/* Tenor Rules Section */}
                        <ArrayFieldSection
                            title="Tenure Rules"
                            description="Define rules based on applicant type and tenure"
                            items={tenorRulesFields}
                            onAdd={() => appendTenorRule(defaultTenorRule)}
                            onRemove={removeTenorRule}
                        >
                            {(index) => <TenorRuleFields control={control} index={index} />}
                        </ArrayFieldSection>

                        {/* Markup Rates Section */}
                        <ArrayFieldSection
                            title="Markup Rates"
                            description="Define markup rates based on tenure and applicant type"
                            items={markupRatesFields}
                            onAdd={() => appendMarkupRate(defaultMarkupRate)}
                            onRemove={removeMarkupRate}
                        >
                            {(index) => <MarkupRateFields control={control} index={index} />}
                        </ArrayFieldSection>

                        {/* Requirements Section */}
                        <ArrayFieldSection
                            title="Requirements"
                            description="Define channel requirements for applicants"
                            items={requirementsFields}
                            onAdd={() => appendRequirement(defaultRequirement)}
                            onRemove={removeRequirement}
                        >
                            {(index) => <RequirementFields control={control} index={index} />}
                        </ArrayFieldSection>

                        {/* Colors Section */}
                        <div className="space-y-4 border rounded-md p-4">
                            <div className="flex justify-between items-center">
                                <div>
                                    <h3 className="text-lg font-semibold">Colors</h3>
                                    <p className="text-sm text-gray-500">Define colors associated with this channel</p>
                                </div>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => appendColor({ value: "#000000" })}
                                >
                                    <Plus className="h-4 w-4 mr-2" />
                                    Add Color
                                </Button>
                            </div>
                            <Separator />
                            {colorsFields.length === 0 ? (
                                <div className="text-center py-4 text-gray-500 text-sm">No colors added yet</div>
                            ) : (
                                <div className="flex flex-wrap gap-3">
                                    {colorsFields.map((field, index) => (
                                        <div key={field.id} className="flex items-center gap-2">
                                            <FormField
                                                control={control}
                                                name={`colors.${index}.value`}
                                                render={({ field: colorField }) => (
                                                    <FormItem className="flex items-center gap-2 space-y-0">
                                                        <FormControl>
                                                            <div className="flex items-center gap-2">
                                                                <input
                                                                    type="color"
                                                                    value={colorField.value || "#000000"}
                                                                    onChange={(e) => colorField.onChange(e.target.value)}
                                                                    className="h-9 w-12 cursor-pointer rounded border p-1"
                                                                />
                                                                <Input
                                                                    {...colorField}
                                                                    placeholder="#000000"
                                                                    className="w-28"
                                                                />
                                                            </div>
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => removeColor(index)}
                                                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Image Upload */}
                        <div className="space-y-4 border rounded-md p-4">
                            <h3 className="text-lg font-semibold">Channel Image</h3>

                            <div>
                                <label
                                    htmlFor="images"
                                    className="block text-sm font-medium text-gray-700 mb-2"
                                >
                                    Upload Image
                                </label>

                                {/* File Input */}
                                <div className="flex items-center gap-4">
                                    <input
                                        {...register("image")}
                                        type="file"
                                        id="images"
                                        accept="image/jpeg,image/png,image/gif,image/webp"
                                        onChange={handleImageChange}
                                        className="hidden"
                                    />

                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => document.getElementById("images")?.click()}
                                        className="flex items-center gap-2"
                                    >
                                        <Upload className="h-4 w-4" />
                                        Choose Image
                                    </Button>

                                    {displayImage != null && (
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            onClick={handleClearAll}
                                            className="flex items-center gap-2 text-red-600 hover:text-red-700 hover:bg-red-50"
                                        >
                                            <X className="h-4 w-4" />
                                            Clear Image
                                        </Button>
                                    )}
                                </div>

                                {errors.image && (
                                    <p className="mt-1 text-sm text-red-600">{errors.image?.message}</p>
                                )}

                                {displayImage && (
                                    <p className="mt-2 text-sm text-gray-600">1 image selected</p>
                                )}
                            </div>

                            {/* Image Display - Only render when we have a valid image */}
                            {displayImage && (
                                <ModernImageDisplay
                                    images={[displayImage]}
                                    onRemoveImage={handleRemoveImage}
                                    maxDisplay={1}
                                />
                            )}
                        </div>

                        {/* Bank Details */}
                        <div className="space-y-4 border rounded-md p-4">
                            <div>
                                <h3 className="text-lg font-semibold">Bank Details</h3>
                                <p className="text-sm text-gray-500">
                                    Enter an account number to verify and update the channel bank account.
                                </p>
                            </div>
                            <Separator />
                            <div className="space-y-2">
                                <label htmlFor="bank-account-number" className="text-sm font-medium">
                                    Account Number
                                </label>
                                <Input
                                    id="bank-account-number"
                                    inputMode="numeric"
                                    value={accountNumber}
                                    onChange={(e) =>
                                        setAccountNumber(e.target.value.replace(/\D/g, "").slice(0, 10))
                                    }
                                    placeholder="Enter account number"
                                    maxLength={10}
                                />
                            </div>

                            {bankInfo && (
                                <div className="rounded-md border bg-muted/30 p-4 space-y-3">
                                    <div className="grid grid-cols-1 gap-3 text-sm md:grid-cols-2">
                                        <div>
                                            <p className="text-muted-foreground">Account name</p>
                                            <p className="font-medium">{bankInfo.accountName || "-"}</p>
                                        </div>
                                        <div>
                                            <p className="text-muted-foreground">Verified at</p>
                                            <p className="font-medium">
                                                {bankInfo.verifiedAt ? dateFormatter(bankInfo.verifiedAt) : "-"}
                                            </p>
                                        </div>
                                    </div>

                                    <Separator />

                                    <div>
                                        <p className="text-sm font-medium mb-2">Core banking details</p>
                                        <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm md:grid-cols-3">
                                            <div>
                                                <dt className="text-muted-foreground">Branch</dt>
                                                <dd>{bankInfo.coreBankingDetails?.branch ?? "-"}</dd>
                                            </div>
                                            <div>
                                                <dt className="text-muted-foreground">Currency</dt>
                                                <dd>{bankInfo.coreBankingDetails?.currency ?? "-"}</dd>
                                            </div>
                                            <div>
                                                <dt className="text-muted-foreground">Account GL</dt>
                                                <dd>{bankInfo.coreBankingDetails?.accountGl ?? "-"}</dd>
                                            </div>
                                            <div>
                                                <dt className="text-muted-foreground">Serial number</dt>
                                                <dd>{bankInfo.coreBankingDetails?.serialNumber ?? "-"}</dd>
                                            </div>
                                            <div>
                                                <dt className="text-muted-foreground">CIF number</dt>
                                                <dd>{bankInfo.coreBankingDetails?.cifNumber ?? "-"}</dd>
                                            </div>
                                            <div>
                                                <dt className="text-muted-foreground">Additional reference</dt>
                                                <dd>{bankInfo.coreBankingDetails?.additionalRef || "-"}</dd>
                                            </div>
                                        </dl>
                                    </div>
                                </div>
                            )}
                            <div className="flex justify-end">
                                <Button
                                    type="button"
                                    variant="outline"
                                    disabled={isBankLoading || accountNumber.length !== 10}
                                    onClick={() =>
                                        updateBankInfo.mutate(
                                            {
                                                id: id?.id as string,
                                                bankAccountNumber: accountNumber,
                                            },
                                            {
                                                onSuccess: (response) => {
                                                    setBankInfo(response.data.bank);
                                                    setAccountNumber(response.data.bank.accountNumber);
                                                    toast.success(response.message);
                                                },
                                                onError: (err: any) => {
                                                    const apiError =
                                                        typeof err?.response?.data?.data === "string"
                                                            ? err.response.data.data
                                                            : err?.response?.data?.message;

                                                    toast.error(
                                                        apiError || err?.message || "Failed to save bank details"
                                                    );
                                                },
                                            }
                                        )
                                    }
                                >
                                    {isBankLoading ? (
                                        <>
                                            <Upload className="mr-2 h-4 w-4 animate-spin" />
                                            Saving...
                                        </>
                                    ) : (
                                        "Save Bank Details"
                                    )}
                                </Button>
                            </div>
                        </div>

                        {/* Submit Button */}
                        <div className='flex justify-end space-x-4'>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => router.back()}
                                disabled={isLoading}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={isLoading} className="w-fit">
                                {isLoading ? (
                                    <>
                                        <Upload className="mr-2 h-4 w-4 animate-spin" />
                                        Updating...
                                    </>
                                ) : (
                                    'Update Channel'
                                )}
                            </Button>
                        </div>
                    </form>
                </Form>
            </CardContent>
        </Card>
    );
}
