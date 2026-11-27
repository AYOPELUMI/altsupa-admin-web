"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Save, Upload, X, FileText, Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CustomSelect } from "@/components/form fields/custom-select";
import { useGetAllUsersApi } from "../../user-management/users/api/get-all-users";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { useVendorHook } from "../hooks";
import { useVendorContext } from "../context/vendorContext";
import { vendorSchema } from "./schema";
import { useGetVendorApi } from "../api/get-vendor";
import { Form } from "@/components/ui/form";
import FormFieldInput from "@/components/form fields/formFieldInput";
import FormFieldTextArea from "@/components/form fields/formFieldTextArea";
import { ModernImageDisplay } from "@/components/image/ImageDisplay";
import FormFieldSelect from "@/components/form fields/formFieldSelect";

type VendorFormData = z.infer<typeof vendorSchema>;
export const vendorTypeOption = [
  { label: "LLC", value: "LLC" },
  { label: "BC", value: "BC" }
];

export default function CreateVendorPage() {
  const searchParams = useSearchParams();
  const vendorId = searchParams?.get("id");
  const isEdit = !!vendorId;

  const router = useRouter();
  const { selected } = useVendorContext();

  const form = useForm<VendorFormData>({
    resolver: zodResolver(vendorSchema),
    defaultValues: {
      BusinessName: "",
      Description: "",
      TaxIdentificationNumber: "",
      BusinessRegistrationNumber: "",
      Address: "",
      Logo: undefined,
      Type: "",
      IsActive: true,
      userId: "",
      id: null,
      RegisterationDocument: {
        CacRegisteration: undefined,
        Others: []
      }
    },
  });

  const {
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
    watch,
    reset,
    control
  } = form;

  // State for search query
  const [otherDocuments, setOtherDocuments] = useState<File[]>([]);

  // Fetch users with search query
  const { onSubmit, actionIsLoading: loading } = useVendorHook();
  const vendorData = useGetVendorApi(vendorId?.toString() ?? "", { enabled: isEdit });

  const [userSearchQuery, setUserSearchQuery] = useState("");
  const usersQuery = useGetAllUsersApi({
    pageSize: 300,
    search: userSearchQuery
  });

  const users = usersQuery.data?.data ?? [];
  // Memoized user options for initial display
  const userOptions = useMemo(() =>
    users.map((user) => ({
      label: `${user.firstName} ${user.lastName}`,
      value: user.id?.toString() ?? "",
    })),
    [users]
  );

  // File to URL helper
  const fileToUrl = (file: File) => {
    try {
      return URL.createObjectURL(file);
    } catch (error) {
      console.error("Error creating object URL:", error);
      return null;
    }
  };

  // Watch form values
  const userId = watch("userId");
  const selectedImage = watch("Logo");
  const cacDocument = watch("RegisterationDocument.CacRegisteration");
  const otherDocs = watch("RegisterationDocument.Others");

  // Handle document file changes
  const handleCacDocumentChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setValue("RegisterationDocument.CacRegisteration", file, { shouldValidate: true });
    }
  };

  const handleOtherDocumentsChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    const currentOthers = watch("RegisterationDocument.Others") || [];
    const updatedOthers = [...currentOthers, ...files];
    setValue("RegisterationDocument.Others", updatedOthers, { shouldValidate: true });
  };

  const handleRemoveOtherDocument = (index: number) => {
    const currentOthers = watch("RegisterationDocument.Others") || [];
    const updatedOthers = currentOthers.filter((_, i) => i !== index);
    setValue("RegisterationDocument.Others", updatedOthers, { shouldValidate: true });
  };

  const handleRemoveCacDocument = () => {
    setValue("RegisterationDocument.CacRegisteration", undefined);
  };

  // Image handler
  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setValue("Logo", file, { shouldValidate: true });
    }
  };

  const handleRemoveImage = () => {
    setValue("Logo", undefined);
  };

  // Populate form with existing data when editing
  useEffect(() => {
    if (vendorData?.data) {
      const data = vendorData?.data?.data;
      setUserSearchQuery(data?.user.userName.toString().split(" ")?.[0]);

      // Note: For editing, you'll need to fetch the documents from your API
      // This is a placeholder for the structure
      reset({
        BusinessName: data.businessName.trim() || "",
        Description: data.description || "",
        TaxIdentificationNumber: data.taxIdentificationNumber || "",
        BusinessRegistrationNumber: data.businessRegistrationNumber || "",
        Address: data.address || "",
        Type: data.type || "",
        IsActive: data.isActive == true ? true : false,
        userId: data.user.userId.toString() || "",
        id: data.id.toString(),
        Logo: undefined, // You'll need to handle this based on your API
        RegisterationDocument: {
          CacRegisteration: undefined, // You'll need to fetch this
          Others: [] // You'll need to fetch these
        }
      });
    }
  }, [vendorData?.data]);

  const statusOptions = [
    { label: "Active", value: true },
    { label: "Inactive", value: false }
  ];


  const handleCancel = () => {
    router.back();
  };

  // Load options function for react-select async search
  const loadUserOptions = (inputValue: string) => {
    setUserSearchQuery(inputValue);
  };

  // Format file size
  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.back()}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {isEdit ? "Update" : "Add New"} Vendor
            </h1>
            <p className="text-gray-600">
              {isEdit ? "Update" : "Create a new"} vendor
            </p>
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="bg-white rounded-lg border border-gray-200">
        <Form {...form}>
          <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-8">
            {/* Basic Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900">
                Basic Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormFieldInput
                  type="text"
                  name="BusinessName"
                  label="Business Name"
                  control={control}
                  placeholder="Enter business name"
                />

                <FormFieldInput
                  type="text"
                  control={control}
                  name="TaxIdentificationNumber"
                  label="Tax Identification Number"
                  placeholder="Enter tax identification number"
                />

                <FormFieldInput
                  control={control}
                  type="text"
                  name="BusinessRegistrationNumber"
                  label="Business Registration Number"
                  placeholder="Enter business registration number"
                />

                <FormFieldSelect
                  name="Type"
                  placeholder="Select a vendor Type"
                  values={vendorTypeOption}
                  label="Vendor Type"
                  control={control}
                />
              </div>
            </div>

            {/* Address Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900">
                Address Information
              </h3>
              <FormFieldTextArea
                name="Address"
                rows={3}
                label="Address"
                control={control}
                placeholder="Enter business address"
              />
            </div>

            {/* Registration Documents */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900">
                Registration Documents
              </h3>

              {/* CAC Registration */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  CAC Registration Document *
                </label>
                <div className="flex items-center gap-4">
                  <input
                    type="file"
                    id="cacDocument"
                    accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                    onChange={handleCacDocumentChange}
                    className="hidden"
                  />

                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => document.getElementById("cacDocument")?.click()}
                    className="flex items-center gap-2"
                  >
                    <FileText className="h-4 w-4" />
                    Upload CAC Document
                  </Button>

                  {cacDocument && (
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-blue-600" />
                      <span className="text-sm">{cacDocument.name}</span>
                      <span className="text-xs text-gray-500">
                        ({formatFileSize(cacDocument.size)})
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={handleRemoveCacDocument}
                        className="h-8 w-8 p-0"
                      >
                        <Trash2 className="h-4 w-4 text-red-600" />
                      </Button>
                    </div>
                  )}
                </div>
                {errors.RegisterationDocument?.CacRegisteration && (
                  <p className="text-sm text-red-600">
                    {errors.RegisterationDocument.CacRegisteration.message}
                  </p>
                )}
              </div>

              {/* Other Documents */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Other Registration Documents (Optional)
                </label>
                <div className="flex items-center gap-4">
                  <input
                    type="file"
                    id="otherDocuments"
                    accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                    multiple
                    onChange={handleOtherDocumentsChange}
                    className="hidden"
                  />

                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => document.getElementById("otherDocuments")?.click()}
                    className="flex items-center gap-2"
                  >
                    <Upload className="h-4 w-4" />
                    Add Other Documents
                  </Button>
                </div>

                {/* Display uploaded other documents */}
                {otherDocs && otherDocs.length > 0 && (
                  <div className="mt-4 space-y-2">
                    <p className="text-sm font-medium text-gray-700">
                      Uploaded Documents ({otherDocs.length})
                    </p>
                    <div className="space-y-2">
                      {otherDocs.map((file, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div className="flex items-center gap-3">
                            <FileText className="h-5 w-5 text-gray-400" />
                            <div>
                              <p className="text-sm font-medium text-gray-900">{file.name}</p>
                              <p className="text-xs text-gray-500">
                                {formatFileSize(file.size)} • {file.type}
                              </p>
                            </div>
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemoveOtherDocument(index)}
                            className="h-8 w-8 p-0"
                          >
                            <Trash2 className="h-4 w-4 text-red-600" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Additional Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900">
                Additional Information
              </h3>
              <div className="space-y-4">
                <FormFieldTextArea
                  name="Description"
                  rows={4}
                  control={control}
                  label="Description"
                  placeholder="Brief description of the vendor and their services..."
                />

                <div className="grid lg:grid-cols-2 items-center gap-2">
                  <FormFieldSelect
                    label="Status"
                    name="IsActive"
                    placeholder=""
                    control={control}
                    values={statusOptions}
                  />

                  <CustomSelect
                    data={userOptions}
                    value={userOptions.find(option => option.value === watch("userId"))?.value || ""}
                    onChange={(value) => {
                      setValue("userId", value?.toString() ?? "");
                    }}
                    label={"User"}
                    selectProp={{
                      isClearable: true,
                      isSearchable: true,
                      onInputChange: loadUserOptions,
                      isLoading: usersQuery.isLoading,
                    }}
                  />
                </div>

                {/* Logo Upload */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Logo
                  </label>
                  <div className="flex items-center gap-4">
                    <input
                      type="file"
                      id="Logo"
                      accept="image/jpeg,image/png,image/gif,image/webp"
                      onChange={handleImageChange}
                      className="hidden"
                    />

                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => document.getElementById("Logo")?.click()}
                      className="flex items-center gap-2"
                    >
                      <Upload className="h-4 w-4" />
                      Choose Logo
                    </Button>

                    {selectedImage && (
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={handleRemoveImage}
                        className="flex items-center gap-2 text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                        Remove Logo
                      </Button>
                    )}
                  </div>

                  {errors.Logo && (
                    <p className="text-sm text-red-600">{errors.Logo.message}</p>
                  )}

                  {/* Logo Preview */}
                  {selectedImage && (
                    <div className="mt-4">
                      <p className="text-sm font-medium text-gray-700 mb-2">Logo Preview</p>
                      <div className="w-32 h-32 border rounded-lg overflow-hidden">
                        <img
                          src={fileToUrl(selectedImage) || ''}
                          alt="Logo preview"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex items-center justify-end gap-3 pt-6 border-t border-gray-200">
              <Button variant={"outline"} type="button" onClick={handleCancel}>
                <X size={16} />
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting || loading}>
                <Save size={16} />
                {isSubmitting || loading
                  ? isEdit
                    ? "Updating..."
                    : "Creating..."
                  : isEdit
                    ? "Update Vendor"
                    : "Create Vendor"}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}