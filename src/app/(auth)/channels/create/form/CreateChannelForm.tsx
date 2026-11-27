"use client"
import React, { useCallback, useMemo, useState } from 'react';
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
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useRouter } from 'next/navigation';
import { ModernImageDisplay } from '@/components/image/ImageDisplay';
import toast from 'react-hot-toast';
import FormFieldInput from '@/components/form fields/formFieldInput';
import FormFieldAmountInput from '@/components/form fields/formFieldAmountInput';
import FormFieldTextArea from '@/components/form fields/formFieldTextArea';
import FormFieldSelect from '@/components/form fields/formFieldSelect';
import { channelCreateSchema, ChannelCreateFormData } from '../schema';
import { useCreateChannelApi } from '../../api/create-channel';
import FormFieldCheckbox from '@/components/form fields/FormFieldCheckbox';
import { ChannelOwnerSelect } from '../../components/ChannelOwnerSelect';
import { useAssignChannelOwnerApi } from '../../api/channel-owner';

// ─── Shared array section shell ───────────────────────────────────────────────
interface ArrayFieldSectionProps {
    title: string;
    description: string;
    items: any[];
    onAdd: () => void;
    onRemove: (index: number) => void;
    children: (index: number) => React.ReactNode;
}

const ArrayFieldSection: React.FC<ArrayFieldSectionProps> = ({
    title, description, items, onAdd, onRemove, children,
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
            <div className="text-center py-8 text-gray-500">No {title.toLowerCase()} added yet</div>
        ) : (
            <div className="space-y-6">
                {items.map((item, index) => (
                    <div key={item.id} className="border rounded-lg p-4 relative">
                        <div className="flex justify-between items-center mb-4">
                            <h4 className="font-medium">{title} #{index + 1}</h4>
                            <Button
                                type="button" variant="ghost" size="sm"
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

// ─── Tenor Rule fields ─────────────────────────────────────────────────────────
const TenorRuleFields: React.FC<{ control: any; index: number }> = ({ control, index }) => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormFieldSelect
            values={[{ label: "APPLICANT", value: "Applicant" }, { label: "CORPORATE", value: "Corporate" }]}
            control={control} name={`tenorRules.${index}.applicantType`}
            label="Applicant Type" placeholder="e.g., INDIVIDUAL, CORPORATE"
        />
        <FormFieldInput control={control} name={`tenorRules.${index}.minTenorMonths`}
            label="Min Tenor Months" type="number" min={0} placeholder="Min Tenor Months" />
        <FormFieldInput control={control} name={`tenorRules.${index}.maxTenorMonths`}
            label="Max Tenor Months" type="number" min={0} placeholder="Max Tenor Months" />
        <FormFieldAmountInput control={control} name={`tenorRules.${index}.maxLoanAmount`}
            label="Max Facility Amount" min={0} placeholder="Max Facility Amount" />
        <FormFieldInput control={control} name={`tenorRules.${index}.priority`}
            label="Priority" type="number" min={0} placeholder="Priority Level" />
    </div>
);

// ─── Markup Rate fields ────────────────────────────────────────────────────────
const MarkupRateFields: React.FC<{ control: any; index: number }> = ({ control, index }) => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormFieldInput control={control} name={`markupRates.${index}.minTenorMonths`}
            label="Min Tenor Months" type="number" min={0} placeholder="Min Tenor Months" />
        <FormFieldInput control={control} name={`markupRates.${index}.maxTenorMonths`}
            label="Max Tenor Months" type="number" min={0} placeholder="Max Tenor Months" />
        <FormFieldInput control={control} name={`markupRates.${index}.rate`}
            label="Rate (%)" type="number" placeholder="Markup Rate" />
        <FormFieldSelect
            values={[{ label: "APPLICANT", value: "Applicant" }, { label: "CORPORATE", value: "Corporate" }]}
            control={control} name={`markupRates.${index}.applicantType`}
            label="Applicant Type" placeholder="e.g., INDIVIDUAL, CORPORATE"
        />
        <FormFieldInput control={control} name={`markupRates.${index}.userRole`}
            label="User Role" placeholder="e.g., ADMIN, USER" />
        <FormFieldInput control={control} name={`markupRates.${index}.priority`}
            label="Priority" type="number" min={0} placeholder="Priority Level" />
    </div>
);

// ─── Requirement fields ────────────────────────────────────────────────────────
const RequirementFields: React.FC<{ control: any; index: number }> = ({ control, index }) => {
    const { setValue, getValues } = useFormContext<ChannelCreateFormData>();
    const satisfaction = useWatch({ control, name: `requirements.${index}.satisfaction` });
    const paymentType = useWatch({ control, name: `requirements.${index}.paymentType` });
    const isPayment = satisfaction === "PAYMENT";
    const isPercentage = paymentType === "PERCENTAGE";

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormFieldInput control={control} name={`requirements.${index}.name`}
                label="Name" placeholder="e.g., Proof of Income" />
            <FormFieldSelect
                values={[
                    { label: "DOCUMENT UPLOAD", value: "DOCUMENT_UPLOAD" },
                    { label: "PAYMENT", value: "PAYMENT" },
                ]}
                control={control} name={`requirements.${index}.satisfaction`}
                label="Satisfaction Type" placeholder="Select satisfaction type"
            />
            {isPayment && (
                <>
                    <FormFieldSelect
                        values={[
                            { label: "PERCENTAGE", value: "PERCENTAGE" },
                            { label: "FIXED AMOUNT", value: "FIXED_AMOUNT" },
                        ]}
                        control={control} name={`requirements.${index}.paymentType`}
                        label="Payment Type" placeholder="Select payment type"
                    />
                    {isPercentage ? (
                        <FormFieldInput
                            control={control} name={`requirements.${index}.amount`}
                            label="Percentage (%)"
                            type="number" min={0} max={100}
                            placeholder="Enter percentage"
                        />
                    ) : (
                        <FormFieldAmountInput
                            control={control} name={`requirements.${index}.amount`}
                            label="Amount" min={0}
                            placeholder="Enter amount"
                        />
                    )}
                </>
            )}
            <FormField
                control={control} name={`requirements.${index}.mandatory`}
                render={({ field }) => (
                    <FormItem className="flex flex-row items-center space-x-3 space-y-0 pt-6">
                        <FormControl>
                            <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                        </FormControl>
                        <FormLabel>Mandatory</FormLabel>
                    </FormItem>
                )}
            />
            <FormField
                control={control} name={`requirements.${index}.isActive`}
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
                control={control} name={`requirements.${index}.isEquityContribution`}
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
            <div className="col-span-2">
                <FormFieldTextArea control={control} name={`requirements.${index}.description`}
                    placeholder="Enter requirement description" label="Description" />
            </div>
        </div>
    );
};

// ─── Main form ─────────────────────────────────────────────────────────────────
export function CreateChannelForm() {
    const router = useRouter();
    const createChannel = useCreateChannelApi();
    const assignChannelOwner = useAssignChannelOwnerApi();
    const [ownerUserId, setOwnerUserId] = useState("");
    const isLoading = createChannel.isPending || assignChannelOwner.isPending;

    const form = useForm<ChannelCreateFormData>({
        resolver: zodResolver(channelCreateSchema),
        defaultValues: {
            name: '',
            slug: '',
            description: '',
            status: 'ACTIVE',
            isCartable: false,
            isExternalCheckoutEnabled: false,
            isListedOnMarketplace: true,
            allowDashboardInvoiceCreation: false,
            allowApiInvoiceCreation: false,
            featureFlag: false,
            image: null,
            colors: [],
            maximumTenures: null,
            configuration: {
                defaultMarkupRate: 0,
                minimumTenorMonths: 0,
                maximumTenorMonths: 0,
                maximumLoanAmount: 0,
                minimumLoanAmount: 0,
                requireOrderApprovalBeforeDisbursement: true,
                orderApprovalValidityMinutes: 2880,
            },
            tenorRules: [],
            markupRates: [],
            requirements: [],
            self_request_require_invoice: false
        },
    });

    const { setValue, watch, register, control, formState: { errors, dirtyFields } } = form;

    // Auto-generate slug from name (only when slug hasn't been manually edited)
    const nameValue = watch("name");
    React.useEffect(() => {
        if (dirtyFields.slug) return;
        const generatedSlug = (nameValue ?? "")
            .toLowerCase()
            .trim()
            .replace(/\s+/g, '-')
            .replace(/[^a-z0-9-]/g, '');
        setValue("slug", generatedSlug, { shouldDirty: false, shouldValidate: Boolean(generatedSlug) });
    }, [dirtyFields.slug, nameValue, setValue]);

    // Field arrays
    const { fields: tenorRulesFields, append: appendTenorRule, remove: removeTenorRule } = useFieldArray({ control, name: "tenorRules" });
    const { fields: markupRatesFields, append: appendMarkupRate, remove: removeMarkupRate } = useFieldArray({ control, name: "markupRates" });
    const { fields: requirementsFields, append: appendRequirement, remove: removeRequirement } = useFieldArray({ control, name: "requirements" });
    const { fields: colorsFields, append: appendColor, remove: removeColor } = useFieldArray({ control, name: "colors" });

    const selectedImage = watch("image");

    const ImageFile = useCallback((file: File | undefined) => {
        if (!file) return null;
        try {
            return { url: URL.createObjectURL(file), file };
        } catch {
            return null;
        }
    }, []);

    const displayImage = useMemo(() => selectedImage ? ImageFile(selectedImage) : null, [selectedImage, ImageFile]);

    const handleImageChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) setValue("image", file, { shouldValidate: true });
    }, [setValue]);

    const handleRemoveImage = useCallback(() => setValue("image", undefined), [setValue]);

    // Default values for new array items
    const defaultTenorRule = { applicantType: "", minTenorMonths: 0, maxTenorMonths: 0, maxLoanAmount: 0, priority: 0 };
    const defaultMarkupRate = { minTenorMonths: 0, maxTenorMonths: 0, rate: 0, applicantType: "", userRole: "", priority: 0 };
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

    const onSubmit = async (data: ChannelCreateFormData) => {
        try {
            const formData = new FormData();

            formData.append("Name", data.name);
            formData.append("Slug", data.slug);

            if (data.description) formData.append("Description", data.description);
            formData.append("Status", data.status);
            formData.append("IsCartable", data.isCartable.toString());
            formData.append("IsExternalCheckoutEnabled", data.isExternalCheckoutEnabled.toString());
            formData.append("IsListedOnMarketplace", data.isListedOnMarketplace.toString());
            formData.append("AllowDashboardInvoiceCreation", data.allowDashboardInvoiceCreation.toString());
            formData.append("AllowApiInvoiceCreation", data.allowApiInvoiceCreation.toString());
            formData.append("FeatureFlag", data.featureFlag.toString());


            formData.append("self_request_require_invoice", data.self_request_require_invoice.toString());

            if (data.image instanceof File) formData.append("Image", data.image);

            if (data.colors && data.colors.length > 0) {
                data.colors.forEach((c) => formData.append("Colors", c.value));
            }

            if (data.maximumTenures != null) {
                formData.append("MaximumTenures", data.maximumTenures.toString());
            }

            const cfg = data.configuration;
            formData.append("Configuration.DefaultMarkupRate", cfg.defaultMarkupRate.toString());
            formData.append("Configuration.MinimumTenorMonths", cfg.minimumTenorMonths.toString());
            formData.append("Configuration.MaximumTenorMonths", cfg.maximumTenorMonths.toString());
            formData.append("Configuration.MaximumLoanAmount", cfg.maximumLoanAmount.toString());
            formData.append("Configuration.MinimumLoanAmount", cfg.minimumLoanAmount.toString());
            formData.append("Configuration.RequireOrderApprovalBeforeDisbursement", cfg.requireOrderApprovalBeforeDisbursement.toString());
            formData.append("Configuration.OrderApprovalValidityMinutes", cfg.orderApprovalValidityMinutes.toString());

            data.tenorRules?.forEach((rule, i) => {
                formData.append(`TenorRules[${i}].ApplicantType`, rule.applicantType);
                formData.append(`TenorRules[${i}].MinTenorMonths`, rule.minTenorMonths.toString());
                formData.append(`TenorRules[${i}].MaxTenorMonths`, rule.maxTenorMonths.toString());
                formData.append(`TenorRules[${i}].MaxLoanAmount`, rule.maxLoanAmount.toString());
                formData.append(`TenorRules[${i}].Priority`, rule.priority.toString());
            });

            data.markupRates?.forEach((rate, i) => {
                formData.append(`MarkupRates[${i}].MinTenorMonths`, rate.minTenorMonths.toString());
                formData.append(`MarkupRates[${i}].MaxTenorMonths`, rate.maxTenorMonths.toString());
                formData.append(`MarkupRates[${i}].Rate`, rate.rate.toString());
                formData.append(`MarkupRates[${i}].ApplicantType`, rate.applicantType);
                formData.append(`MarkupRates[${i}].UserRole`, rate.userRole);
                formData.append(`MarkupRates[${i}].Priority`, rate.priority.toString());
            });

            data.requirements?.forEach((req, i) => {
                formData.append(`Requirements[${i}].Name`, req.name);
                formData.append(`Requirements[${i}].Description`, req.description);
                formData.append(`Requirements[${i}].Satisfaction`, req.satisfaction);
                formData.append(`Requirements[${i}].Mandatory`, req.mandatory.toString());
                if (req.isActive !== undefined) {
                    formData.append(`Requirements[${i}].IsActive`, req.isActive.toString());
                }
                if (req.isEquityContribution) {
                    formData.append(
                        `Requirements[${i}].Metadata[type]`,
                        "equity_contribution"
                    );
                }
                if (req.satisfaction === "PAYMENT") {
                    if (req.paymentType) formData.append(`Requirements[${i}].PaymentType`, req.paymentType);
                    if (req.amount != null) {
                        const key = req.paymentType === "PERCENTAGE" ? "Percentage" : "Amount";
                        formData.append(`Requirements[${i}].${key}`, req.amount.toString());
                    }
                }
            });

            const created = await createChannel.mutateAsync(formData);
            const channelId = Number(created.data.id);
            if (ownerUserId && channelId) {
                await assignChannelOwner.mutateAsync({ channelId, userId: Number(ownerUserId) });
            }
            toast.success("Channel created!");
            router.push("/channels");
        } catch (error) {
            toast.error("Failed to create channel");
        }
    };

    return (
        <Card className="w-full">
            <CardHeader>
                <CardTitle>Create Channel</CardTitle>
                <CardDescription>Configure and launch a new channel</CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">

                        {/* Basic Information */}
                        <div className="space-y-4 border rounded-md p-4">
                            <h3 className="text-lg font-semibold">Basic Information</h3>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <FormFieldInput
                                    control={control} name="name" label="Channel Name *"
                                    placeholder="e.g., Home Improvement"
                                />
                                <FormFieldInput
                                    control={control} name="slug" label="Slug *"
                                    placeholder="e.g., home-improvement"
                                    description="URL-friendly identifier, auto-generated from name"
                                />
                            </div>

                            <FormFieldTextArea
                                control={control} name="description" label="Description"
                                placeholder="Enter channel description"
                                description="A brief description of your channel"
                            />

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {/* Status */}
                                <FormField
                                    control={control} name="status"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Status</FormLabel>
                                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Select status" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    <SelectItem value="ACTIVE">Active</SelectItem>
                                                    <SelectItem value="INACTIVE">Inactive</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                {/* Maximum Tenures */}
                                <FormFieldInput
                                    control={control} name="maximumTenures"
                                    label="Maximum Tenure (Optional)" type="number"
                                    inputMode="numeric" placeholder="Leave empty if not applicable"
                                    description="Enter a positive whole number (optional)."
                                    min={1}
                                />
                            </div>

                            {/* IsCartable */}
                            <FormFieldCheckbox
                                control={control}
                                name="isCartable"
                                label='Is Cartable'
                                description='Allow products in this channel to be added to cart'

                            />

                            <FormFieldCheckbox control={control} name="isExternalCheckoutEnabled"
                                label="External partner checkout" description="Allow this channel to create external checkouts and invoices" />
                            <FormFieldCheckbox control={control} name="isListedOnMarketplace"
                                label="Listed on AltSupa" description="Show this channel and its products in AltSupa mobile and web discovery" />
                            {watch("isExternalCheckoutEnabled") && (
                                <ChannelOwnerSelect value={ownerUserId} onChange={setOwnerUserId} disabled={isLoading} />
                            )}
                            <FormFieldCheckbox control={control} name="allowDashboardInvoiceCreation"
                                label="Dashboard invoice creation" description="Allow channel users to generate invoices in the partner dashboard" />
                            <FormFieldCheckbox control={control} name="allowApiInvoiceCreation"
                                label="API invoice creation" description="Allow the channel to generate invoices programmatically" />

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

                        </div>

                        {/* Configuration */}
                        <div className="space-y-4 border rounded-md p-4">
                            <h3 className="text-lg font-semibold">Configuration</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <FormFieldInput control={control} name="configuration.defaultMarkupRate"
                                    label="Default Markup Rate (%)" type="number" placeholder="Enter default markup rate" />
                                <FormFieldInput control={control} name="configuration.minimumTenorMonths"
                                    label="Minimum Tenor (Months)" type="number" placeholder="Enter minimum tenor" min={0} />
                                <FormFieldInput control={control} name="configuration.maximumTenorMonths"
                                    label="Maximum Tenor (Months)" type="number" placeholder="Enter maximum tenor" min={0} />
                                <FormFieldAmountInput control={control} name="configuration.minimumLoanAmount"
                                    label="Minimum Facility Amount" placeholder="Enter minimum facility amount" />
                                <FormFieldAmountInput control={control} name="configuration.maximumLoanAmount"
                                    label="Maximum Facility Amount" placeholder="Enter maximum facility amount" />
                                <FormFieldInput control={control} name="configuration.orderApprovalValidityMinutes"
                                    label="Approval validity (minutes)" type="number" min={5} placeholder="2880" />
                            </div>
                        </div>

                        {/* Tenor Rules */}
                        <ArrayFieldSection
                            title="Tenure Rules" description="Define rules based on applicant type and tenure"
                            items={tenorRulesFields} onAdd={() => appendTenorRule(defaultTenorRule)} onRemove={removeTenorRule}
                        >
                            {(index) => <TenorRuleFields control={control} index={index} />}
                        </ArrayFieldSection>

                        {/* Markup Rates */}
                        <ArrayFieldSection
                            title="Markup Rates" description="Define markup rates based on tenure and applicant type"
                            items={markupRatesFields} onAdd={() => appendMarkupRate(defaultMarkupRate)} onRemove={removeMarkupRate}
                        >
                            {(index) => <MarkupRateFields control={control} index={index} />}
                        </ArrayFieldSection>

                        {/* Requirements */}
                        <ArrayFieldSection
                            title="Requirements" description="Define channel requirements for applicants"
                            items={requirementsFields} onAdd={() => appendRequirement(defaultRequirement)} onRemove={removeRequirement}
                        >
                            {(index) => <RequirementFields control={control} index={index} />}
                        </ArrayFieldSection>

                        {/* Colors */}
                        <div className="space-y-4 border rounded-md p-4">
                            <div className="flex justify-between items-center">
                                <div>
                                    <h3 className="text-lg font-semibold">Colors</h3>
                                    <p className="text-sm text-gray-500">Define colors associated with this channel</p>
                                </div>
                                <Button type="button" variant="outline" size="sm" onClick={() => appendColor({ value: "#000000" })}>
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
                                                control={control} name={`colors.${index}.value`}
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
                                                                <Input {...colorField} placeholder="#000000" className="w-28" />
                                                            </div>
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                            <Button type="button" variant="ghost" size="sm"
                                                onClick={() => removeColor(index)}
                                                className="text-red-600 hover:text-red-700 hover:bg-red-50">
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
                                <label htmlFor="channel-image" className="block text-sm font-medium text-gray-700 mb-2">
                                    Upload Image
                                </label>
                                <div className="flex items-center gap-4">
                                    <input
                                        {...register("image")}
                                        type="file" id="channel-image"
                                        accept="image/jpeg,image/png,image/gif,image/webp"
                                        onChange={handleImageChange}
                                        className="hidden"
                                    />
                                    <Button type="button" variant="outline"
                                        onClick={() => document.getElementById("channel-image")?.click()}
                                        className="flex items-center gap-2">
                                        <Upload className="h-4 w-4" />
                                        Choose Image
                                    </Button>
                                    {displayImage && (
                                        <Button type="button" variant="ghost" onClick={handleRemoveImage}
                                            className="flex items-center gap-2 text-red-600 hover:text-red-700 hover:bg-red-50">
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
                            {displayImage && (
                                <ModernImageDisplay
                                    images={[displayImage]} onRemoveImage={handleRemoveImage} maxDisplay={1}
                                />
                            )}
                        </div>

                        {/* Actions */}
                        <div className="flex justify-end space-x-4">
                            <Button type="button" variant="outline" onClick={() => router.back()} disabled={isLoading}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={isLoading} className="w-fit">
                                {isLoading ? (
                                    <>
                                        <Upload className="mr-2 h-4 w-4 animate-spin" />
                                        Creating...
                                    </>
                                ) : (
                                    'Create Channel'
                                )}
                            </Button>
                        </div>
                    </form>
                </Form>
            </CardContent>
        </Card>
    );
}
