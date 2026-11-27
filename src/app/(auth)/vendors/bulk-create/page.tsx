// app/bulk-accounts/page.tsx
"use client"

import { BulkUpload, FieldConfig, ResultConfig } from "@/components/create-bulk/create-bulk";
import toast from "react-hot-toast";
import { vendorTypeOption } from "../create/page";
import { useCreateVendorBulkApi } from "../api/create-vendor-bulk";

export interface BulkVendorPayload {
    businessName: string,
    userId: number,
    type: string,
    taxIdentificationNumber: string,
    businessRegistrationNumber: string,
    address: string,
    description: string
}

export default function BulkAccountsPage() {

    const createBulk = useCreateVendorBulkApi()



    const fields: FieldConfig<BulkVendorPayload>[] = [
        { key: "businessName", label: "Product Name", type: "text", required: true },
        { key: "userId", label: "Description", type: "text", required: true },

        { key: "taxIdentificationNumber", label: "Tax Number", type: "text" },

        {
            key: "type",
            label: "Vendor Type",
            type: "select",
            options: vendorTypeOption
        },

        { key: "businessRegistrationNumber", label: "Registration Number", type: "text" },
        { key: "address", label: "Address", type: "text" },
        { key: "description", label: "Description", type: "text" },


    ];

    // Configuration for vendor bulk upload results
    const vendorUploadResultConfig: ResultConfig = {
        title: "Bulk Vendor Registration Results",
        description: "Review the results of your vendor registration upload",

        // Summary cards
        summaryFields: [
            {
                key: "data.successCount",
                label: "Vendors Registered",
                type: "badge",
                badgeVariant: "success",
                format: (value) => value.toString()
            },
            {
                key: "data.failureCount",
                label: "Failed Registrations",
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

        // Table for successful vendors
        tableData: {
            dataKey: "data.successfulVendors",
            fields: [
                {
                    key: "id",
                    label: "Vendor ID",
                    type: "number",
                    format: (value) => `VEN-${value}`
                },
                {
                    key: "businessName",
                    label: "Business Name",
                    type: "text"
                },
                {
                    key: "type",
                    label: "Business Type",
                    type: "badge",
                    format: (value) => value.replace('_', ' '),
                },
                {
                    key: "user.userName",
                    label: "Associated User",
                    type: "text"
                },
                {
                    key: "isActive",
                    label: "Status",
                    type: "badge",
                    format: (value) => value ? "Active" : "Inactive",
                },
                {
                    key: "taxIdentificationNumber",
                    label: "TIN",
                    type: "text",
                    format: (value) => value || 'Not provided'
                },
                {
                    key: "createdAt",
                    label: "Registered On",
                    type: "text",
                    format: (value) => new Date(value).toLocaleDateString()
                }
            ]
        },

        // Error display configuration
        errorDisplay: {
            dataKey: "data.errors",
            messageKey: "errorMessage",
            indexKey: "index",
            key: "businessName"
        }
    };
    const sampleData = [
        {

            businessName: "John Doe Inc",
            userId: 0,
            type: "LLC",
            taxIdentificationNumber: "ABC123",
            businessRegistrationNumber: "123ABC",
            address: "Altsupa",
            description: "vendor soecializes"
        }
    ];

    return (
        <BulkUpload<BulkVendorPayload>
            title={`Bulk Vendor Creation`}
            description="Upload a CSV file to create multiple vendors at once"
            fields={fields}
            templateFilename="vendor_bulk_template.csv"
            templateUrl="/vendor_bulk_template.csv"
            sampleData={sampleData}
            onSubmit={async (data) => {
                const response = await createBulk.mutateAsync(data)
                return response;
            }}
            onSuccess={() => toast.success("Vendors created!")}
            resultConfig={vendorUploadResultConfig}
        />
    );
}