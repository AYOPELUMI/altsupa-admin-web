"use client";
import React, { useEffect, useState, useMemo, useCallback } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CategoryFormData, categorySchema } from "./schema/schema";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import FormFieldInput from "@/components/form fields/formFieldInput";
import FormFieldSelect from "@/components/form fields/formFieldSelect";
import FormFieldTextArea from "@/components/form fields/formFieldTextArea";
import { useGetAllChannelsApi } from "@/app/(auth)/channels/api/get-all-channels";
import { useCategoryHook } from "../hook";
import { useRouter, useSearchParams } from "next/navigation";
import { Upload, X } from "lucide-react";
import { ModernImageDisplay } from "@/components/image/ImageDisplay";
import { useGetACategoryApi } from "../api/get-category";
import { useCategoryImage } from "../api/get-category-image";
import Input from "@/components/Input";

const CategoryForm: React.FC = () => {
  const { onSubmit, actionIsLoading } = useCategoryHook();
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams?.get("id");
  const isEdit = !!id;
  const channels = useGetAllChannelsApi({});
  const categoryData = useGetACategoryApi(id ?? "", { enabled: isEdit });
  const { getCategoryImage } = useCategoryImage({ returnImageUrl: false });

  // ✅ Safe ImageFile function with error handling
  const ImageFile = useCallback((file: File | undefined) => {
    if (!file) return undefined;
    try {
      return {
        url: URL.createObjectURL(file),
        file: file,
      };
    } catch (error) {
      console.error("Error creating object URL:", error);
      return undefined;
    }
  }, []);

  const [convertedFile, setConvertedFile] = useState<File | undefined>(undefined);
  const [isConverting, setIsConverting] = useState(false);

  // ✅ Convert URL to File inside useEffect
  useEffect(() => {
    const convert = async () => {
      if (categoryData?.data?.image) {
        setIsConverting(true);
        try {
          const file = (await getCategoryImage(categoryData?.data?.image)) as File;
          setConvertedFile(file ?? undefined);
        } catch (error) {
          console.error("Error converting URL to file:", error);
          setConvertedFile(undefined);
        } finally {
          setIsConverting(false);
        }
      } else {
        setConvertedFile(undefined);
      }
    };
    convert();
  }, [categoryData?.data]);

  const form = useForm<CategoryFormData>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      Status: "ACTIVE",
      Name: "",
      ChannelId: "",
      Description: "",
      Image: undefined,
      id: null,
    },
  });

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
    watch,
    reset,
    register,
  } = form;

  const selectedImage = watch("Image");

  // ✅ Update Image field when convertedFile is ready
  useEffect(() => {
    if (convertedFile) {
      setValue("Image", convertedFile);
    }
  }, [convertedFile]);


  // ✅ Optimized channel options with useMemo
  const channelOptions = useMemo(() => {
    return (
      channels.data?.data?.map((channel) => ({
        value: channel.id.toString(),
        label: channel.name,
      })) || []
    );
  }, [channels.data?.data, categoryData?.data]);

  // ✅ Status options with useMemo (static data)
  const statusOptions = useMemo(
    () => [
      { label: "Active", value: "ACTIVE" },
      { label: "Inactive", value: "INACTIVE" },
    ],
    []
  );

  useEffect(() => {
    if (categoryData?.data) {
      const data = categoryData.data;
      reset({
        Status: data.status,
        Name: data.categoryName,
        ChannelId: data?.channelId.toString(),
        Description: data?.description,
        Image: undefined,
        id: data.id.toString(),
      });
    }
  }, [categoryData?.data, channels?.data]);

  const handleImageChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setValue("Image", file, { shouldValidate: true });
    }
  }, [setValue]);

  const handleRemoveImage = useCallback(() => {
    setValue("Image", undefined);
  }, [setValue]);

  const handleClearAll = useCallback(() => {
    setValue("Image", undefined);
  }, [setValue]);

  // ✅ Safe image display logic with useMemo
  const displayImage = useMemo(() => {
    return selectedImage ? ImageFile(selectedImage) : undefined;
  }, [selectedImage, ImageFile]);

  // ✅ Submit button text with useMemo
  const submitButtonText = useMemo(() => {
    if (isSubmitting || actionIsLoading) {
      return isEdit ? "Updating..." : "Creating...";
    }
    return isEdit ? "Update Category" : "Create Category";
  }, [isSubmitting, actionIsLoading, isEdit]);

  return (
    <Form {...form}>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="max-w-2xl mx-auto p-6 space-y-6"
      >
        <h2 className="text-2xl font-bold mb-6">
          {isEdit ? "Update" : "Create"} Product Category
        </h2>

        <FormFieldSelect
          values={channelOptions}
          label="Channel ID"
          control={control}
          name="ChannelId"
          placeholder="Select channel ID"
        />

        <FormFieldInput
          label="Name"
          name="Name"
          control={control}
          placeholder="Enter category name"
        />

        <FormFieldTextArea
          label="Description"
          name="Description"
          control={control}
          placeholder="Enter category description"
        />

        <FormFieldSelect
          label="Status"
          name="Status"
          control={control}
          placeholder="Select status"
          values={statusOptions}
        />


        <FormField
          control={control}
          name="Image"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Upload Image *</FormLabel>
              <FormControl>
                <div>
                  {/* Hidden file input */}
                  <Input
                    type="file"

                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleImageChange}
                    className="hidden"
                    id="images-input"
                  />

                  {/* File Input Controls */}
                  <div className="flex items-center gap-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => document.getElementById("images-input")?.click()}
                      className="flex items-center gap-2"
                    >
                      <Upload className="h-4 w-4" />
                      Choose Image
                    </Button>

                    {displayImage != undefined && (
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={handleClearAll}
                        className="flex items-center gap-2 text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <X className="h-4 w-4" />
                        Clear All
                      </Button>
                    )}
                  </div>


                </div>
              </FormControl>
              <FormDescription>
                {isEdit
                  ? "Upload new images or manage existing ones. Existing images will be kept unless removed."
                  : "Upload 1-5 images (JPEG, PNG, WebP). Max 5MB per image."
                }
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />



        {/* Image Display - Only render when we have a valid image */}
        {displayImage && (
          <ModernImageDisplay
            images={[displayImage]}
            onRemoveImage={handleRemoveImage}
            maxDisplay={1}
          />
        )}

        <div className="flex justify-end">
          <Button
            type="submit"
            disabled={isSubmitting || actionIsLoading}
          >
            {submitButtonText}
          </Button>
        </div>
      </form>
    </Form>
  );
};

const Page = () => <CategoryForm />;

export default Page;