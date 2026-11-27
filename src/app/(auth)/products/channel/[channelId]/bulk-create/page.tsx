// app/bulk-accounts/page.tsx
"use client"

import { useParams } from "next/navigation";
import { useGetUsersOnboardingSourceApi } from "../../../../user-management/users/api/get-user-onboarding-source";
import { useMemo } from "react";
import { useGetAChannelApi } from "@/app/(auth)/channels/api/get-a-channel";
import { useGetAllVendorsApi } from "@/app/(auth)/vendors/api/get-all-vendors";
import { BulkUpload, FieldConfig, ResultConfig } from "@/components/create-bulk/create-bulk";
import { useGetAllChannelsApi } from "@/app/(auth)/channels/api/get-all-channels";
import { formatCurrency } from "@/lib/utils";
import { useCreateProductBulkApi } from "../../../api/create-product-bulk";
import toast from "react-hot-toast";

interface BulkProductPayload {
    name: string,
    description: string,
    price: number,
    stock: number,
    isFeatured: boolean,
    categoryName: string,
    vendorBusinessName: string
    channelName: string
}

export default function BulkAccountsPage() {

    const channelName = useParams().channelId;

    const channels = useGetAllChannelsApi({});

    const channelId = channels?.data?.data.find((channel) => channel.slug.toLocaleLowerCase() == channelName)?.id;
    console.log({ channelName }, { channelId }, { channels })
    const { data } = useGetAChannelApi(String(channelId))
    const createBulk = useCreateProductBulkApi()
    const categoryOptions = useMemo(() => {
        return (data?.productCategories ?? []).map((category) => ({
            label: category.name,
            value: category.name,
        }))
    }, [data]);

    console.log({ categoryOptions }, { data })
    const fields: FieldConfig<BulkProductPayload>[] = [
        { key: "name", label: "Product Name", type: "text", required: true },
        { key: "description", label: "Description", type: "text", required: true },

        { key: "price", label: "Product Price", type: "number", format: (value: number) => `${formatCurrency(value) || 0}` },
        { key: "stock", label: "Quantity", type: "number" },

        {
            key: "categoryName",
            label: "Category Name",
            type: "select",
            options: categoryOptions
        },

        { key: "vendorBusinessName", label: "Vendor Business Name", type: "text" },
        { key: "channelName", label: "Channel Name", type: "text" },

        {
            key: "isFeatured",
            label: "Featured",
            type: "boolean",
            options: [
                { value: "true", label: "Yes" },
                { value: "false", label: "No" }
            ]
        }
    ];

    const sampleData = [
        {
            name: "John Doe",
            description: "product smaple",
            price: 1000,
            stock: 10,
            isFeatured: false,
            categoryName: "Cables",
            vendorBusinessName: "John Doe Inc"
        }
    ];

    const productUploadResultConfig: ResultConfig = {
        title: "Bulk Product Upload Results",
        description: "Review the results of your product upload",

        // Summary cards using dot notation to access nested data
        summaryFields: [
            {
                key: "data.successCount",
                label: "Successful",
                type: "badge",
                badgeVariant: "success",
                format: (value) => value.toString()
            },
            {
                key: "data.failureCount",
                label: "Failed",
                type: "badge",
                badgeVariant: "destructive",
                format: (value) => value.toString()
            },
            {
                key: "statusCode",
                label: "Status",
                type: "text",
                format: (value) => value.toString()
            },
            {
                key: "data.successCount",
                label: "Success Rate",
                type: "text",
            }
        ],

        // Table for successful products
        tableData: {
            dataKey: "data.successfulProducts",
            fields: [
                { key: "name", label: "Product Name", type: "text" },
                { key: "price", label: "Price", type: "number" },
                { key: "stock", label: "Stock", type: "number" },
                { key: "status", label: "Status", type: "badge" },
                { key: "category.name", label: "Category", type: "text" },
                { key: "vendor.name", label: "Vendor", type: "text" },
                {
                    key: "isFeatured",
                    label: "Featured",
                    type: "badge",
                    format: (value) => value ? "Yes" : "No",
                    badgeVariant: "success"
                }
            ]
        },

        // Error display configuration
        errorDisplay: {
            dataKey: "data.errors",
            messageKey: "errorMessage",
            indexKey: "index",
            key: "productName"
        }
    };

    return (
        <BulkUpload<BulkProductPayload>
            title={`Bulk ${channelName} Product Creation`}
            description="Upload a CSV file to create multiple products at once"
            fields={fields}
            templateFilename="product_bulk_template.csv"
            templateUrl="/product_bulk_template.csv"
            sampleData={sampleData}
            onSubmit={async (data) => {
                const response = await createBulk.mutateAsync(data)
                return response;
            }}
            onSuccess={() => toast.success("Products created!")}
            resultConfig={productUploadResultConfig}
        />
    );
}